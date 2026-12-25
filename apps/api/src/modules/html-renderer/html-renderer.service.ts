import fs from 'node:fs';
import path from 'node:path';
import { PublicationStatus, SeoEntityType } from '@prisma/client';
import { env } from '../../config/env';
import { prisma } from '../../config/prisma';
import { recordActivityLog } from '../../utils/audit';
import { BadRequestError, NotFoundError } from '../../utils/httpError';
import { sanitizeRichHtml } from '../../utils/sanitize';
import { getAdminBlogById } from '../blogs/blogs.service';
import { getAdminTrekById } from '../packages/packages.service';
import { getAdminTourById } from '../tours/tours.service';

export type RenderEntityType = 'trek' | 'tour' | 'blog' | 'page';

export interface RenderHtmlResult {
  entityType: RenderEntityType;
  entityId: string;
  slug: string;
  title: string;
  status: string;
  relativePath: string;
  filename: string;
  html: string;
  byteSize: number;
  canWriteToDisk: boolean;
  writtenToDisk: boolean;
  writtenAbsolutePath: string | null;
  warnings: string[];
}

interface RenderActor {
  actorId: string;
  ipAddress?: string;
  userAgent?: string;
}

const SITE_ORIGIN = 'https://namastehikingtrek.com';

const TREK_REGION_HUB_MAP: Record<string, { slug: string; name: string }> = {
  'everest-region-treks': { slug: 'everest-region-treks/', name: 'Everest Region' },
  'annapurna-region-treks': { slug: 'annapurna-region-treks/', name: 'Annapurna Region' },
  'langtang-region-treks': { slug: 'langtang-region-treks/', name: 'Langtang Region' },
  'manaslu-region-treks': { slug: 'manaslu-region-treks/', name: 'Manaslu Region' },
  'mustang-region-treks': { slug: 'mustang-region-treks/', name: 'Mustang Region' },
  'dolpo-region-treks': { slug: 'dolpo-region-treks/', name: 'Dolpo Region' },
  'kanchenjunga-region-treks': { slug: 'kanchenjunga-region-treks/', name: 'Kanchenjunga Region' },
  'makalu-region-treks': { slug: 'makalu-region-treks/', name: 'Makalu Region' },
  'rolwaling-region-treks': { slug: 'rolwaling-region-treks/', name: 'Rolwaling Region' },
  'ganesh-himal-region-treks': { slug: 'ganesh-himal-region-treks/', name: 'Ganesh Himal Region' },
  'dhaulagiri-far-west-treks': { slug: 'trekking-regions-nepal/', name: 'Nepal Trekking Regions' },
};

export function resolveRepoRoot(): string | null {
  const candidates = [
    process.cwd(),
    path.resolve(process.cwd(), '..'),
    path.resolve(process.cwd(), '../..'),
    path.resolve(__dirname, '../../../..'),
    path.resolve(__dirname, '../../../../..'),
  ];

  for (const dir of candidates) {
    const partialsHeader = path.join(dir, 'partials', 'header.html');
    const indexCss = path.join(dir, 'index.css');
    if (fs.existsSync(partialsHeader) && fs.existsSync(indexCss)) {
      return dir;
    }
  }
  return null;
}

function readRepoFile(repoRoot: string | null, relPath: string): string | null {
  if (!repoRoot) return null;
  const full = path.join(repoRoot, relPath);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
}

function escapeHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(raw: unknown): string {
  return escapeHtml(raw);
}

function formatInlineGuideText(raw: string): string {
  const escaped = escapeHtml(raw);
  return escaped
    .replace(/&lt;strong&gt;([\s\S]*?)&lt;\/strong&gt;/gi, '<strong>$1</strong>')
    .replace(/&lt;em&gt;([\s\S]*?)&lt;\/em&gt;/gi, '<em>$1</em>');
}

