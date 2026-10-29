import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { extractTextFromFile, parseResumeText } from '../utils/resumeParser.js';
import path from 'path';

export const uploadResumeFile = async (req, res, next) => {
  try {
    if (!req.file) return sendError(res, 'No file uploaded', 'BAD_REQUEST', 400);

    const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [req.user.id]);
    if (profileRes.rows.length === 0) return sendError(res, 'Profile not found', 'NOT_FOUND', 404);
    
    const profileId = profileRes.rows[0].id;
    const fileUrl = `/uploads/resumes/${req.file.filename}`;

    const result = await query(
      `INSERT INTO resumes (student_profile_id, file_name, file_url, file_type, file_size) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [profileId, req.file.originalname, fileUrl, req.file.mimetype, req.file.size]
    );

    sendSuccess(res, 'Resume uploaded successfully', result.rows[0], 201);
  } catch (error) {
    next(error);
  }
};

export const parseResume = async (req, res, next) => {
  try {
    const { id } = req.body;
    const resumeRes = await query(
      'SELECT r.* FROM resumes r JOIN student_profiles sp ON r.student_profile_id = sp.id WHERE r.id = $1 AND sp.user_id = $2',
      [id, req.user.id]
    );
    if (resumeRes.rows.length === 0) return sendError(res, 'Resume not found', 'NOT_FOUND', 404);

    const resume = resumeRes.rows[0];
    const filePath = path.join(process.cwd(), resume.file_url);

    await query("UPDATE resumes SET status = 'processing' WHERE id = $1", [id]);

    const text = await extractTextFromFile(filePath, resume.file_type);
    const parsedData = parseResumeText(text);

    const updated = await query(
      "UPDATE resumes SET status = 'parsed', parsed_data = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *",
      [JSON.stringify(parsedData), id]
    );

    sendSuccess(res, 'Resume parsed successfully', updated.rows[0]);
  } catch (error) {
    if (req.body.id) await query("UPDATE resumes SET status = 'failed' WHERE id = $1", [req.body.id]);
    next(error);
  }
};

export const getResumes = async (req, res, next) => {
  try {
    const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [req.user.id]);
    if (profileRes.rows.length === 0) return sendError(res, 'Profile not found', 'NOT_FOUND', 404);
    
    const result = await query('SELECT * FROM resumes WHERE student_profile_id = $1 ORDER BY created_at DESC', [profileRes.rows[0].id]);
    sendSuccess(res, 'Resumes retrieved', result.rows);
  } catch (error) {
    next(error);
  }
};

export const deleteResume = async (req, res, next) => {
  try {
    const { id } = req.params;
    const resumeRes = await query(
      'SELECT r.* FROM resumes r JOIN student_profiles sp ON r.student_profile_id = sp.id WHERE r.id = $1 AND sp.user_id = $2',
      [id, req.user.id]
    );
    if (resumeRes.rows.length === 0) return sendError(res, 'Resume not found', 'NOT_FOUND', 404);

    await query('DELETE FROM resumes WHERE id = $1', [id]);
    sendSuccess(res, 'Resume deleted successfully');
  } catch (error) {
    next(error);
  }
};


export const analyzeResume = async (req, res, next) => {
  try {
    const { id } = req.body;
    const resumeRes = await query(
      'SELECT r.* FROM resumes r JOIN student_profiles sp ON r.student_profile_id = sp.id WHERE r.id = $1 AND sp.user_id = $2',
      [id, req.user.id]
    );
    if (resumeRes.rows.length === 0) return sendError(res, 'Resume not found', 'NOT_FOUND', 404);
    
    const resume = resumeRes.rows[0];
    if (!resume.parsed_data) return sendError(res, 'Resume not parsed yet', 'BAD_REQUEST', 400);

    const mlRes = await fetch('http://127.0.0.1:8001/ai/resume/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(resume.parsed_data)
    });
    
    if (!mlRes.ok) return sendError(res, 'AI Service failed', 'SERVER_ERROR', 500);
    const analysis = await mlRes.json();

    const insertRes = await query(
      `INSERT INTO resume_analysis 
      (resume_id, overall_score, breakdown, strengths, weaknesses, missing_keywords, overall_feedback) 
      VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        id, 
        analysis.score,
        JSON.stringify(analysis.breakdown), 
        JSON.stringify(analysis.strengths), 
        JSON.stringify(analysis.weaknesses), 
        JSON.stringify(analysis.missing_keywords), 
        analysis.overall_feedback
      ]
    );

    sendSuccess(res, 'Resume analyzed successfully', { analysis: insertRes.rows[0], breakdown: analysis.breakdown });
  } catch (error) {
    next(error);
  }
};

export const improveResumeText = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) return sendError(res, 'Text is required', 'BAD_REQUEST', 400);
    
    const mlRes = await fetch('http://127.0.0.1:8001/ai/resume/improve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });

    if (!mlRes.ok) return sendError(res, 'AI Service failed', 'SERVER_ERROR', 500);
    const result = await mlRes.json();
    
    sendSuccess(res, 'Text improved successfully', result);
  } catch (error) {
    next(error);
  }
};

export const getResumeAnalysis = async (req, res, next) => {
  try {
    const { id } = req.params;
    // verify ownership
    const resumeRes = await query(
      'SELECT r.* FROM resumes r JOIN student_profiles sp ON r.student_profile_id = sp.id WHERE r.id = $1 AND sp.user_id = $2',
      [id, req.user.id]
    );
    if (resumeRes.rows.length === 0) return sendError(res, 'Resume not found', 'NOT_FOUND', 404);

    const analysisRes = await query('SELECT * FROM resume_analysis WHERE resume_id = $1 ORDER BY created_at DESC LIMIT 1', [id]);
    
    sendSuccess(res, 'Analysis retrieved', {
      resume: resumeRes.rows[0],
      analysis: analysisRes.rows.length > 0 ? analysisRes.rows[0] : null
    });
  } catch (error) {
    next(error);
  }
};
