/**
 * Namaste Hiking Trek — Fixed Departures Live Schedule & Facet Engine
 *
 * Features:
 * - 100% live CMS-backed departures from GET /api/v1/departures (zero random/synthetic dates)
 * - Automatically reflects departures added, edited, or removed from Admin (both Treks & Tours)
 * - Auto-refreshes when returning to the tab so Admin changes appear immediately
 * - Multi-facet sticky sidebar filtering with live cross-facet counts
 * - Bi-directional Popular Quick Pills, Year/Month temporal bar & URL query sync
 * - Card View & Compact Table View, Selected-Package Spotlight, Hold 24h / Book Now & WhatsApp
 * - Responsive mobile slide-over filter drawer
 */

import { FIXED_DEPARTURE_TREKS, FIXED_DEPARTURE_REGIONS } from './fixed-departures-data.js';

const MONTH_CODES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const PEAK_MONTHS = new Set([2, 3, 4, 8, 9, 10]); // Mar-May, Sep-Nov
const WINTER_MONTHS = new Set([0, 1, 11]); // Jan, Feb, Dec
const WHATSAPP_NUMBER = '9779849009919';
const INITIAL_VISIBLE = 18;
const LOAD_MORE_STEP = 18;
const DEFAULT_VISIBLE_PACKAGES = 12;
const REFRESH_THROTTLE_MS = 5000;

const STATUS_OPTIONS = [
  { key: 'guaranteed', label: 'Guaranteed to Run', sub: 'Confirmed departure' },
  { key: 'filling-fast', label: 'Filling Fast', sub: 'Limited spaces left' },
  { key: 'open', label: 'Available', sub: 'Open for group joining' },
  { key: 'discounted', label: 'Group Savings', sub: 'Save vs small-group rate' },
];

const DURATION_OPTIONS = [
  { key: 'short', label: 'Short (1–7 Days)' },
  { key: 'classic', label: 'Classic (8–14 Days)' },
  { key: 'extended', label: 'Extended (15–20 Days)' },
  { key: 'expedition', label: 'Expedition (21+ Days)' },
];

const DIFFICULTY_OPTIONS = [
  { key: 'easy', label: 'Easy' },
  { key: 'moderate', label: 'Moderate' },
  { key: 'challenging', label: 'Challenging' },
  { key: 'strenuous', label: 'Strenuous / Alpine' },
];

const PRICE_OPTIONS = [
  { key: 'under-700', label: 'Under US$700' },
  { key: '700-1200', label: 'US$700 – US$1,200' },
  { key: '1200-1800', label: 'US$1,200 – US$1,800' },
  { key: '1800-plus', label: 'US$1,800+' },
];

const POPULAR_PILLS = [
  { id: 'all', label: 'All Departures', type: 'reset' },
  { id: 'everest-base-camp-trek', label: 'Everest Base Camp', type: 'trek', value: 'everest-base-camp-trek' },
  { id: 'annapurna-base-camp-trek', label: 'Annapurna Base Camp', type: 'trek', value: 'annapurna-base-camp-trek' },
  { id: 'manaslu-circuit-trek', label: 'Manaslu Circuit', type: 'trek', value: 'manaslu-circuit-trek' },
  { id: 'annapurna-circuit-trek', label: 'Annapurna Circuit', type: 'trek', value: 'annapurna-circuit-trek' },
  { id: 'langtang-valley-trek', label: 'Langtang Valley', type: 'trek', value: 'langtang-valley-trek' },
  { id: 'short-treks', label: 'Short Treks (≤7d)', type: 'duration', value: 'short' },
  { id: 'guaranteed-only', label: 'Guaranteed Only', type: 'status', value: 'guaranteed' },
];

const TOURS_REGION_OPTION = {
  key: 'tours',
  label: 'Nepal Tours',
  shortLabel: 'Tours',
};

/* --------------------------------------------------------------------------
   SVG Icons
   -------------------------------------------------------------------------- */
