import fs from 'fs';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';

export const extractTextFromFile = async (filePath, mimeType) => {
  try {
    let text = '';
    if (mimeType === 'application/pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      text = data.text;
    } else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const result = await mammoth.extractRawText({ path: filePath });
      text = result.value;
    }
    return text;
  } catch (error) {
    throw new Error('Failed to extract text from file: ' + error.message);
  }
};

export const parseResumeText = (text) => {
  const data = {
    name: '',
    email: '',
    phone: '',
    education: [],
    experience: [],
    skills: [],
    projects: [],
    links: []
  };

  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (emailMatch) data.email = emailMatch[0];

  const phoneMatch = text.match(/(?:(?:\+?1\s*(?:[.-]\s*)?)?(?:\(\s*([2-9]1[02-9]|[2-9][02-8]1|[2-9][02-8][02-9])\s*\)|([2-9]1[02-9]|[2-9][02-8]1|[2-9][02-8][02-9]))\s*(?:[.-]\s*)?)?([2-9]1[02-9]|[2-9][02-9]1|[2-9][02-9]{2})\s*(?:[.-]\s*)?([0-9]{4})(?:\s*(?:#|x\.?|ext\.?|extension)\s*(\d+))?/im);
  if (phoneMatch) data.phone = phoneMatch[0].trim();

  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const urlMatches = text.match(urlRegex);
  if (urlMatches) data.links = [...new Set(urlMatches)];

  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  let currentSection = '';

  for (const line of lines) {
    const lowerLine = line.toLowerCase();
    if (lowerLine.includes('education') || lowerLine.includes('academic background')) {
      currentSection = 'education';
      continue;
    } else if (lowerLine.includes('experience') || lowerLine.includes('employment')) {
      currentSection = 'experience';
      continue;
    } else if (lowerLine.includes('skills') || lowerLine.includes('technologies')) {
      currentSection = 'skills';
      continue;
    } else if (lowerLine.includes('projects') || lowerLine.includes('portfolio')) {
      currentSection = 'projects';
      continue;
    }

    if (currentSection === 'education' && line.length > 5) {
      if (data.education.length < 5) data.education.push(line);
    } else if (currentSection === 'experience' && line.length > 5) {
      if (data.experience.length < 8) data.experience.push(line);
    } else if (currentSection === 'skills' && line.length > 2) {
      if (data.skills.length < 10) data.skills.push(line);
    } else if (currentSection === 'projects' && line.length > 5) {
      if (data.projects.length < 5) data.projects.push(line);
    } else if (!data.name && line.split(' ').length <= 4 && line.length > 3) {
       data.name = line;
    }
  }

  return data;
};
