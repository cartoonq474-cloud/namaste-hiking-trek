#!/usr/bin/env node
/**
 * Wave 4: 7 Annapurna Circuit, Tilicho, Nar Phu, Dhaulagiri & Mustang Maps
 * - annapurna-circuit-trek (16d)
 * - annapurna-circuit-trek-with-tilicho-lake (16d)
 * - tilicho-lake-trek (16d)
 * - nar-phu-valley-trek (16d)
 * - dhaulagiri-circuit-trek (20d)
 * - upper-mustang-trek (17d)
 * - lower-mustang-trek (14d)
 */

import {
  peakIcon, passIcon, planeIcon, roadIcon, hikerIcon, stupaIcon, templeIcon,
  lakeShape, pinIcon, stayBadge, stayCluster, textLabel,
  mainPath, secondaryPath, roadPath, flightArc,
  renderMaps, renderContactSheets, parseOnlyArg, PALETTE,
} from '../lib/trek-map-engine.mjs';

const SCRATCH = 'C:/Users/ASUS/.gemini/antigravity/brain/ad07dc4e-0962-4344-8d49-62e5d82ccee3/scratch';
const { AMBER, AMBER_LIGHT, SLATE_LIGHT, ROAD_BLUE } = PALETTE;

// Shared Annapurna Circuit & Tilicho route helper
function buildTilichoCircuitSpec({ slug, title, subtitle, days = 16 }) {
  const is15 = days === 15;
  const roadLabel = is15
    ? 'Drive: Kathmandu – Besisahar – Dharapani (D2)'
    : 'Drive: Kathmandu – Besisahar – Jagat (D2)';
  const flightJomLabel = is15 ? 'Flight: Jomsom – Pokhara (D13)' : 'Flight: Jomsom – Pokhara (D14)';
  const flightKtmLabel = is15 ? 'Flight: D14' : 'Flight: D15';
  const disclaimer = is15
    ? 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 15: Final Departure from Kathmandu'
    : 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 16: Final Departure from Kathmandu';
  const roadD = is15
    ? 'M 192,1022 C 368,996 522,952 612,866 C 652,828 708,716 768,596'
    : 'M 192,1022 C 368,996 522,952 612,866 C 652,828 672,744 756,684';
  const trailStartD = is15
    ? 'M 768,596 C 768,582 766,574 762,566 C 742,502 706,456 664,424 C 626,396 588,382 552,380'
    : 'M 756,684 C 770,644 776,608 762,566 C 742,502 706,456 664,424 C 626,396 588,382 552,380';
  const badgesHtml = is15
    ? `
        ${stayCluster(160, 1030, [1, 14], { r: 10.6, spacing: 22.5 })}
        ${stayBadge(768, 596, 2, { r: 10.8 })}
        ${stayBadge(722, 486, 3, { r: 10.8 })}
        ${stayBadge(652, 418, 4, { r: 10.8 })}
        ${stayCluster(552, 380, [5, 6], { r: 10.4, spacing: 22 })}
        ${stayBadge(448, 478, 7, { r: 10.8 })}
        ${stayBadge(446, 396, 8, { r: 10.8 })}
        ${stayBadge(476, 262, 9, { r: 10.8 })}
        ${stayBadge(430, 236, 10, { r: 10.8 })}
        ${stayBadge(284, 376, 11, { r: 10.8 })}
        ${stayBadge(272, 620, 12, { r: 10.8 })}
        ${stayBadge(448, 876, 13, { r: 10.8 })}`
    : `
        ${stayCluster(160, 1030, [1, 15], { r: 10.6, spacing: 22.5 })}
        ${stayBadge(756, 684, 2, { r: 10.8 })}
        ${stayBadge(768, 596, 3, { r: 10.8 })}
        ${stayBadge(722, 486, 4, { r: 10.8 })}
        ${stayBadge(652, 418, 5, { r: 10.8 })}
        ${stayCluster(552, 380, [6, 7], { r: 10.4, spacing: 22 })}
        ${stayBadge(448, 478, 8, { r: 10.8 })}
        ${stayBadge(446, 396, 9, { r: 10.8 })}
        ${stayBadge(476, 262, 10, { r: 10.8 })}
        ${stayBadge(430, 236, 11, { r: 10.8 })}
        ${stayBadge(284, 376, 12, { r: 10.8 })}
        ${stayBadge(272, 620, 13, { r: 10.8 })}
        ${stayBadge(448, 876, 14, { r: 10.8 })}`;
  const jagatLabel = is15 ? '' : textLabel(778, 686, 'Jagat', '1,300m', { nameSize: 11.4 });

  return {
    slug,
    title,
    subtitle,
    regionKey: 'ANNAPURNA',
    insetX: 696, insetY: 816,
    legend: {
      season: 'Mar–May, Sep–Nov',
      mainTrail: true,
      secondaryTrail: true,
      road: true,
      flight: true,
      pass: true,
      lake: true,
      peak: true,
      overnight: true,
      landmark: true,
    },
    disclaimer,
    body: `
      <!-- Context Trail: Nar Phu side valley -->
      ${secondaryPath('M 762,566 C 788,506 806,438 800,378')}
      <text x="808" y="472" font-size="9.4" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">To Nar Phu</text>

      <!-- Road In -->
      ${roadPath(roadD)}
      ${roadIcon(456, 968, 0.9)}
      <text x="456" y="994" text-anchor="middle" font-size="9.6" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">${roadLabel}</text>

      <!-- Return Flights: Jomsom -> Pokhara -> Kathmandu -->
      ${flightArc('M 272,620 C 314,724 374,804 426,866')}
      ${planeIcon(342, 756, 52, 0.92)}
      <text x="326" y="772" text-anchor="end" font-size="9.4" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">${flightJomLabel}</text>

      ${flightArc('M 426,866 C 344,918 264,964 192,1012')}
      ${planeIcon(312, 938, 148, 0.9)}
      <text x="304" y="922" text-anchor="end" font-size="9.2" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">${flightKtmLabel}</text>

      <!-- Phewa Lake -->
      ${lakeShape('M 396,876 C 406,866 426,866 434,876 C 436,888 416,896 400,890 C 392,886 392,880 396,876 Z', { strokeWidth: 1.3 })}
      <text x="414" y="904" text-anchor="middle" font-size="9" font-weight="600" fill="#0284C7" paint-order="stroke" stroke="#fff" stroke-width="2.5">Phewa Lake</text>

      <!-- Main Trekking Loop -->
      ${mainPath(trailStartD)}

      <!-- Tilicho Side Spur: Manang -> Tilicho BC -> Tilicho Lake -> Siri Kharka -> Yak Kharka -->
      ${mainPath('M 552,380 C 516,412 480,452 448,478 C 424,498 400,502 380,492', { width: 2.8 })}
      ${mainPath('M 448,478 C 446,436 446,394 452,356 C 458,318 468,288 476,262', { width: 2.6 })}

      <!-- Tilicho Lake Polygon -->
      ${lakeShape('M 332,478 C 344,462 372,462 386,478 C 392,494 374,512 348,510 C 330,508 322,492 332,478 Z', { strokeWidth: 1.8 })}

      <!-- Upper Circuit: Yak Kharka -> Thorong Phedi -> Thorong La -> Muktinath -> Jomsom -->
      ${mainPath('M 552,380 C 534,334 508,292 476,262', { width: 2.0 })}
      ${secondaryPath('M 552,380 C 534,334 508,292 476,262')}
      ${mainPath('M 476,262 C 442,238 404,228 368,236 C 328,246 302,286 286,348 C 272,402 268,468 268,536 C 268,572 270,598 272,620')}

      <!-- High Pass Marker -->
      ${passIcon(368, 236, -12)}

      <!-- Peaks (clear of legend y<=345 when x<320) -->
      ${peakIcon(628, 178, { scale: 1.0, label: 'Chulu West', alt: '6,419m', labelDy: 14 })}
      ${peakIcon(776, 224, { scale: 0.94, label: 'Pisang Peak', alt: '6,091m', labelDy: 14 })}
      ${peakIcon(848, 536, { scale: 0.96, label: 'Manaslu', alt: '8,163m', labelDy: 14 })}
      ${peakIcon(576, 548, { scale: 1.02, label: 'Annapurna II', alt: '7,937m', labelDy: 14, bold: true })}
      ${peakIcon(496, 636, { scale: 1.08, label: 'Annapurna I', alt: '8,091m', labelDy: 14, bold: true, hero: true })}
      ${peakIcon(376, 616, { scale: 0.92, label: 'Nilgiri', alt: '7,061m', labelDy: 14 })}
      ${peakIcon(168, 514, { scale: 1.04, label: 'Dhaulagiri I', alt: '8,167m', labelDy: 14, bold: true })}

      ${hikerIcon(698, 502, { scale: 0.86, flip: true })}
      ${stupaIcon(92, 1004, 0.94)}
      ${templeIcon(294, 412, 0.86)}

      ${pinIcon(358, 482, { scale: 1.2, fill: AMBER, halo: true })}
      ${pinIcon(368, 236, { scale: 0.92, fill: AMBER_LIGHT })}

      <g filter="url(#softShadow)">
        ${badgesHtml}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,355m', { anchor: 'middle', nameSize: 12 })}
      ${jagatLabel}
      ${textLabel(788, 596, 'Dharapani', '1,960m', { nameSize: 11.4 })}
      ${textLabel(742, 484, 'Chame', '2,630m', { nameSize: 11.4 })}
      ${textLabel(674, 410, 'Upper Pisang', '3,300m', { nameSize: 11.2 })}
      ${textLabel(566, 352, 'Manang', '3,500m', { anchor: 'middle', nameSize: 12, nameWeight: 700 })}
      ${textLabel(448, 510, 'Tilicho BC', '4,150m', { anchor: 'middle', nameSize: 11 })}
      ${textLabel(358, 530, 'TILICHO LAKE', '4,919m', { anchor: 'middle', nameSize: 11.8, altSize: 10, nameWeight: 700 })}
      ${textLabel(426, 396, 'Siri Kharka', '4,060m', { anchor: 'end', nameSize: 10.8 })}
      ${textLabel(498, 258, 'Yak Kharka', '4,050m', { nameSize: 11.2 })}
      ${textLabel(444, 206, 'Thorong Phedi', '4,450m', { anchor: 'start', nameSize: 10.6 })}
      ${textLabel(348, 198, 'THORONG LA PASS', '5,416m', { anchor: 'middle', nameSize: 12, altSize: 10, nameWeight: 700 })}
      ${textLabel(262, 376, 'Muktinath', '3,710m', { anchor: 'end', nameSize: 11.6 })}
      ${textLabel(252, 622, 'Jomsom', '2,720m', { anchor: 'end', nameSize: 11.8 })}
      ${textLabel(470, 878, 'Pokhara', '822m', { nameSize: 11.8 })}
    `,
  };
}

