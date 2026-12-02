/**
 * storageService.js – File storage abstraction.
 *
 * Phases 1–9: Local disk storage under server/uploads/ (served at /uploads/...).
 * Phase 10: Swap implementation here to Cloudinary without changing controllers or services.
 *
 * Interface:
 *   save(file, folder)    -> Promise<{ key, url, filename, originalName, mimeType, size }>
 *   delete(keyOrUrl)      -> Promise<void>
 *   getUrl(key)           -> string
 */
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');

const EXT_FROM_MIME = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
  'text/plain': '.txt',
};

function sanitizeFolder(folder = '') {
  return folder
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .trim();
}

function resolveExtension(file) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (ext && /^[.][a-z0-9]{1,8}$/.test(ext)) return ext;
  return EXT_FROM_MIME[file.mimetype] || '';
}

/**
 * Resolve the public URL for a stored file key (e.g. "avatars/uuid.png").
 */
export function getUrl(key) {
  if (!key) return '';
  if (/^https?:\/\//i.test(key)) return key;
  const normalized = key.replace(/\\/g, '/').replace(/^\/+/, '');
  return `/uploads/${normalized}`;
}

/**
 * Save a Multer file (buffer or temp path) to storage.
 */
export async function save(file, folder = '') {
  if (!file) {
    throw new Error('No file provided to storageService.save');
  }

  const safeFolder = sanitizeFolder(folder);
  const targetDir = safeFolder ? path.join(UPLOADS_ROOT, safeFolder) : UPLOADS_ROOT;
  await fs.mkdir(targetDir, { recursive: true });

  const ext = resolveExtension(file);
  const filename = `${uuidv4()}${ext}`;
  const key = safeFolder ? `${safeFolder}/${filename}` : filename;
  const targetPath = path.join(targetDir, filename);

  if (file.buffer) {
    await fs.writeFile(targetPath, file.buffer);
  } else if (file.path) {
    await fs.rename(file.path, targetPath);
  } else {
    throw new Error('Unsupported Multer file object (missing buffer or path)');
  }

  return {
    key,
    url: getUrl(key),
    filename,
    originalName: file.originalname || filename,
    mimeType: file.mimetype,
    size: file.size,
  };
}

/**
 * Delete a stored file given its key ("avatars/abc.png") or local URL ("/uploads/avatars/abc.png").
 * Silently ignores missing files or external URLs.
 */
export async function deleteFile(keyOrUrl) {
  if (!keyOrUrl || /^https?:\/\//i.test(keyOrUrl)) return;

  const relativeKey = keyOrUrl
    .replace(/\\/g, '/')
    .replace(/^\/?uploads\//, '')
    .replace(/^\/+/, '');

  if (!relativeKey) return;

  const resolvedPath = path.resolve(UPLOADS_ROOT, relativeKey);
  // Prevent directory traversal outside UPLOADS_ROOT
  if (!resolvedPath.startsWith(UPLOADS_ROOT + path.sep)) {
    return;
  }

  try {
    await fs.unlink(resolvedPath);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
}

export const storageService = {
  save,
  delete: deleteFile,
  getUrl,
};

export default storageService;
