#!/usr/bin/env node
/**
 * Tour Template Extraction & Migration Script
 *
 * Extracts structured tour data from all tour/<slug>/index.html pages (plus seeds the
 * Lumbini Birthplace of Buddha tour if missing) into data/tours/<slug>.json and renders
 * every tour page from partials/tour-template.html (Everest Base Camp Trek architecture).
 *
 * Usage:
 *   node scripts/migrate-tours.mjs --extract   # Extract JSON data & audit report only
 *   node scripts/migrate-tours.mjs --apply     # Render all tour pages from JSON + template
 *   node scripts/migrate-tours.mjs --check     # Verify all tour pages match template + DOM rules
 *   node scripts/migrate-tours.mjs             # Run --extract followed by --apply
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT_DIR,
  HEADER_PATH,
  FOOTER_PATH,
  CANONICAL_TRIP_FACT_DEFS,
  findBalancedElement,
  findElementById,
  findElementByClass,
  findAllElementsByClass,
  escapeRegExp,
  escapeHtmlAttr,
  stripTags,
  decodeHtmlEntities,
  getAttr,
  stripRedundantStyles,
  balanceDivs,
  extractSeo,
  extractHero,
  extractSidebar,
  getTopLevelElements,
  normalizeItineraryHtml,
  normalizeIncludesHtml,
  buildStandardDatesHtml,
  buildFaqMainPanelHtml,
  classifyFaqTopic,
  normalizeFaqItemMarkup,
  buildGearHeaderHtml,
  buildGearSectionHtml,
  buildEbcHighlightsSectionHtml,
  buildEbcGlanceBoxHtml,
  renderHeroIntroHtml,
  renderHeroGalleryHtml,
  renderTripFactsHtml,
  renderSidebarInnerHtml,
  renderTrekPage,
  writeFileSafe
} from './migrate-treks.mjs';

const TOURS_DIR = path.join(ROOT_DIR, 'tour');
const DATA_TOURS_DIR = path.join(ROOT_DIR, 'data', 'tours');
const TOUR_TEMPLATE_PATH = path.join(ROOT_DIR, 'partials', 'tour-template.html');

const TOUR_META = {
  'chitwan-national-park-safari': {
    key: 'chitwan',
    durationDays: 3,
    defaultPrice: '$299',
    archetype: 'safari',
    regionLabel: 'Terai Subtropical Wildlife',
    difficulty: 'Easy / Wildlife',
    maxAltitude: '415 m (Sauraha & Churia Hills)',
    activity: 'Wildlife Safari & Cultural Tour',
    accommodation: '3-5 Star Jungle Safari Resort',
    transport: 'Private AC Tourist Vehicle & 4WD Jeep',
    meals: 'Full Board in Chitwan (B, L, D)',
    season: 'Oct–May (Dry Wildlife Viewing)',
    starts: 'Chitwan (Sauraha)',
    ends: 'Chitwan (Sauraha)',
    packageStart: 'Kathmandu',
    packageEnd: 'Kathmandu',
    mapSrc: '../../images/hero-himalayas.jpg',
    mapAlt: 'Chitwan National Park Wildlife Safari Route Overview Map',
    routeInfo: 'Starting from Kathmandu (1,400 m), this journey descends along the Trishuli River gorge through Mugling into Nepal\'s subtropical inner Terai plains at Sauraha (150 m). Enjoy gentle river safaris on the Rapti and forest drives through alluvial grasslands before returning via highway or quick flight.',
    images: [
      '../../images/treks/pikey-peak/pikey-peak-solu-valley-landscape-04.jpg',
      '../../images/treks/langtang-valley/langtang-trek-trekkers-mountain-view-01.jpg',
      '../../images/treks/annapurna-base-camp/annapurna-base-camp-mountain-sunrise-04.jpg',
      '../../images/gallery-bridge.jpg',
      '../../images/treks/mardi-himal/mardi-himal-village-mountain-sunrise-28.jpg',
      '../../images/treks/pikey-peak/pikey-peak-jhapre-stupa-village-03.jpg',
      '../../images/hero-himalayas.jpg'
    ],
    cardDesc: 'Spot wild one-horned rhinos on a 4WD jeep safari, glide past gharials on a Rapti dugout canoe ride, and experience Tharu village culture.'
  },
  'kathmandu-cultural-heritage-tour': {
    key: 'ktm-heritage',
    durationDays: 4,
    defaultPrice: '$399',
    archetype: 'cultural',
    regionLabel: 'Kathmandu Valley UNESCO Sites',
    difficulty: 'Easy / Cultural',
    maxAltitude: '1,420 m (Swayambhunath Hill)',
    activity: 'UNESCO Cultural & Heritage Sightseeing',
    accommodation: '3-5 Star Boutique Heritage Hotels',
    transport: 'Private AC Tourist Vehicle',
    meals: 'Daily Breakfast & Welcome Dinner',
    season: 'Year-Round (Sep–May Ideal)',
    starts: 'Kathmandu Valley',
    ends: 'Kathmandu Valley',
    packageStart: 'Kathmandu',
    packageEnd: 'Kathmandu',
    mapSrc: '../../images/hero-himalayas.jpg',
    mapAlt: 'Kathmandu Valley 7 UNESCO World Heritage Sites Tour Map',
    routeInfo: 'Set across the historic Kathmandu Valley basin (1,325 m–1,420 m), this relaxed cultural route connects ancient royal palaces in Kathmandu, Patan, and Bhaktapur alongside sacred pilgrimage stupas and hillside shrines via private climate-controlled vehicle.',
    images: [
      '../../images/treks/everest-base-camp/everest-base-camp-kathmandu-hotel-welcome-39.jpg',
      '../../images/treks/pikey-peak/pikey-peak-jhapre-stupa-village-03.jpg',
      '../../images/treks/pikey-peak/pikey-peak-thupten-chholing-monastery-02.jpg',
      '../../images/treks/gosaikunda-lake/gosaikunda-lake-trek-mountain-gateway-prayer-flags-05.jpg',
      '../../images/treks/everest-base-camp/everest-base-camp-kathmandu-airport-welcome-38.jpg',
      '../../images/gallery-teahouse.jpg',
      '../../images/hero-himalayas.jpg'
    ],
    cardDesc: 'Explore 7 UNESCO World Heritage monuments across Kathmandu, Patan, and Bhaktapur with a licensed historian and private AC transport.'
  },
  'kathmandu-pokhara-chitwan-tour': {
    key: 'golden-triangle',
    durationDays: 8,
    defaultPrice: '$799',
    archetype: 'safari',
    regionLabel: 'Nepal Golden Triangle',
    difficulty: 'Easy / Multi-Activity',
    maxAltitude: '1,600 m (Sarangkot Viewpoint)',
    activity: 'Heritage, Jungle Safari & Lake Tour',
    accommodation: '3-5 Star Hotels & Jungle Resort',
    transport: 'Private AC Vehicle (Optional Domestic Flights)',
    meals: 'Daily Breakfast & Full Board in Chitwan',
    season: 'Year-Round (Sep–Nov & Mar–May Prime)',
    starts: 'Kathmandu',
    ends: 'Kathmandu',
    packageStart: 'Kathmandu',
    packageEnd: 'Kathmandu',
    mapSrc: '../../images/annapurna-base-camp-trek-map.jpg',
    mapAlt: 'Nepal Golden Triangle Kathmandu Chitwan Pokhara Tour Route Map',
    routeInfo: 'Tracing Nepal\'s classic triangle from the cultural capital of Kathmandu (1,400 m) down to subtropical Chitwan (150 m) and across the scenic foothills to Pokhara Lakeside (822 m) and Sarangkot ridge (1,600 m), this route blends diverse geography without steep trekking.',
    images: [
      '../../images/hero-himalayas.jpg',
      '../../images/treks/gokyo-lakes/gokyo-trek-alpine-lake-mountain-reflection-10.jpg',
      '../../images/treks/everest-base-camp/everest-base-camp-kathmandu-hotel-welcome-39.jpg',
      '../../images/treks/pikey-peak/pikey-peak-solu-valley-landscape-04.jpg',
      '../../images/treks/annapurna-base-camp/annapurna-base-camp-annapurna-range-sunrise-03.jpg',
      '../../images/gallery-lake.jpg',
      '../../images/treks/pikey-peak/pikey-peak-thupten-chholing-monastery-02.jpg',
      '../../images/treks/mardi-himal/mardi-himal-annapurna-range-sunrise-clouds-22.jpg'
    ],
    cardDesc: 'Combine UNESCO temples in Kathmandu, wildlife safaris in Chitwan National Park, and lakeside Himalayan sunrises in Pokhara in 8 days.'
  },
  'nagarkot-sunrise-bhaktapur-tour': {
    key: 'nagarkot',
    durationDays: 3,
    defaultPrice: '$349',
    archetype: 'cultural',
    regionLabel: 'Nagarkot Ridge & Bhaktapur',
    difficulty: 'Easy / Panoramic Scenic',
    maxAltitude: '2,175 m (Nagarkot View Tower)',
    activity: 'Sunrise Viewpoint & Heritage Walk',
    accommodation: 'Mountain View Resort & Heritage Hotel',
    transport: 'Private AC Vehicle',
    meals: 'Daily Breakfast & Farewell Dinner',
    season: 'Oct–Apr (Crisp Mountain Visibility)',
    starts: 'Bhaktapur / Nagarkot',
    ends: 'Kathmandu',
    packageStart: 'Kathmandu',
    packageEnd: 'Kathmandu',
    mapSrc: '../../images/ebc-map.png',
    mapAlt: 'Nagarkot Himalayan Sunrise Panorama & Bhaktapur Route Overview',
    routeInfo: 'Ascending smoothly from Bhaktapur\'s medieval courtyard squares (1,401 m) up pine-clad ridgelines to Nagarkot hill station (2,175 m), this short scenic getaway commands an uninterrupted panorama from Langtang and Dorje Lakpa to Mount Everest before an easy ridge walk to Changu Narayan.',
    images: [
      '../../images/treks/pikey-peak/pikey-peak-himalayan-sunrise-01.jpg',
      '../../images/treks/pikey-peak/pikey-peak-everest-range-panorama-08.jpg',
      '../../images/treks/mardi-himal/mardi-himal-annapurna-range-sunrise-14.jpg',
      '../../images/treks/pikey-peak/pikey-peak-jhapre-stupa-village-03.jpg',
      '../../images/treks/everest-base-camp/everest-base-camp-high-mountain-sunrise-13.jpg',
      '../../images/gallery-peak.jpg'
    ],
    cardDesc: 'Watch golden Himalayan sunrises stretching toward Mt. Everest from Nagarkot (2,175 m) and wander timeless brick squares of Bhaktapur.'
  },
  'nepal-luxury-helicopter-tour': {
    key: 'heli-tour',
    durationDays: 5,
    defaultPrice: '$2,499',
    archetype: 'helicopter',
    regionLabel: 'Everest & Annapurna Aerial',
    difficulty: 'Easy / Luxury Aerial',
    maxAltitude: '5,545 m (Kala Patthar Flight Landing)',
    activity: 'Private Helicopter Sightseeing & 5-Star Stay',
    accommodation: '5-Star Luxury Hotels & Resorts',
    transport: 'Airbus H125 Helicopter & Luxury SUV',
    meals: 'Daily Breakfast & Everest View Champagne Brunch',
    season: 'Mar–May & Sep–Dec (Clear Aviation Windows)',
    starts: 'Kathmandu Heliport',
    ends: 'Kathmandu Heliport',
    packageStart: 'Kathmandu',
    packageEnd: 'Kathmandu',
    mapSrc: '../../images/ebc-map.png',
    mapAlt: 'Everest Base Camp & Annapurna Helicopter Sightseeing Flight Map',
    routeInfo: 'Operating directly from Tribhuvan Domestic Heliport (1,400 m), private Airbus H125 flights trace the Khumbu Glacier to brief high-altitude landings at Kala Patthar (5,545 m) and Hotel Everest View (3,880 m) before sweeping west to Annapurna Sanctuary (4,130 m) and Pokhara.',
    images: [
      '../../images/treks/everest-base-camp/everest-base-camp-ama-dablam-view-pangboche-33.jpg',
      '../../images/treks/annapurna-base-camp/annapurna-base-camp-snow-covered-mountain-valley-10.jpg',
      '../../images/treks/everest-base-camp/everest-base-camp-high-mountain-sunrise-13.jpg',
      '../../images/treks/gokyo-lakes/gokyo-trek-glacier-mountain-view-01.jpg',
      '../../images/treks/everest-cho-la-pass/everest-cho-la-pass-ama-dablam-mountain-view-08.jpg',
      '../../images/treks/mardi-himal/mardi-himal-annapurna-range-sunrise-clouds-22.jpg'
    ],
    cardDesc: 'Soar above Mt. Everest, Kala Patthar (5,545 m), and the Annapurna Sanctuary by private helicopter with 5-star Kathmandu and Pokhara stays.'
  },
  'pokhara-valley-nature-tour': {
    key: 'pokhara',
    durationDays: 4,
    defaultPrice: '$449',
    archetype: 'cultural',
    regionLabel: 'Pokhara & Annapurna Foothills',
    difficulty: 'Easy / Scenic Nature',
    maxAltitude: '1,600 m (Sarangkot Viewpoint)',
    activity: 'Lakeside Boating, Sunrise & Caving',
    accommodation: '3-5 Star Lakeside Boutique Resorts',
    transport: 'Private AC Tourist Vehicle (Optional Flight)',
    meals: 'Daily Breakfast & Lakeside Dinner',
    season: 'Year-Round (Sep–May Prime Visibility)',
    starts: 'Pokhara Valley',
    ends: 'Pokhara Valley',
    packageStart: 'Kathmandu',
    packageEnd: 'Kathmandu',
    mapSrc: '../../images/annapurna-base-camp-trek-map.jpg',
    mapAlt: 'Pokhara Valley Lakes, Sarangkot & Peace Pagoda Sightseeing Map',
    routeInfo: 'Travelling along the emerald Trishuli and Marshyangdi river corridors to lakeside Pokhara (822 m), days are paced gently around Phewa Lake reflections, Sarangkot sunrise ridge (1,600 m), Shanti Stupa Peace Pagoda (1,113 m), Davis Fall, and Gupteshwor Cave.',
    images: [
      '../../images/treks/gokyo-lakes/gokyo-trek-lake-mountain-reflection-14.jpg',
      '../../images/treks/mardi-himal/mardi-himal-annapurna-range-sunrise-32.jpg',
      '../../images/treks/annapurna-base-camp/annapurna-base-camp-annapurna-range-sunrise-03.jpg',
      '../../images/treks/gokyo-lakes/gokyo-trek-alpine-lake-mountain-reflection-10.jpg',
      '../../images/gallery-lake.jpg',
      '../../images/treks/mardi-himal/mardi-himal-annapurna-range-morning-light-24.jpg'
    ],
    cardDesc: 'Drift across tranquil Phewa Lake beneath Fishtail reflections, catch first light from Sarangkot, and explore Davis Fall and World Peace Pagoda.'
  },
  'lumbini-birthplace-of-buddha-tour': {
    key: 'lumbini',
    durationDays: 4,
    defaultPrice: '$280',
    archetype: 'cultural',
    regionLabel: 'Lumbini Sacred Garden • UNESCO Heritage',
    difficulty: 'Easy / Spiritual Pilgrimage',
    maxAltitude: '150 m (Lumbini Plains)',
    activity: 'Buddhist Pilgrimage & Meditation Tour',
    accommodation: '3-5 Star Heritage & Spiritual Retreats',
    transport: 'Private AC Vehicle (Optional Bhairahawa Flight)',
    meals: 'Daily Breakfast & Vegetarian Pilgrim Meals Opt.',
    season: 'Oct–Apr (Pleasant Winter & Spring Climate)',
    starts: 'Lumbini (Rupandehi)',
    ends: 'Lumbini / Bhairahawa',
    packageStart: 'Kathmandu',
    packageEnd: 'Kathmandu',
    mapSrc: '../../images/hero-himalayas.jpg',
    mapAlt: 'Lumbini UNESCO Sacred Garden, Maya Devi Temple & Kapilvastu Map',
    routeInfo: 'Journey southwest from Kathmandu (1,400 m) to the tranquil plains of Rupandehi (150 m). Explore the serene UNESCO Sacred Garden centered on Maya Devi Temple, the inscribed Ashoka Pillar, dozens of international Buddhist monasteries, and ancient Sakya kingdom ruins at Tilaurakot.',
    images: [
      '../../images/treks/pikey-peak/pikey-peak-thupten-chholing-monastery-02.jpg',
      '../../images/treks/pikey-peak/pikey-peak-jhapre-stupa-village-03.jpg',
      '../../images/treks/gosaikunda-lake/gosaikunda-lake-trek-mountain-gateway-prayer-flags-05.jpg',
      '../../images/treks/everest-base-camp/everest-base-camp-kathmandu-hotel-welcome-39.jpg',
      '../../images/treks/pikey-peak/pikey-peak-solu-valley-landscape-04.jpg',
      '../../images/hero-himalayas.jpg'
    ],
    cardDesc: 'Walk in the footsteps of Siddhartha Gautama at Maya Devi Temple, Ashoka Pillar, and international monasteries on a serene 4-day pilgrimage.'
  }
};

const TOUR_ORIGINAL_FAQS = {
  'chitwan-national-park-safari': [
    { q: 'What is the chance of seeing one-horned rhinos?', a: 'Over 95%! One-horned rhinos are frequently spotted during the jeep safari and river canoe ride.' },
    { q: 'Are all resort meals included?', a: 'Yes! Breakfast, lunch, and dinner are 100% included during your Chitwan resort stay.' }
  ],
  'kathmandu-cultural-heritage-tour': [
    { q: 'Is airport transfer included in this tour package?', a: 'Yes! We provide private AC car/van airport pickup and drop-off service for all flights.' },
    { q: 'What category of hotels are provided?', a: 'We provide deluxe 3-Star to 4-Star boutique heritage hotels in Kathmandu with daily breakfast included.' },
    { q: 'Are monument entrance fees included?', a: 'Yes, all UNESCO heritage site entrance tickets and local monument fees are 100% included in the package price.' },
    { q: 'Can this tour be customized?', a: 'Absolutely! We can extend your stay, add mountain flights, or upgrade to 5-star luxury hotels upon request.' }
  ],
  'kathmandu-pokhara-chitwan-tour': [
    { q: 'Is this tour suitable for families and senior citizens?', a: 'Yes! This Golden Triangle tour is easy-paced, uses private AC vehicles, and is suitable for all age groups.' },
    { q: 'Are meals included in Chitwan National Park?', a: 'Yes! All breakfast, lunch, and dinner meals during the Chitwan jungle safari resort stay are 100% included.' },
    { q: 'What vehicles are used for transfers?', a: 'We use private AC cars for 1-2 passengers, luxury AC vans for 3-5 passengers, and coaster buses for larger groups.' }
  ],
  'nagarkot-sunrise-bhaktapur-tour': [
    { q: 'Can we see Mt. Everest from Nagarkot?', a: 'Yes! On clear days (especially Oct-Nov &amp; Mar-Apr), Mt. Everest is visible as a white peak on the eastern horizon.' }
  ],
  'nepal-luxury-helicopter-tour': [
    { q: 'Do we land at Everest Base Camp / Kala Patthar?', a: 'Yes! Weather permitting, the helicopter lands at Kala Patthar (5,545m) for 10-15 minutes for photo opportunities.' },
    { q: 'Is oxygen available on board the helicopter?', a: 'Yes, emergency medical oxygen cylinders are equipped in all our helicopters for high-altitude comfort.' }
  ],
  'pokhara-valley-nature-tour': [
    { q: 'Can we take a domestic flight to Pokhara instead of driving?', a: 'Yes! Domestic flights between Kathmandu and Pokhara (25 minutes) can be added to your package.' },
    { q: 'Is Sarangkot sunrise trip early in the morning?', a: 'Yes, we depart hotel around 5:00 AM to catch the golden morning light over the Annapurna peak range.' },
    { q: 'Is boating on Phewa Lake safe?', a: 'Yes, all boats are equipped with life jackets and guided by professional local boatmen.' }
  ],
  'lumbini-birthplace-of-buddha-tour': [
    { q: 'How do we reach Lumbini from Kathmandu on this 4-day tour?', a: 'You can travel comfortably overland via private AC vehicle or upgrade to a scenic 35-minute domestic flight from Kathmandu to Gautam Buddha International Airport (Bhairahawa), 20 minutes from Lumbini Sacred Garden.' },
    { q: 'Are Maya Devi Temple and Tilaurakot ruins included?', a: 'Yes! Guided visits inside Maya Devi Temple, Emperor Ashoka’s Pillar, Puskarini Sacred Pond, the Eternal Peace Flame, the international monastic enclave, and ancient Kapilvastu ruins at Tilaurakot are included.' },
    { q: 'Are vegetarian meals and peaceful retreat resorts available?', a: 'Yes, peaceful heritage resorts near the Sacred Garden include daily breakfast and offer fresh vegetarian, vegan, and sattvic meals.' },
    { q: 'What dress code should we follow inside Lumbini sacred zones?', a: 'Modest attire covering shoulders and knees is appreciated around Maya Devi Temple and international monasteries, with easy slip-on footwear helpful at courtyard entrances.' }
  ]
};

const COMPACT_POOL_TOURS = [
  'kathmandu-cultural-heritage-tour',
  'pokhara-valley-nature-tour',
  'chitwan-national-park-safari',
  'kathmandu-pokhara-chitwan-tour',
  'nagarkot-sunrise-bhaktapur-tour',
  'lumbini-birthplace-of-buddha-tour',
  'nepal-luxury-helicopter-tour'
];

function getLocalTourImagePool(slug) {
  const meta = TOUR_META[slug];
  const list = meta ? meta.images : TOUR_META['kathmandu-cultural-heritage-tour'].images;
  return list.filter(rel => {
    const clean = rel.replace(/^\.\.\/\.\.\//, '');
    return fs.existsSync(path.join(ROOT_DIR, clean));
  });
}

function replaceUnsplashInTourString(str, slug, startOffset = 0) {
  if (!str || !/unsplash\.com/i.test(str)) return str;
  const pool = getLocalTourImagePool(slug);
  if (!pool.length) return str;
  let idx = startOffset;
  return str.replace(/https?:\/\/images\.unsplash\.com\/[^"'\s)]+/gi, () => pool[idx++ % pool.length]);
}

function replaceUnsplashSeoUrls(str, slug) {
  if (!str || !/unsplash\.com/i.test(str)) return str;
  const pool = getLocalTourImagePool(slug);
  const absImg = pool.length
    ? `https://namastehikingtrek.com/${pool[0].replace(/^\.\.\/\.\.\//, '')}`
    : 'https://namastehikingtrek.com/images/hero-himalayas.jpg';
  return str.replace(/https?:\/\/images\.unsplash\.com\/[^"'\s)]+/gi, absImg);
}

/**
 * Extracts Tour Trip Facts (accepting both "Key Tour Facts" and "Key Trip Facts")
 * and fills EBC's full 14-item grid cleanly for each tour.
 */
