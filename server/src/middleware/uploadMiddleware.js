/**
 * uploadMiddleware.js – Multer file upload validation (type + size limits).
 */
import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from '../utils/appError.js';

const AVATAR_ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const AVATAR_MAX_BYTES = Math.min(env.UPLOAD_MAX_SIZE_BYTES, 5 * 1024 * 1024);

function createUploadMiddleware({ fieldName, allowedTypes, maxSizeBytes }) {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: maxSizeBytes,
      files: 1,
    },
    fileFilter: (_req, file, cb) => {
      if (!allowedTypes.includes(file.mimetype)) {
        return cb(
          new AppError(
            `Unsupported file type (${file.mimetype}). Allowed types: ${allowedTypes.join(', ')}`,
            400,
          ),
        );
      }
      return cb(null, true);
    },
  }).single(fieldName);

  return (req, res, next) => {
    upload(req, res, (err) => {
      if (!err) return next();
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          const maxMb = (maxSizeBytes / (1024 * 1024)).toFixed(1);
          return next(new AppError(`File exceeds maximum allowed size of ${maxMb} MB.`, 400));
        }
        return next(new AppError(err.message, 400));
      }
      return next(err);
    });
  };
}

export const uploadAvatarMiddleware = createUploadMiddleware({
  fieldName: 'avatar',
  allowedTypes: AVATAR_ALLOWED_TYPES,
  maxSizeBytes: AVATAR_MAX_BYTES,
});

export const uploadAttachmentMiddleware = createUploadMiddleware({
  fieldName: 'file',
  allowedTypes: env.UPLOAD_ALLOWED_TYPES,
  maxSizeBytes: env.UPLOAD_MAX_SIZE_BYTES,
});