export const WAVE4_SPECS = [
  // ==================== 1. ANNAPURNA CIRCUIT TREK (16 Days) ====================
  {
    slug: 'annapurna-circuit-trek',
    title: 'ANNAPURNA CIRCUIT TREK — 16 DAYS',
    subtitle: 'MANANG • THORONG LA PASS (5,416m) • MUKTINATH',
    regionKey: 'ANNAPURNA',
    insetX: 696, insetY: 816,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, road: true, flight: true, pass: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 16: Final Departure from Kathmandu',
    body: `
      <!-- Optional Side Trails -->
      ${secondaryPath('M 548,376 C 506,422 464,458 430,478')}
      <text x="418" y="492" text-anchor="end" font-size="9.4" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">Tilicho Side Spur</text>

      ${secondaryPath('M 764,568 C 790,508 806,442 800,382')}
      <text x="808" y="476" font-size="9.4" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">To Nar Phu</text>

      <!-- Road In: Kathmandu -> Besisahar -> Jagat -->
      ${roadPath('M 196,1022 C 372,996 524,952 614,866 C 654,828 674,744 756,684')}
      ${roadIcon(456, 968, 0.9)}
      <text x="456" y="994" text-anchor="middle" font-size="9.6" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Besisahar – Jagat (D3)</text>

      <!-- Return Drive: Pokhara -> Kathmandu -->
      ${roadPath('M 424,876 C 344,926 266,968 196,1012')}
      ${roadIcon(308, 944, 0.88)}
      <text x="304" y="924" text-anchor="end" font-size="9.4" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: D14</text>

      <!-- Flight: Jomsom -> Pokhara -->
      ${flightArc('M 272,624 C 316,728 372,806 426,866')}
      ${planeIcon(342, 756, 52, 0.92)}
      <text x="326" y="772" text-anchor="end" font-size="9.4" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">Flight: Jomsom – Pokhara (D13)</text>

      <!-- Phewa Lake -->
      ${lakeShape('M 396,876 C 406,866 426,866 434,876 C 436,888 416,896 400,890 C 392,886 392,880 396,876 Z', { strokeWidth: 1.3 })}
      <text x="414" y="904" text-anchor="middle" font-size="9" font-weight="600" fill="#0284C7" paint-order="stroke" stroke="#fff" stroke-width="2.5">Phewa Lake</text>

      <!-- Main Trekking Route -->
      ${mainPath('M 756,684 C 770,644 776,608 762,566 C 742,502 704,452 662,418 C 624,388 586,374 548,376 C 524,332 496,292 464,264 C 432,238 396,228 362,238 C 324,248 298,292 284,358 C 272,418 268,484 268,546 C 268,578 270,602 272,624')}

      ${passIcon(362, 238, -12)}

      <!-- Peaks -->
      ${peakIcon(628, 178, { scale: 0.98, label: 'Chulu West', alt: '6,419m', labelDy: 14 })}
      ${peakIcon(776, 224, { scale: 0.92, label: 'Pisang Peak', alt: '6,091m', labelDy: 14 })}
      ${peakIcon(848, 536, { scale: 0.96, label: 'Manaslu', alt: '8,163m', labelDy: 14 })}
      ${peakIcon(576, 548, { scale: 1.02, label: 'Annapurna II', alt: '7,937m', labelDy: 14, bold: true })}
      ${peakIcon(496, 636, { scale: 1.08, label: 'Annapurna I', alt: '8,091m', labelDy: 14, bold: true, hero: true })}
      ${peakIcon(376, 616, { scale: 0.92, label: 'Nilgiri', alt: '7,061m', labelDy: 14 })}
      ${peakIcon(168, 514, { scale: 1.04, label: 'Dhaulagiri I', alt: '8,167m', labelDy: 14, bold: true })}

      ${hikerIcon(696, 498, { scale: 0.86, flip: true })}
      ${stupaIcon(92, 1004, 0.94)}
      ${templeIcon(294, 412, 0.86)}

      ${pinIcon(362, 238, { scale: 1.2, fill: AMBER, halo: true })}
      ${pinIcon(282, 488, { scale: 0.84, fill: AMBER_LIGHT })}

      <g filter="url(#softShadow)">
        ${stayCluster(156, 1030, [1, 2, 14, 15], { r: 9.8, spacing: 21, layout: 'grid2' })}
        ${stayBadge(756, 684, 3, { r: 10.8 })}
        ${stayBadge(768, 594, 4, { r: 10.8 })}
        ${stayBadge(722, 482, 5, { r: 10.8 })}
        ${stayBadge(648, 408, 6, { r: 10.8 })}
        ${stayCluster(548, 376, [7, 8], { r: 10.4, spacing: 22 })}
        ${stayBadge(468, 268, 9, { r: 10.8 })}
        ${stayBadge(418, 238, 10, { r: 10.8 })}
        ${stayBadge(284, 374, 11, { r: 10.8 })}
        ${stayBadge(272, 624, 12, { r: 10.8 })}
        ${stayBadge(448, 876, 13, { r: 10.8 })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,300m', { anchor: 'middle', nameSize: 12 })}
      ${textLabel(778, 686, 'Jagat', '1,300m', { nameSize: 11.4 })}
      ${textLabel(788, 594, 'Dharapani', '1,860m', { nameSize: 11.4 })}
      ${textLabel(742, 480, 'Chame', '2,670m', { nameSize: 11.4 })}
      ${textLabel(670, 398, 'Upper Pisang', '3,300m', { nameSize: 11.2 })}
      ${textLabel(564, 346, 'Manang', '3,540m', { anchor: 'middle', nameSize: 12, nameWeight: 700 })}
      ${textLabel(490, 264, 'Yak Kharka', '4,050m', { nameSize: 11.2 })}
      ${textLabel(438, 210, 'Thorong Phedi', '4,450m', { anchor: 'start', nameSize: 10.6 })}
      ${textLabel(344, 198, 'THORONG LA PASS', '5,416m', { anchor: 'middle', nameSize: 12, altSize: 10, nameWeight: 700 })}
      ${textLabel(262, 374, 'Muktinath', '3,800m', { anchor: 'end', nameSize: 11.6 })}
      ${textLabel(262, 492, 'Kagbeni', '2,810m', { anchor: 'end', nameSize: 10.6, altSize: 9.2 })}
      ${textLabel(252, 626, 'Jomsom', '2,720m', { anchor: 'end', nameSize: 11.8 })}
      ${textLabel(470, 878, 'Pokhara', '820m', { nameSize: 11.8 })}
    `,
  },

  // ==================== 2. ANNAPURNA CIRCUIT WITH TILICHO LAKE (15 Days) ====================
  buildTilichoCircuitSpec({
    slug: 'annapurna-circuit-trek-with-tilicho-lake',
    title: 'ANNAPURNA CIRCUIT & TILICHO — 15 DAYS',
    subtitle: 'TILICHO LAKE (4,919m) • THORONG LA PASS (5,416m)',
    days: 15,
  }),

  // ==================== 3. TILICHO LAKE TREK (16 Days) ====================
  buildTilichoCircuitSpec({
    slug: 'tilicho-lake-trek',
    title: 'TILICHO LAKE TREK — 16 DAYS',
    subtitle: 'WORLD’S HIGHEST ALPINE LAKE • THORONG LA (5,416m)',
  }),

  // ==================== 4. NAR PHU VALLEY TREK (16 Days) ====================
  {
    slug: 'nar-phu-valley-trek',
    title: 'NAR PHU VALLEY TREK — 16 DAYS',
    subtitle: 'FORBIDDEN HIMALAYAN VALLEYS • KANG LA & THORONG LA',
    regionKey: 'ANNAPURNA',
    insetX: 696, insetY: 816,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, road: true, flight: true, pass: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 16: Final Departure from Kathmandu',
    body: `
      <!-- Road In: Kathmandu -> Jagat -->
      ${roadPath('M 192,1022 C 372,996 524,952 614,866 C 654,828 674,744 758,684')}
      ${roadIcon(456, 968, 0.9)}
      <text x="456" y="994" text-anchor="middle" font-size="9.6" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Besisahar – Jagat (D2)</text>

      <!-- Flight Return: Jomsom -> Pokhara -> Kathmandu -->
      ${flightArc('M 272,624 C 316,728 372,806 426,866')}
      ${planeIcon(342, 756, 52, 0.92)}
      <text x="326" y="772" text-anchor="end" font-size="9.4" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">Flight: Jomsom – Pokhara (D15)</text>
      ${flightArc('M 424,876 C 344,926 266,968 192,1012')}
      ${planeIcon(312, 938, 148, 0.9)}

      <!-- Phewa Lake -->
      ${lakeShape('M 396,876 C 406,866 426,866 434,876 C 436,888 416,896 400,890 C 392,886 392,880 396,876 Z', { strokeWidth: 1.3 })}
      <text x="414" y="904" text-anchor="middle" font-size="9" font-weight="600" fill="#0284C7" paint-order="stroke" stroke="#fff" stroke-width="2.5">Phewa Lake</text>

      <!-- Context: Lower Marsyangdi Trail (Koto -> Chame -> Pisang -> Manang) -->
      ${secondaryPath('M 744,548 C 708,522 652,494 592,474 C 562,464 538,452 518,434')}

      <!-- Main Trekking Route: Jagat -> Dharapani -> Koto -> Meta -> Phu -> Nar Phedi -> Nar -> Kang La -> Manang -> Yak Kharka -> Thorong Phedi -> Thorong La -> Muktinath -> Jomsom -->
      ${mainPath('M 758,684 C 770,650 772,616 760,582 C 756,570 750,558 744,548')}
      ${mainPath('M 744,548 C 772,502 796,446 798,386 C 800,322 786,256 756,216 C 724,174 684,186 668,236 C 656,276 664,316 664,354 C 664,386 648,406 624,412')}
      ${mainPath('M 624,412 C 588,422 552,428 518,434 C 498,386 482,332 470,278 C 446,246 408,232 368,238 C 328,246 300,290 286,358 C 272,418 268,484 268,546 C 268,578 270,602 272,624')}

      <!-- High Passes -->
      ${passIcon(576, 424, -12)}
      ${passIcon(368, 238, -12)}

      <!-- Peaks -->
      ${peakIcon(842, 198, { scale: 0.94, label: 'Himlung Himal', alt: '7,126m', labelDy: 14 })}
      ${peakIcon(576, 224, { scale: 0.94, label: 'Chulu East', alt: '6,584m', labelDy: 14 })}
      ${peakIcon(854, 536, { scale: 0.94, label: 'Manaslu', alt: '8,163m', labelDy: 14 })}
      ${peakIcon(612, 578, { scale: 1.0, label: 'Annapurna II', alt: '7,937m', labelDy: 14, bold: true })}
      ${peakIcon(486, 650, { scale: 1.08, label: 'Annapurna I', alt: '8,091m', labelDy: 14, bold: true, hero: true })}
      ${peakIcon(168, 514, { scale: 1.02, label: 'Dhaulagiri I', alt: '8,167m', labelDy: 14, bold: true })}

      ${hikerIcon(786, 466, { scale: 0.86, flip: true })}
      ${stupaIcon(92, 1004, 0.94)}
      ${templeIcon(708, 178, 0.86)}
      ${templeIcon(294, 412, 0.84)}

      ${pinIcon(756, 216, { scale: 1.14, fill: AMBER, halo: true })}
      ${pinIcon(368, 238, { scale: 0.92, fill: AMBER_LIGHT })}

      <g filter="url(#softShadow)">
        ${stayCluster(160, 1030, [1, 15], { r: 10.6, spacing: 22.5 })}
        ${stayBadge(758, 684, 2, { r: 10.8 })}
        ${stayBadge(762, 594, 3, { r: 10.8 })}
        ${stayBadge(744, 548, 4, { r: 10.8 })}
        ${stayBadge(798, 386, 5, { r: 10.8 })}
        ${stayCluster(756, 216, [6, 7], { r: 10.2, spacing: 21.5 })}
        ${stayBadge(664, 312, 8, { r: 10.8 })}
        ${stayBadge(624, 412, 9, { r: 10.8 })}
        ${stayBadge(518, 434, 10, { r: 10.8 })}
        ${stayBadge(474, 286, 11, { r: 10.8 })}
        ${stayBadge(428, 240, 12, { r: 10.8 })}
        ${stayBadge(286, 374, 13, { r: 10.8 })}
        ${stayBadge(272, 624, 14, { r: 10.8 })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12 })}
      ${textLabel(778, 686, 'Jagat', '1,300m', { nameSize: 11.4 })}
      ${textLabel(784, 594, 'Dharapani', '1,960m', { nameSize: 11.4 })}
      ${textLabel(724, 550, 'Koto', '2,600m', { anchor: 'end', nameSize: 11.2 })}
      ${textLabel(818, 386, 'Meta', '3,560m', { nameSize: 11.4 })}
      ${textLabel(768, 168, 'PHU VILLAGE', '4,080m', { anchor: 'middle', nameSize: 12, nameWeight: 700 })}
      ${textLabel(684, 312, 'Nar Phedi', '3,490m', { nameSize: 10.8 })}
      ${textLabel(642, 436, 'Nar', '4,110m', { nameSize: 11.2 })}
      ${textLabel(576, 394, 'KANG LA PASS', '5,320m', { anchor: 'middle', nameSize: 11, altSize: 9.4, nameWeight: 700 })}
      ${textLabel(506, 464, 'Manang', '3,540m', { anchor: 'middle', nameSize: 11.4, nameWeight: 700 })}
      ${textLabel(494, 286, 'Yak Kharka', '4,050m', { nameSize: 10.8 })}
      ${textLabel(444, 210, 'Thorong Phedi', '4,450m', { anchor: 'start', nameSize: 10.6 })}
      ${textLabel(348, 198, 'THORONG LA PASS', '5,416m', { anchor: 'middle', nameSize: 12, altSize: 10, nameWeight: 700 })}
      ${textLabel(262, 374, 'Muktinath', '3,800m', { anchor: 'end', nameSize: 11.6 })}
      ${textLabel(252, 626, 'Jomsom', '2,720m', { anchor: 'end', nameSize: 11.8 })}
      ${textLabel(470, 878, 'Pokhara', '822m', { nameSize: 11.6 })}
    `,
  },

  // ==================== 5. DHAULAGIRI CIRCUIT TREK (20 Days) ====================
  {
    slug: 'dhaulagiri-circuit-trek',
    title: 'DHAULAGIRI CIRCUIT TREK — 20 DAYS',
    subtitle: 'FRENCH PASS (5,360m) • HIDDEN VALLEY • DHAMPUS PASS',
    regionKey: 'DHAULAGIRI',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–May, Sep–Nov', mainTrail: true, secondaryTrail: true, road: true, flight: true, pass: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 20: Final Departure from Kathmandu',
    body: `
      <!-- Road In: Kathmandu -> Beni -> Babiyachaur -->
      ${roadPath('M 192,1018 C 314,966 436,892 508,828')}
      ${roadPath('M 508,828 C 438,838 358,832 288,798')}
      ${roadIcon(378, 922, 0.88)}
      <text x="382" y="948" text-anchor="middle" font-size="9.4" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Kathmandu – Beni (D3)</text>

      <!-- Return Flight: Jomsom -> Pokhara & Drive Pokhara -> Kathmandu -->
      ${flightArc('M 684,548 C 636,658 584,748 536,818')}
      ${planeIcon(622, 686, 122, 0.9)}
      <text x="638" y="690" text-anchor="start" font-size="9.4" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">Flight: D18</text>
      ${roadPath('M 536,818 C 424,904 294,974 192,1018')}

      <!-- Phewa Lake -->
      ${lakeShape('M 516,842 C 526,832 544,832 552,842 C 554,852 536,860 520,854 C 512,850 512,846 516,842 Z', { strokeWidth: 1.2 })}

      <!-- Main Trekking Route: Babiyachaur -> Dharapani -> Muri -> Boghara -> Dobang -> Choriban -> Italian BC -> Glacier Camp -> Dhaulagiri BC -> French Pass -> Hidden Valley -> Dhampus Pass -> Yak Kharka -> Marpha/Jomsom -->
      ${mainPath('M 288,798 C 236,766 204,712 204,648 C 204,580 226,512 262,456 C 304,390 364,342 436,314 C 502,288 576,272 640,282 C 698,292 732,334 736,396 C 738,448 716,498 684,548')}

      ${passIcon(584, 276, 4)}
      ${passIcon(718, 342, 48)}

      <!-- Peaks -->
      ${peakIcon(496, 424, { scale: 1.18, label: 'DHAULAGIRI I', alt: '8,167m', labelDy: 16, bold: true, hero: true })}
      ${peakIcon(468, 212, { scale: 0.94, label: 'Tukuche Peak', alt: '6,920m', labelDy: 14 })}
      ${peakIcon(682, 186, { scale: 0.94, label: 'Dhampus Peak', alt: '6,012m', labelDy: 14 })}
      ${peakIcon(848, 368, { scale: 0.94, label: 'Nilgiri', alt: '7,061m', labelDy: 14 })}
      ${peakIcon(846, 512, { scale: 0.96, label: 'Annapurna I', alt: '8,091m', labelDy: 14, bold: true })}

      ${hikerIcon(232, 560, { scale: 0.86, flip: false })}
      ${stupaIcon(92, 1004, 0.94)}

      ${pinIcon(476, 304, { scale: 1.14, fill: AMBER, halo: true })}
      ${pinIcon(648, 286, { scale: 0.9, fill: AMBER_LIGHT })}

      <g filter="url(#softShadow)">
        ${stayCluster(156, 1030, [1, 2, 19], { r: 10.2, spacing: 21.5, layout: 'row' })}
        ${stayBadge(508, 828, 3, { r: 10.2 })}
        ${stayBadge(288, 798, 4, { r: 10.2 })}
        ${stayBadge(228, 742, 5, { r: 10.2 })}
        ${stayBadge(204, 668, 6, { r: 10.2 })}
        ${stayBadge(214, 594, 7, { r: 10.2 })}
        ${stayBadge(242, 516, 8, { r: 10.2 })}
        ${stayBadge(278, 444, 9, { r: 10.2 })}
        ${stayCluster(336, 382, [10, 11], { r: 9.8, spacing: 21 })}
        ${stayBadge(402, 332, 12, { r: 10.2 })}
        ${stayCluster(476, 304, [13, 14], { r: 9.8, spacing: 21 })}
        ${stayBadge(648, 286, 15, { r: 10.2 })}
        ${stayBadge(734, 412, 16, { r: 10.2 })}
        ${stayBadge(684, 548, 17, { r: 10.2 })}
        ${stayBadge(536, 818, 18, { r: 10.2 })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,355m', { anchor: 'middle', nameSize: 11.8 })}
      ${textLabel(498, 858, 'Beni', '836m', { anchor: 'end', nameSize: 11 })}
      ${textLabel(562, 822, 'Pokhara', '822m', { nameSize: 11.4 })}
      ${textLabel(288, 828, 'Babiyachaur', '970m', { anchor: 'middle', nameSize: 10.6 })}
      ${textLabel(208, 742, 'Dharapani', '1,560m', { anchor: 'end', nameSize: 10.6 })}
      ${textLabel(184, 668, 'Muri', '1,850m', { anchor: 'end', nameSize: 10.8 })}
      ${textLabel(194, 594, 'Boghara', '2,080m', { anchor: 'end', nameSize: 10.8 })}
      ${textLabel(222, 514, 'Dobang', '2,520m', { anchor: 'end', nameSize: 10.8 })}
      ${textLabel(258, 440, 'Choriban Khola', '3,110m', { anchor: 'end', nameSize: 10.4 })}
      ${textLabel(314, 366, 'Italian BC', '3,660m', { anchor: 'end', nameSize: 10.8 })}
      ${textLabel(388, 304, 'Glacier Camp', '4,200m', { anchor: 'end', nameSize: 10.4 })}
      ${textLabel(478, 344, 'Dhaulagiri BC', '4,750m', { anchor: 'middle', nameSize: 11.2, nameWeight: 700 })}
      ${textLabel(584, 240, 'FRENCH PASS', '5,360m', { anchor: 'middle', nameSize: 11.6, altSize: 9.8, nameWeight: 700 })}
      ${textLabel(648, 322, 'Hidden Valley', '5,200m', { anchor: 'middle', nameSize: 10.6 })}
      ${textLabel(742, 336, 'DHAMPUS PASS', '5,250m', { nameSize: 11.2, altSize: 9.6, nameWeight: 700 })}
      ${textLabel(756, 412, 'Yak Kharka', '3,680m', { nameSize: 10.8 })}
      ${textLabel(706, 550, 'Jomsom / Marpha', '2,720m', { nameSize: 11.4 })}
    `,
  },

  // ==================== 6. UPPER MUSTANG TREK (17 Days) ====================
  {
    slug: 'upper-mustang-trek',
    title: 'UPPER MUSTANG TREK — 17 DAYS',
    subtitle: 'LO MANTHANG WALLED KINGDOM • KALI GANDAKI VALLEY',
    regionKey: 'MUSTANG',
    insetX: 696, insetY: 706,
    legend: { season: 'Mar–Nov (Rain Shadow)', mainTrail: true, secondaryTrail: true, road: true, flight: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 17: Final Departure from Kathmandu',
    body: `
      <!-- Drive: Kathmandu <-> Pokhara -->
      ${roadPath('M 192,1022 C 296,974 398,912 468,856')}
      ${roadIcon(324, 946, 0.9)}
      <text x="330" y="974" text-anchor="middle" font-size="9.6" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Kathmandu – Pokhara (D3 &amp; D16)</text>

      <!-- Flight: Pokhara <-> Jomsom -->
      ${flightArc('M 488,832 C 504,768 510,708 504,648')}
      ${planeIcon(504, 742, -96, 0.94)}
      <text x="524" y="746" text-anchor="start" font-size="9.6" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">Flight: Pokhara – Jomsom (D4 &amp; D15)</text>

      <!-- Phewa Lake -->
      ${lakeShape('M 454,864 C 464,854 484,854 492,864 C 494,876 474,884 458,878 C 450,874 450,868 454,864 Z', { strokeWidth: 1.3 })}
      <text x="472" y="892" text-anchor="middle" font-size="9" font-weight="600" fill="#0284C7" paint-order="stroke" stroke="#fff" stroke-width="2.5">Phewa Lake</text>

      <!-- Upper Mustang Loop -->
      <!-- Outbound (East): Jomsom -> Kagbeni -> Chele -> Gheling -> Charang -> Lo Manthang -->
      ${mainPath('M 504,648 C 504,616 502,588 500,564')}
      ${mainPath('M 500,564 C 544,518 576,456 588,392 C 598,336 584,274 552,232 C 534,208 512,196 492,196')}

      <!-- Return (West): Lo Manthang -> Drakmar -> Sangboche -> Chhusang -> Muktinath -> Jomsom -->
      ${mainPath('M 492,196 C 458,206 426,246 414,304 C 402,366 408,426 436,482 C 454,518 476,544 500,564')}
      ${mainPath('M 436,482 C 456,522 504,548 564,562 C 588,568 594,588 566,612 C 542,630 520,640 504,648')}

      <!-- Lo Manthang Royal Walled City / Border Context -->
      ${secondaryPath('M 492,196 C 492,162 492,140 492,126')}
      <text x="492" y="118" text-anchor="middle" font-size="9.4" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">Kora La / Tibet Border</text>

      <!-- Peaks -->
      ${peakIcon(254, 492, { scale: 1.06, label: 'Dhaulagiri I', alt: '8,167m', labelDy: 14, bold: true })}
      ${peakIcon(262, 344, { scale: 0.94, label: 'Mustang Himal', alt: '6,195m', labelDy: 14 })}
      ${peakIcon(736, 488, { scale: 1.04, label: 'Nilgiri', alt: '7,061m', labelDy: 14, bold: true })}
      ${peakIcon(792, 578, { scale: 1.08, label: 'Annapurna I', alt: '8,091m', labelDy: 14, bold: true, hero: true })}
      ${peakIcon(744, 304, { scale: 0.94, label: 'Thorong Peak', alt: '6,144m', labelDy: 14 })}

      ${hikerIcon(574, 456, { scale: 0.86, flip: false })}
      ${stupaIcon(92, 1004, 0.94)}
      ${templeIcon(594, 578, 0.88)}
      ${templeIcon(492, 168, 0.96)}

      ${pinIcon(492, 196, { scale: 1.24, fill: AMBER, halo: true })}
      ${pinIcon(586, 566, { scale: 0.88, fill: AMBER_LIGHT })}

      <g filter="url(#softShadow)">
        ${stayCluster(160, 1030, [1, 2, 16], { r: 10.2, spacing: 21.5, layout: 'row' })}
        ${stayCluster(498, 858, [3, 15], { r: 10.4, spacing: 22 })}
        ${stayBadge(504, 648, 14, { r: 10.8 })}
        ${stayBadge(500, 564, 4, { r: 10.8 })}
        ${stayBadge(574, 464, 5, { r: 10.8 })}
        ${stayBadge(592, 368, 6, { r: 10.8 })}
        ${stayBadge(566, 262, 7, { r: 10.8 })}
        ${stayCluster(492, 196, [8, 9], { r: 10.4, spacing: 22 })}
        ${stayBadge(422, 264, 10, { r: 10.8 })}
        ${stayBadge(408, 368, 11, { r: 10.8 })}
        ${stayBadge(436, 482, 12, { r: 10.8 })}
        ${stayBadge(586, 566, 13, { r: 10.8 })}
      </g>

      ${textLabel(92, 1038, 'Kathmandu', '1,355m', { anchor: 'middle', nameSize: 12 })}
      ${textLabel(534, 860, 'Pokhara', '822m', { nameSize: 11.8 })}
      ${textLabel(482, 650, 'Jomsom', '2,720m', { anchor: 'end', nameSize: 11.8 })}
      ${textLabel(478, 568, 'Kagbeni', '2,743m', { anchor: 'end', nameSize: 11.4 })}
      ${textLabel(596, 466, 'Chele', '3,050m', { nameSize: 11.4 })}
      ${textLabel(612, 368, 'Gheling', '3,570m', { nameSize: 11.4 })}
      ${textLabel(588, 262, 'Charang', '3,630m', { nameSize: 11.4 })}
      ${textLabel(492, 146, 'LO MANTHANG', '3,840m • Walled City', { anchor: 'middle', nameSize: 13.2, altSize: 10.2, nameWeight: 700 })}
      ${textLabel(400, 264, 'Drakmar', '3,810m', { anchor: 'end', nameSize: 11.4 })}
      ${textLabel(388, 368, 'Sangboche', '3,800m', { anchor: 'end', nameSize: 11.4 })}
      ${textLabel(414, 482, 'Chhusang', '2,980m', { anchor: 'end', nameSize: 11.4 })}
      ${textLabel(610, 564, 'Muktinath', '3,710m', { nameSize: 11.6 })}
    `,
  },

  // ==================== 7. LOWER MUSTANG TREK (14 Days) ====================
  {
    slug: 'lower-mustang-trek',
    title: 'LOWER MUSTANG TREK — 14 DAYS',
    subtitle: 'POON HILL (3,210m) • KALI GANDAKI • MUKTINATH (3,800m)',
    regionKey: 'MUSTANG',
    insetX: 696, insetY: 790,
    legend: { season: 'Mar–Nov', mainTrail: true, secondaryTrail: true, road: true, flight: true, peak: true, overnight: true, landmark: true },
    disclaimer: 'Schematic itinerary map (not to scale) • Elevations are approximate • Day 14: Farewell & Final Departure from Kathmandu',
    body: `
      <!-- Context Trail North to Upper Mustang -->
      ${secondaryPath('M 484,296 C 484,234 484,186 484,148')}
      <text x="484" y="138" text-anchor="middle" font-size="9.6" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">To Upper Mustang / Lo Manthang</text>

      <!-- Road: Kathmandu <-> Pokhara -->
      ${roadPath('M 206,1026 C 324,992 436,942 528,892')}
      ${roadIcon(356, 962, 0.9)}
      <text x="380" y="1008" text-anchor="middle" font-size="9.5" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Kathmandu – Pokhara (D3 &amp; D13)</text>

      <!-- Road: Pokhara -> Nayapul -->
      ${roadPath('M 528,892 C 474,884 424,870 384,854')}
      ${roadIcon(456, 876, 0.84)}
      <text x="456" y="902" text-anchor="middle" font-size="9.1" font-weight="600" fill="${ROAD_BLUE}" paint-order="stroke" stroke="#fff" stroke-width="3">Drive: Nayapul (D4)</text>

      <!-- Flight: Jomsom -> Pokhara -->
      ${flightArc('M 498,426 C 556,568 564,734 548,864')}
      ${planeIcon(554, 650, 92, 0.94)}
      <text x="576" y="654" text-anchor="start" font-size="9.5" font-weight="600" fill="${SLATE_LIGHT}" paint-order="stroke" stroke="#fff" stroke-width="3">Flight: Jomsom – Pokhara (D12)</text>

      <!-- Phewa Lake -->
      ${lakeShape('M 508,912 C 518,902 536,902 544,912 C 546,924 526,932 510,926 C 502,922 502,916 508,912 Z', { strokeWidth: 1.3 })}
      <text x="526" y="940" text-anchor="middle" font-size="8.8" font-weight="600" fill="#0284C7" paint-order="stroke" stroke="#fff" stroke-width="2.5">Phewa Lake</text>

      <!-- Main Trekking Route: Nayapul -> Tikhedhunga -> Ghorepani/Poon Hill -> Tatopani -> Ghasa -> Tukuche -> Marpha -> Jomsom -> Kagbeni -> Muktinath -> Jomsom -->
      ${mainPath('M 384,854 C 350,836 322,812 316,784 C 310,750 326,718 358,700 C 378,688 378,666 362,650 C 344,630 356,596 392,566 C 424,538 450,512 464,484 C 478,458 490,440 498,426 C 494,376 488,332 484,296 C 544,292 598,302 630,330 C 654,352 636,386 588,408 C 548,424 518,426 498,426')}

      <!-- Peaks -->
      ${peakIcon(184, 520, { scale: 1.08, label: 'Dhaulagiri I', alt: '8,167m', labelDy: 14, bold: true, hero: true })}
      ${peakIcon(248, 396, { scale: 0.92, label: 'Tukuche Peak', alt: '6,920m', labelDy: 14 })}
      ${peakIcon(736, 360, { scale: 0.98, label: 'Nilgiri', alt: '7,061m', labelDy: 14, bold: true })}
      ${peakIcon(796, 514, { scale: 1.06, label: 'Annapurna I', alt: '8,091m', labelDy: 14, bold: true })}
      ${peakIcon(756, 682, { scale: 0.94, label: 'Machhapuchhre', alt: '6,993m', labelDy: 14 })}

      ${hikerIcon(452, 578, { scale: 0.84, flip: false })}
      ${stupaIcon(90, 1002, 0.94)}
      ${templeIcon(630, 284, 0.96)}

      <!-- Key Viewpoint & Sacred Pins -->
      ${pinIcon(338, 678, { scale: 0.92, fill: AMBER_LIGHT })}
      ${pinIcon(630, 330, { scale: 1.24, fill: AMBER, halo: true })}

      <!-- Non-overnight waypoint dots: Nayapul & Marpha -->
      <circle cx="384" cy="854" r="4.6" fill="#fff" stroke="${ROAD_BLUE}" stroke-width="2.2"/>
      <circle cx="480" cy="456" r="4.2" fill="#fff" stroke="#047857" stroke-width="2"/>

      <g filter="url(#softShadow)">
        ${stayCluster(168, 1030, [1, 2, 13], { r: 10.2, spacing: 22 })}
        ${stayCluster(548, 888, [3, 12], { r: 10.2, spacing: 22 })}
        ${stayBadge(316, 784, 4, { r: 10.6 })}
        ${stayBadge(362, 700, 5, { r: 10.6 })}
        ${stayBadge(356, 616, 6, { r: 10.6 })}
        ${stayBadge(410, 548, 7, { r: 10.6 })}
        ${stayBadge(454, 494, 8, { r: 10.6 })}
        ${stayBadge(484, 296, 9, { r: 10.6 })}
        ${stayBadge(630, 330, 10, { r: 10.8 })}
        ${stayBadge(498, 426, 11, { r: 10.6 })}
      </g>

      ${textLabel(90, 1038, 'Kathmandu', '1,400m', { anchor: 'middle', nameSize: 12 })}
      ${textLabel(584, 892, 'Pokhara', '822m', { nameSize: 11.8 })}
      ${textLabel(392, 830, 'Nayapul', '1,070m', { anchor: 'start', nameSize: 10.2, altSize: 9.0 })}
      ${textLabel(294, 786, 'Tikhedhunga', '1,540m', { anchor: 'end', nameSize: 11.2 })}
      ${textLabel(384, 706, 'Ghorepani', '2,874m', { nameSize: 11.2 })}
      ${textLabel(318, 676, 'Poon Hill', '3,210m', { anchor: 'end', nameSize: 10.6, altSize: 9.4, nameWeight: 700 })}
      ${textLabel(334, 614, 'Tatopani', '1,190m', { anchor: 'end', nameSize: 11.0 })}
      ${textLabel(388, 544, 'Ghasa', '2,010m', { anchor: 'end', nameSize: 11.2 })}
      ${textLabel(432, 494, 'Tukuche', '2,590m', { anchor: 'end', nameSize: 11.2 })}
      ${textLabel(456, 456, 'Marpha', '2,670m', { anchor: 'end', nameSize: 10.2, altSize: 9.0 })}
      ${textLabel(528, 444, 'Jomsom', '2,720m', { nameSize: 11.6 })}
      ${textLabel(462, 296, 'Kagbeni', '2,810m', { anchor: 'end', nameSize: 12.0 })}
      ${textLabel(652, 326, 'MUKTINATH TEMPLE', '3,800m', { nameSize: 12.4, altSize: 10.4, nameWeight: 700 })}
    `,
  },
];

const isDirect = process.argv[1] && process.argv[1].endsWith('wave4-annapurna-west.mjs');
if (isDirect) {
  const only = parseOnlyArg();
  const pngs = renderMaps(WAVE4_SPECS, { only });
  if (!only || pngs.length > 1) {
    renderContactSheets(pngs, 'wave4', SCRATCH);
  }
  console.log(`Wave 4 complete: ${pngs.length} map(s) rendered.`);
}
