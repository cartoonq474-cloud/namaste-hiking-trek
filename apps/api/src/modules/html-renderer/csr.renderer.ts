/**
 * Dedicated HTML renderer for the 10 structured CSR page sections
 * (`layoutStyle: 'csr_*'`) mirroring `csr.html`'s exact CSS classes and interactive lightbox modal.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

const TONE_MAP: Record<string, { bg: string; color: string }> = {
  emerald: { bg: '#ECFDF5', color: '#059669' },
  alpine: { bg: '#EFF6FF', color: '#2563EB' },
  amber: { bg: '#FEF3C7', color: '#D97706' },
  navy: { bg: '#F1F5F9', color: '#0C2B4E' },
};

function getCsrSvgIcon(name: unknown, size = 22): string {
  const s = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
  switch (String(name || '')) {
    case 'percent':
      return `<svg ${s}><circle cx="12" cy="12" r="10"/><path d="M9 15l6-6"/><circle cx="9.5" cy="9.5" r="0.75" fill="currentColor" stroke="none"/><circle cx="14.5" cy="14.5" r="0.75" fill="currentColor" stroke="none"/></svg>`;
    case 'package':
      return `<svg ${s}><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`;
    case 'shield_plus':
      return `<svg ${s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>`;
    case 'graduation_cap':
      return `<svg ${s}><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`;
    case 'users':
      return `<svg ${s}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>`;
    case 'flame':
      return `<svg ${s}><path d="M12 2a10 10 0 1 0 10 10H12V2z"/></svg>`;
    default:
      return `<svg ${s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
  }
}

export function renderCsrStructuredSection(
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
  if (!style.startsWith('csr_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const secId = escapeAttr(section.sectionKey || style);

  switch (style) {
    case 'csr_hero_showcase': {
      const rawBg = String(data.backgroundImageUrl || data.imageUrl || '').trim();
      const customBgStyle =
        rawBg && rawBg !== 'images/csr-community-gathering.jpg'
          ? ` style="background: linear-gradient(135deg, rgba(7, 29, 54, 0.94) 0%, rgba(12, 43, 78, 0.88) 100%), url('${escapeAttr(resolveAssetUrl(rawBg, rootPrefix, 'images/csr-community-gathering.jpg'))}') center/cover no-repeat;"`
          : '';
      const prefix = String(data.headlinePrefix || section.heading || '').trim();
      const highlight = String(data.headlineHighlight || '').trim();
      const desc = String(data.description || section.subheading || '').trim();
      const primaryLabel = String(data.primaryCtaLabel || data.ctaLabel || '').trim();
      const primaryUrl = String(data.primaryCtaUrl || data.ctaUrl || '#timeline').trim();
      const secondaryLabel = String(data.secondaryCtaLabel || '').trim();
      const secondaryUrl = String(data.secondaryCtaUrl || '#primary-records').trim();

      return `<section class="csr-hero" id="${secId}"${customBgStyle}>
      <div class="container text-center">
        <h1 class="csr-hero-title">
          ${escapeHtml(prefix)}${highlight ? `<br><span style="color: #10B981;">${escapeHtml(highlight)}</span>` : ''}
        </h1>
        ${desc ? `<p class="csr-hero-desc">${escapeHtml(desc)}</p>` : ''}
        <div class="csr-hero-actions">
          ${primaryLabel ? `<a href="${escapeAttr(primaryUrl)}" class="btn-csr-primary"><span>${escapeHtml(primaryLabel)}</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M19 12l-7 7-7-7"/></svg></a>` : ''}
          ${secondaryLabel ? `<a href="${escapeAttr(secondaryUrl)}" class="btn-csr-secondary"><span>${escapeHtml(secondaryLabel)}</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg></a>` : ''}
        </div>
      </div>
    </section>`;
    }

    case 'csr_impact_ledger': {
      const items = Array.isArray(data.items) ? data.items : [];
      return `<section class="csr-ledger-section" id="${secId}">
      <div class="container">
        <div class="csr-ledger-heading">
          <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
        </div>
        <div class="ledger-strip-grid">
          ${items
            .map(
              (item: any) => `<div class="ledger-item">
                <div class="ledger-icon-box" aria-hidden="true">${getCsrSvgIcon(item.icon, 22)}</div>
                <div class="ledger-value">${escapeHtml(item.value || '')}</div>
                <div class="ledger-label">${escapeHtml(item.label || '')}</div>
                <div class="ledger-desc">${escapeHtml(item.description || item.note || '')}</div>
              </div>`
            )
            .join('')}
        </div>
      </div>
    </section>`;
    }

    case 'csr_founder_story': {
      const avatar = resolveAssetUrl(
        String(data.avatarUrl || data.imageUrl || 'images/team/lal-gurung-2.jpeg'),
        rootPrefix,
        'images/team/lal-gurung-2.jpeg'
      );
      const paragraphs = Array.isArray(data.paragraphs) ? data.paragraphs : [];
      return `<section class="section" id="${secId}" style="padding: 70px 0; background: #ffffff;">
      <div class="container">
        <div class="founder-manifesto" style="background: linear-gradient(135deg, #0C2B4E 0%, #071D36 100%); border-radius: 20px; padding: 44px; color: #ffffff; position: relative; box-shadow: 0 12px 32px rgba(7, 29, 54, 0.15);">
          <div class="founder-grid" style="display: grid; grid-template-columns: 180px 1fr; gap: 36px; align-items: center;">
            <div style="text-align: center;">
              <img src="${escapeAttr(avatar)}" alt="${escapeAttr(data.avatarAlt || '')}" class="founder-avatar" style="width: 160px; height: 160px; border-radius: 50%; object-fit: cover; border: 4px solid #10B981; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);" onerror="this.src='${escapeAttr(rootPrefix)}images/logo.png'">
              ${data.originTag ? `<div style="margin-top: 10px; font-size: 0.76rem; color: #10B981; font-weight: 700; text-transform: uppercase;">${escapeHtml(data.originTag)}</div>` : ''}
            </div>
            <div>
              ${data.eyebrow ? `<span style="font-size: 0.76rem; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: #10B981; display: block; margin-bottom: 8px;">${escapeHtml(data.eyebrow)}</span>` : ''}
              <h3 style="font-family: var(--font-heading); font-size: 1.5rem; color: #ffffff; margin: 0 0 14px 0;">${escapeHtml(data.quoteHeading || section.heading || '')}</h3>
              ${paragraphs.map((p: string) => `<p style="font-size: 1.02rem; line-height: 1.75; color: rgba(255, 255, 255, 0.9); margin-bottom: 16px;">${escapeHtml(p)}</p>`).join('')}
              <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; border-top: 1px solid rgba(255, 255, 255, 0.15); padding-top: 14px;">
                <div>
                  <div style="font-family: var(--font-heading); font-size: 1.15rem; font-weight: 700; color: #10B981;">${escapeHtml(data.authorName || '')}</div>
                  <div style="font-size: 0.82rem; color: rgba(255, 255, 255, 0.7);">${escapeHtml(data.authorCredentials || '')}</div>
                </div>
                ${data.ctaLabel ? `<a href="${escapeAttr(data.ctaUrl || 'https://wa.me/9779849009919')}" target="_blank" rel="noopener" style="font-size: 0.84rem; font-weight: 700; color: #ffffff; background: #10B981; padding: 8px 18px; border-radius: 9999px; text-decoration: none; display: inline-flex; align-items: center; gap: 6px;"><span>${escapeHtml(data.ctaLabel)}</span> <span>↗</span></a>` : ''}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>`;
    }

    case 'csr_feature_story': {
      const paragraphs = Array.isArray(data.paragraphs) ? data.paragraphs : [];
      const aidItems = Array.isArray(data.aidItems) ? data.aidItems : [];
      const mainPhoto = data.mainPhoto || {};
      const secondaryPhotos = Array.isArray(data.secondaryPhotos) ? data.secondaryPhotos : [];
      const mainSrc = resolveAssetUrl(
        String(mainPhoto.imageUrl || 'images/csr-flood-relief-mission.jpg'),
        rootPrefix,
        'images/csr-flood-relief-mission.jpg'
      );

      return `<section class="section" id="${secId}" style="padding: 70px 0; background: #F8FAFC; border-top: 1px solid #E2E8F0; border-bottom: 1px solid #E2E8F0;">
      <div class="container">
        <div style="display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 40px; align-items: center; margin-bottom: 32px;">
          <div>
            <h2 style="font-family: var(--font-heading); font-size: 2.1rem; color: #0C2B4E; line-height: 1.25; margin-bottom: 16px;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${paragraphs.map((p: string) => `<p style="font-size: 1.02rem; line-height: 1.7; color: #334155; margin-bottom: 14px;">${escapeHtml(p)}</p>`).join('')}
            <div style="background: #ffffff; border-left: 4px solid #10B981; padding: 18px 20px; border-radius: 0 12px 12px 0; box-shadow: 0 2px 10px rgba(0,0,0,0.03);">
              <div style="font-size: 0.78rem; font-weight: 800; color: #10B981; text-transform: uppercase; margin-bottom: 6px;">${escapeHtml(data.aidBoxTitle || '')}</div>
              <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; font-size: 0.9rem; color: #1E293B;">
                ${aidItems.map((it: any) => `<li style="display: flex; align-items: center; gap: 8px;"><span style="color: #10B981; font-weight: 800;">✓</span><span><strong>${escapeHtml(it.lead || '')}</strong> ${escapeHtml(it.detail || '')}</span></li>`).join('')}
              </ul>
            </div>
          </div>
          <div>
            <div style="border-radius: 18px; overflow: hidden; box-shadow: 0 12px 32px rgba(12, 43, 78, 0.12); margin-bottom: 14px; position: relative;">
              <img src="${escapeAttr(mainSrc)}" alt="${escapeAttr(mainPhoto.alt || '')}" style="width: 100%; height: 320px; object-fit: cover; display: block;" loading="lazy">
              <div style="position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(to top, rgba(7,29,54,0.92) 0%, transparent 100%); padding: 24px 18px 12px 18px; color: #ffffff; font-size: 0.82rem;">
                ${mainPhoto.captionLead ? `<strong>${escapeHtml(mainPhoto.captionLead)}</strong> ` : ''}${escapeHtml(mainPhoto.caption || '')}
              </div>
            </div>
            ${
              secondaryPhotos.length
                ? `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">${secondaryPhotos
                    .map((p: any) => {
                      const src = resolveAssetUrl(String(p.imageUrl || ''), rootPrefix, 'images/csr-relief-distribution.jpg');
                      return `<div style="border-radius: 14px; overflow: hidden; height: 160px; position: relative;">
                        <img src="${escapeAttr(src)}" alt="${escapeAttr(p.alt || '')}" style="width: 100%; height: 100%; object-fit: cover;" loading="lazy">
                        <div style="position: absolute; bottom: 0; left: 0; right: 0; background: rgba(7,29,54,0.85); padding: 6px 10px; color: #ffffff; font-size: 0.72rem;">${escapeHtml(p.caption || '')}</div>
                      </div>`;
                    })
                    .join('')}</div>`
                : ''
            }
          </div>
        </div>
      </div>
    </section>`;
    }

    case 'csr_field_journal': {
      const entries = Array.isArray(data.entries) ? data.entries : [];
      return `<section class="section" id="${secId}" style="padding: 80px 0; background: #ffffff;">
      <div class="container">
        <div class="section-header text-center" style="max-width: 860px; margin: 0 auto 50px auto;">
          <h2 class="section-title" style="margin-bottom: 16px;">${escapeHtml(data.heading || section.heading || '')}</h2>
          ${data.subheading || section.subheading ? `<p class="section-desc" style="font-size: 1.05rem; line-height: 1.7; color: #64748B;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
        </div>
        <div class="timeline-wrapper">
          <div class="timeline-track-line"></div>
          ${entries
            .map((entry: any) => {
              const impacts = Array.isArray(entry.impactItems) ? entry.impactItems : [];
              const photos = Array.isArray(entry.photos) ? entry.photos : [];
              return `<div class="timeline-block">
                <div class="timeline-node">${getCsrSvgIcon(entry.icon || 'graduation_cap', 18)}</div>
                <div class="timeline-card">
                  <div class="timeline-header-row">
                    <span class="timeline-year-badge">${escapeHtml(entry.yearBadge || '')}</span>
                    ${entry.regionBadge ? `<span class="timeline-region-badge">${escapeHtml(entry.regionBadge)}</span>` : ''}
                  </div>
                  <h3 class="timeline-title">${escapeHtml(entry.title || '')}</h3>
                  <p class="timeline-body-text">${escapeHtml(entry.body || '')}</p>
                  ${
                    impacts.length
                      ? `<div class="timeline-data-box">
                          <div class="timeline-data-title">${escapeHtml(entry.impactBoxTitle || '')}</div>
                          <ul class="timeline-data-list">
                            ${impacts.map((it: any) => `<li><span style="color: #10B981; font-weight: 800;">✓</span><span><strong>${escapeHtml(it.lead || '')}</strong> ${escapeHtml(it.detail || '')}</span></li>`).join('')}
                          </ul>
                        </div>`
                      : ''
                  }
                  ${
                    photos.length
                      ? `<div class="timeline-mosaic">${photos
                          .map((p: any) => {
                            const src = resolveAssetUrl(String(p.imageUrl || ''), rootPrefix, 'images/csr/csr-winter-jackets-team.webp');
                            return `<div class="timeline-photo-card${p.wide ? ' mosaic-wide' : ''}" style="height: ${p.wide ? '320px' : '290px'};">
                              <img src="${escapeAttr(src)}" alt="${escapeAttr(p.alt || '')}" class="timeline-photo-img" style="object-position: ${escapeAttr(p.objectPosition || 'center center')};" loading="lazy">
                              ${p.caption ? `<div class="photo-caption-bar">${escapeHtml(p.caption)}</div>` : ''}
                            </div>`;
                          })
                          .join('')}</div>`
                      : ''
                  }
                </div>
              </div>`;
            })
            .join('')}
        </div>
      </div>
    </section>`;
    }

    case 'csr_education_gallery': {
      const photos = Array.isArray(data.photos) ? data.photos : [];
      return `<section class="csr-photo-gallery-section" id="${secId}">
      <div class="container">
        <div class="section-header text-center" style="max-width: 820px; margin: 0 auto 44px auto;">
          <h2 class="section-title" style="margin-bottom: 16px;">${escapeHtml(data.heading || section.heading || '')}</h2>
          ${data.subheading || section.subheading ? `<p class="section-desc" style="font-size: 1.05rem; line-height: 1.7; color: #64748B;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
        </div>
        <div class="csr-real-gallery-grid">
          ${photos
            .map((p: any, idx: number) => {
              const src = resolveAssetUrl(String(p.imageUrl || ''), rootPrefix, 'images/csr/csr-winter-jackets-team.webp');
              const spanClass = p.spanClass === 'span-4' ? 'span-4' : 'span-2';
              const portraitRow = p.portraitRow || idx >= 2 ? ' portrait-row' : '';
              return `<button type="button" class="csr-gallery-item ${spanClass}${portraitRow} doc-open-trigger"
                data-doc-title="${escapeAttr(p.modalTitle || p.title || '')}"
                data-doc-authority="${escapeAttr(p.modalAuthority || 'Namaste Hiking Trek Outreach Fund')}"
                data-doc-valid="${escapeAttr(p.modalStatus || 'Verified Field Photograph')}"
                data-doc-img="${escapeAttr(src)}"
                data-doc-desc="${escapeAttr(p.modalDescription || p.alt || '')}">
                <img src="${escapeAttr(src)}" alt="${escapeAttr(p.alt || p.title || '')}" style="object-position: ${escapeAttr(p.objectPosition || 'center 20%')};" loading="lazy">
                <span class="csr-gallery-caption">
                  <span class="csr-gallery-tag">${escapeHtml(p.tag || '')}</span>
                  <span class="csr-gallery-caption-title">${escapeHtml(p.title || '')}</span>
                  <span class="csr-gallery-caption-hint">${escapeHtml(p.hint || 'View photo ↗')}</span>
                </span>
              </button>`;
            })
            .join('')}
        </div>
      </div>
    </section>`;
    }

    case 'csr_trail_voices': {
      const voices = Array.isArray(data.voices) ? data.voices : [];
      return `<section class="section" id="${secId}" style="padding: 70px 0; background: #F8FAFC; border-top: 1px solid #E2E8F0; border-bottom: 1px solid #E2E8F0;">
      <div class="container">
        <div class="section-header text-center" style="max-width: 800px; margin: 0 auto 40px auto;">
          <h2 class="section-title" style="margin-bottom: 16px;">${escapeHtml(data.heading || section.heading || '')}</h2>
          ${data.subheading || section.subheading ? `<p class="section-desc" style="font-size: 1.05rem; line-height: 1.7; color: #64748B;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 28px;">
          ${voices
            .map(
              (v: any) => `<div style="background: #ffffff; border-radius: 18px; padding: 32px; border: 1px solid #E2E8F0; box-shadow: 0 4px 16px rgba(12, 43, 78, 0.04); display: flex; flex-direction: column; justify-content: space-between;">
                <div>
                  <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 16px;">
                    <div style="width: 52px; height: 52px; border-radius: 50%; background: ${v.avatarTone === 'emerald' ? '#10B981' : '#0C2B4E'}; color: ${v.avatarTone === 'emerald' ? '#ffffff' : '#10B981'}; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1.1rem;">${escapeHtml(v.initials || 'NH')}</div>
                    <div>
                      <h4 style="font-family: var(--font-heading); font-size: 1.15rem; color: #0C2B4E; margin: 0;">${escapeHtml(v.name || '')}</h4>
                      <div style="font-size: 0.8rem; color: #64748B;">${escapeHtml(v.roleMeta || '')}</div>
                    </div>
                  </div>
                  <p style="font-size: 0.98rem; line-height: 1.7; color: #334155; font-style: italic;">${escapeHtml(v.quote || '')}</p>
                </div>
                <div style="margin-top: 16px; border-top: 1px solid #F1F5F9; padding-top: 12px; font-size: 0.78rem; font-weight: 700; color: #10B981; text-transform: uppercase;">✓ ${escapeHtml(v.verifiedLabel || '')}</div>
              </div>`
            )
            .join('')}
        </div>
      </div>
    </section>`;
    }

    case 'csr_primary_records': {
      const records = Array.isArray(data.records) ? data.records : [];
      return `<section class="section" id="${secId}" style="padding: 70px 0; background: #ffffff;">
      <div class="container">
        <div class="section-header text-center" style="max-width: 820px; margin: 0 auto 40px auto;">
          <h2 class="section-title" style="margin-bottom: 16px;">${escapeHtml(data.heading || section.heading || '')}</h2>
          ${data.subheading || section.subheading ? `<p class="section-desc" style="font-size: 1.05rem; line-height: 1.7; color: #64748B;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px;">
          ${records
            .map((r: any) => {
              const tone = TONE_MAP[String(r.badgeTone || 'emerald')] || TONE_MAP.emerald;
              const img = resolveAssetUrl(String(r.modalImageUrl || r.imageUrl || 'images/associations/logo-nepal-gov.svg'), rootPrefix, 'images/associations/logo-nepal-gov.svg');
              return `<div class="doc-card" style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 16px; padding: 24px; display: flex; flex-direction: column; justify-content: space-between;">
                <div>
                  <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; gap: 8px; flex-wrap: wrap;">
                    <span class="doc-status-badge" style="background: ${tone.bg}; color: ${tone.color}; font-size: 0.75rem; font-weight: 700; padding: 4px 10px; border-radius: 6px;">${escapeHtml(r.badgeLabel || '')}</span>
                    <span style="font-size: 0.8rem; color: #64748B;">${escapeHtml(r.districtLabel || '')}</span>
                  </div>
                  <h3 style="font-family: var(--font-heading); font-size: 1.25rem; color: #0C2B4E; margin: 0 0 10px 0;">${escapeHtml(r.title || '')}</h3>
                  <p style="font-size: 0.88rem; color: #475569; line-height: 1.6; margin-bottom: 16px;">${escapeHtml(r.description || '')}</p>
                </div>
                <button type="button" class="btn btn-secondary doc-open-trigger"
                  data-doc-title="${escapeAttr(r.modalTitle || r.title || '')}"
                  data-doc-authority="${escapeAttr(r.modalAuthority || r.districtLabel || '')}"
                  data-doc-num="${escapeAttr(r.modalNumber || '')}"
                  data-doc-valid="${escapeAttr(r.modalStatus || 'Verified Record')}"
                  data-doc-img="${escapeAttr(img)}"
                  data-doc-desc="${escapeAttr(r.modalDescription || r.description || '')}"
                  style="width: 100%; padding: 10px; font-size: 0.88rem; font-weight: 700; border-radius: 8px; cursor: pointer;">
                  <span>${escapeHtml(r.buttonLabel || 'Inspect Official Record ↗')}</span>
                </button>
              </div>`;
            })
            .join('')}
        </div>
      </div>
    </section>`;
    }

    case 'csr_porter_charter': {
      const bullets = Array.isArray(data.scaleBullets) ? data.scaleBullets : [];
      const gearItems = Array.isArray(data.gearItems) ? data.gearItems : [];
      const protections = Array.isArray(data.protections) ? data.protections : [];
      return `<section class="section" id="${secId}" style="padding: 70px 0; background: #F8FAFC; border-top: 1px solid #E2E8F0; border-bottom: 1px solid #E2E8F0;">
      <div class="container">
        <div style="background: #ffffff; border-radius: 20px; padding: 44px; border: 1px solid #E2E8F0; box-shadow: 0 4px 20px rgba(12, 43, 78, 0.04);">
          <div class="section-header text-center" style="max-width: 820px; margin: 0 auto 36px auto;">
            <h2 class="section-title" style="margin-bottom: 14px;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p class="section-desc" style="font-size: 1.05rem; line-height: 1.7; color: #64748B;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 32px; align-items: center; margin-bottom: 32px; background: #F8FAFC; border-radius: 16px; padding: 28px; border: 1px solid #E2E8F0;">
            <div>
              <div style="font-size: 0.8rem; font-weight: 800; color: #10B981; text-transform: uppercase; margin-bottom: 6px;">${escapeHtml(data.scaleEyebrow || '')}</div>
              <h3 style="font-family: var(--font-heading); font-size: 1.5rem; color: #0C2B4E; margin: 0 0 12px 0;">${escapeHtml(data.scaleHeading || '')}</h3>
              <p style="font-size: 0.94rem; line-height: 1.65; color: #475569; margin: 0 0 14px 0;">${escapeHtml(data.scaleDescription || '')}</p>
              <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; font-size: 0.88rem; color: #1E293B;">
                ${bullets.map((b: any) => `<li><strong>✓ ${escapeHtml(b.lead || '')}</strong> ${escapeHtml(b.detail || '')}</li>`).join('')}
              </ul>
            </div>
            <div style="background: #ffffff; border-radius: 14px; padding: 24px; border: 1px solid #E2E8F0;">
              <div style="font-size: 0.8rem; font-weight: 800; color: #0C2B4E; text-transform: uppercase; margin-bottom: 10px;">${escapeHtml(data.gearBoxHeading || '')}</div>
              <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; font-size: 0.84rem; color: #334155;">
                ${gearItems.map((g: string) => `<div><span style="color: #10B981; font-weight: 800;">✓</span> ${escapeHtml(g)}</div>`).join('')}
              </div>
            </div>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 20px;">
            ${protections
              .map(
                (p: any) => `<div style="background: #F8FAFC; padding: 20px; border-radius: 12px; border: 1px solid #E2E8F0;">
                  <div style="font-size: 1.1rem; font-weight: 800; color: #0C2B4E; margin-bottom: 6px;">${escapeHtml(p.title || '')}</div>
                  <p style="font-size: 0.84rem; color: #64748B; line-height: 1.5; margin: 0;">${escapeHtml(p.description || '')}</p>
                </div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    </section>`;
    }

    case 'csr_faq_showcase': {
      const items = Array.isArray(data.items) ? data.items : [];
      const bubbleSvg =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
      return `<section class="section" id="${secId}" style="padding: 70px 0 90px 0; background: #ffffff;">
      <div class="container">
        <div class="section-header text-center" style="max-width: 800px; margin: 0 auto 40px auto;">
          <h2 class="section-title" style="margin-bottom: 14px;">${escapeHtml(data.heading || section.heading || '')}</h2>
          ${data.subheading || section.subheading ? `<p class="section-desc" style="font-size: 1.05rem; line-height: 1.7; color: #64748B;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
        </div>
        <div class="faq-frame-container">
          ${items
            .map(
              (item: any, idx: number) => `<div class="faq-accordion-item${idx === 0 ? ' active' : ''}">
                <button type="button" class="faq-accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
                  <span class="faq-header-left">
                    <span class="faq-icon-bubble" aria-hidden="true">${bubbleSvg}</span>
                    <span class="faq-question-title">${escapeHtml(item.question || '')}</span>
                  </span>
                  <span class="faq-chevron" aria-hidden="true">▼</span>
                </button>
                <div class="faq-accordion-body"><p>${escapeHtml(item.answer || '')}</p></div>
              </div>`
            )
            .join('')}
        </div>
      </div>
    </section>
    <div id="doc-modal" class="doc-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-doc-title">
      <div class="doc-modal-card">
        <div class="doc-modal-header">
          <div class="doc-modal-title-col">
            <span id="modal-authority-tag" class="doc-modal-auth-badge">Authority</span>
            <h3 id="modal-doc-title" class="doc-modal-heading">Document Title</h3>
          </div>
          <button type="button" id="doc-modal-close-btn" class="doc-modal-close" aria-label="Close document inspection modal">✕</button>
        </div>
        <div class="doc-modal-body">
          <div class="doc-modal-img-col">
            <img id="modal-doc-img" src="${escapeAttr(rootPrefix)}images/associations/logo-nepal-gov.svg" alt="Official Document Scan" loading="lazy">
          </div>
          <div class="doc-modal-info-col">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
              <span id="modal-doc-status" class="doc-status-badge">Verified Record</span>
            </div>
            <h4 class="doc-modal-info-heading">Issuing Authority &amp; Jurisdiction</h4>
            <p id="modal-doc-auth-desc" class="doc-modal-info-desc">Authority information</p>
            <h4 class="doc-modal-info-heading">Record Description &amp; Verification Scope</h4>
            <p id="modal-doc-desc" class="doc-modal-info-desc">Document description</p>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 16px; margin-top: auto;">
              <div style="font-size: 0.78rem; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 4px;">Independent Verification</div>
              <div style="font-size: 0.85rem; color: #334155; line-height: 1.5;">You can verify any relief record or school donation by contacting founder Lal Gurung directly or reaching out to the local ward office.</div>
              <div style="margin-top: 10px;">
                <a href="https://wa.me/9779849009919" target="_blank" rel="noopener" style="font-size: 0.82rem; font-weight: 700; color: #059669; text-decoration: none; display: inline-flex; align-items: center; gap: 4px;">Chat on WhatsApp for Direct Verification &rarr;</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`;
    }

    default:
      return null;
  }
}
