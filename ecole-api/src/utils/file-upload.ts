import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileTypeFromBuffer } from 'file-type';
import { imageSize } from 'image-size';
import { AppError } from './app-error.js';
import { UPLOAD } from '../config/validation.js';
import { uploadsDir } from '../plugins/static.plugin.js';

const EXTENSION_BY_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

/**
 * Validates an uploaded image against constraints.md's file upload rules
 * (real MIME type sniffed from content, not the client-supplied header;
 * size; max pixel dimensions), then writes it to `uploads/<subdir>/` under
 * a UUID-based filename and returns the servable URL path.
 */
export async function saveUploadedImage(
  buffer: Buffer,
  subdir: string,
  apiUrl: string,
): Promise<string> {
  if (buffer.byteLength > UPLOAD.TRAINER_PHOTO.MAX_SIZE_BYTES) {
    throw new AppError('FILE_TOO_LARGE', 'The uploaded file exceeds the 2 MB size limit.');
  }

  const detected = await fileTypeFromBuffer(buffer);
  if (!detected || !(UPLOAD.TRAINER_PHOTO.ALLOWED_MIME_TYPES as readonly string[]).includes(detected.mime)) {
    throw new AppError(
      'INVALID_FILE_TYPE',
      'Only JPEG, PNG, and WebP images are allowed.',
    );
  }

  const dimensions = imageSize(buffer);
  if (
    dimensions.width > UPLOAD.TRAINER_PHOTO.MAX_DIMENSION_PX ||
    dimensions.height > UPLOAD.TRAINER_PHOTO.MAX_DIMENSION_PX
  ) {
    throw new AppError(
      'IMAGE_DIMENSIONS_TOO_LARGE',
      `Image dimensions must not exceed ${UPLOAD.TRAINER_PHOTO.MAX_DIMENSION_PX}x${UPLOAD.TRAINER_PHOTO.MAX_DIMENSION_PX}px.`,
    );
  }

  const targetDir = path.join(uploadsDir, subdir);
  await mkdir(targetDir, { recursive: true });

  const filename = `${randomUUID()}${EXTENSION_BY_MIME[detected.mime]}`;
  await writeFile(path.join(targetDir, filename), buffer);

  return `${apiUrl}/uploads/${subdir}/${filename}`;
}

/**
 * Best-effort deletion of a previously uploaded file, identified by its
 * public URL. Never throws — a missing or already-deleted file is not an error.
 */
export async function deleteUploadedImageByUrl(url: string | null | undefined, apiUrl: string): Promise<void> {
  if (!url || !url.startsWith(`${apiUrl}/uploads/`)) return;
  const relativePath = url.slice(`${apiUrl}/uploads/`.length);
  try {
    await unlink(path.join(uploadsDir, relativePath));
  } catch {
    // Ignore — file may not exist (e.g. photoUrl set manually, or already removed)
  }
}
