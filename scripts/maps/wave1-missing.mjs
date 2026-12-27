#!/usr/bin/env node
/**
 * Wave 1: 13 Trek Maps Previously Showing Generic Photos
 * - Manaslu (3): manaslu-circuit-trek, manaslu-tsum-valley-trek, tsum-valley-trek
 * - Langtang & Ganesh Himal (6): langtang-valley-trek, langtang-gosaikunda-trek,
 *     gosaikunda-lake-trek, helambu-trek, tamang-heritage-trail-trek, ruby-valley-trek
 * - Remote Circuits & Peaks (4): kanchenjunga-base-camp-trek, makalu-base-camp-trek,
 *     rara-lake-trek, mera-peak-climbing
 */

import {
  peakIcon, passIcon, planeIcon, roadIcon, hikerIcon, stupaIcon, templeIcon,
  lakeShape, pinIcon, stayBadge, stayCluster, textLabel,
  mainPath, secondaryPath, roadPath, flightArc,
  renderMaps, renderContactSheets, parseOnlyArg, PALETTE,
} from '../lib/trek-map-engine.mjs';

const SCRATCH = 'C:/Users/ASUS/.gemini/antigravity/brain/ad07dc4e-0962-4344-8d49-62e5d82ccee3/scratch';
const { AMBER, AMBER_LIGHT, SLATE_LIGHT, ROAD_BLUE } = PALETTE;

