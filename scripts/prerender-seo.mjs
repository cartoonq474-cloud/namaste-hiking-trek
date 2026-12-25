#!/usr/bin/env node
/**
 * Build-time SEO Pre-Renderer for Namaste Hiking Trek (Pure HTML compatible).
 *
 * Fetches published blog articles and active 301/302 redirects from the Express API,
 * generates search-engine-crawlable static HTML files at /blog/<slug>/index.html
 * with complete meta tags & JSON-LD Article schema, and generates Vercel 301 redirect rules.
 *
 * Usage:
 *   API_BASE_URL=https://api.namastehikingtrek.com node scripts/prerender-seo.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const API_BASE = (process.env.API_BASE_URL || 'http://localhost:4000').replace(/\/+$/, '');
const SITE_ORIGIN = (process.env.SITE_ORIGIN || 'https://namastehikingtrek.com').replace(/\/+$/, '');
const ENABLE_INDEXING = process.env.ENABLE_SEARCH_INDEXING === 'true';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function fetchJson(endpoint) {
  const res = await fetch(`${API_BASE}${endpoint}`, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`GET ${endpoint} failed with HTTP ${res.status}`);
  return res.json();
}

function renderBlogHtml(post) {
  const title = post.seo?.metaTitle || `${post.title} — Namaste Hiking Trek`;
  const description = post.seo?.metaDescription || post.excerpt || post.title;
  const canonical = post.seo?.canonicalUrl || `${SITE_ORIGIN}/blog/${post.slug}/`;
  const robots = ENABLE_INDEXING ? (post.seo?.robotsDirective || 'index, follow') : 'noindex, nofollow';
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description,
    mainEntityOfPage: canonical,
    datePublished: post.publishedAt || post.createdAt,
    author: { '@type': 'Organization', name: post.author?.fullName || 'Namaste Hiking Trek' },
    publisher: { '@type': 'Organization', name: 'Namaste Hiking Trek', url: SITE_ORIGIN },
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="${escapeHtml(robots)}" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <link rel="canonical" href="${escapeHtml(canonical)}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${escapeHtml(post.seo?.ogTitle || title)}" />
  <meta property="og:description" content="${escapeHtml(post.seo?.ogDescription || description)}" />
  <meta property="og:url" content="${escapeHtml(canonical)}" />
  <link rel="icon" href="../../favicon.ico" sizes="any" />
  <link rel="stylesheet" href="../../index.css" />
  <script type="application/ld+json">${jsonLd}</script>
</head>
<body>
  <header class="main-header">
    <div class="container flex-between">
      <a href="../../index.html" class="logo-brand" aria-label="Namaste Hiking Trek">
        <img src="../../images/logo.png" alt="Namaste Hiking Trek Logo" width="52" height="52" />
        <div class="logo-text-group">
          <span class="brand-title">NAMASTE</span>
          <span class="brand-subtitle">HIKING TREK</span>
        </div>
      </a>
      <a href="../../blogs.html" class="btn btn-primary">← All Articles</a>
    </div>
  </header>
  <main class="section-padding">
    <div class="container" style="max-width: 860px;">
      <article>
        <span class="pill pill-copper">${escapeHtml(post.category?.name || 'Himalayan Insights')}</span>
        <h1 style="font-size:2.3rem;margin:12px 0 8px;">${escapeHtml(post.title)}</h1>
        <p style="color:#64748b;font-size:0.9rem;margin-bottom:20px;">${post.readingTimeMin || 5} min read</p>
        <div class="nht-article-body" style="line-height:1.8;font-size:1.05rem;">${post.contentHtmlSanitized || ''}</div>
      </article>
    </div>
  </main>
</body>
</html>
`;
}

async function main() {
  console.log(`Pre-rendering published blog articles from ${API_BASE}...`);
  const listRes = await fetchJson('/api/v1/blogs?page=1&limit=100');
  const posts = listRes.data || [];

  let rendered = 0;
  for (const summary of posts) {
    const detailRes = await fetchJson(`/api/v1/blogs/${encodeURIComponent(summary.slug)}`);
    const post = detailRes.data;
    const outDir = path.join(ROOT, 'blog', post.slug);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), renderBlogHtml(post), 'utf8');
    rendered++;
  }

  console.log(`Pre-rendered ${rendered} blog article page(s) to /blog/<slug>/index.html.`);
}

main().catch((err) => {
  console.error('Pre-render failed:', err.message);
  process.exit(1);
});
