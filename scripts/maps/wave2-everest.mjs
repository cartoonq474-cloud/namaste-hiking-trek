#!/usr/bin/env node
/**
 * Wave 2: 9 Everest / Khumbu & Rolwaling Region Maps
 * - everest-base-camp-luxury-trek (12d)
 * - everest-view-trek (7d)
 * - gokyo-lakes-trek (15d)
 * - everest-base-camp-via-gokyo-lakes (18d)
 * - everest-base-camp-with-cho-la-pass-trek (19d)
 * - gokyo-lakes-and-cho-la-pass (19d)
 * - everest-three-high-passes-trek (21d)
 * - pikey-peak-trek (9d)
 * - rolwaling-valley-trek (19d)
 */

import {
  peakIcon, passIcon, planeIcon, heliIcon, roadIcon, hikerIcon, stupaIcon, templeIcon,
  lakeShape, pinIcon, stayBadge, stayCluster, textLabel,
  mainPath, secondaryPath, roadPath, flightArc,
  renderMaps, renderContactSheets, parseOnlyArg, PALETTE,
} from '../lib/trek-map-engine.mjs';

const SCRATCH = 'C:/Users/ASUS/.gemini/antigravity/brain/ad07dc4e-0962-4344-8d49-62e5d82ccee3/scratch';
const { AMBER, AMBER_LIGHT, SLATE_LIGHT, ROAD_BLUE } = PALETTE;

// Shared Khumbu Valley coordinate primitives (consistent with images/ebc-map.png)
const khumbuPeaks = (highlight = '') => `
  ${peakIcon(612, 138, { scale: 0.94, label: 'Pumori', alt: '7,161m', labelDy: 14 })}
  ${peakIcon(848, 212, { scale: 1.15, label: 'Mt. Everest', alt: '8,848.86m', labelDy: 16, bold: true, hero: true })}
  ${peakIcon(766, 286, { scale: 0.92, label: 'Nuptse', alt: '7,861m', labelDy: 14 })}
  ${peakIcon(896, 290, { scale: 0.94, label: 'Lhotse', alt: '8,516m', labelDy: 14 })}
  ${peakIcon(894, 368, { scale: 0.9, label: 'Island Peak', alt: '6,189m', labelDy: 14 })}
  ${peakIcon(724, 558, { scale: 0.96, label: 'Ama Dablam', alt: '6,812m', labelDy: 14 })}
  ${peakIcon(576, 748, { scale: 0.92, label: 'Thamserku', alt: '6,608m', labelDy: 14 })}
  ${peakIcon(168, 728, { scale: 0.9, label: 'Kongde Ri', alt: '6,187m', labelDy: 14 })}
  ${peakIcon(710, 932, { scale: 0.94, label: 'Mera Peak', alt: '6,476m', labelDy: 14 })}
  ${highlight === 'gokyo' ? peakIcon(256, 294, { scale: 1.04, label: 'Gokyo Ri', alt: '5,357m', labelDy: 14, bold: true, hero: true }) : peakIcon(258, 304, { scale: 0.88, label: 'Gokyo Ri', alt: '5,357m', labelDy: 14 })}
`;

const gokyoLakesSvg = `
  ${lakeShape('M 332,350 C 344,340 364,344 364,358 C 364,370 342,374 332,364 Z', { strokeWidth: 1.6 })}
  ${lakeShape('M 340,322 C 350,316 364,320 362,330 C 358,338 340,336 340,322 Z', { strokeWidth: 1.3 })}
  ${lakeShape('M 336,294 C 344,290 356,294 352,302 C 348,308 334,306 336,294 Z', { strokeWidth: 1.2 })}
`;

// Canonical Khumbu path segments
const SEG_LUKLA_NAMCHE = 'M 446,1040 C 442,1022 430,1010 422,994 C 412,974 416,954 408,934 C 402,918 394,904 394,884 C 394,864 416,846 420,828 C 424,810 400,794 390,776 C 380,758 380,736 392,718';
const SEG_NAMCHE_KYANG = 'M 392,718 C 408,698 424,686 434,672';
const SEG_KYANG_TENG_PANG = 'M 434,672 C 448,654 470,642 496,634 C 514,628 528,618 538,602 C 548,586 558,578 570,568 C 588,554 606,542 624,524';
const SEG_JUNC_DING_THUK = 'M 624,524 C 636,510 652,498 662,480 C 666,472 652,462 638,452 C 618,438 602,424 596,406';
const SEG_THUK_PHER_JUNC = 'M 596,406 C 598,426 608,448 614,474 C 618,494 622,508 624,524';
const SEG_THUK_LOB_GS_EBC = 'M 596,406 C 592,388 594,372 600,356 C 608,334 622,318 626,294 C 628,282 630,272 634,264 C 644,244 662,226 678,210 C 688,200 696,194 704,188';
const SEG_GS_KP = 'M 634,264 C 628,248 622,236 616,222';
const SEG_KYANG_GOKYO = 'M 434,672 C 452,638 468,588 456,542 C 446,508 422,492 396,472 C 378,456 368,426 360,398 C 355,380 352,366 348,354';
const SEG_GOKYO_CHOLA_LOB = 'M 348,354 C 374,368 400,372 426,358 C 444,348 462,334 484,332 C 510,330 536,348 558,360 C 574,368 586,364 598,356';
const SEG_NAMCHE_THAME_RENJO_GOKYO = 'M 382,708 C 352,692 318,684 290,670 C 270,660 250,656 236,642 C 216,620 206,590 218,554 C 232,510 214,478 232,442 C 244,418 258,402 264,378 C 280,360 302,346 322,344 C 332,343 340,348 348,354';
const SEG_DING_KONGMA_LOB = 'M 664,474 C 680,456 688,434 684,412 C 678,392 666,384 654,378 C 638,370 620,366 600,356';
const SEG_DING_CHHUKUNG = 'M 672,476 C 708,472 742,468 766,464';

