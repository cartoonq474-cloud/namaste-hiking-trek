#!/usr/bin/env node
/**
 * Sitewide Unified .trip-card Sync & Verification Script
 *
 * Updates all trek & tour package cards across:
 *   Group 1 (12 files): Region & category hub pages (60 cards)
 *   Group 2 (4 files):  Main trek & tour catalog pages (92 cards)
 *   Group 3 (46 files): "You Might Also Like" grids on all trek & tour detail pages (138 cards)
 *
 * Usage:
 *   node scripts/sync-trip-cards.mjs          # Apply unified .trip-card across all 62 pages
 *   node scripts/sync-trip-cards.mjs --check  # Verify zero legacy cards, valid images & assets
 */

import fs from 'node:fs';
import path from 'node:path';
import { renderTripCard } from '../js/trip-card.js';
import {
  ROOT_DIR,
  findBalancedElement,
  findAllElementsByClass,
  stripTags,
  decodeHtmlEntities,
  getAttr,
  writeFileSafe
} from './migrate-treks.mjs';

const CSS_VERSION = '41';
const TRIP_CARD_JS_VERSION = '3';

const GROUP1_HUB_PAGES = [
  { rel: 'everest-region-treks/index.html', regionName: 'Everest Region', expected: 13 },
  { rel: 'annapurna-region-treks/index.html', regionName: 'Annapurna Region', expected: 11 },
  { rel: 'langtang-region-treks/index.html', regionName: 'Langtang Region', expected: 6 },
  { rel: 'manaslu-region-treks/index.html', regionName: 'Manaslu Region', expected: 4 },
  { rel: 'mustang-region-treks/index.html', regionName: 'Mustang Region', expected: 3 },
  { rel: 'dolpo-region-treks/index.html', regionName: 'Dolpo Region', expected: 3 },
  { rel: 'kanchenjunga-region-treks/index.html', regionName: 'Kanchenjunga Region', expected: 2 },
  { rel: 'ganesh-himal-region-treks/index.html', regionName: 'Ganesh Himal Region', expected: 2 },
  { rel: 'makalu-region-treks/index.html', regionName: 'Makalu Region', expected: 2 },
  { rel: 'rolwaling-region-treks/index.html', regionName: 'Rolwaling Region', expected: 2 },
  { rel: 'restricted-area-treks-nepal/index.html', regionName: 'Restricted Area, Nepal', expected: 8 },
  { rel: 'peak-climbing-nepal/index.html', regionName: 'Peak Climbing, Nepal', expected: 4 }
];

const GROUP2_TREK_CATALOGS = [
  { rel: 'nepal-trekking-packages/index.html', prefix: '../', expected: 39 },
  { rel: 'nepal-trekking-packages.html', prefix: '', expected: 39 }
];

const GROUP2_TOUR_CATALOGS = [
  { rel: 'nepal-tour-packages/index.html', prefix: '../', expected: 7 },
  { rel: 'nepal-tour-packages.html', prefix: '', expected: 7 }
];

const KNOWN_REVIEWS = {
  'everest-base-camp-trek': 142,
  'annapurna-base-camp-trek': 98,
  'annapurna-circuit-trek': 118,
  'manaslu-circuit-trek': 64,
  'mardi-himal-trek': 48,
  'gokyo-lakes-and-cho-la-pass': 76,
  'everest-base-camp-with-cho-la-pass-trek': 76,
  'langtang-valley-trek': 84,
  'langtang-gosaikunda-trek': 142,
  'pikey-peak-trek': 68,
  'dhaulagiri-circuit-trek': 42,
  'mera-peak-climbing': 74,
  'kathmandu-cultural-heritage-tour': 92,
  'chitwan-national-park-safari': 68,
  'pokhara-valley-nature-tour': 85,
  'lumbini-birthplace-of-buddha-tour': 54,
  'nagarkot-sunrise-bhaktapur-tour': 63
};

