#!/usr/bin/env node
/**
 * Trek Template Extraction & Migration Script
 *
 * Extracts structured trek data from all treks/<slug>/index.html pages into
 * data/treks/<slug>.json and renders/standardizes every trek HTML page from
 * partials/trek-template.html (modeled on the fixed Everest Base Camp page).
 *
 * Usage:
 *   node scripts/migrate-treks.mjs --extract   # Extract JSON data & audit report only
 *   node scripts/migrate-treks.mjs --apply     # Render all trek pages from JSON + template
 *   node scripts/migrate-treks.mjs --check     # Verify all trek pages match template + partials
 *   node scripts/migrate-treks.mjs             # Run --extract followed by --apply
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const TREKS_DIR = path.join(ROOT_DIR, 'treks');
const DATA_TREKS_DIR = path.join(ROOT_DIR, 'data', 'treks');
const TEMPLATE_PATH = path.join(ROOT_DIR, 'partials', 'trek-template.html');
const HEADER_PATH = path.join(ROOT_DIR, 'partials', 'header.html');
const FOOTER_PATH = path.join(ROOT_DIR, 'partials', 'footer.html');

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link',
  'meta', 'param', 'source', 'track', 'wbr', 'path', 'circle', 'rect',
  'line', 'polyline', 'polygon', 'stop', 'use'
]);

/**
 * Finds the end of an HTML opening tag starting at `<` while respecting quotes.
 */
function findOpenTagEnd(html, startIdx) {
  let inSingle = false;
  let inDouble = false;
  for (let i = startIdx + 1; i < html.length; i++) {
    const ch = html[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === '>' && !inSingle && !inDouble) return i;
  }
  return -1;
}

/**
 * Given the start index of `<tag ...>`, returns balanced bounds `{ start, openEnd, closeStart, end, outerHtml, innerHtml }`.
 */
function findBalancedElement(html, startIdx) {
  const openEnd = findOpenTagEnd(html, startIdx);
  if (openEnd === -1) return null;

  const openTag = html.slice(startIdx, openEnd + 1);
  const tagNameMatch = openTag.match(/^<\s*([a-zA-Z0-9-]+)/);
  if (!tagNameMatch) return null;
  const tagName = tagNameMatch[1].toLowerCase();

  if (openTag.endsWith('/>') || VOID_TAGS.has(tagName)) {
    return {
      start: startIdx,
      openEnd,
      closeStart: openEnd + 1,
      end: openEnd + 1,
      outerHtml: openTag,
      innerHtml: ''
    };
  }

  let depth = 1;
  let pos = openEnd + 1;
  while (pos < html.length) {
    const lt = html.indexOf('<', pos);
    if (lt === -1) break;

    if (html.startsWith('<!--', lt)) {
      const commentEnd = html.indexOf('-->', lt + 4);
      pos = commentEnd === -1 ? html.length : commentEnd + 3;
      continue;
    }

    const gt = findOpenTagEnd(html, lt);
    if (gt === -1) break;
    const tagStr = html.slice(lt, gt + 1);

    if (tagStr.startsWith('</')) {
      const closeNameM = tagStr.match(/^<\/\s*([a-zA-Z0-9-]+)/);
      if (closeNameM && closeNameM[1].toLowerCase() === tagName) {
        depth--;
        if (depth === 0) {
          return {
            start: startIdx,
            openEnd,
            closeStart: lt,
            end: gt + 1,
            outerHtml: html.slice(startIdx, gt + 1),
            innerHtml: html.slice(openEnd + 1, lt)
          };
        }
      }
      pos = gt + 1;
      continue;
    }

    const innerNameM = tagStr.match(/^<\s*([a-zA-Z0-9-]+)/);
    if (innerNameM) {
      const innerName = innerNameM[1].toLowerCase();
      if ((innerName === 'script' || innerName === 'style') && !tagStr.endsWith('/>')) {
        const endRaw = html.toLowerCase().indexOf(`</${innerName}`, gt + 1);
        if (endRaw !== -1) {
          const endGt = html.indexOf('>', endRaw);
          pos = endGt === -1 ? html.length : endGt + 1;
          continue;
        }
      }
      if (innerName === tagName && !tagStr.endsWith('/>') && !VOID_TAGS.has(innerName)) {
        depth++;
      }
    }
    pos = gt + 1;
  }

  return null;
}

/**
 * Finds the first element matching a tag + attribute predicate.
 */
function findElementById(html, id) {
  const re = new RegExp(`<([a-zA-Z0-9-]+)\\b[^>]*\\bid=["']${escapeRegExp(id)}["'][^>]*>`, 'i');
  const m = re.exec(html);
  if (!m) return null;
  return findBalancedElement(html, m.index);
}

function findElementByClass(html, className) {
  const re = new RegExp(
    `<([a-zA-Z0-9-]+)\\b[^>]*\\bclass=["'][^"']*\\b${escapeRegExp(className)}\\b[^"']*["'][^>]*>`,
    'i'
  );
  const m = re.exec(html);
  if (!m) return null;
  return findBalancedElement(html, m.index);
}

function findAllElementsByClass(html, className) {
  const re = new RegExp(
    `<([a-zA-Z0-9-]+)\\b[^>]*\\bclass=["'][^"']*\\b${escapeRegExp(className)}\\b[^"']*["'][^>]*>`,
    'gi'
  );
  const results = [];
  let m;
  let minStart = 0;
  while ((m = re.exec(html)) !== null) {
    if (m.index < minStart) continue;
    const el = findBalancedElement(html, m.index);
    if (el) {
      results.push(el);
      minStart = el.end;
    }
  }
  return results;
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeHtmlAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function stripTags(str) {
  return String(str || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function decodeHtmlEntities(str) {
  let out = String(str || '');
  while (/&amp;/i.test(out)) {
    out = out.replace(/&amp;/gi, '&');
  }
  return out
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—');
}

function getAttr(tagHtml, attrName) {
  const m = tagHtml.match(new RegExp(`\\b${escapeRegExp(attrName)}=(["'])([\\s\\S]*?)\\1`, 'i'));
  return m ? decodeHtmlEntities(m[2]) : '';
}

function stripRedundantStyles(html, { keepDetailsScoped = false } = {}) {
  return html.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (full, cssBody) => {
    if (keepDetailsScoped && isScopedDetailsStyle(cssBody)) {
      return full;
    }
    return '';
  });
}

function isScopedDetailsStyle(cssBody) {
  return (
    cssBody.includes('.guide-search-input') ||
    cssBody.includes('.detail-sub-grid') ||
    cssBody.includes('.detail-callout') ||
    cssBody.includes('.detail-info-grid')
  );
}

/**
 * Balances <div>...</div> tags inside an HTML fragment by removing any stray closing
 * </div> tags (when depth would drop below 0) and closing any unclosed <div> tags at the end.
 */
function balanceDivs(html) {
  if (!html) return html;
  let out = '';
  let depth = 0;
  let pos = 0;

  while (pos < html.length) {
    const lt = html.indexOf('<', pos);
    if (lt === -1) {
      out += html.slice(pos);
      break;
    }
    out += html.slice(pos, lt);

    if (html.startsWith('<!--', lt)) {
      const commentEnd = html.indexOf('-->', lt + 4);
      const end = commentEnd === -1 ? html.length : commentEnd + 3;
      out += html.slice(lt, end);
      pos = end;
      continue;
    }

    const gt = findOpenTagEnd(html, lt);
    if (gt === -1) {
      out += html.slice(lt);
      break;
    }
    const tagStr = html.slice(lt, gt + 1);
    const nameMatch = tagStr.match(/^<\s*(\/?)\s*([a-zA-Z0-9-]+)/);

    if (nameMatch) {
      const isClose = nameMatch[1] === '/';
      const tagName = nameMatch[2].toLowerCase();

      if ((tagName === 'script' || tagName === 'style' || tagName === 'svg') && !isClose && !tagStr.endsWith('/>')) {
        const endRaw = html.toLowerCase().indexOf(`</${tagName}`, gt + 1);
        if (endRaw !== -1) {
          const endGt = html.indexOf('>', endRaw);
          const end = endGt === -1 ? html.length : endGt + 1;
          out += html.slice(lt, end);
          pos = end;
          continue;
        }
      }

      if (tagName === 'div') {
        if (isClose) {
          if (depth > 0) {
            depth--;
            out += tagStr;
          }
          // Skip stray </div> when depth === 0
        } else if (!tagStr.endsWith('/>')) {
          depth++;
          out += tagStr;
        } else {
          out += tagStr;
        }
        pos = gt + 1;
        continue;
      }

      // Never allow stray <section> or </section> tags inside inner section HTML
      if (tagName === 'section') {
        pos = gt + 1;
        continue;
      }
    }

    out += tagStr;
    pos = gt + 1;
  }

  while (depth > 0) {
    out += '</div>';
    depth--;
  }
  return out;
}

/**
 * Extracts <head> SEO fields and JSON-LD block.
 */
function extractSeo(html, slug) {
  const headMatch = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i);
  const head = headMatch ? headMatch[1] : '';

  const getMeta = (attr, key) => {
    const re1 = new RegExp(`<meta\\b[^>]*\\b${attr}=["']${escapeRegExp(key)}["'][^>]*\\bcontent=(["'])([\\s\\S]*?)\\1`, 'i');
    const re2 = new RegExp(`<meta\\b[^>]*\\bcontent=(["'])([\\s\\S]*?)\\1[^>]*\\b${attr}=["']${escapeRegExp(key)}["']`, 'i');
    const m = head.match(re1) || head.match(re2);
    return m ? decodeHtmlEntities((m[2] || '').trim()) : '';
  };

  const titleMatch = head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const canonicalMatch = head.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i);
  const jsonLdMatch = head.match(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/i);

  const defaultCanonical = `https://namastehikingtrek.com/treks/${slug}/`;
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1].trim()) : slug;
  const description = getMeta('name', 'description');

  return {
    title,
    description,
    canonical: canonicalMatch ? decodeHtmlEntities(canonicalMatch[1].trim()) : defaultCanonical,
    ogType: getMeta('property', 'og:type') || 'article',
    ogUrl: getMeta('property', 'og:url') || (canonicalMatch ? canonicalMatch[1].trim() : defaultCanonical),
    ogTitle: getMeta('property', 'og:title') || title,
    ogDescription: getMeta('property', 'og:description') || description,
    ogImage: getMeta('property', 'og:image'),
    twitterTitle: getMeta('name', 'twitter:title') || title,
    twitterDescription: getMeta('name', 'twitter:description') || description,
    twitterImage: getMeta('name', 'twitter:image') || getMeta('property', 'og:image'),
    jsonLdScript: jsonLdMatch ? jsonLdMatch[0].trim() : ''
  };
}

/**
 * Extracts Hero fields + 5 collage photos from inside <main>.
 */
