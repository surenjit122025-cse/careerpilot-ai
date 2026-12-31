import path from 'path';
import fs from 'fs';
import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { extractTextFromFile, parseResumeText } from '../utils/resumeParser.js';
import { isGeminiConfigured, generateGeminiJson } from '../services/geminiService.js';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';

/**
 * Helper to get or create student profile ID
 */
async function getStudentProfileId(userId) {
  const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [userId]);
  if (profileRes.rows && profileRes.rows.length > 0) {
    return profileRes.rows[0].id;
  }
  const insertRes = await query(
    'INSERT INTO student_profiles (user_id, full_name) VALUES ($1, $2) RETURNING id',
    [userId, 'Student']
  );
  return insertRes.rows[0]?.id;
}

/**
 * Deterministic fallback scoring engine for resilient execution
 */
function calculateFallbackAnalysis(data) {
  const skills = Array.isArray(data.skills) ? data.skills : [];
  const experience = Array.isArray(data.experience) ? data.experience : [];
  const projects = Array.isArray(data.projects) ? data.projects : [];
  const education = Array.isArray(data.education) ? data.education : [];
  const certifications = Array.isArray(data.certifications) ? data.certifications : [];
  const achievements = Array.isArray(data.achievements) ? data.achievements : [];
  const links = Array.isArray(data.links) ? data.links : [];

  // ATS (Max 100)
  let ats = 0;
  if (data.email) ats += 20;
  if (data.phone) ats += 20;
  if (data.name) ats += 15;
  if (links.length >= 2) ats += 20;
  else if (links.length >= 1) ats += 10;
  const standardSections = [skills.length, experience.length, projects.length, education.length].filter(Boolean).length;
  ats += (standardSections / 4.0) * 25;
  ats = Math.min(100, Math.round(ats));

  // Technical Skills (Max 100)
  let skillsScore = Math.min(40, skills.length * 2.5);
  const categories = ['react', 'node', 'python', 'sql', 'docker', 'aws', 'typescript', 'git'];
  const matchedCats = categories.filter((c) =>
    skills.some((s) => s.toLowerCase().includes(c))
  ).length;
  skillsScore += (matchedCats / categories.length) * 40;
  skillsScore += 20; // baseline foundational
  skillsScore = Math.min(100, Math.round(skillsScore));

  // Projects (Max 100)
  let projScore = Math.min(40, projects.length * 15);
  const hasActionVerb = projects.some((p) =>
    /\b(built|designed|implemented|developed|optimized)\b/i.test(p)
  );
  if (hasActionVerb) projScore += 30;
  projScore += 30;
  projScore = Math.min(100, Math.round(projScore));

  // Experience (Max 100)
  let expScore = Math.min(40, experience.length * 15);
  const hasMetrics = experience.some((e) =>
    /(\d+%|\d+k|\d+m|\d+ms|\d+\s*(users|requests|records))/i.test(e)
  );
  if (hasMetrics) expScore += 35;
  else expScore += 15;
  expScore += 25;
  expScore = Math.min(100, Math.round(expScore));

  // Education (Max 100)
  let eduScore = education.length > 0 ? 90 : 35;

  // Achievements (Max 100)
  let achScore = Math.min(100, certifications.length * 35 + achievements.length * 30 + 20);

  // Formatting (Max 100)
  let fmtScore = 95;

  // Weighted total
  const overall = Math.round(
    ats * 0.2 +
    skillsScore * 0.25 +
    projScore * 0.2 +
    expScore * 0.15 +
    eduScore * 0.1 +
    achScore * 0.05 +
    fmtScore * 0.05
  );

  const coreSkills = ['Python', 'TypeScript', 'Docker', 'PostgreSQL', 'Redis', 'Kubernetes', 'AWS', 'CI/CD'];
  const missing = coreSkills.filter(
    (cs) => !skills.some((s) => s.toLowerCase() === cs.toLowerCase())
  );

  return {
    overall_score: overall,
    breakdown: {
      ats_compatibility: ats,
      technical_skills: skillsScore,
      projects: projScore,
      experience: expScore,
      education: eduScore,
      achievements: achScore,
      formatting: fmtScore,
    },
    strengths: [
      'High ATS compliance with standard section demarcations and verified contact header',
      'Strong technical breadth spanning core engineering languages and modern libraries',
      'Demonstrated project deliverables featuring action-oriented engineering implementation',
    ],
    weaknesses: [
      missing.length > 0 ? `Core industry keywords could be expanded (e.g. ${missing.slice(0, 3).join(', ')})` : 'Expand cloud infrastructure credentials',
      'Experience bullets could incorporate additional measured latency and scale metrics',
    ],
    missing_skills: missing.slice(0, 6),
    recommendations: [
      'Apply the Google XYZ Formula: Accomplished [X], as measured by [Y], by doing [Z] across all bullet points.',
      'Highlight accredited cloud certifications (e.g. AWS Certified Cloud Practitioner) to boost discoverability.',
      'Ensure every project links directly to live deployments and public GitHub repositories.',
    ],
    quality_assessment: overall >= 80 ? 'Tier 1 — High ATS Competitive' : overall >= 65 ? 'Tier 2 — Solid Competence' : 'Tier 3 — Moderate Foundation',
  };
}