function safeJsonLdScript(obj: unknown): string {
  const json = JSON.stringify(obj, null, 2).replace(/<\//g, '<\\/');
  return `<script type="application/ld+json">\n${json}\n</script>`;
}

function resolveAssetUrl(src: string | null | undefined, rootPrefix: string, fallback: string): string {
  const val = String(src || '').trim();
  if (!val) return `${rootPrefix}${fallback}`;
  if (/^https?:\/\//i.test(val) || val.startsWith('/')) return val;
  const cleaned = val.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
  return `${rootPrefix}${cleaned}`;
}

function resolveAbsoluteAssetUrl(src: string | null | undefined, fallbackRel: string): string {
  const val = String(src || '').trim();
  if (!val) return `${SITE_ORIGIN}/${fallbackRel}`;
  if (/^https?:\/\//i.test(val)) return val;
  const cleaned = val.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
  return `${SITE_ORIGIN}/${cleaned}`;
}

function formatPrice(currency: string | undefined, amount: unknown): string {
  const code = (currency || 'USD').toUpperCase();
  const num = Number(amount);
  const symbol = code === 'USD' ? '$' : `${code} `;
  if (!Number.isFinite(num)) return `${symbol}0`;
  return Number.isInteger(num)
    ? `${symbol}${num.toLocaleString('en-US')}`
    : `${symbol}${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDifficulty(raw: string | undefined): string {
  const s = String(raw || 'MODERATE').toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ');
}

function splitParagraphs(text: string): string[] {
  return String(text || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function renderSiteShell(repoRoot: string | null, rootPrefix: string): { headerHtml: string; footerHtml: string } {
  const rawHeader = readRepoFile(repoRoot, 'partials/header.html');
  const rawFooter = readRepoFile(repoRoot, 'partials/footer.html');

  const headerHtml = rawHeader
    ? rawHeader.replaceAll('{{ROOT}}', rootPrefix).trimEnd()
    : `  <header class="main-header">
    <div class="container flex-between">
      <a href="${rootPrefix}index.html" class="logo-brand" aria-label="Namaste Hiking Trek">
        <img src="${rootPrefix}images/logo.png" alt="Namaste Hiking Trek Logo" width="52" height="52">
        <div class="logo-text-group">
          <span class="brand-title">NAMASTE</span>
          <span class="brand-subtitle">HIKING TREK</span>
        </div>
      </a>
      <nav aria-label="Primary Navigation">
        <ul class="nav-menu">
          <li><a href="${rootPrefix}nepal-trekking-packages/" class="nav-link">All Treks</a></li>
          <li><a href="${rootPrefix}nepal-tour-packages/" class="nav-link">Tours</a></li>
          <li><a href="${rootPrefix}blogs.html" class="nav-link">Blog</a></li>
          <li><a href="${rootPrefix}contact.html" class="nav-link">Contact</a></li>
        </ul>
      </nav>
    </div>
  </header>`;

  const footerHtml = rawFooter
    ? rawFooter.replaceAll('{{ROOT}}', rootPrefix).trimEnd()
    : `  <footer class="site-luxury-footer">
    <div class="container" style="padding: 32px 0; text-align: center; color: #94a3b8;">
      <p>&copy; ${new Date().getFullYear()} Namaste Hiking Trek. All rights reserved.</p>
    </div>
  </footer>`;

  return {
    headerHtml: `<!-- SITE_HEADER_START -->\n${headerHtml}\n  <!-- SITE_HEADER_END -->`,
    footerHtml: `<!-- SITE_FOOTER_START -->\n${footerHtml}\n  <!-- SITE_FOOTER_END -->`,
  };
}

function buildFaqCategoryLabel(catKey: string): string {
  const map: Record<string, string> = {
    general: 'General Information',
    permits: 'Permits and Logistic',
    accommodation: 'Accommodation and Food',
    health: 'Health and Safety',
    payments: 'Payments &amp; Extra Costs',
    packing: 'Gear &amp; Packing',
    flights: 'Flights &amp; Transport',
  };
  return map[catKey.toLowerCase()] || escapeHtml(catKey.charAt(0).toUpperCase() + catKey.slice(1));
}

function renderFaqSectionHtml(
  faqs: Array<{ question: string; answer: string; category?: string | null; status?: string }>
): string {
  const published = faqs.filter((f) => (!f.status || f.status === 'PUBLISHED') && f.question?.trim() && f.answer?.trim());
  if (published.length === 0) {
    return `<div class="faq-section-header">
              <h2 class="trek-section-title">Frequently Asked Questions</h2>
            </div>
            <p style="color: var(--color-neutral-600);">Contact our Himalayan travel team for answers to trip-specific questions.</p>`;
  }

  const grouped = new Map<string, Array<{ question: string; answer: string }>>();
  for (const item of published) {
    const key = String(item.category || 'general').toLowerCase();
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push({ question: item.question, answer: item.answer });
  }

  const categories = Array.from(grouped.entries());
  const firstCat = categories[0][0];

  const sidebarButtons = categories
    .map(
      ([catKey], idx) => `<button type="button" class="faq-category-btn${idx === 0 ? ' active' : ''}" data-faq-cat="${escapeAttr(catKey)}">
                  <span>${buildFaqCategoryLabel(catKey)}</span>
                </button>`
    )
    .join('\n                ');

  const panelsHtml = categories
    .map(([catKey, items], idx) => {
      const itemsHtml = items
        .map(
          (f) => `                  <div class="faq-item">
                    <button type="button" class="faq-question">
                      <span>${escapeHtml(f.question)}</span>
                      <span class="faq-icon">+</span>
                    </button>
                    <div class="faq-answer">
                      <p>${escapeHtml(f.answer)}</p>
                    </div>
                  </div>`
        )
        .join('\n');
      return `                <div class="faq-category-panel${idx === 0 ? ' active' : ''}" data-faq-panel="${escapeAttr(catKey)}">
${itemsHtml}
                </div>`;
    })
    .join('\n');

  return `<div class="faq-section-header">
              <h2 class="trek-section-title">Frequently Asked Questions</h2>
            </div>
            <div class="faq-layout-grid">
              <aside class="faq-categories-sidebar">
                ${sidebarButtons}
              </aside>
              <div class="faq-main-panel">
                <div class="faq-panel-header">
                  <div class="faq-active-category-title" id="faq-current-category-title">${buildFaqCategoryLabel(firstCat)}</div>
                  <button type="button" class="faq-expand-all-btn" id="faq-expand-all-btn">Expand All</button>
                </div>
${panelsHtml}
              </div>
            </div>`;
}

function renderGalleryCollageHtml(
  gallery: Array<{ src: string; alt: string }>,
  badgeTitle: string,
  badgeSubtitle: string
): string {
  const fallback = { src: '../../images/hero-himalayas.jpg', alt: 'Himalayan mountain scenery' };
  const list = gallery.length > 0 ? gallery : [fallback];
  const at = (i: number) => list[i] || list[0];

  return `<div class="trek-gallery-collage">
        <div class="trek-gallery-main">
          <img src="${escapeAttr(at(0).src)}" alt="${escapeAttr(at(0).alt)}">
          <div class="trek-gallery-badge">
            <div class="trek-gallery-badge-icon" style="background: #00af87; display: flex; align-items: center; justify-content: center;">
              <svg class="icon-svg icon-sm icon-svg-fill" style="stroke: none; fill: white;" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
            </div>
            <div class="trek-gallery-badge-text">
              <span>${escapeHtml(badgeTitle)}</span>
              <span>${escapeHtml(badgeSubtitle)}</span>
            </div>
          </div>
        </div>
        <div class="trek-gallery-sub"><img src="${escapeAttr(at(1).src)}" alt="${escapeAttr(at(1).alt)}"></div>
        <div class="trek-gallery-sub trek-gallery-sub-top-right">
          <img src="${escapeAttr(at(2).src)}" alt="${escapeAttr(at(2).alt)}">
          <button type="button" class="trek-gallery-see-all-btn"><span>See all photos</span></button>
        </div>
        <div class="trek-gallery-sub"><img src="${escapeAttr(at(3).src)}" alt="${escapeAttr(at(3).alt)}"></div>
        <div class="trek-gallery-sub trek-gallery-sub-bottom-right"><img src="${escapeAttr(at(4).src)}" alt="${escapeAttr(at(4).alt)}"></div>
      </div>`;
}

function renderTripFactsGridHtml(facts: Array<{ label: string; value: string }>): string {
  const iconSvg =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';

  return facts
    .map(
      (f) => `          <div class="trip-fact-item">
            <div style="width: 42px; height: 42px; background: #e6f7f0; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              ${iconSvg}
            </div>
            <div style="display: flex; flex-direction: column;">
              <span style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--color-neutral-500); font-weight: 700;">${escapeHtml(f.label)}</span>
              <span style="font-size: 1.05rem; color: var(--color-neutral-800); font-weight: 600;">${escapeHtml(f.value)}</span>
            </div>
          </div>`
    )
    .join('\n');
}

function renderHighlightsAndWhyBookHtml(
  highlights: string[],
  highlightsTitle: string,
  highlightsIntro: string,
  whyBookTitle: string,
  whyBookIntro: string,
  whyBookCards: Array<{ title: string; description: string }>
): string {
  let out = '';

  if (highlights.length > 0) {
    const introHtml = splitParagraphs(highlightsIntro)
      .map((p) => `<p class="ebc-highlights-intro-p">${escapeHtml(p)}</p>`)
      .join('\n');
    const cardsHtml = highlights
      .map((raw) => {
        const colonIdx = raw.indexOf(':');
        const hasTitle = colonIdx > 0 && colonIdx <= 125;
        const cardTitle = hasTitle ? raw.slice(0, colonIdx).trim() : raw.trim();
        const body = hasTitle ? raw.slice(colonIdx + 1).trim() : '';
        return `<div class="ebc-highlight-card">
                  <div class="ebc-highlight-top">
                    <div class="ebc-highlight-icon-box">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <h3 class="ebc-highlight-card-title">${escapeHtml(cardTitle)}</h3>
                  </div>
                  ${body ? `<p class="ebc-highlight-body">${escapeHtml(body)}</p>` : ''}
                </div>`;
      })
      .join('\n');

    out += `<div class="ebc-highlights-section">
              <div class="ebc-highlights-header">
                <h2 class="ebc-highlights-title">${escapeHtml(highlightsTitle)}</h2>
              </div>
              ${introHtml}
              <div class="ebc-highlights-grid">
                ${cardsHtml}
              </div>
            </div>`;
  }

  if (whyBookCards.length > 0) {
    const wbIntroHtml = splitParagraphs(whyBookIntro)
      .map((p) => `<p style="color: var(--color-neutral-600); line-height: 1.7; margin-bottom: 14px;">${escapeHtml(p)}</p>`)
      .join('\n');
    const wbCardsHtml = whyBookCards
      .map(
        (c) => `<div class="why-book-card">
                  <h3 class="why-book-card-title">${escapeHtml(c.title)}</h3>
                  <p class="why-book-card-text">${escapeHtml(c.description)}</p>
                </div>`
      )
      .join('\n');

    out += `<div class="why-book-container">
              <h2 class="why-book-title">${escapeHtml(whyBookTitle)}</h2>
              ${wbIntroHtml}
              <div class="why-book-grid">
                ${wbCardsHtml}
              </div>
            </div>`;
  }

  return out;
}

function renderIncludesSectionHtml(
  title: string,
  inclusions: string[],
  exclusions: string[],
  includesHeading: string,
  includesLeadText: string,
  excludesHeading: string
): string {
  const renderCards = (items: string[], isExclude: boolean) =>
    items
      .map(
        (item) => `<div class="inc-exc-card${isExclude ? ' exclude-card' : ''}">
                  <div class="inc-exc-icon-box">
                    ${
                      isExclude
                        ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'
                        : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-copper-orange)" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="16 10 11 15 8 12"/></svg>'
                    }
                  </div>
                  <div class="inc-exc-card-content">
                    <div class="inc-exc-card-title">${escapeHtml(item)}</div>
                  </div>
                </div>`
      )
      .join('\n');

  return `<div class="inc-exc-container">
              <div class="inc-exc-section-title-wrapper">
                <h2 class="inc-exc-section-title">${escapeHtml(includesHeading || `What's Included in ${title}?`)}</h2>
                <div style="width: 48px; height: 4px; background: var(--color-copper-orange); border-radius: 2px; margin-top: 8px;"></div>
              </div>
              ${includesLeadText ? `<p class="inc-exc-lead-text" style="font-size: 1rem; color: var(--color-neutral-600); line-height: 1.6; margin: 0 0 24px 0;">${escapeHtml(includesLeadText)}</p>` : ''}
              <div class="inc-exc-grid">
                ${renderCards(inclusions, false)}
              </div>

              <div class="inc-exc-section-title-wrapper" style="margin-top: 10px;">
                <h2 class="inc-exc-section-title">${escapeHtml(excludesHeading || `What's Excluded from ${title}?`)}</h2>
                <div style="width: 48px; height: 4px; background: var(--color-copper-orange); border-radius: 2px; margin-top: 8px;"></div>
              </div>
              <div class="inc-exc-grid">
                ${renderCards(exclusions, true)}
              </div>
            </div>`;
}

function renderItineraryHtml(
  heading: string,
  intro: string,
  itineraries: Array<{
    dayNumber: number;
    title: string;
    description: string;
    maxAltitudeM?: number | null;
    walkingHours?: string | null;
    accommodation?: string | null;
    meals?: string | null;
  }>,
  dayExtras: Record<string, { overnight?: string; elevationChange?: string; routeHighlight?: string; photos?: Array<{ src: string; alt: string }> }>
): string {
  const cards = itineraries
    .map((day, idx) => {
      const extra = dayExtras[String(day.dayNumber)] || {};
      const metrics: string[] = [];
      if (day.maxAltitudeM) metrics.push(`Max Altitude: ${day.maxAltitudeM.toLocaleString('en-US')} m`);
      if (day.walkingHours) metrics.push(`Duration: ${day.walkingHours}`);
      if (day.accommodation) metrics.push(`Stay: ${day.accommodation}`);
      if (day.meals) metrics.push(`Meals: ${day.meals}`);
      if (extra.overnight) metrics.push(`Overnight: ${extra.overnight}`);
      if (extra.elevationChange) metrics.push(`Elevation: ${extra.elevationChange}`);

      const photosHtml =
        Array.isArray(extra.photos) && extra.photos.length > 0
          ? `<div class="itinerary-day-photos" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; margin-top: 14px;">
              ${extra.photos
                .map((p) => `<img src="${escapeAttr(resolveAssetUrl(p.src, '../../', 'images/hero-himalayas.jpg'))}" alt="${escapeAttr(p.alt || day.title)}" loading="lazy" style="width: 100%; height: 120px; object-fit: cover; border-radius: 8px;">`)
                .join('')}
            </div>`
          : '';

      const parasHtml = splitParagraphs(day.description)
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join('\n');

      return `<div class="itinerary-card${idx === 0 ? ' active' : ''}">
                <div class="itinerary-header">
                  <div class="itinerary-header-left">
                    <h4 class="itinerary-day-title-new"><span class="day-label">Day ${day.dayNumber}:</span> ${escapeHtml(day.title)}</h4>
                    ${metrics.length > 0 ? `<p class="itinerary-day-subtitle-new">${escapeHtml(metrics.join(' · '))}</p>` : ''}
                  </div>
                  <div class="itinerary-header-right">
                    <div class="itinerary-toggle-btn-new">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                    </div>
                  </div>
                </div>
                <div class="itinerary-content">
                  <div class="itinerary-content-inner">
                    ${extra.routeHighlight ? `<p><strong>Route Highlight:</strong> ${escapeHtml(extra.routeHighlight)}</p>` : ''}
                    ${parasHtml}
                    ${photosHtml}
                  </div>
                </div>
              </div>`;
    })
    .join('\n');

  return `<div class="itinerary-header-bar" style="display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; margin-bottom: 18px;">
              <div>
                <h2 class="trek-section-title" style="margin-bottom: 4px;">${escapeHtml(heading)}</h2>
                ${intro ? `<p style="color: var(--color-neutral-600); margin: 0;">${escapeHtml(intro)}</p>` : ''}
              </div>
              <button type="button" id="toggle-all-itinerary" class="btn btn-secondary">Expand All Days</button>
            </div>
            <div class="itinerary-timeline">
              ${cards}
            </div>`;
}

function renderSidebarHtml(params: {
  title: string;
  priceText: string;
  durationLabel: string;
  ribbonText: string;
  discountTiers: Array<{ label: string; priceText: string; isBest?: boolean }>;
  bullets: string[];
  whatsappNumber: string;
}): string {
  const tiers = params.discountTiers.length
    ? params.discountTiers
    : [{ label: 'Standard Rate', priceText: `${params.priceText} / person`, isBest: true }];

  const tiersHtml = tiers
    .map(
      (t, i) => `<div style="display: flex; justify-content: space-between; padding: 4px 0;${i < tiers.length - 1 ? ' border-bottom: 1px solid #E2E8F0;' : ''}">
                  <span style="color: #64748B;">${escapeHtml(t.label)}</span>
                  <strong style="color: ${t.isBest || i === tiers.length - 1 ? '#047857' : '#0F172A'};">${escapeHtml(t.priceText)}</strong>
                </div>`
    )
    .join('\n');

  const bullets = params.bullets.length
    ? params.bullets
    : [
        'Trek Leading by well trained Team',
        'Hassle-Free & Instant Booking',
        '100% Customers Satisfaction',
        'Reasonable Price & Best Service',
        'No Hidden Cost & Secure Payment',
      ];

  const bulletsHtml = bullets
    .map(
      (b) => `<li style="display: flex; align-items: center; gap: 10px; font-size: 0.9rem; font-weight: 600; color: #334155;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="#008060" style="flex-shrink: 0;"><path d="M12 2l2.4 7.2L21.6 12l-7.2 2.4L12 21.6l-2.4-7.2L2.4 12l7.2-2.4z"/></svg>
                  <span>${escapeHtml(b)}</span>
                </li>`
    )
    .join('\n');

  const cleanWa = params.whatsappNumber.replace(/[^\d]/g, '') || '9779849009919';

  return `<div style="position: absolute; top: 18px; right: 0; background: #0f172a; color: #FFFFFF; font-size: 0.72rem; font-weight: 800; padding: 5px 14px; border-radius: 4px 0 0 4px; text-transform: uppercase; letter-spacing: 0.05em;">
                ${escapeHtml(params.ribbonText)}
              </div>
              <span style="font-size: 0.75rem; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 4px;">FROM</span>
              <div style="display: flex; align-items: baseline; gap: 6px; margin-bottom: 16px; flex-wrap: wrap;">
                <span style="font-size: 2.5rem; font-weight: 800; color: #0F172A; line-height: 1;">${escapeHtml(params.priceText)}</span>
                <span style="font-size: 0.92rem; color: #64748B; font-weight: 500;">/ person</span>
                <a href="#section-itinerary" style="font-size: 0.92rem; color: #475569; font-weight: 600; text-decoration: underline; margin-left: 4px;">${escapeHtml(params.durationLabel)}</a>
              </div>
              <div class="group-discount-content" style="margin-bottom: 18px; background: #F8FAFC; border-radius: 10px; padding: 12px; font-size: 0.85rem; border: 1px solid #E2E8F0;">
                ${tiersHtml}
              </div>
              <button class="btn open-inquiry-btn" data-trek-title="${escapeAttr(params.title)}" style="width: 100%; padding: 14px; background: #008060; color: #FFFFFF; border: none; border-radius: 50px; font-size: 1.05rem; font-weight: 800; cursor: pointer; margin-bottom: 12px;">
                Book Now
              </button>
              <button class="btn open-inquiry-btn" data-trek-title="${escapeAttr(params.title)}" style="width: 100%; padding: 12px; background: #FFFFFF; color: #0F172A; border: 1px solid #CBD5E1; border-radius: 50px; font-size: 0.98rem; font-weight: 700; cursor: pointer; margin-bottom: 22px;">
                Make an Enquiry
              </button>
              <ul style="list-style: none; padding: 0; margin: 0 0 20px 0; display: flex; flex-direction: column; gap: 11px;">
                ${bulletsHtml}
              </ul>
              <div style="border-top: 1px dashed #CBD5E1; padding-top: 18px; display: flex; align-items: center; justify-content: space-between;">
                <div>
                  <span style="font-size: 0.72rem; font-weight: 800; color: #64748B; text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 2px;">INSTANT HELP</span>
                  <strong style="font-size: 1.05rem; font-weight: 800; color: #0F172A;">Call or WhatsApp</strong>
                </div>
                <div style="display: flex; align-items: center; gap: 10px;">
                  <a href="https://wa.me/${escapeAttr(cleanWa)}" target="_blank" rel="noopener" aria-label="WhatsApp Us" style="padding: 8px 14px; border-radius: 999px; background: #25D366; color: #FFFFFF; font-weight: 700; font-size: 0.82rem; text-decoration: none;">WhatsApp</a>
                </div>
              </div>`;
}

function applyRobotsMeta(templateHtml: string, isPublished: boolean, customDirective?: string | null): string {
  const robots = isPublished
    ? customDirective?.trim() || 'index, follow'
    : 'noindex, nofollow, noarchive, nosnippet, noimageindex';
  return templateHtml
    .replace(
      /<meta\s+name=["']robots["']\s+content=["'][^"']*["']\s*\/?>/i,
      `<meta name="robots" content="${escapeAttr(robots)}">`
    )
    .replace(
      /<meta\s+name=["']googlebot["']\s+content=["'][^"']*["']\s*\/?>/i,
      `<meta name="googlebot" content="${escapeAttr(robots)}">`
    );
}

function buildFallbackPackageTemplate(isTour: boolean): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="robots" content="noindex, nofollow">
  <meta name="googlebot" content="noindex, nofollow">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{SEO_TITLE}}</title>
  <meta name="description" content="{{SEO_DESCRIPTION}}">
  <link rel="canonical" href="{{CANONICAL_URL}}" />
  <meta property="og:type" content="{{OG_TYPE}}">
  <meta property="og:url" content="{{OG_URL}}">
  <meta property="og:title" content="{{OG_TITLE}}">
  <meta property="og:description" content="{{OG_DESCRIPTION}}">
  <meta property="og:image" content="{{OG_IMAGE}}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{{TWITTER_TITLE}}">
  <meta name="twitter:description" content="{{TWITTER_DESCRIPTION}}">
  <meta name="twitter:image" content="{{TWITTER_IMAGE}}">
  {{JSON_LD}}
  <link rel="stylesheet" href="../../index.css?v=36">
</head>
<body>
  {{SITE_HEADER}}
  <main>
    <article itemscope itemtype="https://schema.org/TouristTrip">
      <section style="padding: 30px 0 10px 0; background: var(--color-neutral-50);">
        <div class="container">
          {{REGION_BREADCRUMB_HTML}}
          <a href="../../{{REGION_HUB_SLUG}}" class="pill pill-copper">{{HERO_REGION_PILL}}</a>
          <h1 class="trek-hero-title">{{HERO_TITLE}}</h1>
          <div class="trek-intro-text">{{HERO_INTRO_HTML}}</div>
        </div>
      </section>
      <div class="container" style="margin-bottom: 24px;">{{HERO_GALLERY_HTML}}</div>
      <div class="container" style="margin-bottom: 30px;"><div class="trek-facts-grid">{{TRIP_FACTS_HTML}}</div></div>
      <section class="section-padding" data-trek-details-wrapper data-trek-key="{{TREK_KEY}}">
        <div class="container trek-detail-layout" style="display: grid; grid-template-columns: 2.2fr 1fr; gap: 40px;">
          <div style="min-width: 0;">
            <section id="section-overview" class="trek-detail-section">{{OVERVIEW_SECTION_HTML}}</section>
            <section id="section-itinerary" class="trek-detail-section">{{ITINERARY_SECTION_HTML}}</section>
            {{CUSTOM_TRIP_CTA_HTML}}
            <section id="section-includes" class="trek-detail-section">{{INCLUDES_SECTION_HTML}}</section>
            <section id="section-dates" class="trek-detail-section">{{DATES_SECTION_HTML}}</section>
            <section id="section-packing" class="trek-detail-section">{{PACKING_SECTION_HTML}}</section>
            <section id="section-details" class="trek-detail-section">{{DETAILS_SECTION_HTML}}</section>
            <section id="section-altitude-profile" class="trek-detail-section">
              <h2 class="details-main-title">{{ALTITUDE_TITLE}}</h2>
              <div id="altitude-chart-wrapper" data-trek-key="{{ALTITUDE_KEY}}"></div>
              {{ALTITUDE_ROUTE_INFO_HTML}}
            </section>
            <section id="section-weather" class="trek-detail-section">
              <h2 class="details-main-title">{{WEATHER_TITLE}}</h2>
              <div id="weather-chart-wrapper" data-trek-key="{{WEATHER_KEY}}"></div>
            </section>
            <section id="section-map" class="trek-detail-section">
              <h2 class="details-main-title">{{MAP_TITLE}}</h2>
              <img src="{{MAP_IMAGE_SRC}}" alt="{{MAP_IMAGE_ALT}}" style="width:100%;height:auto;">
            </section>
            <section id="section-reviews" class="trek-detail-section">{{REVIEWS_SECTION_HTML}}</section>
            <section id="section-faqs" class="trek-detail-section">{{FAQS_SECTION_HTML}}</section>
          </div>
          <div>
            <div id="sidebar-booking-card" class="sidebar-booking-card">{{SIDEBAR_CARD_HTML}}</div>
          </div>
        </div>
      </section>
    </article>
  </main>
  <section class="you-might-like-section">{{YML_SECTION_HTML}}</section>
  {{SITE_FOOTER}}
  <a href="#sidebar-booking-card" class="mobile-book-cta" aria-label="{{MOBILE_CTA_ARIA}}">${isTour ? 'Book This Tour' : 'Book This Trek'} — From {{MOBILE_CTA_PRICE}}</a>
</body>
</html>`;
}

async function renderTrekPackageHtml(id: string, repoRoot: string | null): Promise<Omit<RenderHtmlResult, 'writtenToDisk' | 'writtenAbsolutePath'>> {
  const trek = await getAdminTrekById(id);
  const warnings: string[] = [];
  const sections = (trek.sectionsData && typeof trek.sectionsData === 'object' ? trek.sectionsData : {}) as Record<string, any>;
  const rootPrefix = '../../';
  const { headerHtml, footerHtml } = renderSiteShell(repoRoot, rootPrefix);

  const templateRaw = readRepoFile(repoRoot, 'partials/trek-template.html') || buildFallbackPackageTemplate(false);
  if (!repoRoot) {
    warnings.push('Static partials directory not mounted; rendered with embedded fallback template.');
  }

  const regionSlug = trek.region?.slug || 'trekking-regions-nepal';
  const regionMeta = TREK_REGION_HUB_MAP[regionSlug] || {
    slug: regionSlug.endsWith('/') ? regionSlug : `${regionSlug}/`,
    name: trek.region?.name || 'Nepal Trekking Regions',
  };

  const priceText = formatPrice(trek.currency, trek.priceAmount);
  const seoTitle = trek.seo?.metaTitle || `${trek.title} (${trek.durationDays} Days) — Namaste Hiking Trek`;
  const seoDescription = trek.seo?.metaDescription || trek.shortDescription || trek.title;
  const canonicalUrl = trek.seo?.canonicalUrl || `${SITE_ORIGIN}/treks/${trek.slug}/`;
  const firstGallery =
    sections.hero?.galleryUrls?.[0]?.src ||
    trek.galleryImages?.[0]?.mediaAsset?.secureUrl ||
    trek.featuredImage?.secureUrl;
  const ogImage = resolveAbsoluteAssetUrl(trek.seo?.ogImage?.secureUrl || firstGallery, 'images/hero-himalayas.jpg');

  const jsonLdHtml = trek.seo?.structuredDataJson
    ? safeJsonLdScript(trek.seo.structuredDataJson)
    : safeJsonLdScript({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'TouristTrip',
            '@id': `${canonicalUrl}#trip`,
            name: trek.title,
            description: seoDescription,
            offers: {
              '@type': 'Offer',
              price: String(trek.priceAmount),
              priceCurrency: trek.currency || 'USD',
              availability: 'https://schema.org/InStock',
              url: canonicalUrl,
            },
            provider: {
              '@type': 'TravelAgency',
              name: 'Namaste Hiking Trek',
              url: SITE_ORIGIN,
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
              { '@type': 'ListItem', position: 2, name: regionMeta.name, item: `${SITE_ORIGIN}/${regionMeta.slug}` },
              { '@type': 'ListItem', position: 3, name: trek.title, item: canonicalUrl },
            ],
          },
        ],
      });

  const galleryList: Array<{ src: string; alt: string }> = Array.isArray(sections.hero?.galleryUrls) && sections.hero.galleryUrls.length > 0
    ? sections.hero.galleryUrls.map((g: any) => ({
        src: resolveAssetUrl(g.src, rootPrefix, 'images/hero-himalayas.jpg'),
        alt: g.alt || trek.title,
      }))
    : (trek.galleryImages || []).map((gi) => ({
        src: resolveAssetUrl(gi.mediaAsset?.secureUrl, rootPrefix, 'images/hero-himalayas.jpg'),
        alt: gi.mediaAsset?.altText || gi.caption || trek.title,
      }));

  if (galleryList.length === 0 && trek.featuredImage?.secureUrl) {
    galleryList.push({
      src: resolveAssetUrl(trek.featuredImage.secureUrl, rootPrefix, 'images/hero-himalayas.jpg'),
      alt: trek.featuredImage.altText || trek.title,
    });
  }

  const introMore = String(sections.hero?.introMoreText || '').trim();
  const heroIntroHtml = introMore
    ? `${escapeHtml(trek.shortDescription)}
          <span data-intro-more style="display: none;"> ${escapeHtml(introMore)}</span>
          <button type="button" data-intro-toggle style="background: none; border: none; color: #047857; font-weight: 700; font-size: 1.05rem; cursor: pointer; padding: 0; margin-left: 6px;">Learn more →</button>`
    : escapeHtml(trek.shortDescription);

  const tripFactsHtml = renderTripFactsGridHtml([
    { label: 'Duration', value: `${trek.durationDays} days` },
    { label: 'Difficulty', value: formatDifficulty(trek.difficulty) },
    { label: 'Max Altitude', value: trek.maxAltitudeM ? `${trek.maxAltitudeM.toLocaleString('en-US')} m` : 'Varies' },
    { label: 'Destination', value: sections.tripFactsExtra?.destinationLabel || 'Nepal' },
    { label: 'Activity', value: sections.tripFactsExtra?.activityLabel || 'Trekking' },
    { label: 'Region', value: sections.tripFactsExtra?.trekRegion || trek.region?.name || 'Nepal Himalaya' },
    { label: 'Accommodation', value: trek.accommodation || 'Teahouses & Hotels' },
    { label: 'Transport', value: trek.transportation || 'Private Vehicle / Flight' },
    { label: 'Meals', value: trek.meals || 'Breakfast, Lunch & Dinner' },
    { label: 'Season', value: trek.bestSeason || 'Spring & Autumn' },
    { label: 'Trek Starts', value: trek.startPoint || 'Kathmandu' },
    { label: 'Trek Ends', value: trek.endPoint || 'Kathmandu' },
    { label: 'Group Size', value: trek.groupSize || '1–12 persons' },
    { label: 'Starts / Ends', value: `${sections.tripFactsExtra?.packageStartPoint || 'Kathmandu'} / ${sections.tripFactsExtra?.packageEndPoint || 'Kathmandu'}` },
  ]);

  const overviewHeading = sections.overview?.overviewHeading || 'Trek Overview';
  const overviewParas = splitParagraphs(trek.fullDescription)
    .map((p) => `<p style="color: var(--color-neutral-700); line-height: 1.75; margin-bottom: 14px;">${escapeHtml(p)}</p>`)
    .join('\n');
  const expertCtaHtml = `<div class="trek-expert-cta-card">
              <div>
                <h3 class="trek-expert-cta-title">${escapeHtml(sections.overview?.expertCtaTitle || 'Want to know more about this trek?')}</h3>
                <p class="trek-expert-cta-sub">${escapeHtml(sections.overview?.expertCtaSubtitle || 'Chat with us — real trekking experts, not bots.')}</p>
              </div>
              <span class="trek-expert-status">${escapeHtml(sections.overview?.expertCtaStatus || 'Replies within 6–7 hours')}</span>
            </div>`;
  const highlightsAndWhy = renderHighlightsAndWhyBookHtml(
    (trek.highlights || []).map((h) => h.content),
    sections.overview?.highlightsTitle || `Highlights of ${trek.title}`,
    sections.overview?.highlightsIntro || '',
    sections.overview?.whyBookTitle || `Why Book ${trek.title} with Namaste Hiking Trek?`,
    sections.overview?.whyBookIntro || '',
    Array.isArray(sections.overview?.whyBookCards) ? sections.overview.whyBookCards : []
  );
  const overviewSectionHtml = `<h2 class="trek-section-title">${escapeHtml(overviewHeading)}</h2>\n${overviewParas}\n${expertCtaHtml}\n${highlightsAndWhy}`;

  const itinerarySectionHtml = renderItineraryHtml(
    sections.itinerary?.heading || `${trek.title} — Day-by-Day Itinerary`,
    sections.itinerary?.intro || '',
    trek.itineraries || [],
    sections.itinerary?.dayExtras || {}
  );

  const customTripCtaHtml = `<div class="custom-trip-cta-card">
            <h3>Want a Custom ${escapeHtml(trek.title)} Itinerary?</h3>
            <p>Adjust pacing, add acclimatization days, or upgrade lodges with our Kathmandu expedition planners.</p>
            <a href="../../custom-plan.html" class="btn btn-primary">Customize This Trek</a>
          </div>`;

  const includesSectionHtml = renderIncludesSectionHtml(
    trek.title,
    (trek.inclusions || []).map((i) => i.content),
    (trek.exclusions || []).map((x) => x.content),
    sections.includesExcludes?.includesHeading || '',
    sections.includesExcludes?.includesLeadText || '',
    sections.includesExcludes?.excludesHeading || ''
  );

  const departures = Array.isArray(sections.bookingDates?.departures) ? sections.bookingDates.departures : [];
  const departuresRows = departures.length
    ? departures
        .map(
          (d: any) => `<tr>
                    <td>${escapeHtml(d.startDate)}</td>
                    <td>${escapeHtml(d.endDate)}</td>
                    <td>${escapeHtml(d.spotsLeft || 'Available')}</td>
                    <td>${escapeHtml(d.status || 'Guaranteed')}</td>
                    <td><strong>${escapeHtml(d.price || priceText)}</strong></td>
                  </tr>`
        )
        .join('\n')
    : `<tr><td colspan="5">Flexible daily &amp; custom group departures available year-round.</td></tr>`;

  const datesSectionHtml = `<div class="dates-group-view">
              <h2 class="trek-section-title">${escapeHtml(sections.bookingDates?.heading || 'Dates & Availability')}</h2>
              <p class="private-dates-desc" style="color: var(--color-neutral-600); margin-bottom: 18px;">${escapeHtml(
                sections.bookingDates?.intro || sections.bookingDates?.privateNote || `Guaranteed group departures and private dates for ${trek.title}.`
              )}</p>
              <div id="dual-calendar-mount" data-duration="${trek.durationDays}"></div>
              <table class="cms-table" style="width: 100%; border-collapse: collapse; margin-top: 12px;">
                <thead><tr><th>Start Date</th><th>End Date</th><th>Availability</th><th>Status</th><th>Price</th></tr></thead>
                <tbody>${departuresRows}</tbody>
              </table>
            </div>`;

  const packingCats = Array.isArray(sections.packingList?.categories) ? sections.packingList.categories : [];
  const totalGear = packingCats.reduce((acc: number, c: any) => acc + (Array.isArray(c.items) ? c.items.length : 0), 0);
  const packingCatsHtml = packingCats
    .map(
      (cat: any, cIdx: number) => `<div class="gear-section">
              <h3 class="gear-section-title">${escapeHtml(cat.category)}</h3>
              <div class="gear-grid">
                ${(Array.isArray(cat.items) ? cat.items : [])
                  .map(
                    (item: string, iIdx: number) => `<div class="gear-item-row">
                  <input type="checkbox" id="gear-${cIdx}-${iIdx}" class="gear-item-checkbox">
                  <label for="gear-${cIdx}-${iIdx}" class="gear-item-label">${escapeHtml(item)}</label>
                </div>`
                  )
                  .join('\n')}
              </div>
            </div>`
    )
    .join('\n');

  const packingSectionHtml = `<h2 class="trek-section-title">${escapeHtml(sections.packingList?.heading || 'Packing List & Gear')}</h2>
            <p style="color: var(--color-neutral-600); margin-bottom: 16px;">${escapeHtml(sections.packingList?.intro || '')} (Total items: ${totalGear})</p>
            ${packingCatsHtml}
            ${sections.packingList?.bottomNote ? `<p style="color: var(--color-neutral-600); margin-top: 16px;">${escapeHtml(sections.packingList.bottomNote)}</p>` : ''}`;

  const topics = Array.isArray(sections.practicalDetails?.topics) ? sections.practicalDetails.topics : [];
  const topicCardsHtml = topics
    .map((t: any, idx: number) => {
      const paras = splitParagraphs(String(t.content || ''))
        .map((block) => {
          const h5 = block.match(/^<h5>([\s\S]*?)<\/h5>$/i);
          if (h5) return `<h5>${formatInlineGuideText(h5[1])}</h5>`;
          return `<p>${formatInlineGuideText(block)}</p>`;
        })
        .join('\n');
      return `<div class="detail-accordion-card" id="${escapeAttr(t.id || `guide-${idx + 1}`)}">
                  <div class="detail-accordion-header">
                    <h3>${escapeHtml(t.title)}</h3>
                  </div>
                  <div class="detail-accordion-body">${paras}</div>
                </div>`;
    })
    .join('\n');

  const detailsSectionHtml = `<div class="details-section-container">
              <div class="details-title-wrapper">
                <h2 class="details-main-title">${escapeHtml(sections.practicalDetails?.heading || `Read before you book, ${trek.title}`)}</h2>
              </div>
              <p class="details-subtitle-text">${escapeHtml(sections.practicalDetails?.intro || '')}</p>
              <p class="details-subtitle-text">${escapeHtml(sections.practicalDetails?.supportNote || '')}</p>
              <div class="guides-controls-card">
                <input type="text" id="guideSearchInput" placeholder="Search ${escapeAttr(trek.title)} guides..." aria-label="Search trip detail guides">
                <button type="button" id="guidesToggleAllBtn" class="guides-bulk-toggle-btn"><span>Expand All</span></button>
              </div>
              <div class="detail-accordion-list" id="detailsAccordionWrapper">
                ${topicCardsHtml}
              </div>
            </div>`;

  const customerReviews = Array.isArray(sections.reviews?.customerReviews) ? sections.reviews.customerReviews : [];
  const reviewsSectionHtml = `<h2 class="trek-section-title">${escapeHtml(sections.reviews?.heading || 'Traveler Reviews')}</h2>
            ${
              customerReviews.length > 0
                ? `<div class="reviews-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px;">
                    ${customerReviews
                      .map(
                        (r: any) => `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;">
                          <div style="font-weight: 700; margin-bottom: 6px;">${escapeHtml(r.name || r.authorName || 'Verified Trekker')}</div>
                          <p style="margin: 0; color: #475569; font-size: 0.92rem;">${escapeHtml(r.quote || r.content || r.text || '')}</p>
                        </div>`
                      )
                      .join('\n')}
                  </div>`
                : `<p style="color: var(--color-neutral-600);">Rated 5.0/5 across verified TripAdvisor and Google traveler reviews.</p>`
            }`;

  const faqsSectionHtml = renderFaqSectionHtml(trek.faqs || []);
  const sidebarCardHtml = renderSidebarHtml({
    title: trek.title,
    priceText,
    durationLabel: sections.sidebar?.durationLabel || `${trek.durationDays} Days`,
    ribbonText: sections.sidebar?.ribbonText || 'BEST SELLER',
    discountTiers: Array.isArray(sections.sidebar?.discountTiers) ? sections.sidebar.discountTiers : [],
    bullets: Array.isArray(sections.sidebar?.bullets) ? sections.sidebar.bullets : [],
    whatsappNumber: sections.sidebar?.whatsappNumber || '+9779849009919',
  });

  const breadcrumbHtml = `<nav aria-label="Breadcrumb" class="breadcrumb-nav">
          <a href="../../">Home</a><span class="breadcrumb-sep">›</span>
          <a href="../../${escapeAttr(regionMeta.slug)}">${escapeHtml(regionMeta.name)}</a><span class="breadcrumb-sep">›</span>
          <span class="breadcrumb-current">${escapeHtml(trek.title)}</span>
        </nav>`;

  const altInfo = String(sections.mapAndVisuals?.altitudeRouteInfo || '').trim();
  const altitudeRouteInfoHtml = altInfo
    ? `<p style="color: var(--color-neutral-700); line-height: 1.7;">${escapeHtml(altInfo)}</p>`
    : '';

  const mapSrc = resolveAssetUrl(sections.mapAndVisuals?.mapImageSrc, rootPrefix, 'images/hero-himalayas.jpg');

  const replacements: Record<string, string> = {
    '{{SEO_TITLE}}': escapeAttr(seoTitle),
    '{{SEO_DESCRIPTION}}': escapeAttr(seoDescription),
    '{{CANONICAL_URL}}': escapeAttr(canonicalUrl),
    '{{OG_TYPE}}': escapeAttr(trek.seo?.ogType || 'article'),
    '{{OG_URL}}': escapeAttr(canonicalUrl),
    '{{OG_TITLE}}': escapeAttr(trek.seo?.ogTitle || seoTitle),
    '{{OG_DESCRIPTION}}': escapeAttr(trek.seo?.ogDescription || seoDescription),
    '{{OG_IMAGE}}': escapeAttr(ogImage),
    '{{TWITTER_TITLE}}': escapeAttr(trek.seo?.ogTitle || seoTitle),
    '{{TWITTER_DESCRIPTION}}': escapeAttr(trek.seo?.ogDescription || seoDescription),
    '{{TWITTER_IMAGE}}': escapeAttr(ogImage),
    '{{JSON_LD}}': jsonLdHtml,
    '{{SITE_HEADER}}': headerHtml,
    '{{REGION_BREADCRUMB_HTML}}': breadcrumbHtml,
    '{{REGION_HUB_SLUG}}': escapeAttr(regionMeta.slug),
    '{{REGION_HUB_NAME}}': escapeHtml(regionMeta.name),
    '{{HERO_REGION_PILL}}': escapeHtml(sections.hero?.regionPill || trek.region?.name || 'Nepal Himalaya'),
    '{{HERO_TITLE}}': escapeHtml(trek.title),
    '{{HERO_INTRO_HTML}}': heroIntroHtml,
    '{{HERO_GALLERY_HTML}}': renderGalleryCollageHtml(
      galleryList,
      sections.hero?.badgeTitle || "Travelers' Choice",
      sections.hero?.badgeSubtitle || 'Best of the Best 2026'
    ),
    '{{TRIP_FACTS_HTML}}': tripFactsHtml,
    '{{TREK_KEY}}': escapeAttr(trek.altitudeKey || trek.slug),
    '{{OVERVIEW_SECTION_HTML}}': overviewSectionHtml,
    '{{ITINERARY_SECTION_HTML}}': itinerarySectionHtml,
    '{{CUSTOM_TRIP_CTA_HTML}}': customTripCtaHtml,
    '{{INCLUDES_SECTION_HTML}}': includesSectionHtml,
    '{{DATES_SECTION_HTML}}': datesSectionHtml,
    '{{PACKING_SECTION_HTML}}': packingSectionHtml,
    '{{DETAILS_SECTION_HTML}}': detailsSectionHtml,
    '{{ALTITUDE_KEY}}': escapeAttr(trek.altitudeKey || trek.slug),
    '{{ALTITUDE_TITLE}}': escapeHtml(sections.mapAndVisuals?.altitudeTitle || 'Altitude Profile'),
    '{{ALTITUDE_ROUTE_INFO_HTML}}': altitudeRouteInfoHtml,
    '{{WEATHER_KEY}}': escapeAttr(trek.weatherKey || trek.slug),
    '{{WEATHER_TITLE}}': escapeHtml(sections.mapAndVisuals?.weatherTitle || 'Weather & Temperatures'),
    '{{MAP_TITLE}}': escapeHtml(sections.mapAndVisuals?.mapTitle || `${trek.title} Route Map`),
    '{{MAP_IMAGE_SRC}}': escapeAttr(mapSrc),
    '{{MAP_IMAGE_ALT}}': escapeAttr(sections.mapAndVisuals?.mapImageAlt || `${trek.title} Route Map`),
    '{{REVIEWS_SECTION_HTML}}': reviewsSectionHtml,
    '{{FAQS_SECTION_HTML}}': faqsSectionHtml,
    '{{SIDEBAR_CARD_HTML}}': sidebarCardHtml,
    '{{INQUIRY_TITLE}}': escapeHtml(trek.title),
    '{{YML_SECTION_HTML}}': '',
    '{{SITE_FOOTER}}': footerHtml,
    '{{MOBILE_CTA_ARIA}}': escapeAttr(`Book ${trek.title}`),
    '{{MOBILE_CTA_PRICE}}': escapeHtml(priceText),
  };

  let html = applyRobotsMeta(templateRaw, trek.status === PublicationStatus.PUBLISHED, trek.seo?.robotsDirective);
  for (const [token, value] of Object.entries(replacements)) {
    html = html.replaceAll(token, () => value);
  }

  const relativePath = `treks/${trek.slug}/index.html`;
  return {
    entityType: 'trek',
    entityId: trek.id,
    slug: trek.slug,
    title: trek.title,
    status: trek.status,
    relativePath,
    filename: `${trek.slug}.html`,
    html,
    byteSize: Buffer.byteLength(html, 'utf8'),
    canWriteToDisk: Boolean(repoRoot),
    warnings,
  };
}

