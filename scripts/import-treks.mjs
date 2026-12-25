#!/usr/bin/env node
/**
 * Idempotent migration script: imports all 39 trekking packages from data/treks/*.json
 * into PostgreSQL via Prisma, preserving exact production slugs, decimal-safe pricing,
 * normalized itineraries/highlights/inclusions/exclusions/faqs/gallery, Cloudinary media links,
 * and complete section-by-section CMS data for the Trek Package Studio dashboard.
 *
 * Usage:
 *   node scripts/import-treks.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DifficultyLevel, Prisma, PrismaClient, PublicationStatus, SeoEntityType } from '@prisma/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TREKS_DIR = path.resolve(__dirname, '../data/treks');

// Load apps/api/.env when present (overrides stale local OS env vars)
const envPath = path.resolve(__dirname, '../apps/api/.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m) {
      process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

const prisma = new PrismaClient();

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link',
  'meta', 'param', 'source', 'track', 'wbr', 'path', 'circle', 'rect',
  'line', 'polyline', 'polygon', 'stop', 'use',
]);

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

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
      openTag,
      outerHtml: openTag,
      innerHtml: '',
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
            openTag,
            outerHtml: html.slice(startIdx, gt + 1),
            innerHtml: html.slice(openEnd + 1, lt),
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

function findElementByClass(html, className) {
  const re = new RegExp(
    `<([a-zA-Z0-9-]+)\\b[^>]*\\bclass=["'][^"']*\\b${escapeRegExp(className)}\\b[^"']*["'][^>]*>`,
    'i'
  );
  const m = re.exec(String(html || ''));
  if (!m) return null;
  return findBalancedElement(String(html || ''), m.index);
}

function findAllElementsByClass(html, className) {
  const src = String(html || '');
  const re = new RegExp(
    `<([a-zA-Z0-9-]+)\\b[^>]*\\bclass=["'][^"']*\\b${escapeRegExp(className)}\\b[^"']*["'][^>]*>`,
    'gi'
  );
  const matches = [];
  let m;
  while ((m = re.exec(src)) !== null) {
    matches.push(m.index);
  }
  const results = [];
  let minStart = 0;
  for (let i = 0; i < matches.length; i++) {
    const startIdx = matches[i];
    if (startIdx < minStart) continue;
    const el = findBalancedElement(src, startIdx);
    if (el) {
      results.push(el);
      minStart = el.end;
    } else {
      // Fallback for cards with unbalanced inner HTML: slice up to next sibling match
      const openEnd = findOpenTagEnd(src, startIdx);
      if (openEnd === -1) continue;
      const nextStart = i + 1 < matches.length ? matches[i + 1] : src.length;
      results.push({
        start: startIdx,
        openEnd,
        closeStart: nextStart,
        end: nextStart,
        openTag: src.slice(startIdx, openEnd + 1),
        outerHtml: src.slice(startIdx, nextStart),
        innerHtml: src.slice(openEnd + 1, nextStart),
      });
      minStart = nextStart;
    }
  }
  return results;
}

function findElementById(html, id) {
  const src = String(html || '');
  const re = new RegExp(`<([a-zA-Z0-9-]+)\\b[^>]*\\bid=["']${escapeRegExp(id)}["'][^>]*>`, 'i');
  const m = re.exec(src);
  if (!m) return null;
  return findBalancedElement(src, m.index);
}

function getAttr(tagHtml, attrName) {
  const m = String(tagHtml || '').match(new RegExp(`\\b${escapeRegExp(attrName)}=(["'])([\\s\\S]*?)\\1`, 'i'));
  return m ? decodeEntities(m[2]) : '';
}

function decodeEntities(raw) {
  let out = String(raw || '');
  while (/&amp;/i.test(out)) {
    out = out.replace(/&amp;/gi, '&');
  }
  return out
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&rsquo;/g, '’')
    .replace(/&lsquo;/g, '‘')
    .replace(/&ldquo;/g, '“')
    .replace(/&rdquo;/g, '”')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function stripHtml(raw) {
  return decodeEntities(String(raw || '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function stripHtmlParagraphs(raw) {
  const parts = [];
  for (const m of String(raw || '').matchAll(/<(p|h[3-5])\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const t = stripHtml(m[2]);
    if (t) parts.push(t);
  }
  return parts.length ? parts.join('\n\n') : stripHtml(raw);
}

function htmlToGuideContent(innerHtml) {
  const blocks = [];
  const tokenRe = /<(h[3-5]|p|li)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let m;
  while ((m = tokenRe.exec(String(innerHtml || ''))) !== null) {
    const tag = m[1].toLowerCase();
    const inner = m[2];
    if (tag === 'li') {
      // Avoid double-capturing nested <ul> inside <li>
      const withoutSubList = inner.replace(/<(ul|ol)\b[\s\S]*?<\/\1>/gi, '');
      const txt = stripHtml(withoutSubList);
      if (txt) blocks.push(`• ${txt}`);
    } else if (tag === 'h4' || tag === 'h5' || tag === 'h3') {
      const txt = stripHtml(inner);
      if (txt) blocks.push(`<h5>${txt}</h5>`);
    } else {
      const txt = stripHtml(inner);
      if (txt) blocks.push(txt);
    }
  }
  const combined = blocks.length ? blocks.join('\n\n') : stripHtml(innerHtml);
  return combined.slice(0, 8000);
}

function slugSegment(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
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

function normalizeRelMediaPath(src) {
  let s = String(src || '').trim();
  if (!s) return '';
  s = s.replace(/^https?:\/\/[^/]+\//i, '');
  s = s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
  try {
    s = decodeURIComponent(s);
  } catch {
    // ignore malformed encoding
  }
  return s;
}

function slugifyGuideTopicId(raw) {
  return String(raw || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

function inferGuideTopicIcon(title, id = '') {
  const hay = `${id} ${title}`.toLowerCase();
  if (/accommod|teahouse|hotel|lodge|sleep/.test(hay)) return 'bed';
  if (/food|meal|eat|diet|dining/.test(hay)) return 'utensils';
  if (/best time|season|weather|climate|monsoon/.test(hay)) return 'sun';
  if (/typical day|daily|routine|schedule/.test(hay)) return 'clock';
  if (/permit|tims|visa|document|pass/.test(hay)) return 'file-text';
  if (/acclimat|altitude|ams|oxygen|spo2/.test(hay)) return 'shield';
  if (/difficult|fitness|train|pace|physical/.test(hay)) return 'activity';
  if (/cultur|tamang|sherpa|buddhist|heritage|tradition|monastery/.test(hay)) return 'compass';
  if (/route|alternat|itinerary|circuit/.test(hay)) return 'map';
  if (/road|drive|transport|flight|jeep|bus/.test(hay)) return 'bus';
  if (/age|famil|solo|older|senior|children/.test(hay)) return 'users';
  if (/exten|combine|side trip/.test(hay)) return 'fast-forward';
  if (/porter|luggage|weight|duffle|bag/.test(hay)) return 'briefcase';
  if (/helicopter|heli|charter|upgrade/.test(hay)) return 'mountain';
  if (/responsib|conserv|eco|leave no trace|plastic/.test(hay)) return 'leaf';
  if (/independ|guided/.test(hay)) return 'user-plus';
  if (/emergen|evacuat|rescue|insurance/.test(hay)) return 'alert-circle';
  if (/money|atm|cash|currency|exchange/.test(hay)) return 'wallet';
  if (/cost|book|deposit|payment/.test(hay)) return 'calendar';
  if (/tip|tipping|gratuity/.test(hay)) return 'coins';
  return 'info';
}

function parseDifficulty(raw) {
  const s = String(raw || '').toLowerCase();
  if (s.includes('easy')) return DifficultyLevel.EASY;
  if (s.includes('expedition') || s.includes('alpine') || s.includes('peak')) return DifficultyLevel.EXPEDITION;
  if (s.includes('strenuous') || s.includes('hard')) return DifficultyLevel.STRENUOUS;
  if (s.includes('challenging') || s.includes('demanding')) return DifficultyLevel.CHALLENGING;
  return DifficultyLevel.MODERATE;
}

function parseAltitudeM(raw) {
  const m = String(raw || '').replace(/,/g, '').match(/(\d{3,4})\s*m/i);
  return m ? Number(m[1]) : null;
}

function parsePriceDecimal(data) {
  const candidates = [
    data.pricing?.basePrice,
    data.sidebar?.price,
    data.seo?.jsonLdScript?.match(/"price"\s*:\s*"?([\d.,]+)"?/i)?.[1],
  ];
  for (const c of candidates) {
    if (!c) continue;
    const cleaned = String(c).replace(/[$,\s]/g, '');
    if (/^\d+(\.\d{1,2})?$/.test(cleaned)) {
      return new Prisma.Decimal(cleaned);
    }
  }
  return new Prisma.Decimal('0.00');
}

function deriveGroupSizeFromTiers(tiers) {
  if (!Array.isArray(tiers) || tiers.length === 0) return null;
  let maxPerson = 0;
  for (const t of tiers) {
    for (const m of String(t.label || '').matchAll(/\d+/g)) {
      const n = Number(m[0]);
      if (n > maxPerson && n <= 100) maxPerson = n;
    }
  }
  return maxPerson > 1 ? `1–${maxPerson} persons` : null;
}

const TREK_REGION_OVERRIDES = {
  'mera-peak-climbing': 'everest-region-treks',
  'dhaulagiri-circuit-trek': 'dhaulagiri-far-west-treks',
  'rara-lake-trek': 'dhaulagiri-far-west-treks',
  'ruby-valley-trek': 'ganesh-himal-region-treks',
  'upper-dolpo-trek': 'dolpo-region-treks',
};

function resolveRegionSlug(slug, regionPill) {
  if (TREK_REGION_OVERRIDES[slug]) return TREK_REGION_OVERRIDES[slug];
  const s = String(regionPill || '').toLowerCase();
  if (s.includes('everest')) return 'everest-region-treks';
  if (s.includes('annapurna')) return 'annapurna-region-treks';
  if (s.includes('langtang')) return 'langtang-region-treks';
  if (s.includes('manaslu')) return 'manaslu-region-treks';
  if (s.includes('mustang')) return 'mustang-region-treks';
  if (s.includes('dolpo')) return 'dolpo-region-treks';
  if (s.includes('kanchenjunga')) return 'kanchenjunga-region-treks';
  if (s.includes('makalu')) return 'makalu-region-treks';
  if (s.includes('rolwaling')) return 'rolwaling-region-treks';
  if (s.includes('ganesh') || s.includes('ruby')) return 'ganesh-himal-region-treks';
  return 'dhaulagiri-far-west-treks';
}

function extractOverviewData(overviewHtml) {
  const html = String(overviewHtml || '');
  const overviewHeading =
    stripHtml(findElementByClass(html, 'trek-section-title')?.innerHtml).slice(0, 220) || 'Trek Overview';

  // Extract narrative strictly BEFORE expert CTA, highlights, or why-book containers
  const cutIndices = [
    html.indexOf('trek-expert-cta-card'),
    html.indexOf('ebc-highlights-section'),
    html.indexOf('why-book-container'),
  ].filter((i) => i >= 0);
  const firstCut = cutIndices.length ? Math.min(...cutIndices) : html.length;
  const narrativeHtml = html.slice(0, firstCut);
  // Trim trailing opening `<div class="` tag if cut landed inside its attributes
  const cleanedNarrative = narrativeHtml.replace(/<div[^>]*$/i, '');
  const fullDescription = stripHtmlParagraphs(cleanedNarrative).slice(0, 50000);

  // Expert CTA
  const ctaEl = findElementByClass(html, 'trek-expert-cta-card');
  const expertCtaTitle =
    (ctaEl && stripHtml(findElementByClass(ctaEl.innerHtml, 'trek-expert-cta-title')?.innerHtml)) ||
    'Want to know more about this trek?';
  const expertCtaSubtitle =
    (ctaEl && stripHtml(findElementByClass(ctaEl.innerHtml, 'trek-expert-cta-sub')?.innerHtml)) ||
    'Chat with us — real trekking experts, not bots.';
  const expertCtaStatus =
    (ctaEl && stripHtml(findElementByClass(ctaEl.innerHtml, 'trek-expert-status')?.innerHtml)) ||
    'Replies within 6–7 hours';

  // Highlights section
  const hlSection = findElementByClass(html, 'ebc-highlights-section');
  const hlHtml = hlSection ? hlSection.innerHtml : html;
  const highlightsTitle = stripHtml(findElementByClass(hlHtml, 'ebc-highlights-title')?.innerHtml).slice(0, 220);

  const hlIntros = [];
  for (const el of findAllElementsByClass(hlHtml, 'ebc-highlights-intro-p')) {
    const t = stripHtml(el.innerHtml);
    if (t) hlIntros.push(t);
  }
  const highlightsIntro = hlIntros.join('\n\n').slice(0, 1000);

  const highlights = [];
  for (const card of findAllElementsByClass(hlHtml, 'ebc-highlight-card')) {
    const cardTitle = stripHtml(
      findElementByClass(card.innerHtml, 'ebc-highlight-card-title')?.innerHtml ||
        findElementByClass(card.innerHtml, 'ebc-highlight-title')?.innerHtml ||
        card.innerHtml.match(/<h[34][^>]*>([\s\S]*?)<\/h[34]>/i)?.[1]
    );
    const cardBody = stripHtml(
      findElementByClass(card.innerHtml, 'ebc-highlight-body')?.innerHtml ||
        findElementByClass(card.innerHtml, 'ebc-highlight-desc')?.innerHtml ||
        card.innerHtml.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1]
    );
    if (cardTitle && cardBody) {
      // Ensure Studio's parseHighlightLine splits title & body cleanly (colon <= 130 chars)
      const cleanTitle = cardTitle.replace(/[:\s]+$/, '');
      const sep = cleanTitle.length <= 125 ? ': ' : /[.:!?—–-]$/.test(cleanTitle) ? ' ' : ': ';
      highlights.push(`${cleanTitle}${sep}${cardBody}`.slice(0, 500));
    } else if (cardTitle || cardBody) {
      highlights.push((cardTitle || cardBody).slice(0, 500));
    }
  }

  // Why Book section
  const wbEl = findElementByClass(html, 'why-book-container');
  const wbHtml = wbEl ? wbEl.innerHtml : html;
  const whyBookTitle = stripHtml(findElementByClass(wbHtml, 'why-book-title')?.innerHtml).slice(0, 220);

  const wbBeforeGrid = wbHtml.split('class="why-book-grid"')[0] || '';
  const whyBookIntro = stripHtmlParagraphs(wbBeforeGrid).slice(0, 2000);

  const whyBookCards = [];
  for (const card of findAllElementsByClass(wbHtml, 'why-book-card').slice(0, 12)) {
    const title = stripHtml(findElementByClass(card.innerHtml, 'why-book-card-title')?.innerHtml).slice(0, 180);
    const description = stripHtml(findElementByClass(card.innerHtml, 'why-book-card-text')?.innerHtml).slice(0, 1500);
    if (title && description) {
      whyBookCards.push({ title, description });
    }
  }

  return {
    overviewHeading: overviewHeading.slice(0, 220),
    fullDescription,
    expertCtaTitle: expertCtaTitle.slice(0, 180),
    expertCtaSubtitle: expertCtaSubtitle.slice(0, 240),
    expertCtaStatus: expertCtaStatus.slice(0, 120),
    highlightsTitle,
    highlightsIntro,
    highlights,
    whyBookTitle,
    whyBookIntro,
    whyBookCards,
  };
}

function extractIncExc(includesHtml) {
  const html = String(includesHtml || '');
  const titleEls = findAllElementsByClass(html, 'inc-exc-section-title');
  let excludesStart = -1;
  let includesHeading = 'Includes';
  let excludesHeading = 'Excludes';

  for (const el of titleEls) {
    const txt = stripHtml(el.innerHtml);
    if (/exclud|not\s+included/i.test(txt)) {
      excludesStart = el.start;
      excludesHeading = txt.slice(0, 220);
      break;
    } else if (includesHeading === 'Includes' && txt) {
      includesHeading = txt.slice(0, 220);
    }
  }

  if (excludesStart < 0) {
    excludesStart = html.search(/<h2[^>]*>[^<]*(Exclud|Not\s+Included)/i);
  }

  const incSection = excludesStart >= 0 ? html.slice(0, excludesStart) : html;
  const excSection = excludesStart >= 0 ? html.slice(excludesStart) : '';

  const includesLeadText = stripHtml(findElementByClass(incSection, 'inc-exc-lead-text')?.innerHtml).slice(0, 1000);

  const parseCards = (block) => {
    const items = [];
    for (const card of findAllElementsByClass(block, 'inc-exc-card')) {
      const iconBox = findElementByClass(card.innerHtml, 'inc-exc-icon-box');
      const contentHtml = iconBox
        ? card.innerHtml.slice(0, iconBox.start) + card.innerHtml.slice(iconBox.end)
        : card.innerHtml;

      const titleEl =
        findElementByClass(contentHtml, 'inc-exc-card-title') ||
        (() => {
          const m = contentHtml.match(/<h[34][^>]*>([\s\S]*?)<\/h[34]>/i);
          return m ? { innerHtml: m[1], full: m[0] } : null;
        })();

      const bodyEl =
        findElementByClass(contentHtml, 'inc-exc-card-text') ||
        findElementByClass(contentHtml, 'inc-exc-card-desc') ||
        (() => {
          const m = contentHtml.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
          return m ? { innerHtml: m[1] } : null;
        })();

      const heading = titleEl ? stripHtml(titleEl.innerHtml) : '';
      const body = bodyEl ? stripHtml(bodyEl.innerHtml) : '';

      if (heading && body) {
        items.push(`${heading.replace(/[:\s]+$/, '')}: ${body}`.slice(0, 1000));
      } else if (heading || body) {
        items.push((heading || body).slice(0, 1000));
      } else {
        const fallback = stripHtml(contentHtml);
        if (fallback) items.push(fallback.slice(0, 1000));
      }
    }
    return items;
  };

  return {
    includesHeading,
    excludesHeading,
    includesLeadText,
    inclusions: parseCards(incSection),
    exclusions: parseCards(excSection),
  };
}

function extractItineraries(itineraryHtml, resolveImageUrl) {
  const html = String(itineraryHtml || '');
  const heading = stripHtml(findElementByClass(html, 'trek-section-title')?.innerHtml).slice(0, 220);
  const firstCardIdx = html.search(/<div[^>]*class="[^"]*\bitinerary-card\b/i);
  const introHtml = firstCardIdx >= 0 ? html.slice(0, firstCardIdx) : '';
  const intro = stripHtmlParagraphs(introHtml).slice(0, 2000);

  const days = [];
  const dayExtras = {};
  const usedDays = new Set();

  const cards = findAllElementsByClass(html, 'itinerary-card');
  for (let i = 0; i < cards.length; i++) {
    const cardHtml = cards[i].innerHtml;
    const rawTitle = stripHtml(findElementByClass(cardHtml, 'itinerary-day-title-new')?.innerHtml);
    const dayMatch = rawTitle.match(/^Day\s*(\d+)\s*:\s*(.*)$/i);
    let dayNumber = dayMatch ? Number(dayMatch[1]) : i + 1;
    while (usedDays.has(dayNumber)) dayNumber++;
    usedDays.add(dayNumber);
    const title = (dayMatch ? dayMatch[2] : rawTitle).trim() || `Day ${dayNumber}`;

    const subtitleEl = findElementByClass(cardHtml, 'itinerary-day-subtitle-new');
    const subtitle = stripHtml(subtitleEl?.innerHtml);

    let maxAltitudeM = null;
    const altAttrMatch = subtitleEl?.innerHtml.match(/data-altitude-m=["']([\d,]+)["']/i);
    if (altAttrMatch) {
      const parsed = Number(altAttrMatch[1].replace(/,/g, ''));
      if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 9000) maxAltitudeM = parsed;
    }
    if (maxAltitudeM === null) {
      maxAltitudeM = parseAltitudeM(subtitle);
    }

    let walkingHours = null;
    let accommodation = null;
    let meals = null;
    let overnight = '';
    let elevationChange = '';
    let routeHighlight = '';

    for (const metricEl of findAllElementsByClass(cardHtml, 'itinerary-metric-item')) {
      const spanM = metricEl.innerHtml.match(/<span[^>]*>([\s\S]*?)<\/span>/i);
      const txt = stripHtml(spanM ? spanM[1] : metricEl.innerHtml);
      if (!txt) continue;

      if (/^(Duration|Trek Duration|Walking Time|Walking Duration|Trek|Drive|Flight|Transfer|Hiking \/ Travel|Hiking \/ Time|Activity duration|Drive duration|Trek duration|Exploration duration|Flight duration|Travel Time|Transfer Time|Transfer Duration|Driving Duration)\s*:/i.test(txt)) {
        if (!walkingHours) {
          walkingHours = txt.replace(/^[^:]+:\s*/i, '').slice(0, 64);
        }
      } else if (/^(Accommodation|Lodging)\s*:/i.test(txt)) {
        accommodation = txt.replace(/^[^:]+:\s*/i, '').slice(0, 160);
      } else if (/^(Elevation Gain\/Loss|Elevation Gain|Elevation Loss|Elevation)\s*:/i.test(txt)) {
        if (!elevationChange) {
          elevationChange = txt.replace(/^[^:]+:\s*/i, '').slice(0, 120);
        }
      } else if (/^(Highlights?|Milestone|Pass|Summit Viewpoint)\s*:/i.test(txt)) {
        if (!routeHighlight) {
          routeHighlight = txt.replace(/^[^:]+:\s*/i, '').slice(0, 200);
        }
      } else if (!walkingHours && /\b(hours?|hrs?|mins?|minutes?)\b/i.test(txt)) {
        walkingHours = txt.replace(/^[^:]+:\s*/i, '').slice(0, 64);
      }
    }

    for (const metaEl of findAllElementsByClass(cardHtml, 'itinerary-meta-box-item')) {
      const spanM = metaEl.innerHtml.match(/<span[^>]*>([\s\S]*?)<\/span>/i);
      const txt = stripHtml(spanM ? spanM[1] : metaEl.innerHtml);
      if (!txt) continue;
      if (/^Meals\s*:/i.test(txt)) {
        meals = txt.replace(/^Meals\s*:\s*/i, '').slice(0, 120);
      } else if (/^(Overnight|Final Destination)\s*:/i.test(txt)) {
        const place = txt.replace(/^(Overnight|Final Destination)\s*:\s*/i, '').trim();
        if (!overnight) overnight = place.slice(0, 160);
        if (!accommodation) accommodation = place.slice(0, 160);
      }
    }

    if (!overnight && subtitle) {
      const firstPart = subtitle.split(/–|—|\|/)[0]?.trim();
      if (firstPart && firstPart.length <= 80) {
        overnight = firstPart;
      }
    }

    const descEl = findElementByClass(cardHtml, 'itinerary-description');
    const description = (descEl ? stripHtmlParagraphs(descEl.innerHtml) : '') || subtitle || title;

    const photos = [];
    const photosGrid = findElementByClass(cardHtml, 'itinerary-photos-grid');
    if (photosGrid) {
      for (const imgMatch of photosGrid.innerHtml.matchAll(/<img\b[^>]*>/gi)) {
        const rawSrc = getAttr(imgMatch[0], 'src');
        const alt = getAttr(imgMatch[0], 'alt');
        if (rawSrc) {
          photos.push({
            src: resolveImageUrl(rawSrc).slice(0, 500),
            alt: alt.slice(0, 255),
          });
        }
        if (photos.length >= 4) break;
      }
    }

    if (overnight || elevationChange || routeHighlight || photos.length > 0) {
      dayExtras[String(dayNumber)] = {
        overnight,
        elevationChange,
        routeHighlight,
        photos,
      };
    }

    days.push({
      dayNumber,
      title: title.slice(0, 255),
      description: description.slice(0, 10000),
      maxAltitudeM,
      walkingHours,
      accommodation,
      meals,
    });
  }

  return { heading, intro, days, dayExtras };
}

