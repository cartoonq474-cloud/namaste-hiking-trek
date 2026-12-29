/**
 * Dedicated HTML renderer for the structured Equipment Checklist page sections
 * (`layoutStyle: 'equipment_*'`) used when previewing/rendering `/equipment-checklist`
 * from the Admin Dashboard.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (
    raw: string | null | undefined,
    rootPrefix: string,
    fallback: string
  ) => string;
}

interface PageSectionInput {
  sectionKey: string;
  blockType: string;
  heading: string | null;
  subheading: string | null;
  contentJson: unknown;
}

const RENTAL_TONE_STYLES: Record<string, { bg: string; border: string; color: string }> = {
  emerald: { bg: '#ECFDF5', border: '#A7F3D0', color: '#047857' },
  blue: { bg: '#EFF6FF', border: '#BFDBFE', color: '#1D4ED8' },
  red: { bg: '#FEF2F2', border: '#FECACA', color: '#DC2626' },
  amber: { bg: '#FFFBEB', border: '#FDE68A', color: '#B45309' },
};

const CALLOUT_TONE_CLASSES: Record<
  string,
  { cls: string; iconColor: string; textColor: string }
> = {
  info: { cls: 'guide-callout-info', iconColor: '#1E40AF', textColor: '#1E3A8A' },
  success: { cls: 'guide-callout-success', iconColor: '#059669', textColor: '#065F46' },
  warning: { cls: 'guide-callout-warning', iconColor: '#D97706', textColor: '#92400E' },
  emergency: { cls: 'guide-callout-emergency', iconColor: '#DC2626', textColor: '#991B1B' },
};

function iconSvg(name: unknown, size = 18): string {
  const s = String(name || 'layers');
  const common = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  switch (s) {
    case 'footprints':
      return `<svg ${common}><path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/><path d="M16 17h4"/><path d="M4 13h4"/></svg>`;
    case 'tent':
      return `<svg ${common}><path d="M3.5 21 14 3"/><path d="M20.5 21 10 3"/><path d="M15.5 21 12 15l-3.5 6"/><path d="M2 21h20"/></svg>`;
    case 'sun':
      return `<svg ${common}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
    case 'battery_charging':
      return `<svg ${common}><path d="M15 7h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2"/><path d="M6 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h1"/><path d="m11 7-3 5h4l-3 5"/><line x1="22" x2="22" y1="11" y2="13"/></svg>`;
    case 'tag':
      return `<svg ${common}><path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/></svg>`;
    case 'check_square':
      return `<svg ${common}><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`;
    case 'sleeping_bag':
      return `<svg ${common}><rect x="6" y="3" width="12" height="18" rx="5"/><path d="M8.5 7.5a3.5 3.5 0 0 0 7 0"/><line x1="6.5" y1="12" x2="17.5" y2="12"/><line x1="6.5" y1="16" x2="17.5" y2="16"/></svg>`;
    case 'jacket':
      return `<svg ${common}><path d="M9 3.5a3 2.5 0 0 0 6 0l2 2L21 8.5l-2.2 4.5-2-1V20.5H7.2V12l-2 1L3 8.5l4-3 2-2z"/><line x1="12" y1="6" x2="12" y2="20.5"/><line x1="7.2" y1="12.5" x2="16.8" y2="12.5"/><line x1="7.2" y1="16.5" x2="16.8" y2="16.5"/></svg>`;
    case 'poles':
      return `<svg ${common}><line x1="6" y1="3" x2="17" y2="21"/><line x1="18" y1="3" x2="7" y2="21"/><path d="M5 4l3-1.5"/><path d="M19 4l-3-1.5"/><line x1="13.2" y1="18.4" x2="16.8" y2="16.2"/><line x1="10.8" y1="18.4" x2="7.2" y2="16.2"/></svg>`;
    case 'boots':
      return `<svg ${common}><path d="M6 5h6l1 6.5c1.5.8 3.5 1.5 6 2 1.2.2 2 1.3 2 2.5V19H4v-3.5L6 5z"/><line x1="4" y1="16.5" x2="21" y2="16.5"/><line x1="9.8" y1="8.2" x2="12.5" y2="7.7"/><line x1="10.4" y1="10.8" x2="13" y2="10.3"/></svg>`;
    case 'info':
      return `<svg ${common}><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
    case 'layers':
    default:
      return `<svg ${common}><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`;
  }
}

function recIconSvg(kind: unknown): string {
  const k = String(kind || 'rent');
  const common = `width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  if (k === 'buy_or_rent') {
    return `<svg ${common}><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`;
  }
  if (k === 'buy_at_home') {
    return `<svg ${common}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`;
  }
  return `<svg ${common}><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`;
}

function badgeClass(type: unknown): string {
  const t = String(type || 'essential').toLowerCase();
  if (t === 'recommended') return 'badge-recommended';
  if (t === 'optional') return 'badge-optional';
  if (t === 'included') return 'badge-included';
  return 'badge-essential';
}

function getLayoutStyle(section: PageSectionInput): string {
  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};
  return String(data.layoutStyle || data.heroStyle || '');
}

function renderCategoryCardHtml(
  cat: Record<string, any>,
  fallbackHeading: string | null,
  fallbackKey: string,
  helpers: RenderHelpers
): string {
  const { escapeHtml, escapeAttr } = helpers;
  const anchorId = String(cat.anchorId || fallbackKey || 'category').replace(/^#/, '');
  const title = String(cat.title || fallbackHeading || 'Checklist Category');
  const catBadgeType = String(cat.categoryBadgeType || 'essential');
  const catBadgeLabel = String(cat.categoryBadgeLabel || 'Essential');
  const intro = String(cat.intro || cat.subtitle || '').trim();
  const items = Array.isArray(cat.items) ? cat.items : [];

  const itemsHtml = items
    .map((it: any, idx: number) => {
      const id = String(it.id || `${anchorId}-${idx + 1}`);
      const itemTitle = String(it.title || it.label || '');
      const itemBadgeType = String(
        it.badgeType || (it.required === false ? 'optional' : 'essential')
      );
      const itemBadgeLabel = String(
        it.badgeLabel ||
          (itemBadgeType === 'recommended'
            ? 'Recommended'
            : itemBadgeType === 'optional'
              ? 'Optional'
              : itemBadgeType === 'included'
                ? 'Provided by Us!'
                : 'Essential')
      );
      const highlightPrefix = String(it.highlightPrefix || '').trim();
      const desc = String(it.description ?? it.note ?? '').trim();
      return `<label class="checklist-item">
                  <input type="checkbox" class="gear-check" data-id="${escapeAttr(id)}">
                  <div class="checklist-item-content">
                    <span class="checklist-item-title">${escapeHtml(itemTitle)} <span class="${badgeClass(itemBadgeType)}">${escapeHtml(itemBadgeLabel)}</span></span>
                    ${
                      highlightPrefix || desc
                        ? `<p class="checklist-item-desc">${highlightPrefix ? `<strong>${escapeHtml(highlightPrefix)}</strong> ` : ''}${escapeHtml(desc)}</p>`
                        : ''
                    }
                  </div>
                </label>`;
    })
    .join('\n');

  return `<div class="checklist-group" id="${escapeAttr(anchorId)}">
              <div class="checklist-group-header">
                <h2 class="checklist-group-title">
                  <span class="checklist-group-icon" aria-hidden="true">${iconSvg(cat.icon || 'layers', 18)}</span>
                  <span>${escapeHtml(title)}</span>
                </h2>
                <span class="${badgeClass(catBadgeType)}">${escapeHtml(catBadgeLabel)}</span>
              </div>
              ${intro ? `<p style="font-size: 0.92rem; color: #64748B; margin-bottom: 16px; line-height: 1.55;">${escapeHtml(intro)}</p>` : ''}
              <div class="checklist-items-wrap">
                ${itemsHtml}
              </div>
            </div>`;
}

export function renderEquipmentChecklistStructuredSection(
  section: PageSectionInput,
  rootPrefix: string,
  helpers: RenderHelpers
): string | null {
  const style = getLayoutStyle(section);
  if (!style.startsWith('equipment_')) return null;

  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};
  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;

  switch (style) {
    case 'equipment_hero_showcase': {
      const bg = resolveAssetUrl(
        String(data.backgroundImageUrl || data.imageUrl || 'images/himalayan-bg.jpg'),
        rootPrefix,
        'images/himalayan-bg.jpg'
      );
      const badge = String(data.badge || '').trim();
      const title = String(data.title || section.heading || 'Nepal Trekking Equipment Checklist');
      const desc = String(data.description || section.subheading || '');
      const primaryLabel = String(data.primaryCtaLabel || data.ctaLabel || 'Start Packing Checklist');
      const primaryUrl = String(data.primaryCtaUrl || data.ctaUrl || '#checklist-start');
      const secondaryLabel = String(data.secondaryCtaLabel || '').trim();
      const secondaryUrl = String(data.secondaryCtaUrl || '#rental-guide');

      return `<section class="guide-hero-section" style="background: linear-gradient(180deg, rgba(7, 29, 54, 0.62) 0%, rgba(7, 29, 54, 0.85) 100%), url('${escapeAttr(bg)}') center/cover no-repeat;">
      <div class="container">
        ${badge ? `<span class="badge-alpine">${escapeHtml(badge)}</span>` : ''}
        <h1 class="guide-hero-title">${escapeHtml(title)}</h1>
        ${desc ? `<p class="guide-hero-desc">${escapeHtml(desc)}</p>` : ''}
        <div class="guide-hero-actions">
          <a href="${escapeAttr(primaryUrl)}" class="btn btn-primary">
            <span>${escapeHtml(primaryLabel)}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
          </a>
          ${
            secondaryLabel
              ? `<a href="${escapeAttr(secondaryUrl)}" class="guide-hero-secondary-btn">
            ${iconSvg('tag', 16)}
            <span>${escapeHtml(secondaryLabel)}</span>
          </a>`
              : ''
          }
        </div>
      </div>
    </section>`;
    }

    case 'equipment_progress_tracker': {
      const title = String(data.title || section.heading || 'Your Packing Progress');
      const resetLabel = String(data.resetButtonLabel || 'Reset All');
      return `<div class="checklist-progress-container">
              <div class="checklist-progress-header">
                <div class="checklist-progress-icon" aria-hidden="true">${iconSvg(data.icon || 'check_square', 22)}</div>
                <div>
                  <h2 style="font-size: 1.08rem; color: #0F172A; margin: 0; font-weight: 800;">${escapeHtml(title)}</h2>
                  <p style="font-size: 0.85rem; color: #64748B; margin: 2px 0 0 0;" id="checklist-counter">0 of 0 items packed (0%)</p>
                </div>
              </div>
              <div class="checklist-bar-track">
                <div class="checklist-bar-fill" id="checklist-bar"></div>
              </div>
              <button id="reset-checklist-btn" type="button" class="checklist-reset-btn">${escapeHtml(resetLabel)}</button>
            </div>`;
    }

    case 'equipment_checklist_category': {
      return renderCategoryCardHtml(data, section.heading, section.sectionKey, helpers);
    }

    case 'equipment_checklist_all': {
      const groups = Array.isArray(data.groups) ? data.groups : [];
      return groups
        .map((g: any, idx: number) =>
          renderCategoryCardHtml(g || {}, g?.title || null, `cat-${idx + 1}`, helpers)
        )
        .join('\n\n');
    }

    case 'equipment_rental_guide': {
      const anchorId = String(data.anchorId || 'rental-guide').replace(/^#/, '');
      const heading = String(
        data.heading || section.heading || 'Buying vs Renting Gear in Thamel, Kathmandu'
      );
      const intro = String(data.intro || section.subheading || '').trim();
      const headers = Array.isArray(data.columnHeaders)
        ? data.columnHeaders
        : Array.isArray(data.columns)
          ? data.columns
          : ['Gear Item', 'Buy or Rent?', 'Rental Rate (Per Day)', 'Purchase Price (Thamel)'];
      const rows = Array.isArray(data.rentalRows) ? data.rentalRows : [];
      const calloutTone =
        CALLOUT_TONE_CLASSES[String(data.calloutTone || 'info')] || CALLOUT_TONE_CLASSES.info;
      const calloutStrong = String(data.calloutStrong || '').trim();
      const calloutBody = String(data.calloutBody || '').trim();

      const rowsHtml = rows
        .map((r: any) => {
          const tone =
            RENTAL_TONE_STYLES[String(r.tone || 'emerald')] || RENTAL_TONE_STYLES.emerald;
          return `<tr>
                      <td data-label="${escapeAttr(headers[0] || 'Gear Item')}">
                        <div style="display: flex; align-items: center; gap: 12px;">
                          <span style="width: 34px; height: 34px; border-radius: 10px; background: ${tone.bg}; border: 1px solid ${tone.border}; color: ${tone.color}; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;" aria-hidden="true">${iconSvg(r.icon || 'tag', 18)}</span>
                          <strong>${escapeHtml(r.gearName || '')}</strong>
                        </div>
                      </td>
                      <td data-label="Recommendation">
                        <span style="display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; color: ${tone.color}; background: ${tone.bg}; border: 1px solid ${tone.border}; border-radius: 999px; padding: 4px 10px; font-size: 0.85rem; font-weight: 700;">
                          ${recIconSvg(r.recommendationKind)}
                          <span>${escapeHtml(r.recommendationLabel || '')}</span>
                        </span>
                      </td>
                      <td data-label="Rental / Day"><span style="text-align: right;"><span style="white-space: nowrap;">${escapeHtml(r.rentalRatePrimary || '')}</span>${r.rentalRateSecondary ? ` <span style="white-space: nowrap; color: #64748B;">${escapeHtml(r.rentalRateSecondary)}</span>` : ''}</span></td>
                      <td data-label="Purchase Price"><span style="text-align: right;"><span style="white-space: nowrap;">${escapeHtml(r.purchasePricePrimary || '')}</span>${r.purchasePriceSecondary ? ` <span style="white-space: nowrap; color: #64748B;">${escapeHtml(r.purchasePriceSecondary)}</span>` : ''}</span></td>
                    </tr>`;
        })
        .join('\n');

      return `<div id="${escapeAttr(anchorId)}" class="checklist-rental-card">
              <h2 class="checklist-group-title" style="font-size: 1.45rem; color: #0F172A; font-weight: 800; margin-bottom: 10px;">
                <span class="checklist-group-icon" aria-hidden="true">${iconSvg(data.icon || 'tag', 18)}</span>
                <span>${escapeHtml(heading)}</span>
              </h2>
              ${intro ? `<p style="color: #475569; font-size: 0.96rem; line-height: 1.65; margin-bottom: 18px;">${escapeHtml(intro)}</p>` : ''}
              <div class="guide-data-table-wrap">
                <table class="guide-data-table responsive-cards">
                  <thead>
                    <tr>
                      ${headers.map((h: any) => `<th>${escapeHtml(h)}</th>`).join('')}
                    </tr>
                  </thead>
                  <tbody>
                    ${rowsHtml}
                  </tbody>
                </table>
              </div>
              ${
                calloutStrong || calloutBody
                  ? `<div class="guide-callout ${calloutTone.cls}" style="margin: 20px 0 0 0; border-left: none;">
                <div class="guide-callout-icon" style="display: flex; align-items: center; justify-content: center; color: ${calloutTone.iconColor};">${iconSvg('info', 20)}</div>
                <div>
                  <p style="font-size: 0.92rem; color: ${calloutTone.textColor}; margin: 0; line-height: 1.55;">
                    ${calloutStrong ? `<strong>${escapeHtml(calloutStrong)}</strong> ` : ''}${escapeHtml(calloutBody)}
                  </p>
                </div>
              </div>`
                  : ''
              }
            </div>`;
    }

    case 'equipment_sidebar_nav': {
      const title = String(data.title || section.heading || 'Checklist Categories');
      const navLinks = Array.isArray(data.navLinks) ? data.navLinks : [];
      const relatedTitle = String(data.relatedTitle || 'Related Guides');
      const relatedGuides = Array.isArray(data.relatedGuides) ? data.relatedGuides : [];

      return `<aside>
            <div class="guide-sidebar-nav">
              <h2 class="guide-sidebar-title">${escapeHtml(title)}</h2>
              <ul class="guide-sidebar-links">
                ${navLinks
                  .map(
                    (l: any) =>
                      `<li><a href="${escapeAttr(l.href || '#')}">${iconSvg(l.icon || 'layers', 16)}<span>${escapeHtml(l.label || '')}</span></a></li>`
                  )
                  .join('\n')}
              </ul>
              ${
                relatedGuides.length > 0
                  ? `<div style="margin-top: 24px; padding-top: 20px; border-top: 1px solid #E2E8F0;">
                <h3 style="font-size: 0.95rem; font-weight: 800; color: #0F172A; margin-bottom: 8px;">${escapeHtml(relatedTitle)}</h3>
                ${relatedGuides
                  .map(
                    (g: any, idx: number) =>
                      `<a href="${escapeAttr(g.href || '#')}" style="font-size: 0.88rem; color: #047857; font-weight: 600; text-decoration: none; display: block;${idx < relatedGuides.length - 1 ? ' margin-bottom: 6px;' : ''}">→ ${escapeHtml(g.label || '')}</a>`
                  )
                  .join('\n')}
              </div>`
                  : ''
              }
            </div>
          </aside>`;
    }

    default:
      return null;
  }
}

/**
 * Full-page compositor for `/equipment-checklist` so hero sits above the
 * 2-column `.checklist-main-section > .container > .guide-layout-split` layout
 * (left `.guide-body-content` + right sticky `<aside>`) and emits the
 * interactive localStorage progress tracker script.
 */
