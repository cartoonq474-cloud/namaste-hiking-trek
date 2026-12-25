#!/usr/bin/env node
/**
 * Idempotent batch importer: uploads all frontend images & videos
 * (images/, Trek Images/, team images/, video/) to Cloudinary via signed API
 * requests and registers them in PostgreSQL media_assets for the Admin Media Library.
 *
 * Usage:
 *   node scripts/import-media.mjs
 *   node scripts/import-media.mjs --dry-run
 *   node scripts/import-media.mjs --limit=10
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const envPath = path.resolve(__dirname, '../apps/api/.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m) {
      process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || '';
const API_KEY = process.env.CLOUDINARY_API_KEY || '';
const API_SECRET = process.env.CLOUDINARY_API_SECRET || '';

const dryRun = process.argv.includes('--dry-run');
const limitArg = process.argv.find((a) => a.startsWith('--limit='));
const limitCount = limitArg ? Math.max(1, Number(limitArg.split('=')[1])) : Infinity;

if (!dryRun && (!CLOUD_NAME || !API_KEY || !API_SECRET)) {
  console.error('Cloudinary credentials missing in apps/api/.env');
  process.exit(1);
}

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.svg', '.gif']);
const VIDEO_EXTS = new Set(['.mp4', '.webm', '.mov']);
const SOURCE_DIRS = ['images', 'Trek Images', 'team images', 'video'];

function slugSegment(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function toHumanTitle(filename) {
  return filename
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function resolveTargetFolder(relPosix) {
  const low = relPosix.toLowerCase();
  if (low.startsWith('video/')) return 'nht/videos';
  if (low.startsWith('team images/')) return 'nht/team';
  if (low.startsWith('trek images/') || low.startsWith('images/treks/')) return 'nht/treks';
  if (low.startsWith('images/tours/')) return 'nht/tours';
  if (low.startsWith('images/destinations/')) return 'nht/destinations';
  if (low.startsWith('images/blogs/')) return 'nht/blogs';
  return 'nht/general';
}

function buildPublicIdPart(relPosix) {
  const ext = path.extname(relPosix).toLowerCase().slice(1);
  const noExt = relPosix.replace(/\.[^.]+$/, '');
  const base = noExt
    .split('/')
    .map(slugSegment)
    .filter(Boolean)
    .join('--')
    .slice(0, 170);
  return ext ? `${base}-${ext}` : base;
}

function signParams(params) {
  const sorted = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== '')
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return crypto.createHash('sha1').update(`${sorted}${API_SECRET}`).digest('hex');
}

function collectAssets() {
  const assets = [];
  for (const dirName of SOURCE_DIRS) {
    const absRoot = path.join(ROOT_DIR, dirName);
    if (!fs.existsSync(absRoot)) continue;
    const walk = (dir) => {
      for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, ent.name);
        if (ent.isDirectory()) {
          walk(full);
          continue;
        }
        const ext = path.extname(ent.name).toLowerCase();
        const isVideo = VIDEO_EXTS.has(ext);
        const isImage = IMAGE_EXTS.has(ext);
        if (!isVideo && !isImage) continue;

        const stat = fs.statSync(full);
        const relPosix = path.relative(ROOT_DIR, full).split(path.sep).join('/');
        const folder = resolveTargetFolder(relPosix);
        const publicIdName = buildPublicIdPart(relPosix);
        const fullPublicId = `${folder}/${publicIdName}`;

        assets.push({
          fullPath: full,
          relPosix,
          resourceType: isVideo ? 'video' : 'image',
          ext: ext.slice(1),
          bytes: stat.size,
          folder,
          publicIdName,
          fullPublicId,
          title: toHumanTitle(ent.name),
        });
      }
    };
    walk(absRoot);
  }
  return assets;
}

async function uploadOne(asset) {
  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = {
    folder: asset.folder,
    overwrite: 'true',
    public_id: asset.publicIdName,
    timestamp,
  };
  const signature = signParams(paramsToSign);

  const fileBuf = fs.readFileSync(asset.fullPath);
  const form = new FormData();
  form.append('file', new Blob([fileBuf]), path.basename(asset.fullPath));
  form.append('api_key', API_KEY);
  form.append('timestamp', String(timestamp));
  form.append('folder', asset.folder);
  form.append('public_id', asset.publicIdName);
  form.append('overwrite', 'true');
  form.append('signature', signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${asset.resourceType}/upload`;
  const res = await fetch(endpoint, { method: 'POST', body: form });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.secure_url) {
    throw new Error(json?.error?.message || `HTTP ${res.status}`);
  }
  return json;
}

const prisma = new PrismaClient();

async function main() {
  const allAssets = collectAssets();
  const existingRows = await prisma.mediaAsset.findMany({
    where: { deletedAt: null },
    select: { cloudinaryPublicId: true },
  });
  const existingSet = new Set(existingRows.map((r) => r.cloudinaryPublicId));

  const pending = allAssets.filter((a) => !existingSet.has(a.fullPublicId)).slice(0, limitCount);
  console.log(
    `Discovered ${allAssets.length} frontend media files (${existingSet.size} already in Media Library, ${pending.length} to import).`
  );

  if (dryRun) {
    for (const sample of pending.slice(0, 15)) {
      console.log(`  [dry-run] ${sample.resourceType.padEnd(5)} ${sample.folder} -> ${sample.fullPublicId}`);
    }
    return;
  }

  let cursor = 0;
  let imported = 0;
  let failed = 0;
  const concurrency = 4;

  async function worker() {
    while (cursor < pending.length) {
      const idx = cursor++;
      const item = pending[idx];
      let attempt = 0;
      while (attempt < 2) {
        attempt++;
        try {
          const cloud = await uploadOne(item);
          await prisma.mediaAsset.upsert({
            where: { cloudinaryPublicId: cloud.public_id },
            update: {
              secureUrl: cloud.secure_url,
              resourceType: item.resourceType,
              format: String(cloud.format || item.ext).toLowerCase(),
              bytes: Number(cloud.bytes || item.bytes),
              width: cloud.width ? Number(cloud.width) : null,
              height: cloud.height ? Number(cloud.height) : null,
              folder: item.folder,
              title: item.title,
              altText: item.title,
              deletedAt: null,
            },
            create: {
              cloudinaryPublicId: cloud.public_id,
              secureUrl: cloud.secure_url,
              resourceType: item.resourceType,
              format: String(cloud.format || item.ext).toLowerCase(),
              bytes: Number(cloud.bytes || item.bytes),
              width: cloud.width ? Number(cloud.width) : null,
              height: cloud.height ? Number(cloud.height) : null,
              folder: item.folder,
              title: item.title,
              altText: item.title,
              caption: `Imported from frontend: ${item.relPosix}`,
            },
          });
          imported++;
          if (imported % 25 === 0 || imported === pending.length) {
            console.log(`Imported ${imported}/${pending.length} (${item.relPosix})`);
          }
          break;
        } catch (err) {
          if (attempt >= 2) {
            failed++;
            console.error(`Failed [${item.relPosix}]:`, err instanceof Error ? err.message : err);
          }
        }
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, pending.length) }, () => worker()));
  console.log(`Media import finished: ${imported} imported, ${failed} failed, ${existingSet.size} previously present.`);
  if (failed > 0) process.exitCode = 1;
}

main()
  .catch((err) => {
    console.error('Media import error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
