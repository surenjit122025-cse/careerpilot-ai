import fs from 'fs';
import path from 'path';
import mammoth from 'mammoth';
import { SEED_SKILLS } from '../config/seedData.js';

/**
 * Extracts raw textual content from PDF, DOCX, or text files.
 */
/**
 * Strip null bytes and non-printable control characters that break PostgreSQL UTF-8 encoding.
 */
export const sanitizeExtractedText = (value) => {
  if (!value || typeof value !== 'string') return '';
  return value
    .replace(/\u0000/g, '')
    .replace(/[\x01-\x08\x0B\x0C\x0E-\x1F\x7F]/g, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
};

const extractReadableFallbackText = (buffer) => {
  const raw = buffer.toString('utf-8').replace(/\u0000/g, '');
  // If raw PDF binary structure is detected, keep only readable text lines rather than binary streams
  if (raw.startsWith('%PDF-')) {
    const runs = raw.match(/[A-Za-z0-9@.,:;()/+&' -]{4,}/g) || [];
    return sanitizeExtractedText(
      runs
        .filter((r) => !/^(endobj|endstream|stream|xref|trailer|startxref|obj|FlateDecode|Type|Font|Filter)$/i.test(r.trim()))
        .join('\n')
    );
  }
  return sanitizeExtractedText(raw);
};

export const extractTextFromFile = async (filePath, mimeType) => {
  try {
    let text = '';

    if (mimeType === 'application/pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      try {
        const { PDFParse } = await import('pdf-parse');
        const parser = new PDFParse({ data: dataBuffer });
        const result = await parser.getText();
        if (typeof parser.destroy === 'function') await parser.destroy();
        text = result?.text || (typeof result === 'string' ? result : '');
      } catch (pdfErr) {
        text = extractReadableFallbackText(dataBuffer);
      }
    } else if (
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      filePath.endsWith('.docx')
    ) {
      const result = await mammoth.extractRawText({ path: filePath });
      text = result.value || '';
    } else {
      text = fs.readFileSync(filePath, 'utf-8');
    }

    return sanitizeExtractedText(text);
  } catch (error) {
    throw new Error(`Failed to extract text from file: ${error.message}`);
  }
};

/**
 * Parses raw resume text into standardized structured sections:
 * Name, Email, Phone, Education, Skills, Experience, Projects, Certifications, Achievements, Links
 */
export const parseResumeText = (rawText) => {
  if (!rawText || typeof rawText !== 'string') {
    return {
      name: '',
      email: '',
      phone: '',
      education: [],
      skills: [],
      experience: [],
      projects: [],
      certifications: [],
      achievements: [],
      links: [],
    };
  }

  const text = rawText.replace(/\u0000/g, '').replace(/\r\n/g, '\n');
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

  const parsed = {
    name: '',
    email: '',
    phone: '',
    education: [],
    skills: [],
    experience: [],
    projects: [],
    certifications: [],
    achievements: [],
    links: [],
  };

  // 1. Email extraction
  const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i;
  const emailMatch = text.match(emailRegex);
  if (emailMatch) parsed.email = emailMatch[1].toLowerCase();

  // 2. Phone extraction
  const phoneRegex = /(?:(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{2,4}\)?[-.\s]?)?\d{3,4}[-.\s]?\d{3,5})/g;
  const phoneMatches = text.match(phoneRegex);
  if (phoneMatches) {
    // Pick match that resembles a phone number (at least 8 digits)
    const validPhone = phoneMatches.find((p) => p.replace(/\D/g, '').length >= 9 && p.replace(/\D/g, '').length <= 15);
    if (validPhone) parsed.phone = validPhone.trim();
  }

  // 3. Links extraction
  const urlRegex = /(https?:\/\/[^\s,;]+|linkedin\.com\/in\/[^\s,;]+|github\.com\/[^\s,;]+)/gi;
  const foundUrls = text.match(urlRegex) || [];
  const cleanLinks = Array.from(
    new Set(
      foundUrls.map((u) => {
        let clean = u.trim().replace(/[.,;)]+$/, '');
        if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
          clean = `https://${clean}`;
        }
        return clean;
      })
    )
  );
  parsed.links = cleanLinks;

  // 4. Name extraction heuristic
  // Candidates typically place their full name on one of the first 4 non-empty lines
  const ignoreNameWords = [
    'resume', 'curriculum', 'vitae', 'cv', 'contact', 'profile', 'phone', 'email', 'portfolio',
    'developer', 'engineer', 'address', 'github', 'linkedin'
  ];

  for (let i = 0; i < Math.min(6, lines.length); i++) {
    const candidate = lines[i];
    const lower = candidate.toLowerCase();
    const hasIgnoreWord = ignoreNameWords.some((w) => lower.includes(w));
    const isContactLine = lower.includes('@') || lower.includes('.com') || /\d{5,}/.test(candidate);

    if (!hasIgnoreWord && !isContactLine) {
      const words = candidate.split(/\s+/);
      if (words.length >= 2 && words.length <= 4 && candidate.length <= 40) {
        parsed.name = candidate;
        break;
      }
    }
  }

  // 5. Section Partitioning
  const SECTION_HEADERS = {
    education: /^(education|academic background|academics|qualifications|degrees?)$/i,
    experience: /^(experience|work experience|professional experience|employment history|work history)$/i,
    skills: /^(skills|technical skills|technologies|core competencies|proficiencies|tools & technologies)$/i,
    projects: /^(projects|personal projects|academic projects|key projects|portfolio projects)$/i,
    certifications: /^(certifications?|licenses|credentials|courses & certifications?)$/i,
    achievements: /^(achievements?|honors?|awards?|recognitions?|accomplishments?|hackathons?)$/i,
  };

  let currentSection = null;
  const sectionContent = {
    education: [],
    experience: [],
    skills: [],
    projects: [],
    certifications: [],
    achievements: [],
  };

  for (const line of lines) {
    // Check if line matches a major section header
    const cleanHeader = line.replace(/[:\-#_]/g, '').trim();
    let isHeader = false;

    for (const [secKey, secRegex] of Object.entries(SECTION_HEADERS)) {
      if (secRegex.test(cleanHeader)) {
        currentSection = secKey;
        isHeader = true;
        break;
      }
    }

    if (isHeader) continue;

    if (currentSection && sectionContent[currentSection]) {
      sectionContent[currentSection].push(line);
    }
  }

  // 6. Section Parsers

  // Parse Education
  sectionContent.education.forEach((line) => {
    if (line.length >= 5) {
      parsed.education.push(line.replace(/^[•\-\*]\s*/, ''));
    }
  });

  // Parse Experience
  sectionContent.experience.forEach((line) => {
    if (line.length >= 5) {
      parsed.experience.push(line.replace(/^[•\-\*]\s*/, ''));
    }
  });

  // Parse Projects
  sectionContent.projects.forEach((line) => {
    if (line.length >= 5) {
      parsed.projects.push(line.replace(/^[•\-\*]\s*/, ''));
    }
  });

  // Parse Certifications
  sectionContent.certifications.forEach((line) => {
    if (line.length >= 4) {
      parsed.certifications.push(line.replace(/^[•\-\*]\s*/, ''));
    }
  });

  // Parse Achievements
  sectionContent.achievements.forEach((line) => {
    if (line.length >= 4) {
      parsed.achievements.push(line.replace(/^[•\-\*]\s*/, ''));
    }
  });

  // Parse Skills (Combine skills section tokens + canonical taxonomy dictionary match)
  const skillTokens = new Set();

  // Extract from skills section
  sectionContent.skills.forEach((line) => {
    const cleanLine = line.replace(/^[•\-\*]\s*/, '').replace(/^(Languages|Frameworks|Databases|Tools|Cloud|AI|ML)\s*:\s*/i, '');
    const tokens = cleanLine.split(/[,|•/;\t]+/).map((t) => t.trim()).filter(Boolean);
    tokens.forEach((t) => {
      if (t.length >= 2 && t.length <= 35) skillTokens.add(t);
    });
  });

  // Cross-reference canonical seed skills across entire resume text
  const lowerFullText = text.toLowerCase();
  SEED_SKILLS.forEach((s) => {
    const pattern = new RegExp(`\\b${escapeRegExp(s.name.toLowerCase())}\\b`, 'i');
    if (pattern.test(lowerFullText)) {
      skillTokens.add(s.name);
    }
  });

  parsed.skills = Array.from(skillTokens);

  return parsed;
};

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