function extractTourTripFacts(mainHtml, slug, title) {
  const meta = TOUR_META[slug] || TOUR_META['kathmandu-cultural-heritage-tour'];
  const startIdx = mainHtml.search(/Key\s+(?:Trip|Tour)\s+Facts/i);
  const extracted = new Map();

  if (startIdx !== -1) {
    const trustIdx = mainHtml.search(/class=["'][^"']*trek-trust-grid/i);
    const subNavIdx = mainHtml.search(/class=["'][^"']*trek-sub-nav/i);
    let endIdx = mainHtml.length;
    if (trustIdx > startIdx) endIdx = Math.min(endIdx, trustIdx);
    if (subNavIdx > startIdx) endIdx = Math.min(endIdx, subNavIdx);
    const chunk = mainHtml.slice(startIdx, endIdx);

    for (const el of findAllElementsByClass(chunk, 'trip-fact-item')) {
      const spans = [...el.innerHtml.matchAll(/<span\b[^>]*>([\s\S]*?)<\/span>/gi)];
      if (spans.length >= 2) {
        const lbl = stripTags(spans[0][1]).trim().toLowerCase();
        const val = decodeHtmlEntities(stripTags(spans[spans.length - 1][1]).trim());
        if (!val || /^undefined$/i.test(val)) continue;
        if (/duration/.test(lbl)) extracted.set('Duration', val);
        else if (/difficulty/.test(lbl)) extracted.set('Difficulty', val);
        else if (/altitude/.test(lbl)) extracted.set('Max Altitude', val);
        else if (/destination/.test(lbl)) extracted.set('Destination', val);
        else if (/activity/.test(lbl)) extracted.set('Activity', val);
        else if (/accommodation/.test(lbl)) extracted.set('Accommodation', val);
        else if (/transport/.test(lbl)) extracted.set('Transport', val);
        else if (/meals/.test(lbl)) extracted.set('Meals', val);
        else if (/season/.test(lbl)) extracted.set('Season', val);
        else if (/starts/.test(lbl)) extracted.set('Trek Starts', val);
        else if (/end at/.test(lbl)) extracted.set('Trek End At', val);
        else if (/region/.test(lbl)) extracted.set('Trek Region', val);
        else if (/package start/.test(lbl)) extracted.set('Package Start Point', val);
        else if (/package end/.test(lbl)) extracted.set('Package End Point', val);
      }
    }
  }

  const defaults = {
    'Duration': `${meta.durationDays} Days / ${Math.max(1, meta.durationDays - 1)} Nights`,
    'Difficulty': meta.difficulty,
    'Max Altitude': meta.maxAltitude,
    'Destination': 'Nepal',
    'Activity': meta.activity,
    'Accommodation': meta.accommodation,
    'Transport': meta.transport,
    'Meals': meta.meals,
    'Season': meta.season,
    'Trek Starts': meta.starts,
    'Trek End At': meta.ends,
    'Trek Region': meta.regionLabel,
    'Package Start Point': meta.packageStart,
    'Package End Point': meta.packageEnd
  };

  // Override helicopter & chitwan specifics that pre-migration tour generator generalized
  if (slug === 'nepal-luxury-helicopter-tour') {
    extracted.set('Difficulty', meta.difficulty);
    extracted.set('Accommodation', meta.accommodation);
    extracted.set('Transport', meta.transport);
    extracted.set('Meals', meta.meals);
  } else if (slug === 'chitwan-national-park-safari') {
    extracted.set('Meals', meta.meals);
  }

  return CANONICAL_TRIP_FACT_DEFS.map(def => ({
    iconSvg: def.iconSvg,
    label: def.label,
    valueHtml: extracted.get(def.label) || defaults[def.label] || 'Nepal'
  }));
}

/**
 * Builds the EBC-identical 10-card .why-book-container tailored for Nepal tours.
 */
function buildTourWhyBookHtml(slug, title) {
  const meta = TOUR_META[slug] || TOUR_META['kathmandu-cultural-heritage-tour'];
  const isHeli = meta.archetype === 'helicopter';
  const isSafari = meta.archetype === 'safari';

  const card1Title = isHeli
    ? 'Veteran alpine pilots &amp; private luxury hospitality coordinators'
    : 'Government-licensed local cultural &amp; wildlife guides who have led with us for years';
  const card1Text = isHeli
    ? 'not ad-hoc brokers. Our aviation ground ops team in Kathmandu monitors Lukla and Annapurna weather cameras at dawn, handles fuel positioning cleanly, and pairs every charter with hand-picked 5-star suites so timing feels effortless from runway to summit ridge.'
    : 'not freelance rookies. Sujan, Ramesh, Bikram, and our veteran naturalist and heritage specialists know hidden temple courtyards, the quietest hours to visit UNESCO stupas, and Chitwan forest tracks where rhinos graze at dawn.';

  const card2Title = isHeli
    ? 'Guaranteed direct high-altitude charter pricing with zero broker markups'
    : 'Direct Nepal operator pricing with zero international middlemen';
  const card2Text = `Booking directly with Namaste Hiking Trek keeps every dollar of value in your itinerary — upgraded heritage hotels, newer private AC vehicles, certified guides, and transparent monument or national park fees with zero hidden surcharges.`;

  const card3Title = isSafari
    ? 'Ethical wildlife viewing &amp; licensed Tharu community naturalists'
    : 'Responsible cultural &amp; community-first Nepal tourism';
  const card3Text = isSafari
    ? 'We prioritize quiet electric/4WD core-zone jeeps, wooden Rapti dugout canoes, and fair-wage village naturalist programs — never crowded elephant shows — so your wildlife encounters protect Chitwan\'s Bengal tigers, rhinos, and gharials.'
    : 'We stay at locally owned heritage courtyard hotels, dine with Newari and Nepali family kitchens, and work exclusively with fairly compensated local drivers and scholars so every stop directly uplifts valley artisans.';

  const card4Title = 'Private or small-group flexibility tailored to your pace';
  const card4Text = `Whether you are traveling as a couple, a multi-generational family, or a solo explorer, departure dates fit your international flights. Pause longer for photography at sunrise towers or swap a museum stop anytime with your dedicated driver and guide.`;

  const cards = [
    {
      title: card1Title,
      text: card1Text,
      icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'
    },
    {
      title: card2Title,
      text: card2Text,
      icon: '<rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>'
    },
    {
      title: card3Title,
      text: card3Text,
      icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'
    },
    {
      title: card4Title,
      text: card4Text,
      icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'
    },
    {
      title: 'Private climate-controlled fleet &amp; airport VIP pickups',
      text: 'Skip noisy public buses and taxi bargaining at Tribhuvan Airport. Your uniformed representative greets you outside arrivals with flower garlands and escorts you straight into an insured private AC sedan, deluxe Hiace van, or Coaster coach.',
      icon: '<path d="M21 16V8a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z"/><line x1="3" y1="10" x2="21" y2="10"/>'
    },
    {
      title: 'All UNESCO monument &amp; national park permits pre-arranged',
      text: 'Skip long ticket queues at Swayambhunath, Pashupatinath, Bhaktapur, Lumbini, and Chitwan park gates. Our guide handles all paperwork and government entrance cards seamlessly before you step onto the heritage cobbles.',
      icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/>'
    },
    {
      title: 'Hand-picked 3-star to 5-star hotels with authentic breakfast',
      text: 'We inspect every boutique hotel in Kathmandu, lakeside resort in Pokhara, hill-station lodge in Nagarkot, and jungle retreat in Chitwan ourselves — ensuring spotless bedding, hot showers, serene courtyards, and seamless upgrades on request.',
      icon: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>'
    },
    {
      title: '24/7 Kathmandu operations desk &amp; instant WhatsApp support',
      text: 'Flight delayed from Europe or hungry for a local momo recommendation at dusk? Your dedicated trip coordinator stays on WhatsApp from airport touch-down until your final departure gate check-in.',
      icon: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>'
    },
    {
      title: 'Flexible domestic flight upgrades between cities',
      text: 'Prefer a 25-minute scenic mountain flight to Pokhara or Bharatpur/Bhairahawa instead of a highway drive? Tell us when enquiring and we swap any overland leg cleanly before departure.',
      icon: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'
    },
    {
      title: 'Transparent cancellation &amp; 100% TripAdvisor / Google satisfaction',
      text: 'Read our verified reviews from couples, retirees, and solo travelers across all seasons — backed by clear rescheduling options, honest weather advice, and lifetime deposit protection.',
      icon: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'
    }
  ];

  const cardsHtml = cards.map((c) => `
                <div class="why-book-card">
                  <div class="why-book-icon-box">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${c.icon}</svg>
                  </div>
                  <div class="why-book-card-content">
                    <div class="why-book-card-title">${c.title}</div>
                    <p class="why-book-card-text">${c.text}</p>
                  </div>
                </div>`).join('\n');

  return `
            <div class="why-book-container">
              <div class="why-book-title-wrapper">
                <h2 class="why-book-title">Why Book ${title} with Namaste Hiking Trek?</h2>
              </div>
              <p style="color: var(--color-neutral-600); font-size: 1.05rem; margin-bottom: 24px; line-height: 1.6; max-width: 850px;">
                Local expertise, vetted private transport, and direct Nepali operator pricing across ${meta.regionLabel} — backed by top-rated <a href="https://www.tripadvisor.com" target="_blank" style="color: #047857; text-decoration: underline; font-weight: 600;">TripAdvisor reviews</a> from couples, families, and solo travelers worldwide.
              </p>
              <div class="why-book-grid">
${cardsHtml}
              </div>
            </div>`;
}

/**
 * Extracts raw tour highlights & prose and renders EBC's exact #section-overview layout.
 */
function buildTourOverviewHtml(rawOverviewInner, slug, title, tripFacts) {
  const meta = TOUR_META[slug] || TOUR_META['kathmandu-cultural-heritage-tour'];
  const clean = stripRedundantStyles(rawOverviewInner).trim();

  // Idempotent preservation if already migrated to EBC structure
  if (
    clean.includes('ebc-highlights-section') &&
    clean.includes('ebc-glance-box') &&
    clean.includes('why-book-container')
  ) {
    return clean;
  }

  // Extract existing Tour Highlights 2x2 items
  const hlItems = [];
  const checkDivs = [...clean.matchAll(/<strong[^>]*>([\s\S]*?)<\/strong>\s*<span[^>]*>([\s\S]*?)<\/span>/gi)];
  for (const m of checkDivs) {
    const hTitle = stripTags(m[1]).trim();
    const hDesc = stripTags(m[2]).trim();
    if (hTitle && hDesc) {
      hlItems.push({ title: hTitle, desc: hDesc });
    }
  }
  while (hlItems.length < 4) {
    hlItems.push({
      title: `Guided ${meta.regionLabel} Discovery`,
      desc: 'Explore iconic landmarks and local traditions comfortably with an expert English-speaking Nepal guide and private vehicle.'
    });
  }

  const hlCards = hlItems.slice(0, 4).map(item => ({
    iconSvg: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    cardTitleHtml: item.title,
    bodyHtml: item.desc
  }));

  // Extract intro paragraphs before the Tour Highlights box
  const hlBoxIdx = clean.search(/Tour Highlights/i);
  const preTextScope = hlBoxIdx !== -1 ? clean.slice(0, hlBoxIdx) : clean;
  const paragraphs = [...preTextScope.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
    .map(m => stripTags(m[1]).trim())
    .filter(Boolean);

  const p1 = paragraphs[0] || `${title} is a thoughtfully paced ${meta.durationDays}-day Nepal discovery combining comfort, rich cultural heritage, and unforgettable scenery without strenuous high-altitude trekking.`;
  const p2 = paragraphs[1] || `Designed for travelers seeking depth and comfort across ${meta.regionLabel}, this privately operated itinerary includes hand-picked accommodations, dedicated air-conditioned transport, pre-arranged sightseeing permits, and an attentive local guide from start to finish.`;

  const factVal = (label) => (tripFacts.find(f => f.label === label) || {}).valueHtml || '';

  const highlightsHtml = buildEbcHighlightsSectionHtml(
    `${title} Highlights`,
    [`Signature experiences crafted into every day across ${meta.regionLabel}:`],
    hlCards
  );

  const glanceHtml = buildEbcGlanceBoxHtml([
    `<strong>Region &amp; Route:</strong> ${meta.regionLabel}.`,
    `<strong>Duration &amp; Style:</strong> ${factVal('Duration') || meta.durationDays + ' Days'} · ${meta.difficulty}.`,
    `<strong>Maximum Altitude:</strong> ${factVal('Max Altitude') || meta.maxAltitude}.`,
    `<strong>Accommodation:</strong> ${factVal('Accommodation') || meta.accommodation}.`,
    `<strong>Best Travel Window:</strong> ${factVal('Season') || meta.season}.`
  ]);

  return `
            <h2 class="trek-section-title">${title} Overview</h2>
            <p class="trek-overview-subtitle" style="color: var(--color-neutral-700); font-size: 1.05rem; line-height: 1.75; margin-bottom: 18px;">${p1}</p>
            <p class="trek-overview-subtitle" style="color: var(--color-neutral-700); font-size: 1.05rem; line-height: 1.75; margin-bottom: 30px;">${p2}</p>

            ${highlightsHtml}

            ${glanceHtml}

${buildTourWhyBookHtml(slug, title)}`;
}

/**
 * Normalizes a tour's #section-includes HTML into EBC's exact .inc-exc-container structure
 * with 0 inline <style> tags, <h2 class="inc-exc-section-title">, and .inc-exc-card-title <div>s.
 */
function normalizeTourIncludesHtml(rawIncInner, title) {
  let clean = stripRedundantStyles(rawIncInner).trim();

  // Convert legacy tour cards (<h4 class="inc-exc-card-title">Title</h4><p class="inc-exc-card-text">Desc</p>)
  // into EBC's clean <div class="inc-exc-card-title"><strong>Title:</strong> Desc</div>
  clean = clean.replace(
    /<div class="inc-exc-card-content">\s*<h4 class="inc-exc-card-title">([\s\S]*?)<\/h4>\s*(?:<p class="inc-exc-card-text">([\s\S]*?)<\/p>\s*)?<\/div>/gi,
    (_, t, d) => {
      const cleanT = stripTags(t).replace(/:\s*$/, '').trim();
      const cleanD = d ? stripTags(d).trim() : '';
      const combined = cleanD ? `<strong>${cleanT}:</strong> ${cleanD}` : `<strong>${cleanT}</strong>`;
      return `<div class="inc-exc-card-content">\n                  <div class="inc-exc-card-title">${combined}</div>\n                </div>`;
    }
  );

  // Normalize bare "Includes" / "Excludes" headings to full contextual titles matching EBC
  clean = clean.replace(
    /<h([23])\b([^>]*class=["'][^"']*inc-exc-section-title[^"']*["'][^>]*)>\s*Includes\s*<\/h\1>/gi,
    `<h2$2>What's Included in ${title}?</h2>`
  );
  clean = clean.replace(
    /<h([23])\b([^>]*class=["'][^"']*inc-exc-section-title[^"']*["'][^>]*)>\s*(?:Excludes|Not Included)\s*<\/h\1>/gi,
    `<h2$2>What's Excluded from ${title}?</h2>`
  );

  return normalizeIncludesHtml(clean, title);
}

/**
 * Builds tour-authentic interactive Packing List (#section-packing) compatible with trek-details.js.
 */
function buildTourPackingHtml(slug, title) {
  const meta = TOUR_META[slug] || TOUR_META['kathmandu-cultural-heritage-tour'];
  const arch = meta.archetype;

  const clothingItems = arch === 'helicopter'
    ? [
        { id: 'tour-gear-1', labelHtml: '<strong>Warm Down Jacket:</strong> Essential for crisp winds at Kala Patthar (5,545m) and Everest View terrace.' },
        { id: 'tour-gear-2', labelHtml: '<strong>Thermal Base Layer and Fleece Mid-Layer:</strong> Quick warmth during morning heli departures before Kathmandu afternoon warmth.' },
        { id: 'tour-gear-3', labelHtml: '<strong>Windproof Shell Jacket and Warm Beanie:</strong> Blocks rotor wash and high-altitude breeze during alpine photo stops.' },
        { id: 'tour-gear-4', labelHtml: '<strong>Smart-Casual City Layers:</strong> Comfortable evening attire for 5-star hotel dining and Pokhara Lakeside walks.' }
      ]
    : arch === 'safari'
      ? [
          { id: 'tour-gear-1', labelHtml: '<strong>Neutral Earth-Tone Shirts and Trousers:</strong> Olive, khaki, and tan fabrics blend quietly into Chitwan grasslands.' },
          { id: 'tour-gear-2', labelHtml: '<strong>Light Fleece or Morning Jacket:</strong> Dawn jeep safaris and Kathmandu/Pokhara evenings can be cool from Oct–Mar.' },
          { id: 'tour-gear-3', labelHtml: '<strong>Breathable Moisture-Wicking Tops:</strong> Lightweight cotton or linen shirts for warm afternoon Terai jungle excursions.' },
          { id: 'tour-gear-4', labelHtml: '<strong>Modest Temple Wrap / Scarf:</strong> Useful for Pashupatinath and Swayambhunath heritage visits in Kathmandu.' }
        ]
      : [
          { id: 'tour-gear-1', labelHtml: '<strong>Breathable Layered Tops:</strong> Cotton or merino T-shirts paired with a light cardigan or breathable button-down.' },
          { id: 'tour-gear-2', labelHtml: '<strong>Medium Fleece or Packable Jacket:</strong> Essential for brisk pre-dawn sunrise hours at Sarangkot or Nagarkot ridge.' },
          { id: 'tour-gear-3', labelHtml: '<strong>Comfortable Walking Trousers / Linen Pants:</strong> Easy movement across courtyard steps, stone lanes, and hillside paths.' },
          { id: 'tour-gear-4', labelHtml: '<strong>Temple-Modest Shawl or Scarf:</strong> Light wrap for cool morning temples and sacred Buddhist monastery courtyards.' }
        ];

  const footwearItems = [
    { id: 'tour-gear-5', labelHtml: '<strong>Well-Cushioned Walking Shoes / Sneakers:</strong> Supportive traction for cobbled Durbar Squares, Changu Narayan trails, or forest paths.' },
    { id: 'tour-gear-6', labelHtml: '<strong>Slip-On Sandals or Easy Loafers:</strong> Convenient at temple gateways where shoes are removed briefly before courtyard entry.' },
    { id: 'tour-gear-7', labelHtml: '<strong>Wide-Brimmed Sun Hat and UV400 Sunglasses:</strong> Crucial glare protection on bright lakeside afternoons, alpine flights, or open safaris.' },
    { id: 'tour-gear-8', labelHtml: '<strong>Compact 15L–20L Daypack:</strong> Carries water, camera gear, layers, and travel wallet hands-free during daily excursions.' }
  ];

  const techCareItems = arch === 'safari'
    ? [
        { id: 'tour-gear-9', labelHtml: '<strong>Binoculars (8x42 Recommended):</strong> Spot Bengal floricans, kingfishers, and rhinos cleanly across the Rapti tall elephant grass.' },
        { id: 'tour-gear-10', labelHtml: '<strong>Insect Repellent and Broad-Spectrum SPF 50+:</strong> Essential for dusk river walks and afternoon open-jeep conservation safaris.' },
        { id: 'tour-gear-11', labelHtml: '<strong>Camera with Telephoto Zoom and Power Bank:</strong> Capture golden-hour wildlife silhouettes and Himalayan peaks cleanly.' },
        { id: 'tour-gear-12', labelHtml: '<strong>Passport Copies and Small NPR Bills:</strong> Handy for souvenir crafts, boatman tips, and peaceful tea stops.' }
      ]
    : [
        { id: 'tour-gear-9', labelHtml: '<strong>Passport, 2 Visa Photos and Insurance Copy:</strong> Required for domestic flights, heritage tickets, and smooth hotel check-in.' },
        { id: 'tour-gear-10', labelHtml: '<strong>High-Capacity Power Bank and Universal Adapter:</strong> Nepal uses Type C/D/M sockets (230V); keep camera batteries topped up on road days.' },
        { id: 'tour-gear-11', labelHtml: '<strong>Broad-Spectrum Sunscreen and SPF Lip Balm:</strong> UV stays crisp in high Kathmandu and Pokhara sunshine year-round.' },
        { id: 'tour-gear-12', labelHtml: '<strong>Refillable Insulated Water Bottle and Tissues:</strong> We encourage eco-friendly refills alongside provided bottled water in your private vehicle.' }
      ];

  const totalCount = clothingItems.length + footwearItems.length + techCareItems.length;
  const headerHtml = buildGearHeaderHtml(
    `Packing List for ${title}`,
    totalCount,
    `Essential Info: Comfort-first Nepal touring essentials — <strong>Light Soft Bag Recommended</strong>`,
    `Check off items as you pack them. Your packing state is saved automatically in your browser! Light seasonal extras are also easily sourced around Thamel or Lakeside before departure.`
  );

  return `
          <div class="gear-checklist-container">
            ${headerHtml}
${buildGearSectionHtml('Clothing &amp; Seasonal Layers', clothingItems)}
${buildGearSectionHtml('Footwear, Hats &amp; Daypack', footwearItems)}
${buildGearSectionHtml('Documents, Optics &amp; Personal Care', techCareItems)}

            <div style="margin-top: 24px; padding: 16px 20px; background: #FFF7ED; border-left: 4px solid var(--color-copper-orange); border-radius: var(--radius-md); font-size: 0.9rem; color: var(--color-neutral-800); line-height: 1.6;">
              <strong>Luggage &amp; Comfort Note:</strong> This packing list is a guide tailored for comfortable vehicle and flight transfers across ${meta.regionLabel}. ${arch === 'helicopter' ? 'Please note soft-sided luggage under 15 kg is strongly preferred for helicopter weight balance, while excess city suitcases store securely for free at your Kathmandu 5-star hotel.' : 'For travelers upgrading any leg to a domestic Nepal flight, keep cabin daypacks compact and store surplus trekking bags free of charge at our Kathmandu office or hotel locker.'}
            </div>
          </div>`;
}

/**
 * Builds the 12-item Read Before You Book accordion hub (.details-section-container) tailored for tours.
 */
function buildTourDetailsHtml(slug, title) {
  const meta = TOUR_META[slug] || TOUR_META['kathmandu-cultural-heritage-tour'];
  const arch = meta.archetype;

  const guides = [
    {
      id: 'accommodation',
      title: `Hotel &amp; Resort Standards on ${title}`,
      body: `<p>Every overnight stay is hand-selected for cleanliness, hot en-suite bathrooms, quiet surroundings, and warm hospitality (${meta.accommodation}).</p><p>Standard packages use high-rated 3-star boutique properties or eco-lodges, with instant private upgrades to heritage suites or 5-star luxury brands available on request.</p>`
    },
    {
      id: 'transport',
      title: 'Private Transport &amp; Optional Domestic Flights',
      body: `<p>All highway and city transfers operate in private air-conditioned vehicles matched strictly to your party size — sedans for 1–2 travelers, spacious Scorpio SUVs/Hiace vans for 3–7 travelers, and executive coaches for groups.</p><p>${arch === 'helicopter' ? 'Aerial sectors use modern turbine Airbus H125 / AS350 B3e helicopters flown by mountain-rated pilots.' : 'Optional 25-minute scenic domestic flights between Kathmandu, Pokhara, Bharatpur (Chitwan), or Bhairahawa (Lumbini) can replace highway drives whenever preferred.'}</p>`
    },
    {
      id: 'permits',
      title: 'Entrance Tickets, Conservation Fees &amp; Permits',
      body: `<p>Unlike high-mountain treks requiring TIMS/ACAP cards, cultural and wildlife tours mainly require UNESCO World Heritage zone entry fees or National Park permits. Your itinerary includes all pre-listed park and monument tickets with zero queue hassle.</p>`
    },
    {
      id: 'seasons',
      title: 'Best Months to Travel &amp; Visibility Outlook',
      body: `<p>${meta.season} marks the crispest visibility window across Nepal, bringing cobalt skies for sunrise viewpoints and pleasant daytime walking warmth.</p><p>Cultural valley tours run year-round: winter (Dec–Feb) offers quiet heritage squares and golden afternoon sun, while green-season monsoon months (Jun–Aug) turn hill terraces emerald and lower hotel crowds.</p>`
    },
    {
      id: 'meals',
      title: 'Breakfasts, Hygienic Dining &amp; Dietary Options',
      body: `<p>${meta.meals}. Your guide recommends vetted heritage courtyard cafes, authentic Newari kitchens, organic lakeside restaurants, and clean highway rest stops so solo travelers and families eat with complete confidence.</p><p>Vegetarian, vegan, gluten-free, and halal requests are accommodated warmly everywhere along the route.</p>`
    },
    {
      id: 'etiquette',
      title: 'Temple Dress Code &amp; Photography Etiquette',
      body: `<p>Around Hindu temples and Buddhist monastic zones, dressing modestly (shoulders and knees covered) is appreciated. Shoes are removed briefly at shrine thresholds, and clockwise circumambulation around stupas and prayer wheels follows respectful local custom.</p><p>Always ask before photographing monks, local villagers, or ceremony priests up close.</p>`
    },
    {
      id: 'fitness',
      title: 'Walking Pace &amp; Family / Senior Suitability',
      body: `<p>${title} requires zero technical fitness (${meta.difficulty}). Daily walks consist of unhurried sightseeing through palace squares, short stone steps, or gentle forest paths tailored directly to your group\'s stamina and rest preferences.</p>`
    },
    {
      id: 'altitude',
      title: 'Elevation Comfort &amp; Health Preparedness',
      body: `<p>${arch === 'helicopter' ? 'Although brief charter landings at Kala Patthar (5,545m) last only 10–15 minutes to minimize hypoxic stress, supplementary onboard medical oxygen and trained crew monitor every passenger closely.' : `Because this route tops out cleanly at ${meta.maxAltitude}, guests experience comfortable oxygen levels throughout with zero acute mountain sickness risk.`}</p>`
    },
    {
      id: 'currency',
      title: 'Nepali Rupees, Cards &amp; Tipping Etiquette',
      body: `<p>Major hotels accept Visa/Mastercard, though small heritage cafes, boatmen, and craft stalls prefer Nepali Rupees (NPR). ATMs are abundant in Kathmandu and Pokhara, and USD/EUR/AUD notes change cleanly at licensed Thamel counters.</p><p>Tips for guides and drivers are never mandatory, though customary for standout service at trip end.</p>`
    },
    {
      id: 'connectivity',
      title: 'Wi-Fi, eSIMs &amp; Power Sockets in Hotels',
      body: `<p>Reliable Wi-Fi operates across all partner hotels and resorts. For continuous data between destinations, Ncell or NTC tourist SIM cards activate smoothly at Kathmandu airport arrivals with just a passport copy. Nepal uses standard 230V round-pin sockets (Types C, D, M).</p>`
    },
    {
      id: 'visa',
      title: 'Nepal Tourist Visa on Arrival Process',
      body: `<p>Nearly all nationalities receive a Tourist Visa effortlessly on arrival at Tribhuvan International Airport (TIA) via digital kiosks ($30 for 15 days, $50 for 30 days in USD cash or card). Keep your passport valid at least 6 months past travel end.</p>`
    },
    {
      id: 'booking',
      title: 'Group Discounts, Deposit &amp; Free Date Changes',
      body: `<p>Reserve any fixed group date or private departure with a simple online booking deposit and settle the balance comfortably upon arrival or prior to travel. Free departure date adjustments remain available up to 14 days before arrival on land tours.</p>`
    }
  ];

  const itemsHtml = guides.map(g => `
                <div class="detail-accordion-card" data-detail-id="${g.id}">
                  <div class="detail-accordion-header">
                    <div class="detail-accordion-header-left">
                      <div class="detail-icon-container">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
                        </svg>
                        <div class="detail-check-bubble">
                          <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="20 6 9 17 4 12"></polyline>
                          </svg>
                        </div>
                      </div>
                      <h3 class="detail-accordion-title">${g.title}</h3>
                    </div>
                    <div class="detail-accordion-chevron">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="6 9 12 15 18 9"></polyline>
                      </svg>
                    </div>
                  </div>
                  <div class="detail-accordion-content">
                    <div class="detail-accordion-content-inner">
                      ${g.body}
                    </div>
                  </div>
                </div>`).join('\n');

  return `
            <div class="details-section-container">
              <div class="details-title-wrapper">
                <h2 class="details-main-title">Read before you book, ${title}</h2>
                <div style="width: 48px; height: 4px; background: var(--color-copper-orange); border-radius: 2px; margin-top: 8px;"></div>
              </div>

              <p class="details-subtitle-text">To help you plan ${title} seamlessly, we have organized practical details on hotels, private transport, best seasons, permits, and comfort standards below.</p>
              <p class="details-subtitle-text" style="margin-bottom: 24px;">Still unsure how to customize hotel categories or add flights? Email or <a href="https://wa.me/9779849009919" target="_blank">WhatsApp us</a> and our Kathmandu team will reply within 4 hours.</p>

              <div class="details-progress-wrapper">
                <div class="details-progress-badge">
                  <div class="details-progress-ring-box">
                    <svg width="44" height="44">
                      <circle class="details-progress-ring-bg" r="18" cx="22" cy="22"></circle>
                      <circle class="details-progress-ring-bar" r="18" cx="22" cy="22"></circle>
                    </svg>
                  </div>
                  <div class="details-progress-text-box">
                    <span class="details-progress-count">0/${guides.length} read</span>
                    <span class="details-progress-status">Nice start — keep going</span>
                  </div>
                </div>
              </div>

              <div class="guides-controls-card" style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px 20px; margin-bottom: 24px; display: flex; flex-direction: column; gap: 12px;">
                <div class="guides-search-row" style="display: flex; gap: 12px; align-items: center; justify-content: space-between; flex-wrap: wrap;">
                  <div style="position: relative; flex-grow: 1; max-width: 480px;">
                    <input type="text" id="guideSearchInput" placeholder="Search ${escapeHtmlAttr(title)} guides (e.g. hotels, permits, flights, visa)..." aria-label="Search trip detail guides" style="width: 100%; padding: 10px 36px 10px 16px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 0.95rem; outline: none;">
                    <button type="button" id="guideSearchClearBtn" aria-label="Clear search" style="display: none; position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; font-size: 1rem; color: #94a3b8; cursor: pointer;">&#10005;</button>
                  </div>
                  <button type="button" id="guidesToggleAllBtn" class="guides-bulk-toggle-btn">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                    <span>Expand All</span>
                  </button>
                </div>
              </div>

              <div class="detail-accordion-list" id="detailsAccordionWrapper">
${itemsHtml}
              </div>
            </div>`;
}

let _ebcReviewsTemplate = null;
function getEbcReviewsTemplate() {
  if (_ebcReviewsTemplate !== null) return _ebcReviewsTemplate;
  const ebcJsonPath = path.join(ROOT_DIR, 'data', 'treks', 'everest-base-camp-trek.json');
  const ebcData = JSON.parse(fs.readFileSync(ebcJsonPath, 'utf8'));
  _ebcReviewsTemplate = ebcData.sections.reviewsHtml
    .replace(
      /<h2[^>]*>[\s\S]*?<\/h2>/i,
      '<h2 class="trek-section-title" style="font-size: 2.2rem; margin-bottom: 8px; text-align: left;">Best Nepal Tour &amp; Adventure Reviews</h2>'
    )
    .replace(
      /Over 15,000 adventure seekers have explored Everest, Annapurna, and Manaslu with Namaste Hiking Trek\./i,
      'Over 15,000 guests have explored Kathmandu heritage sites, Pokhara lakes, Chitwan wildlife safaris, and Nepal’s Himalayas with Namaste Hiking Trek.'
    );
  return _ebcReviewsTemplate;
}

/**
 * Generates EBC's exact 3-tab #section-reviews module adapted for Nepal tours,
 * reusing EBC's verified CSS classes, avatars, video modal, and platform tabs.
 */
function buildTourReviewsHtml() {
  return getEbcReviewsTemplate();
}

/**
 * Extracts existing FAQs verbatim (both pre-migration .itinerary-card and migrated .faq-item)
 * and expands into EBC's multi-category .faq-sidebar-card + .faq-main-panel (14 items across 4 tabs).
 */
function normalizeTourFaqsHtml(rawFaqInner, slug, title) {
  const meta = TOUR_META[slug] || TOUR_META['kathmandu-cultural-heritage-tour'];
  const items = [];
  const seenQs = new Set();

  const pushQa = (rawQ, rawAHtml) => {
    const cleanQ = decodeHtmlEntities(stripTags(rawQ)).replace(/^Q\s*:\s*/i, '').trim();
    const innerText = stripTags(rawAHtml).trim();
    const cleanA = rawAHtml.trim();
    const key = cleanQ.toLowerCase();
    if (!cleanQ || !innerText || seenQs.has(key)) return;
    seenQs.add(key);
    items.push({ q: cleanQ, aHtml: /^<p\b/i.test(cleanA) ? cleanA : `<p>${cleanA}</p>` });
  };

  // Seed tour-specific Q&As first so unique highlights are always preserved verbatim
  for (const seed of TOUR_ORIGINAL_FAQS[slug] || []) {
    pushQa(seed.q, seed.a);
  }

  // Also extract any additional FAQs present in existing DOM (both .faq-item and legacy .itinerary-card)
  if (rawFaqInner.includes('faq-item-question')) {
    for (const el of findAllElementsByClass(rawFaqInner, 'faq-item')) {
      const qEl = findElementByClass(el.outerHtml, 'faq-item-question');
      const aEl = findElementByClass(el.outerHtml, 'faq-item-answer-inner') || findElementByClass(el.outerHtml, 'faq-item-answer');
      if (qEl && aEl) {
        const titleEl = findElementByClass(qEl.outerHtml, 'faq-question-title') || findElementByClass(qEl.outerHtml, 'faq-question-text');
        const qText = titleEl ? titleEl.innerHtml : qEl.innerHtml.replace(/<span\b[^>]*faq-toggle-circle[\s\S]*?<\/span>/gi, '');
        pushQa(qText, aEl.innerHtml);
      }
    }
  } else {
    for (const card of findAllElementsByClass(rawFaqInner, 'itinerary-card')) {
      const qM = card.innerHtml.match(/<h[34]\b[^>]*>([\s\S]*?)<\/h[34]>/i);
      const aEl = findElementByClass(card.outerHtml, 'itinerary-content-inner');
      if (qM && aEl) pushQa(qM[1], aEl.innerHtml);
    }
  }

  // Curated tour-specific expansion FAQs to ensure 14 rich Q&As across 4 categories
  const extraPool = [
    { q: `What is the best time of year for ${title}?`, a: `${meta.season} delivers crisp clear Himalayan panoramas and comfortable daytime sightseeing warmth, though cultural programs run year-round.` },
    { q: `Can ${title} be booked as a completely private departure?`, a: 'Yes! You can travel purely with your private party on any arrival date of the year, with dedicated AC vehicle, driver, and licensed local guide.' },
    { q: 'Are Tribhuvan Airport arrival and departure pickups included?', a: 'Yes, complimentary private AC vehicle pickups and drop-offs at Kathmandu International Airport are included for every guest, even on late evening flights.' },
    { q: 'Can we upgrade hotels to 4-star heritage boutiques or 5-star luxury resorts?', a: 'Absolutely. While standard pricing covers vetted 3-star hotels/resorts, we offer instant transparent upgrades to luxury courtyard or 5-star properties in Kathmandu, Pokhara, and Chitwan.' },
    { q: 'How many guests join group departures?', a: 'Small-group departures average 2 to 8 guests, preserving personal conversation time with your guide and comfortable seating inside modern tourist transport.' },
    { q: 'What entrance tickets and government fees are included?', a: `All pre-listed monument and National Park conservation entrance fees for ${meta.regionLabel} are included cleanly in your package price.` },
    { q: 'What kind of meals are available during the tour?', a: `${meta.meals}. Nepali, Newari courtyard cuisine, Tibetan, Indian, Italian, and fresh vegetarian/vegan dishes are widely available at hand-picked clean restaurants.` },
    { q: 'Is a Nepal tourist visa hard to obtain at Kathmandu Airport?', a: 'No — nearly all nationalities obtain an instant Visa on Arrival using automated kiosks at Kathmandu Airport ($30 for 15 days or $50 for 30 days).' },
    { q: 'Can we customize flight legs instead of long overland drives?', a: 'Yes! Any Pokhara, Chitwan (Bharatpur), or Lumbini (Bhairahawa) sector can be upgraded to a quick 25–30 minute domestic flight upon request.' },
    { q: 'Is there a single-room private supplement option for solo travelers?', a: 'Yes, solo guests can book either solo private departures or join a small group with a private room supplement cleanly priced upfront.' },
    { q: 'What travel insurance is recommended for Nepal sightseeing tours?', a: 'Comprehensive trip cancellation, delayed baggage, and emergency medical coverage is recommended for every international trip to Nepal.' },
    { q: 'Are local guides licensed and English-fluent?', a: 'Yes — every guide holds an official Nepal Ministry of Tourism sightseeing or naturalist license with fluent English (plus German, French, Spanish, or Japanese guides on request).' },
    { q: 'Can extra nights in Kathmandu or Pokhara be added before or after the tour?', a: 'Yes! Let our trip planner know in the enquiry box and we extend boutique hotel nights, mountain scenic flights, or spa days seamlessly.' },
    { q: 'What payment methods and flexible date changes do you offer?', a: 'We accept online cards and wire deposits with zero hidden fees, and allow complimentary date rescheduling up to 14 days prior to your arrival date.' }
  ];

  for (const extra of extraPool) {
    if (items.length >= 14) break;
    pushQa(extra.q, extra.a);
  }

  const buckets = {
    general: {
      key: 'general',
      label: 'General Information',
      iconSvg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
      items: []
    },
    transport: {
      key: 'transport',
      label: 'Transport &amp; Stays',
      iconSvg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
      items: []
    },
    booking: {
      key: 'booking',
      label: 'Booking &amp; Flights',
      iconSvg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
      items: []
    },
    practical: {
      key: 'practical',
      label: 'Permits &amp; Safety',
      iconSvg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
      items: []
    }
  };

  for (const item of items) {
    const low = item.q.toLowerCase();
    if (/hotel|accommodation|resort|vehicle|car|van|meal|food|dining|eat|driver|vegetarian/.test(low)) {
      buckets.transport.items.push(item);
    } else if (/book|custom|group|solo|single|pay|cancel|refund|reschedul|date|pickup|airport|upgrade|extra night|reach|flight/.test(low)) {
      buckets.booking.items.push(item);
    } else if (/visa|permit|fee|ticket|insur|guide|language|tip|cash|rupee|oxygen|safe|dress/.test(low)) {
      buckets.practical.items.push(item);
    } else {
      buckets.general.items.push(item);
    }
  }

  const activeGroups = Object.values(buckets).filter(b => b.items.length > 0);
  if (activeGroups.length < 3) {
    const all = [...items];
    activeGroups.length = 0;
    const defs = Object.values(buckets);
    all.forEach((it, idx) => defs[idx % defs.length].items.push(it));
    for (const d of defs) if (d.items.length) activeGroups.push(d);
  }

  const firstGroup = activeGroups[0];
  const categoryBtnsHtml = activeGroups.map((g, i) => `                  <button type="button" class="faq-category-btn${i === 0 ? ' active' : ''}" data-category="${g.key}">
                    <span class="faq-cat-icon">
                      ${g.iconSvg}
                    </span>
                    ${g.label}
                  </button>`).join('\n');

  const panelsHtml = activeGroups.map((g, gi) => {
    const itemsHtml = g.items.map(it => normalizeFaqItemMarkup(`                  <div class="faq-item">
                    <div class="faq-item-question">
                      <h3 class="faq-question-title">${it.q}</h3>
                      <span class="faq-toggle-circle">∨</span>
                    </div>
                    <div class="faq-item-answer">
                      ${it.aHtml}
                    </div>
                  </div>`)).join('\n');

    return `                <div class="faq-category-content${gi === 0 ? ' active' : ''}" id="faq-cat-${g.key}">
${itemsHtml}
                </div>`;
  }).join('\n\n');

  const mainPanelHtml = buildFaqMainPanelHtml(firstGroup.label, panelsHtml);

  return `<h2 class="faq-section-accent-title">
              <span class="faq-accent-bar"></span>
              Frequently Asked Questions for ${title}
            </h2>

            <div class="faq-layout-container">
              <!-- Left Sidebar Category Navigation -->
              <div class="faq-sidebar-card">
                <div class="faq-category-nav">
${categoryBtnsHtml}
                </div>
              </div>

              <!-- Right FAQ Content Panel -->
              ${mainPanelHtml}
            </div>`;
}

/**
 * Generates EBC-style .you-might-like-section displaying 3 companion Nepal tours using local images.
 */
function buildTourYmlHtml(currentSlug) {
  const idx = COMPACT_POOL_TOURS.indexOf(currentSlug);
  const picks = [];
  for (let offset = 1; offset <= COMPACT_POOL_TOURS.length && picks.length < 3; offset++) {
    const cand = COMPACT_POOL_TOURS[(Math.max(0, idx) + offset) % COMPACT_POOL_TOURS.length];
    if (cand !== currentSlug) picks.push(cand);
  }

  const pickNames = {
    'kathmandu-cultural-heritage-tour': 'Kathmandu UNESCO Cultural Heritage Tour',
    'pokhara-valley-nature-tour': 'Pokhara Valley &amp; Sarangkot Sunrise Tour',
    'chitwan-national-park-safari': 'Chitwan National Park Wildlife Safari Tour',
    'kathmandu-pokhara-chitwan-tour': 'Nepal Golden Triangle 8-Day Discovery',
    'nagarkot-sunrise-bhaktapur-tour': 'Nagarkot Sunrise &amp; Bhaktapur Ancient Tour',
    'lumbini-birthplace-of-buddha-tour': 'Lumbini Birthplace of Buddha Sacred Tour',
    'nepal-luxury-helicopter-tour': 'Nepal Everest &amp; Annapurna Luxury Heli Tour'
  };

  const cardsHtml = picks.map(s => {
    const m = TOUR_META[s];
    const thumb = m.images[0];
    const numericPrice = m.defaultPrice.replace(/^\$/, '');
    const stars = '<svg width="15" height="15" viewBox="0 0 24 24" fill="#10b981" stroke="none" style="display:inline-block; vertical-align:middle;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'.repeat(5);
    return `
        <a href="../${s}/" class="yml-card">
          <div class="yml-card-image">
            <img src="${escapeHtmlAttr(thumb)}" alt="${escapeHtmlAttr(decodeHtmlEntities(stripTags(pickNames[s])))}" loading="lazy">
            <div class="yml-card-overlay"></div>
            <span class="yml-card-badge">${m.regionLabel.split('•')[0].trim()} · ${m.durationDays}d</span>
          </div>
          <div class="yml-card-body">
            <h3 class="yml-card-title">${pickNames[s]}</h3>
            <div class="yml-card-rating">
              <span class="yml-stars">${stars}</span>
              <span class="yml-rating-text">5.0 · Verified</span>
            </div>
            <div class="yml-card-footer">
              <div class="yml-card-price">
                <span class="yml-price-label">Starting from</span>
                <span class="yml-price-value">USD <strong>${numericPrice}</strong></span>
              </div>
              <span class="yml-view-trip-btn">View Trip →</span>
            </div>
          </div>
        </a>`;
  }).join('\n');

  return `
      <div class="container">
        <div class="yml-header">
          <span class="yml-pill-tag">MORE NEPAL TOURS</span>
          <div class="yml-title-row">
            <span class="yml-accent-bar"></span>
            <h2 class="yml-title">You might also like</h2>
          </div>
          <p class="yml-subtitle">Handpicked cultural, wildlife, and scenic tours across Nepal — seamless extensions to your itinerary.</p>
        </div>
        <div class="yml-cards-grid">
${cardsHtml}
        </div>
      </div>`;
}

/**
 * Generates full data object for the 7th tour: Lumbini Birthplace of Buddha Tour (4 Days).
 */
function buildLumbiniTourSeedData() {
  const slug = 'lumbini-birthplace-of-buddha-tour';
  const meta = TOUR_META[slug];
  const title = 'Lumbini Birthplace of Buddha Sacred Tour';
  const imgs = meta.images;

  const days = [
    {
      day: 'Day 1',
      title: 'Fly or Drive from Kathmandu to Lumbini &amp; Evening Sacred Walk',
      subtitle: 'Kathmandu (1,400 m) to Lumbini (150 m) · 35-min flight or private drive',
      transport: 'Private AC Tourist Vehicle (Flight Option Available)',
      hotel: 'Peaceful Heritage Resort near Lumbini Sacred Garden',
      meals: 'Welcome Lunch / Dinner Options',
      overnight: 'Lumbini',
      desc: 'Arrive in the fertile plains of Rupandehi, birthplace of Siddhartha Gautama. Settle into your serene garden resort and join your licensed scholar guide for a tranquil twilight stroll along the Sacred Canal past eternal butter lamps.'
    },
    {
      day: 'Day 2',
      title: 'Maya Devi Temple, Ashoka Pillar, Eternal Flame &amp; International Monastic Zone',
      subtitle: 'Full Day UNESCO Sacred Garden Exploration',
      transport: 'Electric Eco-Rickshaw &amp; Guided Heritage Walks',
      hotel: 'Peaceful Heritage Resort near Lumbini Sacred Garden',
      meals: 'Daily Breakfast (B)',
      overnight: 'Lumbini',
      desc: 'Enter the Maya Devi Temple before crowds gather to view the ancient Nativity Marker Stone and sacred Puskarini bathing pool. Inspect Emperor Ashoka\'s inscribed 249 BCE stone pillar, light incense by the Eternal Peace Flame, and tour architectural monasteries crafted by Buddhist traditions from Tibet, Thailand, Japan, China, Myanmar, and Germany.'
    },
    {
      day: 'Day 3',
      title: 'Tilaurakot (Ancient Kapilvastu Palace), Kudan &amp; Monastic Meditation Session',
      subtitle: 'Kapilvastu Archaeological Excursion · ~28 km drive',
      transport: 'Private AC Vehicle &amp; Guided Walking Tour',
      hotel: 'Peaceful Heritage Resort near Lumbini Sacred Garden',
      meals: 'Daily Breakfast (B)',
      overnight: 'Lumbini',
      desc: 'Travel west to Tilaurakot, historic citadel of King Suddhodana\'s Sakya clan where Prince Siddhartha spent his first 29 years. Visit Kudan Stupa where Buddha reunited with his family, before returning for an optional calm guided mindfulness session at the World Peace Pagoda.'
    },
    {
      day: 'Day 4',
      title: 'Sunrise Pond Reflection &amp; Return Transfer to Kathmandu',
      subtitle: 'Lumbini to Kathmandu · 35-min flight or private AC transfer',
      transport: 'Private AC Transfer to Bhairahawa Airport / Kathmandu',
      hotel: 'Transfer to Kathmandu Hotel or International Gate',
      meals: 'Daily Breakfast (B)',
      overnight: 'Kathmandu / Departure',
      desc: 'Wake to morning temple chants and birdlife across the Lumbini Crane Sanctuary wetland before a smooth private transfer to Gautam Buddha International Airport (Bhairahawa) or overland return to Kathmandu for your evening farewell.'
    }
  ];

  const itinCards = days.map((d, di) => {
    const photos = [0, 1, 2, 3].map(pi => imgs[(di + pi) % imgs.length]);
    return `
              <div class="itinerary-card${di === 0 ? ' active' : ''}">
                <div class="itinerary-header">
                  <div class="itinerary-header-left">
                    <h4 class="itinerary-day-title-new">
                      <span class="day-label">${d.day}:</span> ${d.title}
                    </h4>
                    <p class="itinerary-day-subtitle-new">${d.subtitle}</p>
                  </div>
                  <div class="itinerary-header-right">
                    <div class="itinerary-toggle-btn-new">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                    </div>
                  </div>
                </div>
                <div class="itinerary-content"${di === 0 ? ' style="max-height: 1200px;"' : ''}>
                  <div class="itinerary-content-inner">
                    <div class="itinerary-metrics-list">
                      <div class="itinerary-metric-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                        <span>Transport: ${d.transport}</span>
                      </div>
                      <div class="itinerary-metric-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                        <span>Stay: ${d.hotel}</span>
                      </div>
                    </div>
                    <div class="itinerary-meta-box">
                      <div class="itinerary-meta-box-item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/></svg>
                        <span>Meals: ${d.meals}</span>
                      </div>
                      <div class="itinerary-meta-box-item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
                        <span>Overnight: ${d.overnight}</span>
                      </div>
                    </div>
                    <div class="itinerary-description"><p>${d.desc}</p></div>
                    <div class="itinerary-photos-grid">
                      ${photos.map(p => `<div class="itinerary-photo-wrapper"><img loading="lazy" src="${p}" alt="${d.day} Lumbini Buddhist Tour view"></div>`).join('\n                      ')}
                    </div>
                  </div>
                </div>
              </div>`;
  }).join('\n');

  const rawOverview = `
            <p>Walk the serene tree-lined pathways of Lumbini, Nepal's UNESCO-protected sacred birthplace of Lord Buddha. Far from bustling highways, peaceful meditation zones, timeless archaeological brick ruins at Tilaurakot, and exquisitely painted international monasteries offer restorative depth.</p>
            <p>Our 4-day pilgrimage handles every hotel, airport transfer, private vehicle, and licensed Buddhist heritage specialist so travelers of every background can contemplate ancient history and monastic serenity at an unhurried rhythm.</p>
            <div>Tour Highlights
              <strong>Maya Devi Temple &amp; Nativity Marker</strong><span>Stand inside the sacred archaeological sanctum marking Queen Maya Devi's garden birthplace of Siddhartha Gautama.</span>
              <strong>Ashoka Pillar &amp; Eternal Peace Flame</strong><span>Examine Emperor Ashoka's historic 249 BCE inscribed sandstone pillar beside the golden Peace Flame.</span>
              <strong>International Monastic Enclave</strong><span>Cycle or ride quiet electric tuk-tuks among serene Japanese, Thai, Tibetan, Chinese, and Myanmar temples.</span>
              <strong>Ancient Kapilvastu at Tilaurakot</strong><span>Explore the excavated Sakya kingdom palace gates where Siddhartha lived as young royalty before enlightenment.</span>
            </div>`;

  const rawIncludes = `
            <div class="inc-exc-container">
              <div class="inc-exc-section-title-wrapper"><h2 class="inc-exc-section-title">What's Included in ${title}?</h2><div style="width:48px;height:4px;background:var(--color-copper-orange);border-radius:2px;margin-top:8px;"></div></div>
              <div class="inc-exc-grid">
                <div class="inc-exc-card"><div class="inc-exc-card-content"><div class="inc-exc-card-title"><strong>Airport &amp; Hotel Transfers:</strong> Private AC car/van transfers in Kathmandu and Bhairahawa/Lumbini.</div></div></div>
                <div class="inc-exc-card"><div class="inc-exc-card-content"><div class="inc-exc-card-title"><strong>3 Nights Heritage Accommodations:</strong> Comfortable 3-star resort rooms near the Sacred Garden with daily breakfast.</div></div></div>
                <div class="inc-exc-card"><div class="inc-exc-card-content"><div class="inc-exc-card-title"><strong>Licensed Heritage Guide:</strong> Dedicated Buddhist history specialist throughout Maya Devi, Monastic Zone, and Tilaurakot.</div></div></div>
                <div class="inc-exc-card"><div class="inc-exc-card-content"><div class="inc-exc-card-title"><strong>UNESCO Entrance Permits:</strong> Maya Devi Temple, Sacred Garden, and Kapilvastu archaeological site admission included.</div></div></div>
                <div class="inc-exc-card"><div class="inc-exc-card-content"><div class="inc-exc-card-title"><strong>Guided Meditation &amp; Yoga Intro:</strong> Quiet morning mindfulness session inside peaceful monastic gardens.</div></div></div>
              </div>
              <div class="inc-exc-section-title-wrapper" style="margin-top:10px;"><h2 class="inc-exc-section-title">What's Excluded from ${title}?</h2><div style="width:48px;height:4px;background:var(--color-copper-orange);border-radius:2px;margin-top:8px;"></div></div>
              <div class="inc-exc-grid">
                <div class="inc-exc-card exclude-card"><div class="inc-exc-card-content"><div class="inc-exc-card-title"><strong>International Flights &amp; Nepal Visa:</strong> Arrival flights to Kathmandu and airport visa fees ($30–$50 USD).</div></div></div>
                <div class="inc-exc-card exclude-card"><div class="inc-exc-card-content"><div class="inc-exc-card-title"><strong>Optional Domestic Flight Upgrade:</strong> Kathmandu–Bhairahawa return flights available at real airline tariff on request.</div></div></div>
                <div class="inc-exc-card exclude-card"><div class="inc-exc-card-content"><div class="inc-exc-card-title"><strong>Lunches, Dinners &amp; Gratuities:</strong> Personal dining, soft drinks, monastery offerings, and optional tips.</div></div></div>
              </div>
            </div>`;

  const tripFacts = extractTourTripFacts('', slug, title);

  return {
    slug,
    trekKey: meta.key,
    altitudeKey: meta.key,
    weatherKey: meta.key,
    seo: {
      title: `${title} (4 Days) — Namaste Hiking Trek`,
      description: '4-day UNESCO pilgrimage to Lumbini, birthplace of Lord Buddha: Maya Devi Temple, Ashoka Pillar, international monasteries, and Tilaurakot Kapilvastu.',
      canonical: `https://namastehikingtrek.com/tour/${slug}/`,
      ogType: 'article',
      ogUrl: `https://namastehikingtrek.com/tour/${slug}/`,
      ogTitle: `${title} (4 Days) — Namaste Hiking Trek`,
      ogDescription: 'Guided 4-day Lumbini spiritual tour covering Maya Devi Temple, Sacred Garden, Peace Pagoda meditation, and Kapilvastu.',
      ogImage: 'https://namastehikingtrek.com/images/treks/pikey-peak/pikey-peak-thupten-chholing-monastery-02.jpg',
      twitterTitle: `${title} (4 Days) — Namaste Hiking Trek`,
      twitterDescription: 'Discover the sacred birthplace of Siddhartha Gautama on a peaceful guided 4-day Lumbini heritage tour.',
      twitterImage: 'https://namastehikingtrek.com/images/treks/pikey-peak/pikey-peak-thupten-chholing-monastery-02.jpg',
      jsonLdScript: `<script type="application/ld+json">${JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'TouristTrip',
        name: title,
        description: meta.cardDesc,
        url: `https://namastehikingtrek.com/tour/${slug}/`,
        image: 'https://namastehikingtrek.com/images/treks/pikey-peak/pikey-peak-thupten-chholing-monastery-02.jpg',
        provider: { '@type': 'TravelAgency', name: 'Namaste Hiking Trek' }
      }, null, 2)}</script>`
    },
    hero: {
      regionPill: meta.regionLabel,
      title,
      introLeadHtml: 'Walk the sacred pathways of Lumbini, Nepal\'s UNESCO-listed birthplace of Lord Buddha, from Maya Devi Temple and the inscribed Ashoka Pillar to over two dozen peaceful international monasteries.',
      introMoreHtml: 'Over four tranquil days with private air-conditioned transfers and a specialist Buddhist heritage guide, meditate inside the Sacred Garden at dawn, visit ancient Sakya kingdom ruins in Tilaurakot Kapilvastu, and unwind at serene eco-retreats without rush.',
      introMoreBlock: true,
      badgeTitle: "Travelers' Choice",
      badgeSubtitle: 'Best of the Best 2026',
      gallery: imgs.slice(0, 5).map((src, i) => ({
        src,
        alt: `${title} Highlight ${i + 1}`
      }))
    },
    tripFacts,
    sections: {
      overviewHtml: buildTourOverviewHtml(rawOverview, slug, title, tripFacts),
      itineraryHtml: normalizeItineraryHtml(`<h2>${title} Itinerary</h2><div class="itinerary-timeline">${itinCards}</div>`, title),
      customTripCtaHtml: `<div class="custom-trip-cta-card">
            <div class="custom-trip-cta-left">
              <h3 class="custom-trip-cta-title">Not satisfied with this Itinerary?</h3>
              <p class="custom-trip-cta-subtitle">Are you interested on planning custom trip? It only takes 2 minutes.</p>
            </div>
            <div class="custom-trip-cta-right">
              <div class="cta-dotted-arc"></div>
              <a href="#" class="btn-plan-trip-cyan open-inquiry-modal-btn" data-inquiry-type="Tailor-Made Custom Tour">Plan Your Trip</a>
            </div>
          </div>`,
      includesHtml: normalizeTourIncludesHtml(rawIncludes, title),
      datesHtml: buildStandardDatesHtml(title, meta.defaultPrice, meta.durationDays),
      packingHtml: buildTourPackingHtml(slug, title),
      detailsHtml: buildTourDetailsHtml(slug, title),
      altitudeTitle: 'Elevation Profile',
      altitudeRouteInfoHtml: `<h3 style="font-size: 1.3rem; margin-bottom: 12px; color: var(--color-primary-navy);">Tour Route Information</h3>\n            <p style="color: var(--color-neutral-700); font-size: 0.95rem; line-height: 1.6;">\n              ${meta.routeInfo}\n            </p>`,
      weatherTitle: 'Weather &amp; Temperatures',
      mapTitle: `${title} Map`,
      mapImageSrc: meta.mapSrc,
      mapImageAlt: meta.mapAlt,
      reviewsHtml: buildTourReviewsHtml(title),
      faqsHtml: normalizeTourFaqsHtml('', slug, title)
    },
    sidebar: {
      ribbonText: 'BEST SELLER',
      ribbonBg: '#B45309',
      price: meta.defaultPrice,
      durationLabel: '4 days trip',
      featureLeadText: 'Tour Leading by well trained Team',
      tiers: [
        { label: '2 - 4 Persons', priceText: '$265 / person', isBest: false },
        { label: '5 - 8 Persons', priceText: '$250 / person', isBest: false },
        { label: '9+ Persons', priceText: '$235 / person (Best Deal)', isBest: true }
      ],
      ctaTitle: title
    },
    ymlHtml: buildTourYmlHtml(slug)
  };
}

/**
 * Extracts and normalizes a tour page from tour/<slug>/index.html into data/tours/<slug>.json.
 */
function extractTourData(slug, html) {
  const meta = TOUR_META[slug];
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const mainHtml = mainMatch ? mainMatch[1] : html;

  const seo = extractSeo(html, slug);
  seo.canonical = seo.canonical.replace(/\/treks\//, '/tour/') || `https://namastehikingtrek.com/tour/${slug}/`;
  seo.ogUrl = seo.ogUrl.replace(/\/treks\//, '/tour/') || seo.canonical;
  seo.ogImage = replaceUnsplashSeoUrls(seo.ogImage, slug);
  seo.twitterImage = replaceUnsplashSeoUrls(seo.twitterImage, slug);
  seo.jsonLdScript = replaceUnsplashSeoUrls(seo.jsonLdScript, slug);

  const hero = extractHero(mainHtml, seo);
  hero.gallery = hero.gallery.map((g, i) => ({
    src: replaceUnsplashInTourString(g.src, slug, i),
    alt: g.alt
  }));

  // Ensure every tour hero has clean Expand ("Learn more ->") behavior
  if (!hero.introMoreHtml && hero.introLeadHtml) {
    const plain = stripTags(hero.introLeadHtml);
    const sentences = plain.match(/[^.!?]+[.!?]+/g) || [plain];
    if (sentences.length > 1) {
      hero.introLeadHtml = sentences[0].trim();
      hero.introMoreHtml = sentences.slice(1).join(' ').trim();
    } else {
      hero.introMoreHtml = `Explore ${meta.regionLabel} with licensed local guides, vetted boutique hotels, private air-conditioned transfers, and seamless permit handling tailored cleanly around your travel schedule.`;
    }
    hero.introMoreBlock = true;
  }

  const tripFacts = extractTourTripFacts(mainHtml, slug, hero.title);
  const sidebar = extractSidebar(mainHtml, hero.title, meta.durationDays);
  sidebar.ribbonBg = '#B45309';
  sidebar.featureLeadText = 'Tour Leading by well trained Team';
  if (!sidebar.price || /1,299/.test(sidebar.price)) sidebar.price = meta.defaultPrice;

  const secOverviewEl = findElementById(mainHtml, 'section-overview');
  const secItinEl = findElementById(mainHtml, 'section-itinerary');
  const secIncEl = findElementById(mainHtml, 'section-includes');
  const secFaqEl = findElementById(mainHtml, 'section-faqs');

  const rawOverview = secOverviewEl ? secOverviewEl.innerHtml : '';
  let rawItin = secItinEl ? secItinEl.innerHtml : '';
  rawItin = replaceUnsplashInTourString(rawItin, slug, 0);

  const rawInc = secIncEl ? secIncEl.innerHtml : '';
  const rawFaqs = secFaqEl ? secFaqEl.innerHtml : '';

  return {
    slug,
    trekKey: meta.key,
    altitudeKey: meta.key,
    weatherKey: meta.key,
    seo,
    hero,
    tripFacts,
    sections: {
      overviewHtml: buildTourOverviewHtml(rawOverview, slug, hero.title, tripFacts),
      itineraryHtml: normalizeItineraryHtml(rawItin, hero.title),
      customTripCtaHtml: `<div class="custom-trip-cta-card">
            <div class="custom-trip-cta-left">
              <h3 class="custom-trip-cta-title">Not satisfied with this Itinerary?</h3>
              <p class="custom-trip-cta-subtitle">Are you interested on planning custom trip? It only takes 2 minutes.</p>
            </div>
            <div class="custom-trip-cta-right">
              <div class="cta-dotted-arc"></div>
              <a href="#" class="btn-plan-trip-cyan open-inquiry-modal-btn" data-inquiry-type="Tailor-Made Custom Tour">Plan Your Trip</a>
            </div>
          </div>`,
      includesHtml: normalizeTourIncludesHtml(rawInc, hero.title),
      datesHtml: buildStandardDatesHtml(hero.title, sidebar.price, meta.durationDays),
      packingHtml: buildTourPackingHtml(slug, hero.title),
      detailsHtml: buildTourDetailsHtml(slug, hero.title),
      altitudeTitle: 'Elevation Profile',
      altitudeRouteInfoHtml: `<h3 style="font-size: 1.3rem; margin-bottom: 12px; color: var(--color-primary-navy);">Tour Route Information</h3>\n            <p style="color: var(--color-neutral-700); font-size: 0.95rem; line-height: 1.6;">\n              ${meta.routeInfo}\n            </p>`,
      weatherTitle: 'Weather &amp; Temperatures',
      mapTitle: `${hero.title} Map`,
      mapImageSrc: meta.mapSrc,
      mapImageAlt: meta.mapAlt,
      reviewsHtml: buildTourReviewsHtml(hero.title),
      faqsHtml: normalizeTourFaqsHtml(rawFaqs, slug, hero.title)
    },
    sidebar,
    ymlHtml: buildTourYmlHtml(slug)
  };
}

function getAllTourSlugs() {
  return Object.keys(TOUR_META).sort();
}

function runTourExtract() {
  fs.mkdirSync(DATA_TOURS_DIR, { recursive: true });
  const slugs = getAllTourSlugs();
  const summary = [];

  for (const slug of slugs) {
    const htmlPath = path.join(TOURS_DIR, slug, 'index.html');
    const data = fs.existsSync(htmlPath)
      ? extractTourData(slug, fs.readFileSync(htmlPath, 'utf8'))
      : buildLumbiniTourSeedData();
    const outPath = path.join(DATA_TOURS_DIR, `${slug}.json`);
    writeFileSafe(outPath, JSON.stringify(data, null, 2) + '\n');
    summary.push({
      slug,
      price: data.sidebar.price,
      days: TOUR_META[slug].durationDays,
      facts: data.tripFacts.length,
      seeded: !fs.existsSync(htmlPath)
    });
  }

  console.log(`Extracted/normalized ${slugs.length} tour records to data/tours/*.json:`);
  for (const s of summary) {
    console.log(`  - ${s.slug} (${s.price}, ${s.days}d, facts=${s.facts}${s.seeded ? ', NEW SEED' : ''})`);
  }
}

/**
 * Validates every rendered tour page matches EBC structural architecture & asset hygiene.
 */
function validateTourStructure(slug, html) {
  const issues = [];
  if (/images\.unsplash\.com/i.test(html)) {
    issues.push(`tour/${slug}/index.html: contains disallowed external Unsplash image URL`);
  }
  if (/&amp;amp;/i.test(html)) {
    issues.push(`tour/${slug}/index.html: contains double-escaped &amp;amp; entity`);
  }
  for (const imgM of html.matchAll(/<img\b[^>]*\bsrc=["'](\.\.\/\.\.\/images\/[^"']+)["']/gi)) {
    const rel = imgM[1].replace(/^\.\.\/\.\.\//, '').split('?')[0];
    if (!fs.existsSync(path.join(ROOT_DIR, rel))) {
      issues.push(`tour/${slug}/index.html: missing image file on disk (${rel})`);
      break;
    }
  }
  const factEls = findAllElementsByClass(html, 'trip-fact-item');
  if (factEls.length !== 14) {
    issues.push(`tour/${slug}/index.html: expected 14 .trip-fact-item slots, found ${factEls.length}`);
  }
  const whyCards = (html.match(/class=["'](?:[^"']*\s)?why-book-card(?:\s[^"']*)?["']/gi) || []).length;
  if (!html.includes('why-book-container') || whyCards !== 10) {
    issues.push(`tour/${slug}/index.html: expected 1 .why-book-container with 10 .why-book-card items, found ${whyCards}`);
  }
  if (!html.includes('ebc-highlights-section') || !html.includes('ebc-glance-box')) {
    issues.push(`tour/${slug}/index.html: missing .ebc-highlights-section or .ebc-glance-box`);
  }
  if (!html.includes('custom-trip-cta-card') || !html.includes('data-intro-toggle') || !html.includes('id="toggle-all-itinerary"')) {
    issues.push(`tour/${slug}/index.html: missing custom-trip CTA, data-intro-toggle, or #toggle-all-itinerary`);
  }
  if (!html.includes('id="guideSearchInput"') || !html.includes('id="guidesToggleAllBtn"') || !html.includes('details-progress-ring-bar')) {
    issues.push(`tour/${slug}/index.html: missing Details search, toggle, or progress ring`);
  }
  if (!html.includes('id="altitude-chart-wrapper"') || !html.includes('id="weather-chart-wrapper"')) {
    issues.push(`tour/${slug}/index.html: missing altitude or weather chart wrapper`);
  }
  if (!html.includes('review-tabs-container') || !html.includes('video-review-modal')) {
    issues.push(`tour/${slug}/index.html: missing 3-tab Reviews UI or video modal`);
  }
  if (
    !html.includes('faq-section-accent-title') ||
    !html.includes('faq-accent-bar') ||
    !html.includes('faq-layout-container') ||
    !html.includes('faq-sidebar-card') ||
    !html.includes('faq-category-nav') ||
    !html.includes('faq-main-panel') ||
    !html.includes('faq-category-content') ||
    !html.includes('faq-question-title') ||
    !html.includes('faq-toggle-circle') ||
    html.includes('faq-layout-wrapper') ||
    html.includes('faq-category-list')
  ) {
    issues.push(`tour/${slug}/index.html: FAQ section does not match EBC .faq-layout-container structure`);
  }
  if (!html.includes('you-might-like-section') || !html.includes('mobile-book-cta')) {
    issues.push(`tour/${slug}/index.html: missing YML recommendations or mobile CTA`);
  }

  for (const secMatch of html.matchAll(/<section\b[^>]*\bid=["'](section-[^"']+)["'][^>]*>([\s\S]*?)<\/section>/gi)) {
    const secId = secMatch[1];
    const rawSec = secMatch[2];
    if (/<style\b/i.test(rawSec)) {
      issues.push(`tour/${slug}/index.html #${secId}: inline <style> block still present`);
    }
    const cleaned = rawSec
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, '');
    let divDepth = 0;
    let minDepth = 0;
    for (const m of cleaned.matchAll(/<(\/?)(div|section)\b[^>]*>/gi)) {
      if (m[2].toLowerCase() === 'section') {
        issues.push(`tour/${slug}/index.html #${secId}: nested <section> tag detected`);
      } else {
        divDepth += m[1] === '/' ? -1 : 1;
        if (divDepth < minDepth) minDepth = divDepth;
      }
    }
    if (divDepth !== 0 || minDepth < 0) {
      issues.push(`tour/${slug}/index.html #${secId}: unbalanced <div> tags (divEnd=${divDepth}, divMin=${minDepth})`);
    }
  }
  return issues;
}

function runTourApplyOrCheck({ isCheck = false } = {}) {
  const templateHtml = fs.readFileSync(TOUR_TEMPLATE_PATH, 'utf8');
  const headerHtml = fs.readFileSync(HEADER_PATH, 'utf8').replace(/\{\{ROOT\}\}/g, '../../');
  const footerHtml = fs.readFileSync(FOOTER_PATH, 'utf8').replace(/\{\{ROOT\}\}/g, '../../');

  const jsonFiles = fs.existsSync(DATA_TOURS_DIR)
    ? fs.readdirSync(DATA_TOURS_DIR).filter(f => f.endsWith('.json')).sort()
    : [];

  let updatedCount = 0;
  const outOfSync = [];
  const structureIssues = [];

  for (const file of jsonFiles) {
    const tour = JSON.parse(fs.readFileSync(path.join(DATA_TOURS_DIR, file), 'utf8'));
    const targetDir = path.join(TOURS_DIR, tour.slug);
    const targetPath = path.join(targetDir, 'index.html');
    const existingRaw = fs.existsSync(targetPath) ? fs.readFileSync(targetPath, 'utf8') : '';
    const usesCRLF = existingRaw.includes('\r\n');

    let rendered = renderTrekPage(tour, templateHtml, headerHtml, footerHtml).replace(/\r+\n/g, '\n');
    rendered = usesCRLF ? rendered.replace(/\n/g, '\r\n') : rendered;

    if (rendered !== existingRaw) {
      if (isCheck) {
        outOfSync.push(`tour/${tour.slug}/index.html`);
      } else {
        fs.mkdirSync(targetDir, { recursive: true });
        writeFileSafe(targetPath, rendered);
        updatedCount++;
      }
    }

    if (isCheck) {
      structureIssues.push(...validateTourStructure(tour.slug, existingRaw || rendered));
    }
  }

  if (isCheck) {
    if (outOfSync.length > 0 || structureIssues.length > 0) {
      if (outOfSync.length > 0) {
        console.error(`${outOfSync.length} tour page(s) out of sync with partials/tour-template.html:`);
        for (const f of outOfSync) console.error(`  - ${f}`);
      }
      if (structureIssues.length > 0) {
        console.error(`${structureIssues.length} tour structural DOM issue(s):`);
        for (const issue of structureIssues) console.error(`  - ${issue}`);
      }
      process.exit(1);
    }
    console.log(`OK: All ${jsonFiles.length} tour pages match partials/tour-template.html with balanced DOM sections.`);
    return;
  }

  console.log(`Migrated ${updatedCount} of ${jsonFiles.length} tour page(s) using partials/tour-template.html.`);
}

const args = new Set(process.argv.slice(2));
const doExtract = args.has('--extract');
const doApply = args.has('--apply');
const doCheck = args.has('--check');

if (doCheck) {
  runTourApplyOrCheck({ isCheck: true });
} else if (doExtract && !doApply) {
  runTourExtract();
} else if (doApply && !doExtract) {
  runTourApplyOrCheck({ isCheck: false });
} else {
  runTourExtract();
  runTourApplyOrCheck({ isCheck: false });
}
