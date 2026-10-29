import path from 'path';
import fs from 'fs';
import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { extractTextFromFile, parseResumeText } from '../utils/resumeParser.js';

/**
 * Helper to get or create student profile ID
 */
async function getStudentProfileId(userId) {
  const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [userId]);
  if (profileRes.rows && profileRes.rows.length > 0) {
    return profileRes.rows[0].id;
  }
  // Create if missing
  const insertRes = await query(
    'INSERT INTO student_profiles (user_id, full_name) VALUES ($1, $2) RETURNING id',
    [userId, 'Student']
  );
  return insertRes.rows[0]?.id;
}

/**
 * POST /api/resume/upload
 * Validates, securely stores, extracts text, parses sections, and persists to DB.
 */
export const uploadResumeFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return sendError(res, 'No resume file uploaded. Please upload a PDF or DOCX file.', 'BAD_REQUEST', 400);
    }

    const studentProfileId = await getStudentProfileId(req.user.id);
    if (!studentProfileId) {
      return sendError(res, 'Student profile not found.', 'NOT_FOUND', 404);
    }

    const filePath = req.file.path;
    const fileUrl = `/uploads/resumes/${req.file.filename}`;

    // Extract text
    let rawText = '';
    try {
      rawText = await extractTextFromFile(filePath, req.file.mimetype);
    } catch (parseError) {
      // In case binary parsing encounters an issue, store empty string or note
      rawText = '';
    }

    // Parse sections
    const parsedData = parseResumeText(rawText);

    // Save resume record
    const resumeRes = await query(
      `INSERT INTO resumes (
        student_profile_id, file_name, original_name, file_url, file_type, file_size, raw_text, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, student_profile_id, file_name, original_name, file_url, file_type, file_size, raw_text, status, created_at, updated_at`,
      [
        studentProfileId,
        req.file.filename,
        req.file.originalname,
        fileUrl,
        req.file.mimetype,
        req.file.size,
        rawText,
        'PARSED',
      ]
    );

    const resume = resumeRes.rows[0];

    // Save structured analysis record
    const analysisRes = await query(
      `INSERT INTO resume_analysis (
        resume_id, student_profile_id, name, email, phone, education, skills,
        experience, projects, certifications, achievements, links, raw_parsed_data
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *`,
      [
        resume.id,
        studentProfileId,
        parsedData.name || null,
        parsedData.email || null,
        parsedData.phone || null,
        JSON.stringify(parsedData.education || []),
        JSON.stringify(parsedData.skills || []),
        JSON.stringify(parsedData.experience || []),
        JSON.stringify(parsedData.projects || []),
        JSON.stringify(parsedData.certifications || []),
        JSON.stringify(parsedData.achievements || []),
        JSON.stringify(parsedData.links || []),
        JSON.stringify(parsedData),
      ]
    );

    const analysis = analysisRes.rows[0];

    return sendSuccess(
      res,
      'Resume uploaded and parsed successfully.',
      {
        resume,
        analysis,
      },
      201
    );
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/resume
 * Returns all resumes and their structured analysis for the authenticated student.
 */
