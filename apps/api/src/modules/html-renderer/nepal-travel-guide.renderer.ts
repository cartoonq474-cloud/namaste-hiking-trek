/**
 * Dedicated HTML renderer for all 10 structured Nepal Travel Guide sections
 * (`layoutStyle: 'travel_guide_*'`) mirroring `nepal-travel-guide.html` 1-to-1,
 * including the `.guide-layout-split` composition pairing article sections with
 * the sticky `.guide-sidebar-nav`.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

export interface TravelGuideRenderableSection {
  sectionKey: string;
  blockType: string;
  heading: string | null;
  subheading: string | null;
  contentJson: unknown;
}

const SEASON_COLORS: Record<string, string> = {
  emerald: '#10B981',
  alpine: '#2C82C9',
  violet: '#8B5CF6',
  slate: '#64748B',
};

const SPLIT_BODY_STYLES = new Set([
  'travel_guide_seasons',
  'travel_guide_ams',
  'travel_guide_currency',
  'travel_guide_etiquette',
  'travel_guide_flights',
  'travel_guide_faqs',
]);

function getStyle(section: TravelGuideRenderableSection): string {
  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, unknown>)
      : {};
  return String(data.layoutStyle || data.heroStyle || '');
}

function renderIconSvg(name: string, size = 20, stroke = 'currentColor'): string {
  const common = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  switch (name) {
    case 'calendar':
      return `<svg ${common}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`;
    case 'mountain':
      return `<svg ${common}><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>`;
    case 'shield':
      return `<svg ${common}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`;
    case 'passport':
      return `<svg ${common}><rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="10" r="3.5"/><path d="M8.5 10h7"/><line x1="8.5" y1="17.5" x2="15.5" y2="17.5"/></svg>`;
    case 'backpack':
      return `<svg ${common}><path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M8 21v-5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v5"/><path d="M8 10h8"/></svg>`;
    case 'shield_plus':
      return `<svg ${common}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>`;
    case 'medkit':
      return `<svg ${common}><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M12 11v6"/><path d="M9 14h6"/></svg>`;
    case 'droplet':
      return `<svg ${common}><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`;
    case 'footprints':
      return `<svg ${common}><path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/></svg>`;
    case 'bed':
      return `<svg ${common}><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg>`;
    case 'activity':
      return `<svg ${common}><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`;
    case 'handshake':
      return `<svg ${common}><path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/></svg>`;
    case 'rotate_cw':
      return `<svg ${common}><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`;
    case 'camera':
      return `<svg ${common}><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`;
    case 'banknote':
      return `<svg ${common}><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>`;
    case 'plane':
      return `<svg ${common}><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`;
    case 'help_circle':
      return `<svg ${common}><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    case 'alert_triangle':
      return `<svg ${common}><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    case 'lightbulb':
    default:
      return `<svg ${common}><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`;
  }
}

function injectInlineLinks(
  text: string,
  links: Array<{ label?: string; url?: string }>,
  helpers: RenderHelpers
): string {
  let html = helpers.escapeHtml(text);
  for (const lnk of links) {
    const label = String(lnk?.label || '').trim();
    const url = String(lnk?.url || '').trim();
    if (!label || !url) continue;
    const escapedLabel = helpers.escapeHtml(label);
    const anchor = `<a href="${helpers.escapeAttr(url)}" style="color: #10B981; font-weight: 600;">${escapedLabel}</a>`;
    if (html.includes(escapedLabel)) {
      html = html.replace(escapedLabel, anchor);
    }
  }
  return html;
}

function renderArticleBlock(
  section: TravelGuideRenderableSection,
  helpers: RenderHelpers
): string {
  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};
  const style = getStyle(section);
  const { escapeHtml, escapeAttr } = helpers;

  switch (style) {
    case 'travel_guide_seasons': {
      const seasons = Array.isArray(data.seasons) ? data.seasons : [];
      return `<div id="${escapeAttr(section.sectionKey || 'seasons')}" style="margin-bottom: 48px;">
        <h2 style="font-size: 1.9rem; color: #0F172A; font-weight: 800; margin-bottom: 16px;">${escapeHtml(data.heading || section.heading || '')}</h2>
        ${data.intro || section.subheading ? `<p style="color: #475569; font-size: 1.05rem; line-height: 1.7; margin-bottom: 20px;">${escapeHtml(data.intro || section.subheading)}</p>` : ''}
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; margin-bottom: 20px;">
          ${seasons
            .map((s: any) => {
              const color = SEASON_COLORS[String(s.tone || 'emerald')] || '#10B981';
              const links = Array.isArray(s.featuredLinks) ? s.featuredLinks : [];
              return `<div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 16px; padding: 22px;">
                <span style="font-size: 0.85rem; font-weight: 800; color: ${color}; text-transform: uppercase;">${escapeHtml(s.badge || '')}</span>
                <h3 style="font-size: 1.25rem; color: #0F172A; margin: 6px 0 10px 0;">${escapeHtml(s.title || '')}</h3>
                <p style="font-size: 0.92rem; color: #64748B; line-height: 1.6;">${injectInlineLinks(String(s.description || ''), links, helpers)}</p>
              </div>`;
            })
            .join('\n')}
        </div>
      </div>`;
    }

    case 'travel_guide_ams': {
      const rules = Array.isArray(data.rules) ? data.rules : [];
      return `<div id="${escapeAttr(section.sectionKey || 'ams')}" style="margin-bottom: 48px;">
        <h2 style="font-size: 1.9rem; color: #0F172A; font-weight: 800; margin-bottom: 16px;">${escapeHtml(data.heading || section.heading || '')}</h2>
        ${data.intro || section.subheading ? `<p style="color: #475569; font-size: 1.05rem; line-height: 1.7; margin-bottom: 20px;">${escapeHtml(data.intro || section.subheading)}</p>` : ''}
        ${
          data.warningTitle || data.warningBody
            ? `<div class="guide-callout guide-callout-warning" style="border-left: none;">
                <div class="guide-callout-icon" style="display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 10px; background: #FEF3C7; color: #D97706;">
                  ${renderIconSvg('alert_triangle', 22)}
                </div>
                <div>
                  <h4 style="font-size: 1.1rem; color: #92400E; margin-bottom: 4px; font-weight: 800;">${escapeHtml(data.warningTitle || '')}</h4>
                  <p style="font-size: 0.95rem; color: #78350F; margin: 0; line-height: 1.55;">${escapeHtml(data.warningBody || '')}</p>
                </div>
              </div>`
            : ''
        }
        <div style="display: flex; flex-direction: column; gap: 14px; margin-top: 20px;">
          ${rules
            .map(
              (r: any) => `<div style="display: flex; gap: 14px; align-items: flex-start; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; padding: 18px;">
                <span style="width: 38px; height: 38px; border-radius: 10px; background: #ECFDF5; color: #059669; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  ${renderIconSvg(String(r.icon || 'activity'), 20)}
                </span>
                <div>
                  <strong style="color: #0F172A; font-size: 1.05rem;">${escapeHtml(r.title || '')}</strong>
                  <p style="font-size: 0.93rem; color: #475569; margin-top: 4px; line-height: 1.55;">${escapeHtml(r.description || '')}</p>
                </div>
              </div>`
            )
            .join('\n')}
        </div>
      </div>`;
    }

    case 'travel_guide_currency': {
      const cols = Array.isArray(data.columns) && data.columns.length === 4
        ? data.columns
        : ['Expense Item', 'Typical Cost (NPR)', 'Approx. USD ($)', 'Notes'];
      const expenses = Array.isArray(data.expenses) ? data.expenses : [];
      return `<div id="${escapeAttr(section.sectionKey || 'currency')}" style="margin-bottom: 48px;">
        <h2 style="font-size: 1.9rem; color: #0F172A; font-weight: 800; margin-bottom: 16px;">${escapeHtml(data.heading || section.heading || '')}</h2>
        ${data.intro || section.subheading ? `<p style="color: #475569; font-size: 1.05rem; line-height: 1.7; margin-bottom: 20px;">${escapeHtml(data.intro || section.subheading)}</p>` : ''}
        <div class="guide-data-table-wrap">
          <table class="guide-data-table">
            <thead>
              <tr>${cols.map((c: string) => `<th>${escapeHtml(c)}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${expenses
                .map(
                  (e: any) => `<tr>
                    <td><strong>${escapeHtml(e.item || '')}</strong></td>
                    <td>${escapeHtml(e.costNpr || '')}</td>
                    <td>${escapeHtml(e.costUsd || '')}</td>
                    <td>${escapeHtml(e.notes || '')}</td>
                  </tr>`
                )
                .join('\n')}
            </tbody>
          </table>
        </div>
        ${
          data.atmTipTitle || data.atmTipBody
            ? `<div style="display: flex; align-items: flex-start; gap: 10px; color: #475569; font-size: 0.95rem; line-height: 1.65;">
                <span style="flex-shrink: 0; margin-top: 3px;">${renderIconSvg('lightbulb', 18, '#2563EB')}</span>
                <p style="margin: 0;"><strong>${escapeHtml(data.atmTipTitle || '')}</strong> ${escapeHtml(data.atmTipBody || '')}${data.atmTipEmphasis ? ` <em>${escapeHtml(data.atmTipEmphasis)}</em>` : ''}</p>
              </div>`
            : ''
        }
      </div>`;
    }

    case 'travel_guide_etiquette': {
      const cards = Array.isArray(data.cards) ? data.cards : [];
      return `<div id="${escapeAttr(section.sectionKey || 'etiquette')}" style="margin-bottom: 48px;">
        <h2 style="font-size: 1.9rem; color: #0F172A; font-weight: 800; margin-bottom: 16px;">${escapeHtml(data.heading || section.heading || '')}</h2>
        ${data.intro || section.subheading ? `<p style="color: #475569; font-size: 1.05rem; line-height: 1.7; margin-bottom: 20px;">${escapeHtml(data.intro || section.subheading)}</p>` : ''}
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px;">
          ${cards
            .map(
              (c: any) => `<div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 20px;">
                <h4 style="font-size: 1.05rem; color: #0F172A; margin-bottom: 8px; display: flex; align-items: center; gap: 10px;">
                  <span style="width: 32px; height: 32px; border-radius: 8px; background: #ECFDF5; color: #059669; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">
                    ${renderIconSvg(String(c.icon || 'handshake'), 17)}
                  </span>
                  <span>${escapeHtml(c.title || '')}</span>
                </h4>
                <p style="font-size: 0.9rem; color: #64748B; line-height: 1.6;">${escapeHtml(c.description || '')}</p>
              </div>`
            )
            .join('\n')}
        </div>
      </div>`;
    }

    case 'travel_guide_flights': {
      const tone = String(data.calloutTone || 'info');
      const toneStyles =
        tone === 'warning'
          ? { cls: 'guide-callout-warning', iconBg: '#FEF3C7', iconCol: '#D97706', titleCol: '#92400E', bodyCol: '#78350F', icon: 'alert_triangle' }
          : tone === 'emerald'
            ? { cls: 'guide-callout-info', iconBg: '#D1FAE5', iconCol: '#059669', titleCol: '#065F46', bodyCol: '#047857', icon: 'shield' }
            : { cls: 'guide-callout-info', iconBg: '#DBEAFE', iconCol: '#2563EB', titleCol: '#1E40AF', bodyCol: '#1E3A8A', icon: 'lightbulb' };

      return `<div id="${escapeAttr(section.sectionKey || 'flights')}" style="margin-bottom: 48px;">
        <h2 style="font-size: 1.9rem; color: #0F172A; font-weight: 800; margin-bottom: 16px;">${escapeHtml(data.heading || section.heading || '')}</h2>
        ${data.body ? `<p style="color: #475569; font-size: 1.05rem; line-height: 1.7; margin-bottom: 20px;">${escapeHtml(data.body)}</p>` : ''}
        ${
          data.calloutTitle || data.calloutBody
            ? `<div class="guide-callout ${toneStyles.cls}" style="border-left: none;">
                <div class="guide-callout-icon" style="display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 10px; background: ${toneStyles.iconBg}; color: ${toneStyles.iconCol};">
                  ${renderIconSvg(toneStyles.icon, 22)}
                </div>
                <div>
                  <h4 style="font-size: 1.1rem; color: ${toneStyles.titleCol}; margin-bottom: 4px; font-weight: 800;">${escapeHtml(data.calloutTitle || '')}</h4>
                  <p style="font-size: 0.95rem; color: ${toneStyles.bodyCol}; margin: 0; line-height: 1.55;">${escapeHtml(data.calloutBody || '')}</p>
                </div>
              </div>`
            : ''
        }
      </div>`;
    }

    case 'travel_guide_faqs': {
      const items = Array.isArray(data.items) ? data.items : [];
      const bubbleSvg =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
      return `<div id="${escapeAttr(section.sectionKey || 'faqs')}" style="margin-bottom: 48px;">
        <h2 style="font-size: 1.9rem; color: #0F172A; font-weight: 800; margin-bottom: 24px;">${escapeHtml(data.heading || section.heading || '')}</h2>
        <div class="faq-frame-container">
          ${items
            .map((item: any, idx: number) => {
              const answerHtml = injectInlineLinks(
                String(item.answer || ''),
                item.linkLabel && item.linkUrl
                  ? [{ label: item.linkLabel, url: item.linkUrl }]
                  : [],
                helpers
              );
              return `<div class="faq-accordion-item${idx === 0 ? ' active' : ''}">
                <button type="button" class="faq-accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
                  <span class="faq-header-left">
                    <span class="faq-icon-bubble" aria-hidden="true">${bubbleSvg}</span>
                    <span class="faq-question-title">${escapeHtml(item.question || '')}</span>
                  </span>
                  <span class="faq-chevron" aria-hidden="true">▼</span>
                </button>
                <div class="faq-accordion-body">
                  <p>${answerHtml}</p>
                </div>
              </div>`;
            })
            .join('\n')}
        </div>
      </div>`;
    }

    default:
      return '';
  }
}

function renderSidebarAside(
  section: TravelGuideRenderableSection,
  helpers: RenderHelpers
): string {
  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};
  const { escapeHtml, escapeAttr } = helpers;
  const tocLinks = Array.isArray(data.tocLinks) ? data.tocLinks : [];
  const dedicatedLinks = Array.isArray(data.dedicatedLinks) ? data.dedicatedLinks : [];

  const expertCta =
    data.expertButtonOpensInquiry !== false
      ? `<button class="btn btn-primary open-inquiry-btn" style="width: 100%; font-size: 0.85rem; padding: 8px;">${escapeHtml(data.expertButtonLabel || 'Ask an Expert')}</button>`
      : `<a href="${escapeAttr(data.expertButtonUrl || '/contact')}" class="btn btn-primary" style="display: block; width: 100%; font-size: 0.85rem; padding: 8px; text-decoration: none;">${escapeHtml(data.expertButtonLabel || 'Ask an Expert')}</a>`;

  return `<aside>
    <div class="guide-sidebar-nav">
      <h3 class="guide-sidebar-title">${escapeHtml(data.tocTitle || section.heading || 'Guide Table of Contents')}</h3>
      <ul class="guide-sidebar-links">
        ${tocLinks
          .map(
            (lnk: any) =>
              `<li><a href="${escapeAttr(lnk.anchor || '#seasons')}">${renderIconSvg(String(lnk.icon || 'mountain'), 16)}<span>${escapeHtml(lnk.label || '')}</span></a></li>`
          )
          .join('\n')}
      </ul>
      ${
        dedicatedLinks.length
          ? `<div style="margin-top: 24px; padding-top: 20px; border-top: 1px solid #E2E8F0;">
              <h4 style="font-size: 0.95rem; font-weight: 800; color: #0F172A; margin-bottom: 8px;">${escapeHtml(data.dedicatedTitle || 'Explore Dedicated Guides')}</h4>
              <div style="display: flex; flex-direction: column; gap: 8px;">
                ${dedicatedLinks
                  .map(
                    (lnk: any) =>
                      `<a href="${escapeAttr(lnk.url || '#')}" style="font-size: 0.88rem; color: #10B981; font-weight: 600; text-decoration: none;">→ ${escapeHtml(lnk.label || '')}</a>`
                  )
                  .join('\n')}
              </div>
            </div>`
          : ''
      }
      <div style="margin-top: 24px; background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 12px; padding: 16px; text-align: center;">
        <h4 style="font-size: 0.95rem; color: #065F46; margin-bottom: 4px; font-weight: 800;">${escapeHtml(data.expertBoxTitle || 'Have Specific Questions?')}</h4>
        <p style="font-size: 0.82rem; color: #047857; margin-bottom: 12px;">${escapeHtml(data.expertBoxDesc || 'Talk directly with our Kathmandu expedition experts.')}</p>
        ${expertCta}
      </div>
    </div>
  </aside>`;
}

export function renderTravelGuideStructuredSection(
  section: TravelGuideRenderableSection,
  rootPrefix: string,
  helpers: RenderHelpers
): string | null {
  const style = getStyle(section);
  if (!style.startsWith('travel_guide_')) return null;

  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};
  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;

  switch (style) {
    case 'travel_guide_hero': {
      const bg = resolveAssetUrl(
        String(data.backgroundImageUrl || data.imageUrl || 'images/himalayan-bg.jpg'),
        rootPrefix,
        'images/himalayan-bg.jpg'
      );
      const chips = Array.isArray(data.metaChips) ? data.metaChips : [];
      return `<section class="guide-hero-section" style="background-image: linear-gradient(180deg, rgba(7, 29, 54, 0.62) 0%, rgba(7, 29, 54, 0.85) 100%), url('${escapeAttr(bg)}');">
        <div class="container">
          ${data.eyebrowBadge ? `<span class="badge-alpine" style="margin-bottom: 14px;">${escapeHtml(data.eyebrowBadge)}</span>` : ''}
          <h1 class="guide-hero-title">${escapeHtml(data.title || section.heading || '')}</h1>
          ${data.description || section.subheading ? `<p class="guide-hero-desc">${escapeHtml(data.description || section.subheading)}</p>` : ''}
          ${
            chips.length
              ? `<div class="guide-hero-meta">${chips
                  .map(
                    (c: any) =>
                      `<span class="guide-meta-chip">${renderIconSvg(String(c.icon || 'shield'), 15, '#34D399')}<span>${escapeHtml(c.label || '')}</span></span>`
                  )
                  .join('\n')}</div>`
              : ''
          }
        </div>
      </section>`;
    }

    case 'travel_guide_pillars': {
      const pillars = Array.isArray(data.pillars) ? data.pillars : [];
      return `<section id="${escapeAttr(section.sectionKey || 'pillars')}" class="section-padding" style="background: #F8FAFC;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 32px;">
            <h2 style="font-size: 2.2rem; color: #0F172A; font-weight: 800;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p style="color: #64748B; max-width: 650px; margin: 8px auto 0 auto; font-size: 1rem;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="guide-hub-grid">
            ${pillars
              .map(
                (p: any) => `<a href="${escapeAttr(p.linkUrl || '#')}" class="guide-card">
                  <div class="guide-card-icon-wrap">${renderIconSvg(String(p.icon || 'passport'), 24)}</div>
                  <h3 class="guide-card-title">${escapeHtml(p.title || '')}</h3>
                  <p class="guide-card-desc">${escapeHtml(p.description || '')}</p>
                  <div class="guide-card-link">${escapeHtml(p.linkLabel || 'Read Guide')} <span>→</span></div>
                </a>`
              )
              .join('\n')}
          </div>
        </div>
      </section>`;
    }

    case 'travel_guide_seasons':
    case 'travel_guide_ams':
    case 'travel_guide_currency':
    case 'travel_guide_etiquette':
    case 'travel_guide_flights':
    case 'travel_guide_faqs':
      return `<section class="section-padding"><div class="container">${renderArticleBlock(section, helpers)}</div></section>`;

    case 'travel_guide_sidebar':
      return `<section class="section-padding"><div class="container">${renderSidebarAside(section, helpers)}</div></section>`;

    case 'travel_guide_cta': {
      const primaryBtn =
        data.primaryCtaOpensInquiry !== false
          ? `<button class="btn btn-primary open-inquiry-btn" style="padding: 14px 28px;">${escapeHtml(data.primaryCtaLabel || 'Talk to a Trek Planner ↗')}</button>`
          : `<a href="${escapeAttr(data.primaryCtaUrl || 'custom-plan')}" class="btn btn-primary" style="padding: 14px 28px; text-decoration: none;">${escapeHtml(data.primaryCtaLabel || 'Talk to a Trek Planner ↗')}</a>`;
      const secondaryBtn = data.secondaryCtaLabel
        ? `<a href="${escapeAttr(data.secondaryCtaUrl || 'nepal-trekking-packages')}" class="btn" style="background: rgba(255,255,255,0.12); color: white; border: 1px solid rgba(255,255,255,0.3); padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 700;">${escapeHtml(data.secondaryCtaLabel)}</a>`
        : '';

      return `<section id="${escapeAttr(section.sectionKey || 'cta')}" style="background: linear-gradient(135deg, #071D36 0%, #0F172A 100%); color: white; padding: 60px 0; text-align: center;">
        <div class="container">
          <h2 style="font-size: 2.3rem; color: #FFFFFF; font-weight: 900; margin-bottom: 12px;">${escapeHtml(data.heading || section.heading || '')}</h2>
          ${data.description || section.subheading ? `<p style="font-size: 1.1rem; color: #CBD5E1; max-width: 680px; margin: 0 auto 24px auto;">${escapeHtml(data.description || section.subheading)}</p>` : ''}
          <div style="display: flex; gap: 14px; justify-content: center; flex-wrap: wrap;">
            ${primaryBtn}
            ${secondaryBtn}
          </div>
        </div>
      </section>`;
    }

    default:
      return null;
  }
}

/**
 * Composes a full `/nepal-travel-guide` page body by grouping the detailed
 * article blocks (`seasons`, `ams`, `currency`, `etiquette`, `flights`, `faqs`)
 * alongside the sticky `travel_guide_sidebar` inside `.guide-layout-split`.
 */
