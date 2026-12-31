/**
 * Interactive Trek Finder & Search Filter (Unified Full-Bleed Card Design)
 */
import { renderTripCard, initTripCardDrawers } from './trip-card.js?v=4';

export const sampleTreks = [
  {
    id: "dhaulagiri-circuit-trek",
    slug: "dhaulagiri-circuit-trek",
    title: "Dhaulagiri Circuit Trek",
    region: "dhaulagiri",
    subregion: "Myagdi & Kali Gandaki Valley",
    durationDays: 20,
    difficulty: "challenging",
    maxAltitudeM: 5360,
    basePriceUSD: 1950,
    summary: "Wilderness high-altitude expedition circuit crossing French Pass (5,360m) and Dhampus Pass (5,250m) with supported camping at Dhaulagiri Base Camp and Hidden Valley.",
    bestSeason: ["spring", "autumn"],
    image: "images/treks/dhaulagiri-circuit/dhaulagiri-circuit-mountain-massif-snowfield-01.jpg",
    tags: ["EXPEDITION CAMPING", "HIGH PASSES", "REMOTE WILDERNESS", "CHALLENGING"],
    reviews: 42
  },
  {
    id: "pikey-peak-trek",
    slug: "pikey-peak-trek",
    title: "Pikey Peak Trek",
    region: "everest",
    subregion: "Lower Everest / Solukhumbu",
    durationDays: 9,
    difficulty: "moderate",
    maxAltitudeM: 4065,
    basePriceUSD: 700,
    summary: "Overland Himalayan trek via Dhap to Pikey Peak (4,065m) for sunrise views of Everest, Kanchenjunga & Makalu, visiting ancient Sherpa villages & monasteries.",
    bestSeason: ["spring", "autumn"],
    image: "images/treks/pikey-peak/pikey-peak-himalayan-sunrise-01.jpg",
    tags: ["PANORAMA", "SHERPA CULTURE", "OVERLAND", "EASY-MODERATE"],
    reviews: 68
  },
  {
    id: "ebc-trek",
    slug: "everest-base-camp-trek",
    title: "Everest Base Camp Trek",
    region: "everest",
    subregion: "Solukhumbu, Everest Region",
    durationDays: 16,
    difficulty: "challenging",
    maxAltitudeM: 5545,
    basePriceUSD: 1345,
    summary: "Full teahouse trek to Everest Base Camp (5,364m) and Kala Patthar (5,545m) via Namche Bazaar & Tengboche monastery.",
    bestSeason: ["spring", "autumn"],
    image: "images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg",
    tags: ["CLASSIC", "HIGH ALTITUDE", "TEAHOUSE"],
    reviews: 142
  },
  {
    id: "abc-trek",
    slug: "annapurna-base-camp-trek",
    title: "Annapurna Base Camp Trek",
    region: "annapurna",
    subregion: "Gandaki, Annapurna Region",
    durationDays: 12,
    difficulty: "moderate",
    maxAltitudeM: 4130,
    basePriceUSD: 765,
    summary: "Spectacular journey through rhododendron forests into the heart of Annapurna Sanctuary and natural Jhinu hot springs.",
    bestSeason: ["spring", "autumn", "winter"],
    image: "images/treks/annapurna-base-camp/annapurna-base-camp-annapurna-range-sunrise-03.jpg",
    tags: ["HOT SPRINGS", "SANCTUARY", "POPULAR"],
    reviews: 98
  },
  {
    id: "manaslu-circuit",
    slug: "manaslu-circuit-trek",
    title: "Manaslu Circuit Trek",
    region: "manaslu",
    subregion: "Gorkha, Manaslu Region",
    durationDays: 15,
    difficulty: "challenging",
    maxAltitudeM: 5106,
    basePriceUSD: 1130,
    summary: "Pristine restricted circuit around Mount Manaslu (8,163m) crossing snow-covered Larke La Pass.",
    bestSeason: ["spring", "autumn"],
    image: "images/treks/manaslu-circuit/manaslu-circuit-suspension-bridge-mountain-view-03.jpg",
    tags: ["RESTRICTED AREA", "CULTURE", "REMOTE"],
    reviews: 64
  },
  {
    id: "mardi-himal",
    slug: "mardi-himal-trek",
    title: "Mardi Himal Ridge Trek",
    region: "annapurna",
    subregion: "Kaski, Annapurna Region",
    durationDays: 8,
    difficulty: "moderate",
    maxAltitudeM: 4500,
    basePriceUSD: 585,
    summary: "Hidden gem ridge trail offering face-to-face vistas of Mount Fishtail (Machhapuchhre) and Annapurna South.",
    bestSeason: ["spring", "autumn", "winter"],
    image: "images/treks/mardi-himal/mardi-himal-machhapuchhre-snowy-panorama-15.jpg",
    tags: ["SHORT TREK", "RIDGE VIEW", "BEGINNER"],
    reviews: 48
  },
  {
    id: "gokyo-lakes",
    slug: "ebc-via-gokyo-lake-and-cho-la-pass-trek",
    title: "Gokyo Lakes & Cho La Pass Trek",
    region: "everest",
    subregion: "Solukhumbu, Everest Region",
    durationDays: 19,
    difficulty: "challenging",
    maxAltitudeM: 5360,
    basePriceUSD: 1535,
    summary: "Breathtaking turquoise high-altitude lakes, Ngozumpa glacier, and technical Cho La pass crossing.",
    bestSeason: ["spring", "autumn"],
    image: "images/treks/gokyo-lakes/gokyo-trek-turquoise-lake-panorama-13.jpg",
    tags: ["TURQUOISE LAKES", "HIGH PASS", "GLACIER"],
    reviews: 76
  },
  {
    id: "langtang-gosaikunda",
    slug: "langtang-gosaikunda-trek",
    title: "Langtang Gosaikunda Trek",
    region: "langtang",
    subregion: "Rasuwa, Langtang Region",
    durationDays: 15,
    difficulty: "moderate-strenuous",
    maxAltitudeM: 4610,
    basePriceUSD: 705,
    summary: "Combines the glacial valley of Langtang, sacred alpine lakes at Gosaikunda (4,380m), and scenic Laurebina Pass (4,610m).",
    bestSeason: ["spring", "autumn"],
    image: "images/treks/gosaikunda-lake/gosaikunda-lake-trek-mountain-panorama-prayer-flags-09.jpg",
    tags: ["HOLY LAKES", "HIGH PASS", "TAMANG CULTURE"],
    reviews: 142
  },
  {
    id: "langtang-valley",
    slug: "langtang-valley-trek",
    title: "Langtang Valley Trek",
    region: "langtang",
    subregion: "Rasuwa, Langtang Region",
    durationDays: 11,
    difficulty: "moderate",
    maxAltitudeM: 3870,
    basePriceUSD: 590,
    summary: "Valley of glaciers close to Kathmandu featuring rich Tamang heritage, yak cheese factories, and Kyanjin Gompa.",
    bestSeason: ["spring", "autumn"],
    image: "images/treks/langtang-valley/langtang-trek-trekkers-mountain-view-01.jpg",
    tags: ["TAMANG CULTURE", "VALLEY", "SCENIC"],
    reviews: 84
  }
];

