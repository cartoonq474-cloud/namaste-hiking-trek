#!/usr/bin/env node
/**
 * Wave 3: 9 Annapurna Sanctuary & Southern Ridges Maps
 * - mardi-himal-trek (8d)
 * - khopra-ridge-trek (15d)
 * - ghorepani-poon-hill-trek (5d)
 * - mohare-danda-trek (6d)
 * - panchase-trek (5d)
 * - annapurna-sanctuary-trek (11d)
 * - poon-hill-abc-trek (14d)
 * - annapurna-base-camp-luxury-trek (15d)
 * - annapurna-base-camp-trek (12d unified vector refresh)
 */

import {
  peakIcon, passIcon, planeIcon, roadIcon, hikerIcon, stupaIcon, templeIcon,
  lakeShape, pinIcon, stayBadge, stayCluster, textLabel,
  mainPath, secondaryPath, roadPath, flightArc,
  renderMaps, renderContactSheets, parseOnlyArg, PALETTE,
} from '../lib/trek-map-engine.mjs';

const SCRATCH = 'C:/Users/ASUS/.gemini/antigravity/brain/ad07dc4e-0962-4344-8d49-62e5d82ccee3/scratch';
const { AMBER, AMBER_LIGHT, SLATE_LIGHT, ROAD_BLUE } = PALETTE;

const phewaLake = (tx = 0, ty = 0) => `
  <g transform="translate(${tx},${ty})">
    ${lakeShape('M 544,828 C 566,812 598,816 604,834 C 608,848 584,864 556,858 C 538,854 532,838 544,828 Z', { strokeWidth: 1.5 })}
    <text x="572" y="872" text-anchor="middle" font-size="9.5" font-weight="600" fill="#0284C7" paint-order="stroke" stroke="#fff" stroke-width="2.5">Phewa Lake</text>
  </g>
`;

const ktmPokharaDrive = (daysText = 'Drive: 6–7 hrs') => `
  ${roadPath('M 192,1012 C 336,966 476,920 584,846')}
  ${roadIcon(416, 944, 0.9)}
  <text x="416" y="968" text-anchor="middle" font-size="9.6" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">${daysText}</text>
`;

const ktmPokharaFlight = (daysText = 'Flight: 25 min') => `
  ${flightArc('M 192,1014 C 316,906 462,866 584,842')}
  ${planeIcon(386, 898, -16, 0.92)}
  <text x="386" y="878" text-anchor="middle" font-size="9.6" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">${daysText}</text>
`;