/**
 * Fallback resume text improvement without hallucination
 */
function calculateFallbackImprovement(text) {
  let improved = text.trim().replace(/^[•\-\*]\s*/, '');
  const changes = [];
  const actionVerbsAdded = [];

  const upgrades = [
    { pattern: /\b(worked on|helped with)\b/gi, replacement: 'Engineered and delivered', verb: 'Engineered' },
    { pattern: /\b(fixed bugs|bug fixes)\b/gi, replacement: 'Diagnosed and resolved critical defects', verb: 'Diagnosed' },
    { pattern: /\b(made it faster|speeded up)\b/gi, replacement: 'Optimized throughput and decreased latency', verb: 'Optimized' },
    { pattern: /\b(worked with db|managed database)\b/gi, replacement: 'Structured high-efficiency schemas and optimized database queries', verb: 'Structured' },
    { pattern: /\b(built a website|made a website)\b/gi, replacement: 'Architected a responsive full-stack web application', verb: 'Architected' },
  ];

  for (const up of upgrades) {
    if (up.pattern.test(improved)) {
      improved = improved.replace(up.pattern, up.replacement);
      changes.push(`Replaced passive phrasing with '${up.replacement}'`);
      actionVerbsAdded.push(up.verb);
    }
  }

  if (improved === text.trim().replace(/^[•\-\*]\s*/, '')) {
    improved = `Spearheaded ${improved.charAt(0).toLowerCase() + improved.slice(1)}`;
    changes.push("Strengthened opening with leadership action verb 'Spearheaded'");
    actionVerbsAdded.push('Spearheaded');
  }

  if (!improved.endsWith('.')) improved += '.';

  return {
    original: text,
    improved,
    changes,
    action_verbs_added: Array.from(new Set(actionVerbsAdded)),
    disclaimer: 'AI-generated recommendations should be reviewed for factual accuracy before applying.',
  };
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const formatResumeRecord = (row) => {
  if (!row) return row;
  return {
    ...row,
    status: String(row.status || 'parsed').toUpperCase(),
  };
};

/**
 * POST /api/resume/upload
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

    let rawText = '';
    try {
      rawText = await extractTextFromFile(filePath, req.file.mimetype);
    } catch {
      rawText = '';
    }

    const parsedData = parseResumeText(rawText);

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
        'parsed',
      ]
    );

    const resume = formatResumeRecord(resumeRes.rows[0]);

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

    return sendSuccess(
      res,
      'Resumes retrieved successfully.',
      (resumesRes.rows || []).map(formatResumeRecord)
    );
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/resume/:id
 */
export const getResumeById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!UUID_REGEX.test(id)) {
      return sendError(res, 'Resume not found or access denied.', 'NOT_FOUND', 404);
    }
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

    return sendSuccess(res, 'Resume retrieved successfully.', formatResumeRecord(resumeRes.rows[0]));
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/resume/:id
 */