function extractHero(mainHtml, seo) {
  const factsMarker = mainHtml.search(/Key Trip Facts/i);
  const subNavMarker = mainHtml.search(/class=["'][^"']*trek-sub-nav/i);
  const cut = factsMarker !== -1 ? factsMarker : (subNavMarker !== -1 ? subNavMarker : mainHtml.length);
  const heroSlice = mainHtml.slice(0, cut);

  const h1Match = heroSlice.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const title = h1Match ? stripTags(h1Match[1]) : seo.title.split('—')[0].trim();

  // Region pill: match .pill or .badge inside hero before <h1>
  const beforeH1 = h1Match ? heroSlice.slice(0, h1Match.index) : heroSlice;
  const pillMatch = beforeH1.match(/<span\b[^>]*class=["'][^"']*(?:pill|badge)[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
  const regionPill = pillMatch ? stripTags(pillMatch[1]) : 'Nepal Himalaya • Guided Trekking Expedition';

  // Intro paragraph (or .trek-intro-text wrapper) after <h1>
  const afterH1 = h1Match ? heroSlice.slice(h1Match.index + h1Match[0].length) : heroSlice;
  const introDivEl = findElementByClass(afterH1, 'trek-intro-text');
  const pMatch = afterH1.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
  const introHtml = introDivEl ? introDivEl.innerHtml.trim() : (pMatch ? pMatch[1].trim() : '');

  // Clean out legacy inline toggle button & normalize any *-more-text block to data-intro-more
  let introLeadHtml = introHtml;
  let introMoreHtml = '';
  let introMoreBlock = false;
  const moreSpanM = introHtml.match(/<(span|div)\b[^>]*(?:\bid=["'][^"']*more-text["']|\bdata-intro-more)[^>]*>([\s\S]*?)<\/\1>/i);
  if (moreSpanM) {
    introMoreBlock = moreSpanM[1].toLowerCase() === 'div';
    introMoreHtml = moreSpanM[2].trim();
    introLeadHtml = introHtml
      .replace(moreSpanM[0], '')
      .replace(/<button\b[\s\S]*?<\/button>/gi, '')
      .trim();
  } else {
    introLeadHtml = introHtml.replace(/<button\b[\s\S]*?<\/button>/gi, '').trim();
  }

  // Extract gallery images (5 photos)
  const collageEl = findElementByClass(heroSlice, 'trek-gallery-collage') || findElementByClass(heroSlice, 'gallery-grid');
  const imgSearchScope = collageEl ? collageEl.innerHtml : heroSlice;
  const gallery = [];
  for (const im of imgSearchScope.matchAll(/<img\b[^>]*>/gi)) {
    let src = getAttr(im[0], 'src');
    const alt = getAttr(im[0], 'alt') || `${title} view`;
    if (src && !src.includes('logo.png')) {
      if (src.startsWith('/images/')) src = `../..${src}`;
      if (src.endsWith('/hero-home.jpg') && !fs.existsSync(path.join(ROOT_DIR, 'images', 'hero-home.jpg'))) {
        src = '../../images/gallery-bridge.jpg';
      }
      gallery.push({ src, alt });
    }
  }
  while (gallery.length < 5 && gallery.length > 0) {
    gallery.push({ ...gallery[gallery.length - 1] });
  }

  const badgeTitleMatch = heroSlice.match(/class=["']trek-gallery-badge-text["'][^>]*>\s*<span[^>]*>([\s\S]*?)<\/span>\s*<span[^>]*>([\s\S]*?)<\/span>/i);
  const badgeTitle = badgeTitleMatch ? stripTags(badgeTitleMatch[1]) : "Travelers' Choice";
  const badgeSubtitle = badgeTitleMatch ? stripTags(badgeTitleMatch[2]) : 'Best of the Best 2026';

  return {
    regionPill,
    title,
    introLeadHtml,
    introMoreHtml,
    introMoreBlock,
    badgeTitle,
    badgeSubtitle,
    gallery: gallery.slice(0, 5)
  };
}

/**
 * Extracts Key Trip Facts items cleanly.
 */
function extractTripFacts(mainHtml) {
  const factsIdx = mainHtml.search(/Key Trip Facts/i);
  if (factsIdx === -1) return [];
  const trustIdx = mainHtml.search(/class=["'][^"']*trek-trust-grid/i);
  const subNavIdx = mainHtml.search(/class=["'][^"']*trek-sub-nav/i);
  let endIdx = mainHtml.length;
  if (trustIdx > factsIdx) endIdx = Math.min(endIdx, trustIdx);
  if (subNavIdx > factsIdx) endIdx = Math.min(endIdx, subNavIdx);
  const chunk = mainHtml.slice(factsIdx, endIdx);

  const facts = [];
  const factEls = findAllElementsByClass(chunk, 'trip-fact-item');
  for (const el of factEls) {
    const svgM = el.innerHtml.match(/<svg\b[\s\S]*?<\/svg>/i);
    const spans = [...el.innerHtml.matchAll(/<span\b[^>]*>([\s\S]*?)<\/span>/gi)];
    // Use the last two spans or find label/value spans (some values contain inner <span data-altitude-m=...>)
    const textColM = el.innerHtml.match(/<div[^>]*flex-direction:\s*column[^>]*>([\s\S]*?)<\/div>\s*$/i)
      || el.innerHtml.match(/<div[^>]*style=["'][^"']*flex-direction:\s*column[^"']*["'][^>]*>([\s\S]*)/i);
    let label = '';
    let valueHtml = '';
    if (textColM) {
      const colInner = textColM[1];
      const firstSpan = colInner.match(/<span\b[^>]*>([\s\S]*?)<\/span>/i);
      if (firstSpan) {
        label = stripTags(firstSpan[1]);
        const rest = colInner.slice(firstSpan.index + firstSpan[0].length);
        const valSpan = findBalancedElement(rest, rest.indexOf('<span'));
        valueHtml = valSpan ? valSpan.innerHtml.trim() : stripTags(rest);
      }
    } else if (spans.length >= 2) {
      label = stripTags(spans[0][1]);
      valueHtml = spans[1][1].trim();
    }
    if (label && valueHtml) {
      facts.push({
        iconSvg: svgM ? svgM[0].trim() : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
        label,
        valueHtml
      });
    }
  }
  return facts;
}

const CANONICAL_TRIP_FACT_DEFS = [
  {
    label: 'Duration',
    iconSvg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>'
  },
  {
    label: 'Difficulty',
    iconSvg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>'
  },
  {
    label: 'Max Altitude',
    iconSvg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22L12 2l8 20H4z"/><path d="M9 22l3-7 3 7H9z" fill="#008060"/></svg>'
  },
  {
    label: 'Destination',
    iconSvg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>'
  },
  {
    label: 'Activity',
    iconSvg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>'
  },
  {
    label: 'Accommodation',
    iconSvg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>'
  },
  {
    label: 'Transport',
    iconSvg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM3 10h18M7 15h.01M11 15h.01"/></svg>'
  },
  {
    label: 'Meals',
    iconSvg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8zM6 1v3M10 1v3M14 1v3"/></svg>'
  },
  {
    label: 'Season',
    iconSvg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'
  },
  {
    label: 'Trek Starts',
    iconSvg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1"/><polygon points="12 7 17 12 12 17 12 7"/></svg>'
  },
  {
    label: 'Trek End At',
    iconSvg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>'
  },
  {
    label: 'Trek Region',
    iconSvg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>'
  },
  {
    label: 'Package Start Point',
    iconSvg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>'
  },
  {
    label: 'Package End Point',
    iconSvg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>'
  }
];

function normalizeTripFacts(facts, { slug, title, regionPill }) {
  const byCanonical = new Map();
  const pickNumericMeters = html => {
    const m = stripTags(html).replace(/,/g, '').match(/(\d{4})\s*m/i);
    return m ? parseInt(m[1], 10) : 0;
  };
  const setIfMissing = (key, val) => {
    const clean = decodeHtmlEntities(String(val || '').trim());
    if (!clean) return;
    if (!byCanonical.has(key)) byCanonical.set(key, clean);
  };

  let bestAltMeters = 0;
  for (const f of facts) {
    const rawLabel = decodeHtmlEntities(f.label).trim();
    const lbl = rawLabel.toLowerCase();
    const val = decodeHtmlEntities(f.valueHtml).trim();

    if (/^(total\s+|trip\s+|trek\s+)?duration$/.test(lbl)) {
      setIfMissing('Duration', val);
    } else if (/^(trekking\s+)?difficulty|^(trek|climbing)\s+grade|^trek grading/.test(lbl)) {
      setIfMissing('Difficulty', val);
    } else if (/^(max(imum)?|highest|summit)\s*(altitude|elevation|point|viewpoint|sleeping altitude)$|^tilicho lake$|^pass elevations$/.test(lbl)) {
      const m = pickNumericMeters(val);
      if (!byCanonical.has('Max Altitude') || m > bestAltMeters) {
        bestAltMeters = m;
        byCanonical.set('Max Altitude', val);
      }
    } else if (/^destination$/.test(lbl)) {
      setIfMissing('Destination', val);
    } else if (/^activity$|^style$/.test(lbl)) {
      setIfMissing('Activity', val);
    } else if (/^accommodation(\s+style)?$/.test(lbl)) {
      setIfMissing('Accommodation', val);
    } else if (/^(main\s+)?transport|^inbound/.test(lbl)) {
      setIfMissing('Transport', val);
    } else if (/^meals(\s+included)?$/.test(lbl)) {
      setIfMissing('Meals', val);
    } else if (/^(best\s+)?seasons?$/.test(lbl)) {
      setIfMissing('Season', val);
    } else if (/^(trek\s+)?starts?$|^starting point$|^trailhead start$/.test(lbl)) {
      setIfMissing('Trek Starts', val);
    } else if (/^trek\s*end(\s*at|s)?$|^ending point$|^turnaround point$/.test(lbl)) {
      setIfMissing('Trek End At', val);
    } else if (/^starting\/finishing$|^start\s*&\s*finish$/.test(lbl)) {
      const parts = stripTags(val).split(/\s*(?:→|\/|–|-|\bto\b)\s*/).filter(Boolean);
      setIfMissing('Trek Starts', parts[0] || val);
      setIfMissing('Trek End At', parts[parts.length - 1] || parts[0] || val);
    } else if (/^(trek(king)?\s+)?region$/.test(lbl)) {
      setIfMissing('Trek Region', val);
    } else if (/^package start/.test(lbl)) {
      setIfMissing('Package Start Point', val);
    } else if (/^package end/.test(lbl)) {
      setIfMissing('Package End Point', val);
    }
  }

  const regionClean = regionPill.split('•')[0].replace(/\s*Region\s*/i, '').trim() || 'Nepal Himalayas';
  const isKhumbu = /everest|gokyo|mera|pikey|rolwaling/i.test(slug);
  const isAnnapurna = /annapurna|poon-hill|mardi|khopra|mohare|panchase|tilicho|mustang/i.test(slug);
  const isLangtang = /langtang|gosaikunda|helambu|tamang|ruby/i.test(slug);
  const isManaslu = /manaslu|tsum|nar-phu/i.test(slug);

  setIfMissing('Duration', (title.match(/(\d+)\s*Days?/i) || [])[0] || '14 days');
  setIfMissing('Difficulty', /everest-three|dhaulagiri|kanchenjunga|makalu|mera-peak|rolwaling/i.test(slug) ? 'Challenging' : 'Moderate');
  setIfMissing('Max Altitude', 'N/A');
  setIfMissing('Destination', 'Nepal');
  setIfMissing('Activity', /peak|climbing/i.test(slug) ? 'Peak Climbing' : 'Trekking');
  setIfMissing('Accommodation', /luxury/i.test(slug) ? 'Luxury Lodges & Hotels' : 'Teahouses & Hotels');
  setIfMissing(
    'Transport',
    isKhumbu
      ? (/pikey/i.test(slug) ? 'Private Jeep / Flight' : 'Both way Flight')
      : (/rara|dolpo|kanchenjunga|makalu|upper-mustang|lower-mustang/i.test(slug)
          ? 'Domestic Flight & Drive'
          : 'Tourist Bus / Private Vehicle')
  );
  setIfMissing('Meals', 'B.L.D. during trek');
  setIfMissing('Season', 'Mar–May & Sep–Nov');
  setIfMissing(
    'Trek Starts',
    isKhumbu
      ? (/pikey/i.test(slug) ? 'Dhap / Phaplu' : 'Lukla')
      : isManaslu
        ? (/nar-phu/i.test(slug) ? 'Besisahar / Koto' : 'Machha Khola')
        : isLangtang
          ? 'Syabrubesi'
          : isAnnapurna
            ? (/mustang/i.test(slug) ? 'Jomsom / Kagbeni' : 'Pokhara')
            : 'Trailhead'
  );
  setIfMissing('Trek End At', byCanonical.get('Trek Starts') || 'Trailhead');
  setIfMissing('Trek Region', regionClean);
  setIfMissing(
    'Package Start Point',
    /pokhara|mohare|panchase/i.test(slug) && /pokhara/i.test(byCanonical.get('Trek Starts') || '') ? 'Pokhara' : 'Kathmandu'
  );
  setIfMissing('Package End Point', byCanonical.get('Package Start Point') || 'Kathmandu');

  return CANONICAL_TRIP_FACT_DEFS.map(def => ({
    iconSvg: def.iconSvg,
    label: def.label,
    valueHtml: byCanonical.get(def.label)
  }));
}

/**
 * Normalizes langtang-gosaikunda-trek's .itinerary-day-card into EBC's .itinerary-card structure,
 * and ensures every trek's #section-itinerary header has a working Expand All toggle button.
 */
function normalizeItineraryHtml(innerHtml, title = '') {
  let out = stripRedundantStyles(innerHtml).trim();
  if (out.includes('itinerary-day-card')) {
    const dayCards = findAllElementsByClass(out, 'itinerary-day-card');
    if (dayCards.length) {
      const wrapIdx = out.indexOf('<div class="itinerary-accordion-wrapper');
      const headerPart = wrapIdx !== -1 ? out.slice(0, wrapIdx).trim() : '';

      const convertedCards = dayCards.map((card, idx) => {
        const isActive = idx === 0;
        const dayLabelM = card.innerHtml.match(/<span[^>]*>\s*(Day\s*\d+)\s*<\/span>/i);
        const dayLabel = dayLabelM ? dayLabelM[1].trim() : `Day ${idx + 1}`;

        const subtitleM = card.innerHtml.match(/<span[^>]*>\s*(Day\s*\d+)\s*<\/span>\s*<span[^>]*>([\s\S]*?)<\/span>/i);
        const subtitleHtml = subtitleM ? subtitleM[2].trim() : '';

        const titleM = card.innerHtml.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i);
        const dayTitle = titleM ? stripTags(titleM[1]) : '';

        const contentEl = findElementByClass(card.outerHtml, 'itinerary-day-content');
        const contentInner = contentEl ? contentEl.innerHtml.trim() : '';

        return `
              <!-- ${dayLabel} -->
              <div class="itinerary-card${isActive ? ' active' : ''}">
                <div class="itinerary-header">
                  <div class="itinerary-header-left">
                    <h4 class="itinerary-day-title-new">
                      <span class="day-label">${dayLabel}:</span> ${dayTitle}
                    </h4>
                    <p class="itinerary-day-subtitle-new">
                      ${subtitleHtml}
                    </p>
                  </div>
                  <div class="itinerary-header-right">
                    <div class="itinerary-toggle-btn-new">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="6 9 12 15 18 9"></polyline>
                      </svg>
                    </div>
                  </div>
                </div>
                <div class="itinerary-content">
                  <div class="itinerary-content-inner">
                    ${contentInner}
                  </div>
                </div>
              </div>`;
      });

      const cleanHeader = headerPart
        .replace(/\s*onclick="[^"]*"/gi, '')
        .replace(/id=["']toggle-all-days-btn["']/gi, 'id="toggle-all-itinerary"');

      out = `${cleanHeader}\n\n            <div class="itinerary-timeline">\n${convertedCards.join('\n')}\n            </div>`;
    }
  }

  // Remove quick-reference overview <table> cards inside #section-itinerary (preserving day cards)
  for (let pass = 0; pass < 3 && /<table\b/i.test(out); pass++) {
    const topEls = getTopLevelElements(out);
    const tblHolder = topEls.find(el => /<table\b/i.test(el.outerHtml) && !el.outerHtml.includes('itinerary-card'));
    if (!tblHolder) break;
    out = balanceDivs(`${out.slice(0, tblHolder.start)}\n${out.slice(tblHolder.end)}`.trim());
  }

  // Convert legacy toggle icon (<span class="itinerary-toggle-icon">) -> EBC's <div class="itinerary-toggle-btn-new">
  out = out.replace(
    /<span\b[^>]*class=["'][^"']*itinerary-toggle-icon[^"']*["'][^>]*>([\s\S]*?)<\/span>/gi,
    '<div class="itinerary-toggle-btn-new">$1</div>'
  );

  // Convert ABC Luxury .itinerary-meta-badges into EBC's .itinerary-metrics-list
  while (out.includes('itinerary-meta-badges')) {
    const badgesEl = findElementByClass(out, 'itinerary-meta-badges');
    if (!badgesEl) break;
    const badgeSpans = [...badgesEl.innerHtml.matchAll(/<span\b[^>]*class=["'][^"']*itinerary-meta-badge[^"']*["'][^>]*>([\s\S]*?)<\/span>/gi)];
    const itemsHtml = badgeSpans.map(m => {
      const svgM = m[1].match(/<svg\b[\s\S]*?<\/svg>/i);
      const txt = stripTags(m[1]).trim();
      const svg = svgM
        ? svgM[0].replace(/width=["']\d+["']/i, 'width="16"').replace(/height=["']\d+["']/i, 'height="16"')
        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
      return `                      <div class="itinerary-metric-item">\n                        ${svg}\n                        <span>${txt}</span>\n                      </div>`;
    });
    const listHtml = `<div class="itinerary-metrics-list">\n${itemsHtml.join('\n')}\n                    </div>`;
    out = `${out.slice(0, badgesEl.start)}${listHtml}${out.slice(badgesEl.end)}`;
  }

  // Convert Langtang-Gosaikunda inline grid metrics bar into EBC's .itinerary-metrics-list using balanced <div> bounds
  while (/<div\b[^>]*style=["'][^"']*grid-template-columns:\s*repeat\(auto-fit,\s*minmax\(130px/i.test(out)) {
    const m = out.match(/<div\b[^>]*style=["'][^"']*grid-template-columns:\s*repeat\(auto-fit,\s*minmax\(130px/i);
    if (!m) break;
    const gridEl = findBalancedElement(out, m.index);
    if (!gridEl) break;
    const cols = getTopLevelElements(gridEl.innerHtml).filter(el => /^<div\b/i.test(el.outerHtml));
    if (!cols.length) break;
    const metricItems = cols.map(c => {
      const text = stripTags(c.outerHtml).replace(/\s+/g, ' ').trim();
      const spanM = c.innerHtml.match(/<span\b[^>]*>([\s\S]*?)<\/span>/i);
      const strongM = c.innerHtml.match(/<strong\b[^>]*>([\s\S]*?)<\/strong>/i);
      const lbl = spanM ? stripTags(spanM[1]).replace(/:\s*$/, '') : '';
      const val = strongM ? stripTags(strongM[1]) : text.replace(lbl, '').trim();
      const finalTxt = lbl && val ? `${lbl}: ${val}` : text;
      const icon = /time|hour/i.test(lbl)
        ? '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'
        : /stay|accomm|sleep/i.test(lbl)
          ? '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>'
          : '<polygon points="12 2 2 22 22 22"/>';
      return `                      <div class="itinerary-metric-item">\n                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>\n                        <span>${finalTxt}</span>\n                      </div>`;
    });
    const replacement = `<div class="itinerary-metrics-list">\n${metricItems.join('\n')}\n                    </div>`;
    out = `${out.slice(0, gridEl.start)}${replacement}${out.slice(gridEl.end)}`;
  }

  // Ensure every .itinerary-content wraps its body in .itinerary-content-inner
  if (out.includes('itinerary-content') && !out.includes('itinerary-content-inner')) {
    const contentEls = findAllElementsByClass(out, 'itinerary-content');
    for (let i = contentEls.length - 1; i >= 0; i--) {
      const el = contentEls[i];
      if (el.innerHtml.includes('itinerary-content-inner')) continue;
      const openTag = el.outerHtml.slice(0, el.openEnd - el.start + 1);
      const wrapped = `${openTag}\n                  <div class="itinerary-content-inner">\n${el.innerHtml.trim()}\n                  </div>\n                </div>`;
      out = `${out.slice(0, el.start)}${wrapped}${out.slice(el.end)}`;
    }
  }

  // Ensure all .itinerary-card blocks sit inside .itinerary-timeline
  if (!out.includes('itinerary-timeline')) {
    const cards = findAllElementsByClass(out, 'itinerary-card');
    if (cards.length) {
      const parentList = findElementByClass(out, 'itinerary-list') || findElementByClass(out, 'itinerary-accordion');
      if (parentList && cards[0].start > parentList.start && cards[cards.length - 1].end < parentList.end) {
        out = `${out.slice(0, parentList.start)}${parentList.outerHtml.replace(/class=["'][^"']*(?:itinerary-list|itinerary-accordion)[^"']*["']/i, 'class="itinerary-timeline"')}${out.slice(parentList.end)}`;
      } else {
        const first = cards[0].start;
        const last = cards[cards.length - 1].end;
        out = `${out.slice(0, first)}<div class="itinerary-timeline">\n${out.slice(first, last)}\n            </div>${out.slice(last)}`;
      }
    }
  }

  // Standardize top section header + #toggle-all-itinerary Expand All button
  const headingText = title ? `${title} Itinerary: Day by Day Details` : 'Trek Itinerary: Day by Day Details';
  const canonicalHeader = `<div style="display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 16px; margin-bottom: 20px;">
              <div>
                <h2 class="trek-section-title">${headingText}</h2>
              </div>
              <div style="display: flex; gap: 10px;">
                <button type="button" id="toggle-all-itinerary" class="guides-bulk-toggle-btn">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                  <span>Expand All</span>
                </button>
              </div>
            </div>`;

  const topEls = getTopLevelElements(out);
  if (topEls.length) {
    const firstEl = topEls[0];
    if (firstEl.outerHtml.includes('<h2') && !firstEl.outerHtml.includes('itinerary-card')) {
      out = `${canonicalHeader}\n\n            ${out.slice(firstEl.end).trim()}`;
    } else if (/^<h2\b/i.test(firstEl.outerHtml)) {
      let cut = firstEl.end;
      if (topEls[1] && /^<div\b[^>]*height:\s*[34]px/i.test(topEls[1].outerHtml)) {
        cut = topEls[1].end;
      }
      out = `${canonicalHeader}\n\n            ${out.slice(cut).trim()}`;
    }
  }

  // Ensure Day 1 .itinerary-card starts expanded (.active)
  const firstCardM = out.match(/<div\b[^>]*class=["']([^"']*\bitinerary-card\b[^"']*)["']/i);
  if (firstCardM && !/\bactive\b/.test(firstCardM[1])) {
    out = out.replace(firstCardM[0], firstCardM[0].replace(firstCardM[1], `${firstCardM[1]} active`));
  }

  return out;
}

/**
 * Normalizes Includes & Excludes into EBC's .inc-exc-container structure.
 */
function normalizeIncludesHtml(innerHtml, title) {
  let out = stripRedundantStyles(innerHtml).trim();
  // Clean corrupted Exclude cards where a card title merged with a truncated SVG <line>,
  // an inner "What is/What's Excluded" <h3>, and a <ul><li> list (which also prematurely
  // closed .inc-exc-grid).
  out = out.replace(
    /<div class="inc-exc-card-title">\s*(?:<\/?line\b[\s\S]*?<\/svg>)\s*<\/div>\s*<h3\b[^>]*>[\s\S]*?<\/h3>\s*<\/div>\s*<ul\b[^>]*>\s*<li\b[^>]*>(?:\s*<span\b[^>]*>\s*<\/span>)?\s*<span>([\s\S]*?)<\/span>\s*<\/div>\s*<\/div>\s*<\/div>/gi,
    (_, itemHtml) =>
      `<div class="inc-exc-card-title">${itemHtml.trim()}</div>\n                  </div>\n                </div>`
  );
  // Strip stray leading </span> or unclosed wrapper <span> left inside .inc-exc-card-title
  out = out.replace(
    /<div class="inc-exc-card-title">\s*(?:<\/span>\s*)?<span>((?:(?!<div\b)[\s\S])*?)(?:<\/span>)?\s*<\/div>/gi,
    (_, itemHtml) => `<div class="inc-exc-card-title">${itemHtml.trim()}</div>`
  );

  // If raw legacy includes without .inc-exc-container / .inc-exc-grid, build EBC's structure from .inc-exc-card items
  if (!out.includes('inc-exc-container') || !out.includes('inc-exc-grid')) {
    const cards = findAllElementsByClass(out, 'inc-exc-card');
    if (cards.length) {
      const includesCards = [];
      const excludesCards = [];
      for (const c of cards) {
        const isExclude = /exclude-card/i.test(c.outerHtml) || /#ef4444/i.test(c.outerHtml);
        const textEl = c.innerHtml.replace(/<div[^>]*inc-exc-icon-box[\s\S]*?<\/div>/i, '').trim();
        const cardTitleM = c.innerHtml.match(/class=["']inc-exc-card-title["'][^>]*>([\s\S]*?)<\/div>/i);
        const titleHtml = cardTitleM ? cardTitleM[1].trim() : stripTags(textEl);

        if (isExclude) {
          excludesCards.push(`
                <div class="inc-exc-card exclude-card">
                  <div class="inc-exc-icon-box">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <line x1="15" y1="9" x2="9" y2="15"></line>
                      <line x1="9" y1="9" x2="15" y2="15"></line>
                    </svg>
                  </div>
                  <div class="inc-exc-card-content">
                    <div class="inc-exc-card-title">${titleHtml}</div>
                  </div>
                </div>`);
        } else {
          includesCards.push(`
                <div class="inc-exc-card">
                  <div class="inc-exc-icon-box">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-copper-orange)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <polyline points="16 10 11 15 8 12"></polyline>
                    </svg>
                  </div>
                  <div class="inc-exc-card-content">
                    <div class="inc-exc-card-title">${titleHtml}</div>
                  </div>
                </div>`);
        }
      }

      out = `
            <div class="inc-exc-container">
              <div class="inc-exc-section-title-wrapper">
                <h2 class="inc-exc-section-title">What's Included in ${title}?</h2>
                <div style="width: 48px; height: 4px; background: var(--color-copper-orange); border-radius: 2px; margin-top: 8px;"></div>
              </div>
              <p class="inc-exc-lead-text" style="font-size: 1rem; color: var(--color-neutral-600); line-height: 1.6; margin: 0 0 24px 0;">The supplied standard package lists the following included services.</p>
              <div class="inc-exc-grid">
                ${includesCards.join('\n')}
              </div>

              <div class="inc-exc-section-title-wrapper" style="margin-top: 10px;">
                <h2 class="inc-exc-section-title">What's Excluded from ${title}?</h2>
                <div style="width: 48px; height: 4px; background: var(--color-copper-orange); border-radius: 2px; margin-top: 8px;"></div>
              </div>
              <div class="inc-exc-grid">
                ${excludesCards.join('\n')}
              </div>
            </div>`;
    }
  }

  // Strip redundant outer <h2> + intro <p> sitting before .inc-exc-container (e.g. Mera Peak)
  const contEl = findElementByClass(out, 'inc-exc-container');
  let extraLeadText = '';
  if (contEl && contEl.start > 0) {
    const preP = out.slice(0, contEl.start).match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
    if (preP) extraLeadText = preP[1].trim();
    out = out.slice(contEl.start).trim();
  }

  // Standardize every .inc-exc-section-title-wrapper -> <h2 class="inc-exc-section-title"> + 48px copper accent bar
  const wrapEls = findAllElementsByClass(out, 'inc-exc-section-title-wrapper');
  for (let i = wrapEls.length - 1; i >= 0; i--) {
    const w = wrapEls[i];
    const hM = w.innerHtml.match(/<h([23])\b[^>]*>([\s\S]*?)<\/h\1>/i);
    if (!hM) continue;
    const cleanHeadingText = stripTags(hM[2].replace(/<svg\b[\s\S]*?<\/svg>/gi, '')).trim();
    const isSecond = i > 0;
    const styleAttr = isSecond ? ' style="margin-top: 10px;"' : '';
    const replacement = `<div class="inc-exc-section-title-wrapper"${styleAttr}>
                <h2 class="inc-exc-section-title">${cleanHeadingText}</h2>
                <div style="width: 48px; height: 4px; background: var(--color-copper-orange); border-radius: 2px; margin-top: 8px;"></div>
              </div>`;
    out = `${out.slice(0, w.start)}${replacement}${out.slice(w.end)}`;
  }

  // Ensure Includes has .inc-exc-lead-text paragraph
  if (!out.includes('inc-exc-lead-text')) {
    const firstGrid = findElementByClass(out, 'inc-exc-grid');
    const firstWrap = findElementByClass(out, 'inc-exc-section-title-wrapper');
    if (firstWrap && firstGrid && firstGrid.start > firstWrap.end) {
      const between = out.slice(firstWrap.end, firstGrid.start);
      if (/<p\b/i.test(between)) {
        const fixedBetween = between.replace(/<p\b([^>]*)>/i, (_, attrs) => {
          if (/\bclass=/i.test(attrs)) {
            return `<p${attrs.replace(/\bclass=(["'])([^"']*)\1/i, 'class="$2 inc-exc-lead-text"')}>`;
          }
          return `<p class="inc-exc-lead-text"${attrs}>`;
        });
        out = `${out.slice(0, firstWrap.end)}${fixedBetween}${out.slice(firstGrid.start)}`;
      } else {
        const leadCopy =
          extraLeadText ||
          'The supplied standard package lists the following services. Your dated booking confirmation specifies exact hotel, meal basis, transport arrangements, and applicable permits.';
        out = `${out.slice(0, firstWrap.end)}\n\n              <p class="inc-exc-lead-text" style="font-size: 1rem; color: var(--color-neutral-600); line-height: 1.6; margin: 0 0 24px 0;">${leadCopy}</p>\n\n              ${out.slice(firstGrid.start)}`;
      }
    }
  }

  // Normalize any card using inline icon box styling into EBC's .inc-exc-icon-box
  const allCards = findAllElementsByClass(out, 'inc-exc-card');
  for (let i = allCards.length - 1; i >= 0; i--) {
    const c = allCards[i];
    if (c.innerHtml.includes('inc-exc-icon-box')) continue;
    const isExclude = /\bexclude-card\b/i.test(c.outerHtml);
    const iconSvg = isExclude
      ? `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">\n                      <circle cx="12" cy="12" r="10"></circle>\n                      <line x1="15" y1="9" x2="9" y2="15"></line>\n                      <line x1="9" y1="9" x2="15" y2="15"></line>\n                    </svg>`
      : `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-copper-orange)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">\n                      <circle cx="12" cy="12" r="10"></circle>\n                      <polyline points="16 10 11 15 8 12"></polyline>\n                    </svg>`;
    const kids = getTopLevelElements(c.innerHtml);
    if (kids.length >= 2 && /^<div\b/i.test(kids[0].outerHtml) && /<svg\b/i.test(kids[0].outerHtml)) {
      const replacementIcon = `<div class="inc-exc-icon-box">\n                    ${iconSvg}\n                  </div>`;
      const newInner = `${c.innerHtml.slice(0, kids[0].start)}${replacementIcon}${c.innerHtml.slice(kids[0].end)}`;
      const openTag = c.outerHtml.slice(0, c.openEnd - c.start + 1);
      out = `${out.slice(0, c.start)}${openTag}${newInner}</div>${out.slice(c.end)}`;
    }
  }

  return out;
}

/**
 * Generates or normalizes #section-dates into EBC's exact Group + Private calendar widget.
 */
function buildStandardDatesHtml(title, price, durationDays) {
  const days = durationDays || 14;
  const slots = [
    { month: 'AUG', day: '05', title: `Aug 5, 2026 (${days} Days)`, extra: false },
    { month: 'AUG', day: '12', title: `Aug 12, 2026 (${days} Days)`, extra: false },
    { month: 'AUG', day: '19', title: `Aug 19, 2026 (${days} Days)`, extra: false },
    { month: 'AUG', day: '26', title: `Aug 26, 2026 (${days} Days)`, extra: true },
    { month: 'SEP', day: '04', title: `Sep 4, 2026 (${days} Days)`, extra: false },
    { month: 'SEP', day: '15', title: `Sep 15, 2026 (${days} Days)`, extra: false },
    { month: 'OCT', day: '03', title: `Oct 3, 2026 (${days} Days)`, extra: false },
    { month: 'OCT', day: '16', title: `Oct 16, 2026 (${days} Days)`, extra: false },
    { month: 'NOV', day: '04', title: `Nov 4, 2026 (${days} Days)`, extra: false },
    { month: 'DEC', day: '02', title: `Dec 2, 2026 (${days} Days)`, extra: false }
  ];

  const rowsHtml = slots.map(s => `
                  <div class="departure-item-row${s.extra ? ' extra-date' : ''}" data-month="${s.month}"${s.month !== 'AUG' || s.extra ? ' style="display: none;"' : ''}>
                    <div class="departure-date-badge">
                      <div class="calendar-ring-dots"><span></span><span></span><span></span></div>
                      <div class="calendar-day-num">${s.day}</div>
                      <div class="calendar-month-txt">${s.month}</div>
                    </div>
                    <div class="departure-info">
                      <div class="departure-title">${s.title}</div>
                      <span class="departure-status-pill">AVAILABLE</span>
                    </div>
                    <div class="departure-action">
                      <div class="departure-price"><span class="price-val">${price}</span> <span class="price-unit">pp</span></div>
                      <button type="button" class="btn-book-now open-inquiry-btn" data-trek-title="${escapeHtmlAttr(title)} (${s.title})">Book Now</button>
                    </div>
                  </div>`).join('\n');

  return `
            <div class="dates-section-header">
              <h2 class="trek-section-title" style="margin-bottom: 0;">Booking Dates &amp; Availability for ${title}</h2>
              <div class="dates-mode-toggle">
                <button type="button" class="dates-mode-btn active" data-mode="group">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                  Group Joining
                </button>
                <button type="button" class="dates-mode-btn" data-mode="private">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                  Private Date
                </button>
              </div>
            </div>

            <div class="dates-card-container">
              <div id="dates-group-view" class="dates-view-pane active">
                <div class="dates-group-topbar">
                  <span class="dates-year-badge">2026</span>
                  <div class="dates-month-tabs">
                    <button type="button" class="dates-month-tab active" data-month="AUG">AUG</button>
                    <button type="button" class="dates-month-tab" data-month="SEP">SEP</button>
                    <button type="button" class="dates-month-tab" data-month="OCT">OCT</button>
                    <button type="button" class="dates-month-tab" data-month="NOV">NOV</button>
                    <button type="button" class="dates-month-tab" data-month="DEC">DEC</button>
                  </div>
                </div>

                <div class="dates-departure-list">
                  ${rowsHtml}
                </div>

                <div class="dates-load-more-wrapper">
                  <button type="button" id="btn-load-more-dates" class="btn-load-more-dates">Load more dates</button>
                </div>
              </div>

              <div id="dates-private-view" class="dates-view-pane" style="display: none;">
                <div class="private-dates-header">
                  <div class="private-dates-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                  </div>
                  <div>
                    <h3 class="private-dates-title">Choose Your Departure Date</h3>
                    <p class="private-dates-desc">
                      Plan your ${title}: Select your preferred departure date for this ${days} days journey, and our Kathmandu team will arrange your private departure.
                    </p>
                  </div>
                </div>

                <div class="dual-calendar-card">
                  <div id="dual-calendar-mount" class="dual-calendar-mount" data-duration="${days}"></div>
                  <div class="calendar-footer-meta">
                    <div class="legend-item">
                      <span class="sold-out-dot"></span> Sold out dates
                    </div>
                    <div class="discount-note">
                      Group-size discounts will be applied in the next step.
                    </div>
                  </div>
                </div>

                <div class="private-dates-action-bar">
                  <span id="private-selected-date-text" class="private-selected-prompt">Select a start date from the calendar.</span>
                  <button type="button" id="btn-select-private-date" class="btn-select-dates open-inquiry-btn" data-base-title="${escapeHtmlAttr(title)} Private Trek" data-trek-title="${escapeHtmlAttr(title)} Private Trek" disabled>Select dates ↗</button>
                </div>
              </div>
            </div>`;
}

function normalizeDatesHtml(datesEl, title, price, durationDays) {
  if (!datesEl) {
    return buildStandardDatesHtml(title, price, durationDays);
  }
  const inner = stripRedundantStyles(datesEl.innerHtml).trim();
  if (!inner.includes('dates-group-view') || !inner.includes('dual-calendar-mount') || !inner.includes('calendar-ring-dots')) {
    return buildStandardDatesHtml(title, price, durationDays);
  }
  let out = inner;
  // Ensure #dual-calendar-mount carries data-duration
  out = out.replace(/<div\b([^>]*\bid=["']dual-calendar-mount["'][^>]*)>/i, (full, attrs) => {
    const clean = attrs.replace(/\s*data-duration=["'][^"']*["']/i, '');
    return `<div${clean} data-duration="${durationDays}">`;
  });
  // Ensure #btn-select-private-date carries data-base-title matching this trek
  out = out.replace(/<button\b([^>]*\bid=["']btn-select-private-date["'][^>]*)>/i, (full, attrs) => {
    const clean = attrs.replace(/\s*data-base-title=["'][^"']*["']/i, '');
    return `<button${clean} data-base-title="${escapeHtmlAttr(title)} Private Trek">`;
  });
  // Fix stale copied "Everest Base Camp Trek" / "14 days journey" private dates copy on non-matching treks
  out = out.replace(/(<p\b[^>]*class=["'][^"']*private-dates-desc[^"']*["'][^>]*>)([\s\S]*?)(<\/p>)/i, (full, open, body, close) => {
    const isEbc14 = /everest base camp trek$/i.test(title.trim()) && durationDays === 14;
    if (!isEbc14 && (/Everest Base Camp Trek|World's Tallest Base Camp|14 days journey/i.test(body))) {
      return `${open}\n                      Plan your ${title}: Select your preferred departure date for this ${durationDays} days journey, and our Kathmandu team will arrange your private departure.\n                    ${close}`;
    }
    return full;
  });
  return out;
}

function buildFaqMainPanelHtml(firstCatTitle, panelsHtml) {
  return `<div class="faq-main-panel">
                <!-- Header Bar -->
                <div class="faq-panel-header">
                  <div class="faq-active-category-title" id="faq-current-category-title">${firstCatTitle}</div>
                  <button type="button" class="faq-expand-all-btn" id="faq-expand-all-btn">Expand All</button>
                </div>

${panelsHtml}
              </div>`;
}

const FAQ_EBC_CATEGORIES = [
  {
    key: 'general',
    label: 'General Information',
    iconSvg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>'
  },
  {
    key: 'permits',
    label: 'Permits and Logistic',
    iconSvg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>'
  },
  {
    key: 'accommodation',
    label: 'Accommodation and Food',
    iconSvg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>'
  },
  {
    key: 'health',
    label: 'Health and Safety',
    iconSvg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>'
  },
  {
    key: 'payments',
    label: 'Payments &amp; Extra Costs',
    iconSvg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>'
  },
  {
    key: 'cultural',
    label: 'Cultural Insights',
    iconSvg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>'
  }
];

function classifyFaqTopic(qText, aText) {
  const txt = `${qText} ${aText}`.toLowerCase();
  if (/\b(?:altitude|ams|acute mountain|acclimat|insur|rescue|evacuat|medical|doctor|oxygen|health|emergenc|fitness|beginner|older|child)\b/i.test(txt)) {
    return 'health';
  }
  if (/\b(?:hotel|lodge|teahouse|tea house|room|shower|wifi|wi-fi|charg|toilet|food|meal|eat|vegetarian|vegan|water|drink|sleeping bag|gear|packing)\b/i.test(txt)) {
    return 'accommodation';
  }
  if (/\b(?:pay|price|cost|fee|usd|rupee|npr|atm|cash|card|tip|tipping|deposit|refund|cancel|budget|extra)\b/i.test(txt)) {
    return 'payments';
  }
  if (/\b(?:permit|tims|restricted|visa|flight|lukla|airport|drive|jeep|transport|porter|luggage|weight|baggage|guide|helicopter|transfer)\b/i.test(txt)) {
    return 'permits';
  }
  if (/\b(?:cultur|custom|temple|monaster|stupa|prayer|sherpa|tamang|gurung|mustang|ethnic|festiv|tradit|religion|etiquette|mani)\b/i.test(txt)) {
    return 'cultural';
  }
  return 'general';
}

function normalizeFaqItemMarkup(itemOuterHtml) {
  if (itemOuterHtml.includes('faq-toggle-circle') && /<h3\b[^>]*class=["'][^"']*faq-question-title/i.test(itemOuterHtml)) {
    return itemOuterHtml.replace(
      /(<div\b[^>]*class=["'][^"']*\bfaq-item\b[^"']*["'][^>]*)\s+style=["']\s*display:\s*none;?\s*["']/gi,
      '$1'
    );
  }
  const qWrap = findElementByClass(itemOuterHtml, 'faq-item-question') || findElementByClass(itemOuterHtml, 'faq-question');
  const aWrap = findElementByClass(itemOuterHtml, 'faq-item-answer') || findElementByClass(itemOuterHtml, 'faq-answer');
  if (!qWrap || !aWrap) return itemOuterHtml;
  const titleEl = findElementByClass(qWrap.outerHtml, 'faq-question-title') || qWrap.innerHtml.match(/<h[34]\b[^>]*>([\s\S]*?)<\/h[34]>/i);
  const qHtml = titleEl
    ? (titleEl.innerHtml !== undefined ? titleEl.innerHtml.trim() : titleEl[1].trim())
    : stripTags(qWrap.innerHtml.replace(/<span\b[^>]*faq-(?:toggle-circle|chevron)[\s\S]*?<\/span>/gi, ''));
  return `<div class="faq-item">
                    <div class="faq-item-question">
                      <h3 class="faq-question-title">${qHtml}</h3>
                      <span class="faq-toggle-circle">∨</span>
                    </div>
                    <div class="faq-item-answer">
                      ${aWrap.innerHtml.trim()}
                    </div>
                  </div>`;
}

/**
 * Normalizes FAQs: converts legacy layouts to EBC's .faq-layout-container + .faq-main-panel,
 * standardizes headings/item markup, and splits 1-category treks into EBC's multi-category tabs.
 */
function normalizeFaqsHtml(faqEl, title) {
  if (!faqEl) return '';
  let out = stripRedundantStyles(faqEl.innerHtml).trim();

  if (out.includes('faq-split-layout')) {
    out = out
      .replace(/class=["']faq-split-layout["']/gi, 'class="faq-layout-container"')
      .replace(/<div\b[^>]*class=["']faq-sidebar-tabs["'][^>]*>\s*<div\b[^>]*class=["']faq-tabs-scroll-wrap["'][^>]*>/gi, '<div class="faq-sidebar-card">\n                <div class="faq-category-nav">')
      .replace(/class=["']faq-sidebar-tabs["']/gi, 'class="faq-sidebar-card"')
      .replace(/class=["']faq-tabs-scroll-wrap["']/gi, 'class="faq-category-nav"')
      .replace(/<span class="faq-tab-arrow">[\s\S]*?<\/span>/gi, '');
  }

  // Normalize bare <span>Question</span> inside .faq-item-question to <h3 class="faq-question-title">
  out = out.replace(
    /<div class="faq-item-question">\s*<span>([\s\S]*?)<\/span>\s*<span class="faq-toggle-circle">([\s\S]*?)<\/span>\s*<\/div>/gi,
    '<div class="faq-item-question">\n                      <h3 class="faq-question-title">$1</h3>\n                      <span class="faq-toggle-circle">$2</span>\n                    </div>'
  );

  // Extract sidebar category keys & labels in order
  const categories = [];
  for (const bm of out.matchAll(/<button\b([^>]*\bclass=["'][^"']*\bfaq-category-btn\b[^"']*["'][^>]*)>([\s\S]*?)<\/button>/gi)) {
    const key = getAttr(bm[1], 'data-category') || getAttr(bm[1], 'data-faq-cat');
    const label = stripTags(bm[2]);
    if (key) categories.push({ key, label });
  }
  const firstCatTitle = categories[0] ? categories[0].label : 'General Information';

  // Case 1: Manaslu (.faq-content-card with .faq-panel children)
  const cardEl = findElementByClass(out, 'faq-content-card');
  if (cardEl && !out.includes('faq-main-panel')) {
    const panelEls = findAllElementsByClass(cardEl.innerHtml, 'faq-panel');
    const panelsHtml = panelEls.map((p, idx) => {
      const cat = getAttr(p.outerHtml, 'data-category') || (categories[idx] ? categories[idx].key : `cat-${idx + 1}`);
      const activeCls = idx === 0 ? ' active' : '';
      return `                <div class="faq-category-content${activeCls}" id="faq-cat-${escapeHtmlAttr(cat)}">\n${p.innerHtml.trim()}\n                </div>`;
    }).join('\n\n');
    const replacement = buildFaqMainPanelHtml(firstCatTitle, panelsHtml);
    out = `${out.slice(0, cardEl.start)}${replacement}${out.slice(cardEl.end)}`;
  }

  // Case 2: Upper Mustang (.faq-accordion-container with flat .faq-item[data-category])
  const accEl = findElementByClass(out, 'faq-accordion-container');
  if (accEl && !out.includes('faq-main-panel')) {
    const itemEls = findAllElementsByClass(accEl.innerHtml, 'faq-item');
    const grouped = new Map();
    for (const c of categories) grouped.set(c.key, []);
    for (const item of itemEls) {
      const cat = getAttr(item.outerHtml, 'data-category') || (categories[0] ? categories[0].key : 'general');
      if (!grouped.has(cat)) grouped.set(cat, []);
      grouped.get(cat).push(item.outerHtml);
    }
    const panelsHtml = [...grouped.entries()].map(([cat, itemsHtml], idx) => {
      const activeCls = idx === 0 ? ' active' : '';
      return `                <div class="faq-category-content${activeCls}" id="faq-cat-${escapeHtmlAttr(cat)}">\n${itemsHtml.join('\n')}\n                </div>`;
    }).join('\n\n');
    const replacement = buildFaqMainPanelHtml(firstCatTitle, panelsHtml);
    out = `${out.slice(0, accEl.start)}${replacement}${out.slice(accEl.end)}`;
  }

  // Normalize all .faq-item elements (fixes Mardi button questions + inline display:none)
  const faqItems = findAllElementsByClass(out, 'faq-item');
  for (let i = faqItems.length - 1; i >= 0; i--) {
    const it = faqItems[i];
    const norm = normalizeFaqItemMarkup(it.outerHtml);
    if (norm !== it.outerHtml) {
      out = `${out.slice(0, it.start)}${norm}${out.slice(it.end)}`;
    }
  }

  // Split 1-category treks (18 treks with < 3 tabs) into EBC's multi-category topic tabs
  const btnCount = (out.match(/class=["'][^"']*\bfaq-category-btn\b/gi) || []).length;
  if (btnCount < 3) {
    const allItems = findAllElementsByClass(out, 'faq-item').map(x => normalizeFaqItemMarkup(x.outerHtml));
    if (allItems.length >= 3) {
      const buckets = new Map(FAQ_EBC_CATEGORIES.map(c => [c.key, []]));
      for (const itemHtml of allItems) {
        const qM = itemHtml.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i);
        const aM = findElementByClass(itemHtml, 'faq-item-answer');
        const topic = classifyFaqTopic(qM ? stripTags(qM[1]) : '', aM ? stripTags(aM.innerHtml) : '');
        buckets.get(topic).push(itemHtml);
      }
      // Guarantee at least 3 populated categories if keyword distribution is skewed
      const populatedCount = () => [...buckets.values()].filter(arr => arr.length > 0).length;
      if (populatedCount() < 3) {
        const keys = FAQ_EBC_CATEGORIES.map(c => c.key);
        for (const k of keys) buckets.get(k).length = 0;
        allItems.forEach((itemHtml, idx) => {
          buckets.get(keys[idx % 4]).push(itemHtml);
        });
      }
      const activeCats = FAQ_EBC_CATEGORIES.filter(c => buckets.get(c.key).length > 0);
      const navHtml = activeCats
        .map((c, idx) => `                  <button type="button" class="faq-category-btn${idx === 0 ? ' active' : ''}" data-category="${c.key}">\n                    <span class="faq-cat-icon">\n                      ${c.iconSvg}\n                    </span>\n                    ${c.label}\n                  </button>`)
        .join('\n');
      const panelsHtml = activeCats
        .map((c, idx) => `                <div class="faq-category-content${idx === 0 ? ' active' : ''}" id="faq-cat-${c.key}">\n${buckets.get(c.key).join('\n')}\n                </div>`)
        .join('\n\n');
      const layoutEl = findElementByClass(out, 'faq-layout-container');
      const newLayout = `<div class="faq-layout-container">
              <!-- Left Sidebar Category Navigation -->
              <div class="faq-sidebar-card">
                <div class="faq-category-nav">
${navHtml}
                </div>
              </div>

              <!-- Right FAQ Content Panel -->
              ${buildFaqMainPanelHtml(activeCats[0].label, panelsHtml)}
            </div>`;
      if (layoutEl) {
        out = `${out.slice(0, layoutEl.start)}${newLayout}${out.slice(layoutEl.end)}`;
      } else {
        out = newLayout;
      }
    }
  }

  // Standardize section heading -> EBC's <h2 class="faq-section-accent-title"> with accent bar
  const canonicalTitle = `<h2 class="faq-section-accent-title">\n              <span class="faq-accent-bar"></span>\n              Frequently Asked Questions for ${title}\n            </h2>`;
  const layoutAfter = findElementByClass(out, 'faq-layout-container');
  if (layoutAfter) {
    if (!out.slice(0, layoutAfter.start).includes('faq-section-accent-title')) {
      out = `${canonicalTitle}\n\n            ${out.slice(layoutAfter.start)}`;
    } else if (!out.slice(0, layoutAfter.start).includes('faq-accent-bar')) {
      out = out.replace(
        /<h2 class="faq-section-accent-title">\s*([\s\S]*?)\s*<\/h2>/i,
        '<h2 class="faq-section-accent-title">\n              <span class="faq-accent-bar"></span>\n              $1\n            </h2>'
      );
    }
  }

  return out;
}

function buildGearHeaderHtml(sectionTitle, totalCount, subtitleHtml, helperText) {
  return `<div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; gap: 16px; flex-wrap: wrap;">
              <div style="flex: 1; min-width: 260px;">
                <h2 class="trek-section-title" style="margin-bottom: 8px;">${sectionTitle}</h2>
                <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
                  <span style="font-size: 0.95rem; color: var(--color-neutral-600); font-weight: 500;">
                    ${subtitleHtml}
                  </span>
                  <a href="#" onclick="window.print(); return false;" style="font-size: 0.9rem; color: #047857; text-decoration: underline; font-weight: 600; display: inline-flex; align-items: center; gap: 4px;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                    Printable PDF
                  </a>
                </div>
              </div>
              <div class="itinerary-meta-pill" style="flex-shrink: 0; white-space: nowrap; font-size: 1rem; padding: 8px 18px; background: var(--color-glacier-bg); border-color: var(--color-alpine-blue); color: var(--color-primary-navy); border-radius: 12px; font-weight: 700; box-shadow: var(--shadow-sm);">
                Packed: <strong><span class="gear-checked-count">0</span> / <span class="gear-total-count">${totalCount}</span></strong>
              </div>
            </div>

            <p style="color: var(--color-neutral-600); font-size: 0.95rem; margin-bottom: 24px;">
              ${helperText}
            </p>`;
}

function buildGearSectionHtml(secTitle, items) {
  const rows = items.map(item => `                <div class="gear-item-row" onclick="if(!event.target.closest('label'))this.querySelector('input').click(); event.stopPropagation();">
                  <input type="checkbox" id="${escapeHtmlAttr(item.id)}" class="gear-item-checkbox" aria-label="${escapeHtmlAttr(stripTags(item.labelHtml))}" onclick="event.stopPropagation();">
                  <label for="${escapeHtmlAttr(item.id)}" class="gear-item-label">${item.labelHtml}</label>
                </div>`).join('\n');

  return `            <div class="gear-section">
              <h3 class="gear-section-title">${secTitle} <span style="font-size: 0.85rem; font-weight: normal; color: var(--color-neutral-500); margin-left: 6px;">(${items.length} items)</span></h3>
              <div class="gear-grid">
${rows}
              </div>
            </div>`;
}

function extractChecklistItems(htmlChunk) {
  const itemEls = findAllElementsByClass(htmlChunk, 'gear-checklist-item');
  const items = [];
  for (const el of itemEls) {
    const inputM = el.innerHtml.match(/<input\b[^>]*>/i);
    const labelM = el.innerHtml.match(/<label\b[^>]*>([\s\S]*?)<\/label>/i);
    if (!inputM || !labelM) continue;
    const id = getAttr(inputM[0], 'id') || `gear-item-${items.length + 1}`;
    const cat = getAttr(el.outerHtml, 'data-gear-cat') || 'general';
    items.push({ id, cat, labelHtml: labelM[1].trim() });
  }
  return items;
}

/**
 * Normalizes #section-packing across all treks so all 39 use EBC's
 * .gear-section + .gear-grid + .gear-item-row + .gear-item-label layout
 * and safe click-to-toggle handlers without double-toggling labels.
 */
function normalizePackingHtml(packingEl, title, slug = '') {
  if (!packingEl) return '';
  let out = stripRedundantStyles(packingEl.innerHtml).trim();
  const h2M = out.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i);
  const sectionTitle = h2M ? stripTags(h2M[1]) : `Packing List for ${title}`;

  if (out.includes('gear-tabs-container')) {
    const tabNames = {};
    for (const btnM of out.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
      const tabKey = getAttr(btnM[1], 'data-gear-tab');
      if (tabKey) {
        tabNames[tabKey] = stripTags(btnM[2]).replace(/\s*\(\d+\)\s*$/, '').trim();
      }
    }
    const tabsEl = findElementByClass(out, 'gear-tabs-container');
    const tail = tabsEl ? out.slice(tabsEl.end).trim() : '';
    const introM = tabsEl ? out.slice(0, tabsEl.start).match(/<p\b[^>]*>([\s\S]*?)<\/p>/i) : null;
    const helperText = introM
      ? introM[1].trim()
      : 'Check off items as you pack them. Your packing state is saved automatically in your browser!';

    const sections = [];
    let totalCount = 0;
    const panelEls = tabsEl ? findAllElementsByClass(tabsEl.innerHtml, 'gear-tab-panel') : [];
    for (const panel of panelEls) {
      const panelId = getAttr(panel.outerHtml, 'id');
      const tabKey = panelId.replace(/^gear-panel-/i, '');
      const items = extractChecklistItems(panel.innerHtml);
      if (items.length === 0) continue;
      totalCount += items.length;
      sections.push(buildGearSectionHtml(tabNames[tabKey] || 'Gear Checklist', items));
    }

    const subtitleHtml = 'Essential Info: Don&rsquo;t have it? Rent it with us &mdash; <strong>USD 1/day per item</strong>';
    out = `${buildGearHeaderHtml(sectionTitle, totalCount, subtitleHtml, helperText)}\n\n${sections.join('\n\n')}${tail ? `\n\n${tail}` : ''}`;
  } else if (!out.includes('gear-grid') && out.includes('gear-checklist-item')) {
    const catTitles = {
      clothing: 'Clothing Layers',
      footwear: 'Footwear',
      alpine: 'Alpine &amp; Pass Gear',
      bags: 'Bags &amp; Sleeping',
      hydration: 'Hydration &amp; Electronics',
      medical: 'Medical &amp; Personal Hygiene',
      general: 'Trekking Gear'
    };
    const items = extractChecklistItems(out);
    const grouped = new Map();
    for (const item of items) {
      if (!grouped.has(item.cat)) grouped.set(item.cat, []);
      grouped.get(item.cat).push(item);
    }
    const sections = [...grouped.entries()].map(([cat, catItems]) =>
      buildGearSectionHtml(catTitles[cat] || cat, catItems)
    );
    const subtitleM = out.match(/(Essential Info:[\s\S]*?)<\/span>/i);
    const subtitleHtml = subtitleM
      ? stripTags(subtitleM[1])
      : 'Essential Info: Don&rsquo;t have it? Rent it with us &mdash; <strong>USD 1/day per item</strong>';
    const helperText = 'Check off items as you pack them. Your packing state is saved automatically in your browser!';
    out = `${buildGearHeaderHtml(sectionTitle, items.length, subtitleHtml, helperText)}\n\n${sections.join('\n\n')}`;
  }

  // Standardize .gear-item-row label class & prevent <label> double-toggle clicks
  out = out
    .replace(/class=["']gear-item-name["']/gi, 'class="gear-item-label"')
    .replace(/(<div\b[^>]*class=["'][^"']*\bgear-item-row\b[^"']*["'][^>]*\bonclick=["'])this\.querySelector\('input'\)\.click\(\);\s*event\.stopPropagation\(\);(["'])/gi, "$1if(!event.target.closest('label'))this.querySelector('input').click(); event.stopPropagation();$2")
    .replace(/(<div\b[^>]*class=["'][^"']*\bgear-item-row\b[^"']*["'](?:(?!<\/div>)[\s\S])*?<label\b)([^>]*>)/gi, (full, prefix, attrsEnd) => {
      if (/\bclass=/i.test(attrsEnd)) return full;
      return `${prefix} class="gear-item-label"${attrsEnd}`;
    });

  const gearCount = (out.match(/class=["'][^"']*gear-item-checkbox/gi) || []).length;
  if (gearCount > 0) {
    out = out.replace(
      /(<span[^>]*class=["']gear-total-count["'][^>]*>)[\s\S]*?(<\/span>)/gi,
      `$1${gearCount}$2`
    );
  }

  // Clean ABC Sanctuary trail phrases mistakenly copied into Annapurna Circuit / Tilicho Packing Lists
  if (!/sanctuary|annapurna-base-camp|poon-hill/i.test(slug)) {
    const circuitPackingFixes = [
      ['Save your knees on Ulleri &amp; Chhomrong stone stairs', 'Save your knees on steep Thorong La pass descents'],
      ['Extra grip for icy upper Sanctuary winter/spring trails', 'Extra grip for icy Thorong La pass morning trails'],
      ['Shield your face on sunny Modi Khola climbs', 'Shield your face on bright high-altitude Marsyangdi &amp; Mustang trails'],
      ['Warm wind-resistant layer above Deurali', 'Warm wind-resistant layer above Manang and High Camp'],
      ['Softshell warmth for chilly Sanctuary dawns', 'Softshell warmth for chilly alpine mornings'],
      ['Inflatable comfort for restful Sanctuary nights', 'Inflatable comfort for restful teahouse nights'],
      ['Optional for Annapurna Sanctuary panoramas', 'Optional for Annapurna &amp; Thorong La panoramas'],
      ['Stay hydrated on steep Chhomrong stair climbs', 'Stay hydrated on long Marsyangdi Valley ascents']
    ];
    for (const [wrong, right] of circuitPackingFixes) {
      out = out.replaceAll(wrong, right);
    }
  }

  // Ensure auto-save helper paragraph is present right before the first .gear-section
  if (!out.includes('saved automatically')) {
    const helperP = `<p style="color: var(--color-neutral-600); font-size: 0.95rem; margin-bottom: 24px;">\n              Check off items as you pack them. Your packing state is saved automatically in your browser!\n            </p>\n\n            `;
    if (/<div\b[^>]*class=["'][^"']*\bgear-section\b/i.test(out)) {
      out = out.replace(/(<div\b[^>]*class=["'][^"']*\bgear-section\b)/i, `${helperP}$1`);
    } else {
      out = `${out}\n\n            ${helperP}`;
    }
  }

  // Ensure EBC's bottom Kathmandu rental & gear-check emerald callout note is present
  if (!out.includes('This packing list is a guide')) {
    const bottomNote = `<p style="font-size: 0.95rem; color: var(--color-neutral-600); line-height: 1.6; margin-top: 30px; padding: 16px; background: #e6f7f0; border-left: 4px solid var(--color-copper-orange); border-radius: 0 12px 12px 0;">
              This packing list is a guide, not a rulebook. On the meeting day in Kathmandu we go through your gear together — anything missing you can rent from us for USD 1 a day per item, or we’ll point you to the right shop for your budget. Almost everything is available in Kathmandu, so first-time trekkers arrive light and leave prepared.
            </p>`;
    out = `${out}\n\n            ${bottomNote}`;
  }

  return out;
}

/**
 * Normalizes #section-details to EBC's exact .details-section-container layout:
 * title wrapper + WhatsApp subtitle + .details-progress-wrapper (0/N read ring) +
 * .guides-controls-card (#guideSearchInput + #guidesToggleAllBtn) + #detailsAccordionWrapper.
 */
function normalizeDetailsHtml(detailsEl, title) {
  if (!detailsEl) return '';
  let out = stripRedundantStyles(detailsEl.innerHtml, { keepDetailsScoped: false }).trim();

  if (
    out.includes('details-section-container') &&
    out.includes('details-progress-wrapper') &&
    out.includes('guides-controls-card') &&
    !out.includes('guide-filter-pill') &&
    out.includes('detailsAccordionWrapper')
  ) {
    return out;
  }

  const cardEls = findAllElementsByClass(out, 'detail-accordion-card');
  if (!cardEls.length) {
    if (!out.includes('detailsAccordionWrapper') && /class=["'][^"']*\b(?:detail-accordion-list|guides-accordion-container)\b/i.test(out)) {
      out = out.replace(/(<div\b[^>]*class=["'][^"']*\b(?:detail-accordion-list|guides-accordion-container)\b[^"']*["'])/i, '$1 id="detailsAccordionWrapper"');
    }
    return out;
  }

  const containerEl = findElementByClass(out, 'details-section-container');
  const tailSearchScope = containerEl ? containerEl.innerHtml : out;
  const listEl =
    findElementById(tailSearchScope, 'detailsAccordionWrapper') ||
    findElementByClass(tailSearchScope, 'detail-accordion-list') ||
    findElementByClass(tailSearchScope, 'guides-accordion-container');
  let tailAfterList = '';
  if (listEl) {
    const rawTail = tailSearchScope.slice(listEl.end).trim();
    if (rawTail) {
      tailAfterList = balanceDivs(rawTail).trim();
    }
  } else if (cardEls.length) {
    const rawTail = out.slice(cardEls[cardEls.length - 1].end).trim();
    if (rawTail) {
      tailAfterList = balanceDivs(rawTail).trim();
    }
  }

  const cardsHtml = cardEls
    .map(c =>
      c.outerHtml
        .replace(/(<div\b[^>]*class=["'][^"']*\bdetail-accordion-card\b[^"']*["'][^>]*)\s+style=["']\s*display:\s*(?:none|block);?\s*["']/gi, '$1')
    )
    .join('\n\n                ');

  const searchPlaceholder = escapeHtmlAttr(`Search ${title} guides (e.g. altitude, permits, packing, food)...`);
  return `<div class="details-section-container">
              <!-- Heading -->
              <div class="details-title-wrapper">
                <h2 class="details-main-title">Read before you book, ${title}</h2>
                <div style="width: 48px; height: 4px; background: var(--color-copper-orange); border-radius: 2px; margin-top: 8px;"></div>
              </div>

              <!-- Subtitle Paragraphs -->
              <p class="details-subtitle-text">To help you decide if the ${title} is for you, we have provided information on route conditions, trek difficulty, permits, and the best time to visit.</p>
              <p class="details-subtitle-text" style="margin-bottom: 24px;">If you are still unsure if this trek is for you, then email or <a href="https://wa.me/9779849009919" target="_blank">WhatsApp us</a>. We will get back to you within 24 hours to answer any more questions.</p>

              <!-- Interactive Progress Tracker Badge -->
              <div class="details-progress-wrapper">
                <div class="details-progress-badge">
                  <div class="details-progress-ring-box">
                    <svg width="44" height="44">
                      <circle class="details-progress-ring-bg" r="18" cx="22" cy="22"></circle>
                      <circle class="details-progress-ring-bar" r="18" cx="22" cy="22"></circle>
                    </svg>
                  </div>
                  <div class="details-progress-text-box">
                    <span class="details-progress-count">0/${cardEls.length} read</span>
                    <span class="details-progress-status">Nice start — keep going</span>
                  </div>
                </div>
              </div>

              <!-- Search & Expand Controls -->
              <div class="guides-controls-card" style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px 20px; margin-bottom: 24px; display: flex; flex-direction: column; gap: 12px;">
                <div class="guides-search-row" style="display: flex; gap: 12px; align-items: center; justify-content: space-between; flex-wrap: wrap;">
                  <div style="position: relative; flex-grow: 1; max-width: 480px;">
                    <input type="text" id="guideSearchInput" placeholder="${searchPlaceholder}" aria-label="Search trip detail guides" style="width: 100%; padding: 10px 36px 10px 16px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 0.95rem; outline: none;">
                    <button type="button" id="guideSearchClearBtn" aria-label="Clear search" style="display: none; position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; font-size: 1rem; color: #94a3b8; cursor: pointer;">&#10005;</button>
                  </div>
                  <button type="button" id="guidesToggleAllBtn" class="guides-bulk-toggle-btn">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                    <span>Expand All</span>
                  </button>
                </div>
              </div>

              <div class="detail-accordion-list" id="detailsAccordionWrapper">
                ${cardsHtml}
              </div>${tailAfterList ? `\n\n              ${tailAfterList}` : ''}
            </div>`;
}

const KNOWN_IMAGE_FIXES = [
  ['annapurna-base-camp-suspension-bridge-crossing-river-04.jpg', 'annapurna-base-camp-mountain-sunrise-04.jpg'],
  ['annapurna-base-camp-teahouse-dining-hall-hot-tea-06.jpg', 'annapurna-base-camp-snowy-mountain-valley-06.jpg'],
  ['annapurna-base-camp-jhinu-danda-natural-hot-springs-10.jpg', 'annapurna-base-camp-snow-covered-mountain-valley-10.jpg'],
  ['mardi-himal-11.webp', 'mardi-himal-trekkers-machhapuchhre-sunrise-11.jpg'],
  ['mardi-himal-12.webp', 'mardi-himal-trekking-backpacks-mountain-view-12.jpg'],
  ['mardi-himal-13.webp', 'mardi-himal-trekking-backpacks-13.jpg'],
  ['mardi-himal-14.webp', 'mardi-himal-annapurna-range-sunrise-14.jpg'],
  ['annapurna-circuit/annapurna-circuit-thorong-la-pass-landscape-1.jpg', 'annapurna-circuit/annapurna-circuit-tilicho-lake-trekkers-cliffside-trail-01.jpg'],
  ['manaslu-circuit/manaslu-circuit-larkya-la-pass-mountain-panorama-1.jpg', 'manaslu-circuit/manaslu-circuit-trekker-mountain-village-01.jpg'],
  ['video-thumb-liam.png', 'video-thumb-david.png'],
  ['langtang-gosaikunda/langtang-gosaikunda-sacred-alpine-lake-panoramic-view-01.jpg', 'gosaikunda-lake/gosaikunda-lake-trek-mountain-panorama-prayer-flags-09.jpg']
];

function fixKnownMissingImages(str) {
  if (!str) return str;
  let out = str;
  for (const [broken, fixed] of KNOWN_IMAGE_FIXES) {
    out = out.replaceAll(broken, fixed);
  }
  return out;
}

const SLUG_IMAGE_POOL_CONFIG = {
  'annapurna-sanctuary-trek': { folders: ['annapurna-base-camp', 'mardi-himal'], offset: 1 },
  'poon-hill-abc-trek': { folders: ['annapurna-base-camp', 'mardi-himal'], offset: 4 },
  'ghorepani-poon-hill-trek': { folders: ['mardi-himal', 'annapurna-base-camp'], offset: 2 },
  'khopra-ridge-trek': { folders: ['mardi-himal', 'annapurna-base-camp'], offset: 8 },
  'mohare-danda-trek': { folders: ['mardi-himal', 'annapurna-base-camp'], offset: 14 },
  'panchase-trek': { folders: ['mardi-himal', 'annapurna-base-camp'], offset: 20 },
  'everest-base-camp-via-gokyo-lakes': { folders: ['gokyo-lakes', 'everest-cho-la-pass'], offset: 2 },
  'everest-view-trek': { folders: ['pikey-peak', 'everest-base-camp'], offset: 0 },
  'helambu-trek': { folders: ['langtang-valley', 'gosaikunda-lake'], offset: 1 },
  'ruby-valley-trek': { folders: ['langtang-valley', 'gosaikunda-lake'], offset: 3 },
  'tamang-heritage-trail-trek': { folders: ['gosaikunda-lake', 'langtang-valley'], offset: 2 },
  'manaslu-tsum-valley-trek': { folders: ['manaslu-circuit', 'annapurna-circuit'], offset: 2 },
  'tsum-valley-trek': { folders: ['manaslu-circuit', 'annapurna-circuit'], offset: 6 },
  'nar-phu-valley-trek': { folders: ['annapurna-circuit', 'manaslu-circuit'], offset: 4 },
  'lower-mustang-trek': { folders: ['upper-mustang', 'annapurna-circuit'], offset: 0 },
  'upper-mustang-trek': { folders: ['upper-mustang', 'annapurna-circuit'], offset: 0 },
  'kanchenjunga-base-camp-trek': { folders: ['mera-peak', 'everest-cho-la-pass'], offset: 0 },
  'makalu-base-camp-trek': { folders: ['mera-peak', 'everest-cho-la-pass'], offset: 4 },
  'rolwaling-valley-trek': { folders: ['everest-cho-la-pass', 'gokyo-lakes'], offset: 5 },
  'rara-lake-trek': { folders: ['gokyo-lakes', 'gosaikunda-lake'], offset: 6 }
};

const _trekImagePoolCache = new Map();
function getLocalTrekImagePool(slug) {
  if (_trekImagePoolCache.has(slug)) return _trekImagePoolCache.get(slug);
  const cfg = SLUG_IMAGE_POOL_CONFIG[slug] || { folders: ['annapurna-base-camp', 'everest-base-camp'], offset: 0 };
  const combined = [];
  for (const folder of cfg.folders) {
    const dir = path.join(ROOT_DIR, 'images', 'treks', folder);
    if (!fs.existsSync(dir)) continue;
    const files = fs
      .readdirSync(dir)
      .filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f) && !/route-map|map\./i.test(f))
      .sort();
    for (const f of files) {
      combined.push(`../../images/treks/${folder}/${f}`);
    }
  }
  const len = combined.length || 1;
  const off = cfg.offset % len;
  const rotated = [...combined.slice(off), ...combined.slice(0, off)];
  _trekImagePoolCache.set(slug, rotated);
  return rotated;
}

function replaceUnsplashInHtml(str, slug) {
  if (!str || !/unsplash\.com/i.test(str)) return str;
  const pool = getLocalTrekImagePool(slug);
  if (!pool.length) return str;
  let idx = 0;
  return str.replace(/https?:\/\/images\.unsplash\.com\/[^"'\s)]+/gi, () => pool[idx++ % pool.length]);
}

function buildStandardWhyBookHtml(title, regionPill) {
  const regionName = (regionPill || 'Himalayan').split('•')[0].replace(/\s*Region\s*/i, '').trim() || 'Himalayan';
  const isKhumbu = /khumbu|everest|gokyo|pikey|rolwaling/i.test(regionName) || /everest|gokyo/i.test(title);
  const card1Title = isKhumbu
    ? `Guides who've worked the ${regionName} for 6 to 7 years with us`
    : `Guides who've led ${regionName} treks for 6 to 7 years with us`;
  const card1Text = isKhumbu
    ? `not seasons, years. Sujan, Sharad, Bishal, Sandip, Biraj, Prem — these names appear over and over in our reviews because they’re the same faces returning every season. They know local teahouse hosts, high-altitude pacing, and which trekkers need slowing down before anyone says it out loud. Make sure you read our reviews before booking the trek.`
    : `not seasons, years. Sujan, Sharad, Bishal, Sandip, Biraj, Prem — these names appear over and over in our reviews because they’re the same faces returning every season. They know the local ${regionName} teahouse hosts, mountain microclimates and acclimatization rhythms, and which trekkers need slowing down before anyone says it out loud. Make sure you read our reviews before booking the trek.`;

  return `<div class="why-book-container">
              <div class="why-book-title-wrapper">
                <h2 class="why-book-title">Why Book the ${title} with Namaste Hiking Trek?</h2>
              </div>

              <p style="color: var(--color-neutral-600); font-size: 1.05rem; margin-bottom: 24px; line-height: 1.6; max-width: 850px;">
                Most operators in Kathmandu can get you along the trail. The difference is in what happens around the trek — before you arrive, during the harder days, and when something doesn’t go to plan. These are the things our guests from across the world keep writing about in their <a href="https://www.tripadvisor.com" target="_blank" style="color: #047857; text-decoration: underline; font-weight: 600;">TripAdvisor reviews</a> as what actually mattered to them. We’re currently ranked #2 out of more than 2,900 trekking agencies in Nepal on TripAdvisor — a position we don’t take lightly, and one that comes from genuinely hard work on every single trip rather than marketing.
              </p>

              <div class="why-book-grid">
                <!-- Card 1: Guides -->
                <div class="why-book-card">
                  <div class="why-book-icon-box">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                      <circle cx="9" cy="7" r="4"></circle>
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                      <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                    </svg>
                  </div>
                  <div class="why-book-card-content">
                    <div class="why-book-card-title">${card1Title}</div>
                    <p class="why-book-card-text">${card1Text}</p>
                  </div>
                </div>

                <!-- Card 2: 100% Guaranteed departures -->
                <div class="why-book-card">
                  <div class="why-book-icon-box">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                  </div>
                  <div class="why-book-card-content">
                    <div class="why-book-card-title">100% guaranteed departures</div>
                    <p class="why-book-card-text">Every date on our calendar runs, with no minimum group size required. If you book a solo private trek, it still runs as a solo private trek. We don’t cancel you off a date because the numbers didn’t work out.</p>
                  </div>
                </div>

                <!-- Card 3: You see your group -->
                <div class="why-book-card">
                  <div class="why-book-icon-box">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  </div>
                  <div class="why-book-card-content">
                    <div class="why-book-card-title">You see your group before you arrive</div>
                    <p class="why-book-card-text">Through our client portal you can check who else is on your departure — names, ages, countries — so there’s no awkward first meeting in the office. Most of our group trekkers message each other on WhatsApp before they fly out.</p>
                  </div>
                </div>

                <!-- Card 4: Pre-trek briefing -->
                <div class="why-book-card">
                  <div class="why-book-icon-box">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                  </div>
                  <div class="why-book-card-content">
                    <div class="why-book-card-title">A real pre-trek briefing at the office</div>
                    <p class="why-book-card-text">You sit down at our office in NayaBazar with your guide and walk through the route, altitude protocol, packing check, weather forecast, and anything else on your mind. It’s usually 60 to 90 minutes. Most clients tell us this is where the trip stops feeling abstract.</p>
                  </div>
                </div>

                <!-- Card 5: 24/7 replies -->
                <div class="why-book-card">
                  <div class="why-book-icon-box">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                    </svg>
                  </div>
                  <div class="why-book-card-content">
                    <div class="why-book-card-title">24/7 replies from real people you'll meet</div>
                    <p class="why-book-card-text">Lal, Kamal and Hemlal handle pre-trek messages personally — not a chatbot, not a shift worker. On WhatsApp during Nepal hours we usually reply within minutes; overnight, within a few hours. Once you’re on the trail, your guide carries a working SIM and we can be reached through them.</p>
                  </div>
                </div>

                <!-- Card 6: Private airport pickup -->
                <div class="why-book-card">
                  <div class="why-book-icon-box">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"></path>
                      <circle cx="7" cy="17" r="2"></circle>
                      <circle cx="15" cy="17" r="2"></circle>
                    </svg>
                  </div>
                  <div class="why-book-card-content">
                    <div class="why-book-card-title">Private airport pickup and drop-off, included</div>
                    <p class="why-book-card-text">A driver with a name card of Namaste Hiking Trek meets you at Tribhuvan International, takes you to your hotel, and the same arrangement gets you back at the end. No queueing for a prepaid taxi after a 14-hour flight.</p>
                  </div>
                </div>

                <!-- Card 7: Gear Rentals -->
                <div class="why-book-card">
                  <div class="why-book-icon-box">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M20.38 3.46L16 2.14a1 1 0 0 0-1 0L3.62 9.24a1 1 0 0 0-.5.85v8.5a1 1 0 0 0 1 1h16.76a1 1 0 0 0 1-1v-14a1 1 0 0 0-.5-.85zM6.5 12h11M6.5 16h11"></path>
                    </svg>
                  </div>
                  <div class="why-book-card-content">
                    <div class="why-book-card-title">Sleeping bag and down jacket rentals at the office</div>
                    <p class="why-book-card-text">USD 15 each for the trip. Trekking poles, crampons, and other gear available to buy at reasonable prices. If you arrive with nothing but boots, we can have you fully kitted out the morning before departure.</p>
                  </div>
                </div>

                <!-- Card 8: Duffle bag -->
                <div class="why-book-card">
                  <div class="why-book-icon-box">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line>
                      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                      <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                      <line x1="12" y1="22.08" x2="12" y2="12"></line>
                    </svg>
                  </div>
                  <div class="why-book-card-content">
                    <div class="why-book-card-title">Complimentary Namaste Hiking Trek-branded waterproof duffle bag</div>
                    <p class="why-book-card-text">when you book with a porter (returned after the trek). It’s sized to fit the 20 kg porter weight limit so you don’t have to think about packing geometry.</p>
                  </div>
                </div>

                <!-- Card 9: Booking System -->
                <div class="why-book-card">
                  <div class="why-book-icon-box">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="2" y="5" width="20" height="14" rx="2" ry="2"></rect>
                      <line x1="2" y1="10" x2="22" y2="10"></line>
                    </svg>
                  </div>
                  <div class="why-book-card-content">
                    <div class="why-book-card-title">A booking system that doesn't bury you in emails</div>
                    <p class="why-book-card-text">Book and pay by card, upload your passport scan, insurance PDF, and flight details directly through app.namastehikingtrek.com. Update your inbound flight up to the day before — you don’t have to email us each time something changes. We built it ourselves around how we actually run trips, and it’s the piece of our operation we’re most quietly proud of.</p>
                  </div>
                </div>

                <!-- Card 10: 24/7 Emergency Support -->
                <div class="why-book-card">
                  <div class="why-book-icon-box">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <circle cx="12" cy="12" r="4"></circle>
                      <line x1="4.93" y1="4.93" x2="9.17" y2="9.17"></line>
                      <line x1="19.07" y1="4.93" x2="14.83" y2="9.17"></line>
                      <line x1="14.83" y1="14.83" x2="19.07" y2="19.07"></line>
                      <line x1="9.17" y1="14.83" x2="4.93" y2="19.07"></line>
                    </svg>
                  </div>
                  <div class="why-book-card-content">
                    <div class="why-book-card-title">24/7 emergency support from a local team that picks up</div>
                    <p class="why-book-card-text">When something goes wrong on the trail — a sudden altitude issue, a teahouse mix-up, a flight cancellation back home you need to work around — you don’t wait. Message us on WhatsApp and someone in our Kathmandu office picks it up immediately, day or night. Because we’re local, we can act on it the same hour: re-route, re-book, send a horse, arrange a helicopter — whatever the situation actually needs.</p>
                  </div>
                </div>
              </div>
            </div>`;
}

/**
 * Normalizes #section-overview's Why Book section so all 39 treks match EBC's
 * 10-card .why-book-container template (leaving treks that already have all 10 cards untouched).
 */
function getTopLevelElements(html) {
  const elements = [];
  let pos = 0;
  while (pos < html.length) {
    const lt = html.indexOf('<', pos);
    if (lt === -1) break;
    if (html.startsWith('<!--', lt)) {
      const ce = html.indexOf('-->', lt + 4);
      pos = ce === -1 ? html.length : ce + 3;
      continue;
    }
    if (html.startsWith('</', lt)) {
      const gt = html.indexOf('>', lt + 2);
      pos = gt === -1 ? html.length : gt + 1;
      continue;
    }
    const el = findBalancedElement(html, lt);
    if (!el) {
      pos = lt + 1;
      continue;
    }
    elements.push(el);
    pos = el.end;
  }
  return elements;
}

const DEFAULT_HIGHLIGHT_SVG =
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';

function normalizeHighlightIconSvg(rawSvg) {
  if (!rawSvg) return DEFAULT_HIGHLIGHT_SVG;
  return rawSvg
    .replace(/<svg\b([^>]*)>/i, (_, attrs) => {
      let clean = attrs
        .replace(/\s*\b(width|height|class|style)=["'][^"']*["']/gi, '')
        .replace(/\s*\bstroke=["'][^"']*["']/gi, '');
      if (!/\bviewBox=/i.test(clean)) clean += ' viewBox="0 0 24 24"';
      return `<svg width="22" height="22" stroke="currentColor"${clean}>`;
    });
}

function parseHighlightCardParts(cardHtml) {
  const svgM = cardHtml.match(/<svg\b[\s\S]*?<\/svg>/i);
  const iconSvg = normalizeHighlightIconSvg(svgM ? svgM[0] : '');

  const headingM = cardHtml.match(/<h([2-6])\b[^>]*>([\s\S]*?)<\/h\1>/i);
  let cardTitleHtml = '';
  if (headingM) {
    cardTitleHtml = headingM[2].replace(/<\/?(?:strong|b)\b[^>]*>/gi, '').trim();
  }

  let bodyHtml = '';
  const pMatches = [...cardHtml.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m => m[1].trim()).filter(Boolean);
  if (pMatches.length) {
    bodyHtml = pMatches.join(' ');
  } else {
    let stripped = cardHtml
      .replace(/<div\b[^>]*class=["'][^"']*(?:icon|badge)[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, '')
      .replace(/<svg\b[\s\S]*?<\/svg>/gi, '');
    if (headingM) stripped = stripped.replace(headingM[0], '');
    const liMatches = [...stripped.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map(m => stripTags(m[1])).filter(Boolean);
    if (liMatches.length) {
      bodyHtml = liMatches.join(' • ');
    } else {
      bodyHtml = stripped.replace(/<\/?div\b[^>]*>/gi, '').replace(/\s+/g, ' ').trim();
    }
  }

  if (!cardTitleHtml) {
    const strongM = (bodyHtml || cardHtml).match(/<strong\b[^>]*>([\s\S]*?)<\/strong>/i);
    if (strongM) {
      cardTitleHtml = strongM[1].replace(/:\s*$/, '').trim();
      bodyHtml = bodyHtml.replace(strongM[0], '').replace(/^\s*[:–—-]\s*/, '').trim();
    }
  }

  return {
    iconSvg,
    cardTitleHtml: cardTitleHtml || 'Trek Highlight',
    bodyHtml: bodyHtml || cardTitleHtml
  };
}

function buildEbcHighlightsSectionHtml(highlightsTitle, introPs, cards) {
  const introHtml = (introPs || [])
    .filter(Boolean)
    .map(p => `              <p class="ebc-highlights-intro-p">${p}</p>`)
    .join('\n');

  const cardsHtml = cards
    .map(
      c => `                <div class="ebc-highlight-card">
                  <div class="ebc-highlight-top">
                    <div class="ebc-highlight-icon-box">
                      ${c.iconSvg}
                    </div>
                    <h3 class="ebc-highlight-card-title">${c.cardTitleHtml}</h3>
                  </div>
                  <p class="ebc-highlight-body">${c.bodyHtml}</p>
                </div>`
    )
    .join('\n\n');

  return `<div class="ebc-highlights-section">
              <div class="ebc-highlights-header">
                <h2 class="ebc-highlights-title">${highlightsTitle}</h2>
              </div>
${introHtml ? `${introHtml}\n` : ''}
              <div class="ebc-highlights-grid">
${cardsHtml}
              </div>
            </div>`;
}

function buildEbcGlanceBoxHtml(items) {
  const cleanItems = items.slice(0, 10).map(itemHtml => `                  <div class="ebc-glance-item">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="16 10 11 15 8 12"></polyline></svg>
                    <div>${itemHtml}</div>
                  </div>`);
  return `<div class="ebc-glance-box">
                <div class="ebc-glance-header">
                  <div style="width: 36px; height: 36px; border-radius: 10px; background: rgba(217, 119, 6, 0.12); color: var(--color-copper-orange); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M9 11l3 3L22 4"></path>
                      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                    </svg>
                  </div>
                  <h3>At a glance: the highlights you will experience</h3>
                </div>

                <div class="ebc-glance-grid">
${cleanItems.join('\n')}
                </div>
              </div>`;
}

/**
 * Standardizes #section-overview across all treks to match EBC's flow:
 * Narrative (<h2.trek-section-title>, <h3.trek-overview-subtitle>) ->
 * .ebc-highlights-section -> .ebc-glance-box -> .why-book-container.
 */
function normalizeOverviewHtml(overviewHtml, title, regionPill, tripFacts = []) {
  let out = normalizeWhyBookHtml(overviewHtml, title, regionPill);
  const whyIdx = out.indexOf('<div class="why-book-container"');
  let body = whyIdx !== -1 ? out.slice(0, whyIdx).trim() : out.trim();
  const whyPart = whyIdx !== -1 ? out.slice(whyIdx).trim() : '';

  // Map Dhaulagiri's alias classes onto EBC's classes directly
  body = body
    .replace(/\bdhaulagiri-highlights-/g, 'ebc-highlights-')
    .replace(/\bdhaulagiri-highlight-/g, 'ebc-highlight-')
    .replace(/\bdhaulagiri-peak-/g, 'ebc-peak-')
    .replace(/\bdhaulagiri-glance-/g, 'ebc-glance-');

  // Ensure main section heading uses .trek-section-title and strip duplicate inline copper bar under it
  body = body.replace(/^(\s*<h2\b)(?![^>]*class=)/i, '$1 class="trek-section-title"');
  body = body.replace(
    /^(<h2\b[^>]*class=["'][^"']*trek-section-title[^"']*["'][^>]*>[\s\S]*?<\/h2>)\s*<div\b[^>]*height:\s*4px;[^>]*><\/div>/i,
    '$1'
  );

  // Extract rows from any Overview summary tables (for .ebc-glance-box) and remove raw <table> blocks
  const tableGlanceItems = [];
  for (let pass = 0; pass < 4 && /<table\b/i.test(body); pass++) {
    const tblM = body.match(/<table\b[\s\S]*?<\/table>/i);
    if (!tblM) break;
    const trMatches = [...tblM[0].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)];
    for (const trM of trMatches) {
      const cells = [...trM[1].matchAll(/<(td)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map(m =>
        stripTags(m[2]).replace(/\s+/g, ' ').trim()
      );
      if (cells.length >= 2 && cells[0] && cells[1]) {
        const lbl = cells[0].replace(/:\s*$/, '').trim();
        const val = cells.slice(1).join(' — ').trim();
        if (lbl && val) tableGlanceItems.push(`<strong>${lbl}:</strong> ${val}`);
      }
    }

    // Find smallest enclosing non-body container wrapping ONLY this table (and optional table heading)
    const tblStart = tblM.index;
    const tblEnd = tblStart + tblM[0].length;
    const topEls = getTopLevelElements(body);
    let removeStart = tblStart;
    let removeEnd = tblEnd;
    for (let i = 0; i < topEls.length; i++) {
      const el = topEls[i];
      if (tblStart >= el.start && tblEnd <= el.end) {
        const elTextLen = stripTags(el.outerHtml).length;
        const tblTextLen = stripTags(tblM[0]).length;
        // If this top-level element is purely a table/fact card (very little extra text beyond the table)
        if (/^<table\b/i.test(el.outerHtml) || elTextLen <= tblTextLen + 140) {
          removeStart = el.start;
          removeEnd = el.end;
          if (i > 0 && /^<h[234]\b/i.test(topEls[i - 1].outerHtml) && /at a glance|fact sheet|comparison|summary|overview table|quick specs|quick facts/i.test(stripTags(topEls[i - 1].outerHtml))) {
            removeStart = topEls[i - 1].start;
          }
        } else {
          // Table is nested inside a wrapper with narrative text: remove nearest inner card div containing only table
          const innerEls = getTopLevelElements(el.innerHtml);
          for (const innerEl of innerEls) {
            const absStart = el.openEnd + 1 + innerEl.start;
            const absEnd = el.openEnd + 1 + innerEl.end;
            if (tblStart >= absStart && tblEnd <= absEnd && stripTags(innerEl.outerHtml).length <= tblTextLen + 140) {
              removeStart = absStart;
              removeEnd = absEnd;
              break;
            }
          }
        }
        break;
      }
    }
    body = balanceDivs(`${body.slice(0, removeStart)}\n${body.slice(removeEnd)}`.trim());
  }

  // Convert highlights blocks into .ebc-highlights-section if not already converted
  let extractedCards = [];
  if (!body.includes('ebc-highlights-section')) {
    let replaceStart = -1;
    let replaceEnd = -1;
    let highlightsTitle = `${title} Highlights`;
    let introPs = [];
    let rawCards = [];

    const richCont = findElementByClass(body, 'rich-highlights-container');
    const luxGrid = findElementByClass(body, 'highlight-card-grid');
    const richGrid = findElementByClass(body, 'rich-highlights-grid');
    const ebcGrid = findElementByClass(body, 'ebc-highlights-grid');

    if (richCont) {
      replaceStart = richCont.start;
      replaceEnd = richCont.end;
      const hM = richCont.innerHtml.match(/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/i);
      if (hM) highlightsTitle = stripTags(hM[1]);
      const gridEl = findElementByClass(richCont.innerHtml, 'rich-highlights-grid');
      const preGrid = gridEl ? richCont.innerHtml.slice(0, gridEl.start) : '';
      introPs = [...preGrid.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m => m[1].trim()).filter(Boolean);
      const itemEls = findAllElementsByClass(richCont.innerHtml, 'rich-highlight-item');
      const cardEls = itemEls.length ? itemEls : findAllElementsByClass(richCont.innerHtml, 'rich-highlight-card');
      rawCards = cardEls.map(c => c.outerHtml);
    } else if (luxGrid || richGrid || ebcGrid) {
      const g = luxGrid || richGrid || ebcGrid;
      const topEls = getTopLevelElements(body);
      const holder = topEls.find(el => g.start >= el.start && g.end <= el.end);
      if (holder && /^<div\b/i.test(holder.outerHtml) && holder.start !== g.start && stripTags(holder.outerHtml.slice(0, g.start - holder.start)).length < 400) {
        replaceStart = holder.start;
        replaceEnd = holder.end;
        const hM = holder.innerHtml.slice(0, g.start - (holder.openEnd + 1)).match(/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/i);
        if (hM) highlightsTitle = stripTags(hM[1]);
        introPs = [...holder.innerHtml.slice(0, g.start - (holder.openEnd + 1)).matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m => m[1].trim()).filter(Boolean);
      } else {
        replaceStart = g.start;
        replaceEnd = g.end;
        const pre = body.slice(0, g.start);
        const hMatches = [...pre.matchAll(/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/gi)];
        const lastH = hMatches[hMatches.length - 1];
        if (lastH && /highlight/i.test(lastH[1]) && g.start - lastH.index < 600) {
          replaceStart = lastH.index;
          highlightsTitle = stripTags(lastH[1]);
          introPs = [...body.slice(lastH.index + lastH[0].length, g.start).matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m => m[1].trim()).filter(Boolean);
        }
      }
      const gridChildren = getTopLevelElements(g.innerHtml).filter(el => /^<div\b/i.test(el.outerHtml));
      rawCards = gridChildren.map(c => c.outerHtml);
    } else {
      // Inline grid or <ul> highlights (ABC, Cho La/Tilicho, EBC Luxury, Three Passes, Gokyo, Langtang Gosaikunda, Manaslu, Mera Peak, Pikey Peak)
      const hiHeadingRe = /<h([23])\b[^>]*>(?:(?!<\/h\1\b)[\s\S])*(?:Highlights?|Makes\s+the\s+(?:(?!<\/h\1\b)[\s\S])*?\s+Special)(?:(?!<\/h\1\b)[\s\S])*<\/h\1>/i;
      const topEls = getTopLevelElements(body);
      let matchedBlock = topEls.find(el => /^<div\b/i.test(el.outerHtml) && hiHeadingRe.test(el.outerHtml));
      if (matchedBlock && stripTags(matchedBlock.outerHtml).length < 15000) {
        const hM = matchedBlock.outerHtml.match(hiHeadingRe);
        highlightsTitle = stripTags(hM[0]);
        const cardDivs = getTopLevelElements(matchedBlock.innerHtml).find(e => /grid-template-columns|highlight-feature-card/i.test(e.outerHtml));
        const gridTarget = cardDivs && /grid-template-columns/i.test(cardDivs.outerHtml) ? cardDivs : findElementByClass(matchedBlock.innerHtml, 'highlight-feature-card') ? matchedBlock : null;
        if (gridTarget) {
          const cardsInGrid = cardDivs
            ? getTopLevelElements(cardDivs.innerHtml).filter(e => /^<div\b/i.test(e.outerHtml))
            : findAllElementsByClass(matchedBlock.innerHtml, 'highlight-feature-card');
          if (cardsInGrid.length >= 3) {
            replaceStart = matchedBlock.start;
            replaceEnd = matchedBlock.end;
            const beforeGrid = matchedBlock.innerHtml.slice(0, cardDivs ? cardDivs.start : matchedBlock.innerHtml.length);
            introPs = [...beforeGrid.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m => m[1].trim()).filter(Boolean);
            rawCards = cardsInGrid.map(c => c.outerHtml);
          }
        }
      }

      if (rawCards.length === 0) {
        const hm = body.match(hiHeadingRe);
        if (hm) {
          const afterH = body.slice(hm.index + hm[0].length);
          const nextEls = getTopLevelElements(afterH);
          const firstNonP = nextEls.find(el => !/^<p\b/i.test(el.outerHtml));
          if (firstNonP && (/grid-template-columns|highlight/i.test(firstNonP.outerHtml) || /^<ul\b/i.test(firstNonP.outerHtml))) {
            replaceStart = hm.index;
            replaceEnd = hm.index + hm[0].length + firstNonP.end;
            highlightsTitle = stripTags(hm[0]);
            introPs = [...afterH.slice(0, firstNonP.start).matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m => m[1].trim()).filter(Boolean);
            if (/^<ul\b/i.test(firstNonP.outerHtml)) {
              rawCards = [...firstNonP.innerHtml.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map(m => m[1]);
            } else {
              rawCards = getTopLevelElements(firstNonP.innerHtml).filter(e => /^<div\b/i.test(e.outerHtml)).map(e => e.outerHtml);
            }
          }
        } else {
          // e.g. Tilicho Lake / Circuit + Tilicho "6 Feature Highlight Cards Grid" without a Highlights heading
          const gridEl = topEls.find(el => /grid-template-columns:\s*repeat\(2/i.test(el.outerHtml));
          if (gridEl) {
            const kids = getTopLevelElements(gridEl.innerHtml).filter(e => /^<div\b/i.test(e.outerHtml));
            if (kids.length >= 4) {
              replaceStart = gridEl.start;
              replaceEnd = gridEl.end;
              rawCards = kids.map(k => k.outerHtml);
            }
          }
        }
      }
    }

    if (rawCards.length > 0 && replaceStart !== -1 && replaceEnd > replaceStart) {
      extractedCards = rawCards.map(parseHighlightCardParts);
      const ebcHighlightsHtml = buildEbcHighlightsSectionHtml(highlightsTitle, introPs, extractedCards);
      body = balanceDivs(`${body.slice(0, replaceStart)}\n${ebcHighlightsHtml}\n${body.slice(replaceEnd)}`.trim());
    }
  } else {
    extractedCards = findAllElementsByClass(body, 'ebc-highlight-card').map(c => parseHighlightCardParts(c.outerHtml));
  }

  // Fallback: if any trek still lacks .ebc-highlights-section, synthesize cleanly from glance/facts
  if (!body.includes('ebc-highlights-section')) {
    const fallbackCards = (tripFacts || []).slice(0, 6).map(f => ({
      iconSvg: normalizeHighlightIconSvg(f.iconSvg),
      cardTitleHtml: f.label,
      bodyHtml: `${f.label}: ${f.valueHtml}`
    }));
    if (fallbackCards.length) {
      body = `${body}\n\n            ${buildEbcHighlightsSectionHtml(`${title} Highlights`, [], fallbackCards)}`;
    }
  }

  // Move or build .ebc-glance-box after .ebc-highlights-section
  const existingGlance = findElementByClass(body, 'ebc-glance-box');
  let glanceHtml = existingGlance ? existingGlance.outerHtml : '';
  if (existingGlance) {
    body = balanceDivs(`${body.slice(0, existingGlance.start)}${body.slice(existingGlance.end)}`.trim());
  } else {
    const items = [...tableGlanceItems];
    if (items.length < 4) {
      for (const c of extractedCards.slice(0, 6)) {
        const cleanTitle = stripTags(c.cardTitleHtml).trim();
        const firstSentence = stripTags(c.bodyHtml).split(/(?<=[.!?])\s+/)[0] || cleanTitle;
        if (cleanTitle) {
          items.push(`<strong>${cleanTitle}:</strong> ${firstSentence}`);
        }
      }
    }
    if (items.length < 4) {
      for (const f of (tripFacts || []).slice(0, 6)) {
        items.push(`<strong>${f.label}:</strong> ${stripTags(f.valueHtml)}`);
      }
    }
    glanceHtml = buildEbcGlanceBoxHtml(items);
  }

  // Standardize narrative <h3> tags outside .ebc-highlights-section / .ebc-glance-box / .trek-expert-cta-card
  const hiSec = findElementByClass(body, 'ebc-highlights-section');
  const beforeHi = hiSec ? body.slice(0, hiSec.start) : body;
  const hiAndAfter = hiSec ? body.slice(hiSec.start) : '';
  const styledBeforeHi = beforeHi.replace(/<h3\b([^>]*)>/gi, (full, attrs) => {
    if (/\bclass=/i.test(attrs)) {
      return /\btrek-overview-subtitle\b/i.test(attrs)
        ? full
        : `<h3${attrs.replace(/\bclass=(["'])([^"']*)\1/i, 'class="$2 trek-overview-subtitle"')}>`;
    }
    return `<h3 class="trek-overview-subtitle"${attrs}>`;
  });

  // Order: Narrative -> Highlights -> Glance Box -> Why Book
  let orderedBody = `${styledBeforeHi}${hiAndAfter}`.trim();
  const finalHi = findElementByClass(orderedBody, 'ebc-highlights-section');
  if (finalHi && glanceHtml) {
    const beforeEnd = orderedBody.slice(0, finalHi.end).trimEnd();
    const afterEnd = orderedBody.slice(finalHi.end).trim();
    orderedBody = [beforeEnd, glanceHtml, afterEnd].filter(Boolean).join('\n\n            ');
  } else if (glanceHtml) {
    orderedBody = [orderedBody.trimEnd(), glanceHtml].filter(Boolean).join('\n\n            ');
  }

  return balanceDivs([orderedBody.trimEnd(), whyPart.trim()].filter(Boolean).join('\n\n            ')).replace(/[ \t]+$/gm, '');
}

function normalizeWhyBookHtml(overviewHtml, title, regionPill) {
  let out = balanceDivs(overviewHtml);
  const exactCardRe = /class=["'](?:[^"']*\s)?why-book-card(?:\s[^"']*)?["']/gi;
  const existingContainer = findElementByClass(out, 'why-book-container');
  const existingCardsCount = (out.match(exactCardRe) || []).length;
  if (existingContainer && existingCardsCount === 10) {
    return out;
  }

  const standardBlock = buildStandardWhyBookHtml(title, regionPill);

  if (existingContainer) {
    return `${out.slice(0, existingContainer.start)}${standardBlock}${out.slice(existingContainer.end)}`;
  }

  const khopraWrap = findElementByClass(out, 'why-book-with-us-grid');
  if (khopraWrap) {
    return `${out.slice(0, khopraWrap.start)}${standardBlock}${out.slice(khopraWrap.end)}`;
  }

  const legacyHeadingRe = /<h([23])\b[^>]*>(?:(?!<\/h\1\b|<h[23]\b)[\s\S])*?Why\s+Book(?:(?!<\/h\1\b)[\s\S])*?<\/h\1>/i;
  const legacyM = out.match(legacyHeadingRe);
  if (legacyM) {
    let pos = 0;
    const elements = [];
    while (pos < out.length) {
      const lt = out.indexOf('<', pos);
      if (lt === -1) break;
      if (out.startsWith('<!--', lt)) {
        const ce = out.indexOf('-->', lt + 4);
        pos = ce === -1 ? out.length : ce + 3;
        continue;
      }
      if (out.startsWith('</', lt)) {
        const gt = out.indexOf('>', lt + 2);
        pos = gt === -1 ? out.length : gt + 1;
        continue;
      }
      const el = findBalancedElement(out, lt);
      if (!el) {
        pos = lt + 1;
        continue;
      }
      elements.push(el);
      pos = el.end;
    }

    const holderIdx = elements.findIndex(el => legacyM.index >= el.start && legacyM.index < el.end);
    if (holderIdx !== -1) {
      const holder = elements[holderIdx];
      if (/^<h[23]/i.test(holder.outerHtml)) {
        let endIdx = holder.end;
        let scan = holderIdx + 1;
        if (elements[scan] && /^<p\b/i.test(elements[scan].outerHtml)) {
          endIdx = elements[scan].end;
          scan++;
        }
        if (elements[scan] && /^<div\b/i.test(elements[scan].outerHtml)) {
          endIdx = elements[scan].end;
        }
        return `${out.slice(0, holder.start)}${standardBlock}${out.slice(endIdx)}`;
      }
      if (!/<table\b|highlights/i.test(out.slice(holder.start, legacyM.index))) {
        return `${out.slice(0, holder.start)}${standardBlock}${out.slice(holder.end)}`;
      }
    }
  }

  return `${out}\n\n            ${standardBlock}`;
}

/**
 * Extracts Sidebar card fields and renders standardized EBC #sidebar-booking-card inner HTML.
 */
function extractSidebar(mainHtml, title, durationDays) {
  const sbEl = findElementByClass(mainHtml, 'sidebar-booking-card');
  const sbHtml = sbEl ? sbEl.innerHtml : '';

  const ribbonM = sbHtml.match(/<div[^>]*style=["'][^"']*position:\s*absolute;\s*top:\s*18px;\s*right:\s*0[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
  const ribbonText = ribbonM ? stripTags(ribbonM[1]) : 'BEST SELLER';
  const ribbonBgM = ribbonM ? ribbonM[0].match(/background:\s*(#[0-9a-fA-F]{3,8})/i) : null;
  const ribbonBg = ribbonBgM ? ribbonBgM[1] : '#B45309';

  const priceM = sbHtml.match(/(\$[\d,]+)/);
  const price = priceM ? priceM[1] : '$1,299';

  const durM = sbHtml.match(/<a\b[^>]*>([\s\S]*?days?\s*trip[\s\S]*?)<\/a>/i)
    || sbHtml.match(/(\d+\s*days?\s*trip)/i);
  const durationLabel = durM ? stripTags(durM[1]) : `${durationDays} days trip`;

  const tiers = [];
  const gdEl = findElementByClass(sbHtml, 'group-discount-content');
  const tierScope = gdEl ? gdEl.innerHtml : sbHtml;
  for (const tm of tierScope.matchAll(/<div[^>]*>\s*<span[^>]*>([\s\S]*?)<\/span>\s*<strong[^>]*>([\s\S]*?)<\/strong>\s*<\/div>/gi)) {
    tiers.push({
      label: stripTags(tm[1]),
      priceText: stripTags(tm[2]),
      isBest: /best|lowest|#047857|#008060/i.test(tm[0])
    });
  }

  const ctaBtnM = sbHtml.match(/<button\b[^>]*class=["'][^"']*open-inquiry-btn[^"']*["'][^>]*>/i);
  let ctaTitle = ctaBtnM ? (getAttr(ctaBtnM[0], 'data-trek-title') || title) : title;
  if (/Aug\s+5\s*-\s*Aug\s+18/i.test(ctaTitle) || (ctaTitle.includes('Everest Base Camp') && !title.includes('Everest Base Camp'))) {
    ctaTitle = title;
  }

  return {
    ribbonText: ribbonText || 'BEST SELLER',
    ribbonBg,
    price,
    durationLabel,
    tiers,
    ctaTitle
  };
}

function renderSidebarInnerHtml(sidebar) {
  const tiersRows = sidebar.tiers.length
    ? sidebar.tiers.map((t, i) => {
        const border = i < sidebar.tiers.length - 1 ? ' border-bottom: 1px solid #E2E8F0;' : '';
        const color = t.isBest || i === sidebar.tiers.length - 1 ? '#047857' : '#0F172A';
        return `                <div style="display: flex; justify-content: space-between; padding: 4px 0;${border}">
                  <span style="color: #64748B;">${t.label}</span>
                  <strong style="color: ${color};">${t.priceText}</strong>
                </div>`;
      }).join('\n')
    : `                <div style="display: flex; justify-content: space-between; padding: 4px 0;">
                  <span style="color: #64748B;">Standard / Group Rate</span>
                  <strong style="color: #047857;">${sidebar.price} / person</strong>
                </div>`;

  return `
              <!-- Top Right Ribbon Badge -->
              <div style="position: absolute; top: 18px; right: 0; background: ${sidebar.ribbonBg}; color: #FFFFFF; font-size: 0.72rem; font-weight: 800; padding: 5px 14px; border-radius: 4px 0 0 4px; text-transform: uppercase; letter-spacing: 0.05em; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.25);">
                ${sidebar.ribbonText}
              </div>

              <!-- Pricing Header -->
              <span style="font-size: 0.75rem; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 4px;">FROM</span>
              <div style="display: flex; align-items: baseline; gap: 6px; margin-bottom: 16px; flex-wrap: wrap;">
                <span style="font-size: 2.5rem; font-weight: 800; color: #0F172A; line-height: 1;">${sidebar.price}</span>
                <span style="font-size: 0.92rem; color: #64748B; font-weight: 500;">/ person</span>
                <a href="#section-itinerary" style="font-size: 0.92rem; color: #475569; font-weight: 600; text-decoration: underline; margin-left: 4px;">${sidebar.durationLabel}</a>
              </div>

              <!-- Group Discount Accordion Toggle -->
              <div class="group-discount-toggle" onclick="const table = this.nextElementSibling; const arrow = this.querySelector('.gd-arrow'); if (table.style.display === 'none') { table.style.display = 'block'; arrow.style.transform = 'rotate(180deg)'; } else { table.style.display = 'none'; arrow.style.transform = 'rotate(0deg)'; }" style="border-top: 1px dashed #CBD5E1; border-bottom: 1px dashed #CBD5E1; padding: 10px 0; margin-bottom: 18px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; user-select: none;">
                <span style="font-size: 0.78rem; font-weight: 800; color: #0F172A; text-transform: uppercase; letter-spacing: 0.04em;">WE OFFER GROUP DISCOUNT</span>
                <span class="gd-arrow" style="font-size: 0.85rem; color: #0F172A; transition: transform 0.2s ease;">▼</span>
              </div>

              <!-- Group Discount Table (Hidden by default, expandable) -->
              <div class="group-discount-content" style="display: none; margin-bottom: 18px; background: #F8FAFC; border-radius: 10px; padding: 12px; font-size: 0.85rem; border: 1px solid #E2E8F0;">
${tiersRows}
              </div>

              <!-- Action Buttons -->
              <button class="btn open-inquiry-btn" data-trek-title="${escapeHtmlAttr(sidebar.ctaTitle)}" style="width: 100%; padding: 14px; background: #008060; color: #FFFFFF; border: none; border-radius: 50px; font-size: 1.05rem; font-weight: 800; cursor: pointer; margin-bottom: 12px; box-shadow: 0 4px 14px rgba(0, 128, 96, 0.25); transition: background 0.2s;">
                Book Now
              </button>
              <button class="btn open-inquiry-btn" data-trek-title="${escapeHtmlAttr(sidebar.ctaTitle)}" style="width: 100%; padding: 12px; background: #FFFFFF; color: #0F172A; border: 1px solid #CBD5E1; border-radius: 50px; font-size: 0.98rem; font-weight: 700; cursor: pointer; margin-bottom: 22px;">
                Make an Enquiry
              </button>

              <!-- 5 Bullet Features with Emerald Sparkles -->
              <ul style="list-style: none; padding: 0; margin: 0 0 20px 0; display: flex; flex-direction: column; gap: 11px;">
                <li style="display: flex; align-items: center; gap: 10px; font-size: 0.9rem; font-weight: 600; color: #334155;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="#008060" style="flex-shrink: 0;"><path d="M12 2l2.4 7.2L21.6 12l-7.2 2.4L12 21.6l-2.4-7.2L2.4 12l7.2-2.4z"/></svg>
                  <span>${sidebar.featureLeadText || 'Trek Leading by well trained Team'}</span>
                </li>
                <li style="display: flex; align-items: center; gap: 10px; font-size: 0.9rem; font-weight: 600; color: #334155;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="#008060" style="flex-shrink: 0;"><path d="M12 2l2.4 7.2L21.6 12l-7.2 2.4L12 21.6l-2.4-7.2L2.4 12l7.2-2.4z"/></svg>
                  <span>Hassle-Free &amp; Instant Booking</span>
                </li>
                <li style="display: flex; align-items: center; gap: 10px; font-size: 0.9rem; font-weight: 600; color: #334155;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="#008060" style="flex-shrink: 0;"><path d="M12 2l2.4 7.2L21.6 12l-7.2 2.4L12 21.6l-2.4-7.2L2.4 12l7.2-2.4z"/></svg>
                  <span>100% Customers Satisfaction</span>
                </li>
                <li style="display: flex; align-items: center; gap: 10px; font-size: 0.9rem; font-weight: 600; color: #334155;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="#008060" style="flex-shrink: 0;"><path d="M12 2l2.4 7.2L21.6 12l-7.2 2.4L12 21.6l-2.4-7.2L2.4 12l7.2-2.4z"/></svg>
                  <span>Reasonable Price &amp; Best Service</span>
                </li>
                <li style="display: flex; align-items: center; gap: 10px; font-size: 0.9rem; font-weight: 600; color: #334155;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="#008060" style="flex-shrink: 0;"><path d="M12 2l2.4 7.2L21.6 12l-7.2 2.4L12 21.6l-2.4-7.2L2.4 12l7.2-2.4z"/></svg>
                  <span>No Hidden Cost &amp; Secure Payment</span>
                </li>
              </ul>

              <!-- Bottom Instant Help Footer Section -->
              <div style="border-top: 1px dashed #CBD5E1; padding-top: 18px; display: flex; align-items: center; justify-content: space-between;">
                <div>
                  <span style="font-size: 0.72rem; font-weight: 800; color: #64748B; text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 2px;">INSTANT HELP</span>
                  <strong style="font-size: 1.05rem; font-weight: 800; color: #0F172A;">Call or WhatsApp</strong>
                </div>

                <div style="display: flex; align-items: center; gap: 10px;">
                  <a href="tel:+9779849009919" aria-label="Call Us" style="width: 44px; height: 44px; border-radius: 50%; border: 1px solid #CBD5E1; background: #FFFFFF; display: flex; align-items: center; justify-content: center; color: #0F172A; text-decoration: none; transition: all 0.2s;">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                    </svg>
                  </a>
                  <a href="https://wa.me/9779849009919" target="_blank" rel="noopener" aria-label="WhatsApp Us" style="width: 44px; height: 44px; border-radius: 50%; background: #25D366; display: flex; align-items: center; justify-content: center; color: #FFFFFF; text-decoration: none; box-shadow: 0 4px 10px rgba(37, 211, 102, 0.3); transition: all 0.2s;">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984 0 1.76.459 3.474 1.333 4.988l-1.417 5.176 5.297-1.389c1.458.796 3.103 1.215 4.773 1.216h.004c5.505 0 9.988-4.478 9.989-9.985 0-2.669-1.039-5.176-2.926-7.063a9.923 9.923 0 0 0-7.063-2.927zm0 1.666c4.587 0 8.324 3.737 8.324 8.324 0 2.224-.866 4.314-2.441 5.889a8.272 8.272 0 0 1-5.888 2.438h-.003c-1.493 0-2.955-.399-4.232-1.156l-.304-.18-3.14.823.837-3.058-.198-.315a8.283 8.283 0 0 1-1.272-4.444c.001-4.587 3.739-8.324 8.326-8.324zm-3.626 4.321c-.227 0-.594.085-.905.424-.311.339-1.187 1.159-1.187 2.825 0 1.666 1.216 3.277 1.385 3.503.17.226 2.392 3.652 5.795 5.122.81.35 1.442.559 1.936.716.814.258 1.554.222 2.139.135.652-.097 2.007-.82 2.29-1.611.283-.791.283-1.469.198-1.611-.085-.141-.311-.226-.65-.396s-2.007-.99-2.318-1.103c-.311-.113-.538-.17-.764.17s-.877 1.103-1.075 1.329c-.198.226-.396.254-.735.085-.339-.17-1.433-.528-2.73-1.685-1.01-.901-1.691-2.013-1.89-2.352-.198-.339-.021-.522.148-.691.153-.153.339-.396.509-.594.17-.198.226-.339.339-.565.113-.226.057-.424-.028-.594-.085-.17-.764-1.838-1.047-2.516-.275-.661-.555-.572-.764-.582-.198-.01-.424-.012-.651-.012z"/>
                    </svg>
                  </a>
                </div>
              </div>`;
}

/**
 * Generates regional You Might Also Like HTML when a trek is missing .you-might-like-section.
 */
function buildFallbackYmlHtml(currentSlug, regionLabel, allMeta) {
  const regionTag = regionLabel.split('•')[0].trim() || 'Nepal Himalayas';
  const regionLower = regionTag.toLowerCase();

  let candidates = allMeta.filter(m => m.slug !== currentSlug && m.region.toLowerCase().includes(regionLower.split(' ')[0]));
  if (candidates.length < 3) {
    const others = allMeta.filter(m => m.slug !== currentSlug && !candidates.some(c => c.slug === m.slug));
    candidates = [...candidates, ...others];
  }
  const picks = candidates.slice(0, 3);

  const cards = picks.map(p => {
    const numericPrice = p.price.replace(/^\$/, '');
    return `
        <a href="../../treks/${p.slug}/" class="yml-card">
          <div class="yml-card-image">
            <img src="${escapeHtmlAttr(p.coverImg)}" alt="${escapeHtmlAttr(p.title)}" loading="lazy">
            <div class="yml-card-overlay"></div>
            <span class="yml-card-badge">${escapeHtmlAttr(p.regionShort)}</span>
          </div>
          <div class="yml-card-body">
            <h3 class="yml-card-title">${p.title}</h3>
            <div class="yml-card-rating">
              <span class="yml-stars"><svg width="15" height="15" viewBox="0 0 24 24" fill="#10b981" stroke="none" style="display:inline-block; vertical-align:middle;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg><svg width="15" height="15" viewBox="0 0 24 24" fill="#10b981" stroke="none" style="display:inline-block; vertical-align:middle;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg><svg width="15" height="15" viewBox="0 0 24 24" fill="#10b981" stroke="none" style="display:inline-block; vertical-align:middle;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg><svg width="15" height="15" viewBox="0 0 24 24" fill="#10b981" stroke="none" style="display:inline-block; vertical-align:middle;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg><svg width="15" height="15" viewBox="0 0 24 24" fill="#10b981" stroke="none" style="display:inline-block; vertical-align:middle;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span>
              <span class="yml-rating-text">5.0 · Verified</span>
            </div>
            <div class="yml-card-footer">
              <div class="yml-card-price">
                <span class="yml-price-label">Starting from</span>
                <span class="yml-price-value">USD <strong>${numericPrice}</strong></span>
              </div>
              <span class="yml-view-trip-btn">View Trip →</span>
            </div>
          </div>
        </a>`;
  }).join('\n');

  return `
    <div class="container">
      <div class="yml-header">
        <span class="yml-pill-tag">MORE ADVENTURES</span>
        <div class="yml-title-row">
          <span class="yml-accent-bar"></span>
          <h2 class="yml-title">You might also like</h2>
        </div>
        <p class="yml-subtitle">Handpicked trips in the same region and style — a natural next step from this one.</p>
      </div>
      <div class="yml-cards-grid">
${cards}
      </div>
    </div>`;
}

/**
 * Extracts route info blocks that appear after the #altitude-chart-wrapper card
 * inside #section-altitude-profile without slicing across div boundaries.
 */
function extractAltitudeRouteInfoHtml(altSecEl) {
  if (!altSecEl) return '';
  const inner = altSecEl.innerHtml;
  const chartIdx = inner.search(/id=["']altitude-chart-wrapper["']/i);
  if (chartIdx === -1) {
    const h3Idx = inner.search(/<h3\b/i);
    return h3Idx !== -1 ? balanceDivs(inner.slice(h3Idx).trim()) : '';
  }

  // Walk top-level elements in `inner` to find the element containing chartIdx
  let pos = 0;
  let afterChartStart = -1;
  while (pos < inner.length) {
    const lt = inner.indexOf('<', pos);
    if (lt === -1) break;
    if (inner.startsWith('<!--', lt)) {
      const ce = inner.indexOf('-->', lt + 4);
      pos = ce === -1 ? inner.length : ce + 3;
      continue;
    }
    const el = findBalancedElement(inner, lt);
    if (!el) break;
    if (chartIdx >= el.start && chartIdx < el.end) {
      afterChartStart = el.end;
      break;
    }
    pos = el.end;
  }

  if (afterChartStart === -1) return '';
  let tail = inner.slice(afterChartStart).trim();
  // Remove any accidental duplicate chart wrapper if present
  tail = tail.replace(/<div\b[^>]*id=["']altitude-chart-wrapper["'][^>]*>[\s\S]*?<\/div>/gi, '');
  return balanceDivs(stripRedundantStyles(tail).trim());
}

/**
 * Extracts structured JSON data for a single trek HTML file.
 */
function extractTrekData(slug, html) {
  const seo = extractSeo(html, slug);
  const mainStart = html.search(/<main\b/i);
  const mainEnd = html.search(/<\/main>/i);
  const mainHtml = mainStart !== -1 && mainEnd !== -1 ? html.slice(mainStart, mainEnd + 7) : html;

  const hero = extractHero(mainHtml, seo);
  const localPool = getLocalTrekImagePool(slug);
  hero.gallery = hero.gallery.map((item, idx) => {
    const fixedSrc = fixKnownMissingImages(item.src);
    return {
      ...item,
      src: /unsplash\.com/i.test(fixedSrc) && localPool.length ? localPool[idx % localPool.length] : fixedSrc
    };
  });
  const canonicalCoverUrl = hero.gallery[0]
    ? `https://namastehikingtrek.com/${hero.gallery[0].src.replace(/^\.\.\/\.\.\//, '')}`
    : '';
  if (canonicalCoverUrl) {
    if (!seo.ogImage || /unsplash\.com/i.test(seo.ogImage)) seo.ogImage = canonicalCoverUrl;
    if (!seo.twitterImage || /unsplash\.com/i.test(seo.twitterImage)) seo.twitterImage = canonicalCoverUrl;
  }
  if (slug === 'annapurna-base-camp-trek' && !hero.introMoreHtml) {
    hero.introMoreHtml = 'Leading deep into a natural mountain amphitheater beneath Machhapuchhre, Hiunchuli, Annapurna South and Annapurna I (8,091 m), the route winds through traditional villages, stone staircases at Ulleri and Chhomrong, rhododendron forests, and the Modi Khola valley.';
    hero.introMoreBlock = true;
  }
  const tripFacts = normalizeTripFacts(extractTripFacts(mainHtml), {
    slug,
    title: hero.title,
    regionPill: hero.regionPill
  });

  // Determine numeric duration
  const durFact = tripFacts.find(f => /duration/i.test(f.label));
  const durNumM = (durFact ? stripTags(durFact.valueHtml) : '').match(/(\d+)/) || hero.title.match(/(\d+)\s*days?/i);
  let durationDays = durNumM ? parseInt(durNumM[1], 10) : 14;

  // Keys
  const wrapperKeyM = mainHtml.match(/data-trek-details-wrapper[^>]*data-trek-key=["']([^"']+)["']/i);
  const altWrapEl = findElementById(mainHtml, 'altitude-chart-wrapper');
  const wthWrapEl = findElementById(mainHtml, 'weather-chart-wrapper');
  const trekKey = wrapperKeyM ? wrapperKeyM[1] : (altWrapEl ? getAttr(altWrapEl.outerHtml, 'data-trek-key') : slug);
  const altitudeKey = altWrapEl ? (getAttr(altWrapEl.outerHtml, 'data-trek-key') || trekKey) : trekKey;
  const weatherKey = wthWrapEl ? (getAttr(wthWrapEl.outerHtml, 'data-trek-key') || trekKey) : trekKey;

  const overviewEl = findElementById(mainHtml, 'section-overview');
  let overviewHtml = overviewEl ? stripRedundantStyles(overviewEl.innerHtml).trim() : '';
  overviewHtml = balanceDivs(fixKnownMissingImages(normalizeOverviewHtml(overviewHtml, hero.title, hero.regionPill, tripFacts)));

  const itineraryEl = findElementById(mainHtml, 'section-itinerary');
  let itineraryHtml = balanceDivs(
    replaceUnsplashInHtml(fixKnownMissingImages(itineraryEl ? normalizeItineraryHtml(itineraryEl.innerHtml, hero.title) : ''), slug)
  );

  const embeddedCta = findElementByClass(itineraryHtml, 'custom-trip-cta-card');
  if (embeddedCta) {
    itineraryHtml = balanceDivs(`${itineraryHtml.slice(0, embeddedCta.start)}${itineraryHtml.slice(embeddedCta.end)}`.trim());
  }
  const customTripCtaHtml = `<div class="custom-trip-cta-card">
            <div class="custom-trip-cta-left">
              <h3 class="custom-trip-cta-title">Not satisfied with this Itinerary?</h3>
              <p class="custom-trip-cta-subtitle">Are you interested on planning custom trip? It only takes 2 minutes.</p>
            </div>
            <div class="custom-trip-cta-right">
              <div class="cta-dotted-arc"></div>
              <a href="#" class="btn-plan-trip-cyan open-inquiry-modal-btn" data-inquiry-type="Tailor-Made Custom Trip">Plan Your Trip</a>
            </div>
          </div>`;

  const includesEl = findElementById(mainHtml, 'section-includes');
  const includesHtml = balanceDivs(includesEl ? normalizeIncludesHtml(includesEl.innerHtml, hero.title) : '');

  const sidebar = extractSidebar(mainHtml, hero.title, durationDays);

  // Sync durationDays when SEO title, sidebar, and itinerary day cards agree on another day count (e.g. Cho La 19 days)
  const itinCardsCount = (itineraryHtml.match(/class=["'][^"']*\bitinerary-card\b/g) || []).length;
  const sidebarDurM = sidebar.durationLabel.match(/(\d+)/);
  const seoDurM = seo.title.match(/\((\d+)\s*Days?\)/i);
  if (itinCardsCount > 0 && sidebarDurM && seoDurM && parseInt(sidebarDurM[1], 10) === itinCardsCount && parseInt(seoDurM[1], 10) === itinCardsCount && durationDays !== itinCardsCount) {
    durationDays = itinCardsCount;
    if (durFact) durFact.valueHtml = `${itinCardsCount} days`;
  }

  const datesEl = findElementById(mainHtml, 'section-dates');
  const datesHtml = balanceDivs(normalizeDatesHtml(datesEl, hero.title, sidebar.price, durationDays));

  const packingEl = findElementById(mainHtml, 'section-packing');
  const packingHtml = balanceDivs(normalizePackingHtml(packingEl, hero.title, slug));
  const gearCount = (packingHtml.match(/class=["'][^"']*gear-item-checkbox/gi) || []).length;

  const detailsEl = findElementById(mainHtml, 'section-details');
  const detailsHtml = balanceDivs(normalizeDetailsHtml(detailsEl, hero.title));

  const altSecEl = findElementById(mainHtml, 'section-altitude-profile');
  const altTitleM = altSecEl ? altSecEl.innerHtml.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i) : null;
  const altitudeTitle = altTitleM ? stripTags(altTitleM[1]) : `Altitude Profile of ${hero.title}`;
  const altitudeRouteInfoHtml = extractAltitudeRouteInfoHtml(altSecEl);

  const wthSecEl = findElementById(mainHtml, 'section-weather');
  const wthTitleM = wthSecEl ? wthSecEl.innerHtml.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i) : null;
  const weatherTitle = wthTitleM ? stripTags(wthTitleM[1]) : `Weather on the ${hero.title}`;

  const mapSecEl = findElementById(mainHtml, 'section-map');
  const mapTitleM = mapSecEl ? mapSecEl.innerHtml.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i) : null;
  const mapTitle = mapTitleM ? stripTags(mapTitleM[1]) : `${hero.title} Map`;
  const mapImgM = mapSecEl ? mapSecEl.innerHtml.match(/<img\b[^>]*>/i) : null;
  let mapImageSrc = mapImgM ? getAttr(mapImgM[0], 'src') : '../../images/ebc-map.png';
  if (mapImageSrc.startsWith('/images/')) mapImageSrc = `../..${mapImageSrc}`;
  mapImageSrc = fixKnownMissingImages(mapImageSrc);
  if (slug === 'annapurna-base-camp-luxury-trek' && mapImageSrc.includes('ebc-map.png')) {
    mapImageSrc = '../../images/annapurna-base-camp-trek-map.jpg';
  }
  const mapImageAlt = mapImgM ? (getAttr(mapImgM[0], 'alt') || `${hero.title} Route Map`) : `${hero.title} Route Map`;

  const reviewsEl = findElementById(mainHtml, 'section-reviews');
  let reviewsHtml = reviewsEl ? stripRedundantStyles(reviewsEl.innerHtml).trim() : '';
  if (!reviewsHtml.includes('video-review-modal')) {
    const vidModalEl = findElementById(html, 'video-review-modal');
    if (vidModalEl) {
      reviewsHtml = `${reviewsHtml}\n\n            <!-- Video Player Lightbox Modal -->\n            ${vidModalEl.outerHtml}`;
    }
  }
  reviewsHtml = balanceDivs(fixKnownMissingImages(reviewsHtml));

  const faqsEl = findElementById(mainHtml, 'section-faqs');
  const faqsHtml = balanceDivs(normalizeFaqsHtml(faqsEl, hero.title));

  const ymlEl = findElementByClass(html, 'you-might-like-section');
  const ymlHtml = ymlEl ? balanceDivs(fixKnownMissingImages(ymlEl.innerHtml.trim())) : null;

  // Detect potential copy-paste EBC leaks in non-Everest treks for audit
  const isEverestOrKhumbu = /everest|gokyo|mera|pikey|rolwaling/i.test(slug);
  const ebcSuspiciousCount = isEverestOrKhumbu
    ? 0
    : (mainHtml.match(/\bEverest Base Camp\b|\bEBC\b|\bKala Patthar\b|\bLukla\b|\bNamche\b/g) || []).length;

  return {
    slug,
    trekKey,
    altitudeKey,
    weatherKey,
    durationDays,
    seo,
    hero,
    tripFacts,
    sections: {
      overviewHtml,
      itineraryHtml,
      customTripCtaHtml,
      includesHtml,
      datesHtml,
      packingHtml,
      detailsHtml,
      altitudeTitle,
      altitudeRouteInfoHtml,
      weatherTitle,
      mapTitle,
      mapImageSrc,
      mapImageAlt,
      reviewsHtml,
      faqsHtml
    },
    sidebar,
    ymlHtml,
    audit: {
      factsCount: tripFacts.length,
      galleryCount: hero.gallery.length,
      gearCount,
      hasYml: Boolean(ymlHtml),
      ebcSuspiciousCount
    }
  };
}

function renderHeroIntroHtml(hero) {
  if (hero.introMoreHtml) {
    const tag = hero.introMoreBlock ? 'div' : 'span';
    const extraStyle = hero.introMoreBlock ? 'margin-top: 10px;' : '';
    return `${hero.introLeadHtml}
          <${tag} data-intro-more style="display: none; ${extraStyle}">
            ${hero.introMoreHtml}
          </${tag}>
          <button type="button" data-intro-toggle style="background: none; border: none; color: #047857; font-weight: 700; font-size: 1.05rem; cursor: pointer; padding: 0; margin-left: ${hero.introMoreBlock ? '0' : '6px'}; margin-top: ${hero.introMoreBlock ? '6px' : '0'}; text-decoration: none; display: inline-flex; align-items: center; gap: 4px; vertical-align: middle; transition: opacity 0.2s ease;">
            Learn more <span style="font-size: 1.1rem; margin-left: 2px;">→</span>
          </button>`;
  }
  return hero.introLeadHtml;
}

function renderHeroGalleryHtml(hero) {
  const g = hero.gallery;
  if (!g.length) return '';
  const img = (idx) => g[idx] || g[0];
  return `<div class="trek-gallery-collage">
        <!-- Main Large Photo (Left) with Travelers' Choice badge -->
        <div class="trek-gallery-main">
          <img src="${escapeHtmlAttr(img(0).src)}" alt="${escapeHtmlAttr(img(0).alt)}">
          <div class="trek-gallery-badge">
            <div class="trek-gallery-badge-icon" style="background: #00af87; display: flex; align-items: center; justify-content: center;">
              <svg class="icon-svg icon-sm icon-svg-fill" style="stroke: none; fill: white;" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
            </div>
            <div class="trek-gallery-badge-text">
              <span>${hero.badgeTitle}</span>
              <span>${hero.badgeSubtitle}</span>
            </div>
          </div>
        </div>

        <!-- Grid Items (Right 2x2 Columns) -->
        <div class="trek-gallery-sub">
          <img src="${escapeHtmlAttr(img(1).src)}" alt="${escapeHtmlAttr(img(1).alt)}">
        </div>
        <div class="trek-gallery-sub trek-gallery-sub-top-right">
          <img src="${escapeHtmlAttr(img(2).src)}" alt="${escapeHtmlAttr(img(2).alt)}">
          <button type="button" class="trek-gallery-see-all-btn">
            <span><svg class="icon-svg icon-xs icon-margin-right" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>See all photos</span>
          </button>
        </div>
        <div class="trek-gallery-sub">
          <img src="${escapeHtmlAttr(img(3).src)}" alt="${escapeHtmlAttr(img(3).alt)}">
        </div>
        <div class="trek-gallery-sub trek-gallery-sub-bottom-right">
          <img src="${escapeHtmlAttr(img(4).src)}" alt="${escapeHtmlAttr(img(4).alt)}">
        </div>
      </div>`;
}

function renderTripFactsHtml(facts) {
  return facts.map(f => `
          <div class="trip-fact-item">
            <div style="width: 42px; height: 42px; background: #e6f7f0; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              ${f.iconSvg}
            </div>
            <div style="display: flex; flex-direction: column;">
              <span style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--color-neutral-500); font-weight: 700;">${f.label}</span>
              <span style="font-size: 1.05rem; color: var(--color-neutral-800); font-weight: 600;">${f.valueHtml}</span>
            </div>
          </div>`).join('\n');
}

const TREK_REGION_HUB_MAP = {
  'everest-base-camp-trek': { slug: 'everest-region-treks/', name: 'Everest Region' },
  'everest-base-camp-luxury-trek': { slug: 'everest-region-treks/', name: 'Everest Region' },
  'everest-base-camp-via-gokyo-lakes': { slug: 'everest-region-treks/', name: 'Everest Region' },
  'everest-base-camp-with-cho-la-pass-trek': { slug: 'everest-region-treks/', name: 'Everest Region' },
  'everest-three-high-passes-trek': { slug: 'everest-region-treks/', name: 'Everest Region' },
  'everest-view-trek': { slug: 'everest-region-treks/', name: 'Everest Region' },
  'gokyo-lakes-and-cho-la-pass': { slug: 'everest-region-treks/', name: 'Everest Region' },
  'gokyo-lakes-trek': { slug: 'everest-region-treks/', name: 'Everest Region' },
  'pikey-peak-trek': { slug: 'everest-region-treks/', name: 'Everest Region' },
  'mera-peak-climbing': { slug: 'peak-climbing-nepal/', name: 'Peak Climbing in Nepal' },
  'annapurna-base-camp-luxury-trek': { slug: 'annapurna-region-treks/', name: 'Annapurna Region' },
  'annapurna-base-camp-trek': { slug: 'annapurna-region-treks/', name: 'Annapurna Region' },
  'annapurna-circuit-trek': { slug: 'annapurna-region-treks/', name: 'Annapurna Region' },
  'annapurna-circuit-trek-with-tilicho-lake': { slug: 'annapurna-region-treks/', name: 'Annapurna Region' },
  'annapurna-sanctuary-trek': { slug: 'annapurna-region-treks/', name: 'Annapurna Region' },
  'ghorepani-poon-hill-trek': { slug: 'annapurna-region-treks/', name: 'Annapurna Region' },
  'khopra-ridge-trek': { slug: 'annapurna-region-treks/', name: 'Annapurna Region' },
  'mardi-himal-trek': { slug: 'annapurna-region-treks/', name: 'Annapurna Region' },
  'mohare-danda-trek': { slug: 'annapurna-region-treks/', name: 'Annapurna Region' },
  'nar-phu-valley-trek': { slug: 'annapurna-region-treks/', name: 'Annapurna Region' },
  'panchase-trek': { slug: 'annapurna-region-treks/', name: 'Annapurna Region' },
  'poon-hill-abc-trek': { slug: 'annapurna-region-treks/', name: 'Annapurna Region' },
  'tilicho-lake-trek': { slug: 'annapurna-region-treks/', name: 'Annapurna Region' },
  'gosaikunda-lake-trek': { slug: 'langtang-region-treks/', name: 'Langtang Region' },
  'helambu-trek': { slug: 'langtang-region-treks/', name: 'Langtang Region' },
  'langtang-gosaikunda-trek': { slug: 'langtang-region-treks/', name: 'Langtang Region' },
  'langtang-valley-trek': { slug: 'langtang-region-treks/', name: 'Langtang Region' },
  'tamang-heritage-trail-trek': { slug: 'langtang-region-treks/', name: 'Langtang Region' },
  'manaslu-circuit-trek': { slug: 'manaslu-region-treks/', name: 'Manaslu Region' },
  'manaslu-tsum-valley-trek': { slug: 'manaslu-region-treks/', name: 'Manaslu Region' },
  'tsum-valley-trek': { slug: 'manaslu-region-treks/', name: 'Manaslu Region' },
  'lower-mustang-trek': { slug: 'mustang-region-treks/', name: 'Mustang Region' },
  'upper-mustang-trek': { slug: 'mustang-region-treks/', name: 'Mustang Region' },
  'kanchenjunga-base-camp-trek': { slug: 'kanchenjunga-region-treks/', name: 'Kanchenjunga Region' },
  'makalu-base-camp-trek': { slug: 'makalu-region-treks/', name: 'Makalu Region' },
  'rolwaling-valley-trek': { slug: 'rolwaling-region-treks/', name: 'Rolwaling Region' },
  'ruby-valley-trek': { slug: 'ganesh-himal-region-treks/', name: 'Ganesh Himal Region' },
  'dhaulagiri-circuit-trek': { slug: 'trekking-regions-nepal/', name: 'Nepal Trekking Regions' },
  'rara-lake-trek': { slug: 'trekking-regions-nepal/', name: 'Nepal Trekking Regions' }
};

function getRegionHubMeta(trek) {
  const canonical = String(trek?.seo?.canonical || '');
  if (canonical.includes('/tour/')) {
    return { slug: 'nepal-tour-packages/', name: 'Nepal Tours', isTour: true };
  }
  return { ...(TREK_REGION_HUB_MAP[trek.slug] || { slug: 'trekking-regions-nepal/', name: 'Nepal Trekking Regions' }), isTour: false };
}

function normalizeBreadcrumbJsonLd(jsonLdScript, regionMeta) {
  if (!jsonLdScript) return '';
  return jsonLdScript.replace(
    /("@type"\s*:\s*"BreadcrumbList"[\s\S]*?"position"\s*:\s*2\s*,\s*"name"\s*:\s*)"[^"]*"(\s*,\s*"item"\s*:\s*)"[^"]*"/,
    `$1"${regionMeta.name}"$2"https://namastehikingtrek.com/${regionMeta.slug}"`
  );
}

function renderTrekPage(trek, templateHtml, headerHtml, footerHtml) {
  const regionMeta = getRegionHubMeta(trek);
  const breadcrumbHtml = `<nav aria-label="Breadcrumb" class="breadcrumb-nav">
          <a href="../../">Home</a><span class="breadcrumb-sep">›</span>
          <a href="../../${regionMeta.slug}">${regionMeta.name}</a><span class="breadcrumb-sep">›</span>
          <span class="breadcrumb-current">${trek.hero.title}</span>
        </nav>`;
  const normalizedJsonLd = normalizeBreadcrumbJsonLd(trek.seo.jsonLdScript || '', regionMeta);

  const replacements = {
    '{{SEO_TITLE}}': escapeHtmlAttr(trek.seo.title),
    '{{SEO_DESCRIPTION}}': escapeHtmlAttr(trek.seo.description),
    '{{CANONICAL_URL}}': escapeHtmlAttr(trek.seo.canonical),
    '{{OG_TYPE}}': escapeHtmlAttr(trek.seo.ogType),
    '{{OG_URL}}': escapeHtmlAttr(trek.seo.ogUrl),
    '{{OG_TITLE}}': escapeHtmlAttr(trek.seo.ogTitle),
    '{{OG_DESCRIPTION}}': escapeHtmlAttr(trek.seo.ogDescription),
    '{{OG_IMAGE}}': escapeHtmlAttr(trek.seo.ogImage),
    '{{TWITTER_TITLE}}': escapeHtmlAttr(trek.seo.twitterTitle),
    '{{TWITTER_DESCRIPTION}}': escapeHtmlAttr(trek.seo.twitterDescription),
    '{{TWITTER_IMAGE}}': escapeHtmlAttr(trek.seo.twitterImage),
    '{{JSON_LD}}': normalizedJsonLd,
    '{{SITE_HEADER}}': `<!-- SITE_HEADER_START -->\n${headerHtml.trimEnd()}\n  <!-- SITE_HEADER_END -->`,
    '{{REGION_BREADCRUMB_HTML}}': breadcrumbHtml,
    '{{REGION_HUB_SLUG}}': regionMeta.slug,
    '{{REGION_HUB_NAME}}': regionMeta.name,
    '{{HERO_REGION_PILL}}': trek.hero.regionPill,
    '{{HERO_TITLE}}': trek.hero.title,
    '{{HERO_INTRO_HTML}}': renderHeroIntroHtml(trek.hero),
    '{{HERO_GALLERY_HTML}}': renderHeroGalleryHtml(trek.hero),
    '{{TRIP_FACTS_HTML}}': renderTripFactsHtml(trek.tripFacts),
    '{{TREK_KEY}}': escapeHtmlAttr(trek.trekKey),
    '{{OVERVIEW_SECTION_HTML}}': trek.sections.overviewHtml,
    '{{ITINERARY_SECTION_HTML}}': trek.sections.itineraryHtml,
    '{{CUSTOM_TRIP_CTA_HTML}}': trek.sections.customTripCtaHtml,
    '{{INCLUDES_SECTION_HTML}}': trek.sections.includesHtml,
    '{{DATES_SECTION_HTML}}': trek.sections.datesHtml,
    '{{PACKING_SECTION_HTML}}': trek.sections.packingHtml,
    '{{DETAILS_SECTION_HTML}}': trek.sections.detailsHtml,
    '{{ALTITUDE_KEY}}': escapeHtmlAttr(trek.altitudeKey),
    '{{ALTITUDE_TITLE}}': trek.sections.altitudeTitle,
    '{{ALTITUDE_ROUTE_INFO_HTML}}': trek.sections.altitudeRouteInfoHtml,
    '{{WEATHER_KEY}}': escapeHtmlAttr(trek.weatherKey),
    '{{WEATHER_TITLE}}': trek.sections.weatherTitle,
    '{{MAP_TITLE}}': trek.sections.mapTitle,
    '{{MAP_IMAGE_SRC}}': escapeHtmlAttr(trek.sections.mapImageSrc),
    '{{MAP_IMAGE_ALT}}': escapeHtmlAttr(trek.sections.mapImageAlt),
    '{{REVIEWS_SECTION_HTML}}': trek.sections.reviewsHtml,
    '{{FAQS_SECTION_HTML}}': trek.sections.faqsHtml,
    '{{SIDEBAR_CARD_HTML}}': renderSidebarInnerHtml(trek.sidebar),
    '{{INQUIRY_TITLE}}': trek.hero.title,
    '{{YML_SECTION_HTML}}': trek.ymlHtml || '',
    '{{SITE_FOOTER}}': `<!-- SITE_FOOTER_START -->\n${footerHtml.trimEnd()}\n  <!-- SITE_FOOTER_END -->`,
    '{{MOBILE_CTA_ARIA}}': escapeHtmlAttr(`Book ${trek.hero.title}`),
    '{{MOBILE_CTA_PRICE}}': trek.sidebar.price
  };

  let out = templateHtml;
  for (const [token, val] of Object.entries(replacements)) {
    out = out.replaceAll(token, () => val);
  }
  const leftover = out.match(/\{\{[A-Z0-9_]+\}\}/g);
  if (leftover) {
    throw new Error(`Unresolved template token(s) in ${trek.slug}: ${leftover.join(', ')}`);
  }
  return out;
}

function getTrekSlugs() {
  return fs
    .readdirSync(TREKS_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name)
    .sort();
}

function writeFileSafe(filePath, content) {
  if (fs.existsSync(filePath) && fs.readFileSync(filePath, 'utf8') === content) {
    return;
  }
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      fs.writeFileSync(filePath, content, 'utf8');
      return;
    } catch (err) {
      if (attempt === 5 || !/UNKNOWN|EBUSY|EPERM/.test(err.code || '')) {
        throw err;
      }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 120 * attempt);
    }
  }
}

function runExtract() {
  fs.mkdirSync(DATA_TREKS_DIR, { recursive: true });
  const slugs = getTrekSlugs();
  const extracted = [];
  const skippedRedirects = [];

  for (const slug of slugs) {
    const filePath = path.join(TREKS_DIR, slug, 'index.html');
    if (!fs.existsSync(filePath)) continue;
    const raw = fs.readFileSync(filePath, 'utf8').replace(/\r+\n/g, '\n');
    if (/http-equiv=["']refresh["']/i.test(raw)) {
      skippedRedirects.push(slug);
      continue;
    }
    const trekData = extractTrekData(slug, raw);
    extracted.push(trekData);
  }

  // Build metadata lookup for regional YML fallbacks
  const allMeta = extracted.map(t => ({
    slug: t.slug,
    title: t.hero.title,
    region: t.hero.regionPill,
    regionShort: (t.hero.regionPill.split('•')[0] || 'Himalayan Region').trim(),
    coverImg: t.hero.gallery[0] ? t.hero.gallery[0].src : '../../images/hero-himalayas.jpg',
    price: t.sidebar.price
  }));

  const coverBySlug = new Map(allMeta.map(m => [m.slug, m.coverImg]));
  for (const trek of extracted) {
    if (!trek.ymlHtml) {
      trek.ymlHtml = buildFallbackYmlHtml(trek.slug, trek.hero.regionPill, allMeta);
    } else if (/unsplash\.com/i.test(trek.ymlHtml)) {
      trek.ymlHtml = trek.ymlHtml.replace(
        /(<a\b[^>]*href=["'][^"']*\/treks\/([a-z0-9-]+)\/["'][^>]*>[\s\S]*?<img\b[^>]*\bsrc=["'])https?:\/\/images\.unsplash\.com\/[^"']+(["'][^>]*>)/gi,
        (full, prefix, targetSlug, suffix) => {
          const cover = coverBySlug.get(targetSlug) || allMeta[0]?.coverImg || '../../images/hero-himalayas.jpg';
          return `${prefix}${escapeHtmlAttr(cover)}${suffix}`;
        }
      );
      trek.ymlHtml = replaceUnsplashInHtml(trek.ymlHtml, trek.slug);
    }
    writeFileSafe(
      path.join(DATA_TREKS_DIR, `${trek.slug}.json`),
      JSON.stringify(trek, null, 2)
    );
  }

  writeFileSafe(
    path.join(DATA_TREKS_DIR, '_index.json'),
    JSON.stringify({ count: extracted.length, skippedRedirects, treks: allMeta }, null, 2)
  );

  const auditSummary = extracted.map(t => ({ slug: t.slug, ...t.audit }));
  writeFileSafe(
    path.join(DATA_TREKS_DIR, '_audit.json'),
    JSON.stringify(auditSummary, null, 2)
  );

  console.log(`Extracted ${extracted.length} treks to data/treks/ (${skippedRedirects.length} redirect stub(s) skipped: ${skippedRedirects.join(', ')}).`);
}

function validateRenderedStructure(slug, html) {
  const issues = [];
  if (/images\.unsplash\.com/i.test(html)) {
    issues.push(`treks/${slug}/index.html: contains disallowed external Unsplash image URL`);
  }
  if (/&amp;amp;/i.test(html)) {
    issues.push(`treks/${slug}/index.html: contains double-escaped &amp;amp; HTML entity`);
  }
  for (const imgM of html.matchAll(/<img\b[^>]*\bsrc=["'](\.\.\/\.\.\/images\/[^"']+)["']/gi)) {
    const rel = imgM[1].replace(/^\.\.\/\.\.\//, '').split('?')[0];
    if (!fs.existsSync(path.join(ROOT_DIR, rel))) {
      issues.push(`treks/${slug}/index.html: missing image file on disk (${rel})`);
      break;
    }
  }
  const factEls = findAllElementsByClass(html, 'trip-fact-item');
  const canonicalLabels = CANONICAL_TRIP_FACT_DEFS.map(d => d.label);
  if (factEls.length !== 14) {
    issues.push(`treks/${slug}/index.html: expected 14 .trip-fact-item slots, found ${factEls.length}`);
  } else {
    for (let i = 0; i < 14; i++) {
      const m = factEls[i].innerHtml.match(/<span\b[^>]*>([\s\S]*?)<\/span>/i);
      const lbl = m ? stripTags(m[1]).trim() : '';
      if (lbl !== canonicalLabels[i]) {
        issues.push(`treks/${slug}/index.html: tripFact #${i + 1} expected "${canonicalLabels[i]}", found "${lbl}"`);
        break;
      }
    }
  }

  const altCount = (html.match(/id=["']altitude-chart-wrapper["']/gi) || []).length;
  const wthCount = (html.match(/id=["']weather-chart-wrapper["']/gi) || []).length;
  if (altCount !== 1 || wthCount !== 1) {
    issues.push(`treks/${slug}/index.html: expected 1 altitude/weather chart wrapper, found alt=${altCount}, wth=${wthCount}`);
  }
  const whyBookContainers = (html.match(/class=["'](?:[^"']*\s)?why-book-container(?:\s[^"']*)?["']/gi) || []).length;
  const whyBookCards = (html.match(/class=["'](?:[^"']*\s)?why-book-card(?:\s[^"']*)?["']/gi) || []).length;
  if (whyBookContainers !== 1 || whyBookCards !== 10) {
    issues.push(`treks/${slug}/index.html: expected 1 .why-book-container with 10 .why-book-card items, found containers=${whyBookContainers}, cards=${whyBookCards}`);
  }
  const faqCats = (html.match(/class=["'](?:[^"']*\s)?faq-category-btn(?:\s[^"']*)?["']/gi) || []).length;
  const faqPanels = (html.match(/class=["'](?:[^"']*\s)?faq-category-(?:content|panel)(?:\s[^"']*)?["']/gi) || []).length;
  if (!html.includes('faq-main-panel') || !html.includes('faq-expand-all-btn') || faqCats < 3 || faqCats !== faqPanels) {
    issues.push(`treks/${slug}/index.html: FAQ panel mismatch (mainPanel=${html.includes('faq-main-panel')}, expandBtn=${html.includes('faq-expand-all-btn')}, cats=${faqCats}, panels=${faqPanels})`);
  }
  const ctaCount = (html.match(/class=["'](?:[^"']*\s)?custom-trip-cta-card(?:\s[^"']*)?["']/gi) || []).length;
  if (ctaCount !== 1) {
    issues.push(`treks/${slug}/index.html: expected 1 .custom-trip-cta-card, found ${ctaCount}`);
  }
  if (!html.includes('data-intro-toggle')) {
    issues.push(`treks/${slug}/index.html: missing hero data-intro-toggle ("Learn more")`);
  }
  if (!/id=["']toggle-all-itinerary["']/i.test(html)) {
    issues.push(`treks/${slug}/index.html: missing #toggle-all-itinerary button`);
  }
  if (!html.includes('id="guideSearchInput"') || !html.includes('id="guidesToggleAllBtn"')) {
    issues.push(`treks/${slug}/index.html: missing #guideSearchInput or #guidesToggleAllBtn`);
  }

  for (const secMatch of html.matchAll(/<section\b[^>]*\bid=["'](section-[^"']+)["'][^>]*>([\s\S]*?)<\/section>/gi)) {
    const secId = secMatch[1];
    const rawSec = secMatch[2];
    const cleaned = rawSec
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, '');

    let divDepth = 0;
    let minDepth = 0;
    for (const m of cleaned.matchAll(/<(\/?)(div|section)\b[^>]*>/gi)) {
      const isClose = m[1] === '/';
      const tag = m[2].toLowerCase();
      if (tag === 'div') {
        divDepth += isClose ? -1 : 1;
        if (divDepth < minDepth) minDepth = divDepth;
      } else if (tag === 'section') {
        issues.push(`treks/${slug}/index.html #${secId}: nested <section> tag detected`);
      }
    }
    if (divDepth !== 0 || minDepth < 0) {
      issues.push(`treks/${slug}/index.html #${secId}: unbalanced <div> tags (divEnd=${divDepth}, divMin=${minDepth})`);
    }

    if (secId === 'section-overview') {
      if (!cleaned.includes('ebc-highlights-section') || !cleaned.includes('ebc-glance-box') || !cleaned.includes('why-book-container')) {
        issues.push(`treks/${slug}/index.html #section-overview: missing .ebc-highlights-section, .ebc-glance-box, or .why-book-container`);
      }
      if (/<table\b/i.test(cleaned)) {
        issues.push(`treks/${slug}/index.html #section-overview: unexpected raw <table> element`);
      }
    }

    if (secId === 'section-itinerary') {
      if (!cleaned.includes('itinerary-timeline') || !cleaned.includes('itinerary-card') || !cleaned.includes('itinerary-metrics-list') || !cleaned.includes('itinerary-toggle-btn-new')) {
        issues.push(`treks/${slug}/index.html #section-itinerary: missing EBC itinerary classes`);
      }
      if (/<table\b/i.test(cleaned)) {
        issues.push(`treks/${slug}/index.html #section-itinerary: unexpected raw <table> element`);
      }
    }

    if (secId === 'section-includes') {
      const incH2s = (cleaned.match(/<h2\b[^>]*class=["'][^"']*inc-exc-section-title/gi) || []).length;
      if (incH2s !== 2 || !cleaned.includes('inc-exc-icon-box') || !cleaned.includes('inc-exc-lead-text')) {
        issues.push(`treks/${slug}/index.html #section-includes: expected 2 h2.inc-exc-section-title, .inc-exc-icon-box, and .inc-exc-lead-text`);
      }
      if (/<ul\b|<li\b/i.test(cleaned)) {
        issues.push(`treks/${slug}/index.html #section-includes: unnormalized <ul>/<li> markup detected`);
      }
      if (/<\/?line\b/i.test(cleaned)) {
        issues.push(`treks/${slug}/index.html #section-includes: stray SVG <line> fragment detected`);
      }
      for (const gridEl of findAllElementsByClass(cleaned, 'inc-exc-grid')) {
        if (/<h3\b/i.test(gridEl.html)) {
          issues.push(`treks/${slug}/index.html #section-includes: unexpected <h3> inside .inc-exc-grid`);
        }
      }
      for (const titleEl of findAllElementsByClass(cleaned, 'inc-exc-card-title')) {
        const spanOpens = (titleEl.innerHtml.match(/<span\b/gi) || []).length;
        const spanCloses = (titleEl.innerHtml.match(/<\/span>/gi) || []).length;
        if (
          /<\/?svg\b|<\/?line\b|<\/?ul\b|<\/?li\b|<h[1-6]\b|^\s*<\/span>/i.test(titleEl.innerHtml) ||
          spanOpens !== spanCloses
        ) {
          issues.push(`treks/${slug}/index.html #section-includes: malformed .inc-exc-card-title markup detected`);
          break;
        }
      }
    }

    if (secId === 'section-dates') {
      if (!cleaned.includes('dates-mode-toggle') || !cleaned.includes('calendar-ring-dots') || !cleaned.includes('dual-calendar-mount')) {
        issues.push(`treks/${slug}/index.html #section-dates: missing EBC dates UI components`);
      }
    }

    if (secId === 'section-packing') {
      if (!cleaned.includes('gear-checked-count') || !cleaned.includes('saved automatically') || !cleaned.includes('This packing list is a guide')) {
        issues.push(`treks/${slug}/index.html #section-packing: missing EBC packing counter, helper text, or rental note`);
      }
    }

    if (secId === 'section-details') {
      if (/<style\b/i.test(rawSec)) {
        issues.push(`treks/${slug}/index.html #section-details: inline <style> block still present`);
      }
      if (!cleaned.includes('details-section-container') || !cleaned.includes('details-progress-wrapper')) {
        issues.push(`treks/${slug}/index.html #section-details: missing .details-section-container or .details-progress-wrapper`);
      }
    }

    if (secId === 'section-faqs') {
      if (!cleaned.includes('faq-section-accent-title') || !cleaned.includes('faq-sidebar-card') || !cleaned.includes('faq-toggle-circle')) {
        issues.push(`treks/${slug}/index.html #section-faqs: missing EBC FAQ heading, sidebar, or toggle circle`);
      }
    }
  }
  return issues;
}

function runApplyOrCheck({ isCheck = false } = {}) {
  const templateHtml = fs.readFileSync(TEMPLATE_PATH, 'utf8');
  const headerHtml = fs.readFileSync(HEADER_PATH, 'utf8').replace(/\{\{ROOT\}\}/g, '../../');
  const footerHtml = fs.readFileSync(FOOTER_PATH, 'utf8').replace(/\{\{ROOT\}\}/g, '../../');

  const jsonFiles = fs
    .readdirSync(DATA_TREKS_DIR)
    .filter(f => f.endsWith('.json') && !f.startsWith('_'))
    .sort();

  let updatedCount = 0;
  const outOfSync = [];
  const structureIssues = [];

  for (const file of jsonFiles) {
    const trek = JSON.parse(fs.readFileSync(path.join(DATA_TREKS_DIR, file), 'utf8'));
    const targetPath = path.join(TREKS_DIR, trek.slug, 'index.html');
    const existingRaw = fs.existsSync(targetPath) ? fs.readFileSync(targetPath, 'utf8') : '';
    const usesCRLF = existingRaw.includes('\r\n');

    let rendered = renderTrekPage(trek, templateHtml, headerHtml, footerHtml).replace(/\r+\n/g, '\n');
    rendered = usesCRLF ? rendered.replace(/\n/g, '\r\n') : rendered;

    if (rendered !== existingRaw) {
      if (isCheck) {
        outOfSync.push(`treks/${trek.slug}/index.html`);
      } else {
        writeFileSafe(targetPath, rendered);
        updatedCount++;
      }
    }

    if (isCheck) {
      structureIssues.push(...validateRenderedStructure(trek.slug, existingRaw || rendered));
    }
  }

  if (isCheck) {
    if (outOfSync.length > 0 || structureIssues.length > 0) {
      if (outOfSync.length > 0) {
        console.error(`${outOfSync.length} trek page(s) out of sync with template:`);
        for (const f of outOfSync) console.error(`  - ${f}`);
      }
      if (structureIssues.length > 0) {
        console.error(`${structureIssues.length} structural DOM issue(s):`);
        for (const issue of structureIssues) console.error(`  - ${issue}`);
      }
      process.exit(1);
    }
    console.log(`OK: All ${jsonFiles.length} trek pages match partials/trek-template.html with balanced DOM sections.`);
    return;
  }

  console.log(`Migrated ${updatedCount} of ${jsonFiles.length} trek page(s) using partials/trek-template.html.`);
}

export {
  ROOT_DIR,
  HEADER_PATH,
  FOOTER_PATH,
  CANONICAL_TRIP_FACT_DEFS,
  findOpenTagEnd,
  findBalancedElement,
  findElementById,
  findElementByClass,
  findAllElementsByClass,
  escapeRegExp,
  escapeHtmlAttr,
  stripTags,
  decodeHtmlEntities,
  getAttr,
  stripRedundantStyles,
  balanceDivs,
  extractSeo,
  extractHero,
  extractTripFacts,
  extractSidebar,
  getTopLevelElements,
  normalizeItineraryHtml,
  normalizeIncludesHtml,
  buildStandardDatesHtml,
  normalizeDatesHtml,
  buildFaqMainPanelHtml,
  classifyFaqTopic,
  normalizeFaqItemMarkup,
  buildGearHeaderHtml,
  buildGearSectionHtml,
  normalizeHighlightIconSvg,
  parseHighlightCardParts,
  buildEbcHighlightsSectionHtml,
  buildEbcGlanceBoxHtml,
  renderHeroIntroHtml,
  renderHeroGalleryHtml,
  renderTripFactsHtml,
  renderSidebarInnerHtml,
  renderTrekPage,
  writeFileSafe
};

const isDirectCli = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectCli) {
  const args = new Set(process.argv.slice(2));
  const doExtract = args.has('--extract');
  const doApply = args.has('--apply');
  const doCheck = args.has('--check');

  if (doCheck) {
    runApplyOrCheck({ isCheck: true });
  } else if (doExtract && !doApply) {
    runExtract();
  } else if (doApply && !doExtract) {
    runApplyOrCheck({ isCheck: false });
  } else {
    runExtract();
    runApplyOrCheck({ isCheck: false });
  }
}