const ICONS = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  shieldCheck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>',
  circleCheck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  mountain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>',
  activity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
  whatsapp: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86.173.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.145.39-.086s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.099.824z"/></svg>',
  searchEmpty: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
};

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */
function esc(val) {
  return String(val == null ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getTodayMidnight() {
  const testVal = typeof window.__NAMASTE_TEST_TODAY__ === 'string'
    ? window.__NAMASTE_TEST_TODAY__.trim()
    : '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(testVal)) {
    const [y, m, d] = testVal.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function toIsoDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function parseIsoDateLocal(iso) {
  const match = String(iso || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const dt = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function getOrdinal(n) {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  const last = n % 10;
  if (last === 1) return `${n}st`;
  if (last === 2) return `${n}nd`;
  if (last === 3) return `${n}rd`;
  return `${n}th`;
}

function formatUsd(amount) {
  return `US$${Math.round(Number(amount) || 0).toLocaleString('en-US')}`;
}

function getDurationBucket(days) {
  if (days <= 7) return 'short';
  if (days <= 14) return 'classic';
  if (days <= 20) return 'extended';
  return 'expedition';
}

function getPriceBucket(priceUsd) {
  if (priceUsd < 700) return 'under-700';
  if (priceUsd <= 1200) return '700-1200';
  if (priceUsd <= 1800) return '1200-1800';
  return '1800-plus';
}

function getSeasonMeta(monthIndex) {
  if (monthIndex >= 2 && monthIndex <= 4) {
    return { label: 'Spring Peak Season', tone: 'peak', isPeak: true };
  }
  if (monthIndex >= 8 && monthIndex <= 10) {
    return { label: 'Autumn Peak Season', tone: 'peak', isPeak: true };
  }
  if (WINTER_MONTHS.has(monthIndex)) {
    return { label: 'Winter Season · Clear Skies', tone: 'winter', isPeak: false };
  }
  return { label: 'Monsoon / Rain-Shadow Window', tone: 'monsoon', isPeak: false };
}

function buildWhatsAppUrl(trekTitle, rangeLabel, priceUsd) {
  const pricePart = priceUsd > 0 ? ` at ${formatUsd(priceUsd)} per person` : '';
  const text = `Hi Namaste Hiking Trek! I'm interested in the fixed departure for ${trekTitle} (${rangeLabel})${pricePart}. Are seats still available?`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

function resolveApiBase() {
  if (typeof window.NHT_API_BASE_URL === 'string' && window.NHT_API_BASE_URL.trim()) {
    return window.NHT_API_BASE_URL.trim().replace(/\/+$/, '');
  }
  const meta = document.querySelector('meta[name="nht-api-base"]');
  if (meta && meta.content && meta.content.trim()) {
    return meta.content.trim().replace(/\/+$/, '');
  }
  const host = window.location && window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') {
    return '';
  }
  return 'https://api.namastehikingtrek.com';
}

async function fetchLiveDeparturesPayload() {
  if (window.NhtApi && typeof window.NhtApi.getDepartures === 'function') {
    const res = await window.NhtApi.getDepartures();
    return (res && res.data) || res || { packages: [] };
  }

  const base = resolveApiBase();
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), 15000) : null;
  try {
    const res = await fetch(`${base}/api/v1/departures`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: controller ? controller.signal : undefined,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = await res.json();
    return (json && json.data) || json || { packages: [] };
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

function parseMaxGroupCapacity(groupSize, durationDays) {
  const nums = String(groupSize || '').match(/\d+/g);
  if (nums && nums.length) {
    const maxNum = Math.max(...nums.map(Number).filter((n) => Number.isFinite(n) && n > 0));
    if (maxNum >= 2 && maxNum <= 30) return maxNum;
  }
  return durationDays <= 14 ? 12 : 10;
}

function mapStatusPresentation(statusTone, rawStatus) {
  if (statusTone === 'soldout') {
    return { statusKey: 'soldout', statusLabel: 'Sold Out' };
  }
  if (statusTone === 'limited') {
    return { statusKey: 'filling-fast', statusLabel: 'Filling Fast' };
  }
  if (statusTone === 'guaranteed') {
    return { statusKey: 'guaranteed', statusLabel: 'Guaranteed' };
  }
  const clean = String(rawStatus || '').trim().toUpperCase();
  if (clean.includes('SOLD') || clean.includes('FULL') || clean.includes('CLOSED')) {
    return { statusKey: 'soldout', statusLabel: 'Sold Out' };
  }
  if (clean.includes('LIMIT') || clean.includes('FAST') || clean.includes('FEW') || clean.includes('LAST')) {
    return { statusKey: 'filling-fast', statusLabel: 'Filling Fast' };
  }
  if (clean.includes('GUARANT')) {
    return { statusKey: 'guaranteed', statusLabel: 'Guaranteed' };
  }
  return { statusKey: 'open', statusLabel: 'Available' };
}

function formatSpotsDisplay(spotsLeftRaw, seatsLeft, capacity, statusKey) {
  if (statusKey === 'soldout') return 'Sold out';
  const trimmed = String(spotsLeftRaw || '').trim();
  if (trimmed) {
    if (/^\d+$/.test(trimmed)) {
      const n = Number(trimmed);
      return `${n} ${n === 1 ? 'space' : 'spaces'} left`;
    }
    return trimmed;
  }
  if (typeof seatsLeft === 'number' && Number.isFinite(seatsLeft)) {
    return `${seatsLeft} of ${Math.max(capacity, seatsLeft)} spaces left`;
  }
  return 'Spaces available';
}

/* --------------------------------------------------------------------------
   Build Real Departures From Live CMS Payload
   -------------------------------------------------------------------------- */
const staticMetaBySlug = new Map(FIXED_DEPARTURE_TREKS.map((t) => [t.slug, t]));

function normalizePackageRecord(apiPkg) {
  const slug = String(apiPkg.slug || '').trim().toLowerCase();
  const fallback = staticMetaBySlug.get(slug);
  const entityType = apiPkg.entityType === 'tour' ? 'tour' : 'trek';
  const durationDays = Math.max(1, Number(apiPkg.durationDays) || fallback?.durationDays || 1);
  const priceUsd = Number(apiPkg.priceUsd) || fallback?.priceUsd || 0;
  const compareAtUsd = fallback?.compareAtUsd && fallback.compareAtUsd > priceUsd ? fallback.compareAtUsd : 0;
  const maxAltitudeM = Number(apiPkg.maxAltitudeM) || fallback?.maxAltitudeM || 0;
  const maxAltitudeLabel =
    apiPkg.maxAltitudeLabel ||
    fallback?.maxAltitudeLabel ||
    (maxAltitudeM ? `${maxAltitudeM.toLocaleString('en-US')} m` : '');

  return {
    id: apiPkg.id || slug,
    entityType,
    slug,
    title: String(apiPkg.title || fallback?.title || slug).trim(),
    regionKey: String(apiPkg.regionKey || fallback?.regionKey || (entityType === 'tour' ? 'tours' : 'remote')),
    regionLabel: String(apiPkg.regionLabel || fallback?.regionLabel || (entityType === 'tour' ? 'Nepal Tours' : 'Remote & Wilderness')),
    isPeak: Boolean(apiPkg.isPeak ?? fallback?.isPeak),
    isPopular: Boolean(apiPkg.isPopular ?? fallback?.isPopular),
    durationDays,
    priceUsd,
    compareAtUsd,
    difficultyKey: String(apiPkg.difficultyKey || fallback?.difficultyKey || 'moderate'),
    difficultyLabel: String(apiPkg.difficultyLabel || fallback?.difficultyLabel || 'Moderate'),
    maxAltitudeM,
    maxAltitudeLabel,
    seasonLabel: String(apiPkg.seasonLabel || fallback?.seasonLabel || 'Mar–May & Sep–Nov'),
    groupSize: String(apiPkg.groupSize || '').trim(),
    coverImg: String(apiPkg.coverImg || fallback?.coverImg || 'images/hero-himalayas.jpg'),
    url: String(apiPkg.url || fallback?.url || (entityType === 'tour' ? `tour/${slug}` : `treks/${slug}`)),
    privateDatesEnabled: apiPkg.privateDatesEnabled !== false,
  };
}

function buildLiveDepartureRecord(pkg, dep, depIdx) {
  const startDate = parseIsoDateLocal(dep.startIso);
  if (!startDate) return null;

  const year = startDate.getFullYear();
  const monthIndex = startDate.getMonth();
  const day = startDate.getDate();
  const startMs = startDate.getTime();

  const parsedEnd = parseIsoDateLocal(dep.endIso);
  const endDate =
    parsedEnd && parsedEnd.getTime() >= startMs
      ? parsedEnd
      : new Date(year, monthIndex, day + Math.max(1, pkg.durationDays) - 1);

  const startIso = toIsoDate(startDate);
  const endIso = toIsoDate(endDate);
  const sameYear = endDate.getFullYear() === year;

  const arrowRange = sameYear
    ? `${day} ${MONTH_SHORT[monthIndex]} → ${endDate.getDate()} ${MONTH_SHORT[endDate.getMonth()]} ${year}`
    : `${day} ${MONTH_SHORT[monthIndex]} ${year} → ${endDate.getDate()} ${MONTH_SHORT[endDate.getMonth()]} ${endDate.getFullYear()}`;

  const ordinalRange = sameYear
    ? `From ${getOrdinal(day)} ${MONTH_SHORT[monthIndex]} To ${getOrdinal(endDate.getDate())} ${MONTH_SHORT[endDate.getMonth()]}, ${year}`
    : `From ${getOrdinal(day)} ${MONTH_SHORT[monthIndex]} ${year} To ${getOrdinal(endDate.getDate())} ${MONTH_SHORT[endDate.getMonth()]} ${endDate.getFullYear()}`;

  const modalRange = sameYear
    ? `${MONTH_SHORT[monthIndex]} ${day} – ${MONTH_SHORT[endDate.getMonth()]} ${endDate.getDate()}, ${year}`
    : `${MONTH_SHORT[monthIndex]} ${day}, ${year} – ${MONTH_SHORT[endDate.getMonth()]} ${endDate.getDate()}, ${endDate.getFullYear()}`;

  const { statusKey, statusLabel } = mapStatusPresentation(dep.statusTone, dep.status);
  const capacity = parseMaxGroupCapacity(pkg.groupSize, pkg.durationDays);
  const seatsLeft = typeof dep.seatsLeft === 'number' && Number.isFinite(dep.seatsLeft)
    ? dep.seatsLeft
    : null;
  const spotsDisplay = formatSpotsDisplay(dep.spotsLeft, seatsLeft, capacity, statusKey);
  const priceUsd = Number(dep.priceUsd) || pkg.priceUsd || 0;
  const compareAtUsd = pkg.compareAtUsd && pkg.compareAtUsd > priceUsd ? pkg.compareAtUsd : 0;
  const savingsUsd = compareAtUsd > priceUsd ? compareAtUsd - priceUsd : 0;

  return {
    id: `${pkg.entityType}-${pkg.slug}-${startIso}-${depIdx}`,
    slug: pkg.slug,
    entityType: pkg.entityType,
    trek: pkg,
    startIso,
    endIso,
    startMs,
    year,
    yearStr: String(year),
    monthIndex,
    monthCode: MONTH_CODES[monthIndex],
    monthShort: MONTH_SHORT[monthIndex],
    monthFull: MONTH_FULL[monthIndex],
    dayNum: day,
    weekdayYear: `${WEEKDAYS_SHORT[startDate.getDay()]} ${year}`,
    arrowRange,
    ordinalRange,
    modalRange,
    capacity,
    seatsLeft,
    spotsDisplay,
    statusKey,
    statusLabel,
    priceUsd,
    compareAtUsd,
    savingsUsd,
    isDiscounted: savingsUsd > 0,
    durationBucket: getDurationBucket(pkg.durationDays),
    priceBucket: getPriceBucket(priceUsd),
    whatsappUrl: buildWhatsAppUrl(pkg.title, modalRange, priceUsd),
    isCmsBacked: true,
  };
}

function hydrateCatalogFromPayload(payload) {
  const todayMs = getTodayMidnight().getTime();
  const apiPackages = Array.isArray(payload?.packages) ? payload.packages : [];

  const packages = [];
  const departures = [];
  let hasTourRegion = false;

  for (const rawPkg of apiPackages) {
    const pkg = normalizePackageRecord(rawPkg);
    if (pkg.regionKey === 'tours') hasTourRegion = true;

    const rawDeps = Array.isArray(rawPkg.departures) ? rawPkg.departures : [];
    let activeCount = 0;

    rawDeps.forEach((dep, idx) => {
      const record = buildLiveDepartureRecord(pkg, dep, idx);
      if (!record) return;
      // Show today and upcoming real departures only
      if (record.startMs < todayMs) return;
      departures.push(record);
      activeCount += 1;
    });

    packages.push({ ...pkg, activeDepartureCount: activeCount });
  }

  // Sort sidebar packages so packages with real upcoming departures appear first
  packages.sort((a, b) => {
    const aHas = a.activeDepartureCount > 0 ? 1 : 0;
    const bHas = b.activeDepartureCount > 0 ? 1 : 0;
    if (aHas !== bHas) return bHas - aHas;
    if (a.isPopular !== b.isPopular) return a.isPopular ? -1 : 1;
    if (a.activeDepartureCount !== b.activeDepartureCount) {
      return b.activeDepartureCount - a.activeDepartureCount;
    }
    return a.title.localeCompare(b.title);
  });

  departures.sort((a, b) => {
    if (a.startMs !== b.startMs) return a.startMs - b.startMs;
    if (a.trek.isPopular !== b.trek.isPopular) return a.trek.isPopular ? -1 : 1;
    return a.trek.title.localeCompare(b.trek.title);
  });

  const regions = hasTourRegion
    ? [...FIXED_DEPARTURE_REGIONS, TOURS_REGION_OPTION]
    : [...FIXED_DEPARTURE_REGIONS];

  return { packages, departures, regions };
}

/* --------------------------------------------------------------------------
   Main Controller
   -------------------------------------------------------------------------- */
function initFixedDeparturesPage() {
  const sidebarEl = document.getElementById('fd-sidebar');
  const feedEl = document.getElementById('fd-departures-feed');
  if (!sidebarEl || !feedEl) return;

  let catalogPackages = [];
  let catalogRegions = [...FIXED_DEPARTURE_REGIONS];
  let trekBySlug = new Map(FIXED_DEPARTURE_TREKS.map((t) => [t.slug, t]));
  let regionByKey = new Map(catalogRegions.map((r) => [r.key, r]));
  let allDepartures = [];
  let loadState = 'loading'; // 'loading' | 'ready' | 'error'
  let lastFetchMs = 0;

  // DOM References
  const popularPillsEl = document.getElementById('fd-popular-pills');
  const searchInput = document.getElementById('fd-package-search');
  const searchClearBtn = document.getElementById('fd-package-search-clear');
  const sidebarClearBtn = document.getElementById('fd-sidebar-clear-btn');
  const activeCountBadge = document.getElementById('fd-active-count-badge');
  const mobileCountPill = document.getElementById('fd-mobile-count-pill');
  const mobileResultStat = document.getElementById('fd-mobile-result-stat');
  const mobileFilterOpenBtn = document.getElementById('fd-mobile-filter-open');
  const mobileFilterCloseBtn = document.getElementById('fd-sidebar-close-btn');
  const mobileApplyBtn = document.getElementById('fd-sidebar-apply-btn');
  const backdropEl = document.getElementById('fd-sidebar-backdrop');

  const packagesListEl = document.getElementById('fd-filter-packages');
  const toggleAllTreksBtn = document.getElementById('fd-toggle-all-treks');
  const regionsListEl = document.getElementById('fd-filter-regions');
  const statusesListEl = document.getElementById('fd-filter-statuses');
  const durationsListEl = document.getElementById('fd-filter-durations');
  const difficultiesListEl = document.getElementById('fd-filter-difficulties');
  const pricesListEl = document.getElementById('fd-filter-prices');

  const yearTabsEl = document.getElementById('fd-year-tabs');
  const monthTabsEl = document.getElementById('fd-month-tabs');
  const resultsTitleEl = document.getElementById('fd-results-title');
  const resultsSubEl = document.getElementById('fd-results-sub');
  const sortSelect = document.getElementById('fd-sort-select');
  const viewBtns = Array.from(document.querySelectorAll('.fd-view-btn'));
  const activeChipsEl = document.getElementById('fd-active-chips');
  const spotlightEl = document.getElementById('fd-trek-spotlight');
  const loadMoreWrap = document.getElementById('fd-load-more-wrap');
  const loadMoreBtn = document.getElementById('fd-load-more-btn');
  const loadMoreMeta = document.getElementById('fd-load-more-meta');

  // Filter State
  const state = {
    selectedTreks: new Set(),
    selectedRegions: new Set(),
    selectedStatuses: new Set(),
    selectedDurations: new Set(),
    selectedDifficulties: new Set(),
    selectedPrices: new Set(),
    selectedYear: 'ALL',
    selectedMonth: 'ALL',
    packageSearch: '',
    sortBy: 'date-asc',
    viewMode: 'cards',
    visibleLimit: INITIAL_VISIBLE,
    showAllPackages: false,
  };

  function hydrateFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const trekParam = params.get('trek');
    if (trekParam) {
      trekParam.split(',').forEach((s) => {
        const clean = s.trim().toLowerCase();
        if (clean) state.selectedTreks.add(clean);
      });
      if (state.selectedTreks.size > 0) state.showAllPackages = true;
    }
    const regionParam = params.get('region');
    if (regionParam) {
      regionParam.split(',').forEach((r) => {
        const clean = r.trim().toLowerCase();
        if (regionByKey.has(clean) || clean === 'tours') state.selectedRegions.add(clean);
      });
    }
    const statusParam = params.get('status');
    if (statusParam) {
      statusParam.split(',').forEach((st) => {
        if (STATUS_OPTIONS.some((o) => o.key === st.trim())) state.selectedStatuses.add(st.trim());
      });
    }
    const durParam = params.get('duration');
    if (durParam) {
      durParam.split(',').forEach((d) => {
        if (DURATION_OPTIONS.some((o) => o.key === d.trim())) state.selectedDurations.add(d.trim());
      });
    }
    const diffParam = params.get('difficulty');
    if (diffParam) {
      diffParam.split(',').forEach((d) => {
        if (DIFFICULTY_OPTIONS.some((o) => o.key === d.trim())) state.selectedDifficulties.add(d.trim());
      });
    }
    const priceParam = params.get('price');
    if (priceParam) {
      priceParam.split(',').forEach((p) => {
        if (PRICE_OPTIONS.some((o) => o.key === p.trim())) state.selectedPrices.add(p.trim());
      });
    }
    const yearParam = params.get('year');
    if (yearParam && /^(ALL|\d{4})$/.test(yearParam)) state.selectedYear = yearParam;
    const monthParam = params.get('month');
    if (monthParam && (monthParam === 'ALL' || MONTH_CODES.includes(monthParam.toUpperCase()))) {
      state.selectedMonth = monthParam.toUpperCase();
    }
    const viewParam = params.get('view');
    if (viewParam === 'cards' || viewParam === 'table') state.viewMode = viewParam;
    const sortParam = params.get('sort');
    if (sortParam && ['date-asc', 'price-asc', 'price-desc', 'seats-asc', 'duration-asc'].includes(sortParam)) {
      state.sortBy = sortParam;
    }
  }

  function syncUrl() {
    const params = new URLSearchParams();
    if (state.selectedTreks.size) params.set('trek', Array.from(state.selectedTreks).join(','));
    if (state.selectedRegions.size) params.set('region', Array.from(state.selectedRegions).join(','));
    if (state.selectedStatuses.size) params.set('status', Array.from(state.selectedStatuses).join(','));
    if (state.selectedDurations.size) params.set('duration', Array.from(state.selectedDurations).join(','));
    if (state.selectedDifficulties.size) params.set('difficulty', Array.from(state.selectedDifficulties).join(','));
    if (state.selectedPrices.size) params.set('price', Array.from(state.selectedPrices).join(','));
    if (state.selectedYear !== 'ALL') params.set('year', state.selectedYear);
    if (state.selectedMonth !== 'ALL') params.set('month', state.selectedMonth);
    if (state.viewMode !== 'cards') params.set('view', state.viewMode);
    if (state.sortBy !== 'date-asc') params.set('sort', state.sortBy);
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }

  function matchesFacet(row, excludeFacet) {
    if (excludeFacet !== 'trek' && state.selectedTreks.size > 0 && !state.selectedTreks.has(row.slug)) {
      return false;
    }
    if (excludeFacet !== 'region' && state.selectedRegions.size > 0) {
      let regionOk = false;
      if (state.selectedRegions.has(row.trek.regionKey)) regionOk = true;
      if (state.selectedRegions.has('peak') && row.trek.isPeak) regionOk = true;
      if (!regionOk) return false;
    }
    if (excludeFacet !== 'status' && state.selectedStatuses.size > 0) {
      let statusOk = false;
      for (const st of state.selectedStatuses) {
        if (st === 'discounted' && row.isDiscounted) statusOk = true;
        else if (row.statusKey === st) statusOk = true;
      }
      if (!statusOk) return false;
    }
    if (excludeFacet !== 'duration' && state.selectedDurations.size > 0 && !state.selectedDurations.has(row.durationBucket)) {
      return false;
    }
    if (excludeFacet !== 'difficulty' && state.selectedDifficulties.size > 0 && !state.selectedDifficulties.has(row.trek.difficultyKey)) {
      return false;
    }
    if (excludeFacet !== 'price' && state.selectedPrices.size > 0 && !state.selectedPrices.has(row.priceBucket)) {
      return false;
    }
    if (excludeFacet !== 'year' && state.selectedYear !== 'ALL' && row.yearStr !== state.selectedYear) {
      return false;
    }
    if (excludeFacet !== 'month' && state.selectedMonth !== 'ALL' && row.monthCode !== state.selectedMonth) {
      return false;
    }
    return true;
  }

  function getActiveFilterCount() {
    return (
      state.selectedTreks.size +
      state.selectedRegions.size +
      state.selectedStatuses.size +
      state.selectedDurations.size +
      state.selectedDifficulties.size +
      state.selectedPrices.size +
      (state.selectedYear !== 'ALL' ? 1 : 0) +
      (state.selectedMonth !== 'ALL' ? 1 : 0)
    );
  }

  function ensureMonthStillValid() {
    if (state.selectedMonth === 'ALL') return;
    const hasMatch = allDepartures.some((row) => matchesFacet(row, null));
    if (!hasMatch && allDepartures.some((row) => matchesFacet(row, 'month'))) {
      state.selectedMonth = 'ALL';
    }
  }

  function sortRows(rows) {
    const copy = rows.slice();
    switch (state.sortBy) {
      case 'price-asc':
        copy.sort((a, b) => a.priceUsd - b.priceUsd || a.startMs - b.startMs);
        break;
      case 'price-desc':
        copy.sort((a, b) => b.priceUsd - a.priceUsd || a.startMs - b.startMs);
        break;
      case 'seats-asc': {
        const rank = (r) => {
          if (r.statusKey === 'soldout') return 10000;
          if (typeof r.seatsLeft === 'number') return r.seatsLeft;
          return r.statusKey === 'filling-fast' ? 4 : 999;
        };
        copy.sort((a, b) => rank(a) - rank(b) || a.startMs - b.startMs);
        break;
      }
      case 'duration-asc':
        copy.sort((a, b) => a.trek.durationDays - b.trek.durationDays || a.startMs - b.startMs);
        break;
      case 'date-asc':
      default:
        copy.sort((a, b) => {
          if (a.startMs !== b.startMs) return a.startMs - b.startMs;
          if (a.trek.isPopular !== b.trek.isPopular) return a.trek.isPopular ? -1 : 1;
          return a.trek.title.localeCompare(b.trek.title);
        });
        break;
    }
    return copy;
  }

  /* ------------------------------------------------------------------------
     Render Helpers
     ------------------------------------------------------------------------ */
  function renderCheckRow({ name, value, label, sub = '', count, checked }) {
    const rowClasses = ['fd-check-row'];
    if (checked) rowClasses.push('is-checked');
    if (count === 0 && !checked) rowClasses.push('is-zero');
    return `
      <label class="${rowClasses.join(' ')}">
        <span class="fd-check-left">
          <input type="checkbox" class="fd-check-input" data-facet="${esc(name)}" value="${esc(value)}"${checked ? ' checked' : ''}>
          <span class="fd-check-box">${ICONS.check}</span>
          <span class="fd-check-text">
            <span class="fd-check-label">${esc(label)}</span>
            ${sub ? `<span class="fd-check-sub">${esc(sub)}</span>` : ''}
          </span>
        </span>
        <span class="fd-check-count">${count}</span>
      </label>`;
  }

  function renderPopularPills() {
    if (!popularPillsEl) return;
    const totalActive = getActiveFilterCount();
    popularPillsEl.innerHTML = POPULAR_PILLS.map((pill) => {
      let isActive = false;
      if (pill.type === 'reset') isActive = totalActive === 0;
      else if (pill.type === 'trek') isActive = state.selectedTreks.size === 1 && state.selectedTreks.has(pill.value);
      else if (pill.type === 'duration') isActive = state.selectedDurations.has(pill.value);
      else if (pill.type === 'status') isActive = state.selectedStatuses.has(pill.value);

      return `<button type="button" class="fd-quick-pill${isActive ? ' active' : ''}" data-pill-type="${esc(pill.type)}" data-pill-value="${esc(pill.value || '')}" aria-pressed="${isActive}">${esc(pill.label)}</button>`;
    }).join('');
  }

  function renderSidebar() {
    const sourcePackages = catalogPackages.length > 0 ? catalogPackages : FIXED_DEPARTURE_TREKS;

    // 1. Packages (with live search)
    const trekCounts = new Map();
    for (const row of allDepartures) {
      if (matchesFacet(row, 'trek')) {
        trekCounts.set(row.slug, (trekCounts.get(row.slug) || 0) + 1);
      }
    }

    const q = state.packageSearch.trim().toLowerCase();
    const matchingTreks = sourcePackages.filter((t) => {
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.regionLabel.toLowerCase().includes(q) ||
        t.slug.toLowerCase().includes(q)
      );
    });

    const visibleTreks = q || state.showAllPackages
      ? matchingTreks
      : matchingTreks.filter((t, idx) => idx < DEFAULT_VISIBLE_PACKAGES || state.selectedTreks.has(t.slug));

    if (packagesListEl) {
      if (!visibleTreks.length) {
        packagesListEl.innerHTML = `<div class="fd-sidebar-empty-search">No packages match “${esc(state.packageSearch)}”.</div>`;
      } else {
        packagesListEl.innerHTML = visibleTreks.map((t) =>
          renderCheckRow({
            name: 'trek',
            value: t.slug,
            label: t.title,
            sub: `${t.durationDays} ${t.durationDays === 1 ? 'day' : 'days'} · ${t.regionLabel.replace(' Region', '')}`,
            count: trekCounts.get(t.slug) || 0,
            checked: state.selectedTreks.has(t.slug),
          })
        ).join('');
      }
    }

    if (toggleAllTreksBtn) {
      if (q || matchingTreks.length <= DEFAULT_VISIBLE_PACKAGES) {
        toggleAllTreksBtn.hidden = true;
      } else {
        toggleAllTreksBtn.hidden = false;
        toggleAllTreksBtn.textContent = state.showAllPackages
          ? 'Show top packages only'
          : `Show all ${matchingTreks.length} packages`;
      }
    }

    // 2. Regions
    const regionCounts = new Map();
    for (const row of allDepartures) {
      if (matchesFacet(row, 'region')) {
        regionCounts.set(row.trek.regionKey, (regionCounts.get(row.trek.regionKey) || 0) + 1);
        if (row.trek.isPeak) {
          regionCounts.set('peak', (regionCounts.get('peak') || 0) + 1);
        }
      }
    }
    if (regionsListEl) {
      regionsListEl.innerHTML = catalogRegions.map((r) =>
        renderCheckRow({
          name: 'region',
          value: r.key,
          label: r.label,
          count: regionCounts.get(r.key) || 0,
          checked: state.selectedRegions.has(r.key),
        })
      ).join('');
    }

    // 3. Statuses & Offers
    const statusCounts = new Map();
    for (const row of allDepartures) {
      if (matchesFacet(row, 'status')) {
        statusCounts.set(row.statusKey, (statusCounts.get(row.statusKey) || 0) + 1);
        if (row.isDiscounted) {
          statusCounts.set('discounted', (statusCounts.get('discounted') || 0) + 1);
        }
      }
    }
    if (statusesListEl) {
      statusesListEl.innerHTML = STATUS_OPTIONS.map((o) =>
        renderCheckRow({
          name: 'status',
          value: o.key,
          label: o.label,
          sub: o.sub,
          count: statusCounts.get(o.key) || 0,
          checked: state.selectedStatuses.has(o.key),
        })
      ).join('');
    }

    // 4. Durations
    const durationCounts = new Map();
    for (const row of allDepartures) {
      if (matchesFacet(row, 'duration')) {
        durationCounts.set(row.durationBucket, (durationCounts.get(row.durationBucket) || 0) + 1);
      }
    }
    if (durationsListEl) {
      durationsListEl.innerHTML = DURATION_OPTIONS.map((o) =>
        renderCheckRow({
          name: 'duration',
          value: o.key,
          label: o.label,
          count: durationCounts.get(o.key) || 0,
          checked: state.selectedDurations.has(o.key),
        })
      ).join('');
    }

    // 5. Difficulties
    const diffCounts = new Map();
    for (const row of allDepartures) {
      if (matchesFacet(row, 'difficulty')) {
        diffCounts.set(row.trek.difficultyKey, (diffCounts.get(row.trek.difficultyKey) || 0) + 1);
      }
    }
    if (difficultiesListEl) {
      difficultiesListEl.innerHTML = DIFFICULTY_OPTIONS.map((o) =>
        renderCheckRow({
          name: 'difficulty',
          value: o.key,
          label: o.label,
          count: diffCounts.get(o.key) || 0,
          checked: state.selectedDifficulties.has(o.key),
        })
      ).join('');
    }

    // 6. Price Ranges
    const priceCounts = new Map();
    for (const row of allDepartures) {
      if (matchesFacet(row, 'price')) {
        priceCounts.set(row.priceBucket, (priceCounts.get(row.priceBucket) || 0) + 1);
      }
    }
    if (pricesListEl) {
      pricesListEl.innerHTML = PRICE_OPTIONS.map((o) =>
        renderCheckRow({
          name: 'price',
          value: o.key,
          label: o.label,
          count: priceCounts.get(o.key) || 0,
          checked: state.selectedPrices.has(o.key),
        })
      ).join('');
    }

    // Active Count Badges & Clear Button
    const activeCount = getActiveFilterCount();
    if (activeCountBadge) {
      activeCountBadge.textContent = String(activeCount);
      activeCountBadge.hidden = activeCount === 0;
    }
    if (mobileCountPill) {
      mobileCountPill.textContent = String(activeCount);
      mobileCountPill.hidden = activeCount === 0;
    }
    if (sidebarClearBtn) {
      sidebarClearBtn.hidden = activeCount === 0;
    }
    if (sidebarEl.scrollTop !== 0) {
      sidebarEl.scrollTop = 0;
    }
  }

  function renderTimeBar() {
    const yearsSet = new Set();
    for (const row of allDepartures) {
      if (matchesFacet(row, 'year')) {
        yearsSet.add(row.yearStr);
      }
    }

    const years = Array.from(yearsSet).sort();
    if (yearTabsEl) {
      yearTabsEl.innerHTML = [
        `<button type="button" class="fd-year-btn${state.selectedYear === 'ALL' ? ' active' : ''}" data-year="ALL">All Upcoming</button>`,
        ...years.map((y) =>
          `<button type="button" class="fd-year-btn${state.selectedYear === y ? ' active' : ''}" data-year="${y}">${y}</button>`
        ),
      ].join('');
    }

    const monthCounts = new Map();
    for (const row of allDepartures) {
      if (matchesFacet(row, 'month')) {
        monthCounts.set(row.monthCode, (monthCounts.get(row.monthCode) || 0) + 1);
      }
    }

    if (monthTabsEl) {
      monthTabsEl.innerHTML = [
        `<button type="button" class="fd-month-btn${state.selectedMonth === 'ALL' ? ' active' : ''}" data-month="ALL">All Months</button>`,
        ...MONTH_CODES.map((code, idx) => {
          const count = monthCounts.get(code) || 0;
          const isPeak = PEAK_MONTHS.has(idx);
          const isActive = state.selectedMonth === code;
          const cls = ['fd-month-btn'];
          if (isActive) cls.push('active');
          if (count === 0 && !isActive) cls.push('is-empty');
          return `<button type="button" class="${cls.join(' ')}" data-month="${code}">${isPeak ? '<span class="fd-peak-dot" title="Peak trekking season"></span>' : ''}${code}</button>`;
        }),
      ].join('');
    }
  }

  function renderActiveChips() {
    if (!activeChipsEl) return;
    const chips = [];
    const addChip = (facet, value, label) => {
      chips.push(
        `<span class="fd-filter-chip">${esc(label)} <button type="button" class="fd-chip-remove" data-remove-facet="${esc(facet)}" data-remove-value="${esc(value)}" aria-label="Remove ${esc(label)} filter">&times;</button></span>`
      );
    };

    state.selectedTreks.forEach((slug) => {
      const trek = trekBySlug.get(slug);
      addChip('trek', slug, trek ? trek.title : slug);
    });
    state.selectedRegions.forEach((key) => {
      const reg = regionByKey.get(key);
      if (reg) addChip('region', key, reg.label);
    });
    state.selectedStatuses.forEach((key) => {
      const st = STATUS_OPTIONS.find((o) => o.key === key);
      if (st) addChip('status', key, st.label);
    });
    state.selectedDurations.forEach((key) => {
      const dur = DURATION_OPTIONS.find((o) => o.key === key);
      if (dur) addChip('duration', key, dur.label);
    });
    state.selectedDifficulties.forEach((key) => {
      const diff = DIFFICULTY_OPTIONS.find((o) => o.key === key);
      if (diff) addChip('difficulty', key, diff.label);
    });
    state.selectedPrices.forEach((key) => {
      const pr = PRICE_OPTIONS.find((o) => o.key === key);
      if (pr) addChip('price', key, pr.label);
    });
    if (state.selectedYear !== 'ALL') addChip('year', state.selectedYear, state.selectedYear);
    if (state.selectedMonth !== 'ALL') {
      const idx = MONTH_CODES.indexOf(state.selectedMonth);
      addChip('month', state.selectedMonth, idx >= 0 ? MONTH_FULL[idx] : state.selectedMonth);
    }

    if (!chips.length) {
      activeChipsEl.innerHTML = '';
      return;
    }

    activeChipsEl.innerHTML = `${chips.join('')}<button type="button" class="fd-chip-reset-all" data-action="reset-all">Clear all</button>`;
  }

  function renderSpotlight(totalMatching) {
    if (!spotlightEl) return;
    if (state.selectedTreks.size !== 1) {
      spotlightEl.innerHTML = '';
      return;
    }
    const slug = Array.from(state.selectedTreks)[0];
    const trek = trekBySlug.get(slug);
    if (!trek) {
      spotlightEl.innerHTML = '';
      return;
    }

    const altHtml = trek.maxAltitudeLabel
      ? `<span class="fd-spotlight-stat">${ICONS.mountain} Max ${esc(trek.maxAltitudeLabel)}</span>`
      : '';

    spotlightEl.innerHTML = `
      <div class="fd-spotlight-card">
        <div class="fd-spotlight-img-wrap">
          <img src="${esc(trek.coverImg)}" alt="${esc(trek.title)}" class="fd-spotlight-img" loading="lazy">
        </div>
        <div class="fd-spotlight-body">
          <span class="fd-spotlight-region">${esc(trek.regionLabel)} · ${totalMatching} Upcoming Departure${totalMatching === 1 ? '' : 's'}</span>
          <h3 class="fd-spotlight-title">${esc(trek.title)}</h3>
          <div class="fd-spotlight-stats">
            <span class="fd-spotlight-stat">${ICONS.clock} ${trek.durationDays} ${trek.durationDays === 1 ? 'Day' : 'Days'}</span>
            ${altHtml}
            <span class="fd-spotlight-stat">${ICONS.activity} ${esc(trek.difficultyLabel)}</span>
            <span class="fd-spotlight-stat">${ICONS.calendar} ${esc(trek.seasonLabel)}</span>
          </div>
        </div>
        <div class="fd-spotlight-cta-col">
          <div class="fd-spotlight-price">
            <span>From</span>
            <strong>${formatUsd(trek.priceUsd)}</strong>
          </div>
          <a href="${esc(trek.url)}" class="fd-spotlight-link">View Full Itinerary →</a>
        </div>
      </div>`;
  }

  function renderDepartureCard(row) {
    const isSoldOut = row.statusKey === 'soldout';
    const percentRemaining = isSoldOut
      ? 0
      : typeof row.seatsLeft === 'number'
        ? Math.max(8, Math.min(100, Math.round((row.seatsLeft / Math.max(row.capacity, row.seatsLeft, 1)) * 100)))
        : row.statusKey === 'filling-fast'
          ? 28
          : 82;
    const isLowSeats = !isSoldOut && (row.statusKey === 'filling-fast' || (typeof row.seatsLeft === 'number' && row.seatsLeft <= 4));
    const cardToneClass = row.statusKey === 'guaranteed'
      ? ' fd-dep-card--guaranteed'
      : isSoldOut
        ? ' fd-dep-card--soldout'
        : '';
    const compareHtml = row.savingsUsd > 0
      ? `<div class="fd-price-compare-row"><span class="fd-price-was">${formatUsd(row.compareAtUsd)}</span><span class="fd-save-badge">Save ${formatUsd(row.savingsUsd)}</span></div>`
      : '';

    const dataAttrs = `data-trek-title="${esc(row.trek.title)}" data-start-date="${esc(row.startIso)}" data-departure-range="${esc(row.modalRange)}" data-departure-price="${esc(formatUsd(row.priceUsd))}"`;
    const altMeta = row.trek.maxAltitudeLabel ? ` · Max ${esc(row.trek.maxAltitudeLabel)}` : '';

    const ctaButtonsHtml = isSoldOut
      ? `<div class="fd-cta-row">
            <button type="button" class="fd-btn-hold open-inquiry-btn" data-booking-mode="private" data-trek-title="${esc(row.trek.title)} (Private Date — ${esc(row.modalRange)})">
              ${ICONS.calendar}<span>Request Private Date</span>
            </button>
            <button type="button" class="fd-btn-book fd-btn-soldout" disabled>Sold Out</button>
          </div>`
      : `<div class="fd-cta-row">
            <button type="button" class="fd-btn-hold open-inquiry-btn" data-booking-mode="hold" ${dataAttrs}>
              ${ICONS.calendar}<span>Hold 24h, no deposit</span>
            </button>
            <button type="button" class="fd-btn-book open-inquiry-btn" data-booking-mode="book" ${dataAttrs}>Book Now</button>
          </div>`;

    return `
      <article class="fd-dep-card${cardToneClass}">
        <div class="fd-date-tile" aria-label="${esc(row.monthShort)} ${row.dayNum}, ${row.year}">
          <span class="fd-date-month">${esc(row.monthCode)}</span>
          <span class="fd-date-day">${row.dayNum}</span>
          <span class="fd-date-sub">${esc(row.weekdayYear)}</span>
        </div>

        <div class="fd-dep-main">
          <div class="fd-dep-top-meta">
            <span class="fd-dep-region-tag">${esc(row.trek.regionLabel)}</span>
            <span class="fd-dep-difficulty-tag">${esc(row.trek.difficultyLabel)}${altMeta}</span>
          </div>
          <h3 class="fd-dep-title"><a href="${esc(row.trek.url)}">${esc(row.trek.title)}</a></h3>
          <div class="fd-dep-schedule-row">
            <span class="fd-dep-range">${esc(row.arrowRange)}</span>
            <span class="fd-dep-duration-pill">${row.trek.durationDays} ${row.trek.durationDays === 1 ? 'day' : 'days'}</span>
            ${isSoldOut ? '' : `<span class="fd-dep-instant">${ICONS.bolt} Instant confirmation</span>`}
          </div>

          <div class="fd-capacity-block">
            <div class="fd-capacity-top">
              <span class="fd-status-pill fd-status-pill--${esc(row.statusKey)}">
                <span class="fd-status-dot"></span>${esc(row.statusLabel)}
              </span>
              <span class="fd-seats-text">${esc(row.spotsDisplay)}</span>
            </div>
            <div class="fd-seats-track" aria-hidden="true">
              <div class="fd-seats-fill${isSoldOut ? ' fd-seats-fill--soldout' : isLowSeats ? ' fd-seats-fill--low' : ''}" style="width: ${percentRemaining}%;"></div>
            </div>
          </div>

          <div class="fd-dep-guarantees">
            <span class="fd-dep-guarantee-item">${ICONS.shieldCheck} ${row.statusKey === 'guaranteed' ? 'Guaranteed to run' : 'Small-group departure'}</span>
            <span class="fd-dep-guarantee-item">${ICONS.circleCheck} Licensed local guide</span>
          </div>
        </div>

        <div class="fd-dep-action">
          <div class="fd-price-block">
            <span class="fd-price-current">${formatUsd(row.priceUsd)}</span>
            <span class="fd-price-unit">per person</span>
            ${compareHtml}
          </div>
          ${ctaButtonsHtml}
          <div class="fd-micro-trust-row">
            <span>Free date shift · 20% deposit</span>
            <a href="${esc(row.whatsappUrl)}" target="_blank" rel="noopener noreferrer" class="fd-wa-inline-link">
              ${ICONS.whatsapp}<span>Ask on WhatsApp</span>
            </a>
          </div>
        </div>
      </article>`;
  }

  function renderTableView(visibleRows) {
    const rowsHtml = visibleRows.map((row) => {
      const isSoldOut = row.statusKey === 'soldout';
      const dataAttrs = `data-trek-title="${esc(row.trek.title)}" data-start-date="${esc(row.startIso)}" data-departure-range="${esc(row.modalRange)}" data-departure-price="${esc(formatUsd(row.priceUsd))}"`;
      const wasHtml = row.savingsUsd > 0
        ? `<span class="fd-tbl-price-was">Was ${formatUsd(row.compareAtUsd)}</span>`
        : '';

      const actionHtml = isSoldOut
        ? `<button type="button" class="fd-tbl-join-btn fd-btn-soldout" disabled>Sold Out</button>`
        : `<button type="button" class="fd-tbl-icon-btn open-inquiry-btn" title="Hold 24h, no deposit" aria-label="Hold 24 hours with no deposit for ${esc(row.trek.title)}" data-booking-mode="hold" ${dataAttrs}>${ICONS.calendar}</button>
           <a href="${esc(row.whatsappUrl)}" target="_blank" rel="noopener noreferrer" class="fd-tbl-icon-btn" title="Ask on WhatsApp" aria-label="Ask on WhatsApp about ${esc(row.trek.title)}">${ICONS.whatsapp}</a>
           <button type="button" class="fd-tbl-join-btn open-inquiry-btn" data-booking-mode="book" ${dataAttrs}>Join this trip</button>`;

      return `
        <tr>
          <td>
            <a href="${esc(row.trek.url)}" class="fd-tbl-trek-name">${esc(row.trek.title)}</a>
            <div class="fd-tbl-date-range">
              <span class="fd-tbl-duration">${String(row.trek.durationDays).padStart(2, '0')} ${row.trek.durationDays === 1 ? 'Day' : 'Days'}</span>
              <span>${esc(row.ordinalRange)}</span>
            </div>
          </td>
          <td>
            <div class="fd-tbl-status-wrap">
              <span class="fd-tbl-status-line fd-tbl-status-line--${esc(row.statusKey)}">${ICONS.circleCheck} ${esc(row.statusLabel)}</span>
              <span class="fd-tbl-seats">${esc(row.spotsDisplay)}</span>
            </div>
          </td>
          <td>
            <span class="fd-tbl-price-now">${formatUsd(row.priceUsd)}</span>
            ${wasHtml}
          </td>
          <td>
            <div class="fd-tbl-actions">
              ${actionHtml}
            </div>
          </td>
        </tr>`;
    }).join('');

    return `
      <div class="fd-table-wrap">
        <table class="fd-dep-table">
          <thead>
            <tr>
              <th>Departure Date &amp; Trip</th>
              <th>Status</th>
              <th>Price</th>
              <th style="text-align: right;">Action</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>`;
  }

  function renderCardsGroupedByMonth(visibleRows, fullSortedRows) {
    if (state.sortBy !== 'date-asc') {
      return `<div class="fd-cards-list">${visibleRows.map(renderDepartureCard).join('')}</div>`;
    }

    const fullMonthCounts = new Map();
    for (const row of fullSortedRows) {
      const k = `${row.year}-${row.monthIndex}`;
      fullMonthCounts.set(k, (fullMonthCounts.get(k) || 0) + 1);
    }

    let html = '';
    let activeGroupKey = '';
    let listOpen = false;

    for (const row of visibleRows) {
      const groupKey = `${row.year}-${row.monthIndex}`;
      if (groupKey !== activeGroupKey) {
        if (listOpen) {
          html += '</div>';
          listOpen = false;
        }
        activeGroupKey = groupKey;
        const season = getSeasonMeta(row.monthIndex);
        const totalInMonth = fullMonthCounts.get(groupKey) || 0;
        html += `
          <div class="fd-month-divider">
            <div class="fd-month-divider-left">
              <h3 class="fd-month-divider-title">${esc(row.monthFull)} ${row.year}</h3>
              <span class="fd-season-pill fd-season-pill--${season.tone}">${esc(season.label)}</span>
            </div>
            <span class="fd-month-divider-count">${totalInMonth} departure${totalInMonth === 1 ? '' : 's'}</span>
          </div>
          <div class="fd-cards-list">`;
        listOpen = true;
      }
      html += renderDepartureCard(row);
    }

    if (listOpen) html += '</div>';
    return html;
  }

  function renderFeed() {
    if (loadState === 'loading') {
      if (resultsTitleEl) resultsTitleEl.textContent = 'Loading Fixed Departures…';
      if (resultsSubEl) resultsSubEl.textContent = 'Fetching live scheduled departures from our Kathmandu operations calendar.';
      if (mobileResultStat) mobileResultStat.textContent = 'Loading…';
      if (spotlightEl) spotlightEl.innerHTML = '';
      if (loadMoreWrap) loadMoreWrap.hidden = true;
      feedEl.innerHTML = `
        <div class="fd-loading-state" role="status" aria-live="polite">
          <div class="fd-loading-spinner" aria-hidden="true"></div>
          <p>Loading live scheduled departures…</p>
        </div>`;
      return;
    }

    if (loadState === 'error') {
      if (resultsTitleEl) resultsTitleEl.textContent = 'Unable to Load Live Departures';
      if (resultsSubEl) resultsSubEl.textContent = 'Please retry or contact our Kathmandu team directly for upcoming group dates.';
      if (mobileResultStat) mobileResultStat.textContent = 'Unavailable';
      if (spotlightEl) spotlightEl.innerHTML = '';
      if (loadMoreWrap) loadMoreWrap.hidden = true;
      feedEl.innerHTML = `
        <div class="fd-empty-state">
          <div class="fd-empty-icon">${ICONS.calendar}</div>
          <h3>Couldn’t load the live departure schedule</h3>
          <p>We couldn’t reach our live departure calendar right now. Please try again or message our team for instant availability.</p>
          <div class="fd-empty-actions">
            <button type="button" class="btn btn-primary" data-action="retry-load">Try Again</button>
            <button type="button" class="btn btn-outline open-inquiry-btn" data-trek-title="Fixed Departure Availability Inquiry">Request Private Date</button>
          </div>
        </div>`;
      return;
    }

    const filtered = sortRows(allDepartures.filter((row) => matchesFacet(row, null)));
    const total = filtered.length;
    const visible = filtered.slice(0, state.visibleLimit);

    // Update results heading & mobile stat
    if (resultsTitleEl) {
      if (state.selectedTreks.size === 1) {
        const trek = trekBySlug.get(Array.from(state.selectedTreks)[0]);
        resultsTitleEl.textContent = `${trek ? trek.title : 'Selected Package'} — ${total} Departure${total === 1 ? '' : 's'}`;
      } else {
        resultsTitleEl.textContent = `Showing ${total} Upcoming Departure${total === 1 ? '' : 's'}`;
      }
    }
    if (resultsSubEl) {
      if (allDepartures.length === 0) {
        resultsSubEl.textContent = 'No group dates are currently published. Private custom departures operate every day of the year.';
      } else if (total > 0) {
        resultsSubEl.textContent = 'Live departure dates synced directly from our Kathmandu operations calendar. Past dates expire automatically.';
      } else {
        resultsSubEl.textContent = 'No departures matched this exact combination of filters.';
      }
    }
    if (mobileResultStat) {
      mobileResultStat.textContent = `${total} departure${total === 1 ? '' : 's'}`;
    }
    if (mobileApplyBtn) {
      mobileApplyBtn.textContent = `Show ${total} Departure${total === 1 ? '' : 's'}`;
    }

    renderSpotlight(total);

    if (allDepartures.length === 0) {
      feedEl.innerHTML = `
        <div class="fd-empty-state">
          <div class="fd-empty-icon">${ICONS.calendar}</div>
          <h3>No scheduled group departures yet</h3>
          <p>Our Kathmandu team is updating the upcoming group calendar. You can still start any Nepal trek or tour privately on your exact dates.</p>
          <div class="fd-empty-actions">
            <button type="button" class="btn btn-primary open-inquiry-btn" data-trek-title="Custom Private Departure">Request Private Date</button>
            <a href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">Chat on WhatsApp</a>
          </div>
        </div>`;
      if (loadMoreWrap) loadMoreWrap.hidden = true;
      return;
    }

    if (total === 0) {
      feedEl.innerHTML = `
        <div class="fd-empty-state">
          <div class="fd-empty-icon">${ICONS.searchEmpty}</div>
          <h3>No matching fixed departures found</h3>
          <p>Try widening your month, region, or package filters — or request a private custom departure on your exact dates.</p>
          <div class="fd-empty-actions">
            <button type="button" class="btn btn-primary" data-action="reset-all">Reset All Filters</button>
            <button type="button" class="btn btn-outline open-inquiry-btn" data-trek-title="Custom Private Departure">Request Private Date</button>
          </div>
        </div>`;
      if (loadMoreWrap) loadMoreWrap.hidden = true;
      return;
    }

    if (state.viewMode === 'table') {
      feedEl.innerHTML = renderTableView(visible);
    } else {
      feedEl.innerHTML = renderCardsGroupedByMonth(visible, filtered);
    }

    if (loadMoreWrap && loadMoreBtn && loadMoreMeta) {
      if (total > visible.length) {
        const remaining = total - visible.length;
        loadMoreWrap.hidden = false;
        loadMoreBtn.textContent = `Show ${Math.min(LOAD_MORE_STEP, remaining)} More Departures`;
        loadMoreMeta.textContent = `Showing ${visible.length} of ${total} matching departures`;
      } else {
        loadMoreWrap.hidden = true;
      }
    }
  }

  function renderAll({ updateUrl = true } = {}) {
    renderPopularPills();
    renderSidebar();
    renderTimeBar();
    renderActiveChips();
    viewBtns.forEach((btn) => {
      const isMatch = btn.getAttribute('data-view') === state.viewMode;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
    if (sortSelect) sortSelect.value = state.sortBy;
    renderFeed();
    if (updateUrl) syncUrl();
  }

  function resetAllFilters() {
    state.selectedTreks.clear();
    state.selectedRegions.clear();
    state.selectedStatuses.clear();
    state.selectedDurations.clear();
    state.selectedDifficulties.clear();
    state.selectedPrices.clear();
    state.selectedYear = 'ALL';
    state.selectedMonth = 'ALL';
    state.packageSearch = '';
    if (searchInput) searchInput.value = '';
    if (searchClearBtn) searchClearBtn.hidden = true;
    state.visibleLimit = INITIAL_VISIBLE;
    renderAll();
  }

  function toggleSetValue(set, value, shouldAdd) {
    if (shouldAdd) set.add(value);
    else set.delete(value);
  }

  function getFacetSet(facet) {
    switch (facet) {
      case 'trek': return state.selectedTreks;
      case 'region': return state.selectedRegions;
      case 'status': return state.selectedStatuses;
      case 'duration': return state.selectedDurations;
      case 'difficulty': return state.selectedDifficulties;
      case 'price': return state.selectedPrices;
      default: return null;
    }
  }

  async function loadLiveDepartures({ silent = false } = {}) {
    if (!silent) {
      loadState = 'loading';
      renderAll({ updateUrl: false });
    }
    try {
      lastFetchMs = Date.now();
      const payload = await fetchLiveDeparturesPayload();
      const hydrated = hydrateCatalogFromPayload(payload);

      catalogPackages = hydrated.packages;
      catalogRegions = hydrated.regions;
      trekBySlug = new Map(
        [...FIXED_DEPARTURE_TREKS, ...catalogPackages].map((p) => [p.slug, p])
      );
      regionByKey = new Map(catalogRegions.map((r) => [r.key, r]));
      allDepartures = hydrated.departures;
      loadState = 'ready';

      ensureMonthStillValid();
      renderAll({ updateUrl: false });
    } catch {
      if (!silent) {
        loadState = 'error';
        allDepartures = [];
        renderAll({ updateUrl: false });
      }
    }
  }

  /* ------------------------------------------------------------------------
     Mobile Filter Drawer Helpers
     ------------------------------------------------------------------------ */
  function openDrawer() {
    sidebarEl.classList.add('is-mobile-open');
    if (backdropEl) backdropEl.classList.add('is-open');
    document.body.classList.add('fd-drawer-lock');
  }

  function closeDrawer() {
    sidebarEl.classList.remove('is-mobile-open');
    if (backdropEl) backdropEl.classList.remove('is-open');
    document.body.classList.remove('fd-drawer-lock');
  }

  /* ------------------------------------------------------------------------
     Event Bindings
     ------------------------------------------------------------------------ */
  sidebarEl.querySelectorAll('.fd-filter-group-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('aria-controls');
      const body = targetId ? document.getElementById(targetId) : null;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      if (body) body.hidden = expanded;
    });
  });

  sidebarEl.addEventListener('change', (e) => {
    const input = e.target.closest('.fd-check-input');
    if (!input) return;
    const facet = input.getAttribute('data-facet');
    const value = input.value;
    const set = getFacetSet(facet);
    if (!set) return;

    toggleSetValue(set, value, input.checked);
    state.visibleLimit = INITIAL_VISIBLE;
    if (facet === 'trek' || facet === 'region') {
      ensureMonthStillValid();
    }
    renderAll();
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      state.packageSearch = searchInput.value;
      if (searchClearBtn) searchClearBtn.hidden = !state.packageSearch;
      renderSidebar();
    });
  }

  if (searchClearBtn && searchInput) {
    searchClearBtn.addEventListener('click', () => {
      state.packageSearch = '';
      searchInput.value = '';
      searchClearBtn.hidden = true;
      renderSidebar();
      searchInput.focus();
    });
  }

  if (toggleAllTreksBtn) {
    toggleAllTreksBtn.addEventListener('click', () => {
      state.showAllPackages = !state.showAllPackages;
      renderSidebar();
    });
  }

  if (sidebarClearBtn) {
    sidebarClearBtn.addEventListener('click', resetAllFilters);
  }

  if (popularPillsEl) {
    popularPillsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.fd-quick-pill');
      if (!btn) return;
      const type = btn.getAttribute('data-pill-type');
      const value = btn.getAttribute('data-pill-value');

      if (type === 'reset') {
        resetAllFilters();
        return;
      }
      if (type === 'trek') {
        const alreadyOnly = state.selectedTreks.size === 1 && state.selectedTreks.has(value);
        state.selectedTreks.clear();
        state.selectedRegions.clear();
        if (!alreadyOnly) {
          state.selectedTreks.add(value);
          state.showAllPackages = true;
        }
        ensureMonthStillValid();
      } else if (type === 'duration') {
        toggleSetValue(state.selectedDurations, value, !state.selectedDurations.has(value));
      } else if (type === 'status') {
        toggleSetValue(state.selectedStatuses, value, !state.selectedStatuses.has(value));
      }
      state.visibleLimit = INITIAL_VISIBLE;
      renderAll();
    });
  }

  if (yearTabsEl) {
    yearTabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.fd-year-btn');
      if (!btn) return;
      state.selectedYear = btn.getAttribute('data-year') || 'ALL';
      state.visibleLimit = INITIAL_VISIBLE;
      ensureMonthStillValid();
      renderAll();
    });
  }

  if (monthTabsEl) {
    monthTabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.fd-month-btn');
      if (!btn) return;
      state.selectedMonth = btn.getAttribute('data-month') || 'ALL';
      state.visibleLimit = INITIAL_VISIBLE;
      renderAll();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      state.sortBy = sortSelect.value;
      renderAll();
    });
  }

  viewBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextView = btn.getAttribute('data-view');
      if (nextView === 'cards' || nextView === 'table') {
        state.viewMode = nextView;
        renderAll();
      }
    });
  });

  document.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('.fd-chip-remove');
    if (removeBtn) {
      const facet = removeBtn.getAttribute('data-remove-facet');
      const value = removeBtn.getAttribute('data-remove-value');
      if (facet === 'year') state.selectedYear = 'ALL';
      else if (facet === 'month') state.selectedMonth = 'ALL';
      else {
        const set = getFacetSet(facet);
        if (set) set.delete(value);
      }
      state.visibleLimit = INITIAL_VISIBLE;
      renderAll();
      return;
    }

    const resetBtn = e.target.closest('[data-action="reset-all"]');
    if (resetBtn) {
      resetAllFilters();
      return;
    }

    const retryBtn = e.target.closest('[data-action="retry-load"]');
    if (retryBtn) {
      loadLiveDepartures({ silent: false });
    }
  });

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      state.visibleLimit += LOAD_MORE_STEP;
      renderFeed();
    });
  }

  if (mobileFilterOpenBtn) mobileFilterOpenBtn.addEventListener('click', openDrawer);
  if (mobileFilterCloseBtn) mobileFilterCloseBtn.addEventListener('click', closeDrawer);
  if (mobileApplyBtn) mobileApplyBtn.addEventListener('click', closeDrawer);
  if (backdropEl) backdropEl.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebarEl.classList.contains('is-mobile-open')) {
      closeDrawer();
    }
  });

  // Auto-refresh live departures when returning to the tab (e.g. right after updating in Admin)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - lastFetchMs >= REFRESH_THROTTLE_MS) {
      loadLiveDepartures({ silent: loadState === 'ready' });
    }
  });

  // Hydrate URL filters & load real departures from live CMS API
  hydrateFromUrl();
  loadLiveDepartures({ silent: false });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initFixedDeparturesPage);
} else {
  initFixedDeparturesPage();
}
