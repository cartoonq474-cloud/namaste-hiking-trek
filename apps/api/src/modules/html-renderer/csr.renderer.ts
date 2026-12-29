/**
 * Dedicated HTML renderer for the 10 structured CSR page sections
 * (`layoutStyle: 'csr_*'`) used when previewing/rendering `csr` from CMS.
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

function getCsrSvgIcon(name: unknown): string {
  switch (String(name || '')) {
    case 'percent':
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9 15l6-6"/><circle cx="9.5" cy="9.5" r="0.75" fill="currentColor" stroke="none"/><circle cx="14.5" cy="14.5" r="0.75" fill="currentColor" stroke="none"/></svg>';
    case 'package':
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>';
    case 'shield_plus':
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>';
    case 'graduation_cap':
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>';
    case 'users':
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>';
    case 'flame':
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 1 0 10 10H12V2z"/></svg>';
    default:
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>';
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
      const bg = resolveAssetUrl(
        String(data.backgroundImageUrl || data.imageUrl || 'images/csr-community-gathering.jpg'),
        rootPrefix,
        'images/csr-community-gathering.jpg'
      );
      const prefix = String(data.headlinePrefix || section.heading || '').trim();
      const highlight = String(data.headlineHighlight || '').trim();
      const desc = String(data.description || section.subheading || '').trim();
      const primaryLabel = String(data.primaryCtaLabel || data.ctaLabel || '').trim();
      const primaryUrl = String(data.primaryCtaUrl || data.ctaUrl || '#timeline').trim();
      const secondaryLabel = String(data.secondaryCtaLabel || '').trim();
      const secondaryUrl = String(data.secondaryCtaUrl || '#primary-records').trim();

      return `<section class="csr-hero" id="${secId}" style="background: linear-gradient(135deg, rgba(7, 29, 54, 0.94) 0%, rgba(12, 43, 78, 0.88) 100%), url('${escapeAttr(bg)}') center/cover no-repeat; padding: 120px 0 80px; color: #ffffff; text-align: center;">
        <div class="container text-center">
          <h1 class="csr-hero-title" style="font-size: clamp(2.1rem, 4.2vw, 3.3rem); font-weight: 800; line-height: 1.18; max-width: 960px; margin: 0 auto 20px; color: #ffffff;">
            ${escapeHtml(prefix)}${highlight ? `<br><span style="color: #10B981;">${escapeHtml(highlight)}</span>` : ''}
          </h1>
          ${desc ? `<p class="csr-hero-desc" style="font-size: 1.08rem; line-height: 1.72; color: rgba(255,255,255,0.88); max-width: 820px; margin: 0 auto 32px;">${escapeHtml(desc)}</p>` : ''}
          <div style="display: flex; justify-content: center; gap: 14px; flex-wrap: wrap;">
            ${primaryLabel ? `<a href="${escapeAttr(primaryUrl)}" class="btn btn-primary" style="border-radius: 9999px; padding: 13px 28px;">${escapeHtml(primaryLabel)}</a>` : ''}
            ${secondaryLabel ? `<a href="${escapeAttr(secondaryUrl)}" class="btn btn-secondary" style="border-radius: 9999px; padding: 13px 26px; background: rgba(255,255,255,0.14); color: #ffffff; border: 1px solid rgba(255,255,255,0.25);">${escapeHtml(secondaryLabel)}</a>` : ''}
          </div>
        </div>
      </section>`;
    }

    case 'csr_impact_ledger': {
      const items = Array.isArray(data.items) ? data.items : [];
      return `<section class="csr-ledger-section" id="${secId}" style="padding: 64px 0; background: #ffffff; border-bottom: 1px solid #E2E8F0;">
        <div class="container">
          <div style="text-align: center; margin-bottom: 36px;">
            <h2 class="section-title" style="color: #0C2B4E; margin: 0;">${escapeHtml(data.heading || section.heading || '')}</h2>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 18px; overflow: hidden;">
            ${items
              .map(
                (item: any) => `<div style="padding: 26px 24px; border-right: 1px solid #E2E8F0;">
                  <div style="width: 44px; height: 44px; border-radius: 12px; background: #ECFDF5; border: 1px solid #A7F3D0; color: #047857; display: flex; align-items: center; justify-content: center; margin-bottom: 16px;">${getCsrSvgIcon(item.icon)}</div>
                  <div style="font-size: 2.2rem; font-weight: 800; color: #0C2B4E; line-height: 1.08;">${escapeHtml(item.value || '')}</div>
                  <div style="font-weight: 700; font-size: 0.96rem; color: #0C2B4E; margin: 10px 0 6px;">${escapeHtml(item.label || '')}</div>
                  <div style="font-size: 0.86rem; color: #475569; line-height: 1.55;">${escapeHtml(item.description || item.note || '')}</div>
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
          <div style="background: linear-gradient(135deg, #0C2B4E 0%, #071D36 100%); border-radius: 20px; padding: 44px; color: #ffffff; box-shadow: 0 12px 32px rgba(7, 29, 54, 0.15);">
            <div style="display: grid; grid-template-columns: minmax(150px, 180px) 1fr; gap: 36px; align-items: center;">
              <div style="text-align: center;">
                <img src="${escapeAttr(avatar)}" alt="${escapeAttr(data.avatarAlt || '')}" style="width: 160px; height: 160px; border-radius: 50%; object-fit: cover; border: 4px solid #10B981;">
                ${data.originTag ? `<div style="margin-top: 10px; font-size: 0.76rem; color: #10B981; font-weight: 700; text-transform: uppercase;">${escapeHtml(data.originTag)}</div>` : ''}
              </div>
              <div>
                ${data.eyebrow ? `<span style="font-size: 0.76rem; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: #10B981; display: block; margin-bottom: 8px;">${escapeHtml(data.eyebrow)}</span>` : ''}
                <h3 style="font-size: 1.5rem; color: #ffffff; margin: 0 0 14px;">${escapeHtml(data.quoteHeading || section.heading || '')}</h3>
                ${paragraphs.map((p: string) => `<p style="font-size: 1.02rem; line-height: 1.75; color: rgba(255,255,255,0.9); margin: 0 0 16px;">${escapeHtml(p)}</p>`).join('')}
                <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; border-top: 1px solid rgba(255,255,255,0.15); padding-top: 14px;">
                  <div>
                    <div style="font-size: 1.15rem; font-weight: 700; color: #10B981;">${escapeHtml(data.authorName || '')}</div>
                    <div style="font-size: 0.82rem; color: rgba(255,255,255,0.72);">${escapeHtml(data.authorCredentials || '')}</div>
                  </div>
                  ${data.ctaLabel ? `<a href="${escapeAttr(data.ctaUrl || 'https://wa.me/9779849009919')}" target="_blank" rel="noopener" style="font-size: 0.84rem; font-weight: 700; color: #ffffff; background: #10B981; padding: 8px 18px; border-radius: 9999px; text-decoration: none;">${escapeHtml(data.ctaLabel)} ↗</a>` : ''}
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
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 40px; align-items: center;">
            <div>
              <h2 style="font-size: 2rem; color: #0C2B4E; line-height: 1.25; margin: 0 0 16px;">${escapeHtml(data.heading || section.heading || '')}</h2>
              ${paragraphs.map((p: string) => `<p style="font-size: 1.02rem; line-height: 1.7; color: #334155; margin: 0 0 14px;">${escapeHtml(p)}</p>`).join('')}
              <div style="background: #ffffff; border-left: 4px solid #10B981; padding: 18px 20px; border-radius: 0 12px 12px 0; margin-top: 18px;">
                <div style="font-size: 0.78rem; font-weight: 800; color: #10B981; text-transform: uppercase; margin-bottom: 8px;">${escapeHtml(data.aidBoxTitle || '')}</div>
                <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; font-size: 0.9rem; color: #1E293B;">
                  ${aidItems.map((it: any) => `<li><strong style="color: #0C2B4E;">✓ ${escapeHtml(it.lead || '')}</strong> ${escapeHtml(it.detail || '')}</li>`).join('')}
                </ul>
              </div>
            </div>
            <div>
              <div style="border-radius: 18px; overflow: hidden; margin-bottom: 14px; position: relative;">
                <img src="${escapeAttr(mainSrc)}" alt="${escapeAttr(mainPhoto.alt || '')}" style="width: 100%; height: 320px; object-fit: cover; display: block;" loading="lazy">
                <div style="position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(to top, rgba(7,29,54,0.92), transparent); padding: 24px 18px 12px; color: #ffffff; font-size: 0.82rem;">
                  ${mainPhoto.captionLead ? `<strong>${escapeHtml(mainPhoto.captionLead)}</strong> ` : ''}${escapeHtml(mainPhoto.caption || '')}
                </div>
              </div>
              ${
                secondaryPhotos.length
                  ? `<div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px;">${secondaryPhotos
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
          <div class="text-center" style="max-width: 860px; margin: 0 auto 48px;">
            <h2 class="section-title" style="margin-bottom: 14px;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p style="font-size: 1.05rem; line-height: 1.7; color: #64748B;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div style="max-width: 960px; margin: 0 auto; display: flex; flex-direction: column; gap: 36px;">
            ${entries
              .map((entry: any) => {
                const impacts = Array.isArray(entry.impactItems) ? entry.impactItems : [];
                const photos = Array.isArray(entry.photos) ? entry.photos : [];
                return `<div style="background: #ffffff; border: 1px solid #E2E8F0; border-radius: 20px; padding: 32px; box-shadow: 0 6px 24px rgba(12,43,78,0.05);">
                  <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 14px;">
                    <span style="background: #0C2B4E; color: #ffffff; font-size: 0.85rem; font-weight: 800; padding: 6px 14px; border-radius: 9999px;">${escapeHtml(entry.yearBadge || '')}</span>
                    ${entry.regionBadge ? `<span style="font-size: 0.82rem; font-weight: 600; color: #0369A1; background: #E0F2FE; padding: 5px 12px; border-radius: 6px;">${escapeHtml(entry.regionBadge)}</span>` : ''}
                  </div>
                  <h3 style="font-size: 1.5rem; color: #0C2B4E; margin: 0 0 12px;">${escapeHtml(entry.title || '')}</h3>
                  <p style="font-size: 0.98rem; line-height: 1.7; color: #475569; margin: 0 0 20px;">${escapeHtml(entry.body || '')}</p>
                  ${
                    impacts.length
                      ? `<div style="background: #F8FAFC; border-left: 4px solid #10B981; border-radius: 0 12px 12px 0; padding: 16px 20px; margin-bottom: 20px;">
                          <div style="font-size: 0.82rem; font-weight: 800; text-transform: uppercase; color: #10B981; margin-bottom: 8px;">${escapeHtml(entry.impactBoxTitle || '')}</div>
                          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 6px; font-size: 0.88rem; color: #1E293B;">
                            ${impacts.map((it: any) => `<li><strong style="color: #0C2B4E;">✓ ${escapeHtml(it.lead || '')}</strong> ${escapeHtml(it.detail || '')}</li>`).join('')}
                          </ul>
                        </div>`
                      : ''
                  }
                  ${
                    photos.length
                      ? `<div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px;">${photos
                          .map((p: any) => {
                            const src = resolveAssetUrl(String(p.imageUrl || ''), rootPrefix, 'images/csr/csr-winter-jackets-team.webp');
                            return `<div style="position: relative; border-radius: 14px; overflow: hidden; height: ${p.wide ? '300px' : '250px'}; ${p.wide ? 'grid-column: span 2;' : ''}">
                              <img src="${escapeAttr(src)}" alt="${escapeAttr(p.alt || '')}" style="width: 100%; height: 100%; object-fit: cover; object-position: ${escapeAttr(p.objectPosition || 'center center')};" loading="lazy">
                              ${p.caption ? `<div style="position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(to top, rgba(7,29,54,0.9), transparent); padding: 24px 16px 12px; color: #ffffff; font-size: 0.82rem;">${escapeHtml(p.caption)}</div>` : ''}
                            </div>`;
                          })
                          .join('')}</div>`
                      : ''
                  }
                </div>`;
              })
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'csr_education_gallery': {
      const photos = Array.isArray(data.photos) ? data.photos : [];
      return `<section class="csr-photo-gallery-section" id="${secId}" style="padding: 75px 0; background: #F8FAFC; border-top: 1px solid #E2E8F0;">
        <div class="container">
          <div class="text-center" style="max-width: 820px; margin: 0 auto 44px;">
            <h2 class="section-title" style="margin-bottom: 14px;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p style="font-size: 1.05rem; line-height: 1.7; color: #64748B;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 20px;">
            ${photos
              .map((p: any) => {
                const src = resolveAssetUrl(String(p.imageUrl || ''), rootPrefix, 'images/csr/csr-winter-jackets-team.webp');
                const spanCols = p.spanClass === 'span-4' ? 4 : 2;
                return `<div style="grid-column: span ${spanCols}; position: relative; border-radius: 18px; overflow: hidden; height: 380px; background: #0C2B4E;">
                  <img src="${escapeAttr(src)}" alt="${escapeAttr(p.alt || p.title || '')}" style="width: 100%; height: 100%; object-fit: cover; object-position: ${escapeAttr(p.objectPosition || 'center 20%')};" loading="lazy">
                  <div style="position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(to top, rgba(7,29,54,0.92), transparent); padding: 36px 18px 16px; color: #ffffff;">
                    <div style="font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; color: #10B981;">${escapeHtml(p.tag || '')}</div>
                    <div style="font-size: 1.05rem; font-weight: 700; margin: 4px 0;">${escapeHtml(p.title || '')}</div>
                    <div style="font-size: 0.78rem; color: rgba(255,255,255,0.8);">${escapeHtml(p.hint || 'View photo ↗')}</div>
                  </div>
                </div>`;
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
          <div class="text-center" style="max-width: 800px; margin: 0 auto 40px;">
            <h2 class="section-title" style="margin-bottom: 14px;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p style="font-size: 1.05rem; line-height: 1.7; color: #64748B;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 28px;">
            ${voices
              .map(
                (v: any) => `<div style="background: #ffffff; border-radius: 18px; padding: 32px; border: 1px solid #E2E8F0; display: flex; flex-direction: column; justify-content: space-between;">
                  <div>
                    <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 16px;">
                      <div style="width: 52px; height: 52px; border-radius: 50%; background: ${v.avatarTone === 'emerald' ? '#10B981' : '#0C2B4E'}; color: ${v.avatarTone === 'emerald' ? '#ffffff' : '#10B981'}; display: flex; align-items: center; justify-content: center; font-weight: 800;">${escapeHtml(v.initials || 'NH')}</div>
                      <div>
                        <h4 style="margin: 0; font-size: 1.15rem; color: #0C2B4E;">${escapeHtml(v.name || '')}</h4>
                        <div style="font-size: 0.8rem; color: #64748B;">${escapeHtml(v.roleMeta || '')}</div>
                      </div>
                    </div>
                    <p style="font-size: 0.98rem; line-height: 1.7; color: #334155; font-style: italic; margin: 0;">${escapeHtml(v.quote || '')}</p>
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
          <div class="text-center" style="max-width: 820px; margin: 0 auto 40px;">
            <h2 class="section-title" style="margin-bottom: 14px;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p style="font-size: 1.05rem; line-height: 1.7; color: #64748B;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px;">
            ${records
              .map((r: any) => {
                const tone = TONE_MAP[String(r.badgeTone || 'emerald')] || TONE_MAP.emerald;
                return `<div class="doc-card" style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 16px; padding: 24px; display: flex; flex-direction: column; justify-content: space-between;">
                  <div>
                    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; gap: 8px; flex-wrap: wrap;">
                      <span style="background: ${tone.bg}; color: ${tone.color}; font-size: 0.75rem; font-weight: 700; padding: 4px 10px; border-radius: 6px;">${escapeHtml(r.badgeLabel || '')}</span>
                      <span style="font-size: 0.8rem; color: #64748B;">${escapeHtml(r.districtLabel || '')}</span>
                    </div>
                    <h3 style="font-size: 1.25rem; color: #0C2B4E; margin: 0 0 10px;">${escapeHtml(r.title || '')}</h3>
                    <p style="font-size: 0.88rem; color: #475569; line-height: 1.6; margin: 0 0 16px;">${escapeHtml(r.description || '')}</p>
                  </div>
                  <div style="font-size: 0.86rem; font-weight: 700; color: #0C2B4E; text-align: center; padding: 10px; border-radius: 8px; border: 1px solid #CBD5E1; background: #ffffff;">${escapeHtml(r.buttonLabel || 'Inspect Official Record ↗')}</div>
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
          <div style="background: #ffffff; border-radius: 20px; padding: 44px; border: 1px solid #E2E8F0;">
            <div class="text-center" style="max-width: 820px; margin: 0 auto 36px;">
              <h2 class="section-title" style="margin-bottom: 14px;">${escapeHtml(data.heading || section.heading || '')}</h2>
              ${data.subheading || section.subheading ? `<p style="font-size: 1.05rem; line-height: 1.7; color: #64748B;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 32px; align-items: center; margin-bottom: 32px; background: #F8FAFC; border-radius: 16px; padding: 28px; border: 1px solid #E2E8F0;">
              <div>
                <div style="font-size: 0.8rem; font-weight: 800; color: #10B981; text-transform: uppercase; margin-bottom: 6px;">${escapeHtml(data.scaleEyebrow || '')}</div>
                <h3 style="font-size: 1.5rem; color: #0C2B4E; margin: 0 0 12px;">${escapeHtml(data.scaleHeading || '')}</h3>
                <p style="font-size: 0.94rem; line-height: 1.65; color: #475569; margin: 0 0 14px;">${escapeHtml(data.scaleDescription || '')}</p>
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
      return `<section class="section" id="${secId}" style="padding: 70px 0 90px; background: #ffffff;">
        <div class="container">
          <div class="text-center" style="max-width: 800px; margin: 0 auto 40px;">
            <h2 class="section-title" style="margin-bottom: 14px;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p style="font-size: 1.05rem; line-height: 1.7; color: #64748B;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="faq-frame-container">
            ${items
              .map(
                (item: any, idx: number) => `<div class="faq-accordion-item${idx === 0 ? ' active' : ''}">
                  <button type="button" class="faq-accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
                    <span class="faq-header-left">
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
      </section>`;
    }

    default:
      return null;
  }
}