async function renderTourPackageHtml(id: string, repoRoot: string | null): Promise<Omit<RenderHtmlResult, 'writtenToDisk' | 'writtenAbsolutePath'>> {
  const tour = await getAdminTourById(id);
  const warnings: string[] = [];
  const sections = (tour.sectionsData && typeof tour.sectionsData === 'object' ? tour.sectionsData : {}) as Record<string, any>;
  const rootPrefix = '../../';
  const { headerHtml, footerHtml } = renderSiteShell(repoRoot, rootPrefix);

  const templateRaw = readRepoFile(repoRoot, 'partials/tour-template.html') || buildFallbackPackageTemplate(true);
  if (!repoRoot) {
    warnings.push('Static partials directory not mounted; rendered with embedded fallback template.');
  }

  const faqs =
    Array.isArray((tour as any).faqs) && (tour as any).faqs.length > 0
      ? (tour as any).faqs
      : await prisma.faq.findMany({
          where: { tourPackageId: tour.id, deletedAt: null },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        });

  const priceText = formatPrice(tour.currency, tour.priceAmount);
  const durationDisplay = tour.durationLabel || sections.sidebar?.durationLabel || `${tour.durationDays} days`;
  const seoTitle = tour.seo?.metaTitle || `${tour.title} (${durationDisplay}) — Namaste Hiking Trek`;
  const seoDescription = tour.seo?.metaDescription || tour.shortDescription || tour.title;
  const canonicalUrl = tour.seo?.canonicalUrl || `${SITE_ORIGIN}/tour/${tour.slug}/`;
  const firstGallery =
    sections.hero?.galleryUrls?.[0]?.src ||
    tour.galleryImages?.[0]?.mediaAsset?.secureUrl ||
    tour.featuredImage?.secureUrl;
  const ogImage = resolveAbsoluteAssetUrl((tour.seo as any)?.ogImage?.secureUrl || firstGallery, 'images/hero-himalayas.jpg');

  const jsonLdHtml = tour.seo?.structuredDataJson
    ? safeJsonLdScript(tour.seo.structuredDataJson)
    : safeJsonLdScript({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'TouristTrip',
            '@id': `${canonicalUrl}#trip`,
            name: tour.title,
            description: seoDescription,
            offers: {
              '@type': 'Offer',
              price: String(tour.priceAmount),
              priceCurrency: tour.currency || 'USD',
              availability: 'https://schema.org/InStock',
              url: canonicalUrl,
            },
            provider: {
              '@type': 'TravelAgency',
              name: 'Namaste Hiking Trek',
              url: SITE_ORIGIN,
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
              { '@type': 'ListItem', position: 2, name: 'Nepal Tours', item: `${SITE_ORIGIN}/nepal-tour-packages/` },
              { '@type': 'ListItem', position: 3, name: tour.title, item: canonicalUrl },
            ],
          },
        ],
      });

  const galleryList: Array<{ src: string; alt: string }> =
    Array.isArray(sections.hero?.galleryUrls) && sections.hero.galleryUrls.length > 0
      ? sections.hero.galleryUrls.map((g: any) => ({
          src: resolveAssetUrl(g.src, rootPrefix, 'images/hero-himalayas.jpg'),
          alt: g.alt || tour.title,
        }))
      : (tour.galleryImages || []).map((gi) => ({
          src: resolveAssetUrl(gi.mediaAsset?.secureUrl, rootPrefix, 'images/hero-himalayas.jpg'),
          alt: gi.mediaAsset?.altText || gi.caption || tour.title,
        }));
  if (galleryList.length === 0 && tour.featuredImage?.secureUrl) {
    galleryList.push({
      src: resolveAssetUrl(tour.featuredImage.secureUrl, rootPrefix, 'images/hero-himalayas.jpg'),
      alt: tour.featuredImage.altText || tour.title,
    });
  }

  const introMore = String(sections.hero?.introMoreText || '').trim();
  const heroIntroHtml = introMore
    ? `${escapeHtml(tour.shortDescription)}
          <span data-intro-more style="display: none;"> ${escapeHtml(introMore)}</span>
          <button type="button" data-intro-toggle style="background: none; border: none; color: #047857; font-weight: 700; font-size: 1.05rem; cursor: pointer; padding: 0; margin-left: 6px;">Learn more →</button>`
    : escapeHtml(tour.shortDescription);

  const tripFactsHtml = renderTripFactsGridHtml([
    { label: 'Duration', value: durationDisplay },
    { label: 'Category', value: formatDifficulty(tour.category) },
    { label: 'Difficulty', value: formatDifficulty(tour.difficulty) },
    { label: 'Max Altitude', value: tour.maxAltitudeM ? `${tour.maxAltitudeM.toLocaleString('en-US')} m` : 'Valley / Subtropical' },
    { label: 'Destination', value: sections.tripFactsExtra?.destinationLabel || 'Nepal' },
    { label: 'Activity', value: sections.tripFactsExtra?.activityLabel || `${formatDifficulty(tour.category)} Tour` },
    { label: 'Region', value: sections.tripFactsExtra?.trekRegion || tour.region?.name || 'Nepal' },
    { label: 'Accommodation', value: tour.accommodation || '3-5 Star Boutique Hotels & Resorts' },
    { label: 'Transport', value: tour.transportation || 'Private AC Tourist Vehicle' },
    { label: 'Meals', value: tour.meals || 'Daily Breakfast' },
    { label: 'Season', value: tour.bestSeason || 'Year-Round' },
    { label: 'Tour Starts', value: tour.startPoint || sections.tripFactsExtra?.packageStartPoint || 'Kathmandu' },
    { label: 'Tour Ends', value: tour.endPoint || sections.tripFactsExtra?.packageEndPoint || 'Kathmandu' },
    { label: 'Group Size', value: tour.groupSize || 'Private & Small Group' },
  ]);

  const overviewHeading = sections.overview?.overviewHeading || 'Tour Overview';
  const overviewParas = splitParagraphs(tour.fullDescription)
    .map((p) => `<p style="color: var(--color-neutral-700); line-height: 1.75; margin-bottom: 14px;">${escapeHtml(p)}</p>`)
    .join('\n');
  const expertCtaHtml = `<div class="trek-expert-cta-card">
              <div>
                <h3 class="trek-expert-cta-title">${escapeHtml(sections.overview?.expertCtaTitle || 'Want to know more about this tour?')}</h3>
                <p class="trek-expert-cta-sub">${escapeHtml(sections.overview?.expertCtaSubtitle || 'Chat with us — real Nepal travel experts, not bots.')}</p>
              </div>
              <span class="trek-expert-status">${escapeHtml(sections.overview?.expertCtaStatus || 'Replies within 4 hours')}</span>
            </div>`;
  const highlightsAndWhy = renderHighlightsAndWhyBookHtml(
    (tour.highlights || []).map((h) => h.content),
    sections.overview?.highlightsTitle || `Highlights of ${tour.title}`,
    sections.overview?.highlightsIntro || '',
    sections.overview?.whyBookTitle || `Why Book ${tour.title} with Namaste Hiking Trek?`,
    sections.overview?.whyBookIntro || '',
    Array.isArray(sections.overview?.whyBookCards) ? sections.overview.whyBookCards : []
  );

  const itineraryHtml = renderItineraryHtml(
    sections.itinerary?.heading || `${tour.title} — Day-by-Day Itinerary`,
    sections.itinerary?.intro || '',
    (tour.itineraries || []).map((d: any) => ({
      dayNumber: d.dayNumber,
      title: d.title,
      description: d.description,
      maxAltitudeM: d.maxAltitudeM ?? null,
      walkingHours: d.walkingHours ?? null,
      accommodation: d.accommodation,
      meals: d.meals,
    })),
    sections.itinerary?.dayExtras || {}
  );

  const includesHtml = renderIncludesSectionHtml(
    tour.title,
    (tour.inclusions || []).map((i) => i.content),
    (tour.exclusions || []).map((x) => x.content),
    sections.includesExcludes?.includesHeading || `What's Included in ${tour.title}?`,
    sections.includesExcludes?.includesLeadText || 'Included services and arrangements for this tour package.',
    sections.includesExcludes?.excludesHeading || `What's Excluded from ${tour.title}?`
  );

  const departures = Array.isArray(sections.bookingDates?.departures) ? sections.bookingDates.departures : [];
  const departuresRows = departures.length
    ? departures
        .map(
          (d: any) => `<tr>
                    <td>${escapeHtml(d.startDate)}</td>
                    <td>${escapeHtml(d.endDate)}</td>
                    <td>${escapeHtml(d.spotsLeft || 'Available')}</td>
                    <td>${escapeHtml(d.status || 'Guaranteed')}</td>
                    <td><strong>${escapeHtml(d.price || priceText)}</strong></td>
                  </tr>`
        )
        .join('\n')
    : `<tr><td colspan="5">Daily private departures and customizable tour dates available year-round.</td></tr>`;

  const datesSectionHtml = `<div class="dates-group-view">
              <h2 class="trek-section-title">${escapeHtml(sections.bookingDates?.heading || 'Dates & Availability')}</h2>
              <p class="private-dates-desc" style="color: var(--color-neutral-600); margin-bottom: 18px;">${escapeHtml(
                sections.bookingDates?.intro || sections.bookingDates?.privateNote || 'Daily private departures and customizable tour dates available year-round.'
              )}</p>
              <div id="dual-calendar-mount" data-duration="${tour.durationDays}"></div>
              ${
                departures.length > 0
                  ? `<table class="cms-table" style="width: 100%; border-collapse: collapse; margin-top: 12px;">
                <thead><tr><th>Start Date</th><th>End Date</th><th>Availability</th><th>Status</th><th>Price</th></tr></thead>
                <tbody>${departuresRows}</tbody>
              </table>`
                  : ''
              }
            </div>`;

  const packingCats = Array.isArray(sections.packingList?.categories) ? sections.packingList.categories : [];
  const totalGear = packingCats.reduce((acc: number, c: any) => acc + (Array.isArray(c.items) ? c.items.length : 0), 0);
  const packingSectionHtml =
    packingCats.length > 0
      ? `<h2 class="trek-section-title">${escapeHtml(sections.packingList?.heading || 'Recommended Tour Essentials')}</h2>
            <p style="color: var(--color-neutral-600); margin-bottom: 16px;">${escapeHtml(sections.packingList?.intro || '')} (Total items: ${totalGear})</p>
            ${packingCats
              .map(
                (cat: any, cIdx: number) => `<div class="gear-section">
              <h3 class="gear-section-title">${escapeHtml(cat.category)}</h3>
              <div class="gear-grid">
                ${(Array.isArray(cat.items) ? cat.items : [])
                  .map(
                    (item: string, iIdx: number) => `<div class="gear-item-row">
                  <input type="checkbox" id="gear-${cIdx}-${iIdx}" class="gear-item-checkbox">
                  <label for="gear-${cIdx}-${iIdx}" class="gear-item-label">${escapeHtml(item)}</label>
                </div>`
                  )
                  .join('\n')}
              </div>
            </div>`
              )
              .join('\n')}
            ${sections.packingList?.bottomNote ? `<p style="color: var(--color-neutral-600); margin-top: 16px;">${escapeHtml(sections.packingList.bottomNote)}</p>` : ''}`
      : `<h2 class="trek-section-title">${escapeHtml(sections.packingList?.heading || 'Recommended Tour Essentials')}</h2><p>${escapeHtml(
          sections.packingList?.intro || 'Comfortable walking shoes, sun protection, light layers, camera, and personal travel documents.'
        )}</p>`;

  const topics = Array.isArray(sections.practicalDetails?.topics) ? sections.practicalDetails.topics : [];
  const detailsSectionHtml =
    topics.length > 0
      ? `<div class="details-section-container">
              <div class="details-title-wrapper">
                <h2 class="details-main-title">${escapeHtml(sections.practicalDetails?.heading || `Practical Tour Information: ${tour.title}`)}</h2>
              </div>
              <p class="details-subtitle-text">${escapeHtml(sections.practicalDetails?.intro || '')}</p>
              <p class="details-subtitle-text">${escapeHtml(sections.practicalDetails?.supportNote || '')}</p>
              <div class="guides-controls-card">
                <input type="text" id="guideSearchInput" placeholder="Search ${escapeAttr(tour.title)} guides..." aria-label="Search trip detail guides">
                <button type="button" id="guidesToggleAllBtn" class="guides-bulk-toggle-btn"><span>Expand All</span></button>
              </div>
              <div class="detail-accordion-list" id="detailsAccordionWrapper">
                ${topics
                  .map((t: any, idx: number) => {
                    const paras = splitParagraphs(String(t.content || ''))
                      .map((block) => {
                        const h5 = block.match(/^<h5>([\s\S]*?)<\/h5>$/i);
                        if (h5) return `<h5>${formatInlineGuideText(h5[1])}</h5>`;
                        return `<p>${formatInlineGuideText(block)}</p>`;
                      })
                      .join('\n');
                    return `<div class="detail-accordion-card" id="${escapeAttr(t.id || `guide-${idx + 1}`)}">
                  <div class="detail-accordion-header">
                    <h3>${escapeHtml(t.title)}</h3>
                  </div>
                  <div class="detail-accordion-body">${paras}</div>
                </div>`;
                  })
                  .join('\n')}
              </div>
            </div>`
      : `<div class="details-section-container"><h2 class="details-main-title">${escapeHtml(
          sections.practicalDetails?.heading || 'Practical Tour Information'
        )}</h2><p class="details-subtitle-text">${escapeHtml(
          sections.practicalDetails?.intro || 'All tours include licensed local guides, private transfers, and 24/7 Kathmandu coordination.'
        )}</p></div>`;

  const customerReviews = Array.isArray(sections.reviews?.customerReviews) ? sections.reviews.customerReviews : [];
  const reviewsSectionHtml = `<h2 class="trek-section-title">${escapeHtml(sections.reviews?.heading || 'Traveler Reviews')}</h2>
            ${
              customerReviews.length > 0
                ? `<div class="reviews-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px;">
                    ${customerReviews
                      .map(
                        (r: any) => `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;">
                          <div style="font-weight: 700; margin-bottom: 6px;">${escapeHtml(r.name || r.authorName || 'Verified Traveler')}</div>
                          <p style="margin: 0; color: #475569; font-size: 0.92rem;">${escapeHtml(r.quote || r.content || r.text || '')}</p>
                        </div>`
                      )
                      .join('\n')}
                  </div>`
                : `<p>Rated 5.0/5 by international guests exploring Nepal with Namaste Hiking Trek.</p>`
            }`;

  const altInfo = String(sections.mapAndVisuals?.altitudeRouteInfo || '').trim();
  const altitudeRouteInfoHtml = altInfo
    ? `<p style="color: var(--color-neutral-700); line-height: 1.7;">${escapeHtml(altInfo)}</p>`
    : '';
  const mapSrc = resolveAssetUrl(sections.mapAndVisuals?.mapImageSrc, rootPrefix, 'images/hero-himalayas.jpg');

  const breadcrumbHtml = `<nav aria-label="Breadcrumb" class="breadcrumb-nav">
          <a href="../../">Home</a><span class="breadcrumb-sep">›</span>
          <a href="../../nepal-tour-packages/">Nepal Tours</a><span class="breadcrumb-sep">›</span>
          <span class="breadcrumb-current">${escapeHtml(tour.title)}</span>
        </nav>`;

  const defaultSidebarBullets = [
    'Licensed Local Cultural & Nature Guide',
    'Private AC Vehicle & Airport Transfers',
    '100% Flexible Departure Dates',
    'No Hidden Costs & Transparent Pricing',
  ];
  const sidebarBullets =
    Array.isArray(sections.sidebar?.bullets) && sections.sidebar.bullets.length > 0
      ? sections.sidebar.bullets
      : defaultSidebarBullets;

  const replacements: Record<string, string> = {
    '{{SEO_TITLE}}': escapeAttr(seoTitle),
    '{{SEO_DESCRIPTION}}': escapeAttr(seoDescription),
    '{{CANONICAL_URL}}': escapeAttr(canonicalUrl),
    '{{OG_TYPE}}': escapeAttr(tour.seo?.ogType || 'article'),
    '{{OG_URL}}': escapeAttr(canonicalUrl),
    '{{OG_TITLE}}': escapeAttr(tour.seo?.ogTitle || seoTitle),
    '{{OG_DESCRIPTION}}': escapeAttr(tour.seo?.ogDescription || seoDescription),
    '{{OG_IMAGE}}': escapeAttr(ogImage),
    '{{TWITTER_TITLE}}': escapeAttr(tour.seo?.ogTitle || seoTitle),
    '{{TWITTER_DESCRIPTION}}': escapeAttr(tour.seo?.ogDescription || seoDescription),
    '{{TWITTER_IMAGE}}': escapeAttr(ogImage),
    '{{JSON_LD}}': jsonLdHtml,
    '{{SITE_HEADER}}': headerHtml,
    '{{REGION_BREADCRUMB_HTML}}': breadcrumbHtml,
    '{{REGION_HUB_SLUG}}': 'nepal-tour-packages/',
    '{{REGION_HUB_NAME}}': 'Nepal Tours',
    '{{HERO_REGION_PILL}}': escapeHtml(sections.hero?.regionPill || `${formatDifficulty(tour.category)} Tour • Nepal`),
    '{{HERO_TITLE}}': escapeHtml(tour.title),
    '{{HERO_INTRO_HTML}}': heroIntroHtml,
    '{{HERO_GALLERY_HTML}}': renderGalleryCollageHtml(
      galleryList,
      sections.hero?.badgeTitle || "Travelers' Choice",
      sections.hero?.badgeSubtitle || 'Best of the Best 2026'
    ),
    '{{TRIP_FACTS_HTML}}': tripFactsHtml,
    '{{TREK_KEY}}': escapeAttr(tour.altitudeKey || tour.slug),
    '{{OVERVIEW_SECTION_HTML}}': `<h2 class="trek-section-title">${escapeHtml(overviewHeading)}</h2>\n${overviewParas}\n${expertCtaHtml}\n${highlightsAndWhy}`,
    '{{ITINERARY_SECTION_HTML}}': itineraryHtml,
    '{{CUSTOM_TRIP_CTA_HTML}}': `<div class="custom-trip-cta-card"><h3>Tailor This Tour</h3><p>Customize hotels, private transport, or scenic flights with our Kathmandu team.</p><a href="../../custom-plan.html" class="btn btn-primary">Customize Tour</a></div>`,
    '{{INCLUDES_SECTION_HTML}}': includesHtml,
    '{{DATES_SECTION_HTML}}': datesSectionHtml,
    '{{PACKING_SECTION_HTML}}': packingSectionHtml,
    '{{DETAILS_SECTION_HTML}}': detailsSectionHtml,
    '{{ALTITUDE_KEY}}': escapeAttr(tour.altitudeKey || tour.slug),
    '{{ALTITUDE_TITLE}}': escapeHtml(sections.mapAndVisuals?.altitudeTitle || 'Elevation Overview'),
    '{{ALTITUDE_ROUTE_INFO_HTML}}': altitudeRouteInfoHtml,
    '{{WEATHER_KEY}}': escapeAttr(tour.weatherKey || tour.slug),
    '{{WEATHER_TITLE}}': escapeHtml(sections.mapAndVisuals?.weatherTitle || 'Seasonal Climate'),
    '{{MAP_TITLE}}': escapeHtml(sections.mapAndVisuals?.mapTitle || `${tour.title} Route Overview`),
    '{{MAP_IMAGE_SRC}}': escapeAttr(mapSrc),
    '{{MAP_IMAGE_ALT}}': escapeAttr(sections.mapAndVisuals?.mapImageAlt || `${tour.title} Route Map`),
    '{{REVIEWS_SECTION_HTML}}': reviewsSectionHtml,
    '{{FAQS_SECTION_HTML}}': renderFaqSectionHtml(faqs),
    '{{SIDEBAR_CARD_HTML}}': renderSidebarHtml({
      title: tour.title,
      priceText,
      durationLabel: durationDisplay,
      ribbonText: sections.sidebar?.ribbonText || formatDifficulty(tour.category).toUpperCase(),
      discountTiers: Array.isArray(sections.sidebar?.discountTiers) ? sections.sidebar.discountTiers : [],
      bullets: sidebarBullets,
      whatsappNumber: sections.sidebar?.whatsappNumber || '+9779849009919',
    }),
    '{{INQUIRY_TITLE}}': escapeHtml(tour.title),
    '{{YML_SECTION_HTML}}': '',
    '{{SITE_FOOTER}}': footerHtml,
    '{{MOBILE_CTA_ARIA}}': escapeAttr(`Book ${tour.title}`),
    '{{MOBILE_CTA_PRICE}}': escapeHtml(priceText),
  };

  let html = applyRobotsMeta(templateRaw, tour.status === PublicationStatus.PUBLISHED, tour.seo?.robotsDirective);
  for (const [token, value] of Object.entries(replacements)) {
    html = html.replaceAll(token, () => value);
  }

  const relativePath = `tour/${tour.slug}/index.html`;
  return {
    entityType: 'tour',
    entityId: tour.id,
    slug: tour.slug,
    title: tour.title,
    status: tour.status,
    relativePath,
    filename: `${tour.slug}.html`,
    html,
    byteSize: Buffer.byteLength(html, 'utf8'),
    canWriteToDisk: Boolean(repoRoot),
    warnings,
  };
}