function extractBookingDates(datesHtml) {
  const html = String(datesHtml || '');
  const heading = stripHtml(findElementByClass(html, 'trek-section-title')?.innerHtml).slice(0, 220);

  const departures = [];
  for (const row of findAllElementsByClass(html, 'departure-item-row').slice(0, 40)) {
    const titleText = stripHtml(findElementByClass(row.innerHtml, 'departure-title')?.innerHtml);
    const statusText =
      stripHtml(findElementByClass(row.innerHtml, 'departure-status-pill')?.innerHtml) || 'AVAILABLE';
    const priceText = stripHtml(findElementByClass(row.innerHtml, 'price-val')?.innerHtml);

    if (titleText) {
      const parts = titleText.split(/\s*[–—-]\s*/).map((s) => s.trim()).filter(Boolean);
      const startDate = (parts[0] || titleText).slice(0, 64);
      const endDate = (parts[1] || parts[0] || titleText).slice(0, 64);
      departures.push({
        startDate,
        endDate,
        spotsLeft: 'Available',
        status: statusText.slice(0, 60),
        price: priceText.slice(0, 60),
      });
    }
  }

  const privatePane = findElementById(html, 'dates-private-view');
  const privateNote =
    (privatePane && stripHtml(privatePane.innerHtml.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1]).slice(0, 600)) ||
    'Available year-round for solo travelers, couples, and private groups.';

  return {
    heading,
    intro: 'Select a guaranteed group joining departure or choose flexible private dates.',
    privateDatesEnabled: true,
    privateNote,
    bookSectionHeading: 'Book This Trek',
    bookSectionBody:
      'We offer guaranteed group joining departures as well as flexible private trips. Check the WE OFFER GROUP DISCOUNT tier table in the sticky booking card on the right (or pick your exact date in Dates & Availability) to see per-person pricing for your group size.\n\nWhen you are ready, click Book Now or Make an Enquiry in the booking card to send your preferred dates, group size, or optional custom requests. Our lead Himalayan coordinators respond within 4 hours with availability and booking steps.',
    departures,
  };
}