export const WAVE1_SPECS = [
  // ==================== 1. MANASLU CIRCUIT TREK (14 Days) ====================
  {
    slug: 'manaslu-circuit-trek',
    title: 'MANASLU CIRCUIT TREK — 14 DAYS',
    subtitle: 'BUDHI GANDAKI VALLEY • LARKYA LA PASS (5,106m)',
    regionKey: 'MANASLU',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, road: true, pass: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 14: Final Departure from Kathmandu',
    body: `
      ${secondaryPath('M 616,650 C 668,616 708,582 748,546 M 446,456 C 424,474 414,492 408,504 M 310,418 C 304,370 318,324 340,290')}
      ${roadPath('M 140,1012 C 254,970 364,956 462,924 C 522,902 560,860 582,812')}
      ${roadPath('M 272,626 C 248,688 220,762 200,828 C 180,896 154,952 134,992')}
      ${roadIcon(378, 948, 0.92)}
      ${roadIcon(222, 768, 0.92)}
      <text x="392" y="972" text-anchor="middle" font-size="10" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Kathmandu – Machha Khola</text>
      <text x="196" y="796" text-anchor="end" font-size="10" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive via Besisahar</text>

      ${mainPath('M 582,812 C 594,772 604,734 612,692 C 618,648 606,598 588,554 C 570,510 538,484 504,462 C 478,446 460,446 446,456 C 430,440 412,422 396,398 C 378,370 368,342 356,310 C 344,282 324,264 300,264 C 276,264 252,276 238,300 C 224,326 236,368 250,414 C 266,466 280,506 286,554 C 288,582 280,606 272,626')}

      ${passIcon(282, 266, 20)}
      ${hikerIcon(594, 594, { scale: 0.88, flip: true })}
      ${hikerIcon(262, 466, { scale: 0.88, flip: false })}
      ${stupaIcon(92, 1004, 0.96)}

      ${peakIcon(434, 526, { scale: 1.15, label: 'Mt. Manaslu', alt: '8,163m', labelDy: 16, bold: true, hero: true })}
      ${peakIcon(496, 626, { scale: 0.9, label: 'Ngadi Chuli', alt: '7,871m', labelDy: 14 })}
      ${peakIcon(440, 720, { scale: 0.94, label: 'Himalchuli', alt: '7,893m', labelDy: 14 })}
      ${peakIcon(496, 206, { scale: 0.9, label: 'Larkya Peak', alt: '6,249m', labelDy: 14 })}
      ${peakIcon(786, 514, { scale: 0.92, label: 'Ganesh Himal', alt: '7,422m', labelDy: 14 })}
      ${peakIcon(142, 424, { scale: 0.92, label: 'Annapurna II', alt: '7,937m', labelDy: 14 })}

      ${lakeShape('M 398,504 C 406,498 418,502 418,510 C 418,516 404,518 398,512 Z')}
      ${pinIcon(408, 506, { scale: 0.86, fill: AMBER_LIGHT })}
      ${textLabel(392, 514, 'Birendra Lake', 'Pungyen Side Hike', { anchor: 'end', nameSize: 10.2, altSize: 9.2, gap: 11.5 })}

      ${textLabel(760, 560, 'Tsum Valley Trail', '(Optional)', { anchor: 'middle', nameSize: 10.2, altSize: 9.2, gap: 11.5, nameFill: SLATE_LIGHT })}

      <g filter="url(#softShadow)">
        ${stayBadge(140, 1026, 13)}
        ${stayBadge(582, 812, 1)}
        ${stayBadge(612, 692, 2)}
        ${stayBadge(588, 554, 3)}
        ${stayBadge(526, 476, 4)}
        ${stayBadge(484, 452, 5)}
        ${stayCluster(446, 422, [6, 7], { r: 11.4, spacing: 24 })}
        ${stayCluster(382, 376, [8, 9], { r: 11.4, spacing: 24 })}
        ${stayBadge(344, 294, 10)}
        ${stayBadge(238, 344, 11)}
        ${stayBadge(272, 626, 12)}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.8, altSize: 10.8 })}
      ${textLabel(602, 808, 'Machha Khola', '900m', { nameSize: 12.4 })}
      ${textLabel(632, 690, 'Jagat', '1,340m', { nameSize: 12.6 })}
      ${textLabel(608, 552, 'Deng', '1,860m', { nameSize: 12.6 })}
      ${textLabel(544, 470, 'Namrung', '2,630m', { nameSize: 12.2 })}
      ${textLabel(500, 426, 'Lho', '3,180m', { nameSize: 12.2 })}
      ${textLabel(446, 396, 'Samagaon', '3,530m', { anchor: 'middle', nameSize: 12.4 })}
      ${textLabel(418, 368, 'Samdo', '3,860m', { nameSize: 12.2 })}
      ${textLabel(364, 292, 'Dharamsala', '4,460m', { nameSize: 12 })}
      ${textLabel(336, 228, 'LARKYA LA PASS', '5,106m', { anchor: 'start', nameSize: 12.4, altSize: 10.6, nameWeight: 700, gap: 14 })}
      ${textLabel(218, 344, 'Bimthang', '3,720m', { anchor: 'end', nameSize: 12.4 })}
      ${textLabel(292, 628, 'Dharapani', '1,860m', { nameSize: 12.6 })}
    `,
  },

  // ==================== 2. MANASLU TSUM VALLEY TREK (21 Days) ====================
  {
    slug: 'manaslu-tsum-valley-trek',
    title: 'MANASLU TSUM VALLEY TREK — 21 DAYS',
    subtitle: 'SACRED TSUM VALLEY • LARKYA LA PASS (5,106m)',
    regionKey: 'MANASLU',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, road: true, pass: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 21: Final Departure from Kathmandu',
    body: `
      ${roadPath('M 192,1014 C 314,974 446,948 532,894 C 556,878 570,850 578,822')}
      ${roadPath('M 278,656 C 242,724 214,772 192,824 C 168,882 146,942 132,988')}
      ${roadIcon(376, 954, 0.9)}
      ${roadIcon(194, 804, 0.9)}
      <text x="380" y="978" text-anchor="middle" font-size="9.8" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Kathmandu – Machha Khola</text>
      <text x="172" y="838" text-anchor="end" font-size="9.8" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Besisahar (D18–19)</text>

      <!-- Main Route: Machha Khola -> Jagat -> Lokpa -> Tsum Valley -> Mu Gompa -> Chumling -> Deng -> Manaslu Circuit -> Dharapani -->
      ${mainPath('M 578,822 C 588,782 598,742 604,704 C 608,672 622,642 642,616 C 668,582 708,554 746,522 C 774,498 804,464 818,418 C 826,388 830,360 822,332')}
      ${mainPath('M 822,332 C 804,368 784,412 758,448 C 728,490 688,526 654,548 C 618,572 586,584 558,566 C 534,548 512,516 492,492 C 470,468 446,456 420,450 C 392,442 368,416 346,382 C 328,354 316,322 296,294 C 276,266 250,256 226,262 C 200,270 182,294 188,334 C 194,376 218,446 238,512 C 254,564 268,610 278,656')}

      ${passIcon(246, 258, 12)}
      ${templeIcon(822, 310, 0.92)}
      ${stupaIcon(88, 1004, 0.92)}

      ${peakIcon(408, 540, { scale: 1.12, label: 'Mt. Manaslu', alt: '8,163m', labelDy: 15, bold: true, hero: true })}
      ${peakIcon(462, 706, { scale: 0.9, label: 'Himalchuli', alt: '7,893m', labelDy: 14 })}
      ${peakIcon(874, 536, { scale: 0.94, label: 'Ganesh Himal', alt: '7,422m', labelDy: 14 })}
      ${peakIcon(668, 300, { scale: 0.88, label: 'Shringi Himal', alt: '7,187m', labelDy: 14 })}
      ${peakIcon(118, 434, { scale: 0.88, label: 'Annapurna II', alt: '7,937m', labelDy: 14 })}

      ${pinIcon(734, 488, { scale: 0.88, fill: AMBER_LIGHT })}
      ${textLabel(724, 464, 'Rachen Gompa', '3,240m', { anchor: 'end', nameSize: 9.8, altSize: 9, gap: 11 })}

      <g filter="url(#softShadow)">
        ${stayCluster(156, 1032, [1, 19, 20], { r: 10.6, spacing: 22.5, layout: 'row' })}
        ${stayBadge(578, 822, 2, { r: 11 })}
        ${stayBadge(604, 704, 3, { r: 11 })}
        ${stayBadge(650, 608, 4, { r: 11 })}
        ${stayBadge(752, 518, 5, { r: 11 })}
        ${stayBadge(808, 418, 6, { r: 11 })}
        ${stayBadge(822, 336, 7, { r: 11 })}
        ${stayBadge(700, 526, 8, { r: 11 })}
        ${stayBadge(558, 566, 9, { r: 11 })}
        ${stayBadge(492, 492, 10, { r: 11 })}
        ${stayBadge(450, 462, 11, { r: 11 })}
        ${stayCluster(412, 424, [12, 13], { r: 10.6, spacing: 22.5 })}
        ${stayBadge(356, 386, 14, { r: 11 })}
        ${stayBadge(306, 310, 15, { r: 11 })}
        ${stayBadge(188, 344, 16, { r: 11 })}
        ${stayBadge(234, 520, 17, { r: 11 })}
        ${stayBadge(278, 656, 18, { r: 11 })}
      </g>

      ${textLabel(88, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.2, altSize: 10.4 })}
      ${textLabel(598, 820, 'Machha Khola', '900m', { nameSize: 12 })}
      ${textLabel(624, 702, 'Jagat', '1,340m', { nameSize: 12 })}
      ${textLabel(670, 616, 'Lokpa', '2,240m', { nameSize: 11.4 })}
      ${textLabel(772, 526, 'Chhokangparo', '3,010m', { nameSize: 11.2 })}
      ${textLabel(828, 418, 'Nile', '3,361m', { nameSize: 11.4 })}
      ${textLabel(844, 326, 'MU GOMPA', '3,700m', { nameSize: 12.4, altSize: 10.6, nameWeight: 700 })}
      ${textLabel(686, 514, 'Chumling', '2,386m', { anchor: 'end', nameSize: 10.8, altSize: 9.6, gap: 12 })}
      ${textLabel(554, 594, 'Deng', '1,860m', { anchor: 'middle', nameSize: 11.6 })}
      ${textLabel(510, 488, 'Namrung', '2,630m', { nameSize: 11.4 })}
      ${textLabel(460, 444, 'Lho', '3,180m', { nameSize: 11.2 })}
      ${textLabel(412, 398, 'Samagaon', '3,530m', { anchor: 'middle', nameSize: 11.8 })}
      ${textLabel(338, 384, 'Samdo', '3,860m', { anchor: 'end', nameSize: 11.4 })}
      ${textLabel(326, 308, 'Dharamsala', '4,460m', { nameSize: 11.2 })}
      ${textLabel(336, 228, 'LARKYA LA PASS', '5,106m', { anchor: 'start', nameSize: 12.4, altSize: 10.6, nameWeight: 700 })}
      ${textLabel(168, 344, 'Bimthang', '3,720m', { anchor: 'end', nameSize: 11.6 })}
      ${textLabel(214, 520, 'Tilije', '2,300m', { anchor: 'end', nameSize: 11.6 })}
      ${textLabel(298, 654, 'Dharapani / Besisahar', '1,860m / 760m', { nameSize: 11.2, altSize: 9.8 })}
    `,
  },

  // ==================== 3. TSUM VALLEY TREK (18 Days) ====================
  {
    slug: 'tsum-valley-trek',
    title: 'TSUM VALLEY TREK — 18 DAYS',
    subtitle: 'HIDDEN HIMALAYAN VALLEY • MU GOMPA (3,700m)',
    regionKey: 'MANASLU',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, road: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 18: Farewell & Departure from Kathmandu',
    body: `
      ${secondaryPath('M 454,650 C 378,602 310,554 256,502')}
      <text x="294" y="542" text-anchor="end" font-size="10" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">To Manaslu Circuit</text>

      ${roadPath('M 192,1014 C 244,984 294,952 336,920 C 362,900 384,880 400,858')}
      ${roadIcon(254, 962, 0.88)}
      <text x="292" y="996" text-anchor="middle" font-size="9.8" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Kathmandu – Arughat – Soti Khola</text>

      ${mainPath('M 400,858 C 414,824 426,796 436,770 C 446,742 454,716 462,690 C 470,664 476,638 492,612 C 512,580 538,550 564,520 C 594,484 622,446 648,408 C 676,368 708,328 742,290 C 768,260 788,236 806,214')}
      ${hikerIcon(536, 550, { scale: 0.86, flip: false })}
      ${templeIcon(806, 186, 1.0)}
      ${stupaIcon(88, 1004, 0.95)}

      ${peakIcon(254, 342, { scale: 1.08, label: 'Mt. Manaslu', alt: '8,163m', labelDy: 15, bold: true })}
      ${peakIcon(316, 488, { scale: 0.9, label: 'Himalchuli', alt: '7,893m', labelDy: 14 })}
      ${peakIcon(574, 240, { scale: 0.9, label: 'Shringi Himal', alt: '7,187m', labelDy: 14 })}
      ${peakIcon(848, 434, { scale: 0.96, label: 'Ganesh Himal', alt: '7,422m', labelDy: 14 })}
      ${peakIcon(668, 594, { scale: 0.9, label: 'Baudha Himal', alt: '6,672m', labelDy: 14 })}

      ${pinIcon(710, 314, { scale: 0.9, fill: AMBER_LIGHT })}
      ${textLabel(692, 300, 'Milarepa Cave', 'Pigeon Cave', { anchor: 'end', nameSize: 10.4, altSize: 9.2, gap: 11.5 })}

      <g filter="url(#softShadow)">
        ${stayCluster(160, 1030, [1, 2, 17], { r: 10.6, spacing: 23, layout: 'row' })}
        ${stayBadge(330, 922, 16, { r: 10.8 })}
        ${stayBadge(400, 858, 3, { r: 10.8 })}
        ${stayBadge(422, 804, 15, { r: 10.6 })}
        ${stayBadge(442, 750, 4, { r: 10.6 })}
        ${stayCluster(462, 692, [5, 14], { r: 10.8, spacing: 23.5 })}
        ${stayCluster(506, 594, [6, 13], { r: 10.8, spacing: 23.5 })}
        ${stayCluster(566, 514, [7, 12], { r: 10.8, spacing: 23.5 })}
        ${stayBadge(634, 430, 8, { r: 10.8 })}
        ${stayBadge(676, 368, 11, { r: 10.8 })}
        ${stayBadge(744, 286, 9, { r: 10.8 })}
        ${stayBadge(806, 218, 10, { r: 11.4 })}
      </g>

      ${textLabel(88, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.6, altSize: 10.8 })}
      ${textLabel(350, 926, 'Arughat Bazar', '608m', { nameSize: 11.6 })}
      ${textLabel(380, 852, 'Soti Khola', '710m', { anchor: 'end', nameSize: 12 })}
      ${textLabel(442, 808, 'Lapubesi', '880m', { nameSize: 11.6 })}
      ${textLabel(462, 752, 'Machha Khola', '900m', { nameSize: 11.8 })}
      ${textLabel(494, 692, 'Jagat', '1,340m', { nameSize: 12.2 })}
      ${textLabel(438, 650, 'Philim', '1,570m', { anchor: 'end', nameSize: 11.2 })}
      ${textLabel(538, 594, 'Lokpa', '2,240m', { nameSize: 12 })}
      ${textLabel(598, 514, 'Chumling', '2,386m', { nameSize: 12.2 })}
      ${textLabel(654, 430, 'Chhokang Paro', '3,010m', { nameSize: 11.8 })}
      ${textLabel(696, 368, 'Rachen Gompa', '3,240m', { nameSize: 11.6 })}
      ${textLabel(764, 288, 'Nile', '3,361m', { nameSize: 12.2 })}
      ${textLabel(806, 250, 'MU GOMPA', '3,700m', { anchor: 'middle', nameSize: 13.4, altSize: 11, nameWeight: 700, gap: 15 })}
    `,
  },

  // ==================== 4. LANGTANG VALLEY TREK (11 Days) ====================
  {
    slug: 'langtang-valley-trek',
    title: 'LANGTANG VALLEY TREK — 11 DAYS',
    subtitle: 'LANGTANG NATIONAL PARK • TSERKO RI (4,984m)',
    regionKey: 'LANGTANG',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, road: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 11: Final Departure from Kathmandu',
    body: `
      ${secondaryPath('M 332,684 C 318,742 328,796 368,842')}
      <text x="394" y="838" font-size="10" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">To Gosaikunda Trail</text>

      ${roadPath('M 192,1004 C 242,922 288,824 316,710')}
      ${roadIcon(260, 868, 0.94)}
      <text x="238" y="878" text-anchor="end" font-size="10" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: 5–6 hrs</text>

      ${mainPath('M 316,710 C 350,646 392,592 446,544 C 504,492 554,442 604,394 C 650,350 692,312 730,276')}
      ${secondaryPath('M 730,276 C 748,244 762,216 774,192')}
      ${secondaryPath('M 730,276 C 712,248 698,228 690,214')}

      ${hikerIcon(516, 466, { scale: 0.9, flip: false })}
      ${templeIcon(730, 248, 0.94)}
      ${stupaIcon(92, 1004, 0.95)}

      ${peakIcon(496, 250, { scale: 1.12, label: 'Langtang Lirung', alt: '7,227m', labelDy: 15, bold: true, hero: true })}
      ${peakIcon(594, 166, { scale: 0.9, label: 'Yala Peak', alt: '5,520m', labelDy: 14 })}
      ${peakIcon(872, 294, { scale: 0.92, label: 'Gangchenpo', alt: '6,387m', labelDy: 14 })}
      ${peakIcon(824, 462, { scale: 0.94, label: 'Dorje Lakpa', alt: '6,966m', labelDy: 14 })}
      ${peakIcon(184, 520, { scale: 0.92, label: 'Ganesh Himal', alt: '7,422m', labelDy: 14 })}

      ${pinIcon(774, 192, { scale: 1.2, fill: AMBER, halo: true })}
      ${pinIcon(690, 214, { scale: 0.88, fill: AMBER_LIGHT })}
      ${textLabel(794, 186, 'TSERKO RI', '4,984m', { nameSize: 13.4, altSize: 11.2, nameWeight: 700 })}
      ${textLabel(674, 228, 'Kyanjin Ri', '4,773m', { anchor: 'end', nameSize: 10.6, altSize: 9.6, gap: 12 })}

      <g filter="url(#softShadow)">
        ${stayCluster(164, 1030, [1, 2, 10], { r: 10.8, spacing: 23.5, layout: 'row' })}
        ${stayCluster(316, 706, [3, 9], { r: 11.4, spacing: 24 })}
        ${stayCluster(454, 540, [4, 8], { r: 11.4, spacing: 24 })}
        ${stayBadge(594, 404, 5)}
        ${stayCluster(730, 282, [6, 7], { r: 11.4, spacing: 24 })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.6, altSize: 10.8 })}
      ${textLabel(282, 694, 'Syabrubesi', '1,450m', { anchor: 'end', nameSize: 12.6 })}
      ${textLabel(422, 526, 'Lama Hotel', '2,480m', { anchor: 'end', nameSize: 12.6 })}
      ${textLabel(574, 396, 'Langtang Village', '3,430m', { anchor: 'end', nameSize: 12.6 })}
      ${textLabel(768, 284, 'Kyanjin Gompa', '3,830m', { nameSize: 12.8 })}
    `,
  },

  // ==================== 5. LANGTANG GOSAIKUNDA TREK (15 Days) ====================
  {
    slug: 'langtang-gosaikunda-trek',
    title: 'LANGTANG GOSAIKUNDA TREK — 15 DAYS',
    subtitle: 'LANGTANG VALLEY • SACRED LAKES • LAUREBINA LA',
    regionKey: 'LANGTANG',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, road: true, pass: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 15: Final Departure from Kathmandu',
    body: `
      ${roadPath('M 148,1000 C 176,888 214,768 258,648')}
      ${roadPath('M 556,954 C 446,984 316,1008 186,1022')}
      ${roadIcon(208, 818, 0.88)}
      ${roadIcon(378, 998, 0.88)}
      <text x="184" y="814" text-anchor="end" font-size="9.6" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive to Syabrubesi</text>
      <text x="380" y="1024" text-anchor="middle" font-size="9.6" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Sundarijal – Kathmandu</text>

      ${mainPath('M 258,648 C 304,568 358,504 422,442 C 492,374 568,318 656,262')}
      ${mainPath('M 656,262 C 580,322 500,384 434,458 C 402,494 378,528 366,574 C 354,616 376,656 420,694 C 460,728 504,742 544,752 C 566,758 584,774 590,796 C 598,828 584,864 570,898 C 562,920 558,938 556,954')}
      ${secondaryPath('M 656,262 C 676,232 692,208 706,188')}

      ${lakeShape('M 488,732 C 504,724 522,728 524,742 C 526,754 508,762 492,756 C 482,752 478,738 488,732 Z')}
      ${lakeShape('M 526,746 C 538,740 550,746 546,756 C 542,764 526,762 526,746 Z')}

      ${passIcon(582, 770, -30)}
      ${templeIcon(656, 234, 0.9)}
      ${stupaIcon(92, 1004, 0.95)}

      ${peakIcon(434, 240, { scale: 1.08, label: 'Langtang Lirung', alt: '7,227m', labelDy: 15, bold: true })}
      ${peakIcon(848, 304, { scale: 0.94, label: 'Dorje Lakpa', alt: '6,966m', labelDy: 14 })}
      ${peakIcon(184, 488, { scale: 0.92, label: 'Ganesh Himal', alt: '7,422m', labelDy: 14 })}

      ${pinIcon(706, 188, { scale: 1.1, fill: AMBER, halo: true })}
      ${textLabel(724, 182, 'Tserko Ri', '4,984m', { nameSize: 12.2, nameWeight: 700 })}

      <g filter="url(#softShadow)">
        ${stayCluster(164, 1030, [1, 14], { r: 11, spacing: 23 })}
        ${stayBadge(258, 648, 2, { r: 11.2 })}
        ${stayCluster(422, 444, [3, 7], { r: 10.8, spacing: 23 })}
        ${stayBadge(536, 352, 4, { r: 11.2 })}
        ${stayCluster(656, 266, [5, 6], { r: 10.8, spacing: 23 })}
        ${stayBadge(366, 578, 8, { r: 11.2 })}
        ${stayBadge(418, 690, 9, { r: 11.2 })}
        ${stayBadge(516, 742, 10, { r: 11.2 })}
        ${stayBadge(594, 804, 11, { r: 11.2 })}
        ${stayBadge(580, 870, 12, { r: 11.2 })}
        ${stayBadge(564, 924, 13, { r: 11.2 })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.4 })}
      ${textLabel(238, 646, 'Syabrubesi', '1,450m', { anchor: 'end', nameSize: 12 })}
      ${textLabel(390, 434, 'Lama Hotel', '2,480m', { anchor: 'end', nameSize: 11.8 })}
      ${textLabel(508, 336, 'Langtang Village', '3,430m', { anchor: 'end', nameSize: 11.8 })}
      ${textLabel(692, 264, 'Kyanjin Gompa', '3,800m', { nameSize: 12.2 })}
      ${textLabel(346, 580, 'Thulo Syabru', '2,210m', { anchor: 'end', nameSize: 11.6 })}
      ${textLabel(398, 694, 'Sing Gompa', '3,330m', { anchor: 'end', nameSize: 11.6 })}
      ${textLabel(516, 706, 'GOSAIKUNDA', '4,380m', { anchor: 'middle', nameSize: 12, altSize: 10.2, nameWeight: 700 })}
      ${textLabel(618, 766, 'Laurebina La', '4,610m', { nameSize: 10.8, altSize: 9.6, gap: 12 })}
      ${textLabel(616, 808, 'Ghopte', '3,530m', { nameSize: 11.2 })}
      ${textLabel(602, 874, 'Kutumsang', '2,470m', { nameSize: 11.2 })}
      ${textLabel(586, 926, 'Chisapani', '2,165m', { nameSize: 11.2 })}
      ${textLabel(556, 982, 'Sundarijal', '1,460m', { anchor: 'middle', nameSize: 10.8, altSize: 9.6 })}
    `,
  },

  // ==================== 6. GOSAIKUNDA LAKE TREK (8 Days) ====================
  {
    slug: 'gosaikunda-lake-trek',
    title: 'GOSAIKUNDA LAKE TREK — 8 DAYS',
    subtitle: 'SACRED ALPINE LAKES • LAUREBINA LA (4,610m)',
    regionKey: 'LANGTANG',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, road: true, pass: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 8: Final Departure from Kathmandu',
    body: `
      ${secondaryPath('M 332,576 C 362,482 418,396 488,332')}
      <text x="412" y="370" text-anchor="end" font-size="10" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">To Langtang Valley</text>

      ${roadPath('M 148,1000 C 192,860 250,712 316,582')}
      ${roadPath('M 556,924 C 446,964 314,1002 186,1022')}
      ${roadIcon(242, 774, 0.92)}
      ${roadIcon(378, 982, 0.9)}
      <text x="220" y="772" text-anchor="end" font-size="10" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: 6 hrs</text>
      <text x="380" y="1008" text-anchor="middle" font-size="10" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Sundarijal – Kathmandu</text>

      ${mainPath('M 316,582 C 360,516 420,468 486,428 C 534,400 578,382 612,374 C 654,366 694,394 692,456 C 690,518 666,574 646,632 C 626,690 606,756 588,828 C 574,874 564,904 556,924')}

      ${lakeShape('M 580,350 C 598,334 624,336 634,358 C 640,374 624,392 602,388 C 580,384 568,364 580,350 Z')}
      ${lakeShape('M 640,368 C 654,358 672,366 670,382 C 668,396 644,396 640,380 Z')}
      ${lakeShape('M 556,374 C 566,368 576,374 574,386 C 570,394 554,390 556,374 Z')}

      ${passIcon(690, 444, -8)}
      ${hikerIcon(516, 404, { scale: 0.9, flip: false })}
      ${stupaIcon(92, 1004, 0.95)}

      ${peakIcon(498, 224, { scale: 1.08, label: 'Langtang Lirung', alt: '7,227m', labelDy: 15, bold: true })}
      ${peakIcon(246, 360, { scale: 0.94, label: 'Ganesh Himal', alt: '7,422m', labelDy: 14 })}
      ${peakIcon(846, 326, { scale: 0.94, label: 'Dorje Lakpa', alt: '6,966m', labelDy: 14 })}

      ${pinIcon(610, 356, { scale: 1.15, fill: AMBER, halo: true })}

      <g filter="url(#softShadow)">
        ${stayCluster(164, 1030, [1, 7], { r: 11.4, spacing: 24 })}
        ${stayBadge(316, 582, 2)}
        ${stayBadge(456, 448, 3)}
        ${stayBadge(612, 376, 4)}
        ${stayBadge(668, 566, 5)}
        ${stayBadge(612, 738, 6)}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.6 })}
      ${textLabel(294, 582, 'Dhunche', '1,960m', { anchor: 'end', nameSize: 12.6 })}
      ${textLabel(438, 434, 'Sing Gompa', '3,330m', { anchor: 'end', nameSize: 12.4 })}
      ${textLabel(612, 322, 'GOSAIKUNDA LAKE', '4,380m', { anchor: 'middle', nameSize: 13.4, altSize: 11, nameWeight: 700, gap: 15 })}
      ${textLabel(712, 442, 'LAUREBINA LA PASS', '4,610m', { nameSize: 11.8, altSize: 10.4, nameWeight: 700 })}
      ${textLabel(646, 566, 'Ghopte', '3,430m', { anchor: 'end', nameSize: 12.4 })}
      ${textLabel(592, 738, 'Kutumsang', '2,470m', { anchor: 'end', nameSize: 12.4 })}
      ${textLabel(556, 952, 'Sundarijal', '1,460m', { anchor: 'middle', nameSize: 11.4, altSize: 10 })}
    `,
  },

  // ==================== 7. HELAMBU TREK (9 Days) ====================
  {
    slug: 'helambu-trek',
    title: 'HELAMBU TREK — 9 DAYS',
    subtitle: 'SHERPA & YOLMO HERITAGE • THADEPATI (3,650m)',
    regionKey: 'LANGTANG',
    insetX: 696, insetY: 706,
    legend: { season: 'Oct–May', mainTrail: true, secondaryTrail: true, road: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 9: Final Departure from Kathmandu',
    body: `
      ${secondaryPath('M 480,330 C 440,280 390,256 346,246')}
      <text x="366" y="274" text-anchor="start" font-size="10" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">To Gosaikunda Lake</text>

      ${roadPath('M 148,996 C 186,936 226,892 268,856')}
      ${roadPath('M 616,808 C 514,918 368,988 214,1024')}
      ${roadIcon(208, 916, 0.88)}
      ${roadIcon(416, 952, 0.92)}
      <text x="416" y="978" text-anchor="middle" font-size="10" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Melamchi Pul – Kathmandu</text>

      ${mainPath('M 268,856 C 296,798 318,744 338,694 C 368,616 392,554 416,492 C 442,426 458,364 480,330 C 514,296 558,316 588,374 C 622,440 652,492 666,558 C 678,618 656,704 616,808')}

      ${hikerIcon(378, 594, { scale: 0.9, flip: false })}
      ${stupaIcon(92, 1004, 0.95)}

      ${peakIcon(498, 174, { scale: 1.04, label: 'Langtang Lirung', alt: '7,227m', labelDy: 14 })}
      ${peakIcon(736, 224, { scale: 1.0, label: 'Dorje Lakpa', alt: '6,966m', labelDy: 14 })}
      ${peakIcon(848, 342, { scale: 0.94, label: 'Jugal Himal', alt: '6,585m', labelDy: 14 })}
      ${peakIcon(876, 480, { scale: 0.92, label: 'Gaurishankar', alt: '7,134m', labelDy: 14 })}

      ${pinIcon(480, 326, { scale: 1.15, fill: AMBER, halo: true })}

      <g filter="url(#softShadow)">
        ${stayCluster(176, 1030, [1, 2, 8], { r: 10.6, spacing: 23 })}
        ${stayBadge(338, 694, 3)}
        ${stayBadge(416, 492, 4)}
        ${stayBadge(480, 330, 5)}
        ${stayBadge(614, 424, 6)}
        ${stayBadge(666, 566, 7)}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.6 })}
      ${textLabel(256, 840, 'Sundarijal', '1,460m', { anchor: 'end', nameSize: 11.4, altSize: 9.8 })}
      ${textLabel(316, 692, 'Chisapani', '2,165m', { anchor: 'end', nameSize: 12.6 })}
      ${textLabel(396, 490, 'Kutumsang', '2,470m', { anchor: 'end', nameSize: 12.6 })}
      ${textLabel(480, 294, 'THADEPATI', '3,650m', { anchor: 'middle', nameSize: 13.4, altSize: 11, nameWeight: 700, gap: 15 })}
      ${textLabel(636, 422, 'Tarkeghyang', '2,600m', { nameSize: 12.6 })}
      ${textLabel(686, 566, 'Shermathang', '2,590m', { nameSize: 12.6 })}
      ${textLabel(606, 834, 'Melamchi Pul', '870m', { anchor: 'end', nameSize: 11.4, altSize: 9.8 })}
    `,
  },

  // ==================== 8. TAMANG HERITAGE TRAIL TREK (11 Days) ====================
  {
    slug: 'tamang-heritage-trail-trek',
    title: 'TAMANG HERITAGE TRAIL — 11 DAYS',
    subtitle: 'LANGTANG REGION • CULTURE, HOT SPRINGS & HOMESTAYS',
    regionKey: 'LANGTANG',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, road: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 11: Final Departure from Kathmandu',
    body: `
      ${secondaryPath('M 488,690 C 566,640 656,590 738,540')}
      <text x="742" y="528" text-anchor="end" font-size="10" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">To Langtang Valley</text>

      ${roadPath('M 148,1000 C 232,906 346,808 468,708')}
      ${roadIcon(316, 850, 0.94)}
      <text x="334" y="878" text-anchor="start" font-size="10" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Kathmandu – Syabrubesi (6–7 hrs)</text>

      ${mainPath('M 468,708 C 414,660 356,606 320,544 C 296,502 316,442 356,396 C 402,344 456,320 516,328 C 566,334 612,356 644,394 C 668,424 664,468 632,516 C 588,582 530,644 488,690')}

      ${hikerIcon(316, 466, { scale: 0.9, flip: false })}
      ${stupaIcon(92, 1004, 0.95)}

      ${peakIcon(256, 304, { scale: 1.0, label: 'Ganesh Himal', alt: '7,422m', labelDy: 14 })}
      ${peakIcon(518, 212, { scale: 1.08, label: 'Langtang Lirung', alt: '7,227m', labelDy: 15, bold: true })}
      ${peakIcon(786, 304, { scale: 0.94, label: 'Sanjen Peak', alt: '6,480m', labelDy: 14 })}

      ${pinIcon(470, 326, { scale: 1.15, fill: AMBER, halo: true })}
      ${textLabel(470, 290, 'NAGTHALI VIEWPOINT', '3,165m', { anchor: 'middle', nameSize: 12, altSize: 10.4, nameWeight: 700 })}

      <g filter="url(#softShadow)">
        ${stayCluster(176, 1030, [1, 2, 10], { r: 10.6, spacing: 23 })}
        ${stayCluster(478, 698, [3, 9], { r: 11.4, spacing: 24 })}
        ${stayBadge(320, 544, 4)}
        ${stayBadge(356, 396, 5)}
        ${stayBadge(612, 360, 6)}
        ${stayBadge(658, 438, 7)}
        ${stayBadge(634, 514, 8)}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.6 })}
      ${textLabel(518, 706, 'Syabrubesi', '1,460m', { nameSize: 12.8 })}
      ${textLabel(298, 544, 'Gatlang', '2,238m', { anchor: 'end', nameSize: 12.6 })}
      ${textLabel(336, 394, 'Tatopani', '2,607m (Hot Springs)', { anchor: 'end', nameSize: 12.4, altSize: 10 })}
      ${textLabel(632, 356, 'Thuman', '2,338m', { nameSize: 12.6 })}
      ${textLabel(678, 438, 'Timure', '1,762m (Border Village)', { nameSize: 12.2, altSize: 9.8 })}
      ${textLabel(654, 516, 'Briddim', '2,229m (Homestay)', { nameSize: 12.4, altSize: 10 })}
    `,
  },

  // ==================== 9. RUBY VALLEY TREK (10 Days) ====================
  {
    slug: 'ruby-valley-trek',
    title: 'RUBY VALLEY TREK — 10 DAYS',
    subtitle: 'GANESH HIMAL • PANGSANG PASS (3,842m)',
    regionKey: 'GANESH HIMAL',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, road: true, pass: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 10: Final Departure from Kathmandu',
    body: `
      ${roadPath('M 192,1004 C 336,912 480,828 608,712')}
      ${roadPath('M 304,804 C 242,882 192,944 148,988')}
      ${roadIcon(416, 864, 0.92)}
      ${roadIcon(226, 902, 0.9)}
      <text x="434" y="886" text-anchor="start" font-size="9.8" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Syabrubesi (6 hrs)</text>
      <text x="206" y="896" text-anchor="end" font-size="9.8" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Via Dhading Besi</text>

      ${mainPath('M 608,712 C 578,616 552,528 526,444 C 508,390 480,350 444,344 C 406,338 368,366 346,422 C 324,478 308,548 304,616 C 300,680 302,742 304,804')}

      ${passIcon(444, 344, 15)}
      ${hikerIcon(564, 578, { scale: 0.9, flip: true })}
      ${stupaIcon(92, 1004, 0.95)}

      ${peakIcon(394, 198, { scale: 1.12, label: 'Ganesh Himal I', alt: '7,422m', labelDy: 15, bold: true, hero: true })}
      ${peakIcon(574, 212, { scale: 0.94, label: 'Paldor Peak', alt: '5,896m', labelDy: 14 })}
      ${peakIcon(786, 304, { scale: 0.96, label: 'Langtang Lirung', alt: '7,227m', labelDy: 14 })}
      ${peakIcon(142, 338, { scale: 0.94, label: 'Mt. Manaslu', alt: '8,163m', labelDy: 14 })}

      <g filter="url(#softShadow)">
        ${stayCluster(164, 1030, [1, 9], { r: 11.4, spacing: 24 })}
        ${stayBadge(608, 712, 2)}
        ${stayBadge(560, 560, 3)}
        ${stayBadge(516, 418, 4)}
        ${stayBadge(356, 410, 5)}
        ${stayBadge(320, 540, 6)}
        ${stayBadge(304, 672, 7)}
        ${stayBadge(304, 804, 8)}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.6 })}
      ${textLabel(628, 712, 'Syabrubesi', '1,460m', { nameSize: 12.6 })}
      ${textLabel(582, 558, 'Gatlang', '2,238m', { nameSize: 12.4 })}
      ${textLabel(538, 416, 'Somdang', '3,270m', { nameSize: 12.4 })}
      ${textLabel(444, 308, 'PANGSANG PASS', '3,842m', { anchor: 'middle', nameSize: 12.8, altSize: 11, nameWeight: 700 })}
      ${textLabel(336, 408, 'Tipling', '2,078m', { anchor: 'end', nameSize: 12.4 })}
      ${textLabel(300, 540, 'Sertung / Chalish', '1,875m', { anchor: 'end', nameSize: 12 })}
      ${textLabel(284, 672, 'Borlang', '1,650m', { anchor: 'end', nameSize: 12.4 })}
      ${textLabel(326, 806, 'Darkha Phedi', '1,380m', { nameSize: 12.4 })}
    `,
  },

  // ==================== 10. KANCHENJUNGA BASE CAMP TREK (26 Days) ====================
  {
    slug: 'kanchenjunga-base-camp-trek',
    title: 'KANCHENJUNGA BASE CAMP TREK — 26 DAYS',
    subtitle: 'NORTH & SOUTH BASE CAMPS • PANGPEMA (5,143m)',
    regionKey: 'KANCHENJUNGA',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, flight: true, pass: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 26: Final Departure from Kathmandu',
    body: `
      ${flightArc('M 192,1022 C 268,948 392,944 472,980')}
      ${planeIcon(226, 982, -32, 0.9)}
      ${planeIcon(440, 966, 22, 0.9)}
      <text x="336" y="948" text-anchor="middle" font-size="9.8" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">Flight to Bhadrapur / Suketar</text>

      <!-- North Branch (Suketar -> Mitlung -> Chirwa -> Sukathum -> Amjilosa -> Gyabla -> Ghunsa -> Khambachen -> Lhonak -> Pangpema) -->
      ${mainPath('M 476,984 C 452,922 434,864 422,806 C 410,746 410,694 426,642 C 446,580 468,524 494,478 C 516,440 538,402 562,366 C 590,322 618,284 648,250 C 674,220 704,196 734,178')}
      <!-- South Loop (Ghunsa -> Sele Le -> Cheram -> Ramche -> Tortong -> Yamphudin -> Mamanke -> Lalikharka -> Suketar) -->
      ${mainPath('M 494,478 C 538,494 584,504 622,516 C 658,528 690,546 716,568 C 742,542 764,518 784,498')}
      ${mainPath('M 716,568 C 698,622 674,668 648,714 C 620,762 590,810 562,854 C 534,898 504,942 476,984')}

      ${passIcon(592, 506, -15)}
      ${hikerIcon(576, 304, { scale: 0.85, flip: false })}
      ${stupaIcon(88, 1004, 0.9)}

      ${peakIcon(874, 240, { scale: 1.15, label: 'Mt. Kanchenjunga', alt: '8,586m', labelDy: 15, bold: true, hero: true })}
      ${peakIcon(866, 344, { scale: 0.9, label: 'Yalung Kang', alt: '8,505m', labelDy: 14 })}
      ${peakIcon(668, 366, { scale: 0.9, label: 'Jannu', alt: '7,710m', labelDy: 14 })}
      ${peakIcon(860, 444, { scale: 0.88, label: 'Kabru', alt: '7,412m', labelDy: 14 })}

      ${pinIcon(734, 178, { scale: 1.18, fill: AMBER, halo: true })}
      ${pinIcon(784, 498, { scale: 1.0, fill: AMBER_LIGHT })}

      <g filter="url(#softShadow)">
        ${stayCluster(156, 1030, [1, 2, 24, 25], { r: 9.8, spacing: 21, layout: 'grid2' })}
        ${stayBadge(476, 984, 23, { r: 10.6 })}
        ${stayBadge(434, 862, 3, { r: 10.6 })}
        ${stayBadge(418, 766, 4, { r: 10.6 })}
        ${stayBadge(416, 682, 5, { r: 10.6 })}
        ${stayBadge(440, 598, 6, { r: 10.6 })}
        ${stayBadge(466, 534, 7, { r: 10.6 })}
        ${stayCluster(492, 466, [8, 9, 15], { r: 10, spacing: 21, layout: 'tri' })}
        ${stayCluster(562, 368, [10, 11, 14], { r: 10, spacing: 21, layout: 'tri' })}
        ${stayBadge(644, 254, 12, { r: 10.6 })}
        ${stayBadge(734, 184, 13, { r: 10.6 })}
        ${stayBadge(624, 518, 16, { r: 10.6 })}
        ${stayBadge(716, 568, 17, { r: 10.6 })}
        ${stayBadge(784, 502, 18, { r: 10.6 })}
        ${stayBadge(666, 678, 19, { r: 10.6 })}
        ${stayBadge(626, 756, 20, { r: 10.6 })}
        ${stayBadge(584, 824, 21, { r: 10.6 })}
        ${stayBadge(536, 898, 22, { r: 10.6 })}
      </g>

      ${textLabel(88, 1038, 'Kathmandu', '1,355m', { anchor: 'middle', nameSize: 12 })}
      ${textLabel(476, 1012, 'Suketar', '2,419m', { anchor: 'middle', nameSize: 11.4, altSize: 9.8 })}
      ${textLabel(414, 862, 'Mitlung', '921m', { anchor: 'end', nameSize: 11 })}
      ${textLabel(398, 766, 'Chirwa', '1,270m', { anchor: 'end', nameSize: 11 })}
      ${textLabel(396, 682, 'Sukathum', '1,600m', { anchor: 'end', nameSize: 11 })}
      ${textLabel(420, 598, 'Amjilosa', '2,510m', { anchor: 'end', nameSize: 11 })}
      ${textLabel(444, 534, 'Gyabla', '2,730m', { anchor: 'end', nameSize: 11 })}
      ${textLabel(456, 456, 'Ghunsa', '3,475m', { anchor: 'end', nameSize: 11.8 })}
      ${textLabel(526, 360, 'Khambachen', '4,050m', { anchor: 'end', nameSize: 11.4 })}
      ${textLabel(624, 250, 'Lhonak', '4,770m', { anchor: 'end', nameSize: 11.4 })}
      ${textLabel(756, 170, 'PANGPEMA (NORTH BC)', '5,143m', { nameSize: 12.2, altSize: 10.6, nameWeight: 700 })}
      ${textLabel(592, 480, 'Sele La', '4,480m', { anchor: 'middle', nameSize: 10, altSize: 9, gap: 11 })}
      ${textLabel(618, 548, 'Sele Le', '4,290m', { anchor: 'middle', nameSize: 10.6, altSize: 9.4, gap: 11.5 })}
      ${textLabel(738, 574, 'Cheram', '3,870m', { nameSize: 11.2 })}
      ${textLabel(802, 502, 'Ramche (South BC)', '4,580m', { nameSize: 11.2 })}
      ${textLabel(646, 678, 'Tortong', '2,995m', { anchor: 'end', nameSize: 10.6 })}
      ${textLabel(606, 756, 'Yamphudin', '2,100m', { anchor: 'end', nameSize: 10.6 })}
      ${textLabel(564, 824, 'Mamanke', '1,800m', { anchor: 'end', nameSize: 10.6 })}
      ${textLabel(516, 898, 'Lalikharka', '2,250m', { anchor: 'end', nameSize: 10.6 })}
    `,
  },

  // ==================== 11. MAKALU BASE CAMP TREK (18 Days) ====================
  {
    slug: 'makalu-base-camp-trek',
    title: 'MAKALU BASE CAMP TREK — 18 DAYS',
    subtitle: 'BARUN VALLEY • SHIPTON LA (4,210m) • MAKALU BC (4,870m)',
    regionKey: 'MAKALU',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, road: true, flight: true, pass: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 18: Final Departure from Kathmandu',
    body: `
      ${flightArc('M 192,1022 C 254,946 356,928 430,960')}
      ${planeIcon(220, 982, -34, 0.9)}
      ${planeIcon(400, 948, 22, 0.9)}
      <text x="310" y="928" text-anchor="middle" font-size="9.8" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">Flight: 45 min</text>

      ${roadPath('M 434,966 C 454,920 468,874 476,826')}
      ${roadIcon(458, 898, 0.85)}
      <text x="480" y="902" font-size="9.6" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">4WD Drive (4 hrs)</text>

      ${mainPath('M 476,826 C 464,774 452,728 446,678 C 440,624 448,572 470,520 C 490,474 516,440 538,402 C 562,360 584,316 616,274 C 640,242 666,216 692,194')}
      ${passIcon(494, 468, 35)}
      ${hikerIcon(568, 352, { scale: 0.88, flip: false })}
      ${stupaIcon(92, 1004, 0.94)}

      ${peakIcon(848, 212, { scale: 1.15, label: 'Mt. Makalu', alt: '8,485m', labelDy: 15, bold: true, hero: true })}
      ${peakIcon(434, 240, { scale: 0.94, label: 'Mt. Everest', alt: '8,848.86m', labelDy: 14 })}
      ${peakIcon(526, 174, { scale: 0.88, label: 'Lhotse', alt: '8,516m', labelDy: 14 })}
      ${peakIcon(786, 368, { scale: 0.94, label: 'Chamlang', alt: '7,319m', labelDy: 14 })}
      ${peakIcon(462, 344, { scale: 0.9, label: 'Baruntse', alt: '7,129m', labelDy: 14 })}

      ${pinIcon(692, 194, { scale: 1.2, fill: AMBER, halo: true })}

      <g filter="url(#softShadow)">
        ${stayCluster(162, 1030, [1, 17], { r: 11.2, spacing: 24 })}
        ${stayBadge(434, 966, 16, { r: 11 })}
        ${stayBadge(476, 826, 2, { r: 11 })}
        ${stayCluster(450, 720, [3, 15], { r: 11, spacing: 23 })}
        ${stayBadge(448, 636, 4, { r: 11 })}
        ${stayCluster(472, 526, [5, 6, 14], { r: 10.2, spacing: 21.5, layout: 'tri' })}
        ${stayCluster(534, 412, [7, 13], { r: 11, spacing: 23 })}
        ${stayCluster(582, 326, [8, 12], { r: 11, spacing: 23 })}
        ${stayBadge(634, 256, 9, { r: 11 })}
        ${stayCluster(692, 200, [10, 11], { r: 11, spacing: 23 })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.4 })}
      ${textLabel(434, 996, 'Tumlingtar', '410m', { anchor: 'middle', nameSize: 11.8 })}
      ${textLabel(496, 826, 'Num', '1,560m', { nameSize: 12.4 })}
      ${textLabel(488, 720, 'Seduwa', '1,500m', { nameSize: 12.2 })}
      ${textLabel(426, 636, 'Tashigaon', '2,100m', { anchor: 'end', nameSize: 12.2 })}
      ${textLabel(434, 524, 'Khongma Danda', '3,500m', { anchor: 'end', nameSize: 12 })}
      ${textLabel(518, 468, 'Shipton La & Keke La', '4,210m', { nameSize: 10.8, altSize: 9.6, gap: 12, nameWeight: 700 })}
      ${textLabel(570, 412, 'Dobate', '3,650m', { nameSize: 12 })}
      ${textLabel(620, 326, 'Yangri Kharka', '3,557m', { nameSize: 12 })}
      ${textLabel(654, 258, 'Langmale Kharka', '4,410m', { nameSize: 11.6 })}
      ${textLabel(726, 170, 'MAKALU BASE CAMP', '4,870m', { nameSize: 13, altSize: 11, nameWeight: 700 })}
    `,
  },

  // ==================== 12. RARA LAKE TREK (17 Days) ====================
  {
    slug: 'rara-lake-trek',
    title: 'RARA LAKE TREK — 17 DAYS',
    subtitle: 'FAR-WEST NEPAL • SINJA VALLEY • RARA LAKE (2,990m) • GHURCHI LAGNA (3,480m)',
    regionKey: 'RARA',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–Nov', mainTrail: true, secondaryTrail: true, flight: true, pass: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 17: Farewell & Departure from Kathmandu',
    body: `
      ${flightArc('M 192,1022 C 268,940 364,904 454,918')}
      ${planeIcon(226, 976, -34, 0.9)}
      ${planeIcon(420, 916, 12, 0.9)}
      <text x="322" y="902" text-anchor="middle" font-size="9.8" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">Flight: Kathmandu ↔ Nepalgunj (1 hr)</text>

      ${flightArc('M 454,918 C 444,856 460,788 510,724', { dashed: true, width: 2.5 })}
      ${planeIcon(458, 822, -56, 0.85)}
      <text x="434" y="818" text-anchor="end" font-size="9.6" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">Flight: Nepalgunj ↔ Jumla (35 min)</text>

      <!-- Outbound Loop (West Arc: Jumla → Jaljala Pass → Chala Chaur → Sinja/Botan → Gorosingha → Rara Lake) -->
      ${mainPath('M 526,722 C 470,692 414,656 378,610 C 344,566 342,512 362,464 C 382,418 412,380 448,350 C 478,324 504,310 526,304')}

      <!-- Return Loop (East Arc: Rara Lake → Jhyari/River Camp → Ghurchi Lagna Pass → Chautha → Tharamara → Jumla) -->
      ${mainPath('M 616,320 C 656,356 678,408 672,462 C 666,514 646,564 624,606 C 602,648 568,690 526,722')}

      <!-- Optional Side Hike to Chuchemara Ridge -->
      ${secondaryPath('M 618,292 C 664,284 700,276 728,266')}

      <!-- Iconic Rara Lake Polygon -->
      ${lakeShape('M 518,284 C 544,260 594,254 622,272 C 642,286 640,316 614,326 C 580,338 534,334 514,316 C 502,304 506,294 518,284 Z', { strokeWidth: 2 })}

      <!-- Pass Icons -->
      ${passIcon(416, 650, -34)}
      ${passIcon(668, 496, 98)}

      <!-- Himalayan Peaks -->
      ${peakIcon(746, 250, { scale: 0.9, label: 'Chuchemara Ridge', alt: '4,039m (Opt.)', labelDy: 14 })}
      ${peakIcon(848, 378, { scale: 0.96, label: 'Kanjiroba Himal', alt: '6,883m', labelDy: 14 })}
      ${peakIcon(248, 344, { scale: 0.96, label: 'Saipal', alt: '7,031m', labelDy: 14 })}
      ${peakIcon(846, 566, { scale: 0.92, label: 'Sisne Himal', alt: '5,911m', labelDy: 14 })}

      ${pinIcon(574, 292, { scale: 1.18, fill: AMBER, halo: true })}
      ${stupaIcon(92, 1004, 0.95)}

      <g filter="url(#softShadow)">
        ${stayCluster(164, 1022, [1, 2, 15, 16], { r: 9.8, spacing: 21, layout: 'grid2' })}
        ${stayBadge(454, 918, 3)}
        ${stayCluster(526, 722, [4, 14], { r: 10.6, spacing: 23 })}
        ${stayBadge(372, 602, 5)}
        ${stayBadge(362, 468, 6)}
        ${stayBadge(442, 354, 7)}
        ${stayCluster(574, 336, [8, 9, 10], { r: 9.8, spacing: 21, layout: 'tri' })}
        ${stayBadge(668, 412, 11)}
        ${stayBadge(644, 564, 12)}
        ${stayBadge(594, 650, 13)}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.4 })}
      ${textLabel(476, 920, 'Nepalgunj', '150m', { nameSize: 12.2 })}
      ${textLabel(544, 756, 'Jumla', '2,370m (Airport)', { anchor: 'middle', nameSize: 12, altSize: 9.8 })}
      ${textLabel(418, 686, 'Jaljala Pass', '3,585m', { anchor: 'end', nameSize: 10.6, altSize: 9.4, nameWeight: 700 })}
      ${textLabel(348, 600, 'Chala Chaur', '2,980m', { anchor: 'end', nameSize: 11.8 })}
      ${textLabel(338, 466, 'Sinja → Botan', '2,440m / 2,600m', { anchor: 'end', nameSize: 11.4, altSize: 9.4 })}
      ${textLabel(418, 344, 'Rara Border', 'Gorosingha • 3,190m', { anchor: 'end', nameSize: 11.2, altSize: 9.2 })}
      ${textLabel(574, 240, 'RARA LAKE', '2,990m (2 Rest Days)', { anchor: 'middle', nameSize: 13.4, altSize: 10.2, nameWeight: 700, gap: 14 })}
      ${textLabel(690, 410, 'Jhyari / River Camp', '2,635m', { anchor: 'start', nameSize: 11.2, altSize: 9.4 })}
      ${textLabel(692, 496, 'Ghurchi Lagna Pass', '3,480m', { anchor: 'start', nameSize: 10.8, altSize: 9.4, nameWeight: 700 })}
      ${textLabel(666, 566, 'Chautha', '2,770m', { anchor: 'start', nameSize: 11.6 })}
      ${textLabel(618, 654, 'Tharamara', '3,280m', { anchor: 'start', nameSize: 11.6 })}
    `,
  },

  // ==================== 13. MERA PEAK CLIMBING (18 Days) ====================
  {
    slug: 'mera-peak-climbing',
    title: 'MERA PEAK CLIMBING — 18 DAYS',
    subtitle: 'HINKU VALLEY • ZATRWA LA (4,600m) • SUMMIT (6,476m)',
    regionKey: 'KHUMBU',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, flight: true, pass: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 18: Final Departure from Kathmandu',
    body: `
      ${secondaryPath('M 340,700 C 316,612 310,516 324,424')}
      <text x="314" y="476" text-anchor="end" font-size="10" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">To Namche / EBC</text>

      ${flightArc('M 196,1022 C 254,926 300,828 336,720')}
      ${planeIcon(224, 962, -52, 0.92)}
      ${planeIcon(316, 774, -68, 0.92)}
      <text x="234" y="852" text-anchor="end" font-size="9.8" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">Flight: Kathmandu – Lukla</text>

      ${mainPath('M 340,700 C 386,708 424,714 462,704 C 506,690 546,668 584,644 C 622,620 644,578 656,530 C 668,480 684,432 708,386 C 730,344 756,304 786,264 C 804,240 822,216 838,196')}
      ${passIcon(498, 692, 68)}
      ${hikerIcon(648, 578, { scale: 0.9, flip: false })}
      ${stupaIcon(88, 1004, 0.92)}

      ${peakIcon(838, 184, { scale: 1.24, label: 'MERA PEAK SUMMIT', alt: '6,476m', labelDy: 16, bold: true, hero: true })}
      ${peakIcon(456, 200, { scale: 1.0, label: 'Mt. Everest', alt: '8,848.86m', labelDy: 14 })}
      ${peakIcon(576, 178, { scale: 0.9, label: 'Lhotse', alt: '8,516m', labelDy: 14 })}
      ${peakIcon(610, 250, { scale: 0.9, label: 'Baruntse', alt: '7,129m', labelDy: 14 })}
      ${peakIcon(900, 348, { scale: 0.92, label: 'Chamlang', alt: '7,319m', labelDy: 14 })}
      ${peakIcon(890, 474, { scale: 0.96, label: 'Mt. Makalu', alt: '8,485m', labelDy: 14 })}
      ${peakIcon(478, 502, { scale: 0.9, label: 'Kusum Kanguru', alt: '6,367m', labelDy: 14 })}

      ${pinIcon(838, 168, { scale: 1.15, fill: AMBER, halo: true })}

      <g filter="url(#softShadow)">
        ${stayCluster(156, 1030, [1, 2, 16, 17], { r: 9.8, spacing: 21, layout: 'grid2' })}
        ${stayBadge(340, 700, 15, { r: 11 })}
        ${stayBadge(434, 708, 3, { r: 11 })}
        ${stayCluster(556, 662, [4, 14], { r: 10.8, spacing: 23 })}
        ${stayCluster(636, 594, [5, 13], { r: 10.8, spacing: 23 })}
        ${stayCluster(666, 488, [6, 7], { r: 10.8, spacing: 23 })}
        ${stayCluster(718, 378, [8, 9, 12], { r: 10, spacing: 21, layout: 'tri' })}
        ${stayBadge(780, 276, 10, { r: 11 })}
        ${stayBadge(838, 250, 11, { r: 11 })}
      </g>

      ${textLabel(88, 1038, 'Kathmandu', '1,350m', { anchor: 'middle', nameSize: 12 })}
      ${textLabel(340, 730, 'Lukla', '2,850m', { anchor: 'middle', nameSize: 12 })}
      ${textLabel(434, 738, 'Chutanga', '3,450m', { anchor: 'middle', nameSize: 11.4 })}
      ${textLabel(498, 664, 'Zatrwa La', '4,600m', { anchor: 'middle', nameSize: 10.8, altSize: 9.6, nameWeight: 700 })}
      ${textLabel(556, 694, 'Thuli Kharka', '4,300m', { anchor: 'middle', nameSize: 11.4 })}
      ${textLabel(656, 616, 'Kothe', '3,600m', { nameSize: 12 })}
      ${textLabel(704, 490, 'Thangnak', '4,350m', { nameSize: 12 })}
      ${textLabel(756, 378, 'Khare', '5,045m', { nameSize: 12.2 })}
      ${textLabel(760, 276, 'Mera High Camp', '5,780m', { anchor: 'end', nameSize: 11.2 })}
    `,
  },
];

const isDirect = process.argv[1] && process.argv[1].endsWith('wave1-missing.mjs');
if (isDirect) {
  const only = parseOnlyArg();
  const pngs = renderMaps(WAVE1_SPECS, { only });
  if (!only || pngs.length > 1) {
    renderContactSheets(pngs, 'wave1', SCRATCH);
  }
  console.log(`Wave 1 complete: ${pngs.length} map(s) rendered.`);
}
