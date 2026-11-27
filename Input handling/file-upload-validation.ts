import { fileTypeFromBuffer } from 'file-type';

const ALLOWED_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.pdf']);
const ALLOWED_MIME = new Set(['image/png', 'image/jpeg', 'application/pdf']);
const MAX_BYTES = 5 * 1024 * 1024;

export async function validateUpload(
  originalName: string,
  declaredMime: string,
  buffer: Buffer,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  if (buffer.length > MAX_BYTES) return { ok: false, reason: 'too large' };

  const ext = '.' + originalName.split('.').pop()?.toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) return { ok: false, reason: 'bad extension' };
  if (!ALLOWED_MIME.has(declaredMime)) return { ok: false, reason: 'bad mime' };

  // Magic-byte sniffing — the client's MIME header is untrusted
  const detected = await fileTypeFromBuffer(buffer);
  if (!detected || !ALLOWED_MIME.has(detected.mime)) {
    return { ok: false, reason: 'content does not match type' };
  }

  // Never trust the original name for storage; generate one
  return { ok: true };
}