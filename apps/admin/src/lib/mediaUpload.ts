import { apiRequest } from './api';

export interface SignedUploadPayload {
  cloudName: string;
  apiKey: string;
  resourceType: 'image' | 'video';
  timestamp: number;
  folder: string;
  signature: string;
  uploadUrl: string;
}

export interface UploadedCloudinaryAsset {
  cloudinaryPublicId: string;
  secureUrl: string;
  resourceType: 'image' | 'video';
  format: string;
  bytes: number;
  width: number | null;
  height: number | null;
  folder: string;
}

export interface MediaAssetRecord extends UploadedCloudinaryAsset {
  id: string;
  title: string | null;
  altText: string | null;
  caption?: string | null;
  variants: { thumb: string; card: string; hero: string };
  _count?: Record<string, number>;
}

export const MEDIA_FOLDERS = [
  'nht/general',
  'nht/treks',
  'nht/tours',
  'nht/destinations',
  'nht/blogs',
  'nht/team',
  'nht/videos',
] as const;

export const MAX_IMAGE_UPLOAD_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_UPLOAD_BYTES = 100 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/svg+xml',
  'image/gif',
]);
export const ALLOWED_VIDEO_MIME_TYPES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);

export function detectResourceType(file: File): 'image' | 'video' | null {
  if (ALLOWED_VIDEO_MIME_TYPES.has(file.type)) return 'video';
  if (ALLOWED_IMAGE_MIME_TYPES.has(file.type)) return 'image';
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (['mp4', 'webm', 'mov'].includes(ext)) return 'video';
  if (['jpg', 'jpeg', 'png', 'webp', 'avif', 'svg', 'gif'].includes(ext)) return 'image';
  return null;
}

export function validateMediaFile(file: File): string | null {
  const kind = detectResourceType(file);
  if (!kind) {
    return `Unsupported file type (${file.type || file.name}). Use JPG, PNG, WEBP, AVIF, SVG, GIF, MP4, WEBM, or MOV.`;
  }
  const maxBytes = kind === 'video' ? MAX_VIDEO_UPLOAD_BYTES : MAX_IMAGE_UPLOAD_BYTES;
  if (file.size > maxBytes) {
    return `File "${file.name}" exceeds the ${kind === 'video' ? '100 MB' : '10 MB'} limit.`;
  }
  return null;
}

/**
 * Performs backend-signed direct Cloudinary upload (no signing secret in browser).
 */
export async function uploadFileDirectToCloudinary(
  file: File,
  folder: string
): Promise<UploadedCloudinaryAsset> {
  const resourceType = detectResourceType(file) || 'image';
  const signRes = await apiRequest<SignedUploadPayload>('/api/v1/admin/media/sign-upload', {
    method: 'POST',
    body: { folder, resourceType },
  });
  const signed = signRes.data;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', signed.apiKey);
  formData.append('timestamp', String(signed.timestamp));
  formData.append('folder', signed.folder);
  formData.append('signature', signed.signature);

  const cloudRes = await fetch(signed.uploadUrl, {
    method: 'POST',
    body: formData,
  });
  const cloudJson = await cloudRes.json().catch(() => null);
  if (!cloudRes.ok || !cloudJson?.secure_url || !cloudJson?.public_id) {
    throw new Error(cloudJson?.error?.message || `Cloudinary upload failed (${cloudRes.status})`);
  }

  return {
    cloudinaryPublicId: String(cloudJson.public_id),
    secureUrl: String(cloudJson.secure_url),
    resourceType: signed.resourceType,
    format: String(cloudJson.format || file.name.split('.').pop() || 'jpg').toLowerCase(),
    bytes: Number(cloudJson.bytes || file.size),
    width: cloudJson.width ? Number(cloudJson.width) : null,
    height: cloudJson.height ? Number(cloudJson.height) : null,
    folder: signed.folder,
  };
}

/**
 * Signs, uploads, and registers a new media asset record in PostgreSQL.
 */
export async function uploadAndRegisterMediaAsset(
  file: File,
  options: { folder: string; title?: string; altText?: string }
): Promise<MediaAssetRecord> {
  const uploaded = await uploadFileDirectToCloudinary(file, options.folder);
  const res = await apiRequest<MediaAssetRecord>('/api/v1/admin/media/confirm', {
    method: 'POST',
    body: {
      ...uploaded,
      title: options.title?.trim() || null,
      altText: options.altText?.trim() || null,
    },
  });
  return res.data;
}