export function renderEquipmentChecklistPageComposition(
  visibleSections: PageSectionInput[],
  rootPrefix: string,
  helpers: RenderHelpers,
  renderFallback: (section: PageSectionInput) => string
): { bodyHtml: string; inlineScript: string } | null {
  const hasEquipmentSections = visibleSections.some((s) =>
    getLayoutStyle(s).startsWith('equipment_')
  );
  if (!hasEquipmentSections) return null;

  const heroBlocks: string[] = [];
  const mainBodyBlocks: string[] = [];
  const sidebarBlocks: string[] = [];
  let trackerConfig: Record<string, any> | null = null;

  for (const sec of visibleSections) {
    const style = getLayoutStyle(sec);
    if (style === 'equipment_hero_showcase') {
      const h = renderEquipmentChecklistStructuredSection(sec, rootPrefix, helpers);
      if (h) heroBlocks.push(h);
    } else if (style === 'equipment_sidebar_nav') {
      const h = renderEquipmentChecklistStructuredSection(sec, rootPrefix, helpers);
      if (h) sidebarBlocks.push(h);
    } else if (style.startsWith('equipment_')) {
      if (style === 'equipment_progress_tracker' && sec.contentJson && typeof sec.contentJson === 'object') {
        trackerConfig = sec.contentJson as Record<string, any>;
      }
      const h = renderEquipmentChecklistStructuredSection(sec, rootPrefix, helpers);
      if (h) mainBodyBlocks.push(h);
    } else {
      mainBodyBlocks.push(renderFallback(sec));
    }
  }

  const splitHtml =
    mainBodyBlocks.length > 0 || sidebarBlocks.length > 0
      ? `<section id="checklist-start" class="checklist-main-section">
      <div class="container">
        <div class="guide-layout-split">
          <div class="guide-body-content">
            ${mainBodyBlocks.join('\n\n')}
          </div>
          ${sidebarBlocks.join('\n')}
        </div>
      </div>
    </section>`
      : '';

  const storagePrefix = JSON.stringify(
    String(trackerConfig?.storageKeyPrefix || 'nht_gear_')
  );
  const confirmMsg = JSON.stringify(
    String(trackerConfig?.resetConfirmMessage || 'Reset your packing checklist?')
  );
  const counterTemplate = JSON.stringify(
    String(trackerConfig?.counterTemplate || '{checked} of {total} items packed ({pct}%)')
  );
  const persist = trackerConfig?.enablePersistence !== false;

  const inlineScript = `
  <script>
    document.addEventListener('DOMContentLoaded', () => {
      const checkboxes = document.querySelectorAll('.gear-check');
      const counterEl = document.getElementById('checklist-counter');
      const barEl = document.getElementById('checklist-bar');
      const resetBtn = document.getElementById('reset-checklist-btn');
      const STORAGE_PREFIX = ${storagePrefix};
      const PERSIST = ${persist ? 'true' : 'false'};
      const TEMPLATE = ${counterTemplate};

      checkboxes.forEach((cb) => {
        const id = cb.getAttribute('data-id');
        if (PERSIST && localStorage.getItem(STORAGE_PREFIX + id) === '1') {
          cb.checked = true;
          cb.closest('.checklist-item')?.classList.add('checked');
        }
        cb.addEventListener('change', () => {
          if (cb.checked) {
            if (PERSIST) localStorage.setItem(STORAGE_PREFIX + id, '1');
            cb.closest('.checklist-item')?.classList.add('checked');
          } else {
            if (PERSIST) localStorage.removeItem(STORAGE_PREFIX + id);
            cb.closest('.checklist-item')?.classList.remove('checked');
          }
          updateProgress();
        });
      });

      function updateProgress() {
        const total = checkboxes.length;
        const checked = document.querySelectorAll('.gear-check:checked').length;
        const pct = total > 0 ? Math.round((checked / total) * 100) : 0;
        if (counterEl) {
          counterEl.textContent = TEMPLATE
            .replace(/\\{checked\\}/g, String(checked))
            .replace(/\\{total\\}/g, String(total))
            .replace(/\\{pct\\}/g, String(pct));
        }
        if (barEl) barEl.style.width = pct + '%';
      }

      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          if (confirm(${confirmMsg})) {
            checkboxes.forEach((cb) => {
              cb.checked = false;
              cb.closest('.checklist-item')?.classList.remove('checked');
              if (PERSIST) localStorage.removeItem(STORAGE_PREFIX + cb.getAttribute('data-id'));
            });
            updateProgress();
          }
        });
      }

      updateProgress();
    });
  </script>`;

  return {
    bodyHtml: [...heroBlocks, splitHtml].filter(Boolean).join('\n\n'),
    inlineScript,
  };
}