async function renderBlogPostHtml(id: string, repoRoot: string | null): Promise<Omit<RenderHtmlResult, 'writtenToDisk' | 'writtenAbsolutePath'>> {
  const post = await getAdminBlogById(id);
  const warnings: string[] = [];
  const rootPrefix = '../../';
  const { headerHtml, footerHtml } = renderSiteShell(repoRoot, rootPrefix);

  const featuredImage =
    (post as { featuredImage?: { secureUrl: string; altText?: string | null } | null }).featuredImage ??
    (post.featuredImageId
      ? await prisma.mediaAsset.findUnique({
          where: { id: post.featuredImageId },
          select: { secureUrl: true, altText: true },
        })
      : null);

  const seoTitle = post.seo?.metaTitle || `${post.title} — Namaste Hiking Trek`;
  const seoDescription = post.seo?.metaDescription || post.excerpt || post.title;
  const canonicalUrl = post.seo?.canonicalUrl || `${SITE_ORIGIN}/blog/${post.slug}/`;
  const isPublished = post.status === PublicationStatus.PUBLISHED;
  const robots = isPublished
    ? post.seo?.robotsDirective || 'index, follow'
    : 'noindex, nofollow, noarchive';
  const ogImage = resolveAbsoluteAssetUrl(featuredImage?.secureUrl, 'images/hero-himalayas.jpg');

  const jsonLdHtml = safeJsonLdScript({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: post.title,
        description: seoDescription,
        mainEntityOfPage: canonicalUrl,
        datePublished: (post.publishedAt || post.createdAt).toISOString(),
        dateModified: post.updatedAt.toISOString(),
        author: {
          '@type': 'Organization',
          name: post.author?.fullName || 'Namaste Hiking Trek',
        },
        publisher: {
          '@type': 'Organization',
          name: 'Namaste Hiking Trek',
          url: SITE_ORIGIN,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_ORIGIN}/blogs.html` },
          { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl },
        ],
      },
    ],
  });

  const heroImageHtml = featuredImage?.secureUrl
    ? `<img src="${escapeAttr(resolveAssetUrl(featuredImage.secureUrl, rootPrefix, 'images/hero-himalayas.jpg'))}" alt="${escapeAttr(featuredImage.altText || post.title)}" style="width: 100%; max-height: 460px; object-fit: cover; border-radius: 14px; margin: 20px 0 24px;" />`
    : '';

  const tagsHtml =
    Array.isArray(post.postTags) && post.postTags.length > 0
      ? `<div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 28px;">
          ${post.postTags.map((pt) => `<span class="pill" style="background: #f1f5f9; color: #334155;">#${escapeHtml(pt.blogTag.name)}</span>`).join('\n')}
        </div>`
      : '';

  const sanitizedBody = sanitizeRichHtml(post.contentHtmlSanitized || '');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="${escapeAttr(robots)}" />
  <meta name="googlebot" content="${escapeAttr(robots)}" />
  <title>${escapeHtml(seoTitle)}</title>
  <meta name="description" content="${escapeAttr(seoDescription)}" />
  <link rel="canonical" href="${escapeAttr(canonicalUrl)}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${escapeAttr(post.seo?.ogTitle || seoTitle)}" />
  <meta property="og:description" content="${escapeAttr(post.seo?.ogDescription || seoDescription)}" />
  <meta property="og:url" content="${escapeAttr(canonicalUrl)}" />
  <meta property="og:image" content="${escapeAttr(ogImage)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeAttr(post.seo?.ogTitle || seoTitle)}" />
  <meta name="twitter:description" content="${escapeAttr(post.seo?.ogDescription || seoDescription)}" />
  <meta name="twitter:image" content="${escapeAttr(ogImage)}" />
  ${jsonLdHtml}
  <link rel="icon" href="../../favicon.ico" sizes="any" />
  <link rel="stylesheet" href="../../index.css?v=36" />
</head>
<body>
  ${headerHtml}
  <main class="section-padding">
    <div class="container" style="max-width: 860px;">
      <nav aria-label="Breadcrumb" class="breadcrumb-nav" style="margin-bottom: 16px;">
        <a href="../../">Home</a><span class="breadcrumb-sep">›</span>
        <a href="../../blogs.html">Blog</a><span class="breadcrumb-sep">›</span>
        <span class="breadcrumb-current">${escapeHtml(post.title)}</span>
      </nav>
      <article itemscope itemtype="https://schema.org/Article">
        <span class="pill pill-copper">${escapeHtml(post.category?.name || 'Himalayan Insights')}</span>
        <h1 style="font-size: 2.3rem; margin: 12px 0 8px; color: var(--color-primary-navy);">${escapeHtml(post.title)}</h1>
        <p style="color: #64748b; font-size: 0.92rem; margin-bottom: 20px;">
          ${post.author?.fullName ? `By ${escapeHtml(post.author.fullName)} · ` : ''}${post.readingTimeMin || 5} min read
        </p>
        ${post.excerpt ? `<p style="font-size: 1.12rem; color: #334155; line-height: 1.7; margin-bottom: 18px;">${escapeHtml(post.excerpt)}</p>` : ''}
        ${heroImageHtml}
        <div class="nht-article-body" style="line-height: 1.8; font-size: 1.05rem;">
          ${sanitizedBody}
        </div>
        ${tagsHtml}
        <div style="margin-top: 34px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
          <a href="../../blogs.html" class="btn btn-secondary">← Back to All Travel Guides</a>
        </div>
      </article>
    </div>
  </main>
  ${footerHtml}
  <script defer src="../../js/header-scroll.js"></script>
  <script defer src="../../js/mega-menu.js"></script>
  <script defer src="../../js/footer-interactions.js"></script>
</body>
</html>
`;

  if (!repoRoot) {
    warnings.push('Static partials directory not mounted; rendered with embedded fallback header/footer.');
  }

  const relativePath = `blog/${post.slug}/index.html`;
  return {
    entityType: 'blog',
    entityId: post.id,
    slug: post.slug,
    title: post.title,
    status: post.status,
    relativePath,
    filename: `${post.slug}.html`,
    html,
    byteSize: Buffer.byteLength(html, 'utf8'),
    canWriteToDisk: Boolean(repoRoot),
    warnings,
  };
}

function renderStaticPageSection(section: {
  sectionKey: string;
  blockType: string;
  heading: string | null;
  subheading: string | null;
  contentJson: unknown;
}, rootPrefix: string): string {
  const data = (section.contentJson && typeof section.contentJson === 'object' ? section.contentJson : {}) as Record<string, any>;
  const headingHtml = section.heading ? `<h2 class="trek-section-title" style="margin-bottom: 10px;">${escapeHtml(section.heading)}</h2>` : '';
  const subheadingHtml = section.subheading ? `<p style="font-size: 1.05rem; color: var(--color-neutral-600); line-height: 1.7; margin-bottom: 20px;">${escapeHtml(section.subheading)}</p>` : '';

  switch (section.blockType) {
    case 'hero_banner': {
      const ctaText = typeof data.ctaText === 'string' ? data.ctaText : '';
      const ctaUrl = typeof data.ctaUrl === 'string' ? data.ctaUrl : '';
      const badge = typeof data.badge === 'string' ? data.badge : '';
      return `<section id="section-${escapeAttr(section.sectionKey)}" style="padding: 56px 0; background: linear-gradient(135deg, #071d36 0%, #0f2c4d 100%); color: #ffffff;">
        <div class="container" style="max-width: 960px;">
          ${badge ? `<span class="pill pill-copper" style="margin-bottom: 12px; display: inline-block;">${escapeHtml(badge)}</span>` : ''}
          ${section.heading ? `<h1 style="font-size: 2.6rem; margin: 0 0 12px; color: #ffffff;">${escapeHtml(section.heading)}</h1>` : ''}
          ${section.subheading ? `<p style="font-size: 1.15rem; color: #cbd5e1; line-height: 1.7; max-width: 720px;">${escapeHtml(section.subheading)}</p>` : ''}
          ${ctaText && ctaUrl ? `<a href="${escapeAttr(ctaUrl)}" class="btn btn-primary" style="margin-top: 16px; display: inline-block;">${escapeHtml(ctaText)}</a>` : ''}
        </div>
      </section>`;
    }
    case 'cta_banner': {
      const ctaText = typeof data.ctaText === 'string' ? data.ctaText : 'Contact Us';
      const ctaUrl = typeof data.ctaUrl === 'string' ? data.ctaUrl : `${rootPrefix}contact.html`;
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding">
        <div class="container" style="max-width: 960px;">
          <div style="background: #071d36; color: #ffffff; border-radius: 16px; padding: 36px; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap;">
            <div>
              ${section.heading ? `<h2 style="margin: 0 0 8px; color: #ffffff;">${escapeHtml(section.heading)}</h2>` : ''}
              ${section.subheading ? `<p style="margin: 0; color: #cbd5e1;">${escapeHtml(section.subheading)}</p>` : ''}
            </div>
            <a href="${escapeAttr(ctaUrl)}" class="btn btn-primary">${escapeHtml(ctaText)}</a>
          </div>
        </div>
      </section>`;
    }
    case 'feature_grid':
    case 'team_list': {
      const items = Array.isArray(data.items)
        ? data.items
        : Array.isArray(data.cards)
          ? data.cards
          : Array.isArray(data.members)
            ? data.members
            : [];
      const cardsHtml = items
        .map((item: any) => {
          const itemTitle = item?.title || item?.name || '';
          const itemRole = item?.role ? `<div style="font-size: 0.85rem; color: #047857; font-weight: 700; margin-bottom: 6px;">${escapeHtml(item.role)}</div>` : '';
          const itemDesc = item?.description || item?.bio || item?.text || '';
          return `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px;">
            ${itemTitle ? `<h3 style="margin: 0 0 6px; color: var(--color-primary-navy);">${escapeHtml(itemTitle)}</h3>` : ''}
            ${itemRole}
            ${itemDesc ? `<p style="margin: 0; color: #475569; line-height: 1.65;">${escapeHtml(itemDesc)}</p>` : ''}
          </div>`;
        })
        .join('\n');
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding">
        <div class="container" style="max-width: 1080px;">
          ${headingHtml}
          ${subheadingHtml}
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 18px;">
            ${cardsHtml}
          </div>
        </div>
      </section>`;
    }
    case 'legal_clauses': {
      const clauses = Array.isArray(data.clauses) ? data.clauses : Array.isArray(data.items) ? data.items : [];
      const clausesHtml = clauses
        .map((c: any, idx: number) => {
          const cTitle = typeof c === 'string' ? `Clause ${idx + 1}` : c?.title || `Clause ${idx + 1}`;
          const cBody = typeof c === 'string' ? c : c?.body || c?.text || c?.description || '';
          return `<div style="margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid #e2e8f0;">
            <h3 style="margin: 0 0 8px; color: var(--color-primary-navy);">${escapeHtml(cTitle)}</h3>
            <p style="margin: 0; color: #334155; line-height: 1.75;">${escapeHtml(cBody)}</p>
          </div>`;
        })
        .join('\n');
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding">
        <div class="container" style="max-width: 900px;">
          ${headingHtml}
          ${subheadingHtml}
          ${clausesHtml}
        </div>
      </section>`;
    }
    case 'contact_info': {
      const entries = Object.entries(data).filter(([, v]) => typeof v === 'string' || typeof v === 'number');
      const itemsHtml = entries
        .map(
          ([k, v]) => `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;">
            <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; font-weight: 700; margin-bottom: 4px;">${escapeHtml(k)}</div>
            <div style="font-size: 1rem; font-weight: 600; color: #0f172a;">${escapeHtml(String(v))}</div>
          </div>`
        )
        .join('\n');
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding">
        <div class="container" style="max-width: 960px;">
          ${headingHtml}
          ${subheadingHtml}
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
            ${itemsHtml}
          </div>
        </div>
      </section>`;
    }
    case 'text_block':
    default: {
      const bodyRaw = typeof data.body === 'string' ? data.body : '';
      const paras = Array.isArray(data.paragraphs)
        ? data.paragraphs.map((p: unknown) => String(p || ''))
        : splitParagraphs(bodyRaw);
      const parasHtml = paras
        .map((p: string) => `<p style="color: #334155; line-height: 1.8; margin-bottom: 14px;">${escapeHtml(p)}</p>`)
        .join('\n');
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding">
        <div class="container" style="max-width: 900px;">
          ${headingHtml}
          ${subheadingHtml}
          ${parasHtml}
        </div>
      </section>`;
    }
  }
}

async function renderStaticPageHtml(id: string, repoRoot: string | null): Promise<Omit<RenderHtmlResult, 'writtenToDisk' | 'writtenAbsolutePath'>> {
  const page = await prisma.page.findFirst({
    where: { id, deletedAt: null },
    include: {
      sections: { orderBy: { sortOrder: 'asc' } },
    },
  });
  if (!page) {
    throw new NotFoundError('Static page not found', 'PAGE_NOT_FOUND');
  }

  const seo = await prisma.seoMetadata.findUnique({
    where: { entityType_entityId: { entityType: SeoEntityType.PAGE, entityId: page.id } },
  });

  const warnings: string[] = [];
  const isRootPage = page.slug === 'home' || page.slug === 'index';
  const rootPrefix = isRootPage ? '' : '../';
  const relativePath = isRootPage ? 'index.html' : `${page.slug}/index.html`;
  const { headerHtml, footerHtml } = renderSiteShell(repoRoot, rootPrefix);

  const visibleSections = (page.sections || []).filter((s) => s.isVisible !== false);
  const bodySectionsHtml =
    visibleSections.length > 0
      ? visibleSections.map((s) => renderStaticPageSection(s, rootPrefix)).join('\n\n')
      : `<section class="section-padding">
          <div class="container" style="max-width: 900px;">
            <h1 style="color: var(--color-primary-navy);">${escapeHtml(page.title)}</h1>
            <p style="color: #64748b;">No visible sections configured for this static page yet.</p>
          </div>
        </section>`;

  const isPublished = page.status === PublicationStatus.PUBLISHED;
  const robots = isPublished ? seo?.robotsDirective || 'index, follow' : 'noindex, nofollow, noarchive';
  const seoTitle = seo?.metaTitle || `${page.title} — Namaste Hiking Trek`;
  const seoDescription = seo?.metaDescription || `${page.title} — Namaste Hiking Trek`;
  const canonicalUrl = seo?.canonicalUrl || `${SITE_ORIGIN}/${isRootPage ? '' : `${page.slug}/`}`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="${escapeAttr(robots)}" />
  <meta name="googlebot" content="${escapeAttr(robots)}" />
  <title>${escapeHtml(seoTitle)}</title>
  <meta name="description" content="${escapeAttr(seoDescription)}" />
  <link rel="canonical" href="${escapeAttr(canonicalUrl)}" />
  <meta property="og:type" content="${escapeAttr(seo?.ogType || 'website')}" />
  <meta property="og:title" content="${escapeAttr(seo?.ogTitle || seoTitle)}" />
  <meta property="og:description" content="${escapeAttr(seo?.ogDescription || seoDescription)}" />
  <meta property="og:url" content="${escapeAttr(canonicalUrl)}" />
  <link rel="icon" href="${rootPrefix}favicon.ico" sizes="any" />
  <link rel="stylesheet" href="${rootPrefix}index.css?v=36" />
</head>
<body>
  ${headerHtml}
  <main>
    ${bodySectionsHtml}
  </main>
  ${footerHtml}
  <script defer src="${rootPrefix}js/header-scroll.js"></script>
  <script defer src="${rootPrefix}js/mega-menu.js"></script>
  <script defer src="${rootPrefix}js/footer-interactions.js"></script>
</body>
</html>
`;

  if (!repoRoot) {
    warnings.push('Static partials directory not mounted; rendered with embedded fallback header/footer.');
  }

  return {
    entityType: 'page',
    entityId: page.id,
    slug: page.slug,
    title: page.title,
    status: page.status,
    relativePath,
    filename: `${page.slug}.html`,
    html,
    byteSize: Buffer.byteLength(html, 'utf8'),
    canWriteToDisk: Boolean(repoRoot),
    warnings,
  };
}

function writeRenderedHtmlToRepo(repoRoot: string, relativePath: string, html: string): string {
  const safeRel = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!/^(?:treks|tour|blog)\/[a-z0-9-]+\/index\.html$|^[a-z0-9-]+\/index\.html$|^index\.html$/i.test(safeRel)) {
    throw new BadRequestError(`Unsafe static HTML output path: ${relativePath}`, 'INVALID_OUTPUT_PATH');
  }
  const absRoot = path.resolve(repoRoot);
  const absTarget = path.resolve(absRoot, safeRel);
  if (absTarget !== absRoot && !absTarget.startsWith(absRoot + path.sep)) {
    throw new BadRequestError('Resolved output path escapes workspace root', 'PATH_TRAVERSAL_BLOCKED');
  }
  fs.mkdirSync(path.dirname(absTarget), { recursive: true });
  fs.writeFileSync(absTarget, html, 'utf8');
  return absTarget;
}

export async function renderEntityHtml(
  entityType: RenderEntityType,
  entityId: string,
  options: { writeToDisk?: boolean },
  actor: RenderActor
): Promise<RenderHtmlResult> {
  const repoRoot = resolveRepoRoot();

  let rendered: Omit<RenderHtmlResult, 'writtenToDisk' | 'writtenAbsolutePath'>;
  switch (entityType) {
    case 'trek':
      rendered = await renderTrekPackageHtml(entityId, repoRoot);
      break;
    case 'tour':
      rendered = await renderTourPackageHtml(entityId, repoRoot);
      break;
    case 'blog':
      rendered = await renderBlogPostHtml(entityId, repoRoot);
      break;
    case 'page':
      rendered = await renderStaticPageHtml(entityId, repoRoot);
      break;
    default:
      throw new BadRequestError(`Unsupported entity type: ${String(entityType)}`, 'UNSUPPORTED_ENTITY_TYPE');
  }

  let writtenToDisk = false;
  let writtenAbsolutePath: string | null = null;

  if (options.writeToDisk) {
    if (!repoRoot) {
      throw new BadRequestError(
        'Cannot write static HTML to disk in API-only environment (static site workspace not found). Use Download HTML instead.',
        'WORKSPACE_ROOT_UNAVAILABLE'
      );
    }
    writtenAbsolutePath = writeRenderedHtmlToRepo(repoRoot, rendered.relativePath, rendered.html);
    writtenToDisk = true;

    await recordActivityLog({
      actorId: actor.actorId,
      action: 'html.render_disk',
      entityType: rendered.entityType,
      entityId: rendered.entityId,
      summary: `Rendered static HTML for ${rendered.entityType} "${rendered.title}" -> ${rendered.relativePath}`,
      metadata: {
        relativePath: rendered.relativePath,
        byteSize: rendered.byteSize,
        env: env.NODE_ENV,
      },
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });
  }

  return {
    ...rendered,
    writtenToDisk,
    writtenAbsolutePath,
  };
}