const FALLBACK_IMAGES_BY_KEYWORD = [
  ['island-peak', 'images/treks/everest-base-camp/everest-base-camp-island-peak-view-dingboche-32.jpg'],
  ['island peak', 'images/treks/everest-base-camp/everest-base-camp-island-peak-view-dingboche-32.jpg'],
  ['lobuche', 'images/treks/everest-base-camp/everest-base-camp-trail-to-lobuche-22.jpg'],
  ['mera', 'images/treks/mera-peak/mera-peak-climbers-summit-banner-05.jpg'],
  ['yala', 'images/treks/langtang-valley/langtang-trek-hiker-rocky-viewpoint-06.jpg'],
  ['pisang', 'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekkers-high-altitude-trail-08.jpg'],
  ['dolpo', 'images/treks/upper-mustang/upper-mustang-lo-manthang-walled-city-01.jpg'],
  ['mustang', 'images/treks/upper-mustang/upper-mustang-lo-manthang-walled-city-01.jpg'],
  ['tsum', 'images/treks/manaslu-circuit/manaslu-circuit-river-gorge-08.jpg'],
  ['manaslu', 'images/treks/manaslu-circuit/manaslu-circuit-suspension-bridge-mountain-view-03.jpg'],
  ['makalu', 'images/treks/mera-peak/mera-peak-climbers-sunrise-snowfield-10.jpg'],
  ['kanchenjunga', 'images/treks/mera-peak/mera-peak-climber-summit-banner-06.jpg'],
  ['rolwaling', 'images/treks/everest-cho-la-pass/everest-cho-la-pass-trekking-group-alpine-lake-13.jpg'],
  ['ganesh', 'images/treks/langtang-valley/langtang-trek-trekkers-mountain-view-01.jpg'],
  ['ruby', 'images/treks/langtang-valley/langtang-trek-trekkers-mountain-view-01.jpg'],
  ['chitwan', 'images/treks/pikey-peak/pikey-peak-solu-valley-landscape-04.jpg'],
  ['peak-climbing', 'images/treks/mera-peak/mera-peak-climbers-summit-banner-05.jpg']
];