export const WAVE3_SPECS = [
  // ==================== 1. MARDI HIMAL TREK (8 Days) ====================
  {
    slug: 'mardi-himal-trek',
    title: 'MARDI HIMAL TREK — 8 DAYS',
    subtitle: 'RIDGE TRAIL • MARDI HIMAL BASE CAMP (4,500m)',
    regionKey: 'ANNAPURNA',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, road: true, flight: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 8: Final Departure from Kathmandu',
    body: `
      ${secondaryPath('M 480,680 C 424,616 392,540 378,456')}
      <text x="364" y="486" text-anchor="end" font-size="9.6" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">To ABC Sanctuary</text>

      ${ktmPokharaFlight('Flight: Day 2 & Day 7')}
      ${phewaLake(0, 0)}
      ${roadPath('M 584,842 C 542,796 510,750 482,704')}
      ${roadPath('M 560,640 C 578,708 588,772 588,836')}
      ${roadIcon(536, 772, 0.84)}
      ${roadIcon(582, 738, 0.84)}
      <text x="518" y="778" text-anchor="end" font-size="9.2" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Kande</text>
      <text x="598" y="740" font-size="9.2" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Sidhing Drive</text>

      ${mainPath('M 482,704 C 482,654 494,606 508,554 C 522,500 536,446 544,394 C 550,354 556,314 560,282 C 556,356 562,438 564,518 C 566,574 564,612 560,640')}

      ${hikerIcon(516, 488, { scale: 0.9, flip: false })}
      ${stupaIcon(92, 1004, 0.94)}

      ${peakIcon(456, 200, { scale: 1.12, label: 'Annapurna I', alt: '8,091m', labelDy: 15, bold: true, hero: true })}
      ${peakIcon(276, 304, { scale: 0.96, label: 'Annapurna South', alt: '7,219m', labelDy: 14 })}
      ${peakIcon(378, 366, { scale: 0.88, label: 'Hiunchuli', alt: '6,441m', labelDy: 14 })}
      ${peakIcon(668, 224, { scale: 0.92, label: 'Mardi Himal', alt: '5,587m', labelDy: 14 })}
      ${peakIcon(786, 316, { scale: 1.06, label: 'Machhapuchhre', alt: '6,993m', labelDy: 14, bold: true })}

      ${pinIcon(560, 282, { scale: 1.24, fill: AMBER, halo: true })}
      ${pinIcon(552, 344, { scale: 0.86, fill: AMBER_LIGHT })}
      ${textLabel(534, 344, 'Viewpoint', '4,200m', { anchor: 'end', nameSize: 10, altSize: 9, gap: 11 })}

      <g filter="url(#softShadow)">
        ${stayCluster(164, 1030, [1, 7], { r: 11.4, spacing: 24 })}
        ${stayBadge(606, 842, 6)}
        ${stayBadge(482, 704, 2)}
        ${stayBadge(508, 554, 3)}
        ${stayBadge(544, 396, 4)}
        ${stayBadge(564, 514, 5)}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,355m', { anchor: 'middle', nameSize: 12.4 })}
      ${textLabel(628, 842, 'Pokhara', '822m', { nameSize: 12.4 })}
      ${textLabel(460, 706, 'Pitam Deurali', '2,100m', { anchor: 'end', nameSize: 12 })}
      ${textLabel(486, 554, 'Rest Camp', '2,650m', { anchor: 'end', nameSize: 12 })}
      ${textLabel(522, 400, 'High Camp', '3,550m', { anchor: 'end', nameSize: 12 })}
      ${textLabel(586, 514, 'Badal Danda', '3,210m', { nameSize: 12 })}
      ${textLabel(580, 270, 'MARDI HIMAL BC', '4,500m', { nameSize: 13.2, altSize: 11, nameWeight: 700 })}
    `,
  },

  // ==================== 2. KHOPRA RIDGE TREK (15 Days) ====================
  {
    slug: 'khopra-ridge-trek',
    title: 'KHOPRA RIDGE TREK — 15 DAYS',
    subtitle: 'KHAYER LAKE (4,700m) • POON HILL • MOHARE DANDA',
    regionKey: 'ANNAPURNA',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, road: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 15: Final Departure from Kathmandu',
    body: `
      ${ktmPokharaDrive('Drive: Kathmandu – Pokhara (D2 & D14)')}
      ${phewaLake(44, 0)}
      ${roadPath('M 618,842 C 562,802 512,764 468,728')}
      ${roadIcon(540, 784, 0.86)}
      <text x="540" y="810" text-anchor="middle" font-size="9.4" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Nayapul</text>

      <!-- Loop: Nayapul -> Ghandruk -> Tadapani -> Bayeli Kharka -> Upper Chistibung -> Khopra Ridge -> Khayer Lake -> Swanta -> Ghorepani -> Mohare -> Tikhedhunga -> Nayapul -->
      ${mainPath('M 468,728 C 516,668 552,616 566,568 C 578,524 560,478 524,444 C 488,410 462,380 434,344 C 414,318 394,296 368,284')}
      ${secondaryPath('M 368,284 C 378,248 398,214 422,190')}
      ${mainPath('M 368,284 C 344,328 328,390 318,460 C 310,516 324,562 344,600 C 362,634 388,656 416,676 C 438,692 454,710 468,728')}

      ${lakeShape('M 412,182 C 424,174 440,178 438,192 C 436,202 414,202 412,182 Z', { strokeWidth: 1.5 })}
      ${pinIcon(424, 186, { scale: 0.94, fill: AMBER_LIGHT })}
      ${pinIcon(368, 282, { scale: 1.2, fill: AMBER, halo: true })}
      ${pinIcon(324, 524, { scale: 0.9, fill: AMBER_LIGHT })}

      ${peakIcon(164, 336, { scale: 1.04, label: 'Dhaulagiri I', alt: '8,167m', labelDy: 14, bold: true })}
      ${peakIcon(576, 178, { scale: 1.06, label: 'Annapurna I', alt: '8,091m', labelDy: 14, bold: true })}
      ${peakIcon(668, 268, { scale: 0.92, label: 'Annapurna South', alt: '7,219m', labelDy: 14 })}
      ${peakIcon(814, 344, { scale: 0.94, label: 'Machhapuchhre', alt: '6,993m', labelDy: 14 })}
      ${peakIcon(316, 188, { scale: 0.88, label: 'Nilgiri', alt: '7,061m', labelDy: 14 })}

      ${stupaIcon(92, 1004, 0.94)}

      <g filter="url(#softShadow)">
        ${stayCluster(164, 1030, [1, 14], { r: 11.2, spacing: 24 })}
        ${stayCluster(622, 842, [2, 13], { r: 11, spacing: 23 })}
        ${stayBadge(544, 622, 3, { r: 11 })}
        ${stayBadge(566, 514, 4, { r: 11 })}
        ${stayBadge(492, 412, 5, { r: 11 })}
        ${stayBadge(430, 340, 6, { r: 11 })}
        ${stayCluster(356, 286, [7, 8], { r: 10.6, spacing: 22.5 })}
        ${stayBadge(324, 420, 9, { r: 11 })}
        ${stayBadge(322, 504, 10, { r: 11 })}
        ${stayBadge(356, 616, 11, { r: 11 })}
        ${stayBadge(418, 680, 12, { r: 11 })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,355m', { anchor: 'middle', nameSize: 12.2 })}
      ${textLabel(656, 842, 'Pokhara', '822m', { nameSize: 12.2 })}
      ${textLabel(482, 748, 'Nayapul', '1,070m', { anchor: 'middle', nameSize: 10.8, altSize: 9.4 })}
      ${textLabel(564, 622, 'Ghandruk', '1,940m', { nameSize: 11.8 })}
      ${textLabel(586, 514, 'Tadapani', '2,630m', { nameSize: 11.8 })}
      ${textLabel(512, 412, 'Bayeli Kharka', '3,460m', { nameSize: 11.4 })}
      ${textLabel(450, 338, 'Chistibung', '2,950m', { nameSize: 11.2 })}
      ${textLabel(326, 274, 'KHOPRA RIDGE', '3,660m', { anchor: 'end', nameSize: 12.4, altSize: 10.4, nameWeight: 700 })}
      ${textLabel(446, 186, 'Khayer Lake', '4,700m', { nameSize: 11, altSize: 9.8, nameWeight: 700 })}
      ${textLabel(304, 420, 'Swanta', '2,260m', { anchor: 'end', nameSize: 11.4 })}
      ${textLabel(302, 502, 'Ghorepani', '2,880m', { anchor: 'end', nameSize: 11.6 })}
      ${textLabel(308, 534, 'Poon Hill 3,210m', '', { anchor: 'end', nameSize: 9.4 })}
      ${textLabel(336, 620, 'Mohare Danda', '3,300m', { anchor: 'end', nameSize: 11.4 })}
      ${textLabel(396, 696, 'Tikhedhunga', '1,480m', { anchor: 'end', nameSize: 11.2 })}
    `,
  },

  // ==================== 3. GHOREPANI POON HILL TREK (5 Days) ====================
  {
    slug: 'ghorepani-poon-hill-trek',
    title: 'GHOREPANI POON HILL TREK — 5 DAYS',
    subtitle: 'POON HILL SUNRISE (3,210m) • GHANDRUK LOOP',
    regionKey: 'ANNAPURNA',
    insetX: 696, insetY: 706,
    legend: { season: 'Oct–May', mainTrail: true, secondaryTrail: true, road: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 5: Return to Pokhara',
    body: `
      ${secondaryPath('M 612,482 C 638,402 652,326 656,262')}
      <text x="640" y="346" text-anchor="end" font-size="9.6" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">To ABC Sanctuary</text>

      ${phewaLake(0, 0)}
      ${roadPath('M 564,842 C 482,812 404,784 344,752')}
      ${roadIcon(456, 796, 0.92)}
      <text x="452" y="822" text-anchor="middle" font-size="10" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Pokhara – Nayapul (1.5–2 hrs)</text>

      ${mainPath('M 344,752 C 304,678 292,598 310,518 C 324,458 368,426 426,422 C 492,418 564,442 612,482 C 642,516 638,574 606,626 C 566,688 476,724 344,752')}

      ${hikerIcon(316, 616, { scale: 0.92, flip: false })}
      ${peakIcon(164, 334, { scale: 1.06, label: 'Dhaulagiri I', alt: '8,167m', labelDy: 14, bold: true })}
      ${peakIcon(498, 200, { scale: 1.08, label: 'Annapurna I', alt: '8,091m', labelDy: 14, bold: true })}
      ${peakIcon(624, 240, { scale: 0.94, label: 'Annapurna South', alt: '7,219m', labelDy: 14 })}
      ${peakIcon(786, 304, { scale: 0.98, label: 'Machhapuchhre', alt: '6,993m', labelDy: 14 })}
      ${peakIcon(738, 412, { scale: 0.88, label: 'Hiunchuli', alt: '6,441m', labelDy: 14 })}

      ${pinIcon(362, 378, { scale: 1.28, fill: AMBER, halo: true })}
      ${secondaryPath('M 346,456 C 350,428 356,404 362,378')}

      <g filter="url(#softShadow)">
        ${stayBadge(584, 842, 5)}
        ${stayBadge(302, 580, 1)}
        ${stayBadge(346, 456, 2)}
        ${stayBadge(558, 448, 3)}
        ${stayBadge(618, 594, 4)}
      </g>

      ${textLabel(606, 842, 'Pokhara', '822m', { nameSize: 12.8 })}
      ${textLabel(326, 774, 'Nayapul / Kimche', '1,070m', { anchor: 'end', nameSize: 11.4, altSize: 9.8 })}
      ${textLabel(280, 580, 'Ulleri', '1,960m', { anchor: 'end', nameSize: 12.8 })}
      ${textLabel(324, 460, 'Ghorepani', '2,874m', { anchor: 'end', nameSize: 12.8 })}
      ${textLabel(362, 336, 'POON HILL SUNRISE', '3,210m', { anchor: 'middle', nameSize: 13.4, altSize: 11.2, nameWeight: 700 })}
      ${textLabel(558, 418, 'Tadapani', '2,630m', { anchor: 'middle', nameSize: 12.8 })}
      ${textLabel(640, 594, 'Ghandruk Village', '1,940m', { nameSize: 12.6 })}
    `,
  },

  // ==================== 4. MOHARE DANDA TREK (6 Days) ====================
  {
    slug: 'mohare-danda-trek',
    title: 'MOHARE DANDA TREK — 6 DAYS',
    subtitle: 'ECO-COMMUNITY RIDGE • MOHARE DANDA (3,300m)',
    regionKey: 'ANNAPURNA',
    insetX: 696, insetY: 706,
    legend: { season: 'Oct–May', mainTrail: true, secondaryTrail: true, road: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 6: Pokhara Leisure / Return to Kathmandu',
    body: `
      ${phewaLake(0, 0)}
      ${roadPath('M 544,832 C 424,804 316,746 258,684')}
      ${roadPath('M 526,704 C 542,756 558,798 564,832')}
      ${roadIcon(378, 764, 0.9)}
      ${roadIcon(548, 768, 0.86)}
      <text x="366" y="790" text-anchor="middle" font-size="9.6" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Galeshwor (3 hrs)</text>
      <text x="566" y="768" font-size="9.4" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Nayapul Drive</text>

      ${mainPath('M 258,684 C 246,606 252,528 286,464 C 318,402 368,364 426,374 C 482,384 514,448 518,528 C 522,598 524,654 526,704')}

      ${pinIcon(426, 372, { scale: 1.28, fill: AMBER, halo: true })}
      ${secondaryPath('M 392,382 C 374,344 356,314 344,296')}
      ${pinIcon(344, 296, { scale: 0.86, fill: AMBER_LIGHT })}
      ${textLabel(326, 296, 'Poon Hill View', '3,210m (Optional)', { anchor: 'end', nameSize: 9.8, altSize: 9 })}

      ${peakIcon(184, 304, { scale: 1.08, label: 'Dhaulagiri I', alt: '8,167m', labelDy: 14, bold: true })}
      ${peakIcon(388, 224, { scale: 0.92, label: 'Tukuche', alt: '6,920m', labelDy: 14 })}
      ${peakIcon(526, 200, { scale: 1.08, label: 'Annapurna I', alt: '8,091m', labelDy: 14, bold: true })}
      ${peakIcon(668, 268, { scale: 0.94, label: 'Annapurna South', alt: '7,219m', labelDy: 14 })}
      ${peakIcon(814, 356, { scale: 0.96, label: 'Machhapuchhre', alt: '6,993m', labelDy: 14 })}

      ${hikerIcon(262, 540, { scale: 0.9, flip: false })}

      <g filter="url(#softShadow)">
        ${stayCluster(596, 842, [5, 6], { r: 11.2, spacing: 23.5 })}
        ${stayBadge(256, 616, 1)}
        ${stayBadge(294, 464, 2)}
        ${stayBadge(426, 374, 3)}
        ${stayBadge(516, 526, 4)}
      </g>

      ${textLabel(632, 842, 'Pokhara', '822m', { nameSize: 12.6 })}
      ${textLabel(238, 696, 'Galeshwor', '1,170m', { anchor: 'end', nameSize: 11.2, altSize: 9.6 })}
      ${textLabel(234, 616, 'Bans Kharka', '1,526m', { anchor: 'end', nameSize: 12.4 })}
      ${textLabel(272, 464, 'Nangi Village', '2,300m', { anchor: 'end', nameSize: 12.4 })}
      ${textLabel(438, 336, 'MOHARE DANDA', '3,300m', { anchor: 'start', nameSize: 13.2, altSize: 11, nameWeight: 700 })}
      ${textLabel(538, 526, 'Ulleri', '1,960m', { nameSize: 12.6 })}
      ${textLabel(506, 712, 'Nayapul', '1,070m', { anchor: 'end', nameSize: 11.2, altSize: 9.6 })}
    `,
  },

  // ==================== 5. PANCHASE TREK (5 Days) ====================
  {
    slug: 'panchase-trek',
    title: 'PANCHASE TREK — 5 DAYS',
    subtitle: 'POKHARA VALLEY • PANCHASE PEAK (2,500m)',
    regionKey: 'ANNAPURNA',
    insetX: 696, insetY: 706,
    legend: { season: 'Year-Round (Best Oct–May)', mainTrail: true, road: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 5: Pokhara / Onward Departure',
    body: `
      ${lakeShape('M 548,790 C 584,756 644,760 656,792 C 666,818 626,846 578,838 C 546,832 532,808 548,790 Z', { strokeWidth: 2 })}
      <text x="602" y="806" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0284C7" paint-order="stroke" stroke="#fff" stroke-width="2.5">Phewa Lake</text>

      ${roadPath('M 498,536 C 562,566 616,640 622,742')}
      ${roadIcon(586, 620, 0.9)}
      <text x="608" y="616" font-size="9.8" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Naudanda – Pokhara</text>

      ${mainPath('M 548,808 C 488,804 422,794 366,762 C 304,724 274,650 282,566 C 288,504 316,456 356,436 C 398,416 446,472 498,536')}

      ${templeIcon(506, 782, 0.92)}
      ${textLabel(506, 756, 'Peace Pagoda', '1,100m', { anchor: 'middle', nameSize: 10, altSize: 9 })}
      ${hikerIcon(316, 676, { scale: 0.92, flip: true })}

      ${pinIcon(356, 434, { scale: 1.28, fill: AMBER, halo: true })}

      ${peakIcon(206, 294, { scale: 1.04, label: 'Dhaulagiri I', alt: '8,167m', labelDy: 14, bold: true })}
      ${peakIcon(434, 212, { scale: 1.08, label: 'Annapurna I', alt: '8,091m', labelDy: 14, bold: true })}
      ${peakIcon(576, 240, { scale: 0.94, label: 'Annapurna South', alt: '7,219m', labelDy: 14 })}
      ${peakIcon(738, 268, { scale: 1.04, label: 'Machhapuchhre', alt: '6,993m', labelDy: 14, bold: true })}
      ${peakIcon(876, 336, { scale: 0.92, label: 'Mt. Manaslu', alt: '8,163m', labelDy: 14 })}

      <g filter="url(#softShadow)">
        ${stayCluster(646, 754, [4, 5], { r: 11.4, spacing: 24 })}
        ${stayBadge(396, 774, 1)}
        ${stayBadge(284, 566, 2)}
        ${stayBadge(454, 488, 3)}
      </g>

      ${textLabel(682, 754, 'Pokhara', '822m', { nameSize: 12.8 })}
      ${textLabel(396, 804, 'Bumdi Village', '1,520m', { anchor: 'middle', nameSize: 12.6 })}
      ${textLabel(262, 566, 'Panchase Bhanjyang', '2,065m', { anchor: 'end', nameSize: 12.4 })}
      ${textLabel(356, 392, 'PANCHASE PEAK', '2,500m', { anchor: 'middle', nameSize: 13.4, altSize: 11.2, nameWeight: 700 })}
      ${textLabel(476, 480, 'Bhadaure', '1,670m', { nameSize: 12.6 })}
      ${textLabel(526, 526, 'Naudanda', '1,440m', { nameSize: 11.2, altSize: 9.6 })}
    `,
  },

  // ==================== 6. ANNAPURNA SANCTUARY TREK (11 Days) ====================
  {
    slug: 'annapurna-sanctuary-trek',
    title: 'ANNAPURNA SANCTUARY TREK — 11 DAYS',
    subtitle: 'MODI KHOLA GORGE • ANNAPURNA BASE CAMP (4,130m)',
    regionKey: 'ANNAPURNA',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, road: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 11: Final Departure from Kathmandu',
    body: `
      ${ktmPokharaDrive('Drive: Kathmandu – Pokhara (D2 & D10)')}
      ${phewaLake(0, 0)}
      ${roadPath('M 584,842 C 556,772 528,708 504,648')}
      ${roadIcon(548, 742, 0.88)}
      <text x="568" y="746" font-size="9.6" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Ghandruk / Jhinu</text>

      ${mainPath('M 504,648 C 480,584 480,518 494,454 C 508,392 528,334 548,282 C 562,248 566,226 566,210')}
      ${mainPath('M 504,648 C 528,608 548,572 558,524')}
      ${hikerIcon(516, 386, { scale: 0.9, flip: false })}
      ${stupaIcon(92, 1004, 0.94)}

      ${peakIcon(456, 174, { scale: 1.15, label: 'Annapurna I', alt: '8,091m', labelDy: 15, bold: true, hero: true })}
      ${peakIcon(276, 266, { scale: 0.96, label: 'Annapurna South', alt: '7,219m', labelDy: 14 })}
      ${peakIcon(378, 356, { scale: 0.9, label: 'Hiunchuli', alt: '6,441m', labelDy: 14 })}
      ${peakIcon(786, 286, { scale: 1.06, label: 'Machhapuchhre', alt: '6,993m', labelDy: 14, bold: true })}
      ${peakIcon(748, 178, { scale: 0.92, label: 'Gangapurna', alt: '7,455m', labelDy: 14 })}

      ${pinIcon(566, 210, { scale: 1.24, fill: AMBER, halo: true })}
      ${pinIcon(548, 282, { scale: 0.88, fill: AMBER_LIGHT })}

      <g filter="url(#softShadow)">
        ${stayCluster(164, 1030, [1, 10], { r: 11.2, spacing: 24 })}
        ${stayCluster(616, 842, [2, 9], { r: 11.2, spacing: 23.5 })}
        ${stayBadge(484, 576, 3)}
        ${stayCluster(494, 460, [4, 7], { r: 11.2, spacing: 23.5 })}
        ${stayBadge(520, 360, 5)}
        ${stayBadge(566, 216, 6)}
        ${stayBadge(558, 524, 8)}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.4 })}
      ${textLabel(652, 842, 'Pokhara', '820m', { nameSize: 12.4 })}
      ${textLabel(464, 576, 'Chhomrong', '2,170m', { anchor: 'end', nameSize: 12.4 })}
      ${textLabel(456, 460, 'Bamboo', '2,310m', { anchor: 'end', nameSize: 12.4 })}
      ${textLabel(498, 358, 'Deurali', '3,230m', { anchor: 'end', nameSize: 12.4 })}
      ${textLabel(568, 286, 'MBC', '3,700m', { nameSize: 11.4 })}
      ${textLabel(588, 206, 'ANNAPURNA BC', '4,130m', { nameSize: 13.4, altSize: 11.2, nameWeight: 700 })}
      ${textLabel(580, 524, 'Jhinu Danda', '1,780m (Hot Springs)', { nameSize: 11.8, altSize: 9.8 })}
    `,
  },

  // ==================== 7. POON HILL & ABC TREK (14 Days) ====================
  {
    slug: 'poon-hill-abc-trek',
    title: 'POON HILL & ABC TREK — 14 DAYS',
    subtitle: 'POON HILL (3,210m) • ANNAPURNA BASE CAMP (4,130m)',
    regionKey: 'ANNAPURNA',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, road: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 14: Final Departure from Kathmandu',
    body: `
      ${ktmPokharaDrive('Drive: Kathmandu – Pokhara (D2 & D13)')}
      ${phewaLake(0, 0)}
      ${roadPath('M 584,842 C 504,804 424,768 356,742')}
      ${roadPath('M 566,642 C 584,710 590,774 588,836')}
      ${roadIcon(472, 792, 0.86)}
      ${roadIcon(586, 738, 0.84)}
      <text x="456" y="818" text-anchor="middle" font-size="9.4" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Nayapul</text>
      <text x="598" y="740" font-size="9.2" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Siwai Drive</text>

      ${mainPath('M 356,742 C 322,672 308,596 318,524 C 326,472 368,450 422,476 C 464,496 492,516 516,498 C 542,478 552,434 556,384 C 562,326 574,268 584,218')}
      ${mainPath('M 584,218 C 584,316 584,418 574,518 C 570,564 568,608 566,642')}
      ${secondaryPath('M 318,524 C 328,484 338,450 344,424')}

      ${pinIcon(344, 424, { scale: 1.0, fill: AMBER_LIGHT })}
      ${pinIcon(584, 218, { scale: 1.24, fill: AMBER, halo: true })}
      ${pinIcon(576, 286, { scale: 0.82, fill: AMBER_LIGHT })}

      ${peakIcon(468, 174, { scale: 1.12, label: 'Annapurna I', alt: '8,091m', labelDy: 15, bold: true, hero: true })}
      ${peakIcon(212, 304, { scale: 0.96, label: 'Dhaulagiri I', alt: '8,167m', labelDy: 14 })}
      ${peakIcon(316, 266, { scale: 0.9, label: 'Annapurna South', alt: '7,219m', labelDy: 14 })}
      ${peakIcon(786, 286, { scale: 1.02, label: 'Machhapuchhre', alt: '6,993m', labelDy: 14, bold: true })}

      ${stupaIcon(92, 1004, 0.94)}

      <g filter="url(#softShadow)">
        ${stayCluster(164, 1030, [1, 13], { r: 11.2, spacing: 24 })}
        ${stayCluster(618, 842, [2, 12], { r: 11, spacing: 23 })}
        ${stayBadge(318, 636, 3, { r: 11 })}
        ${stayBadge(318, 524, 4, { r: 11 })}
        ${stayBadge(418, 474, 5, { r: 11 })}
        ${stayBadge(502, 502, 6, { r: 11 })}
        ${stayBadge(548, 424, 7, { r: 11 })}
        ${stayBadge(564, 344, 8, { r: 11 })}
        ${stayBadge(584, 224, 9, { r: 11 })}
        ${stayBadge(582, 464, 10, { r: 11 })}
        ${stayBadge(572, 574, 11, { r: 11 })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.2 })}
      ${textLabel(654, 842, 'Pokhara', '820m', { nameSize: 12.2 })}
      ${textLabel(340, 762, 'Nayapul', '1,070m', { anchor: 'end', nameSize: 10.6, altSize: 9.2 })}
      ${textLabel(298, 636, 'Ulleri', '1,960m', { anchor: 'end', nameSize: 11.6 })}
      ${textLabel(298, 524, 'Ghorepani', '2,850m', { anchor: 'end', nameSize: 11.8 })}
      ${textLabel(344, 396, 'Poon Hill', '3,210m', { anchor: 'middle', nameSize: 11.2, altSize: 9.8, nameWeight: 700 })}
      ${textLabel(418, 444, 'Tadapani', '2,630m', { anchor: 'middle', nameSize: 11.4 })}
      ${textLabel(498, 534, 'Chhomrong', '2,170m', { anchor: 'middle', nameSize: 11.4 })}
      ${textLabel(526, 420, 'Dovan', '2,600m', { anchor: 'end', nameSize: 11 })}
      ${textLabel(544, 342, 'Deurali', '3,230m', { anchor: 'end', nameSize: 11 })}
      ${textLabel(596, 286, 'MBC', '3,700m', { nameSize: 10.6 })}
      ${textLabel(606, 212, 'ANNAPURNA BC', '4,130m', { nameSize: 13.2, altSize: 11, nameWeight: 700 })}
      ${textLabel(604, 464, 'Bamboo', '2,310m', { nameSize: 11.4 })}
      ${textLabel(594, 574, 'Jhinu Danda', '1,780m (Hot Springs)', { nameSize: 11.2, altSize: 9.4 })}
    `,
  },

  // ==================== 8. ABC LUXURY TREK (13 Days) ====================
  {
    slug: 'annapurna-base-camp-luxury-trek',
    title: 'ABC LUXURY TREK — 13 DAYS',
    subtitle: 'SCENIC FLIGHT • POON HILL (3,210m) • ANNAPURNA BC (4,130m)',
    regionKey: 'ANNAPURNA',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, road: true, flight: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 13: Final Departure from Kathmandu',
    body: `
      ${ktmPokharaFlight('Flight: Day 3 & Day 12')}
      ${phewaLake(0, 0)}
      ${roadPath('M 584,842 C 504,804 424,768 342,724')}
      ${roadPath('M 566,642 C 584,710 590,774 588,836')}
      ${roadIcon(462, 782, 0.86)}
      ${roadIcon(586, 738, 0.84)}
      <text x="446" y="808" text-anchor="middle" font-size="9.4" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">4WD Drive: Banthati</text>
      <text x="598" y="740" font-size="9.2" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Jhinu Drive</text>

      ${mainPath('M 342,724 C 316,656 306,590 318,524 C 328,472 372,448 424,474 C 464,494 494,514 522,494 C 548,474 558,424 564,368 C 570,312 578,260 584,218')}
      ${mainPath('M 584,218 C 586,320 584,424 574,524 C 570,568 568,610 566,642')}
      ${secondaryPath('M 318,524 C 328,484 338,450 344,424')}

      ${pinIcon(344, 424, { scale: 1.0, fill: AMBER_LIGHT })}
      ${pinIcon(584, 218, { scale: 1.24, fill: AMBER, halo: true })}
      ${pinIcon(576, 286, { scale: 0.82, fill: AMBER_LIGHT })}

      ${peakIcon(468, 174, { scale: 1.12, label: 'Annapurna I', alt: '8,091m', labelDy: 15, bold: true, hero: true })}
      ${peakIcon(192, 360, { scale: 0.96, label: 'Dhaulagiri I', alt: '8,167m', labelDy: 14 })}
      ${peakIcon(392, 272, { scale: 0.9, label: 'Annapurna South', alt: '7,219m', labelDy: 14 })}
      ${peakIcon(786, 286, { scale: 1.02, label: 'Machhapuchhre', alt: '6,993m', labelDy: 14, bold: true })}

      ${stupaIcon(92, 1004, 0.94)}

      <g filter="url(#softShadow)">
        ${stayCluster(164, 1030, [1, 2, 12], { r: 10.6, spacing: 22.5, layout: 'row' })}
        ${stayCluster(618, 842, [3, 11], { r: 11, spacing: 23.5 })}
        ${stayBadge(318, 524, 4, { r: 11 })}
        ${stayBadge(420, 472, 5, { r: 11 })}
        ${stayBadge(520, 496, 6, { r: 11 })}
        ${stayBadge(564, 368, 7, { r: 11 })}
        ${stayBadge(584, 224, 8, { r: 11 })}
        ${stayBadge(580, 464, 9, { r: 11 })}
        ${stayBadge(566, 642, 10, { r: 11 })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.2 })}
      ${textLabel(654, 842, 'Pokhara', '820m', { nameSize: 12.2 })}
      ${textLabel(328, 744, 'Banthati', '2,210m', { anchor: 'end', nameSize: 10.8, altSize: 9.2 })}
      ${textLabel(298, 524, 'Ghorepani', '2,874m', { anchor: 'end', nameSize: 11.8 })}
      ${textLabel(344, 396, 'Poon Hill', '3,210m', { anchor: 'middle', nameSize: 11.2, altSize: 9.8, nameWeight: 700 })}
      ${textLabel(420, 442, 'Chuile', '2,309m', { anchor: 'middle', nameSize: 11.4 })}
      ${textLabel(516, 528, 'Sinuwa', '2,360m', { anchor: 'middle', nameSize: 11.4 })}
      ${textLabel(544, 368, 'Deurali', '3,200m', { anchor: 'end', nameSize: 11.6 })}
      ${textLabel(596, 286, 'MBC', '3,700m', { nameSize: 10.8 })}
      ${textLabel(606, 212, 'ANNAPURNA BC', '4,130m', { nameSize: 13.2, altSize: 11, nameWeight: 700 })}
      ${textLabel(602, 464, 'Bamboo', '2,310m', { nameSize: 11.6 })}
      ${textLabel(544, 646, 'Jhinu Danda', '1,780m (Hot Springs)', { anchor: 'end', nameSize: 11.2, altSize: 9.4 })}
    `,
  },

  // ==================== 9. ANNAPURNA BASE CAMP TREK (12 Days — Unified Vector Refresh) ====================
  {
    slug: 'annapurna-base-camp-trek',
    title: 'ANNAPURNA BASE CAMP TREK — 12 DAYS',
    subtitle: 'VIA POON HILL • ANNAPURNA SANCTUARY (4,130m)',
    regionKey: 'ANNAPURNA',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, road: true, lake: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 12: Final Departure from Kathmandu',
    body: `
      ${ktmPokharaDrive('Tourist Bus: Kathmandu – Pokhara (D2 & D11)')}
      ${phewaLake(0, 0)}
      ${roadPath('M 584,842 C 504,804 424,768 356,742')}
      ${roadPath('M 566,642 C 584,710 590,774 588,836')}
      ${roadIcon(472, 792, 0.86)}
      ${roadIcon(586, 738, 0.84)}
      <text x="456" y="818" text-anchor="middle" font-size="9.4" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Nayapul</text>
      <text x="598" y="740" font-size="9.2" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Jhinu Drive</text>

      ${mainPath('M 356,742 C 322,672 308,596 318,524 C 326,472 368,450 422,476 C 464,496 496,516 520,498 C 546,478 558,424 564,368 C 570,312 578,260 584,218')}
      ${mainPath('M 584,218 C 586,320 584,424 574,524 C 570,568 568,610 566,642')}
      ${secondaryPath('M 318,524 C 328,484 338,450 344,424')}

      ${pinIcon(344, 424, { scale: 1.0, fill: AMBER_LIGHT })}
      ${pinIcon(584, 218, { scale: 1.24, fill: AMBER, halo: true })}
      ${pinIcon(576, 286, { scale: 0.82, fill: AMBER_LIGHT })}
      ${pinIcon(572, 578, { scale: 0.86, fill: AMBER_LIGHT })}

      ${peakIcon(468, 174, { scale: 1.12, label: 'Annapurna I', alt: '8,091m', labelDy: 15, bold: true, hero: true })}
      ${peakIcon(212, 304, { scale: 0.96, label: 'Dhaulagiri I', alt: '8,167m', labelDy: 14 })}
      ${peakIcon(316, 266, { scale: 0.9, label: 'Annapurna South', alt: '7,219m', labelDy: 14 })}
      ${peakIcon(786, 286, { scale: 1.02, label: 'Machhapuchhre', alt: '6,993m', labelDy: 14, bold: true })}

      ${stupaIcon(92, 1004, 0.94)}

      <g filter="url(#softShadow)">
        ${stayCluster(164, 1030, [1, 11], { r: 11.2, spacing: 24 })}
        ${stayCluster(618, 842, [2, 10], { r: 11, spacing: 23 })}
        ${stayBadge(318, 636, 3, { r: 11 })}
        ${stayBadge(318, 524, 4, { r: 11 })}
        ${stayBadge(418, 474, 5, { r: 11 })}
        ${stayBadge(516, 498, 6, { r: 11 })}
        ${stayBadge(564, 368, 7, { r: 11 })}
        ${stayBadge(584, 224, 8, { r: 11 })}
        ${stayBadge(580, 464, 9, { r: 11 })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12.2 })}
      ${textLabel(654, 842, 'Pokhara', '910m', { nameSize: 12.2 })}
      ${textLabel(340, 762, 'Nayapul', '1,070m', { anchor: 'end', nameSize: 10.6, altSize: 9.2 })}
      ${textLabel(298, 636, 'Ulleri', '1,960m', { anchor: 'end', nameSize: 11.8 })}
      ${textLabel(298, 524, 'Ghorepani', '2,850m', { anchor: 'end', nameSize: 11.8 })}
      ${textLabel(344, 396, 'Poon Hill', '3,210m', { anchor: 'middle', nameSize: 11.2, altSize: 9.8, nameWeight: 700 })}
      ${textLabel(418, 444, 'Tadapani', '2,500m', { anchor: 'middle', nameSize: 11.4 })}
      ${textLabel(516, 530, 'Sinuwa / Chhomrong', '2,360m', { anchor: 'middle', nameSize: 11.2 })}
      ${textLabel(544, 368, 'Deurali', '3,230m', { anchor: 'end', nameSize: 11.6 })}
      ${textLabel(596, 286, 'MBC', '3,700m', { nameSize: 10.8 })}
      ${textLabel(606, 212, 'ANNAPURNA BC', '4,130m', { nameSize: 13.2, altSize: 11, nameWeight: 700 })}
      ${textLabel(602, 464, 'Bamboo', '2,310m', { nameSize: 11.6 })}
      ${textLabel(594, 578, 'Jhinu Danda', '1,780m (Hot Springs)', { nameSize: 11.2, altSize: 9.4 })}
    `,
  },
];

const isDirect = process.argv[1] && process.argv[1].endsWith('wave3-annapurna-south.mjs');
if (isDirect) {
  const only = parseOnlyArg();
  const pngs = renderMaps(WAVE3_SPECS, { only });
  if (!only || pngs.length > 1) {
    renderContactSheets(pngs, 'wave3', SCRATCH);
  }
  console.log(`Wave 3 complete: ${pngs.length} map(s) rendered.`);
}
