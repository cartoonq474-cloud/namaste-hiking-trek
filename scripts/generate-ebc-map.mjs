#!/usr/bin/env node
/**
 * Generates the crisp, full-route Namaste Hiking Trek
 * "Everest Base Camp Trek — 14 Days" itinerary map at images/ebc-map.png.
 *
 * Uses inline SVG inside a temporary HTML wrapper rendered by headless
 * Chrome (fallback: Microsoft Edge) at 2x device scale for sharp retina output.
 *
 * Usage:
 *   node scripts/generate-ebc-map.mjs
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PNG = path.join(ROOT_DIR, 'images', 'ebc-map.png');
const LOGO_PNG = path.join(ROOT_DIR, 'images', 'logo.png');

// Brand palette
const NAVY = '#0C2B4E';
const NAVY_MID = '#1B3F6B';
const EMERALD = '#047857';
const EMERALD_BRIGHT = '#059669';
const AMBER = '#D97706';
const AMBER_LIGHT = '#F59E0B';
const SLATE_TRAIL = '#94A3B8';
const SLATE_TEXT = '#475569';
const SLATE_LIGHT = '#64748B';
const MAP_BG = '#FFFFFF';
const NEPAL_FILL = '#E6EDF2';
const NEPAL_STROKE = '#B6C6D4';

function findBrowser() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  for (const bin of candidates) {
    if (fs.existsSync(bin)) return bin;
  }
  throw new Error('Could not find Chrome or Microsoft Edge for headless SVG rendering.');
}

// ---------- Reusable SVG Icon Helpers ----------

function peakIcon(cx, cy, { scale = 1, label = '', alt = '', labelDy = 18, bold = false, hero = false } = {}) {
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
  const halo = `paint-order="stroke" stroke="#FFFFFF" stroke-width="3.5" stroke-linejoin="round"`;
  const textBlock = label
    ? `<text x="${cx}" y="${lblY}" text-anchor="middle" font-size="${bold ? 13 : 12}" font-weight="${bold ? 700 : 600}" fill="${NAVY}" ${halo} font-family="'Segoe UI', Arial, sans-serif">${label}</text>
       ${alt ? `<text x="${cx}" y="${lblY + 14}" text-anchor="middle" font-size="10.5" font-weight="500" fill="${SLATE_TEXT}" ${halo} font-family="'Segoe UI', Arial, sans-serif">${alt}</text>` : ''}`
    : '';
  return `<g>${ridge}${textBlock}</g>`;
}

function passIcon(cx, cy, angle = 0) {
  return `<g transform="translate(${cx},${cy}) rotate(${angle})">
    <path d="M -6,-7 Q 0,-1 -6,7" fill="none" stroke="${NAVY}" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M 6,-7 Q 0,-1 6,7" fill="none" stroke="${NAVY}" stroke-width="2.1" stroke-linecap="round"/>
    <line x1="-2.5" y1="-2.5" x2="2.5" y2="-2.5" stroke="${EMERALD_BRIGHT}" stroke-width="1.3" stroke-linecap="round"/>
    <line x1="-2.5" y1="2.5" x2="2.5" y2="2.5" stroke="${EMERALD_BRIGHT}" stroke-width="1.3" stroke-linecap="round"/>
  </g>`;
}

function planeIcon(cx, cy, angle = 0, scale = 1) {
  return `<g transform="translate(${cx},${cy}) rotate(${angle}) scale(${scale})">
    <path d="M 10,0 L 3,-1.6 L -2.8,-9.5 L -5.2,-9.5 L -2.4,-1.6 L -7.6,-1.1 L -9.6,-4.2 L -11,-4.2 L -9.8,0 L -11,4.2 L -9.6,4.2 L -7.6,1.1 L -2.4,1.6 L -5.2,9.5 L -2.8,9.5 L 3,1.6 Z" fill="${NAVY}" stroke="#FFFFFF" stroke-width="1.4" stroke-linejoin="round" paint-order="stroke"/>
  </g>`;
}

function hikerIcon(cx, cy, { scale = 1, flip = false } = {}) {
  const sx = flip ? -scale : scale;
  return `<g transform="translate(${cx},${cy}) scale(${sx},${scale})" fill="${NAVY}" stroke="${NAVY}">
    <!-- Head -->
    <circle cx="0" cy="-14" r="2.7" stroke="none"/>
    <!-- Backpack -->
    <rect x="-7.5" y="-11" width="4.8" height="9.2" rx="1.6" stroke="none"/>
    <!-- Torso -->
    <path d="M -2.2,-11 L 2.8,-10.5 L 1.6,-1.8 L -3,-1.8 Z" stroke="none"/>
    <!-- Legs -->
    <path d="M -1.5,-2 L -5.2,8.5 M 0.8,-2 L 5,8.5" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <!-- Arm + Trekking Pole -->
    <path d="M 1.2,-8.5 L 6.2,-3.2" stroke-width="2" stroke-linecap="round" fill="none"/>
    <line x1="6.4" y1="-3.4" x2="7.2" y2="8.8" stroke-width="1.3" stroke-linecap="round"/>
    <!-- Back foot accent -->
    <circle cx="7.1" cy="6.8" r="0.9" stroke="none"/>
  </g>`;
}

function stupaIcon(cx, cy) {
  return `<g transform="translate(${cx},${cy})">
    <!-- Spire tip & umbrella -->
    <line x1="0" y1="-54" x2="0" y2="-45" stroke="${NAVY}" stroke-width="1.8" stroke-linecap="round"/>
    <polygon points="0,-52 -5,-45 5,-45" fill="${AMBER_LIGHT}" stroke="${NAVY}" stroke-width="1"/>
    <!-- 13 stepped rings (Harmika spire) -->
    <path d="M -6.5,-27 L -4.2,-44 L 4.2,-44 L 6.5,-27 Z" fill="${NAVY}"/>
    <line x1="-5.9" y1="-31" x2="5.9" y2="-31" stroke="#FFFFFF" stroke-width="0.9"/>
    <line x1="-5.3" y1="-35.5" x2="5.3" y2="-35.5" stroke="#FFFFFF" stroke-width="0.9"/>
    <line x1="-4.8" y1="-40" x2="4.8" y2="-40" stroke="#FFFFFF" stroke-width="0.9"/>
    <!-- Harmika box with wisdom eyes -->
    <rect x="-8.5" y="-27" width="17" height="8" rx="0.8" fill="#FFFFFF" stroke="${NAVY}" stroke-width="1.5"/>
    <circle cx="-3.6" cy="-23.2" r="1.15" fill="${NAVY}"/>
    <circle cx="3.6" cy="-23.2" r="1.15" fill="${NAVY}"/>
    <path d="M -5.2,-24.6 Q -3.6,-25.8 -2,-24.6 M 2,-24.6 Q 3.6,-25.8 5.2,-24.6" fill="none" stroke="${NAVY}" stroke-width="0.8"/>
    <path d="M 0,-21.8 L -0.7,-20.2 L 0.7,-20.2" fill="none" stroke="${AMBER}" stroke-width="0.9" stroke-linecap="round"/>
    <!-- Dome -->
    <path d="M -21,0 A 21,19 0 0 1 21,0 Z" fill="${NAVY}"/>
    <path d="M -21,-2 L 21,-2" stroke="#FFFFFF" stroke-width="1" opacity="0.25"/>
    <!-- Stepped Plinth Base -->
    <rect x="-25" y="0" width="50" height="5" rx="0.8" fill="${NAVY}"/>
    <rect x="-29" y="5" width="58" height="5.5" rx="0.8" fill="#FFFFFF" stroke="${NAVY}" stroke-width="1.6"/>
    <rect x="-32" y="10.5" width="64" height="5" rx="1" fill="${NAVY}"/>
    <!-- Subtle prayer flag drapes -->
    <path d="M -4,-44 Q -17,-20 -26,0" fill="none" stroke="${SLATE_LIGHT}" stroke-width="0.8" stroke-dasharray="2 2"/>
    <path d="M 4,-44 Q 17,-20 26,0" fill="none" stroke="${SLATE_LIGHT}" stroke-width="0.8" stroke-dasharray="2 2"/>
  </g>`;
}

function pinIcon(cx, cy, { scale = 1, fill = AMBER, halo = false } = {}) {
  const s = scale;
  const ring = halo
    ? `<circle cx="${cx}" cy="${cy - 8 * s}" r="${12.5 * s}" fill="${AMBER_LIGHT}" opacity="0.2"/>`
    : '';
  return `<g>${ring}
    <g transform="translate(${cx},${cy}) scale(${s})">
      <path d="M 0,0 C -2,-4.2 -7.5,-7.6 -7.5,-13.2 A 7.5,7.5 0 1 1 7.5,-13.2 C 7.5,-7.6 2,-4.2 0,0 Z" fill="${fill}" stroke="#FFFFFF" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="0" cy="-13.2" r="2.8" fill="#FFFFFF"/>
    </g>
  </g>`;
}

function stayBadge(cx, cy, num, { r = 12.2, fontSize = 11.5 } = {}) {
  const fs = String(num).length > 1 ? fontSize - 1 : fontSize;
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${EMERALD}" stroke="#FFFFFF" stroke-width="2.2"/>
    <text x="${cx}" y="${cy + 0.6}" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="700" fill="#FFFFFF" font-family="'Segoe UI', Arial, sans-serif">${num}</text>
  </g>`;
}

function textLabel(x, y, name, alt, { anchor = 'start', nameSize = 13, altSize = 11, nameWeight = 600, gap = 14.5, altFill = SLATE_TEXT, nameFill = NAVY, letterSpacing = 0 } = {}) {
  const lsAttr = letterSpacing ? ` letter-spacing="${letterSpacing}"` : '';
  const halo = `paint-order="stroke" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round"`;
  return `<g>
    <text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${nameSize}" font-weight="${nameWeight}" fill="${nameFill}"${lsAttr} ${halo} font-family="'Segoe UI', Arial, sans-serif">${name}</text>
    ${alt ? `<text x="${x}" y="${y + gap}" text-anchor="${anchor}" font-size="${altSize}" font-weight="500" fill="${altFill}" ${halo} font-family="'Segoe UI', Arial, sans-serif">${alt}</text>` : ''}
  </g>`;
}

function nepalInset(tx, ty) {
  // Recognizable simplified polygon of Nepal + Solukhumbu/Khumbu region highlight
  return `<g transform="translate(${tx},${ty})">
    <!-- Subtle card backdrop -->
    <rect x="-12" y="-12" width="272" height="172" rx="12" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1"/>
    <!-- Nepal outline (refined silhouette) -->
    <path d="M 10,20 L 22,10 L 34,16 L 44,26 L 60,34 L 78,42 L 96,46 L 116,56 L 134,62 L 152,68 L 168,74 L 182,74 L 198,72 L 214,72 L 228,74 L 238,80 L 243,95 L 241,110 L 235,121 L 224,124 L 210,124 L 196,122 L 182,118 L 166,116 L 148,113 L 130,108 L 112,103 L 94,97 L 76,90 L 60,84 L 44,78 L 28,71 L 16,60 L 9,46 L 8,32 Z"
      fill="${NEPAL_FILL}" stroke="${NEPAL_STROKE}" stroke-width="1.6" stroke-linejoin="round"/>
    <!-- Everest / Solukhumbu Region highlight -->
    <path d="M 183,76 L 198,74 L 204,88 L 198,101 L 184,99 L 178,86 Z"
      fill="${EMERALD}" stroke="#FFFFFF" stroke-width="1.2" stroke-linejoin="round"/>
    <!-- Subtle pulse dot on Khumbu -->
    <circle cx="192" cy="83" r="2.8" fill="#FFFFFF"/>
    <circle cx="192" cy="83" r="1.4" fill="${AMBER}"/>
    <!-- Pointer arrow to Everest region -->
    <line x1="192" y1="54" x2="192" y2="70" stroke="${EMERALD}" stroke-width="1.8" stroke-linecap="round"/>
    <polyline points="187.5,65.5 192,70.5 196.5,65.5" fill="none" stroke="${EMERALD}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="192" y="48" text-anchor="middle" font-size="9.5" font-weight="700" fill="${EMERALD}" letter-spacing="0.6" font-family="'Segoe UI', Arial, sans-serif">KHUMBU</text>
    <!-- NEPAL caption -->
    <text x="124" y="143" text-anchor="middle" font-size="14" font-weight="700" fill="${NAVY}" letter-spacing="2.2" font-family="'Bahnschrift', 'Segoe UI', Arial, sans-serif">NEPAL</text>
  </g>`;
}

// ---------- Build Full SVG ----------

function buildSvg(logoDataUri) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1095" width="1000" height="1095">
  <defs>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="1.5" stdDeviation="2" flood-color="#0C2B4E" flood-opacity="0.10"/>
    </filter>
  </defs>

  <!-- Crisp White Canvas -->
  <rect x="0" y="0" width="1000" height="1095" fill="${MAP_BG}"/>

  <!-- Subtle Hairline Outer Frame -->
  <rect x="18" y="18" width="964" height="1059" rx="14" fill="none" stroke="#E2E8F0" stroke-width="1"/>

  <!-- Subtle Centered Brand Watermark -->
  <g transform="translate(495, 650)" opacity="0.028" pointer-events="none">
    <text x="0" y="-12" text-anchor="middle" font-size="64" font-weight="800" fill="${NAVY}" letter-spacing="6" font-family="'Bahnschrift', 'Segoe UI', Arial, sans-serif">NAMASTE</text>
    <text x="0" y="34" text-anchor="middle" font-size="30" font-weight="700" fill="${NAVY}" letter-spacing="10" font-family="'Bahnschrift', 'Segoe UI', Arial, sans-serif">HIKING TREK</text>
  </g>

  <!-- Subtle Compass Rose (Top Right under brand badge) -->
  <g transform="translate(920, 128)" opacity="0.72">
    <circle cx="0" cy="0" r="18" fill="none" stroke="#CBD5E1" stroke-width="1"/>
    <polygon points="0,-16 -3.8,-2 0,-5 3.8,-2" fill="${NAVY}"/>
    <polygon points="0,16 -3.8,2 0,5 3.8,2" fill="#CBD5E1"/>
    <line x1="-14" y1="0" x2="14" y2="0" stroke="#CBD5E1" stroke-width="0.9"/>
    <text x="0" y="-21" text-anchor="middle" font-size="9.5" font-weight="700" fill="${NAVY}" font-family="'Segoe UI', Arial, sans-serif">N</text>
  </g>

  <!-- Top-Right Brand Badge (keeps bottom-right clear for page buttons) -->
  <g transform="translate(744, 42)">
    <rect x="0" y="0" width="208" height="46" rx="10" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1"/>
    <image href="${logoDataUri}" x="8" y="5" width="36" height="36" preserveAspectRatio="xMidYMid meet"/>
    <text x="51" y="21" font-size="12.5" font-weight="700" fill="${NAVY}" font-family="'Segoe UI', Arial, sans-serif">Namaste Hiking Trek</text>
    <text x="51" y="35.5" font-size="9.8" font-weight="500" fill="${SLATE_LIGHT}" font-family="'Segoe UI', Arial, sans-serif">namastehikingtrek.com</text>
  </g>

  <!-- Header Title -->
  <g>
    <text x="48" y="72" font-size="27" font-weight="700" fill="${NAVY}" letter-spacing="0.4" font-family="'Bahnschrift', 'Segoe UI', Arial, sans-serif">EVEREST BASE CAMP TREK — 14 DAYS</text>
    <rect x="48" y="83" width="56" height="3.5" rx="2" fill="${EMERALD_BRIGHT}"/>
    <text x="114" y="88.5" font-size="11" font-weight="600" fill="${SLATE_LIGHT}" letter-spacing="0.5" font-family="'Segoe UI', Arial, sans-serif">KHUMBU VALLEY • SAGARMATHA NATIONAL PARK</text>
  </g>

  <!-- Legend (Top-Left) -->
  <g transform="translate(48, 118)">
    <!-- Row 1: Best Season -->
    <text x="164" y="0" text-anchor="end" font-size="12" font-weight="500" fill="${SLATE_TEXT}" font-family="'Segoe UI', Arial, sans-serif">Best Season</text>
    <text x="178" y="0" font-size="12" font-weight="700" fill="${EMERALD}" font-family="'Segoe UI', Arial, sans-serif">Mar–May, Sep–Nov</text>

    <!-- Row 2: Main Trekking Route -->
    <text x="164" y="22" text-anchor="end" font-size="12" font-weight="500" fill="${SLATE_TEXT}" font-family="'Segoe UI', Arial, sans-serif">Main Trekking Route</text>
    <line x1="178" y1="18" x2="230" y2="18" stroke="${NAVY}" stroke-width="3.2" stroke-linecap="round"/>

    <!-- Row 3: Secondary Trekking Route -->
    <text x="164" y="44" text-anchor="end" font-size="12" font-weight="500" fill="${SLATE_TEXT}" font-family="'Segoe UI', Arial, sans-serif">Secondary Trekking Route</text>
    <line x1="178" y1="40" x2="230" y2="40" stroke="${SLATE_TRAIL}" stroke-width="1.8" stroke-dasharray="4 4" stroke-linecap="round"/>

    <!-- Row 4: Mountain Pass -->
    <text x="164" y="66" text-anchor="end" font-size="12" font-weight="500" fill="${SLATE_TEXT}" font-family="'Segoe UI', Arial, sans-serif">Mountain Pass</text>
    ${passIcon(192, 62, 0)}

    <!-- Row 5: Flight -->
    <text x="164" y="88" text-anchor="end" font-size="12" font-weight="500" fill="${SLATE_TEXT}" font-family="'Segoe UI', Arial, sans-serif">Flight</text>
    ${planeIcon(192, 84, -18, 0.85)}

    <!-- Row 6: Peak -->
    <text x="164" y="110" text-anchor="end" font-size="12" font-weight="500" fill="${SLATE_TEXT}" font-family="'Segoe UI', Arial, sans-serif">Peak</text>
    ${peakIcon(192, 107, { scale: 0.56 })}

    <!-- Row 7: Overnight Stay -->
    <text x="164" y="132" text-anchor="end" font-size="12" font-weight="500" fill="${SLATE_TEXT}" font-family="'Segoe UI', Arial, sans-serif">Overnight Stay</text>
    <circle cx="192" cy="128" r="7.5" fill="${EMERALD}" stroke="#FFFFFF" stroke-width="1.5"/>
    <text x="206" y="132" font-size="10.5" font-weight="500" fill="${SLATE_LIGHT}" font-family="'Segoe UI', Arial, sans-serif">(Day Number)</text>

    <!-- Row 8: Viewpoint / Landmark -->
    <text x="164" y="154" text-anchor="end" font-size="12" font-weight="500" fill="${SLATE_TEXT}" font-family="'Segoe UI', Arial, sans-serif">Viewpoint / Landmark</text>
    ${pinIcon(192, 157, { scale: 0.72, fill: AMBER })}
  </g>

  <!-- Nepal Inset Map (Right Lower-Mid) -->
  ${nepalInset(690, 692)}

  <!-- ==================== SECONDARY DASHED ROUTES ==================== -->
  <g fill="none" stroke="${SLATE_TRAIL}" stroke-width="1.6" stroke-dasharray="4.5 4.5" stroke-linecap="round" stroke-linejoin="round">
    <!-- Namche -> Thame -> Renjo La -> Gokyo -->
    <path d="M 382,708 C 352,692 318,684 290,670 C 270,660 250,656 236,642 C 216,620 206,590 218,554 C 232,510 214,478 232,442 C 244,418 258,402 264,378"/>
    <!-- Renjo La -> Gokyo -->
    <path d="M 264,378 C 280,360 302,346 322,344 C 332,343 340,348 348,354"/>
    <!-- Gokyo -> Cho La -> Lobuche (enters cleanly above Lobuche badge 8) -->
    <path d="M 348,354 C 370,370 398,376 420,366 C 430,361 436,356 440,350"/>
    <path d="M 440,350 C 460,334 484,316 510,322 C 538,328 566,336 594,344"/>
    <!-- Kyangjuma -> Dole -> Machhermo -> Gokyo (shifted Dole up to clear Khumjung) -->
    <path d="M 434,672 C 452,638 468,588 456,542 C 446,508 422,492 396,472 C 378,456 368,426 360,398 C 355,380 352,366 348,354"/>
    <!-- Namche acclimatization loop (Syangboche / Khumjung / Hotel Everest View) -->
    <path d="M 392,700 C 376,684 374,672 382,662 C 388,654 394,648 400,636"/>
    <path d="M 400,636 C 414,642 426,650 434,660 C 438,665 436,670 434,672"/>
    <path d="M 382,662 C 402,658 418,658 434,660"/>
    <!-- Lobuche -> Kongma La -> Dingboche -->
    <path d="M 606,366 C 626,374 646,376 660,382"/>
    <path d="M 660,382 C 676,390 688,410 684,432 C 680,450 676,464 670,474"/>
    <!-- Dingboche -> Nangkartshang Peak acclimatization spur -->
    <path d="M 664,468 C 662,454 662,442 664,430"/>
    <!-- Dingboche -> Chhukung -> Island Peak -->
    <path d="M 678,476 C 708,474 736,466 764,464 C 794,462 820,446 842,424 C 854,412 864,394 872,374"/>
  </g>

  <!-- ==================== MAIN TREKKING ROUTE (Day 2-12) ==================== -->
  <!-- Ascent & Main Trunk -->
  <path d="M 446,1040
           C 442,1022 430,1010 422,994
           C 412,974 416,954 408,934
           C 402,918 394,904 394,884
           C 394,864 416,846 420,828
           C 424,810 400,794 390,776
           C 380,758 380,736 392,718
           C 408,698 424,686 434,672
           C 448,654 470,642 496,634
           C 514,628 528,618 538,602
           C 548,586 558,578 570,568
           C 588,554 606,542 624,524"
        fill="none" stroke="${NAVY}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Split at Imja / Pheriche junction: Ascent to Dingboche (east) -->
  <path d="M 624,524
           C 636,510 652,498 662,480
           C 666,472 652,462 638,452
           C 618,438 602,424 596,406"
        fill="none" stroke="${NAVY}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Descent via Pheriche (west) -->
  <path d="M 596,406
           C 598,426 608,448 614,474
           C 618,494 622,508 624,524"
        fill="none" stroke="${NAVY}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Upper Khumbu: Thukla Junction -> Lobuche -> Gorak Shep -> EBC -->
  <path d="M 596,406
           C 592,388 594,372 600,356
           C 608,334 622,318 626,294
           C 628,282 630,272 634,264
           C 644,244 662,226 678,210
           C 688,200 696,194 704,188"
        fill="none" stroke="${NAVY}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Kala Patthar viewpoint spur from Gorak Shep -->
  <path d="M 634,264 C 628,248 622,236 616,222"
        fill="none" stroke="${NAVY}" stroke-width="2.4" stroke-dasharray="3 2.5" stroke-linecap="round"/>

  <!-- ==================== FLIGHT ARC (Kathmandu <-> Lukla) ==================== -->
  <path d="M 196,1022 C 258,952 360,956 432,1026"
        fill="none" stroke="${NAVY}" stroke-width="3" stroke-linecap="round"/>
  ${planeIcon(206, 1004, -38, 0.98)}
  ${planeIcon(416, 1016, 38, 0.98)}
  <text x="314" y="963" text-anchor="middle" font-size="10.5" font-weight="600" fill="${SLATE_LIGHT}" letter-spacing="0.4" font-family="'Segoe UI', Arial, sans-serif">Scenic Flight</text>

  <!-- ==================== MOUNTAIN PASS ICONS ==================== -->
  ${passIcon(264, 378, 35)}
  ${passIcon(434, 352, -32)}
  ${passIcon(660, 382, 58)}

  <!-- ==================== HIKER SILHOUETTES ==================== -->
  ${hikerIcon(445, 995, { scale: 0.92, flip: false })}
  ${hikerIcon(576, 444, { scale: 0.92, flip: true })}
  ${hikerIcon(696, 238, { scale: 0.92, flip: false })}

  <!-- ==================== KATHMANDU STUPA ==================== -->
  ${stupaIcon(96, 1004)}

  <!-- ==================== PEAKS ==================== -->
  ${peakIcon(612, 138, { scale: 0.98, label: 'Pumori', alt: '7,161m', labelDy: 15 })}
  ${peakIcon(848, 212, { scale: 1.18, label: 'Mt. Everest', alt: '8,848.86m', labelDy: 17, bold: true, hero: true })}
  ${peakIcon(766, 286, { scale: 0.96, label: 'Nuptse', alt: '7,861m', labelDy: 15 })}
  ${peakIcon(896, 290, { scale: 0.98, label: 'Lhotse', alt: '8,516m', labelDy: 15 })}
  ${peakIcon(894, 368, { scale: 0.94, label: 'Island Peak', alt: '6,189m', labelDy: 15 })}
  ${peakIcon(724, 558, { scale: 0.98, label: 'Ama Dablam', alt: '6,812m', labelDy: 15 })}
  ${peakIcon(576, 748, { scale: 0.94, label: 'Thamserku', alt: '6,608m', labelDy: 15 })}
  ${peakIcon(168, 728, { scale: 0.92, label: 'Kongde Ri', alt: '6,187m', labelDy: 15 })}
  ${peakIcon(710, 932, { scale: 0.96, label: 'Mera Peak', alt: '6,476m', labelDy: 15 })}
  ${peakIcon(292, 276, { scale: 0.88, label: 'Gokyo Ri', alt: '5,357m', labelDy: 15 })}

  <!-- ==================== WAYPOINT / VIEWPOINT PINS ==================== -->
  ${pinIcon(704, 188, { scale: 1.25, fill: AMBER, halo: true })}
  ${pinIcon(616, 222, { scale: 1.0, fill: AMBER_LIGHT })}
  ${pinIcon(564, 576, { scale: 0.94, fill: AMBER_LIGHT })}
  ${pinIcon(664, 430, { scale: 0.82, fill: AMBER_LIGHT })}
  ${pinIcon(400, 636, { scale: 0.9, fill: AMBER_LIGHT })}
  ${pinIcon(382, 662, { scale: 0.84, fill: AMBER_LIGHT })}
  ${pinIcon(434, 660, { scale: 0.84, fill: AMBER_LIGHT })}
  ${pinIcon(456, 542, { scale: 0.9, fill: AMBER_LIGHT })}
  ${pinIcon(396, 472, { scale: 0.9, fill: AMBER_LIGHT })}
  ${pinIcon(348, 354, { scale: 0.96, fill: AMBER_LIGHT })}
  ${pinIcon(252, 650, { scale: 0.9, fill: AMBER_LIGHT })}

  <!-- ==================== OVERNIGHT STAY BADGES (Days 1-13) ==================== -->
  <g filter="url(#softShadow)">
    <!-- Kathmandu: Day 1 & Day 13 -->
    ${stayBadge(166, 1036, 1)}
    ${stayBadge(194, 1036, 13)}
    <!-- Lukla: Day 12 -->
    ${stayBadge(446, 1040, 12)}
    <!-- Phakding: Day 2 -->
    ${stayBadge(394, 884, 2)}
    <!-- Namche Bazaar: Days 3, 4, 11 -->
    ${stayBadge(382, 722, 3)}
    ${stayBadge(405, 720, 4)}
    ${stayBadge(392, 699, 11)}
    <!-- Tengboche: Day 5 -->
    ${stayBadge(508, 630, 5)}
    <!-- Dingboche: Days 6, 7 -->
    ${stayBadge(656, 486, 6)}
    ${stayBadge(676, 474, 7)}
    <!-- Pheriche: Day 10 -->
    ${stayBadge(614, 480, 10)}
    <!-- Lobuche: Day 8 -->
    ${stayBadge(598, 358, 8)}
    <!-- Gorak Shep: Day 9 -->
    ${stayBadge(634, 264, 9)}
  </g>

  <!-- ==================== STOP & PASS LABELS ==================== -->
  <!-- Hero Destination: Everest Base Camp -->
  ${textLabel(724, 180, 'EVEREST BASE CAMP', '5,364m', { anchor: 'start', nameSize: 14, altSize: 12, nameWeight: 700, gap: 16, letterSpacing: 0.3 })}

  <!-- Kala Patthar & Gorak Shep -->
  ${textLabel(598, 214, 'Kala Patthar', '5,545m', { anchor: 'end', nameSize: 12.5, altSize: 11 })}
  ${textLabel(615, 266, 'Gorak Shep', '5,164m', { anchor: 'end', nameSize: 13, altSize: 11 })}

  <!-- Lobuche & Passes -->
  ${textLabel(578, 362, 'Lobuche', '4,940m', { anchor: 'end', nameSize: 13, altSize: 11 })}
  ${textLabel(680, 366, 'Kongma La Pass', '5,535m', { anchor: 'start', nameSize: 11.5, altSize: 10.5, nameWeight: 600, gap: 13 })}
  ${textLabel(438, 316, 'Cho La Pass', '5,420m', { anchor: 'middle', nameSize: 11.5, altSize: 10.5, nameWeight: 600, gap: 13 })}
  ${textLabel(246, 376, 'Renjo La Pass', '5,360m', { anchor: 'end', nameSize: 11.5, altSize: 10.5, nameWeight: 600, gap: 13 })}

  <!-- Gokyo Valley -->
  ${textLabel(348, 320, 'Gokyo', '4,790m', { anchor: 'middle', nameSize: 12, altSize: 10.5 })}
  ${textLabel(378, 470, 'Machhermo', '4,470m', { anchor: 'end', nameSize: 11.5, altSize: 10.5 })}
  ${textLabel(440, 540, 'Dole', '4,200m', { anchor: 'end', nameSize: 11.5, altSize: 10.5 })}
  ${textLabel(236, 650, 'Thame', '3,820m', { anchor: 'end', nameSize: 11.5, altSize: 10.5 })}

  <!-- Dingboche, Pheriche, Nangkartshang -->
  ${textLabel(682, 421, 'Nangkartshang Peak', '5,083m', { anchor: 'start', nameSize: 10.2, altSize: 9.5, gap: 12, nameWeight: 600 })}
  ${textLabel(690, 502, 'Dingboche', '4,410m', { anchor: 'start', nameSize: 13, altSize: 11 })}
  ${textLabel(594, 480, 'Pheriche', '4,371m', { anchor: 'end', nameSize: 13, altSize: 11 })}

  <!-- Pangboche & Tengboche -->
  ${textLabel(580, 578, 'Pangboche', '3,930m', { anchor: 'start', nameSize: 12, altSize: 10.5 })}
  ${textLabel(528, 632, 'Tengboche', '3,860m', { anchor: 'start', nameSize: 13, altSize: 11 })}

  <!-- Namche & Acclimatization Villages -->
  ${textLabel(400, 601, 'Khumjung', '3,780m', { anchor: 'middle', nameSize: 11.5, altSize: 10 })}
  ${textLabel(366, 656, 'Syangboche', '3,720m', { anchor: 'end', nameSize: 10.5, altSize: 9.5, gap: 12 })}
  ${textLabel(448, 672, 'Hotel Everest View', '3,880m', { anchor: 'start', nameSize: 10.8, altSize: 9.8, gap: 12.5 })}
  ${textLabel(426, 728, 'Namche Bazaar', '3,440m', { anchor: 'start', nameSize: 13, altSize: 11 })}

  <!-- Phakding, Lukla, Kathmandu -->
  ${textLabel(414, 882, 'Phakding', '2,610m', { anchor: 'start', nameSize: 13, altSize: 11 })}
  ${textLabel(466, 1038, 'Lukla', '2,860m', { anchor: 'start', nameSize: 13, altSize: 11 })}
  ${textLabel(96, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 13, altSize: 11 })}

  <!-- Subtle Bottom-Left Disclaimer (leaves bottom-right completely clear) -->
  <text x="48" y="1068" font-size="9.2" font-weight="500" fill="#94A3B8" font-family="'Segoe UI', Arial, sans-serif">Schematic itinerary map (not to scale) • Elevations are approximate • Day 14: Final Departure from Kathmandu</text>
</svg>`;
}

function main() {
  const logoBytes = fs.readFileSync(LOGO_PNG);
  const logoDataUri = `data:image/png;base64,${logoBytes.toString('base64')}`;
  const svg = buildSvg(logoDataUri);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nht-ebc-map-'));
  const tmpHtml = path.join(tmpDir, 'map.html');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1000px; height: 1095px; overflow: hidden; background: #ffffff; }
  svg { display: block; width: 1000px; height: 1095px; }
</style>
</head>
<body>${svg}</body>
</html>`;

  fs.writeFileSync(tmpHtml, html, 'utf8');

  const browser = findBrowser();
  const fileUrl = `file:///${tmpHtml.replace(/\\/g, '/')}`;

  try {
    execFileSync(
      browser,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--disable-software-rasterizer=false',
        '--hide-scrollbars',
        '--window-size=1000,1095',
        '--force-device-scale-factor=2',
        `--screenshot=${OUTPUT_PNG}`,
        fileUrl,
      ],
      { stdio: 'pipe', timeout: 30000 }
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  const stat = fs.statSync(OUTPUT_PNG);
  console.log(`Generated ${path.relative(ROOT_DIR, OUTPUT_PNG)} (${(stat.size / 1024).toFixed(1)} KB) using ${path.basename(browser)}`);
}

main();
