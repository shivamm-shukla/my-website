/**
 * Image upload limits for the owner studio.
 *
 * Vercel Functions reject request bodies above 4.5 MB, and Next.js Server Actions
 * stop at 1 MB unless `serverActions.bodySizeLimit` is raised (see next.config.ts).
 * Keep these numbers below both, so a too-large save fails with a clear message
 * in the form instead of a blank "This page couldn't load" error.
 */
export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/avif"];
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_REQUEST_BYTES = 4 * 1024 * 1024;
export const IMAGE_LIMIT_HELP = "PNG, JPG, WebP or AVIF. Up to 2 MB per image, and 4 MB in total for one save. Compress larger images first.";

export function formatBytes(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** Returns a plain-language problem with the chosen files, or an empty string when they fit. */
export function checkUploadFiles(files: File[]) {
  let total = 0;
  for (const file of files) {
    if (!file.size) continue;
    if (file.type && !IMAGE_TYPES.includes(file.type)) return `"${file.name}" is not a PNG, JPG, WebP or AVIF image.`;
    if (file.size > MAX_IMAGE_BYTES) return `"${file.name}" is ${formatBytes(file.size)}. Each image must be under ${formatBytes(MAX_IMAGE_BYTES)}. Compress it and try again.`;
    total += file.size;
  }
  if (total > MAX_REQUEST_BYTES) return `These images add up to ${formatBytes(total)}, but one save can carry ${formatBytes(MAX_REQUEST_BYTES)}. Upload fewer images, or compress them.`;
  return "";
}
