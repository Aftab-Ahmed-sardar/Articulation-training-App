import multer from 'multer';
import path from 'path';
import { randomUUID } from 'crypto';
import { env } from '../../config/env';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, env.uploadPath);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.wav';
    cb(null, `answer-${randomUUID()}${ext}`);
  },
});

/**
 * Accepts common audio mime types for interview answers.
 */
export const audioUpload = multer({
  storage,
  limits: { fileSize: env.MAX_AUDIO_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok =
      file.mimetype.startsWith('audio/') ||
      file.mimetype === 'application/octet-stream' ||
      /\.(wav|m4a|mp3|aac|caf|webm|ogg)$/i.test(file.originalname);
    if (ok) cb(null, true);
    else cb(new Error('Only audio uploads are allowed'));
  },
});
