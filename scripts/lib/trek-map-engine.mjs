/**
 * Reusable Namaste Hiking Trek Cartographic SVG -> PNG Map Engine.
 * Produces crisp 2000x2190 (1000x1095 @ 2x) schematic itinerary maps
 * matching the visual language of images/ebc-map.png.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT_DIR = path.resolve(__dirname, '..', '..');
export const MAPS_OUT_DIR = path.join(ROOT_DIR, 'images', 'maps');
export const LOGO_PNG = path.join(ROOT_DIR, 'images', 'logo.png');

export const PALETTE = {
  NAVY: '#0C2B4E',
  EMERALD: '#047857',
  EMERALD_BRIGHT: '#059669',
  AMBER: '#D97706',
  AMBER_LIGHT: '#F59E0B',
  SLATE_TRAIL: '#94A3B8',
  ROAD_BLUE: '#3B6998',
  SLATE_TEXT: '#475569',
  SLATE_LIGHT: '#64748B',
  LAKE_FILL: '#BAE6FD',
  LAKE_STROKE: '#0284C7',
  MAP_BG: '#FFFFFF',
  NEPAL_FILL: '#E6EDF2',
  NEPAL_STROKE: '#B6C6D4',
};

const {
  NAVY, EMERALD, EMERALD_BRIGHT, AMBER, AMBER_LIGHT,
  SLATE_TRAIL, ROAD_BLUE, SLATE_TEXT, SLATE_LIGHT,
  LAKE_FILL, LAKE_STROKE, MAP_BG, NEPAL_FILL, NEPAL_STROKE,
} = PALETTE;

let cachedLogoUri = null;
export function getLogoDataUri() {
  if (!cachedLogoUri) {
    cachedLogoUri = `data:image/png;base64,${fs.readFileSync(LOGO_PNG).toString('base64')}`;
  }
  return cachedLogoUri;
}

export function findBrowser() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  for (const bin of candidates) {
    if (fs.existsSync(bin)) return bin;
  }
  throw new Error('Could not find Chrome or Microsoft Edge for headless rendering.');
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------- Reusable Cartographic Icons ----------

export function peakIcon(cx, cy, { scale = 1, label = '', alt = '', labelDy = 15, bold = false, hero = false } = {}) {
  const s = scale;
  const w = 22 * s;
  const h = 13 * s;
  const ridge = hero
    ? `<polygon points="${cx},${cy - h} ${cx - w},${cy + h * 0.4} ${cx - w * 0.12},${cy + h * 0.4}" fill="${NAVY}"/>
       <polygon points="${cx},${cy - h} ${cx + w},${cy + h * 0.4} ${cx - w * 0.12},${cy + h * 0.4}" fill="#E2E8F0"/>
       <path d="M ${cx - w},${cy + h * 0.4} L ${cx},${cy - h} L ${cx + w},${cy + h * 0.4} Z" fill="none" stroke="${NAVY}" stroke-width="1.6" stroke-linejoin="round"/>
       <path d="M ${cx - w * 0.42},${cy - h * 0.18} L ${cx - w * 0.12},${cy + h * 0.04} L ${cx + w * 0.18},${cy - h * 0.16} L ${cx + w * 0.44},${cy + h * 0.02}" fill="none" stroke="${NAVY}" stroke-width="1.1" stroke-linejoin="round" opacity="0.65"/>
       <line x1="${cx - w - 3}" y1="${cy + h * 0.4}" x2="${cx + w + 3}" y2="${cy + h * 0.4}" stroke="${NAVY}" stroke-width="1.4" stroke-linecap="round"/>`
    : `<polygon points="${cx},${cy - h} ${cx - w},${cy + h * 0.4} ${cx - w * 0.08},${cy + h * 0.4}" fill="${NAVY}"/>
       <polygon points="${cx},${cy - h} ${cx + w},${cy + h * 0.4} ${cx - w * 0.08},${cy + h * 0.4}" fill="#F1F5F9"/>
       <path d="M ${cx - w},${cy + h * 0.4} L ${cx},${cy - h} L ${cx + w},${cy + h * 0.4} Z" fill="none" stroke="${NAVY}" stroke-width="1.4" stroke-linejoin="round"/>
       <path d="M ${cx - w * 0.36},${cy - h * 0.2} L ${cx},${cy + h * 0.02} L ${cx + w * 0.32},${cy - h * 0.18}" fill="none" stroke="${NAVY}" stroke-width="0.95" stroke-linejoin="round" opacity="0.5"/>`;

  const lblY = cy + h * 0.4 + labelDy;
  const halo = `paint-order="stroke" stroke="#FFFFFF" stroke-width="3.6" stroke-linejoin="round"`;
  const textBlock = label
    ? `<text x="${cx}" y="${lblY}" text-anchor="middle" font-size="${bold ? 13 : 11.8}" font-weight="${bold ? 700 : 600}" fill="${NAVY}" ${halo} font-family="'Segoe UI', Arial, sans-serif">${escapeXml(label)}</text>
       ${alt ? `<text x="${cx}" y="${lblY + 13.5}" text-anchor="middle" font-size="10.2" font-weight="500" fill="${SLATE_TEXT}" ${halo} font-family="'Segoe UI', Arial, sans-serif">${escapeXml(alt)}</text>` : ''}`
    : '';
  return `<g>${ridge}${textBlock}</g>`;
}

export function passIcon(cx, cy, angle = 0) {
  return `<g transform="translate(${cx},${cy}) rotate(${angle})">
    <path d="M -6,-7 Q 0,-1 -6,7" fill="none" stroke="${NAVY}" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M 6,-7 Q 0,-1 6,7" fill="none" stroke="${NAVY}" stroke-width="2.1" stroke-linecap="round"/>
    <line x1="-2.5" y1="-2.5" x2="2.5" y2="-2.5" stroke="${EMERALD_BRIGHT}" stroke-width="1.3" stroke-linecap="round"/>
    <line x1="-2.5" y1="2.5" x2="2.5" y2="2.5" stroke="${EMERALD_BRIGHT}" stroke-width="1.3" stroke-linecap="round"/>
  </g>`;
}

export function planeIcon(cx, cy, angle = 0, scale = 1) {
  return `<g transform="translate(${cx},${cy}) rotate(${angle}) scale(${scale})">
    <path d="M 10,0 L 3,-1.6 L -2.8,-9.5 L -5.2,-9.5 L -2.4,-1.6 L -7.6,-1.1 L -9.6,-4.2 L -11,-4.2 L -9.8,0 L -11,4.2 L -9.6,4.2 L -7.6,1.1 L -2.4,1.6 L -5.2,9.5 L -2.8,9.5 L 3,1.6 Z" fill="${NAVY}" stroke="#FFFFFF" stroke-width="1.4" stroke-linejoin="round" paint-order="stroke"/>
  </g>`;
}

export function heliIcon(cx, cy, angle = 0, scale = 1) {
  return `<g transform="translate(${cx},${cy}) rotate(${angle}) scale(${scale})">
    <line x1="-11" y1="-7.5" x2="11" y2="-7.5" stroke="${NAVY}" stroke-width="1.9" stroke-linecap="round"/>
    <line x1="0" y1="-7.5" x2="0" y2="-3.5" stroke="${NAVY}" stroke-width="1.8"/>
    <ellipse cx="1.5" cy="0" rx="6.8" ry="4.2" fill="${EMERALD}" stroke="#FFFFFF" stroke-width="1.1"/>
    <path d="M 2.5,-2.6 A 4.2,2.8 0 0 1 6.5,0 L 2.5,0 Z" fill="#E0F2FE"/>
    <line x1="-5" y1="0" x2="-12" y2="-1.2" stroke="${NAVY}" stroke-width="2" stroke-linecap="round"/>
    <line x1="-12" y1="-4" x2="-12" y2="1.6" stroke="${NAVY}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M -3,4.2 L -4,7 M 5,4.2 L 6,7 M -6,7 L 8,7" fill="none" stroke="${NAVY}" stroke-width="1.4" stroke-linecap="round"/>
  </g>`;
}

export function roadIcon(cx, cy, scale = 1) {
  return `<g transform="translate(${cx},${cy}) scale(${scale})">
    <rect x="-10" y="-4" width="20" height="8" rx="2" fill="${ROAD_BLUE}" stroke="#FFFFFF" stroke-width="0.9"/>
    <path d="M -6,-4 L -4,-8 L 4,-8 L 6,-4 Z" fill="${ROAD_BLUE}"/>
    <rect x="-3.4" y="-6.8" width="6.8" height="2.6" rx="0.5" fill="#E0F2FE"/>
    <circle cx="-5.5" cy="4.5" r="2.4" fill="${NAVY}" stroke="#FFFFFF" stroke-width="0.8"/>
    <circle cx="5.5" cy="4.5" r="2.4" fill="${NAVY}" stroke="#FFFFFF" stroke-width="0.8"/>
  </g>`;
}

export function hikerIcon(cx, cy, { scale = 0.9, flip = false } = {}) {
  const sx = flip ? -scale : scale;
  return `<g transform="translate(${cx},${cy}) scale(${sx},${scale})" fill="${NAVY}" stroke="${NAVY}">
    <circle cx="0" cy="-14" r="2.7" stroke="none"/>
    <rect x="-7.5" y="-11" width="4.8" height="9.2" rx="1.6" stroke="none"/>
    <path d="M -2.2,-11 L 2.8,-10.5 L 1.6,-1.8 L -3,-1.8 Z" stroke="none"/>
    <path d="M -1.5,-2 L -5.2,8.5 M 0.8,-2 L 5,8.5" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <path d="M 1.2,-8.5 L 6.2,-3.2" stroke-width="2" stroke-linecap="round" fill="none"/>
    <line x1="6.4" y1="-3.4" x2="7.2" y2="8.8" stroke-width="1.3" stroke-linecap="round"/>
  </g>`;
}

export function stupaIcon(cx, cy, scale = 1) {
  return `<g transform="translate(${cx},${cy}) scale(${scale})">
    <line x1="0" y1="-54" x2="0" y2="-45" stroke="${NAVY}" stroke-width="1.8" stroke-linecap="round"/>
    <polygon points="0,-52 -5,-45 5,-45" fill="${AMBER_LIGHT}" stroke="${NAVY}" stroke-width="1"/>
    <path d="M -6.5,-27 L -4.2,-44 L 4.2,-44 L 6.5,-27 Z" fill="${NAVY}"/>
    <line x1="-5.9" y1="-31" x2="5.9" y2="-31" stroke="#FFFFFF" stroke-width="0.9"/>
    <line x1="-5.3" y1="-35.5" x2="5.3" y2="-35.5" stroke="#FFFFFF" stroke-width="0.9"/>
    <line x1="-4.8" y1="-40" x2="4.8" y2="-40" stroke="#FFFFFF" stroke-width="0.9"/>
    <rect x="-8.5" y="-27" width="17" height="8" rx="0.8" fill="#FFFFFF" stroke="${NAVY}" stroke-width="1.5"/>
    <circle cx="-3.6" cy="-23.2" r="1.15" fill="${NAVY}"/>
    <circle cx="3.6" cy="-23.2" r="1.15" fill="${NAVY}"/>
    <path d="M 0,-21.8 L -0.7,-20.2 L 0.7,-20.2" fill="none" stroke="${AMBER}" stroke-width="0.9" stroke-linecap="round"/>
    <path d="M -21,0 A 21,19 0 0 1 21,0 Z" fill="${NAVY}"/>
    <rect x="-25" y="0" width="50" height="5" rx="0.8" fill="${NAVY}"/>
    <rect x="-29" y="5" width="58" height="5.5" rx="0.8" fill="#FFFFFF" stroke="${NAVY}" stroke-width="1.6"/>
    <rect x="-32" y="10.5" width="64" height="5" rx="1" fill="${NAVY}"/>
    <path d="M -4,-44 Q -17,-20 -26,0" fill="none" stroke="${SLATE_LIGHT}" stroke-width="0.8" stroke-dasharray="2 2"/>
    <path d="M 4,-44 Q 17,-20 26,0" fill="none" stroke="${SLATE_LIGHT}" stroke-width="0.8" stroke-dasharray="2 2"/>
  </g>`;
}

export function templeIcon(cx, cy, scale = 1) {
  return `<g transform="translate(${cx},${cy}) scale(${scale})">
    <line x1="0" y1="-22" x2="0" y2="-16" stroke="${NAVY}" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="0" cy="-22.5" r="1.8" fill="${AMBER_LIGHT}" stroke="${NAVY}" stroke-width="0.8"/>
    <polygon points="0,-17 -11,-9 11,-9" fill="${EMERALD}" stroke="${NAVY}" stroke-width="1.1" stroke-linejoin="round"/>
    <polygon points="0,-11 -14,-2 14,-2" fill="${NAVY}" stroke="${NAVY}" stroke-width="0.8" stroke-linejoin="round"/>
    <rect x="-9" y="-2" width="18" height="10" fill="#FFFFFF" stroke="${NAVY}" stroke-width="1.4"/>
    <rect x="-2.6" y="1.5" width="5.2" height="6.5" rx="0.8" fill="${AMBER}"/>
    <line x1="-13" y1="8" x2="13" y2="8" stroke="${NAVY}" stroke-width="1.8" stroke-linecap="round"/>
  </g>`;
}

export function lakeShape(d, { strokeWidth = 1.4 } = {}) {
  return `<path d="${d}" fill="${LAKE_FILL}" stroke="${LAKE_STROKE}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>`;
}

export function pinIcon(cx, cy, { scale = 1, fill = AMBER, halo = false } = {}) {
  const s = scale;
  const ring = halo
    ? `<circle cx="${cx}" cy="${cy - 8 * s}" r="${12.5 * s}" fill="${AMBER_LIGHT}" opacity="0.22"/>`
    : '';
  return `<g>${ring}
    <g transform="translate(${cx},${cy}) scale(${s})">
      <path d="M 0,0 C -2,-4.2 -7.5,-7.6 -7.5,-13.2 A 7.5,7.5 0 1 1 7.5,-13.2 C 7.5,-7.6 2,-4.2 0,0 Z" fill="${fill}" stroke="#FFFFFF" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="0" cy="-13.2" r="2.8" fill="#FFFFFF"/>
    </g>
  </g>`;
}

export function stayBadge(cx, cy, num, { r = 11.8, fontSize = 11.2, fill = EMERALD } = {}) {
  const len = String(num).length;
  const fs = len >= 2 ? fontSize - 1.2 : fontSize;
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="#FFFFFF" stroke-width="2.1"/>
    <text x="${cx}" y="${cy + 0.5}" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="700" fill="#FFFFFF" font-family="'Segoe UI', Arial, sans-serif">${escapeXml(num)}</text>
  </g>`;
}

export function stayCluster(cx, cy, nums, { r = 11.2, spacing = 22.5, layout = 'row' } = {}) {
  const list = Array.isArray(nums) ? nums : [nums];
  if (list.length === 1) return stayBadge(cx, cy, list[0], { r });
  if (layout === 'tri' && list.length === 3) {
    return [
      stayBadge(cx - spacing * 0.48, cy + spacing * 0.38, list[0], { r }),
      stayBadge(cx + spacing * 0.48, cy + spacing * 0.38, list[1], { r }),
      stayBadge(cx, cy - spacing * 0.48, list[2], { r }),
    ].join('\n');
  }
  if (layout === 'grid2' && list.length === 4) {
    return [
      stayBadge(cx - spacing * 0.5, cy - spacing * 0.46, list[0], { r }),
      stayBadge(cx + spacing * 0.5, cy - spacing * 0.46, list[1], { r }),
      stayBadge(cx - spacing * 0.5, cy + spacing * 0.46, list[2], { r }),
      stayBadge(cx + spacing * 0.5, cy + spacing * 0.46, list[3], { r }),
    ].join('\n');
  }
  if (layout === 'col') {
    const startY = cy - ((list.length - 1) * spacing) / 2;
    return list.map((n, i) => stayBadge(cx, startY + i * spacing, n, { r })).join('\n');
  }
  const startX = cx - ((list.length - 1) * spacing) / 2;
  return list.map((n, i) => stayBadge(startX + i * spacing, cy, n, { r })).join('\n');
}

export function textLabel(x, y, name, alt = '', {
  anchor = 'start',
  nameSize = 12.6,
  altSize = 10.6,
  nameWeight = 600,
  gap = 14,
  altFill = SLATE_TEXT,
  nameFill = NAVY,
  letterSpacing = 0,
} = {}) {
  const lsAttr = letterSpacing ? ` letter-spacing="${letterSpacing}"` : '';
  const halo = `paint-order="stroke" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round"`;
  return `<g>
    <text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${nameSize}" font-weight="${nameWeight}" fill="${nameFill}"${lsAttr} ${halo} font-family="'Segoe UI', Arial, sans-serif">${escapeXml(name)}</text>
    ${alt ? `<text x="${x}" y="${y + gap}" text-anchor="${anchor}" font-size="${altSize}" font-weight="500" fill="${altFill}" ${halo} font-family="'Segoe UI', Arial, sans-serif">${escapeXml(alt)}</text>` : ''}
  </g>`;
}

export function mainPath(d, { width = 3.4 } = {}) {
  return `<path d="${d}" fill="none" stroke="${NAVY}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

export function secondaryPath(d, { width = 1.6 } = {}) {
  return `<path d="${d}" fill="none" stroke="${SLATE_TRAIL}" stroke-width="${width}" stroke-dasharray="4.5 4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
}

export function roadPath(d, { width = 2.5 } = {}) {
  return `<path d="${d}" fill="none" stroke="${ROAD_BLUE}" stroke-width="${width}" stroke-dasharray="7 4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
}

export function flightArc(d, { dashed = false, width = 2.9 } = {}) {
  return `<path d="${d}" fill="none" stroke="${NAVY}" stroke-width="${width}"${dashed ? ' stroke-dasharray="6 4"' : ''} stroke-linecap="round"/>`;
}

// ---------- Nepal Inset Map with Dynamic Region Highlight ----------

const NEPAL_REGIONS = {
  KHUMBU: { label: 'KHUMBU', cx: 192, cy: 84, poly: 'M 183,76 L 198,74 L 204,88 L 198,101 L 184,99 L 178,86 Z' },
  ROLWALING: { label: 'ROLWALING', cx: 171, cy: 82, poly: 'M 163,75 L 178,75 L 181,88 L 174,97 L 161,93 L 159,82 Z' },
  MAKALU: { label: 'MAKALU', cx: 209, cy: 85, poly: 'M 200,74 L 216,74 L 222,87 L 215,99 L 202,97 L 198,85 Z' },
  KANCHENJUNGA: { label: 'KANCHENJUNGA', cx: 229, cy: 88, poly: 'M 220,76 L 236,80 L 241,94 L 234,104 L 222,102 L 218,89 Z' },
  LANGTANG: { label: 'LANGTANG', cx: 147, cy: 76, poly: 'M 138,67 L 154,68 L 159,80 L 151,90 L 138,87 L 135,76 Z' },
  'GANESH HIMAL': { label: 'GANESH HIMAL', cx: 132, cy: 72, poly: 'M 123,63 L 139,65 L 143,78 L 136,86 L 122,83 L 120,72 Z' },
  MANASLU: { label: 'MANASLU', cx: 118, cy: 65, poly: 'M 108,55 L 125,58 L 130,72 L 121,81 L 108,77 L 105,65 Z' },
  ANNAPURNA: { label: 'ANNAPURNA', cx: 99, cy: 59, poly: 'M 88,48 L 106,52 L 111,66 L 102,75 L 88,71 L 85,58 Z' },
  MUSTANG: { label: 'MUSTANG', cx: 88, cy: 48, poly: 'M 79,40 L 95,43 L 99,55 L 91,63 L 78,60 L 76,49 Z' },
  DHAULAGIRI: { label: 'DHAULAGIRI', cx: 74, cy: 52, poly: 'M 64,41 L 82,45 L 85,58 L 76,68 L 63,63 L 61,51 Z' },
  RARA: { label: 'RARA / JUMLA', cx: 48, cy: 36, poly: 'M 36,24 L 56,28 L 61,42 L 50,51 L 36,46 L 34,34 Z' },
};

export function nepalInset(tx, ty, regionKey = 'KHUMBU') {
  const r = NEPAL_REGIONS[regionKey] || NEPAL_REGIONS.KHUMBU;
  const lx = Math.max(46, Math.min(204, r.cx));
  return `<g transform="translate(${tx},${ty})">
    <rect x="-12" y="-12" width="268" height="164" rx="12" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1"/>
    <path d="M 10,20 L 22,10 L 34,16 L 44,26 L 60,34 L 78,42 L 96,46 L 116,56 L 134,62 L 152,68 L 168,74 L 182,74 L 198,72 L 214,72 L 228,74 L 238,80 L 243,95 L 241,110 L 235,121 L 224,124 L 210,124 L 196,122 L 182,118 L 166,116 L 148,113 L 130,108 L 112,103 L 94,97 L 76,90 L 60,84 L 44,78 L 28,71 L 16,60 L 9,46 L 8,32 Z"
      fill="${NEPAL_FILL}" stroke="${NEPAL_STROKE}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="${r.poly}" fill="${EMERALD}" stroke="#FFFFFF" stroke-width="1.2" stroke-linejoin="round"/>
    <circle cx="${r.cx}" cy="${r.cy}" r="2.7" fill="#FFFFFF"/>
    <circle cx="${r.cx}" cy="${r.cy}" r="1.4" fill="${AMBER}"/>
    <line x1="${r.cx}" y1="${Math.max(18, r.cy - 29)}" x2="${r.cx}" y2="${r.cy - 13}" stroke="${EMERALD}" stroke-width="1.7" stroke-linecap="round"/>
    <polyline points="${r.cx - 4.2},${r.cy - 17.2} ${r.cx},${r.cy - 12.5} ${r.cx + 4.2},${r.cy - 17.2}" fill="none" stroke="${EMERALD}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="${lx}" y="${Math.max(11, r.cy - 34)}" text-anchor="middle" font-size="8.8" font-weight="700" fill="${EMERALD}" letter-spacing="0.5" paint-order="stroke" stroke="#F8FAFC" stroke-width="3" font-family="'Segoe UI', Arial, sans-serif">${escapeXml(r.label)}</text>
    <text x="122" y="138" text-anchor="middle" font-size="13.5" font-weight="700" fill="${NAVY}" letter-spacing="2.2" font-family="'Bahnschrift', 'Segoe UI', Arial, sans-serif">NEPAL</text>
  </g>`;
}

// ---------- Dynamic Legend Builder ----------

function buildLegendSvg({
  season = 'Mar–May, Sep–Nov',
  mainTrail = true,
  secondaryTrail = true,
  road = false,
  flight = false,
  helicopter = false,
  pass = false,
  peak = true,
  lake = false,
  overnight = true,
  landmark = true,
} = {}) {
  const rows = [];
  if (season) {
    rows.push({ label: 'Best Season', draw: (y) => `<text x="172" y="${y}" font-size="11.6" font-weight="700" fill="${EMERALD}" font-family="'Segoe UI', Arial, sans-serif">${escapeXml(season)}</text>` });
  }
  if (mainTrail) {
    rows.push({ label: 'Main Trekking Route', draw: (y) => `<line x1="172" y1="${y - 4}" x2="222" y2="${y - 4}" stroke="${NAVY}" stroke-width="3.2" stroke-linecap="round"/>` });
  }
  if (secondaryTrail) {
    rows.push({ label: 'Secondary Trail', draw: (y) => `<line x1="172" y1="${y - 4}" x2="222" y2="${y - 4}" stroke="${SLATE_TRAIL}" stroke-width="1.8" stroke-dasharray="4 4" stroke-linecap="round"/>` });
  }
  if (road) {
    rows.push({ label: 'Overland Drive', draw: (y) => `<line x1="172" y1="${y - 4}" x2="206" y2="${y - 4}" stroke="${ROAD_BLUE}" stroke-width="2.4" stroke-dasharray="6 3.5" stroke-linecap="round"/>${roadIcon(219, y - 4, 0.7)}` });
  }
  if (flight) {
    rows.push({ label: 'Scenic Flight', draw: (y) => `${planeIcon(186, y - 4, -18, 0.82)}` });
  }
  if (helicopter) {
    rows.push({ label: 'Helicopter Flight', draw: (y) => `${heliIcon(188, y - 4, 0, 0.82)}` });
  }
  if (pass) {
    rows.push({ label: 'Mountain Pass', draw: (y) => `${passIcon(186, y - 4, 0)}` });
  }
  if (lake) {
    rows.push({ label: 'Alpine Lake', draw: (y) => `<ellipse cx="186" cy="${y - 4}" rx="11" ry="5.5" fill="${LAKE_FILL}" stroke="${LAKE_STROKE}" stroke-width="1.3"/>` });
  }
  if (peak) {
    rows.push({ label: 'Peak', draw: (y) => `${peakIcon(186, y - 1, { scale: 0.54 })}` });
  }
  if (overnight) {
    rows.push({ label: 'Overnight Stay', draw: (y) => `<circle cx="186" cy="${y - 4}" r="7.2" fill="${EMERALD}" stroke="#FFFFFF" stroke-width="1.5"/><text x="200" y="${y}" font-size="10.2" font-weight="500" fill="${SLATE_LIGHT}" font-family="'Segoe UI', Arial, sans-serif">(Day Number)</text>` });
  }
  if (landmark) {
    rows.push({ label: 'Viewpoint / Highlight', draw: (y) => `${pinIcon(186, y + 3, { scale: 0.7, fill: AMBER })}` });
  }

  return `<g transform="translate(46, 118)">
    ${rows.map((row, i) => {
      const y = i * 21;
      return `<text x="158" y="${y}" text-anchor="end" font-size="11.6" font-weight="500" fill="${SLATE_TEXT}" font-family="'Segoe UI', Arial, sans-serif">${escapeXml(row.label)}</text>${row.draw(y)}`;
    }).join('\n    ')}
  </g>`;
}

// ---------- Assemble Full Map SVG ----------

export function buildTrekMapSvg(spec) {
  const logoUri = getLogoDataUri();
  const titleFontSize = spec.title.length > 36 ? 21.5 : spec.title.length > 30 ? 24 : 26.5;
  const insetX = spec.insetX ?? 694;
  const insetY = spec.insetY ?? 712;
  const insetHtml = spec.hideInset ? '' : nepalInset(insetX, insetY, spec.regionKey);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1095" width="1000" height="1095">
  <defs>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="1.5" stdDeviation="2" flood-color="#0C2B4E" flood-opacity="0.10"/>
    </filter>
  </defs>

  <rect x="0" y="0" width="1000" height="1095" fill="${MAP_BG}"/>
  <rect x="18" y="18" width="964" height="1059" rx="14" fill="none" stroke="#E2E8F0" stroke-width="1"/>

  <g transform="translate(495, 650)" opacity="0.026" pointer-events="none">
    <text x="0" y="-12" text-anchor="middle" font-size="64" font-weight="800" fill="${NAVY}" letter-spacing="6" font-family="'Bahnschrift', 'Segoe UI', Arial, sans-serif">NAMASTE</text>
    <text x="0" y="34" text-anchor="middle" font-size="30" font-weight="700" fill="${NAVY}" letter-spacing="10" font-family="'Bahnschrift', 'Segoe UI', Arial, sans-serif">HIKING TREK</text>
  </g>

  <g transform="translate(920, 128)" opacity="0.72">
    <circle cx="0" cy="0" r="18" fill="none" stroke="#CBD5E1" stroke-width="1"/>
    <polygon points="0,-16 -3.8,-2 0,-5 3.8,-2" fill="${NAVY}"/>
    <polygon points="0,16 -3.8,2 0,5 3.8,2" fill="#CBD5E1"/>
    <line x1="-14" y1="0" x2="14" y2="0" stroke="#CBD5E1" stroke-width="0.9"/>
    <text x="0" y="-21" text-anchor="middle" font-size="9.5" font-weight="700" fill="${NAVY}" font-family="'Segoe UI', Arial, sans-serif">N</text>
  </g>

  <g transform="translate(744, 42)">
    <rect x="0" y="0" width="208" height="46" rx="10" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1"/>
    <image href="${logoUri}" x="8" y="5" width="36" height="36" preserveAspectRatio="xMidYMid meet"/>
    <text x="51" y="21" font-size="12.5" font-weight="700" fill="${NAVY}" font-family="'Segoe UI', Arial, sans-serif">Namaste Hiking Trek</text>
    <text x="51" y="35.5" font-size="9.8" font-weight="500" fill="${SLATE_LIGHT}" font-family="'Segoe UI', Arial, sans-serif">namastehikingtrek.com</text>
  </g>

  <g>
    <text x="46" y="72" font-size="${titleFontSize}" font-weight="700" fill="${NAVY}" letter-spacing="0.4" font-family="'Bahnschrift', 'Segoe UI', Arial, sans-serif">${escapeXml(spec.title)}</text>
    <rect x="46" y="83" width="56" height="3.5" rx="2" fill="${EMERALD_BRIGHT}"/>
    <text x="112" y="88.5" font-size="11" font-weight="600" fill="${SLATE_LIGHT}" letter-spacing="0.5" font-family="'Segoe UI', Arial, sans-serif">${escapeXml(spec.subtitle)}</text>
  </g>

  ${buildLegendSvg(spec.legend)}

  ${insetHtml}

  ${spec.body}

  <text x="46" y="1068" font-size="9.2" font-weight="500" fill="#94A3B8" font-family="'Segoe UI', Arial, sans-serif">${escapeXml(spec.disclaimer || 'Schematic itinerary map (not to scale) • Elevations are approximate')}</text>
</svg>`;
}

// ---------- Headless Browser Batch Renderer ----------

export function renderSvgToPng(svg, outputPng, browser, { width = 1000, height = 1095, scale = 2 } = {}) {
  fs.mkdirSync(path.dirname(outputPng), { recursive: true });
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nht-map-'));
  const tmpHtml = path.join(tmpDir, 'map.html');
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><style>*{box-sizing:border-box;margin:0;padding:0;}html,body{width:${width}px;height:${height}px;overflow:hidden;background:#ffffff;}svg{display:block;width:${width}px;height:${height}px;}</style></head><body>${svg}</body></html>`;
  fs.writeFileSync(tmpHtml, html, 'utf8');
  try {
    execFileSync(
      browser,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--hide-scrollbars',
        `--window-size=${width},${height}`,
        `--force-device-scale-factor=${scale}`,
        `--screenshot=${outputPng}`,
        `file:///${tmpHtml.replace(/\\/g, '/')}`,
      ],
      { stdio: 'pipe', timeout: 45000 }
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  return fs.statSync(outputPng).size;
}

export function renderMaps(specs, { only = null, outDir = MAPS_OUT_DIR } = {}) {
  const browser = findBrowser();
  const filtered = only
    ? specs.filter(s => only.has(s.slug))
    : specs;
  const rendered = [];
  for (const spec of filtered) {
    const outPng = path.join(outDir, `${spec.slug}-map.png`);
    const svg = buildTrekMapSvg(spec);
    const bytes = renderSvgToPng(svg, outPng, browser, { width: 1000, height: 1095, scale: 2 });
    console.log(`  OK  ${spec.slug}-map.png (${(bytes / 1024).toFixed(1)} KB)`);
    rendered.push(outPng);
  }
  return rendered;
}

export function renderContactSheets(pngPaths, waveName, scratchDir) {
  fs.mkdirSync(scratchDir, { recursive: true });
  const browser = findBrowser();
  const sheets = [];
  for (let i = 0; i < pngPaths.length; i += 4) {
    const chunk = pngPaths.slice(i, i + 4);
    const sheetIdx = Math.floor(i / 4) + 1;
    const sheetPath = path.join(scratchDir, `qa-${waveName}-${sheetIdx}.png`);
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nht-qa-'));
    const tmpHtml = path.join(tmpDir, 'sheet.html');
    const cols = chunk.length === 1 ? 1 : 2;
    const rows = Math.ceil(chunk.length / 2);
    const cw = 800;
    const ch = 876;
    const totalW = cols * cw + (cols + 1) * 16;
    const totalH = rows * (ch + 32) + (rows + 1) * 16;
    const cells = chunk.map(p => {
      const label = path.basename(p, '.png');
      const uri = `file:///${p.replace(/\\/g, '/')}`;
      return `<div class="cell"><div class="lbl">${label}</div><img src="${uri}" width="${cw}" height="${ch}"></div>`;
    }).join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>
      *{box-sizing:border-box;margin:0;padding:0;}
      body{background:#e2e8f0;padding:16px;font-family:'Segoe UI',Arial,sans-serif;}
      .grid{display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:16px;}
      .cell{background:#fff;border-radius:10px;overflow:hidden;border:2px solid #94a3b8;}
      .lbl{background:#0C2B4E;color:#fff;font-size:15px;font-weight:700;padding:6px 12px;height:32px;}
      img{display:block;width:${cw}px;height:${ch}px;object-fit:contain;background:#fff;}
    </style></head><body><div class="grid">${cells}</div></body></html>`;
    fs.writeFileSync(tmpHtml, html, 'utf8');
    try {
      execFileSync(
        browser,
        [
          '--headless=new',
          '--disable-gpu',
          '--no-sandbox',
          '--hide-scrollbars',
          `--window-size=${totalW},${totalH}`,
          `--screenshot=${sheetPath}`,
          `file:///${tmpHtml.replace(/\\/g, '/')}`,
        ],
        { stdio: 'pipe', timeout: 45000 }
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
    console.log(`  QA  ${sheetPath}`);
    sheets.push(sheetPath);
  }
  return sheets;
}

export function parseOnlyArg(argv = process.argv.slice(2)) {
  const idx = argv.indexOf('--only');
  if (idx !== -1 && argv[idx + 1]) {
    return new Set(argv[idx + 1].split(',').map(s => s.trim()).filter(Boolean));
  }
  return null;
}
