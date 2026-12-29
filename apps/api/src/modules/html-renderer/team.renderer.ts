/**
 * Dedicated HTML renderer for the 7 structured Team page sections
 * (`layoutStyle: 'team_*'`) used when previewing/rendering `/team` from CMS.
 */

export const TEAM_PAGE_INLINE_STYLE = `<style>
    /* Team Page Specific Styles */
    .leadership-card-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 24px;
      margin-top: 30px;
    }
    @media (max-width: 1200px) {
      .leadership-card-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 640px) {
      .leadership-card-grid { grid-template-columns: 1fr; }
    }

    .guide-card-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
      margin-top: 30px;
    }
    @media (max-width: 992px) {
      .guide-card-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 640px) {
      .guide-card-grid { grid-template-columns: 1fr; }
    }

    .guide-profile-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .guide-profile-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.06);
    }
    .guide-img-box {
      position: relative;
      height: 240px;
      overflow: hidden;
      background: #0f172a;
    }
    .guide-img-box img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s ease;
    }
    .guide-profile-card:hover .guide-img-box img {
      transform: scale(1.04);
    }
    .guide-region-tag {
      position: absolute;
      top: 12px;
      right: 12px;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: rgba(15, 23, 42, 0.85);
      backdrop-filter: blur(4px);
      color: #ffffff;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 0.75rem;
      font-weight: 600;
    }
    .guide-region-tag svg {
      width: 12px;
      height: 12px;
      flex-shrink: 0;
      color: var(--color-brand-emerald-light, #34d399);
    }
    .guide-card-body {
      padding: 20px 22px;
      display: flex;
      flex-direction: column;
      flex-grow: 1;
      justify-content: space-between;
    }
    .guide-name {
      font-size: 1.15rem;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 2px;
    }
    .guide-role {
      font-size: 0.82rem;
      font-weight: 700;
      color: #059669;
      text-transform: uppercase;
      margin-bottom: 10px;
    }
    .guide-info-list {
      font-size: 0.84rem;
      color: #475569;
      line-height: 1.6;
      margin-bottom: 12px;
    }
    .guide-info-item {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      margin-bottom: 7px;
      line-height: 1.5;
    }
    .guide-info-item:last-child {
      margin-bottom: 0;
    }
    .guide-info-icon {
      width: 15px;
      height: 15px;
      color: #059669;
      flex-shrink: 0;
      margin-top: 2px;
    }
    .guide-quote {
      font-size: 0.85rem;
      color: #334155;
      font-style: italic;
      background: #f8fafc;
      padding: 10px 12px;
      border-left: 3px solid var(--color-copper-orange, #d97706);
      border-radius: 0 8px 8px 0;
      margin-bottom: 16px;
    }

    .leadership-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 20px;
      padding: 28px;
      display: flex;
      gap: 24px;
      align-items: center;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .leadership-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.05);
    }
    @media (max-width: 768px) {
      .leadership-card { flex-direction: column; text-align: center; }
    }

    .team-porter-grid,
    .team-ops-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
    }
    @media (max-width: 1024px) {
      .team-porter-grid,
      .team-ops-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 600px) {
      .team-porter-grid,
      .team-ops-grid { grid-template-columns: 1fr; }
    }

    .team-support-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
      margin-bottom: 36px;
    }
    @media (max-width: 1080px) {
      .team-support-grid { grid-template-columns: 1fr; }
    }

    /* Team Hero Section */
    .team-hero-section {
      background: linear-gradient(rgba(7, 29, 54, 0.88), rgba(7, 29, 54, 0.94)), url('https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80') center/cover no-repeat;
      color: #ffffff;
      padding: 85px 0;
      text-align: center;
    }
    @media (min-width: 1024px) {
      .team-hero-section {
        min-height: calc(100vh - var(--header-height, 80px));
        min-height: calc(100svh - var(--header-height, 80px));
        min-height: calc(100dvh - var(--header-height, 80px));
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 64px 0;
      }
    }

    /* Guide Certifications & Safety Standards Cards */
    .cert-section {
      background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
      border-bottom: 1px solid #e2e8f0;
    }
    .cert-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 22px;
    }
    @media (max-width: 1080px) {
      .cert-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 580px) {
      .cert-grid { grid-template-columns: 1fr; gap: 16px; }
    }
    .cert-card {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      background: #ffffff;
      padding: 26px 24px 20px;
      border-radius: 18px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 2px 10px rgba(12, 43, 78, 0.04);
      overflow: hidden;
      text-align: center;
      transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1),
                  box-shadow 0.25s cubic-bezier(0.4, 0, 0.2, 1),
                  border-color 0.25s ease;
    }
    .cert-card:hover {
      transform: translateY(-4px);
      border-color: var(--color-brand-emerald-border, #a7f3d0);
      box-shadow: 0 16px 32px -10px rgba(12, 43, 78, 0.12),
                  0 4px 12px -4px rgba(4, 120, 87, 0.08);
    }
    .cert-card-top {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      margin-bottom: 18px;
    }
    .cert-icon-wrap {
      width: 48px;
      height: 48px;
      border-radius: 13px;
      background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
      border: 1px solid #a7f3d0;
      color: var(--color-brand-emerald, #047857);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: transform 0.25s ease, background 0.25s ease, color 0.25s ease, border-color 0.25s ease;
    }
    .cert-card:hover .cert-icon-wrap {
      transform: scale(1.06);
      background: linear-gradient(135deg, #059669 0%, #047857 100%);
      border-color: #047857;
      color: #ffffff;
    }
    .cert-code {
      font-family: var(--font-heading, 'Outfit', sans-serif);
      font-size: 1.55rem;
      font-weight: 800;
      line-height: 1.1;
      letter-spacing: -0.02em;
      color: var(--color-brand-emerald, #047857);
      margin-bottom: 6px;
    }
    .cert-title {
      font-family: var(--font-heading, 'Outfit', sans-serif);
      font-size: 1.02rem;
      font-weight: 700;
      line-height: 1.3;
      color: var(--color-primary-navy, #0c2b4e);
      margin: 0 0 8px 0;
    }
    .cert-desc {
      font-size: 0.84rem;
      line-height: 1.6;
      color: #475569;
      margin: 0 0 20px 0;
    }
    .cert-footer {
      width: 100%;
      margin-top: auto;
      padding-top: 13px;
      border-top: 1px solid #f1f5f9;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      font-size: 0.74rem;
      font-weight: 600;
      color: #64748b;
    }
    .cert-footer svg {
      color: var(--color-brand-emerald, #047857);
      flex-shrink: 0;
    }

    /* Hero Key Trust Metrics */
    .hero-trust-grid {
      display: flex;
      justify-content: center;
      gap: 24px;
      flex-wrap: wrap;
    }
    .hero-trust-card {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 12px;
      padding: 14px 20px;
      min-width: 185px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease;
    }
    .hero-trust-card:hover {
      transform: translateY(-2px);
      background: rgba(255, 255, 255, 0.14);
      border-color: rgba(110, 231, 183, 0.45);
    }
    .hero-trust-icon {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: rgba(110, 231, 183, 0.14);
      border: 1px solid rgba(110, 231, 183, 0.3);
      color: var(--color-brand-emerald-light, #6ee7b7);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 2px;
    }
    .hero-trust-icon svg {
      width: 20px;
      height: 20px;
    }
    .hero-trust-value {
      font-size: 1.4rem;
      font-weight: 800;
      line-height: 1.15;
      color: var(--color-brand-emerald-light, #6ee7b7);
    }
    .hero-trust-label {
      font-size: 0.78rem;
      color: #e2e8f0;
    }
    @media (max-width: 640px) {
      .hero-trust-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
      }
      .hero-trust-card {
        min-width: 0;
        padding: 12px 10px;
      }
      .hero-trust-value {
        font-size: 1.18rem;
      }
    }
  </style>`;

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

