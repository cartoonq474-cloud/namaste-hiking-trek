#!/usr/bin/env node
/**
 * Compiles the canonical Fixed Departures trek catalog from data/treks/_index.json
 * and data/treks/<slug>.json into js/fixed-departures-data.js.
 *
 * Usage:
 *   node scripts/generate-fixed-departures-catalog.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const TREKS_DIR = path.join(ROOT_DIR, 'data', 'treks');
const INDEX_PATH = path.join(TREKS_DIR, '_index.json');
const OUTPUT_PATH = path.join(ROOT_DIR, 'js', 'fixed-departures-data.js');

const REGIONS = [
  { key: 'everest', label: 'Everest Region', shortLabel: 'Everest' },
  { key: 'annapurna', label: 'Annapurna Region', shortLabel: 'Annapurna' },
  { key: 'manaslu', label: 'Manaslu Region', shortLabel: 'Manaslu' },
  { key: 'langtang', label: 'Langtang & Helambu', shortLabel: 'Langtang' },
  { key: 'mustang', label: 'Mustang Region', shortLabel: 'Mustang' },
  { key: 'peak', label: 'Peak Climbing', shortLabel: 'Peaks' },
  { key: 'remote', label: 'Remote & Wilderness', shortLabel: 'Remote' },
];

const REGION_BY_SLUG = new Map([
  // Everest Region
  ['everest-base-camp-trek', { key: 'everest', label: 'Everest Region' }],
  ['everest-base-camp-luxury-trek', { key: 'everest', label: 'Everest Region' }],
  ['everest-base-camp-with-cho-la-pass-trek', { key: 'everest', label: 'Everest Region' }],
  ['everest-base-camp-via-gokyo-lake-trek', { key: 'everest', label: 'Everest Region' }],
  ['everest-three-high-passes-trek', { key: 'everest', label: 'Everest Region' }],
  ['everest-view-trek', { key: 'everest', label: 'Everest Region' }],
  ['gokyo-lakes-trek', { key: 'everest', label: 'Everest Region' }],
  ['ebc-via-gokyo-lake-and-cho-la-pass-trek', { key: 'everest', label: 'Everest Region' }],
  ['pikey-peak-trek', { key: 'everest', label: 'Everest Region' }],
  ['mera-peak-climbing', { key: 'everest', label: 'Everest Region' }],

  // Annapurna Region
  ['annapurna-base-camp-trek', { key: 'annapurna', label: 'Annapurna Region' }],
  ['annapurna-base-camp-luxury-trek', { key: 'annapurna', label: 'Annapurna Region' }],
  ['annapurna-circuit-trek', { key: 'annapurna', label: 'Annapurna Region' }],
  ['annapurna-circuit-trek-with-tilicho-lake', { key: 'annapurna', label: 'Annapurna Region' }],
  ['tilicho-lake-trek', { key: 'annapurna', label: 'Annapurna Region' }],
  ['annapurna-sanctuary-trek', { key: 'annapurna', label: 'Annapurna Region' }],
  ['ghorepani-poon-hill-trek', { key: 'annapurna', label: 'Annapurna Region' }],
  ['mardi-himal-trek', { key: 'annapurna', label: 'Annapurna Region' }],
  ['khopra-ridge-trek', { key: 'annapurna', label: 'Annapurna Region' }],
  ['mohare-danda-trek', { key: 'annapurna', label: 'Annapurna Region' }],
  ['panchase-trek', { key: 'annapurna', label: 'Annapurna Region' }],
  ['poon-hill-abc-trek', { key: 'annapurna', label: 'Annapurna Region' }],
  ['nar-phu-valley-trek', { key: 'annapurna', label: 'Annapurna Region' }],

  // Manaslu Region
  ['manaslu-circuit-trek', { key: 'manaslu', label: 'Manaslu Region' }],
  ['manaslu-tsum-valley-trek', { key: 'manaslu', label: 'Manaslu Region' }],
  ['tsum-valley-trek', { key: 'manaslu', label: 'Manaslu Region' }],

  // Langtang & Helambu
  ['langtang-valley-trek', { key: 'langtang', label: 'Langtang & Helambu' }],
  ['langtang-gosaikunda-trek', { key: 'langtang', label: 'Langtang & Helambu' }],
  ['gosaikunda-lake-trek', { key: 'langtang', label: 'Langtang & Helambu' }],
  ['helambu-trek', { key: 'langtang', label: 'Langtang & Helambu' }],
  ['tamang-heritage-trail-trek', { key: 'langtang', label: 'Langtang & Helambu' }],

  // Mustang Region
  ['upper-mustang-trek', { key: 'mustang', label: 'Mustang Region' }],
  ['lower-mustang-trek', { key: 'mustang', label: 'Mustang Region' }],

  // Remote & Wilderness
  ['kanchenjunga-base-camp-trek', { key: 'remote', label: 'Remote & Wilderness' }],
  ['makalu-base-camp-trek', { key: 'remote', label: 'Remote & Wilderness' }],
  ['dhaulagiri-circuit-trek', { key: 'remote', label: 'Remote & Wilderness' }],
  ['rolwaling-valley-trek', { key: 'remote', label: 'Remote & Wilderness' }],
  ['rara-lake-trek', { key: 'remote', label: 'Remote & Wilderness' }],
  ['ruby-valley-trek', { key: 'remote', label: 'Remote & Wilderness' }],
]);

const POPULAR_ORDER = [
  'everest-base-camp-trek',
  'annapurna-base-camp-trek',
  ['manaslu-circuit-trek'][0],
  'annapurna-circuit-trek',
  'langtang-valley-trek',
  'ghorepani-poon-hill-trek',
  'mardi-himal-trek',
  'gokyo-lakes-trek',
  'everest-base-camp-with-cho-la-pass-trek',
  'everest-three-high-passes-trek',
  'everest-base-camp-luxury-trek',
  'upper-mustang-trek',
  'mera-peak-climbing',
  'kanchenjunga-base-camp-trek',
];

const POPULAR_CLASSICS = new Set([
  'everest-base-camp-trek',
  'annapurna-base-camp-trek',
  'manaslu-circuit-trek',
  'annapurna-circuit-trek',
  'langtang-valley-trek',
  'ghorepani-poon-hill-trek',
  'mardi-himal-trek',
  'gokyo-lakes-trek',
  'everest-base-camp-luxury-trek',
]);

const RAIN_SHADOW_SLUGS = new Set([
  'upper-mustang-trek',
  'lower-mustang-trek',
  'nar-phu-valley-trek',
  'rara-lake-trek',
]);

const YEAR_ROUND_SLUGS = new Set([
  'ghorepani-poon-hill-trek',
  'mardi-himal-trek',
  'panchase-trek',
  'mohare-danda-trek',
  'helambu-trek',
  'everest-view-trek',
  'pikey-peak-trek',
  'langtang-valley-trek',
  'tamang-heritage-trail-trek',
  'ruby-valley-trek',
]);

const EXPEDITION_SLUGS = new Set([
  'mera-peak-climbing',
  'dhaulagiri-circuit-trek',
  'kanchenjunga-base-camp-trek',
  'makalu-base-camp-trek',
  'rolwaling-valley-trek',
  'everest-three-high-passes-trek',
  'everest-base-camp-with-cho-la-pass-trek',
  'everest-base-camp-via-gokyo-lake-trek',
  'ebc-via-gokyo-lake-and-cho-la-pass-trek',
  'manaslu-tsum-valley-trek',
]);

const TITLE_OVERRIDES = new Map([
  ['tilicho-lake-trek', 'Tilicho Lake & Annapurna Circuit Trek'],
  ['annapurna-circuit-trek-with-tilicho-lake', 'Annapurna Circuit with Tilicho Lake Trek'],
  ['annapurna-base-camp-trek', 'Annapurna Base Camp Trek'],
  ['langtang-gosaikunda-trek', 'Langtang Gosaikunda Trek'],
  ['upper-mustang-trek', 'Upper Mustang Trek'],
  ['gokyo-lakes-trek', 'Gokyo Lakes Trek'],
]);

const ALTITUDE_FALLBACKS = new Map([
  ['annapurna-base-camp-trek', 4130],
]);

function stripHtml(input) {
  return String(input || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&bull;/gi, '•')
    .replace(/&amp;/gi, '&')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanTitle(slug, rawTitle) {
  if (TITLE_OVERRIDES.has(slug)) return TITLE_OVERRIDES.get(slug);
  return stripHtml(rawTitle)
    .replace(/\s*\([^)]*days?[^)]*\)\s*$/i, '')
    .replace(/\s*[-–]\s*\d+\s*days?\s*$/i, '')
    .trim();
}

function parseUsd(text) {
  const cleaned = stripHtml(text);
  const match = cleaned.match(/\$\s*([\d,]+(?:\.\d+)?)/);
  if (!match) return null;
  const value = Math.round(Number(match[1].replace(/,/g, '')));
  return Number.isFinite(value) && value > 0 ? value : null;
}

function extractCompareAtUsd(priceUsd, tiers) {
  if (!Array.isArray(tiers) || !priceUsd) return null;
  // Prefer 2–4 person small-group rate as authentic group-joining comparison
  const smallGroupTier = tiers.find((tier) => /2\s*[–-]\s*[45]|2\s*pax/i.test(stripHtml(tier?.label)));
  const smallGroupPrice = smallGroupTier ? parseUsd(smallGroupTier.priceText) : null;
  if (smallGroupPrice && smallGroupPrice > priceUsd) {
    return smallGroupPrice;
  }

  // Fallback to 1-person solo tier if strictly higher than base group price
  const soloTier = tiers.find((tier) => /1\s*(?:person|pax|\s*[–-]\s*[25])/i.test(stripHtml(tier?.label)));
  const soloPrice = soloTier ? parseUsd(soloTier.priceText) : null;
  if (soloPrice && soloPrice > priceUsd) {
    return soloPrice;
  }

  return null;
}

function normalizeDifficulty(rawDiff) {
  const clean = stripHtml(rawDiff);
  const lower = clean.toLowerCase();
  if (/alpine pd|strenuous|grade 5|grade 4|expedition|demanding high/.test(lower)) {
    return { key: 'strenuous', label: 'Strenuous' };
  }
  if (/challenging/.test(lower)) {
    return { key: 'challenging', label: 'Challenging' };
  }
  if (/easy\s*(?:to|[-–])\s*moderate/.test(lower)) {
    return { key: 'moderate', label: 'Easy to Moderate' };
  }
  if (/\beasy\b/.test(lower)) {
    return { key: 'easy', label: 'Easy' };
  }
  if (/moderate\s*(?:to|[-–])\s*(?:challenging|demanding)/.test(lower)) {
    return { key: 'challenging', label: 'Moderate–Challenging' };
  }
  return { key: 'moderate', label: 'Moderate' };
}

function parseAltitudeM(slug, rawAlt) {
  if (ALTITUDE_FALLBACKS.has(slug)) return ALTITUDE_FALLBACKS.get(slug);
  const clean = stripHtml(rawAlt);
  const match = clean.match(/([\d,]{3,5})\s*m\b/i);
  if (match) {
    const val = Number(match[1].replace(/,/g, ''));
    if (Number.isFinite(val) && val > 500 && val < 9000) return val;
  }
  return null;
}

function resolveScheduleProfile(slug) {
  if (RAIN_SHADOW_SLUGS.has(slug)) return 'rain-shadow';
  if (EXPEDITION_SLUGS.has(slug)) return 'expedition';
  if (POPULAR_CLASSICS.has(slug)) return 'popular-classic';
  if (YEAR_ROUND_SLUGS.has(slug)) return 'year-round';
  return 'classic';
}

function getFact(tripFacts, labelNeedle) {
  if (!Array.isArray(tripFacts)) return '';
  const hit = tripFacts.find((f) => String(f?.label || '').toLowerCase().includes(labelNeedle));
  return hit ? stripHtml(hit.valueHtml) : '';
}

function normalizeCoverImg(rawPath) {
  return String(rawPath || 'images/hero-himalayas.jpg')
    .replace(/^(\.\.\/)+/, '')
    .replace(/^\/+/, '');
}

function main() {
  const indexData = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
  const treks = [];

  for (const entry of indexData.treks) {
    const jsonPath = path.join(TREKS_DIR, `${entry.slug}.json`);
    if (!fs.existsSync(jsonPath)) {
      throw new Error(`Missing trek JSON for slug: ${entry.slug}`);
    }
    const detail = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    const region = REGION_BY_SLUG.get(entry.slug);
    if (!region) {
      throw new Error(`Unmapped region for slug: ${entry.slug}`);
    }

    const durationDays = Number(detail.durationDays) || 0;
    const priceUsd = parseUsd(detail.sidebar?.price || entry.price);
    if (!priceUsd || !durationDays) {
      throw new Error(`Invalid price or duration for ${entry.slug}: price=${priceUsd}, days=${durationDays}`);
    }

    const compareAtUsd = extractCompareAtUsd(priceUsd, detail.sidebar?.tiers);
    const diff = normalizeDifficulty(getFact(detail.tripFacts, 'diff'));
    const maxAltitudeM = parseAltitudeM(entry.slug, getFact(detail.tripFacts, 'alt'));
    const maxAltitudeLabel = maxAltitudeM ? `${maxAltitudeM.toLocaleString('en-US')} m` : 'Variable';
    const seasonRaw = getFact(detail.tripFacts, 'season') || 'Mar–May & Sep–Nov';
    const isPeak = entry.slug === 'mera-peak-climbing';
    const popularIndex = POPULAR_ORDER.indexOf(entry.slug);

    treks.push({
      slug: entry.slug,
      title: cleanTitle(entry.slug, entry.title),
      regionKey: region.key,
      regionLabel: region.label,
      isPeak,
      isPopular: popularIndex !== -1,
      popularRank: popularIndex !== -1 ? popularIndex : 999,
      durationDays,
      priceUsd,
      compareAtUsd,
      difficultyKey: diff.key,
      difficultyLabel: diff.label,
      maxAltitudeM,
      maxAltitudeLabel,
      seasonLabel: seasonRaw,
      scheduleProfile: resolveScheduleProfile(entry.slug),
      coverImg: normalizeCoverImg(entry.coverImg),
      url: `treks/${entry.slug}`,
    });
  }

  treks.sort((a, b) => {
    if (a.popularRank !== b.popularRank) return a.popularRank - b.popularRank;
    return a.title.localeCompare(b.title);
  });

  // Strip internal sort helper
  const cleanedTreks = treks.map(({ popularRank, ...rest }) => rest);

  // Guard against duplicate titles in checkbox list
  const seenTitles = new Map();
  for (const t of cleanedTreks) {
    if (seenTitles.has(t.title)) {
      throw new Error(`Duplicate trek title "${t.title}" for ${seenTitles.get(t.title)} and ${t.slug}`);
    }
    seenTitles.set(t.title, t.slug);
  }

  const output = `/**
 * Auto-generated by scripts/generate-fixed-departures-catalog.mjs
 * Source of truth: data/treks/_index.json & data/treks/*.json (${cleanedTreks.length} canonical packages)
 */

export const FIXED_DEPARTURE_REGIONS = ${JSON.stringify(REGIONS, null, 2)};

export const FIXED_DEPARTURE_TREKS = ${JSON.stringify(cleanedTreks, null, 2)};
`;

  fs.writeFileSync(OUTPUT_PATH, output, 'utf8');
  console.log(`Generated ${cleanedTreks.length} trek records -> ${path.relative(ROOT_DIR, OUTPUT_PATH)}`);
}

main();
