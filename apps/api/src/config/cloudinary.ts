import crypto from 'node:crypto';
import { env } from './env';
import { BadRequestError } from '../utils/httpError';

export const ALLOWED_IMAGE_FORMATS = new Set(['jpg', 'jpeg', 'png', 'webp', 'avif', 'svg', 'gif']);
export const ALLOWED_VIDEO_FORMATS = new Set(['mp4', 'webm', 'mov']);
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB

export function signCloudinaryParams(params: Record<string, string | number>, apiSecret: string): string {
  const sorted = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== '')
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return crypto.createHash('sha1').update(`${sorted}${apiSecret}`).digest('hex');
}

export function generateSignedUploadParams(input: {
  folder: string;
  publicId?: string;
  resourceType?: 'image' | 'video';
}) {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    throw new BadRequestError(
      'Cloudinary credentials are not configured on the server',
      'CLOUDINARY_NOT_CONFIGURED'
    );
  }

  const resourceType = input.resourceType === 'video' ? 'video' : 'image';
  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign: Record<string, string | number> = {
    folder: input.folder,
    timestamp,
    ...(input.publicId ? { public_id: input.publicId } : {}),
  };

  const signature = signCloudinaryParams(paramsToSign, env.CLOUDINARY_API_SECRET);

  // NEVER return CLOUDINARY_API_SECRET
  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    resourceType,
    timestamp,
    folder: input.folder,
    ...(input.publicId ? { publicId: input.publicId } : {}),
    signature,
    uploadUrl: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`,
  };
}

export function buildResponsiveCloudinaryUrl(
  secureUrl: string,
  width: number,
  resourceType = 'image',
  format?: string | null
): string {
  if (format === 'svg' || secureUrl.toLowerCase().endsWith('.svg')) {
    return secureUrl;
  }
  const marker = resourceType === 'video' ? '/video/upload/' : '/image/upload/';
  const idx = secureUrl.indexOf(marker);
  if (idx === -1) {
    return secureUrl;
  }
  const prefix = secureUrl.slice(0, idx + marker.length);
  const rest = secureUrl.slice(idx + marker.length).replace(/^f_auto,q_auto,w_\d+,c_limit\//, '');
  return `${prefix}f_auto,q_auto,w_${width},c_limit/${rest}`;
}

export function buildVideoPosterUrl(secureUrl: string, width = 480): string {
  const marker = '/video/upload/';
  const idx = secureUrl.indexOf(marker);
  if (idx === -1) return secureUrl;
  const prefix = secureUrl.slice(0, idx + marker.length);
  const rest = secureUrl
    .slice(idx + marker.length)
    .replace(/^f_auto,q_auto,w_\d+,c_limit\//, '')
    .replace(/\.(mp4|webm|mov)(\?.*)?$/i, '.jpg');
  return `${prefix}so_1,f_jpg,q_auto,w_${width},c_limit/${rest}`;
}

export async function destroyCloudinaryAsset(
  publicId: string,
  resourceType: 'image' | 'video' | string = 'image'
): Promise<boolean> {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    return false;
  }

  const kind = resourceType === 'video' ? 'video' : 'image';
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signCloudinaryParams({ public_id: publicId, timestamp }, env.CLOUDINARY_API_SECRET);

  const body = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: env.CLOUDINARY_API_KEY,
    signature,
  });

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${kind}/destroy`,
    { method: 'POST', body }
  );
  return res.ok;
}