function getTeamIconSvg(
  iconKey: unknown,
  size = 20,
  stroke = 'currentColor',
  className = ''
): string {
  const s = String(iconKey || '').trim().toLowerCase();
  const cls = className ? ` class="${className}"` : '';
  const head = `<svg${cls} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">`;
  switch (s) {
    case 'calendar_check':
      return `${head}<rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/><path d="m9 16 2 2 4-4"/></svg>`;
    case 'award':
      return `${head}<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/><path d="m9.5 8 1.7 1.7 3.3-3.4"/></svg>`;
    case 'users':
      return `${head}<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
    case 'shield_plus':
      return `${head}<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>`;
    case 'map_pin':
      return `${head}<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
    case 'mountain':
      return `${head}<path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>`;
    case 'graduation_cap':
      return `${head}<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 2 3 3 6 3s6-1 6-3v-5"/></svg>`;
    case 'compass':
      return `${head}<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`;
    case 'globe':
      return `${head}<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`;
    case 'star':
      return `${head}<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
    case 'scale':
      return `${head}<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>`;
    case 'tent':
      return `${head}<path d="m3.5 21 7.5-16 7.5 16"/><path d="M6.5 15h11"/><path d="m14 15 3.5 6"/><path d="M2 21h20"/></svg>`;
    case 'banknote':
      return `${head}<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>`;
    case 'clipboard_check':
      return `${head}<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="M9 14l2 2 4-4"/></svg>`;
    case 'plane':
      return `${head}<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`;
    case 'headset':
      return `${head}<path d="M12 2v4M4 6h16M7 10h10a4 4 0 0 1 4 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a4 4 0 0 1 4-4zM6 18v3M18 18v3M3 21h18"/><circle cx="12" cy="14" r="2"/></svg>`;
    case 'leaf':
      return `${head}<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
    case 'check_circle':
      return `${head}<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
    case 'shield_check':
    default:
      return `${head}<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`;
  }
}

export function renderTeamStructuredSection(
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
  if (!style.startsWith('team_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const secId = escapeAttr(section.sectionKey || style);

  switch (style) {
    case 'team_hero_showcase': {
      const bgRaw = String(data.backgroundImageUrl || data.imageUrl || '').trim();
      const bg = bgRaw
        ? resolveAssetUrl(bgRaw, rootPrefix, '')
        : 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80';
      const metrics = Array.isArray(data.trustMetrics) ? data.trustMetrics : [];
      return `<section id="${secId}" class="team-hero-section" style="background: linear-gradient(rgba(7, 29, 54, 0.88), rgba(7, 29, 54, 0.94)), url('${escapeAttr(bg)}') center/cover no-repeat;">
        <div class="container">
          <h1 style="font-size: clamp(2rem, 4vw, 2.85rem); font-weight: 800; margin-bottom: 12px; color: #ffffff;">${escapeHtml(data.title || section.heading || '')}</h1>
          <p style="font-size: 1.05rem; max-width: 720px; margin: 0 auto 28px auto; color: #e2e8f0; line-height: 1.7;">${escapeHtml(data.description || section.subheading || '')}</p>
          ${
            metrics.length > 0
              ? `<div class="hero-trust-grid">${metrics
                  .map(
                    (m: any) => `<div class="hero-trust-card">
                      <div class="hero-trust-icon" aria-hidden="true">${getTeamIconSvg(m.icon, 20)}</div>
                      <div class="hero-trust-value">${escapeHtml(m.value || '')}</div>
                      <div class="hero-trust-label">${escapeHtml(m.label || '')}</div>
                    </div>`
                  )
                  .join('')}</div>`
              : ''
          }
        </div>
      </section>`;
    }

    case 'team_leadership_grid':
    case 'team_guides_grid': {
      const isLeadership = style === 'team_leadership_grid';
      const members = Array.isArray(data.members) ? data.members : [];
      const gridClass =
        Number(data.columns) === 4 || (isLeadership && !data.columns)
          ? 'leadership-card-grid'
          : 'guide-card-grid';
      const itemRoleClass = isLeadership ? 'leadership' : 'guides';
      const surfaceBg = data.surface === 'white' ? '#ffffff' : isLeadership ? '#f8fafc' : '#ffffff';
      const sub = String(data.subheading || section.subheading || '').trim();

      return `<section id="${secId}" class="section-padding" style="background: ${surfaceBg}; border-bottom: 1px solid #e2e8f0;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 36px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${sub ? `<p style="color: #64748b; max-width: 640px; margin: 8px auto 0 auto; font-size: 0.95rem;">${escapeHtml(sub)}</p>` : ''}
          </div>
          <div class="${gridClass}">
            ${members
              .map((m: any) => {
                const img = resolveAssetUrl(
                  String(m.photoUrl || ''),
                  rootPrefix,
                  'images/team/lal-gurung.avif'
                );
                const pos = String(m.photoPosition || 'center 20%');
                const details = Array.isArray(m.details) ? m.details : [];
                const profileUrl = String(m.profileUrl || '').trim();
                const bookLabel = String(m.bookLabel || 'Book Guide →');
                const bookBtn =
                  m.bookOpensInquiry !== false
                    ? `<button type="button" class="btn btn-primary open-inquiry-btn" style="flex: 1; text-align: center; padding: 7px 10px; font-size: 0.82rem;">${escapeHtml(bookLabel)}</button>`
                    : `<a href="${escapeAttr(m.bookUrl || '/custom-plan')}" class="btn btn-primary" style="flex: 1; text-align: center; padding: 7px 10px; font-size: 0.82rem; text-decoration: none;">${escapeHtml(bookLabel)}</a>`;
                return `<div class="guide-profile-card team-card-item ${itemRoleClass}">
                  <div class="guide-img-box">
                    <img src="${escapeAttr(img)}" alt="${escapeAttr(m.name || '')}" style="object-position: ${escapeAttr(pos)};">
                    ${
                      m.badgeLabel
                        ? `<span class="guide-region-tag">${getTeamIconSvg(m.badgeIcon || 'map_pin', 12)}<span>${escapeHtml(m.badgeLabel)}</span></span>`
                        : ''
                    }
                  </div>
                  <div class="guide-card-body">
                    <div>
                      <div class="guide-name">${escapeHtml(m.name || '')}</div>
                      <div class="guide-role">${escapeHtml(m.role || '')}</div>
                      <div class="guide-info-list">
                        ${details
                          .map(
                            (d: any) => `<div class="guide-info-item">
                              ${getTeamIconSvg(d.icon || 'mountain', 15, '#059669', 'guide-info-icon')}
                              <span>${d.label ? `<strong>${escapeHtml(d.label)}:</strong> ` : ''}${escapeHtml(d.value || '')}</span>
                            </div>`
                          )
                          .join('')}
                      </div>
                    </div>
                    ${m.quote ? `<div class="guide-quote">&ldquo;${escapeHtml(String(m.quote).replace(/^[“"]+|[”"]+$/g, ''))}&rdquo;</div>` : ''}
                    <div style="display: flex; gap: 8px; margin-top: 10px;">
                      ${
                        profileUrl
                          ? `<a href="${escapeAttr(profileUrl)}" class="btn btn-outline" style="flex: 1; text-align: center; padding: 7px 10px; font-size: 0.82rem; text-decoration: none; border: 1px solid #cbd5e1; color: #0f172a; border-radius: 9999px;">${escapeHtml(m.profileLabel || 'View Profile →')}</a>`
                          : ''
                      }
                      ${bookBtn}
                    </div>
                  </div>
                </div>`;
              })
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'team_porter_welfare': {
      const standards = Array.isArray(data.standards)
        ? data.standards
        : Array.isArray(data.items)
          ? data.items
          : [];
      const sub = String(data.subheading || section.subheading || '').trim();
      return `<section id="${secId}" class="section-padding" style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 36px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${sub ? `<p style="color: #64748b; max-width: 660px; margin: 8px auto 0 auto; font-size: 0.95rem;">${escapeHtml(sub)}</p>` : ''}
          </div>
          <div class="team-porter-grid">
            ${standards
              .map(
                (s: any) => `<div style="background: #ffffff; padding: 24px; border-radius: 16px; border: 1px solid #e2e8f0; text-align: center;">
                  <div style="width: 52px; height: 52px; border-radius: 14px; background: #ecfdf5; display: flex; align-items: center; justify-content: center; margin: 0 auto 14px auto;">
                    ${getTeamIconSvg(s.icon || s.badge, 26, '#059669')}
                  </div>
                  <h4 style="font-size: 1.05rem; color: #0f172a; margin-bottom: 6px;">${escapeHtml(s.title || '')}</h4>
                  <p style="font-size: 0.82rem; color: #64748b; margin: 0; line-height: 1.6;">${escapeHtml(s.description || '')}</p>
                </div>`
              )
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'team_support_operations': {
      const specialists = Array.isArray(data.specialists)
        ? data.specialists
        : Array.isArray(data.members)
          ? data.members
          : [];
      const opsHub = Array.isArray(data.operationsHub) ? data.operationsHub : [];
      const sub = String(data.subheading || section.subheading || '').trim();
      return `<section id="${secId}" class="section-padding" style="background: #ffffff; border-bottom: 1px solid #e2e8f0;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 36px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${sub ? `<p style="color: #64748b; max-width: 620px; margin: 8px auto 0 auto; font-size: 0.95rem;">${escapeHtml(sub)}</p>` : ''}
          </div>
          <div class="team-support-grid">
            ${specialists
              .map((m: any) => {
                const img = resolveAssetUrl(
                  String(m.photoUrl || ''),
                  rootPrefix,
                  'images/team/jiban-gurung.avif'
                );
                return `<div class="leadership-card team-card-item support" style="padding: 24px;">
                  <img src="${escapeAttr(img)}" alt="${escapeAttr(m.name || '')}" style="width: 100px; height: 100px; border-radius: 50%; object-fit: cover; border: 2px solid #d97706; flex-shrink: 0;">
                  <div>
                    <h3 style="font-size: 1.15rem; color: #0f172a; margin: 0 0 2px 0;">${escapeHtml(m.name || '')}</h3>
                    <div style="font-size: 0.8rem; font-weight: 700; color: #059669; text-transform: uppercase; margin-bottom: 6px;">${escapeHtml(m.role || '')}</div>
                    <p style="font-size: 0.84rem; color: #475569; line-height: 1.5; margin: 0 0 6px 0;">${escapeHtml(m.bio || '')}</p>
                    ${m.statsLine ? `<div style="font-size: 0.78rem; color: #64748b; margin-bottom: 6px;">${escapeHtml(m.statsLine)}</div>` : ''}
                    ${m.profileUrl ? `<a href="${escapeAttr(m.profileUrl)}" style="font-size: 0.82rem; color: #0284c7; font-weight: 600; text-decoration: none;">${escapeHtml(m.profileLabel || 'View Full Profile →')}</a>` : ''}
                  </div>
                </div>`;
              })
              .join('')}
          </div>
          ${
            opsHub.length > 0
              ? `<div class="team-ops-grid">
                  ${opsHub
                    .map(
                      (o: any) => `<div style="background: #f8fafc; padding: 22px; border-radius: 16px; border: 1px solid #e2e8f0; text-align: center;">
                        <div style="width: 52px; height: 52px; border-radius: 14px; background: #ecfdf5; display: flex; align-items: center; justify-content: center; margin: 0 auto 14px auto;">
                          ${getTeamIconSvg(o.icon, 26, '#059669')}
                        </div>
                        <h4 style="font-size: 1rem; color: #0f172a; margin: 0 0 4px 0;">${escapeHtml(o.title || '')}</h4>
                        <p style="font-size: 0.8rem; color: #64748b; margin: 0;">${escapeHtml(o.description || '')}</p>
                      </div>`
                    )
                    .join('')}
                </div>`
              : ''
          }
        </div>
      </section>`;
    }

    case 'team_certifications_safety': {
      const certs = Array.isArray(data.certifications)
        ? data.certifications
        : Array.isArray(data.items)
          ? data.items
          : [];
      const sub = String(data.subheading || section.subheading || '').trim();
      return `<section id="${secId}" class="section-padding cert-section">
        <div class="container">
          <div class="text-center" style="margin-bottom: 38px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${sub ? `<p style="color: #64748b; max-width: 600px; margin: 8px auto 0 auto; font-size: 0.95rem;">${escapeHtml(sub)}</p>` : ''}
          </div>
          <div class="cert-grid">
            ${certs
              .map(
                (c: any) => `<article class="cert-card">
                  <div class="cert-card-top">
                    <div class="cert-icon-wrap" aria-hidden="true">${getTeamIconSvg(c.icon, 24)}</div>
                  </div>
                  <div class="cert-code">${escapeHtml(c.code || c.badge || '')}</div>
                  <h3 class="cert-title">${escapeHtml(c.title || '')}</h3>
                  <p class="cert-desc">${escapeHtml(c.description || '')}</p>
                  <div class="cert-footer">
                    ${getTeamIconSvg('check_circle', 14)}
                    <span>${escapeHtml(c.footerLabel || 'Verified Standard')}</span>
                  </div>
                </article>`
              )
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'team_reserve_cta': {
      const bgRaw = String(data.backgroundImageUrl || data.imageUrl || '').trim();
      const bg = bgRaw
        ? resolveAssetUrl(bgRaw, rootPrefix, '')
        : 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80';
      const primaryLabel = String(data.primaryCtaLabel || data.ctaLabel || 'Reserve Your Guide Today');
      const primaryBtn =
        data.primaryCtaOpensInquiry !== false
          ? `<button type="button" class="btn btn-primary open-inquiry-btn" style="padding: 12px 30px; font-weight: 700; font-size: 1rem;">${escapeHtml(primaryLabel)}</button>`
          : `<a href="${escapeAttr(data.primaryCtaUrl || '/custom-plan')}" class="btn btn-primary" style="padding: 12px 30px; font-weight: 700; font-size: 1rem; text-decoration: none;">${escapeHtml(primaryLabel)}</a>`;
      const secLabel = String(data.secondaryCtaLabel || '').trim();
      const secUrl = String(data.secondaryCtaUrl || 'https://wa.me/9779849009919').trim();
      const secTarget = data.secondaryCtaNewTab !== false ? ' target="_blank" rel="noopener"' : '';
      return `<section id="${secId}" class="section-padding" style="background: linear-gradient(rgba(7, 29, 54, 0.92), rgba(7, 29, 54, 0.96)), url('${escapeAttr(bg)}') center/cover no-repeat; color: white; text-align: center;">
        <div class="container">
          <h2 style="font-size: clamp(1.8rem, 3.5vw, 2.4rem); font-weight: 800; color: #ffffff; margin-bottom: 12px;">${escapeHtml(data.heading || section.heading || '')}</h2>
          <p style="color: #cbd5e1; max-width: 620px; margin: 0 auto 28px auto; font-size: 1rem; line-height: 1.7;">${escapeHtml(data.description || data.body || section.subheading || '')}</p>
          <div style="display: flex; gap: 14px; justify-content: center; flex-wrap: wrap;">
            ${primaryBtn}
            ${secLabel ? `<a href="${escapeAttr(secUrl)}" class="btn btn-outline" style="background: transparent; color: white; border: 2px solid white; padding: 12px 26px; font-weight: 700; font-size: 1rem; text-decoration: none;"${secTarget}>${escapeHtml(secLabel)}</a>` : ''}
          </div>
        </div>
      </section>`;
    }

    default:
      return null;
  }
}
