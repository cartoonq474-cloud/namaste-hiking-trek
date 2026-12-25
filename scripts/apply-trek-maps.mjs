#!/usr/bin/env node
/**
 * Wires generated route maps (images/maps/<slug>-map.png) into
 * treks/<slug>.html (#section-map) and data/treks/<slug>.json.
 *
 * Usage:
 *   node scripts/apply-trek-maps.mjs --slugs slug1,slug2
 *   node scripts/apply-trek-maps.mjs --all
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const TREKS_DIR = path.join(ROOT_DIR, 'treks');
const DATA_DIR = path.join(ROOT_DIR, 'data', 'treks');
const MAPS_DIR = path.join(ROOT_DIR, 'images', 'maps');

function escapeAttr(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildMapCardHtml(slug, alt, version = 1) {
  const src = `../images/maps/${slug}-map.png?v=${version}`;
  const dlSrc = `../images/maps/${slug}-map.png`;
  return `<div style="position: relative; background: white; border-radius: var(--radius-md); border: 1px solid var(--color-neutral-100); box-shadow: none; overflow: hidden; margin-bottom: 35px;">
              <img src="${src}" alt="${escapeAttr(alt)}" width="1000" height="1095" loading="lazy" style="display: block; width: 100%; height: auto; border-radius: var(--radius-md);">
              <div style="position: absolute; bottom: 18px; right: 18px; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: flex-end;">
                <a href="${src}" target="_blank" rel="noopener" style="display: inline-flex; align-items: center; background: #ffffff; color: var(--color-neutral-900); font-weight: 700; font-size: 0.82rem; padding: 8px 16px; border-radius: 30px; border: 1px solid var(--color-neutral-200); text-decoration: none; box-shadow: 0 4px 12px rgba(0,0,0,0.12); transition: all 0.2s ease;" onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 16px rgba(0,0,0,0.18)';" onmouseout="this.style.transform='none'; this.style.boxShadow='0 4px 12px rgba(0,0,0,0.12)';">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>
                  View the map
                </a>
                <a href="${dlSrc}" download="${slug}-map.png" style="display: inline-flex; align-items: center; background: #047857; color: #ffffff; font-weight: 700; font-size: 0.82rem; padding: 8px 16px; border-radius: 30px; text-decoration: none; box-shadow: none; transition: background 0.2s ease, transform 0.2s ease;" onmouseover="this.style.background='#065f46'; this.style.transform='translateY(-2px)';" onmouseout="this.style.background='#047857'; this.style.transform='none';">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                  Download
                </a>
              </div>
            </div>`;
}

function getTitleAndAlt(slug, html) {
  const h1 = (html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [, slug])[1]
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const dur = (html.match(/id="dual-calendar-mount"[^>]*data-duration="(\d+)"/i) || [, ''])[1];
  const daySuffix = dur && !new RegExp(`\\b${dur}\\s*days?\\b`, 'i').test(h1) ? ` (${dur} Days)` : '';
  return `${h1}${daySuffix} Route Map — Detailed Day-by-Day Itinerary & Elevations`;
}

function applyOne(slug, version = 1) {
  const mapPath = path.join(MAPS_DIR, `${slug}-map.png`);
  if (!fs.existsSync(mapPath)) {
    throw new Error(`Missing generated map PNG: ${mapPath}`);
  }
  const htmlPath = path.join(TREKS_DIR, `${slug}.html`);
  if (!fs.existsSync(htmlPath)) {
    throw new Error(`Missing trek HTML: ${htmlPath}`);
  }
  const rawHtml = fs.readFileSync(htmlPath, 'utf8');
  const secMatch = rawHtml.match(/<section\b[^>]*\bid="section-map"[^>]*>([\s\S]*?)<\/section>/i);
  if (!secMatch) {
    throw new Error(`#section-map not found in ${slug}.html`);
  }
  const secFull = secMatch[0];
  const inner = secMatch[1];
  const titleWrapMatch = inner.match(/<div\b[^>]*class="details-title-wrapper"[^>]*>[\s\S]*?<\/div>\s*<\/div>/i);
  if (!titleWrapMatch) {
    throw new Error(`.details-title-wrapper not found in #section-map of ${slug}.html`);
  }
  const alt = getTitleAndAlt(slug, rawHtml);
  const newCard = buildMapCardHtml(slug, alt, version);
  const usesCRLF = rawHtml.includes('\r\n');
  const nl = usesCRLF ? '\r\n' : '\n';
  const normalizedCard = newCard.replace(/\n/g, nl);
  const newSec = `<section id="section-map" class="trek-detail-section">${nl}            ${titleWrapMatch[0]}${nl}            ${normalizedCard}${nl}          </section>`;
  const updatedHtml = rawHtml.replace(secFull, () => newSec);
  fs.writeFileSync(htmlPath, updatedHtml, 'utf8');

  const jsonPath = path.join(DATA_DIR, `${slug}.json`);
  if (fs.existsSync(jsonPath)) {
    const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    if (data.sections) {
      data.sections.mapImageSrc = `../images/maps/${slug}-map.png`;
      data.sections.mapImageAlt = alt;
      fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
    }
  }
  console.log(`  WIRED  ${slug} -> images/maps/${slug}-map.png`);
}

function main() {
  const args = process.argv.slice(2);
  let slugs = [];
  const vIdx = args.indexOf('--v');
  const version = vIdx !== -1 && args[vIdx + 1] ? parseInt(args[vIdx + 1], 10) || 1 : 1;

  if (args.includes('--all')) {
    slugs = fs.readdirSync(MAPS_DIR)
      .filter(f => f.endsWith('-map.png'))
      .map(f => f.replace(/-map\.png$/, ''))
      .sort();
  } else {
    const sIdx = args.indexOf('--slugs');
    if (sIdx !== -1 && args[sIdx + 1]) {
      slugs = args[sIdx + 1].split(',').map(s => s.trim()).filter(Boolean);
    }
  }
  if (!slugs.length) {
    console.error('Usage: node scripts/apply-trek-maps.mjs --slugs a,b | --all [--v 1]');
    process.exit(1);
  }
  for (const slug of slugs) applyOne(slug, version);
  console.log(`Done: wired ${slugs.length} trek map(s).`);
}

main();
