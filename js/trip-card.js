/**
 * Unified Full-Bleed .trip-card Component Renderer & Expandable Details Drawer Handler
 */

const STAR_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
const FIVE_STARS_HTML = Array(5).fill(STAR_SVG).join('');
const CLOCK_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
const PIN_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
const CHECK_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"><polyline points="20 6 9 17 4 12"/></svg>`;
const PLUS_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`;
const CLOSE_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

function escapeAttr(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function sanitizeRichInline(val) {
  const str = String(val ?? '');
  if (!/<[a-z!/]/i.test(str)) return escapeAttr(str);
  return str
    .replace(/<(script|style|iframe|object|embed|form)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/^<p>([\s\S]*)<\/p>$/i, '$1');
}

function normalizeDuration(raw) {
  if (typeof raw === 'number') {
    return `${raw} ${raw === 1 ? 'Day' : 'Days'}`;
  }
  const str = String(raw || '').trim();
  const match = str.match(/^(\d+)\s*(days?|day)$/i);
  if (match) {
    const num = Number(match[1]);
    return `${num} ${num === 1 ? 'Day' : 'Days'}`;
  }
  return str;
}

function formatPrice(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return `$${raw.toLocaleString('en-US')}`;
  }
  const str = String(raw || '').trim();
  if (!str) return '';
  if (str.startsWith('$')) return str;
  const num = Number(str.replace(/[^0-9.]/g, ''));
  return Number.isFinite(num) && num > 0 ? `$${num.toLocaleString('en-US')}` : str;
}

/**
 * Render a unified full-bleed .trip-card element string.
 * @param {Object} item
 * @param {Object} [options]
 * @returns {string}
 */
export function renderTripCard(item, options = {}) {
  const extraClass = options.extraClass ? ` ${options.extraClass}` : '';
  const itineraryLabel = options.itineraryLabel || 'View Full Itinerary →';

  const durationText = normalizeDuration(item.duration);
  const priceText = formatPrice(item.price);
  const safeTitle = escapeAttr(item.title);
  const safeAlt = escapeAttr(item.alt || item.title);
  const safeUrl = escapeAttr(item.url || '#');
  const safeImage = escapeAttr(item.image || '');
  const safeSubregion = escapeAttr(item.subregion || '');
  const safeSummary = sanitizeRichInline(item.summary || 'Unforgettable Himalayan journey with licensed local guides.');

  const tags = Array.isArray(item.tags) ? item.tags : [];
  const highlights = Array.isArray(item.highlights) ? item.highlights : [];
  const reviewsCount = Number(item.reviews ?? 0) || 0;
  const ratingScore = item.rating ? String(item.rating).trim() : '5.0';
  const ratingDisplay = item.ratingText
    ? escapeAttr(item.ratingText)
    : (reviewsCount > 0 ? `${escapeAttr(ratingScore)} · ${reviewsCount} reviews` : `${escapeAttr(ratingScore)} · Verified`);
  const ctaLabel = escapeAttr(item.ctaLabel || 'Inquire Now');

  const primaryStat = item.altitude
    ? `<span>Max: <strong>${escapeAttr(item.altitude)}</strong></span>`
    : item.locationMeta
      ? `<span>Location: <strong>${escapeAttr(item.locationMeta)}</strong></span>`
      : '';

  const difficultyText = item.difficulty
    ? String(item.difficulty).charAt(0).toUpperCase() + String(item.difficulty).slice(1)
    : '';

  const statsItems = [
    primaryStat,
    difficultyText ? `<span>Level: <strong>${escapeAttr(difficultyText)}</strong></span>` : '',
    durationText ? `<span>Duration: <strong>${escapeAttr(durationText)}</strong></span>` : ''
  ].filter(Boolean).join('<span>•</span>');

  const highlightsHTML = highlights.length > 0
    ? `<div class="drawer-highlights">${highlights.map((h) => `<div class="drawer-hl-item">${CHECK_SVG}<span>${escapeAttr(h)}</span></div>`).join('')}</div>`
    : '';

  const idAttr = item.id ? ` data-trek-id="${escapeAttr(item.id)}"` : '';
  const regionAttr = item.region ? ` data-region="${escapeAttr(item.region)}"` : '';
  const extraDataAttrs = options.dataAttrs && typeof options.dataAttrs === 'object'
    ? Object.entries(options.dataAttrs)
        .filter(([k, v]) => k && v !== undefined && v !== null && String(v) !== '')
        .map(([k, v]) => ` data-${k}="${escapeAttr(v)}"`)
        .join('')
    : '';

  return `
    <article class="trip-card${extraClass}"${idAttr}${regionAttr}${extraDataAttrs}>
      <img class="trip-card-bg" src="${safeImage}" alt="${safeAlt}" loading="lazy">
      <div class="trip-card-scrim" aria-hidden="true"></div>

      <div class="trip-card-top">
        <span class="trip-card-pill-light">${CLOCK_SVG}<span>${escapeAttr(durationText)}</span></span>
      </div>

      <div class="trip-card-drawer" aria-hidden="true">
        <div class="drawer-content-stack">
          <div class="drawer-header">
            <div>
              <div class="drawer-title">${safeTitle}</div>
              <div class="drawer-sub">${safeSubregion}</div>
            </div>
            <button type="button" class="drawer-close-btn" aria-label="Close trip details">${CLOSE_SVG}</button>
          </div>

          ${tags.length ? `<div class="drawer-tags">${tags.map((t) => `<span class="drawer-tag-pill">${escapeAttr(t)}</span>`).join('')}</div>` : ''}

          ${statsItems ? `<div class="drawer-stats">${statsItems}</div>` : ''}

          <p class="drawer-summary">${safeSummary}</p>

          ${highlightsHTML}
        </div>

        <div class="drawer-footer-row">
          <span class="drawer-trust-note">${item.badge ? `✓ ${escapeAttr(item.badge)}` : '✓ Licensed Local Operator'}</span>
          <a href="${safeUrl}" class="drawer-itinerary-link">${itineraryLabel}</a>
        </div>
      </div>

      <div class="trip-card-body">
        <div class="trip-card-subregion">${PIN_SVG}<span>${safeSubregion}</span></div>
        <h3 class="trip-card-title">
          <a href="${safeUrl}" class="card-link-title">${safeTitle}</a>
        </h3>

        <div class="trip-card-rating">
          <span class="trip-stars">${FIVE_STARS_HTML}</span>
          <span>${ratingDisplay}</span>
        </div>

        <button type="button" class="trip-details-trigger" aria-expanded="false">
          <span class="trigger-label">Trip highlights &amp; details</span>
          <span class="trip-plus-circle">${PLUS_SVG}</span>
        </button>

        <div class="trip-card-footer">
          <div class="trip-price-wrap">
            <span class="trip-price-label">Starting from</span>
            <span class="trip-price-value">${escapeAttr(priceText)}</span>
          </div>
          <button type="button" class="trip-card-cta open-inquiry-btn" data-trek-title="${safeTitle}">${ctaLabel}</button>
        </div>
      </div>
    </article>
  `;
}

function setCardDrawerState(card, isOpen) {
  if (!card) return;
  card.classList.toggle('is-details-open', isOpen);
  const trigger = card.querySelector('.trip-details-trigger');
  const label = card.querySelector('.trigger-label');
  const drawer = card.querySelector('.trip-card-drawer');

  if (trigger) trigger.setAttribute('aria-expanded', String(isOpen));
  if (label) label.textContent = isOpen ? 'Hide details' : 'Trip highlights & details';
  if (drawer) drawer.setAttribute('aria-hidden', String(!isOpen));
}

/**
 * Bind single delegated handlers for all .trip-card expandable details drawers.
 */
export function initTripCardDrawers() {
  if (window.__nhtTripCardDrawersBound) return;
  window.__nhtTripCardDrawersBound = true;

  document.addEventListener('click', (e) => {
    const triggerBtn = e.target.closest('.trip-details-trigger');
    if (triggerBtn) {
      const card = triggerBtn.closest('.trip-card');
      const nextOpen = !card.classList.contains('is-details-open');
      setCardDrawerState(card, nextOpen);
      return;
    }

    const closeBtn = e.target.closest('.drawer-close-btn');
    if (closeBtn) {
      const card = closeBtn.closest('.trip-card');
      setCardDrawerState(card, false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.trip-card.is-details-open').forEach((card) => {
      setCardDrawerState(card, false);
    });
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTripCardDrawers);
  } else {
    initTripCardDrawers();
  }
}