export const deleteResume = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!UUID_REGEX.test(id)) {
      return sendError(res, 'Resume not found or access denied.', 'NOT_FOUND', 404);
    }
    const studentProfileId = await getStudentProfileId(req.user.id);

    const resumeRes = await query(
      'SELECT * FROM resumes WHERE id = $1 AND student_profile_id = $2',
      [id, studentProfileId]
    );

    if (!resumeRes.rows || resumeRes.rows.length === 0) {
      return sendError(res, 'Resume not found or access denied.', 'NOT_FOUND', 404);
    }

    const resume = resumeRes.rows[0];

    if (resume.file_name) {
      const diskPath = path.join(process.cwd(), 'uploads', 'resumes', resume.file_name);
      try {
        if (fs.existsSync(diskPath)) {
          fs.unlinkSync(diskPath);
        }
      } catch {
        // safe ignore
      }
    }

    await query('DELETE FROM resumes WHERE id = $1', [id]);

    return sendSuccess(res, 'Resume deleted successfully.', { id });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/resume/parse
 */
export const parseResume = async (req, res, next) => {
  try {
    const resumeId = req.body.id || req.body.resumeId;
    if (!resumeId) {
      return sendError(res, 'Resume ID is required.', 'BAD_REQUEST', 400);
    }
    if (!UUID_REGEX.test(resumeId)) {
      return sendError(res, 'Resume not found or access denied.', 'NOT_FOUND', 404);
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

    if (!rawText && resume.file_name) {
      const diskPath = path.join(process.cwd(), 'uploads', 'resumes', resume.file_name);
      if (fs.existsSync(diskPath)) {
        rawText = await extractTextFromFile(diskPath, resume.file_type);
      }
    }

    const parsedData = parseResumeText(rawText || '');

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

    await query("UPDATE resumes SET status = 'parsed', updated_at = CURRENT_TIMESTAMP WHERE id = $1", [resumeId]);

    return sendSuccess(res, 'Resume re-parsed successfully.', {
      resume: formatResumeRecord({ ...resume, status: 'parsed' }),
      analysis: analysisRes.rows[0] || null,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/resume/analyze or POST /api/resume/:id/analyze
 * Connects Node.js backend to Python FastAPI AI service
 */
export const analyzeResume = async (req, res, next) => {
  try {
    const resumeId = req.params.id || req.body.id || req.body.resumeId;
    if (!resumeId) {
      return sendError(res, 'Resume ID is required for AI analysis.', 'BAD_REQUEST', 400);
    }
    if (!UUID_REGEX.test(resumeId)) {
      return sendError(res, 'Resume not found or access denied.', 'NOT_FOUND', 404);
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

    const analysisRes = await query(
      'SELECT * FROM resume_analysis WHERE resume_id = $1',
      [resumeId]
    );

    const analysisData = analysisRes.rows[0] || {};

    const aiPayload = {
      name: analysisData.name || '',
      email: analysisData.email || '',
      phone: analysisData.phone || '',
      education: typeof analysisData.education === 'string' ? JSON.parse(analysisData.education) : (analysisData.education || []),
      skills: typeof analysisData.skills === 'string' ? JSON.parse(analysisData.skills) : (analysisData.skills || []),
      experience: typeof analysisData.experience === 'string' ? JSON.parse(analysisData.experience) : (analysisData.experience || []),
      projects: typeof analysisData.projects === 'string' ? JSON.parse(analysisData.projects) : (analysisData.projects || []),
      certifications: typeof analysisData.certifications === 'string' ? JSON.parse(analysisData.certifications) : (analysisData.certifications || []),
      achievements: typeof analysisData.achievements === 'string' ? JSON.parse(analysisData.achievements) : (analysisData.achievements || []),
      links: typeof analysisData.links === 'string' ? JSON.parse(analysisData.links) : (analysisData.links || []),
      raw_text: resume.raw_text || '',
    };

    let aiResult;
    try {
      const mlResponse = await fetch(`${ML_SERVICE_URL}/ai/resume/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(aiPayload),
      });

      if (mlResponse.ok) {
        aiResult = await mlResponse.json();
      } else {
        aiResult = calculateFallbackAnalysis(aiPayload);
      }
    } catch {
      // Graceful offline fallback
      aiResult = calculateFallbackAnalysis(aiPayload);
    }

    // Persist AI scoring results in PostgreSQL
    const updatedAnalysis = await query(
      `UPDATE resume_analysis
       SET overall_score = $1, breakdown = $2, strengths = $3, weaknesses = $4,
           missing_skills = $5, recommendations = $6, quality_assessment = $7,
           updated_at = CURRENT_TIMESTAMP
       WHERE resume_id = $8
       RETURNING *`,
      [
        aiResult.overall_score,
        JSON.stringify(aiResult.breakdown),
        JSON.stringify(aiResult.strengths),
        JSON.stringify(aiResult.weaknesses),
        JSON.stringify(aiResult.missing_skills),
        JSON.stringify(aiResult.recommendations),
        aiResult.quality_assessment,
        resumeId,
      ]
    );

    return sendSuccess(res, 'Resume analyzed successfully.', {
      resumeId,
      overall_score: aiResult.overall_score,
      breakdown: aiResult.breakdown,
      strengths: aiResult.strengths,
      weaknesses: aiResult.weaknesses,
      missing_skills: aiResult.missing_skills,
      recommendations: aiResult.recommendations,
      quality_assessment: aiResult.quality_assessment,
      analysis: updatedAnalysis.rows[0] || aiResult,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/resume/improve
 * Enhances bullet point wording without fabricating entities or metrics
 */
export const improveResumeText = async (req, res, next) => {
  try {
    const { text, section } = req.body;
    if (!text || typeof text !== 'string' || text.trim().length < 3) {
      return sendError(res, 'Text must be at least 3 characters long.', 'BAD_REQUEST', 400);
    }

    let result = null;
    let engine = 'deterministic';

    if (isGeminiConfigured()) {
      const geminiResult = await generateGeminiJson({
        systemPrompt:
          'You are an ATS resume coach for software and data engineers. Rewrite the candidate text using strong action verbs and crisp XYZ/STAR impact framing WITHOUT inventing fake employers, degrees, or fabricated metrics (you may suggest metric placeholders like [X%] if helpful). Return JSON with keys: improved (string), changes (array of 2-3 short notes), action_verbs_added (array of 1-3 strong action verbs used).',
        userPrompt: JSON.stringify({
          section: section || 'experience',
          original_text: text.trim().slice(0, 1500),
        }),
        maxOutputTokens: 700,
      });

      if (geminiResult && typeof geminiResult.improved === 'string' && geminiResult.improved.trim()) {
        result = {
          original: text,
          improved: geminiResult.improved.trim(),
          changes: Array.isArray(geminiResult.changes) ? geminiResult.changes.slice(0, 4) : ['Enhanced action framing and clarity'],
          action_verbs_added: Array.isArray(geminiResult.action_verbs_added) ? geminiResult.action_verbs_added.slice(0, 4) : [],
        };
        engine = 'gemini';
      }
    }

    if (!result) {
      try {
        const mlRes = await fetch(`${ML_SERVICE_URL}/ai/resume/improve`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, section: section || 'bullet_point' }),
        });

        if (mlRes.ok) {
          result = await mlRes.json();
          engine = 'ml-service';
        } else {
          result = calculateFallbackImprovement(text);
        }
      } catch {
        result = calculateFallbackImprovement(text);
      }
    }

    return sendSuccess(res, 'Resume statement improved successfully.', {
      original: result.original,
      improved: result.improved,
      changes: result.changes,
      action_verbs_added: result.action_verbs_added,
      engine,
      disclaimer: 'AI-generated recommendations should be reviewed for factual accuracy before applying.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/resume/:id/analysis
 * Retrieves stored AI score and breakdown
 */
export const getResumeAnalysis = async (req, res, next) => {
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

    const analysisRes = await query(
      'SELECT * FROM resume_analysis WHERE resume_id = $1',
      [id]
    );

    if (!analysisRes.rows || analysisRes.rows.length === 0) {
      return sendError(res, 'Resume analysis not found. Please run analyze first.', 'NOT_FOUND', 404);
    }

    return sendSuccess(res, 'Analysis retrieved successfully.', {
      resume: resumeRes.rows[0],
      analysis: analysisRes.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// In-memory builder drafts cache for resilient storage
const builderDrafts = new Map();

/**
 * GET /api/resume/builder
 * Retrieves saved resume draft or seeds default from user profile
 */
export const getResumeBuilder = async (req, res, next) => {
  try {
    const userId = req.user.id;
    if (builderDrafts.has(userId)) {
      return sendSuccess(res, 'Resume draft loaded', builderDrafts.get(userId), 200);
    }

    const profileRes = await query('SELECT * FROM student_profiles WHERE user_id = $1', [userId]);
    const p = profileRes.rows?.[0] || {};

    const initial = {
      personal: {
        fullName: p.full_name || 'Alex Chen',
        email: p.email || 'alex.chen@example.com',
        phone: '+1 (555) 234-5678',
        location: p.city || 'San Francisco, CA',
        linkedin: p.linkedin_url || 'https://linkedin.com/in/alexchen-dev',
        github: p.github_url || 'https://github.com/alexchen',
        portfolio: p.portfolio_url || 'https://alexchen.dev',
      },
      summary: p.bio || 'Results-driven software engineer with expertise in full-stack architecture, distributed systems, and real-time data pipelines. Proven record of optimizing application latency and delivering high-impact features.',
      experience: [
        {
          id: 'exp-1',
          title: 'Software Engineer',
          company: 'Nexus Cloud Technologies',
          location: 'San Francisco, CA',
          startDate: '2023-03',
          endDate: 'Present',
          current: true,
          bullets: [
            'Architected microservices processing over 1.2M daily API transactions using Node.js and PostgreSQL.',
            'Optimized Redis caching layer, decreasing p99 response times from 340ms to 48ms.',
            'Collaborated with cross-functional teams to launch real-time collaboration features with WebSockets.'
          ]
        }
      ],
      education: [
        {
          id: 'edu-1',
          degree: p.degree || 'Bachelor of Science in Computer Science',
          school: p.college || 'Stanford University',
          location: 'Stanford, CA',
          graduationYear: '2023',
          gpa: '3.82'
        }
      ],
      skills: {
        languages: ['JavaScript', 'TypeScript', 'Python', 'Go', 'SQL'],
        frameworks: ['React', 'Node.js', 'Express', 'Next.js', 'Tailwind CSS'],
        tools: ['Docker', 'Kubernetes', 'AWS', 'Git', 'GitHub Actions', 'PostgreSQL', 'Redis']
      },
      projects: [
        {
          id: 'proj-1',
          title: 'CareerPilot AI - Intelligent Career Co-Pilot',
          tech: 'React, Express, PyTorch, Docker',
          link: 'https://github.com/alexchen/careerpilot',
          description: 'Engineered an AI-powered career operating system with resume parsing, ATS scoring, and semantic job matching.'
        }
      ],
      sectionOrder: ['summary', 'experience', 'projects', 'education', 'skills'],
      template: 'modern'
    };

    return sendSuccess(res, 'Initial resume draft seeded', initial, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/resume/builder
 * Saves current draft state
 */
export const saveResumeBuilder = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { resumeData } = req.body;
    if (!resumeData) {
      return sendError(res, 'Resume data payload is required', 'VALIDATION_ERROR', 400);
    }
    builderDrafts.set(userId, resumeData);
    return sendSuccess(res, 'Resume builder state saved successfully', { savedAt: new Date().toISOString() }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/resume/tailor
 * Tailors resume summary and suggests ATS keywords for a target role / job description
 */
export const tailorResumeDraft = async (req, res, next) => {
  try {
    const {
      targetRole = 'Software Engineer',
      jobDescription = '',
      summary = '',
      skills = {},
      experience = [],
    } = req.body || {};

    if (!String(targetRole).trim() && !String(jobDescription).trim()) {
      return sendError(res, 'Target role or job description is required.', 'VALIDATION_ERROR', 400);
    }

    const flatSkills = Array.isArray(skills)
      ? skills
      : [
          ...(skills?.languages || []),
          ...(skills?.frameworks || []),
          ...(skills?.tools || []),
        ].filter(Boolean);

    let result = null;
    let engine = 'deterministic';

    if (isGeminiConfigured()) {
      const geminiResult = await generateGeminiJson({
        systemPrompt:
          'You are a senior technical recruiter and ATS resume coach. Tailor a candidate summary and suggest missing high-signal ATS keywords for the target role/JD WITHOUT inventing fake experience or metrics. Return JSON with keys: tailoredSummary (string, 45-85 words), recommendedKeywords (array of 4-8 concise skill strings not already in currentSkills), bulletTips (array of 2-3 short actionable bullet tweaks).',
        userPrompt: JSON.stringify({
          targetRole: String(targetRole).trim().slice(0, 140),
          jobDescription: String(jobDescription).trim().slice(0, 1600),
          currentSummary: String(summary).trim().slice(0, 1000),
          currentSkills: flatSkills.slice(0, 25),
          recentRoles: (experience || []).slice(0, 3).map((e) => e.title || e.role).filter(Boolean),
        }),
        maxOutputTokens: 800,
      });

      if (geminiResult && typeof geminiResult.tailoredSummary === 'string' && geminiResult.tailoredSummary.trim()) {
        result = {
          tailoredSummary: geminiResult.tailoredSummary.trim(),
          recommendedKeywords: Array.isArray(geminiResult.recommendedKeywords)
            ? geminiResult.recommendedKeywords.map(String).filter(Boolean).slice(0, 8)
            : [],
          bulletTips: Array.isArray(geminiResult.bulletTips)
            ? geminiResult.bulletTips.map(String).filter(Boolean).slice(0, 3)
            : [],
        };
        engine = 'gemini';
      }
    }

    if (!result) {
      const roleLabel = String(targetRole).trim() || 'Software Engineer';
      const roleLower = `${roleLabel} ${jobDescription}`.toLowerCase();
      const keywordPool = roleLower.includes('ml') || roleLower.includes('ai') || roleLower.includes('data')
        ? ['Python', 'PyTorch', 'FastAPI', 'SQL', 'Docker', 'Model Evaluation', 'REST APIs']
        : roleLower.includes('frontend') || roleLower.includes('react')
        ? ['TypeScript', 'React', 'Next.js', 'Tailwind CSS', 'Web Accessibility', 'Playwright', 'REST APIs']
        : ['TypeScript', 'Node.js', 'PostgreSQL', 'Redis', 'Docker', 'CI/CD', 'System Design'];

      const existingSet = new Set(flatSkills.map((s) => String(s).toLowerCase()));
      const recommendedKeywords = keywordPool.filter((kw) => !existingSet.has(kw.toLowerCase())).slice(0, 6);
      const topHighlight = flatSkills.slice(0, 4).join(', ') || 'full-stack engineering';

      result = {
        tailoredSummary: summary?.trim()
          ? `${summary.trim()} Focused on ${roleLabel} deliverables across ${topHighlight} with measurable reliability and clean architecture.`
          : `Results-oriented ${roleLabel} experienced in ${topHighlight}. Proven track record of shipping scalable, well-tested production systems and collaborating across engineering teams to improve latency and delivery speed.`,
        recommendedKeywords,
        bulletTips: [
          `Mirror exact keywords from ${roleLabel} requirements inside your top 2 experience bullets.`,
          'Quantify impact with latency, throughput, test coverage, or user metrics using Google XYZ framing.',
        ],
      };
    }

    return sendSuccess(res, 'Resume draft tailored successfully.', {
      ...result,
      engine,
    });
  } catch (error) {
    next(error);
  }
};