export function initTrekFinder(containerId, treksOverride = null) {
  const container = document.getElementById(containerId);
  if (!container) return;

  initTripCardDrawers();

  let cmsTreks = null;
  const cmsDataEl = document.getElementById('popular-treks-cms-data');
  if (!treksOverride && cmsDataEl && cmsDataEl.textContent) {
    try {
      const parsed = JSON.parse(cmsDataEl.textContent);
      if (Array.isArray(parsed) && parsed.length > 0) {
        cmsTreks = parsed;
      }
    } catch {
      cmsTreks = null;
    }
  }

  const treks = Array.isArray(treksOverride) && treksOverride.length > 0
    ? treksOverride
    : (cmsTreks || sampleTreks);

  const isTreksPage = window.location.pathname.includes('treks') || window.location.pathname.includes('nepal-trekking-packages');
  const linkPrefix = /^\/(?:treks|tour|team)\//.test(window.location.pathname) ? '../' : '';

  // Dynamic Image Path Normalizer to resolve relative paths across root and subfolder depths
  const getTrekImageSrc = (img) => {
    if (!img) return `${linkPrefix}images/hero-himalayas.jpg`;
    if (img.startsWith('http://') || img.startsWith('https://') || img.startsWith('/')) return img;
    const cleanPath = img.replace(/^(\.\.\/)+/, '');
    return `${linkPrefix}${cleanPath}`;
  };

  const renderCards = (filtered) => {
    if (filtered.length === 0) {
      container.innerHTML = `<div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 24px; padding: 40px; text-align: center; grid-column: 1 / -1;"><p style="color:#64748B;">No treks matched your selected destination. Please try selecting another category!</p></div>`;
      return;
    }

    container.innerHTML = filtered.map((t) => renderTripCard({
      id: t.id,
      region: t.region,
      title: t.title,
      url: t.url || `${linkPrefix}treks/${t.slug}`,
      image: getTrekImageSrc(t.image),
      alt: t.alt || t.title,
      duration: `${t.durationDays} ${Number(t.durationDays) === 1 ? 'Day' : 'Days'}`,
      subregion: t.subregion || `${String(t.region || '').toUpperCase()} REGION`,
      rating: t.rating,
      reviews: t.reviews,
      price: t.basePriceUSD,
      tags: t.tags,
      altitude: `${Number(t.maxAltitudeM).toLocaleString('en-US')} m`,
      difficulty: t.difficulty,
      summary: t.summary,
      badge: t.badge,
      ctaLabel: t.ctaLabel
    }, { itineraryLabel: t.itineraryLabel || 'View Itinerary →' })).join('');
  };

  // Preserve server-rendered CMS cards on initial load; only render on load if container is empty
  if (!container.querySelector('.trip-card')) {
    renderCards(treks);
  }

  // Bind Destination Pill Bar Buttons
  const pillBtns = document.querySelectorAll('.dest-pill-btn');
  pillBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const region = btn.getAttribute('data-region');
      
      // Update Active State
      pillBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Filter Treks
      if (!region || region === 'all') {
        renderCards(treks);
      } else {
        renderCards(treks.filter(t => t.region === region));
      }
    });
  });

  // Bind Dropdown Filters & Search Treks Button
  const filterRegion = document.getElementById('filter-region');
  const filterDuration = document.getElementById('filter-duration');
  const filterDifficulty = document.getElementById('filter-difficulty');
  const filterSeason = document.getElementById('filter-season');
  const searchBtn = document.getElementById('reset-filters-btn');

  const applyFilters = () => {
    let result = [...treks];

    if (filterRegion && filterRegion.value !== 'all') {
      result = result.filter(t => t.region === filterRegion.value);
    }
    if (filterDuration && filterDuration.value !== 'all') {
      const dur = filterDuration.value;
      if (dur === 'short') result = result.filter(t => t.durationDays <= 7);
      else if (dur === 'medium') result = result.filter(t => t.durationDays >= 8 && t.durationDays <= 12);
      else if (dur === 'long') result = result.filter(t => t.durationDays >= 13);
    }
    if (filterDifficulty && filterDifficulty.value !== 'all') {
      result = result.filter(t => t.difficulty === filterDifficulty.value);
    }
    if (filterSeason && filterSeason.value !== 'all') {
      result = result.filter(t => t.bestSeason.includes(filterSeason.value));
    }

    renderCards(result);
  };

  if (searchBtn) searchBtn.addEventListener('click', applyFilters);
  if (filterRegion) filterRegion.addEventListener('change', applyFilters);
  if (filterDuration) filterDuration.addEventListener('change', applyFilters);
  if (filterDifficulty) filterDifficulty.addEventListener('change', applyFilters);
  if (filterSeason) filterSeason.addEventListener('change', applyFilters);
}

document.addEventListener('DOMContentLoaded', () => {
  initTrekFinder('treks-grid-container');
});
