/**
 * Dedicated HTML renderer for the 15 structured About Us page sections
 * (`layoutStyle: 'about_*'`) mirroring `about-us.html`'s exact editorial layout & classes.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

const TONE_MAP: Record<string, { bg: string; color: string; border: string }> = {
  emerald: { bg: '#ecfdf5', color: '#059669', border: '#a7f3d0' },
  alpine: { bg: '#e0f2fe', color: '#2c82c9', border: '#bae6fd' },
  amber: { bg: '#fffbeb', color: '#d97706', border: '#fde68a' },
  navy: { bg: '#f1f5f9', color: '#0c2b4e', border: '#cbd5e1' },
};

function toneOf(tone: unknown, fallback = 'emerald') {
  const key = typeof tone === 'string' && tone in TONE_MAP ? tone : fallback;
  return TONE_MAP[key];
}

function getAboutIconSvg(icon: unknown, size = 22, stroke = 'currentColor'): string {
  const s = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  switch (String(icon || '')) {
    case 'user':
      return `<svg ${s}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
    case 'users':
      return `<svg ${s}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
    case 'calendar':
      return `<svg ${s}><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>`;
    case 'clock':
      return `<svg ${s}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
    case 'map_pin':
      return `<svg ${s}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
    case 'message':
      return `<svg ${s}><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M8 12h.01"/><path d="M12 12h.01"/><path d="M16 12h.01"/></svg>`;
    case 'compass':
      return `<svg ${s}><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`;
    case 'file_text':
      return `<svg ${s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`;
    case 'file_check':
      return `<svg ${s}><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m9 15 2 2 4-4"/></svg>`;
    case 'heart':
      return `<svg ${s}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`;
    case 'sunrise':
      return `<svg ${s}><path d="M12 2v8"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/></svg>`;
    case 'mountain':
      return `<svg ${s}><path d="m8 3 4 8 5-5 5 15H2L8 3z"/><path d="M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19"/></svg>`;
    case 'flag':
      return `<svg ${s}><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>`;
    case 'landmark':
      return `<svg ${s}><line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>`;
    case 'waves':
      return `<svg ${s}><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>`;
    case 'sun':
      return `<svg ${s}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
    case 'map':
      return `<svg ${s}><path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/></svg>`;
    case 'home':
      return `<svg ${s}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`;
    case 'leaf':
      return `<svg ${s}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
    case 'lifebuoy':
      return `<svg ${s}><circle cx="12" cy="12" r="10"/><path d="m4.93 4.93 4.24 4.24"/><path d="m14.83 9.17 4.24-4.24"/><path d="m14.83 14.83 4.24 4.24"/><path d="m9.17 14.83-4.24 4.24"/><circle cx="12" cy="12" r="4"/></svg>`;
    case 'plane':
      return `<svg ${s}><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`;
    case 'headphones':
      return `<svg ${s}><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>`;
    case 'credit_card':
      return `<svg ${s}><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>`;
    case 'building':
      return `<svg ${s}><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9h1"/><path d="M9 13h1"/><path d="M9 17h1"/></svg>`;
    case 'refresh':
      return `<svg ${s}><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>`;
    case 'shield':
    default:
      return `<svg ${s}><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>`;
  }
}

const GOOGLE_LOGO_SVG = (size = 22) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" style="flex-shrink: 0;">
    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.11 0-5.74-2.1-6.68-4.93H1.41v3.15C3.39 21.32 7.42 24 12 24z"/>
    <path fill="#FBBC05" d="M5.32 14.27c-.24-.72-.38-1.49-.38-2.27s.14-1.53.38-2.27V6.58H1.41C.51 8.37 0 10.13 0 12s.51 3.63 1.41 5.42l3.91-3.15z"/>
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.42 0 3.39 2.68 1.41 6.58l3.91 3.15c.94-2.83 3.57-4.98 6.68-4.98z"/>
  </svg>`;

const TA_LOGO_SVG = (size = 22) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true" style="flex-shrink: 0;">
    <circle cx="20" cy="20" r="19" fill="#34E0A1"/>
    <path d="M 6,15 C 6,11 13,8 20,8 C 27,8 34,11 34,15 C 36,13 33,9 31,8 C 25,6 15,6 9,8 C 7,9 4,13 6,15 Z" fill="#000000"/>
    <circle cx="13.5" cy="21.5" r="6.5" fill="#000000"/>
    <circle cx="13.5" cy="21.5" r="4.5" fill="#34E0A1"/>
    <circle cx="13.5" cy="21.5" r="2.2" fill="#000000"/>
    <circle cx="26.5" cy="21.5" r="6.5" fill="#000000"/>
    <circle cx="26.5" cy="21.5" r="4.5" fill="#34E0A1"/>
    <circle cx="26.5" cy="21.5" r="2.2" fill="#000000"/>
    <polygon points="20,26 17.2,20.5 22.8,20.5" fill="#000000"/>
  </svg>`;

const WA_ICON_SVG = (size = 18) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="#25D366" aria-hidden="true" style="flex-shrink: 0;"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>`;

export function renderAboutUsStructuredSection(
  section: {
    sectionKey: string;
    blockType: string;
    heading: string | null;
    subheading: string | null;
    contentJson: unknown;
  },
  rootPrefix: string,
  helpers: RenderHelpers
): string | null {
  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};
  const style = String(data.layoutStyle || data.heroStyle || '');
  if (!style.startsWith('about_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const secId = escapeAttr(section.sectionKey || style);

  switch (style) {
    case 'about_hero_showcase': {
      const portrait = resolveAssetUrl(
        String(data.portraitImageUrl || data.imageUrl || 'images/team/lal-gurung-3.jpeg'),
        rootPrefix,
        'images/team/lal-gurung-3.jpeg'
      );
      const rawBg = String(data.backgroundImageUrl || '').trim();
      const customBgStyle =
        rawBg && rawBg !== 'images/himalayan-bg.jpg'
          ? ` style="background-image: linear-gradient(100deg, rgba(7, 21, 38, 0.94) 0%, rgba(12, 43, 78, 0.84) 55%, rgba(7, 21, 38, 0.88) 100%), url('${escapeAttr(resolveAssetUrl(rawBg, rootPrefix, 'images/himalayan-bg.jpg'))}');"`
          : '';
      const trustItems = Array.isArray(data.trustItems) ? data.trustItems : [];
      const primaryIcon =
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>';
      const secondaryIcon =
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
      const primaryBtn =
        data.primaryCtaOpensInquiry !== false
          ? `<button type="button" class="btn-hero-primary open-inquiry-btn">${primaryIcon}<span>${escapeHtml(data.primaryCtaLabel || 'Plan With Our Team')}</span></button>`
          : `<a href="${escapeAttr(data.primaryCtaUrl || '#contact')}" class="btn-hero-primary">${primaryIcon}<span>${escapeHtml(data.primaryCtaLabel || 'Plan With Our Team')}</span></a>`;
      const secondaryBtn = data.secondaryCtaLabel
        ? `<a href="${escapeAttr(data.secondaryCtaUrl || '#our-team')}" class="btn-hero-glass">${secondaryIcon}<span>${escapeHtml(data.secondaryCtaLabel)}</span></a>`
        : '';
      const portraitObjPos =
        data.portraitObjectPosition && data.portraitObjectPosition !== 'center 18%'
          ? ` style="object-position: ${escapeAttr(data.portraitObjectPosition)};"`
          : '';

      return `<section id="${secId}" class="about-hero-fullscreen"${customBgStyle}>
      <div class="container">
        <div class="about-hero-grid">
          <div>
            <h1 class="about-hero-title">${escapeHtml(data.title || section.heading || '')}</h1>
            <p class="about-hero-lead">${escapeHtml(data.lead || section.subheading || '')}</p>
            <div class="about-hero-actions">${primaryBtn}${secondaryBtn}</div>
            ${
              trustItems.length
                ? `<div class="about-hero-trust-strip">${trustItems
                    .map(
                      (t: any) =>
                        `<div class="about-hero-trust-item"><span class="about-hero-trust-val">${escapeHtml(t.value || '')}</span><span class="about-hero-trust-lbl">${escapeHtml(t.label || '')}</span></div>`
                    )
                    .join('')}</div>`
                : ''
            }
          </div>
          <div class="about-hero-portrait-frame">
            <img src="${escapeAttr(portrait)}" alt="${escapeAttr(data.portraitAlt || '')}" loading="eager"${portraitObjPos}>
            <div class="about-hero-portrait-caption">
              <div class="about-hero-portrait-name">
                ${data.portraitShowStatusDot !== false ? '<span class="about-hero-portrait-dot" aria-hidden="true"></span>' : ''}
                <span>${escapeHtml(data.portraitName || '')}</span>
              </div>
              <div class="about-hero-portrait-role">${escapeHtml(data.portraitRole || '')}</div>
            </div>
          </div>
        </div>
      </div>
    </section>`;
    }

    case 'about_quick_facts': {
      const facts = Array.isArray(data.facts) ? data.facts : [];
      const fallbackIcons = ['user', 'calendar', 'clock', 'map_pin'];
      return `<section id="${secId}" class="section-padding" style="background: #ffffff; border-bottom: 1px solid #e2e8f0;">
      <div class="container">
        <div class="text-center" style="margin-bottom: 32px;">
          <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
          ${data.leadParagraph ? `<p style="color: #475569; max-width: 820px; margin: 12px auto 0 auto; font-size: 1.05rem; line-height: 1.8;">${escapeHtml(data.leadParagraph)}</p>` : ''}
          ${data.secondaryParagraph ? `<p style="color: #64748b; max-width: 820px; margin: 12px auto 0 auto; font-size: 0.98rem; line-height: 1.8;">${escapeHtml(data.secondaryParagraph)}</p>` : ''}
        </div>
        <div class="quick-facts-grid" style="margin-bottom: 32px;">
          ${facts
            .map(
              (f: any, idx: number) => `<div class="quick-fact-card">
                <div class="quick-fact-icon">${getAboutIconSvg(f.icon || fallbackIcons[idx % 4], 22, 'currentColor')}</div>
                <div>
                  <div style="font-size: 0.76rem; font-weight: 700; color: #64748b; text-transform: uppercase;">${escapeHtml(f.label || '')}</div>
                  <div style="font-weight: 700; color: #0C2B4E; font-size: 0.95rem;">${escapeHtml(f.value || '')}</div>
                  <div style="font-size: 0.8rem; color: #64748b;">${escapeHtml(f.detail || '')}</div>
                </div>
              </div>`
            )
            .join('')}
        </div>
        <div style="background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 16px; padding: 24px 28px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 16px; margin-top: 32px;">
          <div style="color: #1e293b; font-size: 1rem; font-weight: 600; line-height: 1.6; max-width: 820px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#10b981" style="vertical-align: -3px; margin-right: 6px; flex-shrink: 0;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            <strong>${escapeHtml(data.ctaPromptStrong || '')}</strong> ${escapeHtml(data.ctaPromptBody || '')}
          </div>
          <div style="display: flex; gap: 12px; justify-content: center; align-items: center; flex-wrap: wrap;">
            ${data.whatsappUrl ? `<a href="${escapeAttr(data.whatsappUrl)}" target="_blank" rel="noopener" class="btn btn-outline" style="border-radius: 9999px; padding: 10px 22px; font-size: 0.88rem; font-weight: 700; text-decoration: none; border: 1px solid #cbd5e1; color: #0C2B4E; background: #ffffff; display: inline-flex; align-items: center; gap: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.04); transition: all 0.2s ease;">${WA_ICON_SVG(18)}${escapeHtml(data.whatsappLabel || 'Message on WhatsApp')}</a>` : ''}
            ${data.emailUrl ? `<a href="${escapeAttr(data.emailUrl)}" class="btn btn-primary" style="border-radius: 9999px; padding: 10px 22px; font-size: 0.88rem; font-weight: 700; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s ease;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink: 0;"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>${escapeHtml(data.emailLabel || 'Send Us an Email')}</a>` : ''}
          </div>
        </div>
      </div>
    </section>`;
    }

    case 'about_why_us':
    case 'about_responsible_travel': {
      const isResponsible = style === 'about_responsible_travel';
      const pillars = Array.isArray(data.pillars) ? data.pillars : [];
      const fallbackIcons = isResponsible ? ['home', 'leaf', 'lifebuoy'] : ['message', 'compass', 'file_text', 'heart'];
      const fallbackTones = isResponsible ? ['emerald', 'emerald', 'emerald'] : ['emerald', 'alpine', 'emerald', 'alpine'];
      const gridOpen = isResponsible
        ? '<div class="about-three-col-grid">'
        : '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 24px;">';
      return `<section id="${secId}" class="section-padding" style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
      ${isResponsible ? '<span id="sustainability" aria-hidden="true"></span>' : ''}
      <div class="container">
        <div class="text-center" style="margin-bottom: 36px;">
          <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
          ${data.subheading || section.subheading ? `<p style="color: #64748b; max-width: 680px; margin: 8px auto 0 auto; font-size: 0.95rem;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
        </div>
        ${gridOpen}
          ${pillars
            .map((p: any, idx: number) => {
              const t = toneOf(p.tone || fallbackTones[idx % fallbackTones.length], 'emerald');
              const ic = p.icon || fallbackIcons[idx % fallbackIcons.length];
              return `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 28px; box-shadow: 0 4px 16px rgba(0,0,0,0.03); display: flex; flex-direction: column; justify-content: space-between;">
                <div>
                  <div style="width: 48px; height: 48px; border-radius: 12px; background: ${t.bg}; color: ${t.color}; display: flex; align-items: center; justify-content: center; margin-bottom: 18px;">${getAboutIconSvg(ic, 24, t.color)}</div>
                  <h3 style="font-size: 1.15rem; color: #0C2B4E; margin-bottom: 10px; font-weight: 700;">${escapeHtml(p.title || '')}</h3>
                  <p style="color: #475569; font-size: 0.92rem; line-height: 1.7; margin: 0;">${escapeHtml(p.description || '')}</p>
                </div>
              </div>`;
            })
            .join('')}
        </div>
      </div>
    </section>`;
    }

    case 'about_our_story': {
      const paras = Array.isArray(data.paragraphs) ? data.paragraphs : [];
      const milestones = Array.isArray(data.milestones) ? data.milestones : [];
      const photo = resolveAssetUrl(String(data.photoUrl || ''), rootPrefix, '');
      return `<section id="${secId}" class="section-padding" style="background: #ffffff; border-bottom: 1px solid #e2e8f0;">
      <div class="container">
        <div class="about-split-grid">
          <div>
            <h2 class="section-title" style="text-align: left; margin-bottom: 18px;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${paras.map((p: string) => `<p style="color: #475569; font-size: 0.96rem; line-height: 1.8; margin-bottom: 16px;">${escapeHtml(p)}</p>`).join('')}
            ${data.missionQuote ? `<div style="background: #f8fafc; border-left: 4px solid #10b981; padding: 14px 18px; border-radius: 0 12px 12px 0; color: #1e293b; font-size: 0.94rem; line-height: 1.7; font-style: italic;">${escapeHtml(data.missionQuote)}</div>` : ''}
          </div>
          ${photo ? `<div><div style="border-radius: 20px; overflow: hidden; box-shadow: 0 16px 36px rgba(12, 43, 78, 0.12); border: 1px solid #e2e8f0; background: #071526;"><img src="${escapeAttr(photo)}" alt="${escapeAttr(data.photoAlt || '')}" style="width: 100%; height: auto; display: block;" loading="lazy"></div></div>` : ''}
        </div>
        ${
          milestones.length
            ? `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 20px; padding: 40px 32px; box-shadow: 0 4px 20px rgba(0,0,0,0.03); margin-top: 48px;">
                <div style="text-align: center; margin-bottom: 32px;">
                  <h3 style="font-size: 1.5rem; color: #0C2B4E; margin: 0 0 8px 0; font-weight: 800;">${escapeHtml(data.timelineHeading || '')}</h3>
                  <p style="color: #64748b; font-size: 0.92rem; max-width: 640px; margin: 0 auto; line-height: 1.6;">${escapeHtml(data.timelineSubheading || '')}</p>
                </div>
                <div style="max-width: 800px; margin: 0 auto;">
                  ${milestones
                    .map(
                      (m: any, idx: number) => `<div class="timeline-milestone"${idx === milestones.length - 1 ? ' style="padding-bottom: 0;"' : ''}>
                        <div class="timeline-bullet"${m.highlighted ? ' style="background: #059669; border-color: #059669; color: white;"' : ''}>${escapeHtml(m.year || '')}</div>
                        <div>
                          <h4 style="font-size: 1.05rem; color: #0C2B4E; margin-bottom: 4px; font-weight: 700;">${escapeHtml(m.title || '')}</h4>
                          <p style="color: #64748b; font-size: 0.88rem; line-height: 1.6; margin: 0;">${escapeHtml(m.description || '')}</p>
                        </div>
                      </div>`
                    )
                    .join('')}
                </div>
              </div>`
            : ''
        }
      </div>
    </section>`;
    }

    case 'about_our_team': {
      const f = data.founder && typeof data.founder === 'object' ? data.founder : {};
      const members = Array.isArray(data.members) ? data.members : [];
      const fImg = resolveAssetUrl(String(f.photoUrl || ''), rootPrefix, '');
      const leadershipCount = members.filter((m: any) => m.category === 'leadership').length;
      const guideCount = members.filter((m: any) => m.category === 'guide' || !m.category).length;
      const logisticsCount = members.filter((m: any) => m.category === 'logistics').length;

      return `<section id="${secId}" class="section-padding" style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
      <div class="container">
        <div class="text-center" style="margin-bottom: 36px;">
          <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
          <p style="color: #64748b; max-width: 720px; margin: 8px auto 0 auto; font-size: 0.95rem;">${escapeHtml(data.subheading || section.subheading || '')}</p>
        </div>
        ${
          f.name
            ? `<div class="founder-card-wrapper" style="margin-bottom: 44px;">
                <div class="founder-img-col">
                  ${fImg ? `<img src="${escapeAttr(fImg)}" alt="${escapeAttr(f.photoAlt || f.name)}">` : ''}
                </div>
                <div class="founder-content-col">
                  <div class="founder-identity-bar" style="display: flex; align-items: center; gap: 12px; margin-bottom: 8px; flex-wrap: wrap;">
                    <span style="font-weight: 900; font-size: 1.4rem; color: #0C2B4E; font-family: var(--font-heading);">${escapeHtml(f.name)}</span>
                    ${f.badge ? `<span style="background: #ecfdf5; color: #059669; font-size: 0.8rem; font-weight: 700; padding: 4px 12px; border-radius: 9999px; text-transform: uppercase; border: 1px solid #a7f3d0;">${escapeHtml(f.badge)}</span>` : ''}
                  </div>
                  ${f.quoteHeading ? `<h3 style="font-size: 1.75rem; color: #0C2B4E; margin-top: 4px; margin-bottom: 14px; line-height: 1.3;">${escapeHtml(f.quoteHeading)}</h3>` : ''}
                  ${f.bioParagraph1 ? `<p style="color: #475569; font-size: 0.95rem; line-height: 1.7; margin-bottom: 14px;">${escapeHtml(f.bioParagraph1)}</p>` : ''}
                  ${f.bioParagraph2 ? `<p style="color: #475569; font-size: 0.95rem; line-height: 1.7; margin-bottom: 14px;">${escapeHtml(f.bioParagraph2)}</p>` : ''}
                  ${
                    f.qualifications || f.languages
                      ? `<div style="display: flex; gap: 20px; flex-wrap: wrap; margin-bottom: 18px;">
                          ${f.qualifications ? `<div class="founder-meta-item">${getAboutIconSvg('shield', 16, 'currentColor')}<span><strong>Qualifications:</strong> ${escapeHtml(f.qualifications)}</span></div>` : ''}
                          ${f.languages ? `<div class="founder-meta-item"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg><span><strong>Languages:</strong> ${escapeHtml(f.languages)}</span></div>` : ''}
                        </div>`
                      : ''
                  }
                  ${f.profileUrl ? `<div><a href="${escapeAttr(f.profileUrl)}" class="btn btn-outline" style="border-radius: 9999px; padding: 8px 20px; font-size: 0.85rem; font-weight: 700; text-decoration: none; border: 1px solid #cbd5e1; color: #0C2B4E; display: inline-flex; align-items: center; gap: 6px;">${escapeHtml(f.profileLabel || "View Lal's Full Profile")} <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></a></div>` : ''}
                </div>
              </div>`
            : ''
        }
        ${
          members.length
            ? `<div class="team-filter-bar-wrap">
                <div class="team-filter-pills">
                  <button type="button" class="team-filter-btn active" data-filter="all">${getAboutIconSvg('users', 15, 'currentColor')} All Team (${members.length})</button>
                  <button type="button" class="team-filter-btn" data-filter="leadership">${getAboutIconSvg('compass', 15, 'currentColor')} Expedition Leadership (${leadershipCount})</button>
                  <button type="button" class="team-filter-btn" data-filter="guide">${getAboutIconSvg('mountain', 15, 'currentColor')} Certified Mountain Guides (${guideCount})</button>
                  <button type="button" class="team-filter-btn" data-filter="logistics">${getAboutIconSvg('landmark', 15, 'currentColor')} Logistics &amp; Cultural Specialists (${logisticsCount})</button>
                </div>
              </div>
              <div class="team-cards-grid">
                ${members
                  .map((m: any) => {
                    const img = resolveAssetUrl(String(m.photoUrl || ''), rootPrefix, '');
                    const cat = m.category === 'leadership' || m.category === 'logistics' ? m.category : 'guide';
                    return `<div class="team-card-item" data-category="${escapeAttr(cat)}" style="padding: 24px; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; display: flex; flex-direction: column; justify-content: space-between;">
                      <div>
                        <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 14px;">
                          ${img ? `<img src="${escapeAttr(img)}" alt="${escapeAttr(m.name || '')}" style="width: 72px; height: 72px; border-radius: 50%; object-fit: cover; border: 2px solid #10b981; flex-shrink: 0;">` : ''}
                          <div>
                            <h3 style="font-size: 1.1rem; color: #0C2B4E; margin: 0 0 2px 0;">${escapeHtml(m.name || '')}</h3>
                            <div style="font-size: 0.8rem; font-weight: 700; color: #059669; text-transform: uppercase;">${escapeHtml(m.role || '')}</div>
                            ${m.experience ? `<div class="team-meta-row">${getAboutIconSvg('clock', 13, 'currentColor')}<span>${escapeHtml(m.experience)}</span></div>` : ''}
                          </div>
                        </div>
                        ${m.specialty ? `<div class="team-specialty-row">${getAboutIconSvg('mountain', 15, 'currentColor')}<span>${escapeHtml(m.specialty)}</span></div>` : ''}
                        <div style="font-size: 0.84rem; color: #475569; line-height: 1.6; margin-bottom: 12px;">${escapeHtml(m.bio || '')}</div>
                      </div>
                      <div class="team-card-footer">
                        <span class="team-lang-row">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
                          <span><strong>Languages:</strong> ${escapeHtml(m.languages || '')}</span>
                        </span>
                        ${m.profileUrl ? `<a href="${escapeAttr(m.profileUrl)}" class="team-profile-link">View Profile <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></a>` : ''}
                      </div>
                    </div>`;
                  })
                  .join('')}
              </div>`
            : ''
        }
        ${
          data.trainingTitle
            ? `<div style="margin-top: 40px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 28px 32px; box-shadow: 0 4px 16px rgba(0,0,0,0.03);">
                <div style="display: flex; gap: 20px; align-items: center; flex-wrap: wrap;">
                  <div style="width: 52px; height: 52px; border-radius: 14px; background: #ecfdf5; color: #059669; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
                  </div>
                  <div style="flex: 1; min-width: 280px;">
                    <h3 style="font-size: 1.15rem; color: #0C2B4E; margin: 0 0 6px 0; font-weight: 700;">${escapeHtml(data.trainingTitle)}</h3>
                    <p style="color: #475569; font-size: 0.92rem; line-height: 1.7; margin: 0 0 6px 0;">${escapeHtml(data.trainingBody || '')}</p>
                    <div style="font-size: 0.85rem; color: #64748b;">${escapeHtml(data.trainingNote || '')}</div>
                  </div>
                </div>
              </div>`
            : ''
        }
      </div>
    </section>`;
    }

    case 'about_routes_explorer': {
      const tiers = Array.isArray(data.tiers) ? data.tiers : [];
      const regions = Array.isArray(data.regions) ? data.regions : [];
      const tierIcons = ['sunrise', 'mountain', 'flag'];
      const tierTones = ['emerald', 'amber', 'alpine'];
      const regIcons = ['mountain', 'compass', 'landmark', 'waves', 'sun', 'map'];
      const regTones = ['alpine', 'emerald', 'alpine', 'emerald', 'amber', 'emerald'];

      return `<section id="${secId}" class="section-padding" style="background: #ffffff; border-bottom: 1px solid #e2e8f0;">
      <div class="container">
        <div class="text-center" style="margin-bottom: 36px;">
          <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
          <p style="color: #475569; max-width: 760px; margin: 10px auto 0 auto; font-size: 1rem; line-height: 1.8;">${escapeHtml(data.subheading || section.subheading || '')}</p>
        </div>
        <div class="suitability-grid" style="margin-bottom: 40px;">
          ${tiers
            .map((t: any, idx: number) => {
              const tone = toneOf(t.tone || tierTones[idx % 3], 'emerald');
              const ic = t.icon || tierIcons[idx % 3];
              const bullets = Array.isArray(t.bullets) ? t.bullets : [];
              return `<div class="suitability-card" style="background: #ffffff; border: ${t.featured ? '2px solid #10b981' : '1px solid #e2e8f0'}; border-radius: 20px; padding: 32px 28px; box-shadow: ${t.featured ? '0 8px 24px rgba(16,185,129,0.08)' : '0 4px 16px rgba(0,0,0,0.03)'}; display: flex; flex-direction: column; justify-content: space-between; position: relative;">
                ${t.featured && t.featuredBadge ? `<span style="position: absolute; top: -12px; right: 20px; background: #059669; color: #ffffff; font-size: 0.72rem; font-weight: 800; padding: 4px 12px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.4px;">${escapeHtml(t.featuredBadge)}</span>` : ''}
                <div>
                  <div class="route-tier-icon" style="background: ${tone.bg}; color: ${tone.color};">${getAboutIconSvg(ic, 24, 'currentColor')}</div>
                  <div style="font-size: 0.76rem; font-weight: 700; color: ${tone.color}; text-transform: uppercase; margin-bottom: 6px; letter-spacing: 0.5px;">${escapeHtml(t.tierBadge || '')}</div>
                  <h3 style="font-size: 1.25rem; color: #0C2B4E; margin-bottom: 8px; font-weight: 700;">${escapeHtml(t.title || '')}</h3>
                  ${t.elevation ? `<div class="route-elevation-row"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="${tone.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg><span>${escapeHtml(t.elevation)}</span></div>` : ''}
                  <p style="color: #475569; font-size: 0.9rem; line-height: 1.6; margin-bottom: 16px;">${escapeHtml(t.description || '')}</p>
                  <ul class="route-tier-bullets">${bullets.map((b: string) => `<li><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="${tone.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg><span>${escapeHtml(b)}</span></li>`).join('')}</ul>
                </div>
                ${t.ctaLabel ? `<a href="${escapeAttr(t.ctaUrl || 'nepal-trekking-packages')}" class="btn btn-primary route-cta-btn"><span>${escapeHtml(t.ctaLabel)}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></a>` : ''}
              </div>`;
            })
            .join('')}
        </div>
        <div style="background: #f1f5f9; border-radius: 20px; padding: 32px 28px;">
          <h3 style="font-size: 1.3rem; color: #0C2B4E; margin-top: 0; margin-bottom: 20px; text-align: center;">${escapeHtml(data.regionsHeading || 'The Regions We Explore')}</h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
            ${regions
              .map((r: any, idx: number) => {
                const rt = toneOf(r.tone || regTones[idx % 6], 'emerald');
                const ric = r.icon || regIcons[idx % 6];
                return `<div class="region-card-row">
                  <div class="region-icon-box" style="background: ${rt.bg}; color: ${rt.color};">${getAboutIconSvg(ric, 19, 'currentColor')}</div>
                  <div>
                    <strong style="color: #0C2B4E; font-size: 0.95rem;">${escapeHtml(r.name || '')}:</strong>
                    <div style="color: #64748b; font-size: 0.88rem; margin-top: 4px;">${escapeHtml(r.summary || '')}</div>
                  </div>
                </div>`;
              })
              .join('')}
          </div>
          ${data.groupNote ? `<div style="text-align: center; margin-top: 24px; font-size: 0.92rem; color: #475569; display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap;">${getAboutIconSvg('users', 16, '#059669')}<em>${escapeHtml(data.groupNote)}</em></div>` : ''}
        </div>
      </div>
    </section>`;
    }

    case 'about_how_we_work': {
      const steps = Array.isArray(data.steps) ? data.steps : [];
      return `<section id="${secId}" class="section-padding" style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
      <div class="container">
        <div class="text-center" style="margin-bottom: 36px;">
          <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
          <p style="color: #64748b; max-width: 680px; margin: 8px auto 0 auto; font-size: 0.95rem;">${escapeHtml(data.subheading || section.subheading || '')}</p>
        </div>
        <div class="about-steps-grid">
          ${steps
            .map(
              (s: any, idx: number) => `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 22px 18px; text-align: center; display: flex; flex-direction: column; justify-content: space-between;">
                <div>
                  <div style="width: 40px; height: 40px; border-radius: 50%; background: ${s.highlighted ? '#059669' : '#0C2B4E'}; color: #ffffff; font-weight: 800; font-size: 1.1rem; display: flex; align-items: center; justify-content: center; margin: 0 auto 14px auto;">${escapeHtml(s.marker || String(idx + 1))}</div>
                  <h3 style="font-size: 1rem; color: #0C2B4E; margin-bottom: 8px; font-weight: 700;">${escapeHtml(s.title || '')}</h3>
                  <p style="color: #64748b; font-size: 0.84rem; line-height: 1.6; margin: 0;">${escapeHtml(s.description || '')}</p>
                </div>
              </div>`
            )
            .join('')}
        </div>
      </div>
    </section>`;
    }

    case 'about_safety_welfare': {
      const paras = Array.isArray(data.safetyParagraphs) ? data.safetyParagraphs : [];
      const standards = Array.isArray(data.crewStandards) ? data.crewStandards : [];
      return `<section id="${secId}" class="section-padding" style="background: #ffffff; border-bottom: 1px solid #e2e8f0;">
      <div class="container">
        <div class="about-split-grid">
          <div>
            <h2 class="section-title" style="text-align: left; margin-bottom: 18px;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${paras.map((p: string) => `<p style="color: #475569; font-size: 0.96rem; line-height: 1.8; margin-bottom: 14px;">${escapeHtml(p)}</p>`).join('')}
            <div style="background: #ecfdf5; border-left: 4px solid #10b981; padding: 14px 18px; border-radius: 0 10px 10px 0; color: #065f46; font-size: 0.9rem; line-height: 1.6;">
              <strong>${escapeHtml(data.insuranceTitle || '')}</strong> ${escapeHtml(data.insuranceText || '')}
            </div>
          </div>
          <div id="crew-welfare" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 20px; padding: 32px 28px;">
            <h3 style="font-size: 1.35rem; color: #0C2B4E; margin-top: 0; margin-bottom: 14px; font-weight: 700;">${escapeHtml(data.crewHeading || '')}</h3>
            <p style="color: #475569; font-size: 0.94rem; line-height: 1.7; margin-bottom: 12px;">${escapeHtml(data.crewIntro || '')}</p>
            <ul style="color: #475569; font-size: 0.92rem; line-height: 1.8; margin: 0 0 16px 0; padding-left: 20px;">
              ${standards.map((s: any) => `<li><strong>${escapeHtml(s.label || '')}:</strong> ${escapeHtml(s.detail || '')}</li>`).join('')}
            </ul>
            <p style="color: #64748b; font-size: 0.88rem; line-height: 1.6; margin: 0;">${escapeHtml(data.crewClosingNote || '')}</p>
          </div>
        </div>
      </div>
    </section>`;
    }

    case 'about_pricing_breakdown': {
      const inclusions = Array.isArray(data.inclusions) ? data.inclusions : [];
      const fallbackIcons = ['users', 'home', 'file_check', 'plane', 'shield', 'headphones'];
      const fallbackTones = ['emerald', 'alpine', 'emerald', 'alpine', 'amber', 'alpine'];
      return `<section id="${secId}" class="section-padding" style="background: #F8FAFC; border-bottom: 1px solid #e2e8f0;">
      <div class="container">
        <div style="max-width: 900px; margin: 0 auto; text-align: center;">
          <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
          <p style="color: #475569; font-size: 1rem; line-height: 1.8; margin: 12px 0 20px 0;">${escapeHtml(data.introParagraph1 || '')}</p>
          <p style="color: #475569; font-size: 0.96rem; line-height: 1.8; margin-bottom: 26px;">${escapeHtml(data.introParagraph2 || '')}</p>
          <div class="pricing-items-grid">
            ${inclusions
              .map((i: any, idx: number) => {
                const t = toneOf(i.tone || fallbackTones[idx % 6], 'emerald');
                const ic = i.icon || fallbackIcons[idx % 6];
                return `<div class="pricing-item-card">
                  <div class="pricing-item-icon" style="background: ${t.bg}; color: ${t.color};">${getAboutIconSvg(ic, 20, 'currentColor')}</div>
                  <span class="pricing-item-label">${escapeHtml(i.label || '')}</span>
                </div>`;
              })
              .join('')}
          </div>
          <div class="pricing-note-box">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>
            <span><strong>${escapeHtml(data.noteStrong || '')}</strong> ${escapeHtml(data.noteBody || '')}</span>
          </div>
        </div>
      </div>
    </section>`;
    }

    case 'about_reviews_showcase': {
      const reviews = Array.isArray(data.reviews) ? data.reviews : [];
      const googleReviews = reviews.filter((r: any) => String(r.platform || 'google').toLowerCase() !== 'tripadvisor');
      const taReviews = reviews.filter((r: any) => String(r.platform || '').toLowerCase() === 'tripadvisor');

      const renderCard = (r: any, isTa: boolean) => {
        const author = String(r.author || 'Traveler').trim();
        const initial = author.charAt(0).toUpperCase() || 'T';
        const stars = '★'.repeat(Math.min(5, Math.max(1, Number(r.rating) || 5)));
        return `<div class="review-feature-card">
          <div class="review-card-head">
            <div class="review-user-group">
              <div class="review-user-avatar">${escapeHtml(initial)}</div>
              <div class="review-user-meta">
                <h3 class="review-user-name">${escapeHtml(author)}</h3>
                <span class="review-user-country">${escapeHtml(r.country || '')}</span>
              </div>
            </div>
            <div class="review-platform-icon">${isTa ? TA_LOGO_SVG(22) : GOOGLE_LOGO_SVG(22)}</div>
          </div>
          <div class="review-rating-row">
            <span class="review-stars-gold">${stars}</span>
            <span class="review-date-text">${escapeHtml(r.date || '')}</span>
          </div>
          <p class="review-body-text">&ldquo;${escapeHtml(r.quote || '')}&rdquo;</p>
          ${r.trekTag ? `<div class="review-tag-wrap"><span class="review-tag-badge">${escapeHtml(r.trekTag)}</span></div>` : ''}
        </div>`;
      };

      return `<section id="${secId}" class="section-padding" style="background: #ffffff; border-bottom: 1px solid #e2e8f0;">
      <div class="container">
        <div class="text-center" style="margin-bottom: 32px;">
          <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
          <p style="color: #64748b; max-width: 680px; margin: 8px auto 0 auto; font-size: 0.95rem;">${escapeHtml(data.subheading || section.subheading || '')}</p>
        </div>
        <div class="reviews-top-summary-bar">
          <div class="platform-summary-block">
            <div class="platform-summary-icon">${GOOGLE_LOGO_SVG(28)}</div>
            <div class="platform-summary-details">
              <div class="platform-summary-score-row">
                <span class="platform-score-num">${escapeHtml(data.googleScore || '4.9')}</span>
                <span class="platform-stars-gold">★★★★★</span>
              </div>
              <div class="platform-reviews-count">${escapeHtml(data.googleReviewCount || '121 reviews')}</div>
            </div>
          </div>
          <div class="platform-summary-divider"></div>
          <div class="platform-summary-block">
            <div class="platform-summary-icon">${TA_LOGO_SVG(28)}</div>
            <div class="platform-summary-details">
              <div class="platform-summary-score-row">
                <span class="platform-score-num">${escapeHtml(data.tripadvisorScore || '5.0')}</span>
                <span class="platform-ta-dots">
                  <span class="ta-green-dot"></span><span class="ta-green-dot"></span><span class="ta-green-dot"></span><span class="ta-green-dot"></span><span class="ta-green-dot"></span>
                </span>
              </div>
              <div class="platform-reviews-count">${escapeHtml(data.tripadvisorReviewCount || '19 reviews')}</div>
            </div>
          </div>
        </div>
        <div class="reviews-tabs-switcher-wrap">
          <div class="reviews-tabs-pill-box">
            <button type="button" class="about-tab-btn active" data-target="about-google-reviews">${GOOGLE_LOGO_SVG(18)} Google Reviews</button>
            <button type="button" class="about-tab-btn" data-target="about-tripadvisor-reviews">${TA_LOGO_SVG(18)} TripAdvisor</button>
          </div>
        </div>
        <div id="about-google-reviews" class="about-reviews-panel active">
          ${(googleReviews.length ? googleReviews : reviews).map((r: any) => renderCard(r, false)).join('')}
        </div>
        <div id="about-tripadvisor-reviews" class="about-reviews-panel" style="display: none;">
          ${(taReviews.length ? taReviews : reviews).map((r: any) => renderCard(r, true)).join('')}
        </div>
        ${
          data.protocolTitle
            ? `<div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 18px; padding: 28px 32px; margin-top: 36px;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                  <h3 style="font-size: 1.25rem; color: #0C2B4E; margin: 0;">${escapeHtml(data.protocolTitle)}</h3>
                </div>
                <p style="color: #475569; font-size: 0.92rem; line-height: 1.7; margin-bottom: 12px;">${escapeHtml(data.protocolParagraph1 || '')}</p>
                <p style="color: #475569; font-size: 0.92rem; line-height: 1.7; margin: 0;">${escapeHtml(data.protocolParagraph2 || '')}</p>
              </div>`
            : ''
        }
        ${data.ctaLabel ? `<div style="text-align: center; margin-top: 36px;"><a href="${escapeAttr(data.ctaUrl || 'reviews')}" class="btn btn-outline" style="border-radius: 9999px; padding: 12px 28px; font-size: 0.92rem; font-weight: 700; text-decoration: none; border: 1.5px solid #cbd5e1; color: #0C2B4E; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s ease;">${escapeHtml(data.ctaLabel)}</a></div>` : ''}
      </div>
    </section>`;
    }

    case 'about_official_registrations': {
      const regs = Array.isArray(data.registrations) ? data.registrations : [];
      const checks = Array.isArray(data.guaranteeItems) ? data.guaranteeItems : [];
      const checkSvg =
        '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
      const guarCheckSvg =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

      return `<section id="${secId}" class="section-padding official-docs-section" style="background: #f8fafc; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0;">
      <div class="container">
        <div class="text-center" style="margin-bottom: 44px;">
          <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
          <p style="color: #475569; max-width: 840px; margin: 12px auto 0 auto; font-size: 1.02rem; line-height: 1.8;">${escapeHtml(data.subheading || section.subheading || '')}</p>
        </div>
        <div class="official-docs-grid">
          ${regs
            .map((r: any) => {
              const isAlpine = String(r.statusTone || '') === 'alpine';
              const img = r.emblemImageUrl ? resolveAssetUrl(String(r.emblemImageUrl), rootPrefix, '') : '';
              const pts = Array.isArray(r.points) ? r.points : [];
              const badgeStyle = isAlpine ? ' style="background: #EEF6FC; color: #2C82C9; border-color: #BAE6FD;"' : '';
              const wrapStyle = !img
                ? isAlpine
                  ? ' style="background: #EEF6FC; border-color: #BAE6FD;"'
                  : ' style="background: #F1F5F9; border-color: #CBD5E1;"'
                : '';
              return `<div class="official-doc-card">
                <div class="doc-card-header">
                  <div class="doc-emblem-wrap"${wrapStyle}>
                    ${img ? `<img src="${escapeAttr(img)}" alt="${escapeAttr(r.title || '')}" class="doc-emblem-img" loading="lazy">` : getAboutIconSvg(r.emblemIcon || 'building', 24, isAlpine ? '#2C82C9' : '#0C2B4E')}
                  </div>
                  <span class="doc-status-badge"${badgeStyle}>${checkSvg} ${escapeHtml(r.statusBadge || 'Verified')}</span>
                </div>
                <div class="doc-authority">${escapeHtml(r.authority || '')}</div>
                <h3 class="doc-title">${escapeHtml(r.title || '')}</h3>
                <div class="doc-type">${escapeHtml(r.docType || '')}</div>
                <ul class="doc-points">${pts.map((pt: string) => `<li>${escapeHtml(pt)}</li>`).join('')}</ul>
                <div class="doc-footer-meta">
                  <span class="doc-meta-label">${escapeHtml(r.metaLabel || '')}</span>
                  <span class="doc-meta-val">${escapeHtml(r.metaValue || '')}</span>
                </div>
              </div>`;
            })
            .join('')}
        </div>
        <div class="official-docs-guarantee-banner">
          <div class="guarantee-icon-wrap">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
          </div>
          <div class="guarantee-content">
            <h3 style="font-size: 1.25rem; color: #0C2B4E; margin: 0 0 8px 0; font-weight: 800; font-family: var(--font-heading);">${escapeHtml(data.guaranteeTitle || '')}</h3>
            <p style="color: #475569; font-size: 0.94rem; line-height: 1.7; margin: 0 0 14px 0;">${escapeHtml(data.guaranteeBody || '')}</p>
            <div class="guarantee-checklist">
              ${checks.map((c: any) => `<div class="guarantee-item">${guarCheckSvg}<span><strong>${escapeHtml(c.label || '')}:</strong> ${escapeHtml(c.detail || '')}</span></div>`).join('')}
            </div>
            <div style="margin-top: 20px; display: flex; gap: 12px; align-items: center; flex-wrap: wrap;">
              ${data.primaryCtaUrl ? `<a href="${escapeAttr(data.primaryCtaUrl)}" class="btn btn-primary" style="border-radius: 9999px; padding: 8px 20px; font-size: 0.84rem; font-weight: 700; text-decoration: none; display: inline-flex; align-items: center; gap: 6px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>${escapeHtml(data.primaryCtaLabel || 'Explore Dedicated Legal Documents Page →')}</a>` : ''}
              ${data.verifyPrompt ? `<span style="font-size: 0.88rem; color: #64748b; font-weight: 600;">${escapeHtml(data.verifyPrompt)}</span>` : ''}
              ${data.whatsappUrl ? `<a href="${escapeAttr(data.whatsappUrl)}" target="_blank" rel="noopener" class="btn btn-outline" style="border-radius: 9999px; padding: 8px 18px; font-size: 0.84rem; font-weight: 700; text-decoration: none; border: 1px solid #cbd5e1; color: #0C2B4E; background: #ffffff; display: inline-flex; align-items: center; gap: 6px;">${WA_ICON_SVG(15)}${escapeHtml(data.whatsappLabel || 'Verify via WhatsApp')}</a>` : ''}
              ${data.emailUrl ? `<a href="${escapeAttr(data.emailUrl)}" class="btn btn-outline" style="border-radius: 9999px; padding: 8px 18px; font-size: 0.84rem; font-weight: 700; text-decoration: none; border: 1px solid #cbd5e1; color: #0C2B4E; background: #ffffff; display: inline-flex; align-items: center; gap: 6px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>${escapeHtml(data.emailLabel || 'Email Kathmandu Desk')}</a>` : ''}
            </div>
          </div>
        </div>
      </div>
    </section>`;
    }

    case 'about_booking_confidence': {
      const essentials = Array.isArray(data.essentials) ? data.essentials : [];
      const fallbackIcons = ['calendar', 'credit_card', 'refresh'];
      const fallbackTones = ['emerald', 'alpine', 'emerald'];
      return `<section id="${secId}" class="section-padding" style="background: #ffffff; border-bottom: 1px solid #e2e8f0;">
      <div class="container">
        <div style="max-width: 860px; margin: 0 auto;">
          <h2 class="section-title" style="text-align: center; margin-bottom: 24px;">${escapeHtml(data.heading || section.heading || '')}</h2>
          <div class="booking-essentials-list">
            ${essentials
              .map((e: any, idx: number) => {
                const t = toneOf(e.tone || fallbackTones[idx % 3], 'emerald');
                const ic = e.icon || fallbackIcons[idx % 3];
                return `<div class="booking-essential-card">
                  <div class="booking-essential-icon" style="background: ${t.bg}; color: ${t.color};">${getAboutIconSvg(ic, 20, 'currentColor')}</div>
                  <p>${escapeHtml(e.text || '')}</p>
                </div>`;
              })
              .join('')}
          </div>
          <div class="booking-weather-box">
            <div class="booking-essential-icon" style="background: #fef3c7; color: #d97706;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="M20 12h2"/><path d="m19.07 4.93-1.41 1.41"/><path d="M15.947 12.65a4 4 0 0 0-5.925-4.128"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/></svg>
            </div>
            <div><strong>${escapeHtml(data.weatherTitle || '')}</strong> ${escapeHtml(data.weatherText || '')}</div>
          </div>
        </div>
      </div>
    </section>`;
    }

    case 'about_faq_showcase': {
      const items = Array.isArray(data.items) ? data.items : [];
      const bubbleSvg =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
      return `<section id="${secId}" class="section-padding" style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
      <div class="container" style="max-width: 860px;">
        <div class="text-center" style="margin-bottom: 36px;">
          <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
          <p style="color: #64748b; font-size: 0.95rem; margin-top: 8px;">${escapeHtml(data.subheading || section.subheading || '')}</p>
        </div>
        <div class="faq-frame-container">
          ${items
            .map(
              (it: any, idx: number) => `<div class="faq-accordion-item${idx === 0 ? ' active' : ''}">
                <button type="button" class="faq-accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
                  <span class="faq-header-left">
                    <span class="faq-icon-bubble" aria-hidden="true">${bubbleSvg}</span>
                    <span class="faq-question-title">${escapeHtml(it.question || '')}</span>
                  </span>
                  <span class="faq-chevron" aria-hidden="true">▼</span>
                </button>
                <div class="faq-accordion-body"><p>${escapeHtml(it.answer || '')}</p></div>
              </div>`
            )
            .join('')}
        </div>
      </div>
    </section>`;
    }

    case 'about_contact_kathmandu': {
      return `<section id="${secId}" class="section-padding" style="background: #ffffff; border-bottom: 1px solid #e2e8f0; scroll-margin-top: 96px;">
      <div class="container">
        <div class="about-split-grid-top">
          <div>
            <h2 class="section-title" style="text-align: left; margin-bottom: 16px;">${escapeHtml(data.heading || section.heading || '')}</h2>
            <p style="color: #475569; font-size: 0.96rem; line-height: 1.8; margin-bottom: 20px;">${escapeHtml(data.introParagraph || '')}</p>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 16px; padding: 24px; margin-bottom: 24px;">
              <strong style="color: #0C2B4E; font-size: 1.05rem; display: block; margin-bottom: 14px;">${escapeHtml(data.companyName || 'Namaste Hiking Trek')}</strong>
              <div class="contact-info-list">
                <div class="contact-info-row">
                  <div class="contact-info-icon" style="background: #ecfdf5; color: #059669;">${getAboutIconSvg('map_pin', 18, 'currentColor')}</div>
                  <div style="color: #475569; font-size: 0.92rem; line-height: 1.55;">
                    <div style="font-size: 0.78rem; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.3px;">${escapeHtml(data.officeLabel || 'Kathmandu Office')}</div>
                    ${escapeHtml(data.officeAddress || '')}
                  </div>
                </div>
                <div class="contact-info-row">
                  <div class="contact-info-icon" style="background: #ecfdf5; color: #059669;">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                  </div>
                  <div style="color: #0C2B4E; font-size: 0.92rem; line-height: 1.55;">
                    <div style="font-size: 0.78rem; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.3px;">${escapeHtml(data.phoneLabel || 'Phone & WhatsApp')}</div>
                    <a href="${escapeAttr(data.phoneHref || '')}" style="color: #059669; text-decoration: none; font-weight: 600;">${escapeHtml(data.phoneDisplay || '')}</a>
                  </div>
                </div>
                <div class="contact-info-row">
                  <div class="contact-info-icon" style="background: #e0f2fe; color: #2c82c9;">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                  </div>
                  <div style="color: #0C2B4E; font-size: 0.92rem; line-height: 1.55;">
                    <div style="font-size: 0.78rem; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.3px;">${escapeHtml(data.emailLabel || 'Email')}</div>
                    <a href="mailto:${escapeAttr(data.emailAddress || '')}" style="color: #059669; text-decoration: none; font-weight: 600;">${escapeHtml(data.emailAddress || '')}</a>
                  </div>
                </div>
              </div>
            </div>
            ${data.mapEmbedUrl ? `<div style="border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; height: 260px;"><iframe title="${escapeAttr(data.mapTitle || 'Kathmandu Office')}" src="${escapeAttr(data.mapEmbedUrl)}" width="100%" height="100%" style="border:0;" allowfullscreen="" loading="lazy"></iframe></div>` : ''}
          </div>
          <div class="about-inquiry-card">
            <div class="about-inquiry-mountain-bg" aria-hidden="true">
              <svg viewBox="0 0 800 130" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M0 130V92L68 58L128 84L204 42L286 88L374 52L448 86L534 40L622 82L704 34L764 68L800 50V130H0Z" fill="#E6F1FB" fill-opacity="0.78"/>
                <path d="M0 130V106L84 74L154 100L236 62L318 102L414 68L498 104L584 62L668 96L744 56L800 84V130H0Z" fill="#D9E9F8" fill-opacity="0.65"/>
                <path d="M204 42L224 72L204 64L188 74L204 42Z" fill="#FFFFFF" fill-opacity="0.65"/>
                <path d="M534 40L556 70L534 62L516 72L534 40Z" fill="#FFFFFF" fill-opacity="0.65"/>
                <path d="M704 34L728 66L704 58L684 68L704 34Z" fill="#FFFFFF" fill-opacity="0.7"/>
              </svg>
            </div>
            <div class="about-inquiry-card-inner">
              <h3 class="about-inquiry-heading"><span class="about-inquiry-heading-accent">${escapeHtml(data.formHeadingAccent || 'Tell')}</span> ${escapeHtml(data.formHeadingRest || 'Us About the Journey You Have in Mind')}</h3>
              <p class="about-inquiry-sub">${escapeHtml(data.formSubheading || 'Share your dates, preferred route, or questions — our Kathmandu mountain team responds personally within a few hours.')}</p>
              <form id="lead-inquiry-form" novalidate>
                <div class="inquiry-fields-grid">
                  <div class="inquiry-field">
                    <label class="inquiry-label" for="about-inq-name">
                      <svg class="about-inquiry-label-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 12c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm0 2c-3.34 0-10 1.68-10 5v2c0 .55.45 1 1 1h18c.55 0 1-.45 1-1v-2c0-3.32-6.66-5-10-5z"/></svg>
                      <span>Full Name</span>
                      <span class="about-inquiry-req-star" aria-hidden="true">*</span>
                    </label>
                    <input type="text" id="about-inq-name" name="full_name" class="inquiry-control" autocomplete="name" data-field-label="Full Name" required placeholder="Enter your full name">
                  </div>
                  <div class="inquiry-field">
                    <label class="inquiry-label" for="about-inq-email">
                      <svg class="about-inquiry-label-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>
                      <span>Email Address</span>
                      <span class="about-inquiry-req-star" aria-hidden="true">*</span>
                    </label>
                    <input type="email" id="about-inq-email" name="email" class="inquiry-control" autocomplete="email" data-field-label="Email Address" required placeholder="Enter your email address">
                  </div>
                  <div class="inquiry-field">
                    <label class="inquiry-label" for="about-inq-phone">
                      <svg class="about-inquiry-label-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z"/></svg>
                      <span>Phone / WhatsApp</span>
                      <span class="about-inquiry-req-star" aria-hidden="true">*</span>
                    </label>
                    <div class="inquiry-phone-wrap">
                      <div class="inquiry-code-picker" id="about-inq-code-picker">
                        <input type="hidden" id="about-inq-country-code" name="country_code" data-field-label="Country Code" value="+977">
                        <button type="button" class="inquiry-code-trigger" id="about-inq-code-trigger" aria-haspopup="listbox" aria-expanded="false" aria-label="Select country calling code">
                          <span class="inquiry-code-trigger-left">
                            <span class="inquiry-flag-slot" id="about-inq-code-flag">
                              <img class="inquiry-flag-img" src="https://flagcdn.com/w40/np.png" srcset="https://flagcdn.com/w80/np.png 2x" width="22" height="15" alt="" onerror="this.style.display='none';this.parentNode.classList.add('is-fallback');">
                              <span class="inquiry-flag-fallback">NP</span>
                            </span>
                            <span id="about-inq-code-label">+977</span>
                          </span>
                          <svg class="inquiry-code-chevron" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 10l5 5 5-5z"/></svg>
                        </button>
                        <div class="inquiry-code-menu" id="about-inq-code-menu" role="dialog" aria-label="Country calling codes">
                          <div class="inquiry-code-search-wrap">
                            <input type="search" id="about-inq-code-search" class="inquiry-code-search" placeholder="Search country or code..." autocomplete="off" data-no-submit>
                          </div>
                          <ul class="inquiry-code-list" id="about-inq-code-list" role="listbox" aria-label="Country calling code options"></ul>
                        </div>
                      </div>
                      <input type="tel" id="about-inq-phone" name="phone" class="inquiry-control" autocomplete="tel-national" data-field-label="Phone / WhatsApp" required placeholder="Enter phone number">
                    </div>
                  </div>
                  <div class="inquiry-field">
                    <label class="inquiry-label" for="about-inq-dest-trigger">
                      <svg class="about-inquiry-label-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m14 6-3.75 5 2.85 3.8-1.6 1.2C9.81 13.75 7 10 7 10l-6 8h22L14 6z"/></svg>
                      <span>Interested In</span>
                      <span class="about-inquiry-req-star" aria-hidden="true">*</span>
                    </label>
                    <div class="inquiry-dest-picker" id="about-inq-dest-picker">
                      <input type="text" id="about-inq-destination" name="destination" class="inquiry-sr-input" tabindex="-1" aria-hidden="true" data-field-label="Interested In" required>
                      <button type="button" class="inquiry-dest-trigger is-placeholder" id="about-inq-dest-trigger" data-placeholder="Select a trek, tour or activity" aria-haspopup="listbox" aria-expanded="false">
                        <span class="inquiry-dest-trigger-left" id="about-inq-dest-display"><span class="inquiry-dest-trigger-text">Select a trek, tour or activity</span></span>
                        <svg class="inquiry-dest-chevron" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 10l5 5 5-5z"/></svg>
                      </button>
                      <div class="inquiry-dest-menu" id="about-inq-dest-menu" role="dialog" aria-label="Treks, tours and activities">
                        <div class="inquiry-code-search-wrap">
                          <input type="search" id="about-inq-dest-search" class="inquiry-code-search" placeholder="Search all treks, peak climbs &amp; tours..." autocomplete="off" data-no-submit>
                        </div>
                        <div class="inquiry-dest-tabs" role="tablist" aria-label="Package categories">
                          <button type="button" class="inquiry-dest-tab is-active" data-dest-cat="all" role="tab" aria-selected="true">All</button>
                          <button type="button" class="inquiry-dest-tab" data-dest-cat="trek" role="tab" aria-selected="false">Treks</button>
                          <button type="button" class="inquiry-dest-tab" data-dest-cat="tour" role="tab" aria-selected="false">Tours</button>
                          <button type="button" class="inquiry-dest-tab" data-dest-cat="peak" role="tab" aria-selected="false">Peak Climbing</button>
                        </div>
                        <ul class="inquiry-dest-list" id="about-inq-dest-list" role="listbox" aria-label="Trek, tour or activity options"></ul>
                      </div>
                    </div>
                  </div>
                  <div class="inquiry-field">
                    <label class="inquiry-label" for="about-inq-date-trigger">
                      <svg class="about-inquiry-label-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1.5A2.5 2.5 0 0 1 22 6.5v13A2.5 2.5 0 0 1 19.5 22h-15A2.5 2.5 0 0 1 2 19.5v-13A2.5 2.5 0 0 1 4.5 4H6V3a1 1 0 0 1 1-1zm12.5 7H4.5v10.5a.5.5 0 0 0 .5.5h14a.5.5 0 0 0 .5-.5V9zM8 12h3v3H8v-3zm5 0h3v3h-3v-3z"/></svg>
                      <span>Preferred Travel Date</span>
                    </label>
                    <div class="inquiry-date-picker" id="about-inq-date-picker">
                      <input type="hidden" id="about-inq-start-date" name="preferred_travel_date" data-field-label="Preferred Travel Date" value="">
                      <input type="text" id="about-inq-date-trigger" class="inquiry-date-trigger" placeholder="Select date" autocomplete="off" aria-haspopup="dialog" aria-expanded="false" data-no-submit>
                      <button type="button" id="about-inq-date-icon-btn" class="inquiry-date-icon-btn" aria-label="Toggle date calendar">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1.5A2.5 2.5 0 0 1 22 6.5v13A2.5 2.5 0 0 1 19.5 22h-15A2.5 2.5 0 0 1 2 19.5v-13A2.5 2.5 0 0 1 4.5 4H6V3a1 1 0 0 1 1-1zm12.5 7H4.5v10.5a.5.5 0 0 0 .5.5h14a.5.5 0 0 0 .5-.5V9zM8 12h3v3H8v-3z"/></svg>
                      </button>
                      <div class="inquiry-date-menu" id="about-inq-date-menu" role="dialog" aria-label="Choose preferred travel date">
                        <div class="inquiry-cal-header">
                          <button type="button" class="inquiry-cal-nav" id="about-inq-cal-prev" aria-label="Previous month"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg></button>
                          <div class="inquiry-cal-selects">
                            <select id="about-inq-cal-month" class="inquiry-cal-select" aria-label="Select month" data-no-submit></select>
                            <select id="about-inq-cal-year" class="inquiry-cal-select" aria-label="Select year" data-no-submit></select>
                          </div>
                          <button type="button" class="inquiry-cal-nav" id="about-inq-cal-next" aria-label="Next month"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></button>
                        </div>
                        <div class="inquiry-cal-weekdays" aria-hidden="true"><span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span></div>
                        <div class="inquiry-cal-days" id="about-inq-cal-days"></div>
                        <div class="inquiry-cal-footer">
                          <button type="button" class="inquiry-cal-action is-clear" id="about-inq-cal-clear">Clear</button>
                          <button type="button" class="inquiry-cal-action is-today" id="about-inq-cal-today">Today</button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="inquiry-field">
                    <label class="inquiry-label" for="about-inq-travelers-trigger">
                      <svg class="about-inquiry-label-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
                      <span>Number of Travelers</span>
                    </label>
                    <div class="inquiry-opt-picker" id="about-inq-travelers-picker">
                      <input type="hidden" id="about-inq-travelers" name="travelers" data-field-label="Number of Travelers" value="">
                      <button type="button" class="inquiry-opt-trigger is-placeholder" id="about-inq-travelers-trigger" aria-haspopup="listbox" aria-expanded="false">
                        <span class="inquiry-dest-trigger-text" id="about-inq-travelers-display">Select number</span>
                        <svg class="inquiry-dest-chevron" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 10l5 5 5-5z"/></svg>
                      </button>
                      <div class="inquiry-opt-menu" id="about-inq-travelers-menu" role="dialog" aria-label="Number of travelers">
                        <ul class="inquiry-opt-list" id="about-inq-travelers-list" role="listbox" aria-label="Traveler count presets"></ul>
                        <div class="inquiry-trav-stepper">
                          <span>Exact size</span>
                          <div class="inquiry-trav-controls">
                            <button type="button" class="inquiry-trav-btn" id="about-inq-trav-minus" aria-label="Decrease travelers">&minus;</button>
                            <span class="inquiry-trav-num" id="about-inq-trav-count">2</span>
                            <button type="button" class="inquiry-trav-btn" id="about-inq-trav-plus" aria-label="Increase travelers">+</button>
                            <button type="button" class="inquiry-trav-apply" id="about-inq-trav-apply">Set</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="inquiry-field inquiry-field-full">
                  <label class="inquiry-label" for="about-inq-notes">
                    <svg class="about-inquiry-label-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM8 11H6V9h2v2zm5 0h-2V9h2v2zm5 0h-2V9h2v2z"/></svg>
                    <span>Your Message</span>
                    <span class="about-inquiry-req-star" aria-hidden="true">*</span>
                  </label>
                  <textarea id="about-inq-notes" name="message" class="inquiry-control inquiry-textarea" rows="4" data-field-label="Your Message" required placeholder="${escapeAttr(data.messagePlaceholder || 'Tell us about your travel plans, questions, or special requirements...')}"></textarea>
                </div>
                <button type="submit" class="about-inquiry-submit-btn">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
                  <span>${escapeHtml(data.submitLabel || 'Get in Touch')}</span>
                </button>
                <p class="inquiry-privacy-note">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17 10h-1V7a4 4 0 0 0-8 0v3H7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zm-7-3a2 2 0 1 1 4 0v3h-4V7z"/></svg>
                  <span>${escapeHtml(data.privacyNote || 'Your information is safe with us.')}</span>
                </p>
                <div id="inq-feedback" class="nht-form-status" style="display: none;" role="status" aria-live="polite"></div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>`;
    }

    default:
      return null;
  }
}