function extractPackingList(packingHtml) {
  const html = String(packingHtml || '');
  const heading = stripHtml(findElementByClass(html, 'trek-section-title')?.innerHtml).slice(0, 220);

  let rentalNotice = "Don't have it? Rent it with us — USD 1/day per item";
  const essentialSpan = html.match(/<span[^>]*>([\s\S]*?Essential Info:[\s\S]*?)<\/span>/i);
  if (essentialSpan) {
    const cleaned = stripHtml(essentialSpan[1]).replace(/^Essential Info:\s*/i, '').trim();
    if (cleaned) rentalNotice = cleaned.slice(0, 300);
  }

  const firstGearIdx = html.search(/<div[^>]*class="[^"]*\bgear-section\b/i);
  const intro =
    stripHtml(
      (firstGearIdx >= 0 ? html.slice(0, firstGearIdx) : html).match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1]
    ).slice(0, 600) ||
    'Check off items as you pack them. Your packing state is saved automatically in your browser!';

  const gearSections = findAllElementsByClass(html, 'gear-section');
  const lastGearEnd = gearSections.length ? gearSections[gearSections.length - 1].end : 0;
  const tailHtml = lastGearEnd > 0 ? html.slice(lastGearEnd) : '';
  const bottomNote = stripHtmlParagraphs(tailHtml).slice(0, 1200);

  const categories = [];
  for (const block of gearSections.slice(0, 15)) {
    const rawCat = findElementByClass(block.innerHtml, 'gear-section-title')?.innerHtml || '';
    const category = stripHtml(rawCat.replace(/<span[\s\S]*?<\/span>/gi, '')).slice(0, 120);
    const items = [];
    for (const row of findAllElementsByClass(block.innerHtml, 'gear-item-row').slice(0, 60)) {
      const label = stripHtml(findElementByClass(row.innerHtml, 'gear-item-label')?.innerHtml);
      const desc = stripHtml(findElementByClass(row.innerHtml, 'gear-item-desc')?.innerHtml);
      if (label) {
        items.push((desc ? `${label} — ${desc}` : label).slice(0, 300));
      }
    }
    if (category && items.length) {
      categories.push({ category, items });
    }
  }

  return {
    heading,
    rentalNotice,
    intro,
    bottomNote,
    categories,
  };
}