export function renderTravelGuidePageComposition(
  visibleSections: TravelGuideRenderableSection[],
  rootPrefix: string,
  helpers: RenderHelpers,
  renderFallback: (section: TravelGuideRenderableSection) => string
): { bodyHtml: string } | null {
  const hasSplitBody = visibleSections.some((s) => SPLIT_BODY_STYLES.has(getStyle(s)));
  const sidebarSection = visibleSections.find((s) => getStyle(s) === 'travel_guide_sidebar');
  if (!hasSplitBody && !sidebarSection) return null;

  const chunks: string[] = [];
  let splitEmitted = false;

  for (const sec of visibleSections) {
    const style = getStyle(sec);
    if (SPLIT_BODY_STYLES.has(style) || style === 'travel_guide_sidebar') {
      if (!splitEmitted) {
        splitEmitted = true;
        const bodyHtml = visibleSections
          .filter((s) => SPLIT_BODY_STYLES.has(getStyle(s)))
          .map((s) => renderArticleBlock(s, helpers))
          .join('\n\n');
        const asideHtml = sidebarSection ? renderSidebarAside(sidebarSection, helpers) : '';
        chunks.push(`<section class="section-padding">
          <div class="container">
            <div class="guide-layout-split">
              <div class="guide-body-content">
                ${bodyHtml}
              </div>
              ${asideHtml}
            </div>
          </div>
        </section>`);
      }
      continue;
    }

    const rendered = renderTravelGuideStructuredSection(sec, rootPrefix, helpers);
    chunks.push(rendered !== null ? rendered : renderFallback(sec));
  }

  return { bodyHtml: chunks.join('\n\n') };
}
