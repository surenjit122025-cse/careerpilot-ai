import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { sendError } from '../utils/response.js';

const uploadDir = path.join(process.cwd(), 'uploads', 'resumes');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const sanitizedName = `${crypto.randomUUID()}${ext}`;
    cb(null, sanitizedName);
  },
});

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx']);

const REJECTED_EXTENSIONS = new Set([
  '.exe', '.js', '.bat', '.sh', '.cmd', '.vbs', '.msi', '.com', '.scr', '.pif', '.py', '.php', '.bin'
]);

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();

  // Explicitly reject dangerous executable scripts
  if (REJECTED_EXTENSIONS.has(ext)) {
    const err = new Error(`Executable and script files (${ext.toUpperCase()}) are strictly prohibited.`);
    err.code = 'INVALID_FILE_TYPE';
    return cb(err, false);
  }

  // Verify allowed extensions & mime types
  if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(file.mimetype)) {
    const err = new Error('Unsupported file format. Please upload a valid PDF (.pdf) or Word document (.docx).');
    err.code = 'INVALID_FILE_TYPE';
    return cb(err, false);
  }

  cb(null, true);
};

export const uploadResume = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 1,
  },
  fileFilter,
});

/**
 * Express middleware wrapper to catch Multer errors gracefully
 */
export const handleResumeUpload = (req, res, next) => {
  const uploadSingle = uploadResume.single('resume');

  uploadSingle(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return sendError(
            res,
            'File size exceeds the 5MB limit. Please upload a smaller PDF or DOCX resume.',
            'FILE_TOO_LARGE',
            400
          );
        }
        return sendError(res, `Upload error: ${err.message}`, 'UPLOAD_ERROR', 400);
      }
      if (err.code === 'INVALID_FILE_TYPE' || err.message) {
        return sendError(res, err.message, 'INVALID_FILE_TYPE', 400);
      }
      return sendError(res, 'File upload failed. Please try again.', 'UPLOAD_FAILED', 400);
    }
    next();
  });
};