const KTM_LUKLA_FLIGHT = `
  ${flightArc('M 196,1022 C 258,952 360,956 432,1026')}
  ${planeIcon(206, 1004, -38, 0.96)}
  ${planeIcon(416, 1016, 38, 0.96)}
  <text x="314" y="963" text-anchor="middle" font-size="10.2" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">Scenic Flight</text>
`;

export const WAVE2_SPECS = [
  // ==================== 1. EBC LUXURY TREK (16 Days) ====================
  {
    slug: 'everest-base-camp-luxury-trek',
    title: 'EBC LUXURY TREK — 16 DAYS',
    subtitle: 'LUXURY LODGES • EBC (5,364m) • KALA PATTHAR (5,545m)',
    regionKey: 'KHUMBU',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, flight: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 16: Final Departure from Kathmandu',
    body: `
      ${secondaryPath(`${SEG_KYANG_GOKYO} ${SEG_GOKYO_CHOLA_LOB} ${SEG_NAMCHE_THAME_RENJO_GOKYO} ${SEG_DING_KONGMA_LOB}`)}
      ${mainPath(`${SEG_LUKLA_NAMCHE} ${SEG_NAMCHE_KYANG} ${SEG_KYANG_TENG_PANG} ${SEG_JUNC_DING_THUK} ${SEG_THUK_PHER_JUNC} ${SEG_THUK_LOB_GS_EBC}`)}
      ${mainPath(SEG_GS_KP, { width: 2.5 })}

      <!-- Flight via Ramechhap: Kathmandu <-> Lukla (D3 / D14) -->
      ${flightArc('M 196,1022 C 258,954 360,956 432,1026')}
      ${planeIcon(316, 974, -8, 1.0)}
      <text x="316" y="954" text-anchor="middle" font-size="9.6" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">Flight via Ramechhap (D3 / D14)</text>

      ${khumbuPeaks()}
      ${stupaIcon(92, 1004, 0.94)}

      ${pinIcon(704, 188, { scale: 1.24, fill: AMBER, halo: true })}
      ${pinIcon(616, 222, { scale: 0.98, fill: AMBER_LIGHT })}
      ${pinIcon(434, 650, { scale: 0.86, fill: AMBER_LIGHT })}
      ${pinIcon(666, 426, { scale: 0.82, fill: AMBER_LIGHT })}
      ${secondaryPath('M 664,470 C 664,452 664,438 666,426')}

      <g filter="url(#softShadow)">
        ${stayCluster(164, 1030, [1, 2, 14, 15], { r: 9.8, spacing: 21, layout: 'grid2' })}
        ${stayBadge(442, 1028, 13, { r: 10.8 })}
        ${stayBadge(394, 884, 3)}
        ${stayCluster(392, 712, [4, 5, 12], { r: 10, spacing: 21, layout: 'tri' })}
        ${stayBadge(508, 630, 6)}
        ${stayCluster(666, 480, [7, 8], { r: 10.8, spacing: 23 })}
        ${stayBadge(598, 358, 9)}
        ${stayBadge(634, 264, 10)}
        ${stayBadge(614, 480, 11)}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.4 })}
      ${textLabel(464, 1032, 'Lukla', '2,860m', { nameSize: 12.2, altSize: 10 })}
      ${textLabel(414, 882, 'Phakding', '2,610m', { nameSize: 12.4 })}
      ${textLabel(422, 720, 'Namche Bazaar', '3,440m', { nameSize: 12.6 })}
      ${textLabel(422, 646, 'Everest View Hotel', '3,880m', { anchor: 'end', nameSize: 10, altSize: 9.2, gap: 11.5 })}
      ${textLabel(528, 632, 'Tengboche / Deboche', '3,820m', { nameSize: 11.6 })}
      ${textLabel(690, 502, 'Dingboche', '4,410m', { nameSize: 12.4 })}
      ${textLabel(682, 418, 'Nagkartshang', '5,083m', { nameSize: 9.8, altSize: 9, gap: 11 })}
      ${textLabel(592, 480, 'Pheriche', '4,371m', { anchor: 'end', nameSize: 12, altSize: 9.8 })}
      ${textLabel(578, 360, 'Lobuche', '4,910m', { anchor: 'end', nameSize: 12.4 })}
      ${textLabel(615, 266, 'Gorak Shep', '5,164m', { anchor: 'end', nameSize: 12.4 })}
      ${textLabel(598, 214, 'Kala Patthar', '5,545m', { anchor: 'end', nameSize: 12 })}
      ${textLabel(724, 180, 'EVEREST BASE CAMP', '5,364m', { nameSize: 13.6, altSize: 11.2, nameWeight: 700 })}
    `,
  },

  // ==================== 2. EVEREST VIEW TREK (7 Days) ====================
  {
    slug: 'everest-view-trek',
    title: 'EVEREST VIEW TREK — 7 DAYS',
    subtitle: 'NAMCHE BAZAAR • HOTEL EVEREST VIEW (3,880m)',
    regionKey: 'KHUMBU',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, flight: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 7: Fly Lukla – Kathmandu',
    body: `
      ${secondaryPath(`${SEG_KYANG_TENG_PANG} ${SEG_JUNC_DING_THUK} ${SEG_THUK_LOB_GS_EBC}`)}
      <text x="646" y="456" font-size="9.8" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">Upper EBC Trail (Context)</text>

      <!-- Main Route: Lukla -> Phakding -> Namche -> Acclimatization Loop (Syangboche / Everest View Hotel / Khumjung) -->
      ${mainPath('M 442,986 C 424,932 406,876 392,812 C 378,742 368,668 386,592 C 402,528 424,474 446,432')}
      ${mainPath('M 446,432 C 428,402 418,376 436,348 C 454,322 496,318 526,344 C 556,370 554,412 522,438 C 494,458 468,452 446,432', { width: 2.8 })}

      ${flightArc('M 192,1022 C 254,966 364,956 426,994')}
      ${planeIcon(220, 996, -24, 0.94)}
      ${planeIcon(394, 976, 18, 0.94)}
      <text x="308" y="958" text-anchor="middle" font-size="10" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">Flight: Day 1 &amp; Day 7</text>

      ${peakIcon(738, 224, { scale: 1.15, label: 'Mt. Everest', alt: '8,848.86m', labelDy: 15, bold: true, hero: true })}
      ${peakIcon(848, 286, { scale: 0.92, label: 'Lhotse', alt: '8,516m', labelDy: 14 })}
      ${peakIcon(766, 370, { scale: 0.96, label: 'Ama Dablam', alt: '6,812m', labelDy: 14 })}
      ${peakIcon(668, 594, { scale: 0.94, label: 'Thamserku', alt: '6,608m', labelDy: 14 })}
      ${peakIcon(184, 578, { scale: 0.92, label: 'Kongde Ri', alt: '6,187m', labelDy: 14 })}

      ${hikerIcon(386, 686, { scale: 0.92, flip: false })}
      ${stupaIcon(92, 1004, 0.94)}

      ${pinIcon(526, 344, { scale: 1.24, fill: AMBER, halo: true })}
      ${pinIcon(434, 344, { scale: 0.96, fill: AMBER_LIGHT })}
      ${pinIcon(420, 398, { scale: 0.88, fill: AMBER_LIGHT })}

      <g filter="url(#softShadow)">
        ${stayBadge(162, 1030, 7)}
        ${stayBadge(442, 986, 6)}
        ${stayCluster(392, 796, [1, 5], { r: 11.4, spacing: 24 })}
        ${stayCluster(430, 500, [2, 3, 4], { r: 11.2, spacing: 23.5, layout: 'tri' })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,300m', { anchor: 'middle', nameSize: 12.6 })}
      ${textLabel(464, 986, 'Lukla', '2,860m', { nameSize: 12.6 })}
      ${textLabel(428, 796, 'Phakding', '2,610m', { nameSize: 12.6 })}
      ${textLabel(468, 506, 'NAMCHE BAZAAR', '3,440m', { nameSize: 13.4, altSize: 11, nameWeight: 700 })}
      ${textLabel(548, 338, 'HOTEL EVEREST VIEW', '3,880m', { nameSize: 12.4, altSize: 10.6, nameWeight: 700 })}
      ${textLabel(418, 326, 'Khumjung', '3,790m', { anchor: 'end', nameSize: 12 })}
      ${textLabel(402, 396, 'Syangboche', '3,720m', { anchor: 'end', nameSize: 11.4 })}
    `,
  },

  // ==================== 3. GOKYO LAKES TREK (15 Days) ====================
  {
    slug: 'gokyo-lakes-trek',
    title: 'GOKYO LAKES TREK — 15 DAYS',
    subtitle: 'EMERALD GLACIAL LAKES • GOKYO RI (5,357m)',
    regionKey: 'KHUMBU',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, flight: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 15: Contingency / Departure',
    body: `
      ${secondaryPath(`${SEG_KYANG_TENG_PANG} ${SEG_JUNC_DING_THUK} ${SEG_THUK_LOB_GS_EBC} ${SEG_GOKYO_CHOLA_LOB}`)}
      <text x="646" y="454" font-size="9.6" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">To EBC (Context)</text>

      ${mainPath(`${SEG_LUKLA_NAMCHE} ${SEG_NAMCHE_KYANG} ${SEG_KYANG_GOKYO}`)}
      ${mainPath('M 348,354 C 332,330 318,308 308,292', { width: 2.6 })}
      ${secondaryPath('M 348,354 C 348,326 348,308 348,294')}
      ${KTM_LUKLA_FLIGHT}
      ${gokyoLakesSvg}
      ${khumbuPeaks('gokyo')}
      ${stupaIcon(92, 1004, 0.94)}

      ${pinIcon(316, 292, { scale: 1.24, fill: AMBER, halo: true })}
      ${pinIcon(508, 630, { scale: 0.84, fill: AMBER_LIGHT })}
      ${pinIcon(704, 188, { scale: 0.86, fill: AMBER_LIGHT })}

      <g filter="url(#softShadow)">
        ${stayCluster(162, 1032, [1, 2, 14], { r: 10.6, spacing: 22.5, layout: 'row' })}
        ${stayBadge(446, 1040, 13, { r: 11 })}
        ${stayBadge(394, 884, 3, { r: 11 })}
        ${stayCluster(392, 712, [4, 5, 12], { r: 10.4, spacing: 22, layout: 'tri' })}
        ${stayCluster(456, 542, [6, 11], { r: 11, spacing: 23 })}
        ${stayCluster(396, 472, [7, 8], { r: 11, spacing: 23 })}
        ${stayCluster(368, 358, [9, 10], { r: 11, spacing: 23 })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.2 })}
      ${textLabel(466, 1038, 'Lukla', '2,850m', { nameSize: 12.4 })}
      ${textLabel(414, 882, 'Phakding', '2,610m', { nameSize: 12.4 })}
      ${textLabel(426, 722, 'Namche Bazaar', '3,440m', { nameSize: 12.6 })}
      ${textLabel(494, 542, 'Dole', '4,110m', { nameSize: 12.2 })}
      ${textLabel(360, 472, 'Machhermo', '4,470m', { anchor: 'end', nameSize: 12.2 })}
      ${textLabel(406, 360, 'GOKYO VILLAGE', '4,790m', { nameSize: 12.4, altSize: 10.4, nameWeight: 700 })}
      ${textLabel(368, 286, 'Upper Lakes', '3rd, 4th & 5th', { nameSize: 9.8, altSize: 9, gap: 11, nameFill: SLATE_LIGHT })}
      ${textLabel(526, 632, 'Tengboche', '3,860m', { nameSize: 10.6, altSize: 9.4 })}
      ${textLabel(720, 184, 'Everest Base Camp', '5,364m', { nameSize: 10.8, altSize: 9.6 })}
    `,
  },

  // ==================== 4. EBC VIA GOKYO LAKES TREK (18 Days) ====================
  // Note: slug intentionally matches existing PNG asset filename images/maps/everest-base-camp-via-gokyo-lakes-map.png
  // (public page URL migrated to /treks/everest-base-camp-via-gokyo-lake-trek)
  {
    slug: 'everest-base-camp-via-gokyo-lakes',
    title: 'EBC VIA GOKYO LAKES — 18 DAYS',
    subtitle: 'GOKYO RI • CHO LA PASS (5,420m) • EVEREST BASE CAMP',
    regionKey: 'KHUMBU',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, flight: true, pass: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 18: Final Departure from Kathmandu',
    body: `
      ${secondaryPath(`${SEG_NAMCHE_THAME_RENJO_GOKYO} ${SEG_JUNC_DING_THUK} ${SEG_DING_KONGMA_LOB}`)}
      ${mainPath(`${SEG_LUKLA_NAMCHE} ${SEG_NAMCHE_KYANG} ${SEG_KYANG_GOKYO}`)}
      ${mainPath('M 348,354 C 378,366 402,368 424,358 C 446,346 468,334 494,338 C 520,342 544,358 572,362 C 584,362 594,360 600,356')}
      ${mainPath(`${SEG_THUK_LOB_GS_EBC}`)}
      ${mainPath(SEG_GS_KP, { width: 2.4 })}
      ${mainPath(`M 600,356 C 594,386 596,422 598,460 C 598,496 588,538 564,576 C 544,606 520,624 496,634 C 468,644 448,654 434,672`)}

      ${passIcon(476, 336, -15)}
      ${KTM_LUKLA_FLIGHT}
      ${gokyoLakesSvg}
      ${khumbuPeaks()}
      ${stupaIcon(92, 1004, 0.94)}

      ${pinIcon(704, 188, { scale: 1.22, fill: AMBER, halo: true })}
      ${pinIcon(616, 222, { scale: 0.96, fill: AMBER_LIGHT })}
      ${pinIcon(316, 292, { scale: 0.98, fill: AMBER_LIGHT })}

      <g filter="url(#softShadow)">
        ${stayCluster(162, 1032, [1, 16, 17], { r: 10.4, spacing: 22, layout: 'row' })}
        ${stayBadge(446, 1040, 15, { r: 11 })}
        ${stayBadge(394, 884, 2, { r: 11 })}
        ${stayCluster(392, 712, [3, 4, 14], { r: 10.2, spacing: 21.5, layout: 'tri' })}
        ${stayBadge(456, 542, 5, { r: 11 })}
        ${stayBadge(396, 472, 6, { r: 11 })}
        ${stayBadge(354, 356, 7, { r: 11 })}
        ${stayCluster(412, 368, [8, 9], { r: 10.2, spacing: 21.5 })}
        ${stayBadge(536, 356, 10, { r: 11 })}
        ${stayBadge(600, 356, 11, { r: 11 })}
        ${stayBadge(634, 264, 12, { r: 11 })}
        ${stayBadge(564, 576, 13, { r: 11 })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.2 })}
      ${textLabel(466, 1038, 'Lukla', '2,860m', { nameSize: 12.2 })}
      ${textLabel(414, 882, 'Phakding', '2,610m', { nameSize: 12.2 })}
      ${textLabel(426, 722, 'Namche Bazaar', '3,440m', { nameSize: 12.4 })}
      ${textLabel(476, 542, 'Dole', '4,110m', { nameSize: 11.4 })}
      ${textLabel(376, 472, 'Machhermo', '4,470m', { anchor: 'end', nameSize: 11.4 })}
      ${textLabel(334, 356, 'Gokyo', '4,790m', { anchor: 'end', nameSize: 11.8 })}
      ${textLabel(412, 398, 'Thagnak', '4,700m', { anchor: 'middle', nameSize: 10.4, altSize: 9.2 })}
      ${textLabel(476, 304, 'CHO LA PASS', '5,420m', { anchor: 'middle', nameSize: 11.4, altSize: 9.8, nameWeight: 700 })}
      ${textLabel(536, 386, 'Dzongla', '4,830m', { anchor: 'middle', nameSize: 10.6, altSize: 9.2 })}
      ${textLabel(620, 356, 'Lobuche', '4,940m', { nameSize: 11.6 })}
      ${textLabel(615, 266, 'Gorak Shep', '5,164m', { anchor: 'end', nameSize: 11.8 })}
      ${textLabel(598, 214, 'Kala Patthar', '5,545m', { anchor: 'end', nameSize: 11.2 })}
      ${textLabel(724, 180, 'EVEREST BASE CAMP', '5,364m', { nameSize: 13.2, altSize: 11, nameWeight: 700 })}
      ${textLabel(584, 578, 'Pangboche', '3,985m', { nameSize: 11.8 })}
    `,
  },

  // ==================== 5. EBC WITH CHO LA PASS TREK (19 Days) ====================
  {
    slug: 'everest-base-camp-with-cho-la-pass-trek',
    title: 'EBC WITH CHO LA PASS — 19 DAYS',
    subtitle: 'EVEREST BASE CAMP • CHO LA (5,420m) • GOKYO LAKES',
    regionKey: 'KHUMBU',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, flight: true, pass: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 19: Final Departure from Kathmandu',
    body: `
      ${secondaryPath(`${SEG_NAMCHE_THAME_RENJO_GOKYO} ${SEG_THUK_PHER_JUNC} ${SEG_DING_KONGMA_LOB}`)}
      ${mainPath(`${SEG_LUKLA_NAMCHE} ${SEG_NAMCHE_KYANG} ${SEG_KYANG_TENG_PANG} ${SEG_JUNC_DING_THUK} ${SEG_THUK_LOB_GS_EBC}`)}
      ${mainPath(SEG_GS_KP, { width: 2.4 })}
      ${mainPath('M 600,356 C 578,364 554,362 536,356 C 514,344 494,336 474,338 C 452,340 434,358 412,366 C 388,370 368,362 348,354')}
      ${mainPath(SEG_KYANG_GOKYO)}

      ${passIcon(474, 338, -10)}
      ${KTM_LUKLA_FLIGHT}
      ${gokyoLakesSvg}
      ${khumbuPeaks()}
      ${stupaIcon(92, 1004, 0.94)}

      ${pinIcon(704, 188, { scale: 1.22, fill: AMBER, halo: true })}
      ${pinIcon(616, 222, { scale: 0.96, fill: AMBER_LIGHT })}
      ${pinIcon(316, 292, { scale: 0.98, fill: AMBER_LIGHT })}
      ${pinIcon(434, 656, { scale: 0.82, fill: AMBER_LIGHT })}
      ${pinIcon(666, 426, { scale: 0.8, fill: AMBER_LIGHT })}

      <g filter="url(#softShadow)">
        ${stayCluster(162, 1032, [1, 2, 18], { r: 10.4, spacing: 22, layout: 'row' })}
        ${stayBadge(446, 1040, 17, { r: 11 })}
        ${stayBadge(394, 884, 3, { r: 11 })}
        ${stayCluster(392, 712, [4, 5, 16], { r: 10.2, spacing: 21.5, layout: 'tri' })}
        ${stayBadge(508, 630, 6, { r: 11 })}
        ${stayCluster(666, 480, [7, 8], { r: 10.6, spacing: 22.5 })}
        ${stayBadge(600, 356, 9, { r: 11 })}
        ${stayBadge(634, 264, 10, { r: 11 })}
        ${stayBadge(536, 356, 11, { r: 11 })}
        ${stayBadge(412, 366, 12, { r: 11 })}
        ${stayCluster(352, 356, [13, 14], { r: 10.2, spacing: 21.5 })}
        ${stayBadge(456, 542, 15, { r: 11 })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,355m', { anchor: 'middle', nameSize: 12.2 })}
      ${textLabel(466, 1038, 'Lukla', '2,850m', { nameSize: 12.2 })}
      ${textLabel(414, 882, 'Phakding', '2,650m', { nameSize: 12.2 })}
      ${textLabel(426, 722, 'Namche Bazaar', '3,443m', { nameSize: 12.4 })}
      ${textLabel(528, 632, 'Tengboche', '3,860m', { nameSize: 12 })}
      ${textLabel(690, 502, 'Dingboche', '4,450m', { nameSize: 12 })}
      ${textLabel(620, 356, 'Lobuche', '4,910m', { nameSize: 11.4 })}
      ${textLabel(615, 266, 'Gorak Shep', '5,180m', { anchor: 'end', nameSize: 11.6 })}
      ${textLabel(598, 214, 'Kala Patthar', '5,545m', { anchor: 'end', nameSize: 11.2 })}
      ${textLabel(724, 180, 'EVEREST BASE CAMP', '5,364m', { nameSize: 13.2, altSize: 11, nameWeight: 700 })}
      ${textLabel(536, 386, 'Dzongla', '4,830m', { anchor: 'middle', nameSize: 10.6, altSize: 9.2 })}
      ${textLabel(474, 304, 'CHO LA PASS', '5,420m', { anchor: 'middle', nameSize: 11.4, altSize: 9.8, nameWeight: 700 })}
      ${textLabel(412, 396, 'Thangna', '4,700m', { anchor: 'middle', nameSize: 10.4, altSize: 9.2 })}
      ${textLabel(326, 356, 'Gokyo', '4,750m', { anchor: 'end', nameSize: 11.8 })}
      ${textLabel(476, 542, 'Dole', '4,038m', { nameSize: 11.2 })}
    `,
  },

  // ==================== 6. GOKYO LAKES & CHO LA PASS (19 Days) ====================
  // Note: slug intentionally matches existing PNG asset filename images/maps/gokyo-lakes-and-cho-la-pass-map.png
  // (public page URL migrated to /treks/ebc-via-gokyo-lake-and-cho-la-pass-trek)
  {
    slug: 'gokyo-lakes-and-cho-la-pass',
    title: 'GOKYO LAKES & CHO LA PASS — 19 DAYS',
    subtitle: 'GOKYO RI • CHO LA (5,420m) • EBC & KALA PATTHAR',
    regionKey: 'KHUMBU',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, flight: true, pass: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 19: Final Departure from Kathmandu',
    body: `
      ${secondaryPath(`${SEG_NAMCHE_THAME_RENJO_GOKYO} ${SEG_JUNC_DING_THUK} ${SEG_DING_KONGMA_LOB}`)}
      ${mainPath(`${SEG_LUKLA_NAMCHE} ${SEG_NAMCHE_KYANG} ${SEG_KYANG_GOKYO}`)}
      ${mainPath('M 348,354 C 378,366 402,368 424,358 C 446,346 468,334 494,338 C 520,342 544,358 572,362 C 584,362 594,360 600,356')}
      ${mainPath(`${SEG_THUK_LOB_GS_EBC}`)}
      ${mainPath(SEG_GS_KP, { width: 2.4 })}
      ${mainPath(`${SEG_THUK_PHER_JUNC} ${SEG_KYANG_TENG_PANG}`)}

      ${passIcon(476, 336, -15)}
      ${KTM_LUKLA_FLIGHT}
      ${gokyoLakesSvg}
      ${khumbuPeaks()}
      ${stupaIcon(92, 1004, 0.94)}

      ${pinIcon(704, 188, { scale: 1.22, fill: AMBER, halo: true })}
      ${pinIcon(616, 222, { scale: 0.96, fill: AMBER_LIGHT })}
      ${pinIcon(316, 292, { scale: 0.98, fill: AMBER_LIGHT })}

      <g filter="url(#softShadow)">
        ${stayCluster(156, 1030, [1, 2, 17, 18], { r: 9.8, spacing: 21, layout: 'grid2' })}
        ${stayBadge(446, 1040, 16, { r: 11 })}
        ${stayBadge(394, 884, 3, { r: 11 })}
        ${stayCluster(392, 712, [4, 5, 15], { r: 10.2, spacing: 21.5, layout: 'tri' })}
        ${stayBadge(456, 542, 6, { r: 11 })}
        ${stayBadge(396, 472, 7, { r: 11 })}
        ${stayCluster(352, 356, [8, 9], { r: 10.2, spacing: 21.5 })}
        ${stayBadge(412, 368, 10, { r: 11 })}
        ${stayBadge(536, 356, 11, { r: 11 })}
        ${stayBadge(600, 356, 12, { r: 11 })}
        ${stayBadge(634, 264, 13, { r: 11 })}
        ${stayBadge(614, 480, 14, { r: 11 })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.2 })}
      ${textLabel(466, 1038, 'Lukla', '2,860m', { nameSize: 12.2 })}
      ${textLabel(414, 882, 'Phakding', '2,610m', { nameSize: 12.2 })}
      ${textLabel(426, 722, 'Namche Bazaar', '3,440m', { nameSize: 12.4 })}
      ${textLabel(476, 542, 'Dole', '4,110m', { nameSize: 11.4 })}
      ${textLabel(376, 472, 'Machhermo', '4,470m', { anchor: 'end', nameSize: 11.4 })}
      ${textLabel(326, 356, 'Gokyo', '4,790m', { anchor: 'end', nameSize: 11.8 })}
      ${textLabel(412, 398, 'Thagnak', '4,700m', { anchor: 'middle', nameSize: 10.4, altSize: 9.2 })}
      ${textLabel(476, 304, 'CHO LA PASS', '5,420m', { anchor: 'middle', nameSize: 11.4, altSize: 9.8, nameWeight: 700 })}
      ${textLabel(536, 386, 'Dzongla', '4,830m', { anchor: 'middle', nameSize: 10.6, altSize: 9.2 })}
      ${textLabel(620, 356, 'Lobuche', '4,940m', { nameSize: 11.4 })}
      ${textLabel(615, 266, 'Gorak Shep', '5,164m', { anchor: 'end', nameSize: 11.6 })}
      ${textLabel(598, 214, 'Kala Patthar', '5,545m', { anchor: 'end', nameSize: 11.2 })}
      ${textLabel(724, 180, 'EVEREST BASE CAMP', '5,364m', { nameSize: 13.2, altSize: 11, nameWeight: 700 })}
      ${textLabel(592, 480, 'Pheriche', '4,370m', { anchor: 'end', nameSize: 12 })}
    `,
  },

  // ==================== 7. EVEREST THREE HIGH PASSES TREK (21 Days) ====================
  {
    slug: 'everest-three-high-passes-trek',
    title: 'EVEREST THREE HIGH PASSES — 21 DAYS',
    subtitle: 'KONGMA LA • CHO LA • RENJO LA • EVEREST BASE CAMP',
    regionKey: 'KHUMBU',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, flight: true, pass: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 21: Final Departure from Kathmandu',
    body: `
      ${secondaryPath(`${SEG_KYANG_GOKYO} ${SEG_THUK_PHER_JUNC}`)}

      <!-- Full Three High Passes Main Loop -->
      ${mainPath(`${SEG_LUKLA_NAMCHE} ${SEG_NAMCHE_KYANG} ${SEG_KYANG_TENG_PANG} M 624,524 C 636,510 652,498 662,480 ${SEG_DING_CHHUKUNG.slice(1)}`)}
      ${mainPath('M 766,464 C 756,422 722,388 680,374 C 646,364 620,360 600,356')}
      ${mainPath(SEG_THUK_LOB_GS_EBC)}
      ${mainPath(SEG_GS_KP, { width: 2.3 })}
      ${mainPath('M 600,356 C 578,364 554,362 536,356 C 514,344 494,336 474,338 C 452,340 434,358 412,366 C 388,370 368,362 348,354')}
      ${mainPath(SEG_NAMCHE_THAME_RENJO_GOKYO)}

      ${passIcon(696, 380, 56)}
      ${passIcon(474, 338, -10)}
      ${passIcon(264, 378, 35)}
      ${KTM_LUKLA_FLIGHT}
      ${gokyoLakesSvg}
      ${khumbuPeaks()}
      ${stupaIcon(92, 1004, 0.92)}

      ${pinIcon(704, 188, { scale: 1.2, fill: AMBER, halo: true })}
      ${pinIcon(616, 222, { scale: 0.94, fill: AMBER_LIGHT })}
      ${pinIcon(316, 292, { scale: 0.94, fill: AMBER_LIGHT })}
      ${pinIcon(252, 650, { scale: 0.84, fill: AMBER_LIGHT })}

      <g filter="url(#softShadow)">
        ${stayCluster(156, 1030, [1, 2, 19, 20], { r: 9.8, spacing: 21, layout: 'grid2' })}
        ${stayBadge(446, 1040, 18, { r: 10.6 })}
        ${stayBadge(394, 884, 3, { r: 10.6 })}
        ${stayCluster(392, 712, [4, 5, 17], { r: 10, spacing: 21, layout: 'tri' })}
        ${stayBadge(508, 630, 6, { r: 10.6 })}
        ${stayCluster(666, 480, [7, 8], { r: 10.2, spacing: 21.5 })}
        ${stayBadge(766, 464, 9, { r: 10.6 })}
        ${stayBadge(600, 356, 10, { r: 10.6 })}
        ${stayBadge(634, 264, 11, { r: 10.6 })}
        ${stayBadge(536, 356, 12, { r: 10.6 })}
        ${stayBadge(412, 366, 13, { r: 10.6 })}
        ${stayCluster(352, 356, [14, 15], { r: 10, spacing: 21 })}
        ${stayBadge(220, 540, 16, { r: 10.6 })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,355m', { anchor: 'middle', nameSize: 12 })}
      ${textLabel(466, 1038, 'Lukla', '2,850m', { nameSize: 12 })}
      ${textLabel(414, 882, 'Phakding', '2,650m', { nameSize: 12 })}
      ${textLabel(426, 722, 'Namche Bazaar', '3,443m', { nameSize: 12.2 })}
      ${textLabel(528, 632, 'Tengboche', '3,860m', { nameSize: 11.6 })}
      ${textLabel(666, 512, 'Dingboche', '4,450m', { anchor: 'middle', nameSize: 11.4 })}
      ${textLabel(786, 464, 'Chhukung', '4,700m', { nameSize: 11 })}
      ${textLabel(718, 366, 'KONGMA LA', '5,535m', { nameSize: 10.8, altSize: 9.4, nameWeight: 700 })}
      ${textLabel(588, 326, 'Lobuche', '4,910m', { anchor: 'end', nameSize: 10.6, altSize: 9.2 })}
      ${textLabel(615, 266, 'Gorak Shep', '5,180m', { anchor: 'end', nameSize: 11.2 })}
      ${textLabel(598, 214, 'Kala Patthar', '5,545m', { anchor: 'end', nameSize: 10.8 })}
      ${textLabel(724, 180, 'EVEREST BASE CAMP', '5,364m', { nameSize: 13, altSize: 10.8, nameWeight: 700 })}
      ${textLabel(536, 386, 'Dzongla', '4,830m', { anchor: 'middle', nameSize: 10.2, altSize: 9 })}
      ${textLabel(474, 304, 'CHO LA', '5,420m', { anchor: 'middle', nameSize: 10.8, altSize: 9.4, nameWeight: 700 })}
      ${textLabel(412, 396, 'Thangnak', '4,700m', { anchor: 'middle', nameSize: 10.2, altSize: 9 })}
      ${textLabel(324, 368, 'Gokyo', '4,750m', { anchor: 'end', nameSize: 11.2 })}
      ${textLabel(244, 376, 'RENJO LA', '5,360m', { anchor: 'end', nameSize: 10.8, altSize: 9.4, nameWeight: 700 })}
      ${textLabel(202, 540, 'Lungden', '4,368m', { anchor: 'end', nameSize: 11.2 })}
      ${textLabel(234, 650, 'Thame', '3,820m', { anchor: 'end', nameSize: 10.8 })}
    `,
  },

  // ==================== 8. PIKEY PEAK TREK (9 Days) ====================
  {
    slug: 'pikey-peak-trek',
    title: 'PIKEY PEAK TREK — 9 DAYS',
    subtitle: 'LOWER EVEREST • PIKEY PEAK SUNRISE (4,065m)',
    regionKey: 'KHUMBU',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, road: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 9: Final Departure from Kathmandu',
    body: `
      ${secondaryPath('M 684,480 C 718,402 742,324 766,260')}
      <text x="748" y="346" text-anchor="end" font-size="9.6" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">To Lukla / EBC</text>

      ${roadPath('M 192,1004 C 242,930 286,866 322,796')}
      ${roadPath('M 716,612 C 566,766 382,912 192,1020')}
      ${roadIcon(262, 898, 0.9)}
      ${roadIcon(486, 822, 0.9)}
      <text x="242" y="886" text-anchor="end" font-size="9.8" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Dhap Bazaar</text>
      <text x="510" y="846" text-anchor="start" font-size="9.8" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Phaplu – Kathmandu (D8)</text>

      ${mainPath('M 322,796 C 344,724 374,648 408,582 C 440,518 470,466 502,424 C 538,376 576,374 612,418 C 646,458 672,492 694,536 C 708,564 714,588 716,612')}

      ${hikerIcon(356, 694, { scale: 0.9, flip: false })}
      ${stupaIcon(92, 1004, 0.94)}

      ${peakIcon(668, 178, { scale: 1.15, label: 'Mt. Everest', alt: '8,848.86m', labelDy: 15, bold: true, hero: true })}
      ${peakIcon(848, 224, { scale: 0.92, label: 'Mt. Makalu', alt: '8,485m', labelDy: 14 })}
      ${peakIcon(526, 224, { scale: 0.94, label: 'Numbur', alt: '6,959m', labelDy: 14 })}
      ${peakIcon(316, 286, { scale: 0.94, label: 'Gaurishankar', alt: '7,134m', labelDy: 14 })}
      ${peakIcon(378, 398, { scale: 0.88, label: 'Karyolung', alt: '6,511m', labelDy: 14 })}

      ${pinIcon(516, 404, { scale: 1.24, fill: AMBER, halo: true })}
      ${templeIcon(688, 452, 0.86)}
      ${textLabel(706, 450, 'Thupten Chholing', 'Monastery', { nameSize: 9.8, altSize: 9, gap: 11 })}

      <g filter="url(#softShadow)">
        ${stayCluster(164, 1030, [1, 8], { r: 11.4, spacing: 24 })}
        ${stayBadge(322, 796, 2)}
        ${stayBadge(388, 624, 3)}
        ${stayBadge(456, 492, 4)}
        ${stayBadge(566, 384, 5)}
        ${stayBadge(668, 492, 6)}
        ${stayBadge(716, 612, 7)}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.6 })}
      ${textLabel(300, 796, 'Dhap Bazaar', '2,850m', { anchor: 'end', nameSize: 12.4 })}
      ${textLabel(366, 624, 'Jhapre', '2,920m', { anchor: 'end', nameSize: 12.4 })}
      ${textLabel(436, 490, 'Pikey Base Camp', '3,640m', { anchor: 'end', nameSize: 12 })}
      ${textLabel(516, 356, 'PIKEY PEAK SUMMIT', '4,065m', { anchor: 'middle', nameSize: 13, altSize: 11, nameWeight: 700 })}
      ${textLabel(592, 384, 'Jasmane Bhanjyang', '3,550m', { nameSize: 11.6 })}
      ${textLabel(646, 514, 'Junbesi', '2,700m', { anchor: 'end', nameSize: 12.2 })}
      ${textLabel(738, 614, 'Phaplu', '2,469m', { nameSize: 12.4 })}
    `,
  },

  // ==================== 9. ROLWALING VALLEY TREK (19 Days) ====================
  {
    slug: 'rolwaling-valley-trek',
    title: 'ROLWALING VALLEY TREK — 19 DAYS',
    subtitle: 'TSHO ROLPA LAKE • TASHI LAPCHA PASS (5,755m)',
    regionKey: 'ROLWALING',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, road: true, flight: true, pass: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 19: Final Departure from Kathmandu',
    body: `
      ${roadPath('M 148,996 C 188,890 226,796 258,720')}
      ${roadIcon(206, 862, 0.9)}
      <text x="184" y="866" text-anchor="end" font-size="9.6" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Gongar (6 hrs)</text>

      ${flightArc('M 766,642 C 632,786 416,928 196,1022')}
      ${planeIcon(536, 826, 146, 0.92)}
      <text x="526" y="856" text-anchor="start" font-size="9.6" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">Flight: Lukla – KTM (D17)</text>

      ${mainPath('M 258,720 C 276,650 296,574 328,504 C 362,430 402,388 456,374 C 504,362 552,360 598,358 C 646,356 686,350 726,356 C 756,362 778,386 786,422 C 796,464 786,510 778,560 C 772,594 768,620 766,642')}

      <!-- Tsho Rolpa Glacial Lake -->
      ${lakeShape('M 508,350 C 534,340 562,346 566,362 C 568,376 538,384 512,376 C 498,372 496,358 508,350 Z', { strokeWidth: 1.8 })}

      ${passIcon(712, 354, 8)}
      ${hikerIcon(356, 444, { scale: 0.88, flip: false })}
      ${stupaIcon(92, 1004, 0.94)}

      ${peakIcon(288, 326, { scale: 1.08, label: 'Gaurishankar', alt: '7,134m', labelDy: 15, bold: true })}
      ${peakIcon(456, 212, { scale: 1.0, label: 'Melungtse', alt: '7,181m', labelDy: 14 })}
      ${peakIcon(668, 224, { scale: 0.94, label: 'Pachermo', alt: '6,187m', labelDy: 14 })}
      ${peakIcon(876, 276, { scale: 1.02, label: 'Mt. Everest', alt: '8,848.86m', labelDy: 14, bold: true })}

      ${pinIcon(536, 362, { scale: 1.12, fill: AMBER, halo: true })}

      <g filter="url(#softShadow)">
        ${stayCluster(162, 1030, [1, 17, 18], { r: 10.4, spacing: 22, layout: 'row' })}
        ${stayBadge(258, 720, 2, { r: 11 })}
        ${stayBadge(284, 622, 3, { r: 11 })}
        ${stayBadge(318, 524, 4, { r: 11 })}
        ${stayCluster(382, 424, [5, 6], { r: 10.4, spacing: 22 })}
        ${stayCluster(462, 376, [7, 8], { r: 10.4, spacing: 22 })}
        ${stayBadge(536, 362, 9, { r: 11 })}
        ${stayBadge(608, 356, 10, { r: 11 })}
        ${stayBadge(664, 354, 11, { r: 11 })}
        ${stayBadge(766, 386, 12, { r: 11 })}
        ${stayCluster(786, 464, [13, 14], { r: 10.4, spacing: 22 })}
        ${stayBadge(776, 558, 15, { r: 11 })}
        ${stayBadge(766, 642, 16, { r: 11 })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.2 })}
      ${textLabel(280, 720, 'Simigaon', '2,019m', { nameSize: 11.8 })}
      ${textLabel(304, 622, 'Gyalche', '2,990m', { nameSize: 11.6 })}
      ${textLabel(340, 524, 'Dongang', '2,791m', { nameSize: 11.6 })}
      ${textLabel(356, 404, 'Beding', '3,690m', { anchor: 'end', nameSize: 11.8 })}
      ${textLabel(462, 342, 'Na Gaon', '4,180m', { anchor: 'middle', nameSize: 11.4 })}
      ${textLabel(536, 400, 'TSHO ROLPA', '4,540m', { anchor: 'middle', nameSize: 11.4, altSize: 9.8, nameWeight: 700 })}
      ${textLabel(608, 326, 'Glacier Camp', '4,880m', { anchor: 'middle', nameSize: 10.2, altSize: 9 })}
      ${textLabel(664, 388, 'High Camp', '5,010m', { anchor: 'middle', nameSize: 10.2, altSize: 9 })}
      ${textLabel(712, 316, 'TASHI LAPCHA PASS', '5,755m', { anchor: 'middle', nameSize: 11.6, altSize: 9.8, nameWeight: 700 })}
      ${textLabel(788, 386, 'Ngole', '5,110m', { nameSize: 11.2 })}
      ${textLabel(824, 464, 'Thame', '3,820m', { nameSize: 11.8 })}
      ${textLabel(798, 558, 'Namche', '3,440m', { nameSize: 11.8 })}
      ${textLabel(788, 642, 'Lukla', '2,860m', { nameSize: 12 })}
    `,
  },
];

const isDirect = process.argv[1] && process.argv[1].endsWith('wave2-everest.mjs');
if (isDirect) {
  const only = parseOnlyArg();
  const pngs = renderMaps(WAVE2_SPECS, { only });
  if (!only || pngs.length > 1) {
    renderContactSheets(pngs, 'wave2', SCRATCH);
  }
  console.log(`Wave 2 complete: ${pngs.length} map(s) rendered.`);
}
