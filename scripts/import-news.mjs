#!/usr/bin/env node
/**
 * Idempotent importer for structured frontend news dispatches in `data/news/*.json`.
 *
 * Syncs each JSON news dispatch into Postgres (`BlogCategory`, `BlogPost` with
 * `contentJson.postType = 'news'`, `SeoMetadata`) so every live `/news/<slug>`
 * dispatch is editable in the Admin Dashboard's News & Updates studio.
 *
 * Usage:
 *   node scripts/import-news.mjs           # insert missing news dispatches
 *   node scripts/import-news.mjs --force   # overwrite existing dispatches from JSON
 *   node scripts/import-news.mjs --dry-run # parse & validate without writing to DB
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_NEWS_DIR = path.join(ROOT_DIR, 'data', 'news');
const apiDir = path.resolve(ROOT_DIR, 'apps', 'api');
const require = createRequire(path.join(apiDir, 'package.json'));

require('dotenv').config({ path: path.join(apiDir, '.env'), override: true });
const { PrismaClient, PublicationStatus, SeoEntityType } = require('@prisma/client');

const prisma = new PrismaClient();
const force = process.argv.includes('--force');
const dryRun = process.argv.includes('--dry-run');
const SITE_ORIGIN = 'https://www.namastehikingtrek.com';

function toSlug(str = '') {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function stripTags(html = '') {
  return String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function normalizeImagePath(src = '') {
  return String(src || '').replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
}

function escapeHtml(str = '') {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function resolveAbsoluteImage(src = '') {
  const cleaned = normalizeImagePath(src);
  if (!cleaned) return '';
  if (/^(https?:)?\/\//i.test(cleaned) || cleaned.startsWith('data:')) return cleaned;
  return `${SITE_ORIGIN}/${cleaned}`;
}

function compileHtmlFromJson(post) {
  const parts = [];

  if (post.coverImage) {
    const coverUrl = resolveAbsoluteImage(post.coverImage);
    if (coverUrl) {
      parts.push(
        `<figure class="bp-cover"><img src="${escapeHtml(coverUrl)}" alt="${escapeHtml(post.coverAlt || post.title || '')}" loading="eager" decoding="async" /></figure>`
      );
    }
  }

  const introArr = Array.isArray(post.intro) ? post.intro : [];
  const hasExplicitLead = typeof post.lead === 'string' && post.lead.trim().length > 0;
  const bodyIntro = hasExplicitLead ? introArr : introArr.slice(1);

  for (const p of bodyIntro) {
    if (p && String(p).trim()) parts.push(`<p>${String(p).trim()}</p>`);
  }

  const takeaways = post.keyTakeaways || post.tldr;
  if (takeaways && Array.isArray(takeaways.items)) {
    const items = takeaways.items.map((x) => String(x || '').trim()).filter(Boolean);
    if (items.length > 0) {
      parts.push(
        `<section class="bp-tldr" id="key-takeaways" aria-labelledby="key-takeaways-heading"><h2 class="bp-tldr-title" id="key-takeaways-heading">${escapeHtml(
          takeaways.title || 'Key Takeaways'
        )}</h2><ul class="bp-tldr-list">${items.map((it) => `<li>${it}</li>`).join('')}</ul></section>`
      );
    }
  }

  for (const sec of post.sections || []) {
    if (sec?.title && String(sec.title).trim()) {
      parts.push(`<h2>${escapeHtml(String(sec.title).trim())}</h2>`);
    }
    for (const block of sec?.blocks || []) {
      switch (block?.type) {
        case 'paragraph':
          if (block.html && String(block.html).trim()) parts.push(`<p>${String(block.html).trim()}</p>`);
          break;
        case 'h3':
          if (block.text && String(block.text).trim()) parts.push(`<h3>${escapeHtml(String(block.text).trim())}</h3>`);
          break;
        case 'table':
          parts.push(
            `<table><thead><tr>${(block.headers || []).map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${(block.rows || [])
              .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
              .join('')}</tbody></table>`
          );
          break;
        case 'verify':
        case 'framework':
          parts.push(
            `<blockquote><strong>${escapeHtml(block.heading || '')}</strong>${(block.paragraphs || [])
              .filter((p) => p && String(p).trim())
              .map((p) => `<p>${String(p).trim()}</p>`)
              .join('')}</blockquote>`
          );
          break;
        case 'checks':
          parts.push(`<ul>${(block.items || []).filter((x) => x && String(x).trim()).map((x) => `<li>${x}</li>`).join('')}</ul>`);
          break;
        case 'steps':
          parts.push(`<ol>${(block.items || []).filter((x) => x && String(x).trim()).map((x) => `<li>${x}</li>`).join('')}</ol>`);
          break;
        case 'figure':
          if (block.src) {
            parts.push(
              `<figure><img src="${escapeHtml(resolveAbsoluteImage(block.src))}" alt="${escapeHtml(block.alt || '')}" />${
                block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : ''
              }</figure>`
            );
          }
          break;
        case 'figurePair':
          for (const item of block.items || []) {
            if (item?.src) {
              parts.push(
                `<figure><img src="${escapeHtml(resolveAbsoluteImage(item.src))}" alt="${escapeHtml(item.alt || '')}" />${
                  item.caption ? `<figcaption>${escapeHtml(item.caption)}</figcaption>` : ''
                }</figure>`
              );
            }
          }
          break;
        case 'faq':
          for (const it of block.items || []) {
            if (it?.question) {
              parts.push(`<h3>${escapeHtml(it.question)}</h3><p>${it.answerHtml || it.answerText || ''}</p>`);
            }
          }
          break;
        case 'inlineCta':
          if (block.heading) {
            parts.push(`<h3>${escapeHtml(block.heading)}</h3><p>${escapeHtml(block.description || '')}</p>`);
          }
          break;
      }
    }
  }
  return parts.join('\n');
}

function buildNewsContentJson(post) {
  const introArr = Array.isArray(post.intro) ? post.intro : [];
  const hasExplicitLead = typeof post.lead === 'string' && post.lead.trim().length > 0;
  const lead = hasExplicitLead ? post.lead.trim() : introArr[0] || '';
  const related = Array.isArray(post.relatedNews)
    ? post.relatedNews
    : Array.isArray(post.relatedGuides)
      ? post.relatedGuides
      : [];

  return {
    schemaVersion: 2,
    postType: 'news',
    editorMode: 'richtext',
    lead,
    intro: [],
    coverImageUrl: normalizeImagePath(post.coverImage),
    coverAlt: post.coverAlt || post.title,
    updatedDate: post.updatedDate || '',
    isoDate: post.isoDate || new Date().toISOString().slice(0, 10),
    readTimeOverride: post.readTime || '',
    author: {
      name: post.author?.name || 'Lal Gurung',
      shortName: post.author?.shortName || (post.author?.name || 'Lal').split(' ')[0],
      role: post.author?.role || 'Founder & Head of Trekking Operations',
      badge: post.author?.badge || 'NATHM Licensed Guide',
      credentials: Array.isArray(post.author?.credentials) ? post.author.credentials : [],
      avatar: normalizeImagePath(post.author?.avatar || 'images/team/lal-gurung.avif'),
      profileUrl: post.author?.profileUrl || '../team/lal-gurung',
      bio: post.author?.bio || '',
    },
    keyTakeaways: {
      enabled: false,
      title: (post.keyTakeaways || post.tldr)?.title || 'Key Takeaways',
      items: [],
    },
    sections: [],
    sidebarCta: {
      enabled: true,
      badge: 'Kathmandu Operations Desk',
      heading: 'Questions About Trail Conditions or Permits?',
      description:
        'Get live updates on permits, Lukla flights, and route conditions directly from our licensed Kathmandu team.',
      bullets: [
        'Verified permit & park entry updates',
        'Current trail & seasonal weather advice',
        'Flexible departure & flight planning',
      ],
      buttonLabel: 'Get Live Trail Advice →',
      buttonHref: '../contact',
      trustNote: 'Licensed team · Replies within 4 hrs',
    },
    relatedGuides: related.map((g) => ({
      ...g,
      image: normalizeImagePath(g.image),
    })),
  };
}

function estimateMinutes(post) {
  const html = compileHtmlFromJson(post);
  const words = stripTags(html).split(/\s+/).filter(Boolean).length;
  return Math.max(3, Math.ceil(words / 220));
}

async function main() {
  if (!fs.existsSync(DATA_NEWS_DIR)) {
    console.error(`Missing data/news directory: ${DATA_NEWS_DIR}`);
    process.exit(1);
  }

  const files = fs
    .readdirSync(DATA_NEWS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  console.log(`Found ${files.length} news dispatch JSON file(s) in data/news/.`);

  for (let idx = 0; idx < files.length; idx += 1) {
    const file = files[idx];
    const raw = JSON.parse(fs.readFileSync(path.join(DATA_NEWS_DIR, file), 'utf8'));
    const slug = raw.slug || toSlug(file.replace(/\.json$/i, ''));
    const categoryName = raw.category || 'Trail & Permits';
    const categorySlug = toSlug(categoryName);
    const contentJson = buildNewsContentJson(raw);
    const contentHtml = compileHtmlFromJson(raw);
    const readingTimeMin = estimateMinutes(raw);
    const excerpt = raw.seoDescription || stripTags(contentJson.lead).slice(0, 260);
    const isFeatured = idx === 0;

    if (dryRun) {
      console.log(
        `[DRY RUN] news/${slug} | category="${categoryName}" | readTime=${readingTimeMin}m | featured=${isFeatured}`
      );
      continue;
    }

    const matchedCategory = await prisma.blogCategory.findFirst({
      where: { slug: categorySlug },
    });
    const category =
      matchedCategory ||
      (await prisma.blogCategory.create({
        data: { name: categoryName, slug: categorySlug },
      }));

    const existing = await prisma.blogPost.findUnique({ where: { slug } });
    if (existing && !force) {
      console.log(`Skipping existing news dispatch "${slug}" (pass --force to overwrite).`);
      continue;
    }

    const publishedAt = raw.isoDate ? new Date(`${raw.isoDate}T00:00:00Z`) : new Date();
    const post = existing
      ? await prisma.blogPost.update({
          where: { id: existing.id },
          data: {
            title: raw.title,
            categoryId: category.id,
            excerpt,
            contentJson,
            contentHtmlSanitized: contentHtml,
            readingTimeMin,
            isFeatured,
            status: PublicationStatus.PUBLISHED,
            publishedAt,
            deletedAt: null,
          },
        })
      : await prisma.blogPost.create({
          data: {
            title: raw.title,
            slug,
            categoryId: category.id,
            excerpt,
            contentJson,
            contentHtmlSanitized: contentHtml,
            readingTimeMin,
            isFeatured,
            status: PublicationStatus.PUBLISHED,
            publishedAt,
          },
        });

    await prisma.seoMetadata.upsert({
      where: { entityType_entityId: { entityType: SeoEntityType.BLOG_POST, entityId: post.id } },
      update: {
        metaTitle: raw.seoTitle || `${raw.title} — Namaste Hiking Trek`,
        metaDescription: raw.seoDescription || excerpt,
        canonicalUrl: `${SITE_ORIGIN}/news/${slug}`,
        robotsDirective: 'index, follow',
        ogTitle: raw.title,
        ogDescription: raw.seoDescription || excerpt,
        includeInSitemap: true,
      },
      create: {
        entityType: SeoEntityType.BLOG_POST,
        entityId: post.id,
        metaTitle: raw.seoTitle || `${raw.title} — Namaste Hiking Trek`,
        metaDescription: raw.seoDescription || excerpt,
        canonicalUrl: `${SITE_ORIGIN}/news/${slug}`,
        robotsDirective: 'index, follow',
        ogTitle: raw.title,
        ogDescription: raw.seoDescription || excerpt,
        includeInSitemap: true,
      },
    });

    console.log(`${existing ? 'Updated' : 'Imported'} news dispatch: /news/${slug}`);
  }
}

main()
  .catch((err) => {
    console.error('News import failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