function normalizeRelativeImage(src) {
  if (!src) return '';
  return src.replace(/^(\.\.\/)+/, '').replace(/^\.\//, '');
}

function loadCatalog() {
  const catalog = new Map();

  const ingestDir = (dirPath, type) => {
    if (!fs.existsSync(dirPath)) return;
    for (const file of fs.readdirSync(dirPath)) {
      if (!file.endsWith('.json') || file.startsWith('_')) continue;
      const slug = file.replace(/\.json$/, '');
      const data = JSON.parse(fs.readFileSync(path.join(dirPath, file), 'utf8'));
      const facts = Array.isArray(data.tripFacts) ? data.tripFacts : [];
      const factVal = (label) => {
        const hit = facts.find((f) => String(f.label || '').toLowerCase().includes(label.toLowerCase()));
        return hit ? decodeHtmlEntities(stripTags(hit.valueHtml || '')).trim() : '';
      };

      const regionRaw = decodeHtmlEntities(stripTags(data.hero?.regionPill || '')).split('•')[0].trim();
      const firstLocal = (data.hero?.gallery || [])
        .map((g) => normalizeRelativeImage(g.src || ''))
        .find((s) => s.startsWith('images/') && fs.existsSync(path.join(ROOT_DIR, s)));

      let price = '';
      if (data.seo?.jsonLdScript) {
        const m = data.seo.jsonLdScript.match(/"price"\s*:\s*"(\d+(?:,\d+)*)"/);
        if (m) price = `$${Number(m[1].replace(/,/g, '')).toLocaleString('en-US')}`;
      }

      const rawDur = data.durationDays ? `${data.durationDays} Days` : factVal('Duration');
      const durMatch = String(rawDur).match(/(\d+\s*Days?)/i);
      const duration = durMatch ? durMatch[1] : rawDur;

      const rawAlt = factVal('Max Altitude');
      const altMatch = rawAlt.match(/([\d,]+\s*m)/i);
      const altitude = altMatch ? altMatch[1] : rawAlt;

      catalog.set(slug, {
        type,
        slug,
        title: decodeHtmlEntities(stripTags(data.hero?.title || slug)),
        duration,
        altitude,
        difficulty: factVal('Difficulty') || (type === 'tour' ? 'Easy' : 'Moderate'),
        region: regionRaw || (type === 'tour' ? 'Nepal Tour' : 'Nepal Himalayas'),
        localImage: firstLocal || '',
        summary: decodeHtmlEntities(stripTags(data.seo?.description || data.hero?.introLeadHtml || '')),
        price,
        reviews: KNOWN_REVIEWS[slug] || 0
      });
    }
  };

  ingestDir(path.join(ROOT_DIR, 'data', 'treks'), 'trek');
  ingestDir(path.join(ROOT_DIR, 'data', 'tours'), 'tour');
  return catalog;
}

function extractSlugFromHref(href) {
  if (!href) return '';
  const clean = href.split('#')[0].split('?')[0].replace(/\/+$/, '');
  const m = clean.match(/(?:^|\/)(?:treks|tour)\/([^/]+)$/);
  if (m) return m[1];
  const rel = clean.match(/^\.\.\/([^/]+)$/);
  if (rel) return rel[1];
  return '';
}

function resolveLocalImage({ rawSrc, prefix, slug, title, href, catalog }) {
  const cleanSrc = normalizeRelativeImage(rawSrc);
  if (cleanSrc && !/^https?:\/\//i.test(cleanSrc) && fs.existsSync(path.join(ROOT_DIR, cleanSrc))) {
    return `${prefix}${cleanSrc}`;
  }

  const meta = slug ? catalog.get(slug) : null;
  if (meta?.localImage && fs.existsSync(path.join(ROOT_DIR, meta.localImage))) {
    return `${prefix}${meta.localImage}`;
  }

  const haystack = `${slug} ${title} ${href}`.toLowerCase();
  for (const [kw, relImg] of FALLBACK_IMAGES_BY_KEYWORD) {
    if (haystack.includes(kw) && fs.existsSync(path.join(ROOT_DIR, relImg))) {
      return `${prefix}${relImg}`;
    }
  }

  return `${prefix}images/hero-himalayas.jpg`;
}

function buildTags({ title, difficulty, subregion, type, slug }) {
  const tags = [];
  const hay = `${title} ${slug}`.toLowerCase();
  if (type === 'tour') {
    if (hay.includes('safari') || hay.includes('chitwan')) tags.push('WILDLIFE SAFARI');
    else if (hay.includes('heli')) tags.push('HELI TOUR');
    else if (hay.includes('lumbini')) tags.push('UNESCO PILGRIMAGE');
    else tags.push('CULTURAL TOUR');
    if (subregion) tags.push(subregion.split(',')[0].trim().toUpperCase().slice(0, 22));
    if (difficulty) tags.push(difficulty.split('/')[0].trim().toUpperCase());
  } else {
    if (hay.includes('peak') || hay.includes('climbing')) tags.push('PEAK CLIMBING');
    else if (hay.includes('pass')) tags.push('HIGH PASS');
    else if (hay.includes('luxury')) tags.push('LUXURY LODGE');
    else tags.push('HIMALAYAN TREK');

    if (subregion) tags.push(subregion.split(',')[0].trim().toUpperCase().slice(0, 22));
    if (difficulty) tags.push(difficulty.split('/')[0].trim().toUpperCase());
  }
  return [...new Set(tags.filter(Boolean))].slice(0, 3);
}

function cleanPrice(raw) {
  const str = decodeHtmlEntities(stripTags(raw || '')).trim();
  const m = str.match(/\$?\s*([\d,]+)/);
  if (!m) return str || '$999';
  return `$${Number(m[1].replace(/,/g, '')).toLocaleString('en-US')}`;
}

function syncCssAndScripts(html, prefix) {
  let out = html.replace(
    new RegExp(`(<link\\b[^>]*href=["'])${prefix.replace(/\./g, '\\.')}index\\.css(?:\\?v=\\d+)?(["'][^>]*>)`, 'gi'),
    `$1${prefix}index.css?v=${CSS_VERSION}$2`
  );

  // Remove any old trip-card.js tags before re-inserting cleanly
  out = out.replace(/\s*<script\b[^>]*src=["'][^"']*js\/trip-card\.js(?:\?v=\d+)?["'][^>]*>\s*<\/script>/gi, '');

  const scriptTag = `\n  <script type="module" src="${prefix}js/trip-card.js?v=${TRIP_CARD_JS_VERSION}"></script>`;
  if (/<script\b[^>]*src=["'][^"']*js\/inquiry-modal\.js/i.test(out)) {
    out = out.replace(
      /(<script\b[^>]*src=["'][^"']*js\/inquiry-modal\.js[^"']*["'][^>]*>\s*<\/script>)/i,
      `${scriptTag.trimStart()}\n  $1`
    );
  } else {
    out = out.replace(/<\/body>/i, `${scriptTag}\n</body>`);
  }

  return out;
}

function replaceSpans(html, replacements) {
  // replacements sorted descending by start
  let out = html;
  for (const r of [...replacements].sort((a, b) => b.start - a.start)) {
    out = out.slice(0, r.start) + r.html + out.slice(r.end);
  }
  return out;
}

function indentBlock(html, spaces) {
  const pad = ' '.repeat(spaces);
  return html
    .trim()
    .split('\n')
    .map((line) => `${pad}${line.trimEnd()}`)
    .join('\n');
}

/* ==================== GROUP 1: 12 REGION & CATEGORY HUB PAGES ==================== */
function transformHubPage(html, { regionName }, catalog) {
  const prefix = '../';
  const cards = findAllElementsByClass(html, 'exotic-trek-card');
  if (cards.length === 0) return { html, count: 0 };

  const replacements = cards.map((card) => {
    const inner = card.innerHtml;
    const imgMatch = inner.match(/<img\b[^>]*>/i);
    const imgSrc = imgMatch ? getAttr(imgMatch[0], 'src') : '';
    const imgAlt = imgMatch ? getAttr(imgMatch[0], 'alt') : '';

    const linkMatch = inner.match(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/i);
    const href = linkMatch ? linkMatch[1] : '#';
    const slug = extractSlugFromHref(href);
    const meta = slug ? catalog.get(slug) : null;

    const h3Match = inner.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i);
    const title = decodeHtmlEntities(stripTags(h3Match ? h3Match[1] : '')).trim() || meta?.title || 'Himalayan Trek';

    const pMatch = inner.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
    const summary = decodeHtmlEntities(stripTags(pMatch ? pMatch[1] : '')).trim() || meta?.summary || '';

    const durMatch = inner.match(/(\d+\s*DAYS?)/i);
    const duration = durMatch ? durMatch[1] : (meta?.duration || '12 Days');

    const priceMatch = inner.match(/<strong\b[^>]*>([\s\S]*?)<\/strong>/i);
    const price = cleanPrice(priceMatch ? priceMatch[1] : meta?.price || '$999');

    const subregion = meta?.region || regionName;
    const altitude = meta?.altitude || '';
    const difficulty = meta?.difficulty || 'Moderate';
    const reviews = meta?.reviews || KNOWN_REVIEWS[slug] || 0;

    const cardHtml = renderTripCard({
      title,
      url: href,
      image: resolveLocalImage({ rawSrc: imgSrc, prefix, slug, title, href, catalog }),
      alt: decodeHtmlEntities(imgAlt || title),
      duration,
      subregion,
      reviews,
      price,
      tags: buildTags({ title, difficulty, subregion, type: 'trek', slug }),
      altitude,
      locationMeta: altitude ? undefined : subregion,
      difficulty,
      summary
    }, { itineraryLabel: 'View Itinerary →' });

    return { start: card.start, end: card.end, html: indentBlock(cardHtml, 10) };
  });

  let out = replaceSpans(html, replacements);
  out = syncCssAndScripts(out, prefix);
  return { html: out, count: cards.length };
}

/* ==================== GROUP 2A: NEPAL TREKKING PACKAGES CATALOG ==================== */
function transformTrekCatalog(html, prefix, catalog) {
  const cards = findAllElementsByClass(html, 'trek-item').filter((el) => /^<div\b/i.test(el.outerHtml));
  if (cards.length === 0) return { html, count: 0 };

  const replacements = cards.map((card) => {
    const inner = card.innerHtml;
    const openTag = card.outerHtml.slice(0, card.outerHtml.indexOf('>') + 1);
    const dataRegion = getAttr(openTag, 'data-region');
    const dataDuration = getAttr(openTag, 'data-duration');
    const dataDifficulty = getAttr(openTag, 'data-difficulty');
    const dataSeason = getAttr(openTag, 'data-season');

    const imgMatch = inner.match(/<img\b[^>]*>/i);
    const imgSrc = imgMatch ? getAttr(imgMatch[0], 'src') : '';
    const imgAlt = imgMatch ? getAttr(imgMatch[0], 'alt') : '';

    const linkMatch = inner.match(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/i);
    const href = linkMatch ? linkMatch[1] : '#';
    const slug = extractSlugFromHref(href);
    const meta = slug ? catalog.get(slug) : null;

    const badgeMatch = inner.match(/<span\b[^>]*class=["'][^"']*badge[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
    const subregion = decodeHtmlEntities(stripTags(badgeMatch ? badgeMatch[1] : '')).trim() || meta?.region || 'Nepal Himalayas';

    const h3Match = inner.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i);
    const title = decodeHtmlEntities(stripTags(h3Match ? h3Match[1] : '')).trim() || meta?.title || 'Himalayan Trek';

    const pMatch = inner.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
    const summary = decodeHtmlEntities(stripTags(pMatch ? pMatch[1] : '')).trim() || meta?.summary || '';

    const spans = [...inner.matchAll(/<span\b[^>]*>([\s\S]*?)<\/span>/gi)].map((m) => decodeHtmlEntities(stripTags(m[1])).trim());
    const daysText = spans.find((s) => /\d+\s*Days?/i.test(s)) || meta?.duration || '12 Days';
    const altText = spans.find((s) => /[\d,]+\s*m\b/i.test(s)) || meta?.altitude || '';
    const diffText = spans.find((s) => /^(Easy|Moderate|Challenging|Strenuous|Extreme)/i.test(s)) || meta?.difficulty || dataDifficulty || 'Moderate';
    const priceText = spans.find((s) => /^\$\s*[\d,]+/.test(s)) || meta?.price || '$999';

    const cardHtml = renderTripCard({
      region: dataRegion,
      title,
      url: href,
      image: resolveLocalImage({ rawSrc: imgSrc, prefix, slug, title, href, catalog }),
      alt: decodeHtmlEntities(imgAlt || title),
      duration: daysText,
      subregion,
      reviews: meta?.reviews || KNOWN_REVIEWS[slug] || 0,
      price: cleanPrice(priceText),
      tags: buildTags({ title, difficulty: diffText, subregion, type: 'trek', slug }),
      altitude: altText,
      locationMeta: altText ? undefined : subregion,
      difficulty: diffText,
      summary
    }, {
      extraClass: 'trek-item',
      dataAttrs: {
        duration: dataDuration,
        difficulty: dataDifficulty,
        season: dataSeason
      },
      itineraryLabel: 'View Itinerary →'
    });

    return { start: card.start, end: card.end, html: indentBlock(cardHtml, 10) };
  });

  let out = replaceSpans(html, replacements);
  out = syncCssAndScripts(out, prefix);
  return { html: out, count: cards.length };
}

/* ==================== GROUP 2B: NEPAL TOUR PACKAGES CATALOG ==================== */
function transformTourCatalog(html, prefix, catalog) {
  let out = html.replace(
    /<div\s+style=["']display:\s*grid;\s*grid-template-columns:\s*repeat\(3,\s*1fr\);\s*gap:\s*28px;["']\s*>/i,
    '<div class="grid grid-3">'
  );

  // Locate Browse All Nepal Tour Packages section grid
  const headingIdx = out.search(/Browse All Nepal Tour Packages/i);
  if (headingIdx === -1) return { html: out, count: 0 };

  const gridStart = out.indexOf('<div class="grid grid-3">', headingIdx);
  if (gridStart === -1) return { html: out, count: 0 };

  const gridEl = findBalancedElement(out, gridStart);
  if (!gridEl) return { html: out, count: 0 };

  // Find direct child <div> cards inside gridEl
  const cardEls = [];
  let cursor = gridStart + '<div class="grid grid-3">'.length;
  while (cursor < gridEl.end - 6) {
    const nextDiv = out.indexOf('<div', cursor);
    if (nextDiv === -1 || nextDiv >= gridEl.end - 6) break;
    const el = findBalancedElement(out, nextDiv);
    if (!el) break;
    if (/View Itinerary →/i.test(el.outerHtml)) {
      cardEls.push(el);
    }
    cursor = el.end;
  }

  if (cardEls.length === 0) return { html: out, count: 0 };

  const replacements = cardEls.map((card) => {
    const inner = card.innerHtml;
    const imgMatch = inner.match(/<img\b[^>]*>/i);
    const imgSrc = imgMatch ? getAttr(imgMatch[0], 'src') : '';
    const imgAlt = imgMatch ? getAttr(imgMatch[0], 'alt') : '';

    const linkMatch = inner.match(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/i);
    const href = linkMatch ? linkMatch[1] : '#';
    const slug = extractSlugFromHref(href);
    const meta = slug ? catalog.get(slug) : null;

    const h3Match = inner.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i);
    const title = decodeHtmlEntities(stripTags(h3Match ? h3Match[1] : '')).trim() || meta?.title || 'Nepal Tour';

    const pMatch = inner.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
    const summary = decodeHtmlEntities(stripTags(pMatch ? pMatch[1] : '')).trim() || meta?.summary || '';

    const spans = [...inner.matchAll(/<span\b[^>]*>([\s\S]*?)<\/span>/gi)].map((m) => decodeHtmlEntities(stripTags(m[1])).trim());
    const duration = spans.find((s) => /\d+\s*DAYS?/i.test(s)) || meta?.duration || '4 Days';
    const price = cleanPrice(spans.find((s) => /^\$\s*[\d,]+/.test(s)) || meta?.price || '$399');
    const ratingRaw = spans.find((s) => /★/.test(s)) || '';
    const scoreMatch = ratingRaw.match(/(\d+(?:\.\d+)?)/);
    const categoryLabel = spans.find((s) => !/\d+\s*DAYS?/i.test(s) && !/^\$/.test(s) && !/★/.test(s) && s.length > 2) || meta?.region || 'Nepal Tour';

    const reviews = meta?.reviews || KNOWN_REVIEWS[slug] || 0;
    const ratingText = reviews > 0
      ? `${scoreMatch ? scoreMatch[1] : '5.0'} · ${reviews} reviews`
      : `${scoreMatch ? scoreMatch[1] : '5.0'} · Verified`;

    const difficulty = meta?.difficulty || 'Easy';
    const locationMeta = meta?.region || categoryLabel;

    const cardHtml = renderTripCard({
      title,
      url: href,
      image: resolveLocalImage({ rawSrc: imgSrc, prefix, slug, title, href, catalog }),
      alt: decodeHtmlEntities(imgAlt || title),
      duration,
      subregion: categoryLabel,
      reviews,
      ratingText,
      price,
      tags: buildTags({ title, difficulty, subregion: categoryLabel, type: 'tour', slug }),
      locationMeta,
      difficulty,
      summary
    }, { itineraryLabel: 'View Tour Itinerary →' });

    return { start: card.start, end: card.end, html: indentBlock(cardHtml, 12) };
  });

  out = replaceSpans(out, replacements);
  out = syncCssAndScripts(out, prefix);
  return { html: out, count: cardEls.length };
}

/* ==================== GROUP 3: DETAIL PAGES "YOU MIGHT ALSO LIKE" ==================== */
function transformDetailYmlPage(html, catalog) {
  const prefix = '../../';
  const ymlCards = findAllElementsByClass(html, 'yml-card');
  if (ymlCards.length === 0) return { html, count: 0 };

  const replacements = ymlCards.map((card) => {
    const openTag = card.outerHtml.slice(0, card.outerHtml.indexOf('>') + 1);
    const href = getAttr(openTag, 'href') || '#';
    const slug = extractSlugFromHref(href);
    const meta = slug ? catalog.get(slug) : null;

    const inner = card.innerHtml;
    const imgMatch = inner.match(/<img\b[^>]*>/i);
    const imgSrc = imgMatch ? getAttr(imgMatch[0], 'src') : '';
    const imgAlt = imgMatch ? getAttr(imgMatch[0], 'alt') : '';

    const badgeMatch = inner.match(/<span\b[^>]*class=["'][^"']*yml-card-badge[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
    const badgeText = decodeHtmlEntities(stripTags(badgeMatch ? badgeMatch[1] : '')).trim();

    const h3Match = inner.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i);
    const title = decodeHtmlEntities(stripTags(h3Match ? h3Match[1] : '')).trim() || meta?.title || 'Himalayan Adventure';

    const ratingMatch = inner.match(/<span\b[^>]*class=["'][^"']*yml-rating-text[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
    const ratingTextRaw = decodeHtmlEntities(stripTags(ratingMatch ? ratingMatch[1] : '')).trim();

    const priceMatch = inner.match(/<span\b[^>]*class=["'][^"']*yml-price-value[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
    const price = cleanPrice(priceMatch ? priceMatch[1] : meta?.price || '$999');

    const isTour = meta?.type === 'tour' || href.startsWith('../');
    const subregion = badgeText.split('·')[0].trim() || meta?.region || 'Nepal Himalayas';
    const duration = meta?.duration || (badgeText.match(/(\d+)\s*d\b/i)?.[1] ? `${badgeText.match(/(\d+)\s*d\b/i)[1]} Days` : '12 Days');
    const difficulty = meta?.difficulty || (isTour ? 'Easy' : 'Moderate');
    const altitude = meta?.altitude || '';
    const summary = meta?.summary || 'Handpicked Himalayan itinerary with licensed local guides and transparent pricing.';
    const reviews = meta?.reviews || KNOWN_REVIEWS[slug] || 0;

    let ratingText = ratingTextRaw;
    if (/^\d+\s*·\s*\d+\s*reviews/i.test(ratingTextRaw)) {
      ratingText = ratingTextRaw.replace(/^5\s*·/, '5.0 ·');
    } else if (!ratingText) {
      ratingText = reviews > 0 ? `5.0 · ${reviews} reviews` : '5.0 · Verified';
    }

    const cardHtml = renderTripCard({
      title,
      url: href,
      image: resolveLocalImage({ rawSrc: imgSrc, prefix, slug, title, href, catalog }),
      alt: decodeHtmlEntities(imgAlt || title),
      duration,
      subregion,
      reviews,
      ratingText,
      price,
      tags: buildTags({ title, difficulty, subregion, type: isTour ? 'tour' : 'trek', slug }),
      altitude: isTour ? '' : altitude,
      locationMeta: isTour || !altitude ? subregion : undefined,
      difficulty,
      summary
    }, { itineraryLabel: 'View Trip →' });

    return { start: card.start, end: card.end, html: indentBlock(cardHtml, 8) };
  });

  let out = replaceSpans(html, replacements);
  out = syncCssAndScripts(out, prefix);
  return { html: out, count: ymlCards.length };
}

/* ==================== CHECK MODE ==================== */
function checkAllPages() {
  const errors = [];
  const collectDetailPages = (dir) => fs.readdirSync(path.join(ROOT_DIR, dir), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => `${dir}/${d.name}/index.html`)
    .filter((rel) => {
      const abs = path.join(ROOT_DIR, rel);
      if (!fs.existsSync(abs)) return false;
      const content = fs.readFileSync(abs, 'utf8');
      return content.includes('you-might-like-section');
    });

  const targets = [
    ...GROUP1_HUB_PAGES.map((p) => ({ ...p, prefix: '../', group: 'Group 1' })),
    ...GROUP2_TREK_CATALOGS.map((p) => ({ ...p, group: 'Group 2A' })),
    ...GROUP2_TOUR_CATALOGS.map((p) => ({ ...p, group: 'Group 2B' })),
    ...collectDetailPages('treks').map((rel) => ({ rel, prefix: '../../', expected: 3, group: 'Group 3 (Trek)' })),
    ...collectDetailPages('tour').map((rel) => ({ rel, prefix: '../../', expected: 3, group: 'Group 3 (Tour)' }))
  ];

  let totalCards = 0;
  for (const t of targets) {
    const abs = path.join(ROOT_DIR, t.rel);
    const html = fs.readFileSync(abs, 'utf8');

    const legacyHits = (html.match(/class=["'](?:[^"']*\s)?(?:exotic-trek-card|yml-card|card trek-item)(?:\s|["'])/g) || []).length;
    if (legacyHits > 0) errors.push(`${t.rel}: still contains ${legacyHits} legacy cards`);

    const tripCards = (html.match(/<article class="trip-card/g) || []).length;
    totalCards += tripCards;
    if (tripCards !== t.expected) errors.push(`${t.rel}: expected ${t.expected} .trip-card elements, found ${tripCards}`);

    if (t.group === 'Group 2A') {
      const filterItems = (html.match(/<article class="trip-card trek-item"[^>]*data-region="[^"]+"[^>]*data-duration="[^"]+"[^>]*data-difficulty="[^"]+"/g) || []).length;
      if (filterItems !== t.expected) errors.push(`${t.rel}: expected ${t.expected} filterable .trip-card.trek-item cards, found ${filterItems}`);
    }

    const bgMatches = [...html.matchAll(/<img class="trip-card-bg" src="([^"]+)"/g)];
    for (const m of bgMatches) {
      const src = m[1];
      if (/unsplash\.com/i.test(src)) errors.push(`${t.rel}: external Unsplash image in .trip-card-bg (${src})`);
      const relImg = normalizeRelativeImage(src);
      if (!fs.existsSync(path.join(ROOT_DIR, relImg))) {
        errors.push(`${t.rel}: missing local image on disk (${src})`);
      }
    }

    if (!html.includes(`${t.prefix}index.css?v=${CSS_VERSION}`)) {
      errors.push(`${t.rel}: missing ${t.prefix}index.css?v=${CSS_VERSION}`);
    }
    if (!html.includes(`${t.prefix}js/trip-card.js?v=${TRIP_CARD_JS_VERSION}`)) {
      errors.push(`${t.rel}: missing ${t.prefix}js/trip-card.js?v=${TRIP_CARD_JS_VERSION}`);
    }
    if (!html.includes('inquiry-modal.js')) {
      errors.push(`${t.rel}: missing inquiry-modal.js`);
    }
  }

  console.log(`Checked ${targets.length} pages (${totalCards} total .trip-card cards).`);
  if (errors.length > 0) {
    console.error(`CHECK FAILED with ${errors.length} issue(s):`);
    errors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }
  console.log('ALL CHECKS PASSED: 0 legacy cards, 0 Unsplash card URLs, 100% local images & assets verified.');
}

/* ==================== CLI ENTRY ==================== */
const isCheck = process.argv.includes('--check');
if (isCheck) {
  checkAllPages();
} else {
  const catalog = loadCatalog();
  let updatedPages = 0;
  let totalConverted = 0;

  for (const p of GROUP1_HUB_PAGES) {
    const abs = path.join(ROOT_DIR, p.rel);
    const orig = fs.readFileSync(abs, 'utf8');
    const { html, count } = transformHubPage(orig, p, catalog);
    if (count === 0 && !orig.includes('<article class="trip-card')) {
      throw new Error(`Group 1 found 0 cards in ${p.rel}`);
    }
    if (count > 0) writeFileSafe(abs, html);
    updatedPages++;
    totalConverted += count;
    console.log(`[Group 1] ${p.rel}: converted ${count} cards`);
  }

  for (const p of GROUP2_TREK_CATALOGS) {
    const abs = path.join(ROOT_DIR, p.rel);
    const orig = fs.readFileSync(abs, 'utf8');
    const { html, count } = transformTrekCatalog(orig, p.prefix, catalog);
    if (count === 0 && !orig.includes('<article class="trip-card')) {
      throw new Error(`Group 2A found 0 cards in ${p.rel}`);
    }
    if (count > 0) writeFileSafe(abs, html);
    updatedPages++;
    totalConverted += count;
    console.log(`[Group 2A] ${p.rel}: converted ${count} cards`);
  }

  for (const p of GROUP2_TOUR_CATALOGS) {
    const abs = path.join(ROOT_DIR, p.rel);
    const orig = fs.readFileSync(abs, 'utf8');
    const { html, count } = transformTourCatalog(orig, p.prefix, catalog);
    if (count === 0 && !orig.includes('<article class="trip-card')) {
      throw new Error(`Group 2B found 0 cards in ${p.rel}`);
    }
    if (count > 0) writeFileSafe(abs, html);
    updatedPages++;
    totalConverted += count;
    console.log(`[Group 2B] ${p.rel}: converted ${count} cards`);
  }

  for (const dir of ['treks', 'tour']) {
    const dirs = fs.readdirSync(path.join(ROOT_DIR, dir), { withFileTypes: true }).filter((d) => d.isDirectory());
    for (const d of dirs) {
      const rel = `${dir}/${d.name}/index.html`;
      const abs = path.join(ROOT_DIR, rel);
      if (!fs.existsSync(abs)) continue;
      const orig = fs.readFileSync(abs, 'utf8');
      if (!orig.includes('you-might-like-section')) continue;
      const { html, count } = transformDetailYmlPage(orig, catalog);
      if (count === 0 && !orig.includes('<article class="trip-card')) {
        throw new Error(`Group 3 found 0 YML cards in ${rel}`);
      }
      if (count > 0) writeFileSafe(abs, html);
      updatedPages++;
      totalConverted += count;
      console.log(`[Group 3] ${rel}: converted ${count} YML cards`);
    }
  }

  console.log(`\nDONE: Updated ${updatedPages} pages (${totalConverted} total cards converted to .trip-card).`);
}