function extractPracticalDetails(detailsHtml) {
  const html = String(detailsHtml || '');
  const heading = stripHtml(findElementByClass(html, 'details-main-title')?.innerHtml).slice(0, 220);

  const subtitleEls = findAllElementsByClass(html, 'details-subtitle-text');
  const intro = (subtitleEls[0] ? stripHtml(subtitleEls[0].innerHtml) : '').slice(0, 1200);
  const supportNote =
    (subtitleEls[1] ? stripHtml(subtitleEls[1].innerHtml) : '').slice(0, 1200) ||
    'If you have any specific questions about your fitness, group size, or private upgrades, email or WhatsApp our lead team. We reply promptly to help you plan.';

  const topics = [];
  for (const card of findAllElementsByClass(html, 'detail-accordion-card')) {
    const rawId = getAttr(card.openTag, 'data-detail-id');
    const title = stripHtml(
      findElementByClass(card.innerHtml, 'detail-accordion-title')?.innerHtml ||
        findElementByClass(card.innerHtml, 'detail-header-title')?.innerHtml ||
        card.innerHtml.match(/<h[34][^>]*>([\s\S]*?)<\/h[34]>/i)?.[1]
    ).slice(0, 200);
    const innerEl = findElementByClass(card.innerHtml, 'detail-accordion-content-inner');
    const content = htmlToGuideContent(innerEl ? innerEl.innerHtml : card.innerHtml);
    const id = (rawId || slugifyGuideTopicId(title) || `topic-${topics.length + 1}`).slice(0, 80);
    if (title && content) {
      topics.push({
        id,
        icon: inferGuideTopicIcon(title, id),
        title,
        content,
      });
    }
  }

  return {
    heading,
    intro,
    supportNote,
    topics,
  };
}