export const getResumes = async (req, res, next) => {
  try {
    const studentProfileId = await getStudentProfileId(req.user.id);
    if (!studentProfileId) {
      return sendError(res, 'Student profile not found.', 'NOT_FOUND', 404);
    }

    const resumesRes = await query(
      `SELECT r.*, 
              row_to_json(ra.*) as analysis
       FROM resumes r
       LEFT JOIN resume_analysis ra ON r.id = ra.resume_id
       WHERE r.student_profile_id = $1
       ORDER BY r.created_at DESC`,
      [studentProfileId]
    );

    return sendSuccess(res, 'Resumes retrieved successfully.', resumesRes.rows || []);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/resume/:id
 * Retrieves details and parsed analysis of a specific resume.
 */
export const getResumeById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const studentProfileId = await getStudentProfileId(req.user.id);

    const resumeRes = await query(
      `SELECT r.*, 
              row_to_json(ra.*) as analysis
       FROM resumes r
       LEFT JOIN resume_analysis ra ON r.id = ra.resume_id
       WHERE r.id = $1 AND r.student_profile_id = $2`,
      [id, studentProfileId]
    );

    if (!resumeRes.rows || resumeRes.rows.length === 0) {
      return sendError(res, 'Resume not found or access denied.', 'NOT_FOUND', 404);
    }

    return sendSuccess(res, 'Resume retrieved successfully.', resumeRes.rows[0]);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/resume/:id
 * Removes physical file and database records.
 */
export const deleteResume = async (req, res, next) => {
  try {
    const { id } = req.params;
    const studentProfileId = await getStudentProfileId(req.user.id);

    const resumeRes = await query(
      'SELECT * FROM resumes WHERE id = $1 AND student_profile_id = $2',
      [id, studentProfileId]
    );

    if (!resumeRes.rows || resumeRes.rows.length === 0) {
      return sendError(res, 'Resume not found or access denied.', 'NOT_FOUND', 404);
    }

    const resume = resumeRes.rows[0];

    // Safely remove file on disk
    if (resume.file_name) {
      const diskPath = path.join(process.cwd(), 'uploads', 'resumes', resume.file_name);
      try {
        if (fs.existsSync(diskPath)) {
          fs.unlinkSync(diskPath);
        }
      } catch (err) {
        // Log and continue deletion
      }
    }

    // Delete DB row (cascades to resume_analysis)
    await query('DELETE FROM resumes WHERE id = $1', [id]);

    return sendSuccess(res, 'Resume deleted successfully.', { id });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/resume/parse
 * Re-parses an existing uploaded resume.
 */
export const parseResume = async (req, res, next) => {
  try {
    const resumeId = req.body.id || req.body.resumeId;
    if (!resumeId) {
      return sendError(res, 'Resume ID is required.', 'BAD_REQUEST', 400);
    }

    const studentProfileId = await getStudentProfileId(req.user.id);
    const resumeRes = await query(
      'SELECT * FROM resumes WHERE id = $1 AND student_profile_id = $2',
      [resumeId, studentProfileId]
    );

    if (!resumeRes.rows || resumeRes.rows.length === 0) {
      return sendError(res, 'Resume not found or access denied.', 'NOT_FOUND', 404);
    }

    const resume = resumeRes.rows[0];
    let rawText = resume.raw_text;

    // If raw_text is missing, attempt to extract from file again
    if (!rawText && resume.file_name) {
      const diskPath = path.join(process.cwd(), 'uploads', 'resumes', resume.file_name);
      if (fs.existsSync(diskPath)) {
        rawText = await extractTextFromFile(diskPath, resume.file_type);
      }
    }

    const parsedData = parseResumeText(rawText || '');

    // Upsert / update resume_analysis
    const analysisRes = await query(
      `UPDATE resume_analysis
       SET name = $1, email = $2, phone = $3, education = $4, skills = $5,
           experience = $6, projects = $7, certifications = $8, achievements = $9,
           links = $10, raw_parsed_data = $11, updated_at = CURRENT_TIMESTAMP
       WHERE resume_id = $12
       RETURNING *`,
      [
        parsedData.name || null,
        parsedData.email || null,
        parsedData.phone || null,
        JSON.stringify(parsedData.education || []),
        JSON.stringify(parsedData.skills || []),
        JSON.stringify(parsedData.experience || []),
        JSON.stringify(parsedData.projects || []),
        JSON.stringify(parsedData.certifications || []),
        JSON.stringify(parsedData.achievements || []),
        JSON.stringify(parsedData.links || []),
        JSON.stringify(parsedData),
        resumeId,
      ]
    );

    await query("UPDATE resumes SET status = 'PARSED', updated_at = CURRENT_TIMESTAMP WHERE id = $1", [resumeId]);

    return sendSuccess(res, 'Resume re-parsed successfully.', {
      resume: { ...resume, status: 'PARSED' },
      analysis: analysisRes.rows[0] || null,
    });
  } catch (error) {
    next(error);
  }
};
