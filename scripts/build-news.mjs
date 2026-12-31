#!/usr/bin/env node
/**
 * News Article Generator Script
 *
 * Compiles structured news JSON files in data/news/<slug>.json into static
 * editorial HTML pages at news/<slug>.html using partials/news-template.html
 * and the shared site partials (fonts, header, footer).
 *
 * Usage:
 *   node scripts/build-news.mjs          # Render all news articles
 *   node scripts/build-news.mjs --check  # Verify all generated articles match template & JSON
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_NEWS_DIR = path.join(ROOT_DIR, 'data', 'news');
const OUT_NEWS_DIR = path.join(ROOT_DIR, 'news');
const PARTIALS_DIR = path.join(ROOT_DIR, 'partials');

const SITE_URL = 'https://www.namastehikingtrek.com';

const CHECK_ICON_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

const VERIFY_ICON_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg>';

const WARN_ICON_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripTags(html = '') {
  return String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function estimateReadTime(post) {
  if (post.readTime) return post.readTime;
  const parts = [...(post.intro || [])];
  const takeaways = post.keyTakeaways || post.tldr;
  if (takeaways && Array.isArray(takeaways.items)) {
    parts.push(...takeaways.items);
  }
  for (const section of post.sections || []) {
    parts.push(section.title || '');
    for (const block of section.blocks || []) {
      if (block.html) parts.push(block.html);
      if (block.text) parts.push(block.text);
      if (block.heading) parts.push(block.heading);
      if (Array.isArray(block.paragraphs)) parts.push(...block.paragraphs);
      if (Array.isArray(block.items)) {
        for (const item of block.items) {
          if (typeof item === 'string') parts.push(item);
          else if (item.question) parts.push(item.question, item.answerText || item.answerHtml || '');
        }
      }
      if (Array.isArray(block.rows)) {
        for (const row of block.rows) parts.push(...row);
      }
    }
  }
  const wordCount = stripTags(parts.join(' ')).split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(3, Math.ceil(wordCount / 220));
  return `${minutes} min read`;
}

function toAbsoluteUrl(relPath = '') {
  if (/^https?:\/\//i.test(relPath)) return relPath;
  const cleaned = relPath.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
  return `${SITE_URL}/${cleaned}`;
}

function renderBlock(block) {
  switch (block.type) {
    case 'paragraph':
      return `<p>${block.html}</p>`;

    case 'h3':
      return `<h3>${escapeHtml(block.text)}</h3>`;

    case 'table': {
      const caption = block.caption ? `<caption>${escapeHtml(block.caption)}</caption>` : '';
      const thead = (block.headers || []).map((h) => `<th>${h}</th>`).join('');
      const tbody = (block.rows || [])
        .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`)
        .join('\n                      ');
      return `<div class="bp-tablewrap">
                    <table class="bp-table">
                      ${caption}
                      <thead>
                        <tr>${thead}</tr>
                      </thead>
                      <tbody>
                      ${tbody}
                      </tbody>
                    </table>
                  </div>`;
    }

    case 'verify': {
      const isWarn = block.variant === 'warn';
      const cls = isWarn ? 'bp-verify bp-verify--warn' : 'bp-verify';
      const icon = isWarn ? WARN_ICON_SVG : VERIFY_ICON_SVG;
      const body = (block.paragraphs || []).map((p) => `<p>${p}</p>`).join('\n                    ');
      return `<div class="${cls}">
                    <div class="bp-verify-head">${icon}<span>${escapeHtml(block.heading)}</span></div>
                    ${body}
                  </div>`;
    }

    case 'framework': {
      const body = (block.paragraphs || []).map((p) => `<p>${p}</p>`).join('\n                    ');
      return `<div class="bp-framework">
                    <div class="bp-framework-title">${escapeHtml(block.heading)}</div>
                    ${body}
                  </div>`;
    }

    case 'checks': {
      const cls = block.variant === 'no' ? 'bp-checks bp-checks--no' : 'bp-checks';
      const items = (block.items || []).map((item) => `<li>${item}</li>`).join('\n                    ');
      return `<ul class="${cls}">
                    ${items}
                  </ul>`;
    }

    case 'steps': {
      const items = (block.items || []).map((item) => `<li>${item}</li>`).join('\n                    ');
      return `<ol class="bp-steps">
                    ${items}
                  </ol>`;
    }

    case 'figure': {
      const cap = block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : '';
      return `<figure class="bp-figure">
                    <img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt)}" loading="lazy" decoding="async">
                    ${cap}
                  </figure>`;
    }

    case 'figurePair': {
      const figs = (block.items || [])
        .map((item) => {
          const cap = item.caption ? `<figcaption>${escapeHtml(item.caption)}</figcaption>` : '';
          return `<figure class="bp-figure">
                      <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt)}" loading="lazy" decoding="async">
                      ${cap}
                    </figure>`;
        })
        .join('\n                    ');
      return `<div class="bp-figure-pair">
                    ${figs}
                  </div>`;
    }

    case 'faq': {
      const items = (block.items || [])
        .map(
          (item) => `<details class="bp-faq-item">
                      <summary><h3 class="bp-faq-q">${escapeHtml(item.question)}</h3></summary>
                      <div class="bp-faq-answer">
                        <p>${item.answerHtml}</p>
                      </div>
                    </details>`
        )
        .join('\n                    ');
      return `<div class="bp-faq">
                    ${items}
                  </div>`;
    }

    case 'inlineCta': {
      const eyebrow = block.eyebrow
        ? `<span class="bp-inline-cta-eyebrow">${escapeHtml(block.eyebrow)}</span>`
        : '';
      const links = (block.links || [])
        .map((l) => `<a href="${escapeHtml(l.href)}" class="bp-secondary-link">${escapeHtml(l.label)}</a>`)
        .join('\n                      ');
      return `<div class="bp-inline-cta">
                    ${eyebrow}
                    <h3>${escapeHtml(block.heading)}</h3>
                    <p>${escapeHtml(block.description)}</p>
                    <div class="bp-inline-cta-actions">
                      <button type="button" class="bp-cta-btn open-inquiry-btn">${escapeHtml(block.buttonLabel)}</button>
                      ${links}
                    </div>
                  </div>`;
    }

    default:
      throw new Error(`Unsupported block type: ${block.type}`);
  }
}

function buildJsonLd(post, canonicalUrl) {
  const faqItems = [];
  for (const section of post.sections || []) {
    for (const block of section.blocks || []) {
      if (block.type === 'faq' && Array.isArray(block.items)) {
        for (const item of block.items) {
          faqItems.push({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answerText || stripTags(item.answerHtml),
            },
          });
        }
      }
    }
  }

  const graph = [
    {
      '@type': 'NewsArticle',
      '@id': `${canonicalUrl}#article`,
      headline: post.title,
      description: post.seoDescription,
      image: [toAbsoluteUrl(post.coverImage)],
      datePublished: post.isoDate,
      dateModified: post.isoDate,
      articleSection: post.category,
      author: {
        '@type': 'Person',
        name: post.author.name,
        jobTitle: post.author.role,
        url: toAbsoluteUrl(post.author.profileUrl),
      },
      publisher: {
        '@type': 'Organization',
        name: 'Namaste Hiking Trek',
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/images/logo.png`,
        },
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'News', item: `${SITE_URL}/news` },
        { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl },
      ],
    },
  ];

  if (faqItems.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: faqItems,
    });
  }

  return `<script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2)}\n  </script>`;
}

function renderRelatedNews(relatedNews) {
  if (!Array.isArray(relatedNews) || relatedNews.length === 0) return '';
  const cards = relatedNews
    .map(
      (item) => `<a href="${escapeHtml(item.href)}" class="bp-related-card">
            <div class="bp-related-img">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.alt)}" loading="lazy" decoding="async">
            </div>
            <div class="bp-related-body">
              <span class="bp-related-cat">${escapeHtml(item.category)}</span>
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.description)}</p>
              <span class="bp-related-more">Read story →</span>
            </div>
          </a>`
    )
    .join('\n          ');

  return `<section class="bp-related-section" aria-label="Related news">
      <div class="bp-container">
        <div class="bp-related-header">
          <div>
            <div class="bp-related-eyebrow">More Dispatches</div>
            <h2>Latest Himalayan News</h2>
          </div>
          <a href="../news" class="bp-related-all">Explore all news →</a>
        </div>
        <div class="bp-related-grid">
          ${cards}
        </div>
      </div>
    </section>`;
}

function renderPost(post, partials) {
  const canonicalUrl = `${SITE_URL}/news/${post.slug}`;
  const ogImage = toAbsoluteUrl(post.coverImage);
  const readTime = estimateReadTime(post);

  const siteFonts = `<!-- SITE_FONTS_START -->\n${partials.fonts.trimEnd()}\n  <!-- SITE_FONTS_END -->`;
  const siteHeader = `<!-- SITE_HEADER_START -->\n${partials.header.replace(/\{\{ROOT\}\}/g, '../').trimEnd()}\n  <!-- SITE_HEADER_END -->`;
  const siteFooter = `<!-- SITE_FOOTER_START -->\n${partials.footer.replace(/\{\{ROOT\}\}/g, '../').trimEnd()}\n  <!-- SITE_FOOTER_END -->`;

  const introList = Array.isArray(post.intro) ? post.intro : [];
  const hasExplicitLead = typeof post.lead === 'string' && post.lead.trim().length > 0;
  const heroLeadHtml = hasExplicitLead ? post.lead.trim() : (introList[0] || '');
  const bodyIntroItems = hasExplicitLead ? introList : introList.slice(1);
  const introHtml =
    bodyIntroItems.length > 0
      ? `<div class="bp-body-intro">\n                  ${bodyIntroItems
          .map((p) => `<p>${p}</p>`)
          .join('\n                  ')}\n                </div>`
      : '';

  const takeaways = post.keyTakeaways || post.tldr;
  const tldrHtml = takeaways
    ? `<section class="bp-tldr" id="key-takeaways" aria-labelledby="key-takeaways-heading">
                  <h2 class="bp-tldr-title" id="key-takeaways-heading">${escapeHtml(takeaways.title || 'Key Takeaways')}</h2>
                  <ul class="bp-tldr-list">
                    ${takeaways.items
                      .map(
                        (item) => `<li><span class="bp-tldr-check">${CHECK_ICON_SVG}</span><span>${item}</span></li>`
                      )
                      .join('\n                    ')}
                  </ul>
                </section>`
    : '';

  const tocHtml = (post.sections || [])
    .map((sec, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const label = sec.tocTitle || sec.title;
      return `<li><a href="#${escapeHtml(sec.id)}" class="bp-toc-link"><span class="bp-toc-num">${num}</span><span>${escapeHtml(label)}</span></a></li>`;
    })
    .join('\n                    ');

  const sectionsHtml = (post.sections || [])
    .map((sec) => {
      const blocksHtml = (sec.blocks || []).map(renderBlock).join('\n                  ');
      return `<section class="bp-section" id="${escapeHtml(sec.id)}">
                  <h2>${escapeHtml(sec.title)}</h2>
                  ${blocksHtml}
                </section>`;
    })
    .join('\n\n                ');

  const metaDescription = escapeHtml(post.seoDescription || stripTags(heroLeadHtml));

  const replacements = {
    SEO_TITLE: escapeHtml(post.seoTitle || `${post.title} — Namaste Hiking Trek`),
    SEO_DESCRIPTION: metaDescription,
    CANONICAL_URL: canonicalUrl,
    OG_TITLE: escapeHtml(post.title),
    OG_DESCRIPTION: metaDescription,
    OG_IMAGE: ogImage,
    ISO_DATE: escapeHtml(post.isoDate),
    JSON_LD: buildJsonLd(post, canonicalUrl),
    SITE_FONTS: siteFonts,
    SITE_HEADER: siteHeader,
    SITE_FOOTER: siteFooter,
    CATEGORY: escapeHtml(post.category),
    TITLE: escapeHtml(post.title),
    LEAD: heroLeadHtml,
    AUTHOR_NAME: escapeHtml(post.author.name),
    AUTHOR_SHORT_NAME: escapeHtml(post.author.shortName || post.author.name.split(' ')[0]),
    AUTHOR_ROLE: escapeHtml(post.author.role),
    AUTHOR_AVATAR: escapeHtml(post.author.avatar),
    AUTHOR_PROFILE_URL: escapeHtml(post.author.profileUrl),
    AUTHOR_BIO: escapeHtml(post.author.bio),
    AUTHOR_BADGE_HTML: post.author.badge
      ? `<span class="bp-author-badge">${escapeHtml(post.author.badge)}</span>`
      : '',
    AUTHOR_CREDENTIALS_HTML:
      Array.isArray(post.author.credentials) && post.author.credentials.length > 0
        ? `<ul class="bp-author-creds">${post.author.credentials
            .map((c) => `<li>${escapeHtml(c)}</li>`)
            .join('')}</ul>`
        : '',
    UPDATED_DATE: escapeHtml(post.updatedDate),
    READ_TIME: escapeHtml(readTime),
    COVER_IMAGE: escapeHtml(post.coverImage),
    COVER_ALT: escapeHtml(post.coverAlt),
    INTRO_HTML: introHtml,
    TLDR_HTML: tldrHtml,
    TOC_HTML: tocHtml,
    SECTIONS_HTML: sectionsHtml,
    RELATED_NEWS_HTML: renderRelatedNews(post.relatedNews || post.relatedGuides),
  };

  let html = partials.template;
  for (const [key, value] of Object.entries(replacements)) {
    html = html.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), () => value);
  }

  return html;
}

function main() {
  const isCheck = process.argv.includes('--check');

  if (!fs.existsSync(DATA_NEWS_DIR)) {
    console.error(`Missing news data directory: ${DATA_NEWS_DIR}`);
    process.exit(1);
  }

  const partials = {
    template: fs.readFileSync(path.join(PARTIALS_DIR, 'news-template.html'), 'utf8').replace(/\r\n/g, '\n'),
    fonts: fs.readFileSync(path.join(PARTIALS_DIR, 'fonts.html'), 'utf8').replace(/\r\n/g, '\n'),
    header: fs.readFileSync(path.join(PARTIALS_DIR, 'header.html'), 'utf8').replace(/\r\n/g, '\n'),
    footer: fs.readFileSync(path.join(PARTIALS_DIR, 'footer.html'), 'utf8').replace(/\r\n/g, '\n'),
  };

  const jsonFiles = fs
    .readdirSync(DATA_NEWS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  if (!isCheck) {
    fs.mkdirSync(OUT_NEWS_DIR, { recursive: true });
  }

  const outOfSync = [];
  let builtCount = 0;

  for (const file of jsonFiles) {
    const post = JSON.parse(fs.readFileSync(path.join(DATA_NEWS_DIR, file), 'utf8'));
    const rendered = renderPost(post, partials);
    const outPath = path.join(OUT_NEWS_DIR, `${post.slug}.html`);

    const existing = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8').replace(/\r\n/g, '\n') : null;
    if (existing !== rendered) {
      if (isCheck) {
        outOfSync.push(path.relative(ROOT_DIR, outPath));
      } else {
        fs.writeFileSync(outPath, rendered, 'utf8');
        builtCount++;
      }
    }
  }

  if (isCheck) {
    if (outOfSync.length > 0) {
      console.error(`News article(s) out of sync: ${outOfSync.join(', ')}`);
      process.exit(1);
    }
    console.log(`OK: All ${jsonFiles.length} news article(s) are up to date.`);
    return;
  }

  console.log(`Built ${builtCount} of ${jsonFiles.length} news article(s) into news/.`);
}

main();