function extractReviewsAndYml(reviewsHtml, ymlHtml, regionName, resolveImageUrl) {
  const html = String(reviewsHtml || '');
  const heading =
    stripHtml(findElementByClass(html, 'trek-section-title')?.innerHtml).slice(0, 200) ||
    'Best Himalayan Trekking Reviews';
  const subheading = stripHtml(html.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1]).slice(0, 500);

  const averageScore = stripHtml(findElementByClass(html, 'summary-score')?.innerHtml).slice(0, 16) || '4.9';
  const rawSummaryCount = stripHtml(findElementByClass(html, 'summary-count')?.innerHtml)
    .replace(/^\(|\)$/g, '')
    .trim();
  const statsSummary = (rawSummaryCount || '1,549 Verified Reviews').slice(0, 255);

  const videoReviews = [];
  for (const card of findAllElementsByClass(html, 'video-review-card').slice(0, 12)) {
    const trekker =
      getAttr(card.openTag, 'data-trekker') ||
      stripHtml(findElementByClass(card.innerHtml, 'video-user-name')?.innerHtml);
    const trekLabel =
      getAttr(card.openTag, 'data-trek') ||
      stripHtml(findElementByClass(card.innerHtml, 'video-user-trek')?.innerHtml);
    const videoUrl = getAttr(card.openTag, 'data-video-url');
    const ratingRaw = stripHtml(findElementByClass(card.innerHtml, 'video-rating-pill')?.innerHtml);
    const rating = (ratingRaw.match(/[\d.]+/)?.[0] || '5.0').slice(0, 16);
    const dateLabel = stripHtml(findElementByClass(card.innerHtml, 'video-date-pill')?.innerHtml).slice(0, 40);
    const imgMatch = card.innerHtml.match(/<img\b[^>]*class=["'][^"']*video-card-bg[^"']*["'][^>]*>|<img\b[^>]*>/i);
    const thumbRaw = imgMatch ? getAttr(imgMatch[0], 'src') : '';

    if (trekker) {
      videoReviews.push({
        trekker: trekker.slice(0, 120),
        trekLabel: trekLabel.slice(0, 160),
        rating,
        dateLabel,
        thumbnailSrc: (thumbRaw ? resolveImageUrl(thumbRaw) : '').slice(0, 500),
        videoUrl: videoUrl.slice(0, 500),
      });
    }
  }

  // Only take cards inside #reviews-customer-pane so we don't duplicate platform pane cards
  const customerPane = findElementById(html, 'reviews-customer-pane');
  const customerReviews = [];
  if (customerPane) {
    for (const card of findAllElementsByClass(customerPane.innerHtml, 'customer-review-card').slice(0, 12)) {
      const authorName = stripHtml(findElementByClass(card.innerHtml, 'reviewer-name')?.innerHtml).slice(0, 120);
      const rawCountry = stripHtml(findElementByClass(card.innerHtml, 'reviewer-country')?.innerHtml)
        .replace(/^[·•\s]+/, '')
        .trim();
      const countryParts = rawCountry.split(/\s*[•·]\s*/);
      const country = (countryParts[0] || rawCountry).slice(0, 80);
      const dateLabel = (
        stripHtml(findElementByClass(card.innerHtml, 'review-date-txt')?.innerHtml) ||
        (countryParts[1] ? countryParts[1].replace(/^Reviewed\s+/i, '').trim() : '')
      ).slice(0, 60);
      const title = stripHtml(findElementByClass(card.innerHtml, 'review-heading-title')?.innerHtml).slice(0, 200);
      const bodyWrap = findElementByClass(card.innerHtml, 'review-body-text');
      const content = stripHtml(
        findElementByClass(card.innerHtml, 'review-text-content')?.innerHtml ||
          (bodyWrap ? bodyWrap.innerHtml.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] : '')
      ).slice(0, 2500);
      const guidedEl = findElementByClass(card.innerHtml, 'guided-by-tag');
      const guideName = stripHtml(
        guidedEl?.innerHtml.match(/<strong[^>]*>([\s\S]*?)<\/strong>/i)?.[1] ||
          guidedEl?.innerHtml.replace(/^\s*Guided by\s*/i, '')
      ).slice(0, 120);
      const voteBtn = findElementByClass(card.innerHtml, 'helpful-vote-btn');
      const helpfulVotes = Number(getAttr(voteBtn?.openTag, 'data-votes') || 0) || 0;

      if (authorName && title && content) {
        customerReviews.push({
          authorName,
          country,
          dateLabel,
          title,
          content,
          guideName,
          helpfulVotes: Math.max(0, Math.min(9999, helpfulVotes)),
        });
      }
    }
  }

  // Related Treks (You might also like)
  const yml = String(ymlHtml || '');
  const ymlEyebrow = (stripHtml(findElementByClass(yml, 'yml-pill-tag')?.innerHtml) || 'MORE ADVENTURES').slice(0, 60);
  const ymlHeading = (stripHtml(findElementByClass(yml, 'yml-title')?.innerHtml) || 'You might also like').slice(0, 160);
  const ymlSubtitle = stripHtml(findElementByClass(yml, 'yml-subtitle')?.innerHtml).slice(0, 400);

  const relatedTreks = [];
  for (const card of findAllElementsByClass(yml, 'yml-card').slice(0, 6)) {
    const href = getAttr(card.openTag, 'href');
    const cleanHref = href.split(/[?#]/)[0].replace(/\/+$/, '');
    const relSlug = cleanHref.split('/').pop() || '';
    const title = stripHtml(findElementByClass(card.innerHtml, 'yml-card-title')?.innerHtml).slice(0, 200);
    const badge = stripHtml(findElementByClass(card.innerHtml, 'yml-card-badge')?.innerHtml).slice(0, 80);
    const ratingText =
      stripHtml(findElementByClass(card.innerHtml, 'yml-rating-text')?.innerHtml).slice(0, 60) || '5 · 18 reviews';
    const priceRaw = stripHtml(findElementByClass(card.innerHtml, 'yml-card-price')?.innerHtml)
      .replace(/^Starting from\s*/i, '')
      .trim();
    const imgMatch = card.innerHtml.match(/<img\b[^>]*>/i);
    const imgSrcRaw = imgMatch ? getAttr(imgMatch[0], 'src') : '';

    if (relSlug && title) {
      relatedTreks.push({
        slug: relSlug.slice(0, 160),
        title,
        badge,
        priceText: priceRaw.slice(0, 60),
        ratingText,
        imageSrc: (imgSrcRaw ? resolveImageUrl(imgSrcRaw) : '').slice(0, 500),
      });
    }
  }

  const cleanRegion = regionName || 'Nepal Himalayas';
  return {
    heading,
    subheading,
    statsSummary,
    averageScore,
    platformCounts: {
      google: statsSummary,
      tripadvisor: '380 Verified Reviews',
      trustpilot: '250 Verified Reviews',
      sourceforge: '120 Verified Reviews',
    },
    videoReviews,
    customerReviews,
    regionReturnTitle: `Explore More in ${cleanRegion} & Prepare for Nepal`.slice(0, 220),
    regionReturnSubtitle:
      'Compare regional itineraries, browse all 39 trek routes, or review essential gear, insurance & medical guides.',
    ymlEyebrow,
    ymlHeading,
    ymlSubtitle,
    relatedTreks,
  };
}

function normalizeFaqCategory(rawCat) {
  const c = String(rawCat || 'general').toLowerCase().trim();
  if (c === 'lodging') return 'accommodation';
  if (c === 'safety') return 'health';
  if (c === 'payment' || c === 'booking') return 'payments';
  if (c === 'route' || c === 'routes' || c === 'planning') return 'general';
  if (c === 'gear') return 'equipment';
  return c || 'general';
}

function extractFaqs(faqsHtml) {
  const html = String(faqsHtml || '');
  const heading = stripHtml(findElementByClass(html, 'faq-section-accent-title')?.innerHtml).slice(0, 220);
  const items = [];
  const seenQuestions = new Set();

  const catBlocks = findAllElementsByClass(html, 'faq-category-content');
  for (const catBlock of catBlocks) {
    const rawCatId = getAttr(catBlock.openTag, 'id').replace(/^faq-cat-/i, '');
    const category = normalizeFaqCategory(rawCatId);

    for (const itemEl of findAllElementsByClass(catBlock.innerHtml, 'faq-item')) {
      const question = stripHtml(findElementByClass(itemEl.innerHtml, 'faq-question-title')?.innerHtml).slice(0, 500);
      const answerEl = findElementByClass(itemEl.innerHtml, 'faq-item-answer');
      const answer = (answerEl ? stripHtmlParagraphs(answerEl.innerHtml) : '').slice(0, 5000);
      const key = question.toLowerCase();
      if (question.length >= 5 && answer.length >= 5 && !seenQuestions.has(key)) {
        seenQuestions.add(key);
        items.push({
          question,
          answer,
          category,
          isFeatured: items.length < 2,
          status: PublicationStatus.PUBLISHED,
        });
      }
    }
  }

  return {
    faqsSection: {
      heading,
      intro: '',
    },
    faqs: items.slice(0, 100),
  };
}

function buildSectionsData(data, facts, regionName, resolveImageUrl) {
  const sec = data.sections || {};
  const overviewData = extractOverviewData(sec.overviewHtml);
  const incExcData = extractIncExc(sec.includesHtml);
  const itineraryData = extractItineraries(sec.itineraryHtml, resolveImageUrl);
  const bookingDates = extractBookingDates(sec.datesHtml);
  const packingList = extractPackingList(sec.packingHtml);
  const practicalDetails = extractPracticalDetails(sec.detailsHtml);
  const reviews = extractReviewsAndYml(sec.reviewsHtml, data.ymlHtml, regionName, resolveImageUrl);
  const { faqsSection, faqs } = extractFaqs(sec.faqsHtml);

  const sidebarBullets = [
    decodeEntities(data.sidebar?.featureLeadText || 'Trek Leading by well trained Team'),
    'Hassle-Free & Instant Booking',
    '100% Customers Satisfaction',
    'Reasonable Price & Best Service',
    'No Hidden Cost & Secure Payment',
  ];

  const sectionsData = {
    hero: {
      regionPill: decodeEntities(data.hero?.regionPill || '').slice(0, 160),
      introMoreText: stripHtmlParagraphs(data.hero?.introMoreHtml || '').slice(0, 3000),
      badgeTitle: decodeEntities(data.hero?.badgeTitle || "Travelers' Choice").slice(0, 120),
      badgeSubtitle: decodeEntities(data.hero?.badgeSubtitle || 'Best of the Best 2026').slice(0, 120),
      tripAdvisorRating: '5.0',
      tripAdvisorReviews: '123',
      googleRating: '5.0',
      googleReviews: '169',
      galleryUrls: Array.isArray(data.hero?.gallery)
        ? data.hero.gallery
            .slice(0, 12)
            .map((g) => ({
              src: resolveImageUrl(g.src).slice(0, 500),
              alt: decodeEntities(stripHtml(g.alt)).slice(0, 255),
            }))
            .filter((g) => g.src)
        : [],
    },
    tripFactsExtra: {
      heading: 'Key Trip Facts',
      destinationLabel: String(facts.destination || 'Nepal').slice(0, 120),
      activityLabel: String(facts.activity || 'Trekking').slice(0, 120),
      trekRegion: String(facts['trek region'] || regionName || '').slice(0, 160),
      packageStartPoint: String(facts['package start point'] || 'Kathmandu').slice(0, 160),
      packageEndPoint: String(facts['package end point'] || 'Kathmandu').slice(0, 160),
    },
    sidebar: {
      ribbonText: decodeEntities(data.sidebar?.ribbonText || 'BEST SELLER').slice(0, 60),
      durationLabel: decodeEntities(
        data.sidebar?.durationLabel || `${Number(data.durationDays) || 10} days trip`
      ).slice(0, 80),
      discountTiers: Array.isArray(data.sidebar?.tiers)
        ? data.sidebar.tiers
            .slice(0, 12)
            .map((t) => ({
              label: stripHtml(t.label).slice(0, 80),
              priceText: stripHtml(t.priceText).slice(0, 80),
              isBest: Boolean(t.isBest),
            }))
            .filter((t) => t.label && t.priceText)
        : [],
      bullets: sidebarBullets,
      whatsappNumber: '+9779849009919',
    },
    overview: {
      overviewHeading: overviewData.overviewHeading,
      expertCtaTitle: overviewData.expertCtaTitle,
      expertCtaSubtitle: overviewData.expertCtaSubtitle,
      expertCtaStatus: overviewData.expertCtaStatus,
      highlightsTitle: overviewData.highlightsTitle,
      highlightsIntro: overviewData.highlightsIntro,
      whyBookTitle: overviewData.whyBookTitle,
      whyBookIntro: overviewData.whyBookIntro,
      whyBookCards: overviewData.whyBookCards,
    },
    itinerary: {
      heading: itineraryData.heading,
      intro: itineraryData.intro,
      dayExtras: itineraryData.dayExtras,
    },
    bookingDates,
    packingList,
    practicalDetails,
    mapAndVisuals: {
      altitudeTitle: stripHtml(sec.altitudeTitle || '').slice(0, 200),
      altitudeIntro:
        'Interactive elevation map showing daily gain and acclimatization stopping points. Switch units below to convert between meters (m) and feet (ft).',
      altitudeRouteInfo: stripHtmlParagraphs(sec.altitudeRouteInfoHtml || '').slice(0, 2000),
      weatherTitle: stripHtml(sec.weatherTitle || '').slice(0, 200),
      weatherIntro:
        'Find out the temperature ranges you will experience along the trail. Toggle between daily variation and monthly averages, and switch units below to convert between Celsius (°C) and Fahrenheit (°F).',
      mapTitle: stripHtml(sec.mapTitle || '').slice(0, 200),
      mapImageSrc: (sec.mapImageSrc ? resolveImageUrl(sec.mapImageSrc) : '').slice(0, 500),
      mapImageAlt: decodeEntities(sec.mapImageAlt || '').slice(0, 255),
    },
    reviews,
    includesExcludes: {
      includesHeading: incExcData.includesHeading,
      excludesHeading: incExcData.excludesHeading,
      includesLeadText: incExcData.includesLeadText,
    },
    faqs: faqsSection,
  };

  return {
    sectionsData,
    fullDescription: overviewData.fullDescription,
    highlights: overviewData.highlights,
    inclusions: incExcData.inclusions,
    exclusions: incExcData.exclusions,
    itineraries: itineraryData.days,
    faqs,
  };
}

async function main() {
  const files = fs
    .readdirSync(TREKS_DIR)
    .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
    .sort();

  const [regions, mediaAssets] = await Promise.all([
    prisma.region.findMany({ select: { id: true, name: true, slug: true } }),
    prisma.mediaAsset.findMany({
      where: { deletedAt: null },
      select: { id: true, cloudinaryPublicId: true, secureUrl: true },
    }),
  ]);

  const regionBySlug = new Map(regions.map((r) => [r.slug, r]));
  const mediaByPubSuffix = new Map();
  const mediaByBasename = new Map();
  for (const asset of mediaAssets) {
    const part = asset.cloudinaryPublicId.split('/').pop();
    if (part) {
      mediaByPubSuffix.set(part, asset);
      const basePart = part.split('--').pop();
      if (basePart && !mediaByBasename.has(basePart)) {
        mediaByBasename.set(basePart, asset);
      }
    }
  }

  const resolveMedia = (src) => {
    const rel = normalizeRelMediaPath(src);
    if (!rel) return null;
    const key = buildPublicIdPart(rel);
    return (
      mediaByPubSuffix.get(key) ||
      mediaByBasename.get(buildPublicIdPart(path.basename(rel))) ||
      null
    );
  };

  const resolveImageUrl = (src) => {
    const s = String(src || '').trim();
    if (!s) return '';
    const hit = resolveMedia(s);
    if (hit?.secureUrl) return hit.secureUrl;
    return s;
  };

  let imported = 0;
  for (let idx = 0; idx < files.length; idx++) {
    const file = files[idx];
    const data = JSON.parse(fs.readFileSync(path.join(TREKS_DIR, file), 'utf8'));
    const slug = data.slug || file.replace(/\.json$/, '');

    const facts = {};
    for (const f of data.tripFacts || []) {
      facts[String(f.label || '').toLowerCase()] = stripHtml(f.valueHtml);
    }

    const regionObj = regionBySlug.get(resolveRegionSlug(slug, data.hero?.regionPill)) ?? null;
    const regionId = regionObj?.id ?? null;
    const regionName = regionObj?.name ?? '';

    const title = decodeEntities(data.hero?.title || data.seo?.title || slug);
    const shortDescriptionRaw = stripHtml(data.hero?.introLeadHtml) || stripHtml(data.seo?.description) || title;
    const shortDescription = shortDescriptionRaw.slice(0, 2000);

    const parsed = buildSectionsData(data, facts, regionName, resolveImageUrl);
    const fullDescription =
      parsed.fullDescription ||
      [shortDescription, stripHtmlParagraphs(data.hero?.introMoreHtml)].filter(Boolean).join('\n\n') ||
      shortDescription;

    const galleryAssets = [];
    const seenGalleryIds = new Set();
    for (const g of data.hero?.gallery || []) {
      const hit = resolveMedia(g.src);
      if (hit && !seenGalleryIds.has(hit.id)) {
        seenGalleryIds.add(hit.id);
        galleryAssets.push({ mediaAssetId: hit.id, caption: decodeEntities(stripHtml(g.alt)).slice(0, 255) || null });
      }
    }
    const featuredImageId = galleryAssets[0]?.mediaAssetId ?? null;
    const ogMediaAsset = resolveMedia(data.seo?.ogImage || data.hero?.gallery?.[0]?.src);

    const groupSize = facts['group size'] || deriveGroupSizeFromTiers(data.sidebar?.tiers);

    const pkg = await prisma.trekkingPackage.upsert({
      where: { slug },
      update: {
        title,
        regionId,
        shortDescription,
        fullDescription,
        durationDays: Number(data.durationDays) || 10,
        priceAmount: parsePriceDecimal(data),
        difficulty: parseDifficulty(facts.difficulty),
        maxAltitudeM: parseAltitudeM(facts['max altitude']),
        bestSeason: facts.season || null,
        groupSize,
        accommodation: facts.accommodation || null,
        transportation: facts.transport || null,
        meals: facts.meals || null,
        startPoint: facts['trek starts'] || null,
        endPoint: facts['trek end at'] || facts['trek ends'] || null,
        altitudeKey: data.altitudeKey || null,
        weatherKey: data.weatherKey || null,
        featuredImageId,
        sectionsData: parsed.sectionsData,
        displayOrder: idx,
      },
      create: {
        title,
        slug,
        regionId,
        shortDescription,
        fullDescription,
        durationDays: Number(data.durationDays) || 10,
        priceAmount: parsePriceDecimal(data),
        currency: 'USD',
        difficulty: parseDifficulty(facts.difficulty),
        maxAltitudeM: parseAltitudeM(facts['max altitude']),
        bestSeason: facts.season || null,
        groupSize,
        accommodation: facts.accommodation || null,
        transportation: facts.transport || null,
        meals: facts.meals || null,
        startPoint: facts['trek starts'] || null,
        endPoint: facts['trek end at'] || facts['trek ends'] || null,
        altitudeKey: data.altitudeKey || null,
        weatherKey: data.weatherKey || null,
        featuredImageId,
        sectionsData: parsed.sectionsData,
        displayOrder: idx,
        status: PublicationStatus.PUBLISHED,
        publishedAt: new Date(),
      },
    });

    const txOps = [
      prisma.trekkingHighlight.deleteMany({ where: { trekkingPackageId: pkg.id } }),
      ...(parsed.highlights.length
        ? [
            prisma.trekkingHighlight.createMany({
              data: parsed.highlights.map((content, i) => ({ trekkingPackageId: pkg.id, content, sortOrder: i })),
            }),
          ]
        : []),
      prisma.trekkingInclusion.deleteMany({ where: { trekkingPackageId: pkg.id } }),
      ...(parsed.inclusions.length
        ? [
            prisma.trekkingInclusion.createMany({
              data: parsed.inclusions.map((content, i) => ({ trekkingPackageId: pkg.id, content, sortOrder: i })),
            }),
          ]
        : []),
      prisma.trekkingExclusion.deleteMany({ where: { trekkingPackageId: pkg.id } }),
      ...(parsed.exclusions.length
        ? [
            prisma.trekkingExclusion.createMany({
              data: parsed.exclusions.map((content, i) => ({ trekkingPackageId: pkg.id, content, sortOrder: i })),
            }),
          ]
        : []),
      prisma.trekkingItinerary.deleteMany({ where: { trekkingPackageId: pkg.id } }),
      ...(parsed.itineraries.length
        ? [
            prisma.trekkingItinerary.createMany({
              data: parsed.itineraries.map((day, i) => ({
                trekkingPackageId: pkg.id,
                dayNumber: day.dayNumber,
                title: day.title,
                description: day.description,
                maxAltitudeM: day.maxAltitudeM,
                walkingHours: day.walkingHours,
                accommodation: day.accommodation,
                meals: day.meals,
                sortOrder: i,
              })),
            }),
          ]
        : []),
      prisma.trekkingGalleryImage.deleteMany({ where: { trekkingPackageId: pkg.id } }),
      ...(galleryAssets.length
        ? [
            prisma.trekkingGalleryImage.createMany({
              data: galleryAssets.map((g, i) => ({
                trekkingPackageId: pkg.id,
                mediaAssetId: g.mediaAssetId,
                caption: g.caption,
                sortOrder: i,
              })),
            }),
          ]
        : []),
      prisma.faq.deleteMany({ where: { trekkingPackageId: pkg.id } }),
      ...(parsed.faqs.length
        ? [
            prisma.faq.createMany({
              data: parsed.faqs.map((f, i) => ({
                trekkingPackageId: pkg.id,
                question: f.question,
                answer: f.answer,
                category: f.category,
                isFeatured: f.isFeatured,
                status: f.status,
                sortOrder: i,
              })),
            }),
          ]
        : []),
    ];
    await prisma.$transaction(txOps);

    if (data.seo) {
      await prisma.seoMetadata.upsert({
        where: {
          entityType_entityId: { entityType: SeoEntityType.TREKKING_PACKAGE, entityId: pkg.id },
        },
        update: {
          metaTitle: data.seo.title ? decodeEntities(data.seo.title).slice(0, 255) : null,
          metaDescription: data.seo.description ? decodeEntities(data.seo.description).slice(0, 500) : null,
          canonicalUrl: data.seo.canonical || null,
          ogTitle: data.seo.ogTitle ? decodeEntities(data.seo.ogTitle).slice(0, 255) : null,
          ogDescription: data.seo.ogDescription ? decodeEntities(data.seo.ogDescription).slice(0, 500) : null,
          ogImageId: ogMediaAsset?.id ?? null,
          ogType: data.seo.ogType || 'article',
          robotsDirective: 'index,follow',
          includeInSitemap: true,
        },
        create: {
          entityType: SeoEntityType.TREKKING_PACKAGE,
          entityId: pkg.id,
          metaTitle: data.seo.title ? decodeEntities(data.seo.title).slice(0, 255) : null,
          metaDescription: data.seo.description ? decodeEntities(data.seo.description).slice(0, 500) : null,
          canonicalUrl: data.seo.canonical || null,
          ogTitle: data.seo.ogTitle ? decodeEntities(data.seo.ogTitle).slice(0, 255) : null,
          ogDescription: data.seo.ogDescription ? decodeEntities(data.seo.ogDescription).slice(0, 500) : null,
          ogImageId: ogMediaAsset?.id ?? null,
          ogType: data.seo.ogType || 'article',
          robotsDirective: 'index,follow',
          includeInSitemap: true,
        },
      });
    }

    imported++;
  }

  console.log(`Successfully imported/updated ${imported} trekking packages with complete structured sections, FAQs, and Cloudinary media.`);
}

main()
  .catch((err) => {
    console.error('Trek import failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
