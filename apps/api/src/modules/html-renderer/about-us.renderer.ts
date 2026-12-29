/**
 * Dedicated HTML renderer for the 15 structured About Us page sections
 * (`layoutStyle: 'about_*'`) used when previewing/rendering `about-us` from CMS.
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
      const bg = resolveAssetUrl(
        String(data.backgroundImageUrl || 'images/himalayan-bg.jpg'),
        rootPrefix,
        'images/himalayan-bg.jpg'
      );
      const portrait = resolveAssetUrl(
        String(data.portraitImageUrl || data.imageUrl || 'images/team/lal-gurung-3.jpeg'),
        rootPrefix,
        'images/team/lal-gurung-3.jpeg'
      );
      const trustItems = Array.isArray(data.trustItems) ? data.trustItems : [];
      const primaryBtn =
        data.primaryCtaOpensInquiry !== false
          ? `<button type="button" class="btn-hero-primary open-inquiry-btn">${escapeHtml(data.primaryCtaLabel || 'Plan With Our Team')}</button>`
          : `<a href="${escapeAttr(data.primaryCtaUrl || '#contact')}" class="btn-hero-primary">${escapeHtml(data.primaryCtaLabel || 'Plan With Our Team')}</a>`;
      const secondaryBtn = data.secondaryCtaLabel
        ? `<a href="${escapeAttr(data.secondaryCtaUrl || '#our-team')}" class="btn-hero-glass">${escapeHtml(data.secondaryCtaLabel)}</a>`
        : '';

      return `<section id="${secId}" class="about-hero-fullscreen" style="padding: 56px 0; background: linear-gradient(100deg, rgba(7,21,38,0.94) 0%, rgba(12,43,78,0.84) 55%, rgba(7,21,38,0.88) 100%), url('${escapeAttr(bg)}') center/cover no-repeat; color: #ffffff;">
        <div class="container">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 40px; align-items: center;">
            <div>
              <h1 style="font-size: clamp(2rem, 3.8vw, 3.1rem); font-weight: 800; line-height: 1.14; margin: 0 0 16px; color: #ffffff;">${escapeHtml(data.title || section.heading || '')}</h1>
              <p style="font-size: 1.06rem; line-height: 1.7; color: #e2e8f0; margin: 0 0 24px;">${escapeHtml(data.lead || section.subheading || '')}</p>
              <div style="display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 28px;">${primaryBtn}${secondaryBtn}</div>
              ${
                trustItems.length
                  ? `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 14px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.16);">${trustItems
                      .map(
                        (t: any) =>
                          `<div><div style="font-weight: 800; color: #34d399; font-size: 1.02rem;">${escapeHtml(t.value || '')}</div><div style="font-size: 0.78rem; color: #cbd5e1;">${escapeHtml(t.label || '')}</div></div>`
                      )
                      .join('')}</div>`
                  : ''
              }
            </div>
            <div style="position: relative; border-radius: 24px; overflow: hidden; border: 1px solid rgba(255,255,255,0.18); background: #0c2b4e; max-height: 520px;">
              <img src="${escapeAttr(portrait)}" alt="${escapeAttr(data.portraitAlt || '')}" style="width: 100%; height: 460px; object-fit: cover; object-position: ${escapeAttr(data.portraitObjectPosition || 'center 18%')}; display: block;">
              <div style="position: absolute; inset: auto 0 0 0; padding: 40px 22px 20px; background: linear-gradient(to top, rgba(7,21,38,0.95), transparent);">
                <div style="font-weight: 800; font-size: 1.08rem; color: #ffffff;">${escapeHtml(data.portraitName || '')}</div>
                <div style="font-size: 0.84rem; color: #e2e8f0; margin-top: 4px;">${escapeHtml(data.portraitRole || '')}</div>
              </div>
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'about_quick_facts': {
      const facts = Array.isArray(data.facts) ? data.facts : [];
      return `<section id="${secId}" class="section-padding" style="background: #ffffff; border-bottom: 1px solid #e2e8f0;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 32px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.leadParagraph ? `<p style="color: #475569; max-width: 820px; margin: 12px auto 0; font-size: 1.04rem; line-height: 1.8;">${escapeHtml(data.leadParagraph)}</p>` : ''}
            ${data.secondaryParagraph ? `<p style="color: #64748b; max-width: 820px; margin: 12px auto 0; font-size: 0.96rem; line-height: 1.8;">${escapeHtml(data.secondaryParagraph)}</p>` : ''}
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 18px; margin-bottom: 28px;">
            ${facts
              .map(
                (f: any) => `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 18px 20px;">
                  <div style="font-size: 0.74rem; font-weight: 700; color: #64748b; text-transform: uppercase;">${escapeHtml(f.label || '')}</div>
                  <div style="font-weight: 700; color: #0c2b4e; font-size: 0.96rem; margin: 4px 0 2px;">${escapeHtml(f.value || '')}</div>
                  <div style="font-size: 0.82rem; color: #64748b;">${escapeHtml(f.detail || '')}</div>
                </div>`
              )
              .join('')}
          </div>
          <div style="background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 16px; padding: 24px; text-align: center;">
            <div style="color: #1e293b; font-size: 1rem; margin-bottom: 14px;"><strong>${escapeHtml(data.ctaPromptStrong || '')}</strong> ${escapeHtml(data.ctaPromptBody || '')}</div>
            <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
              ${data.whatsappUrl ? `<a href="${escapeAttr(data.whatsappUrl)}" target="_blank" rel="noopener" class="btn btn-outline">${escapeHtml(data.whatsappLabel || 'Message on WhatsApp')}</a>` : ''}
              ${data.emailUrl ? `<a href="${escapeAttr(data.emailUrl)}" class="btn btn-primary">${escapeHtml(data.emailLabel || 'Send Us an Email')}</a>` : ''}
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'about_why_us':
    case 'about_responsible_travel': {
      const pillars = Array.isArray(data.pillars) ? data.pillars : [];
      return `<section id="${secId}" class="section-padding" style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 32px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p style="color: #64748b; max-width: 680px; margin: 8px auto 0;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 22px;">
            ${pillars
              .map((p: any) => {
                const t = toneOf(p.tone, 'emerald');
                return `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 26px;">
                  <div style="width: 44px; height: 44px; border-radius: 12px; background: ${t.bg}; color: ${t.color}; display: flex; align-items: center; justify-content: center; font-weight: 800; margin-bottom: 16px;">✦</div>
                  <h3 style="font-size: 1.12rem; color: #0c2b4e; margin: 0 0 10px; font-weight: 700;">${escapeHtml(p.title || '')}</h3>
                  <p style="color: #475569; font-size: 0.92rem; line-height: 1.7; margin: 0;">${escapeHtml(p.description || '')}</p>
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
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 40px; align-items: center;">
            <div>
              <h2 class="section-title" style="text-align: left; margin-bottom: 18px;">${escapeHtml(data.heading || section.heading || '')}</h2>
              ${paras.map((p: string) => `<p style="color: #475569; line-height: 1.8; margin-bottom: 14px;">${escapeHtml(p)}</p>`).join('')}
              ${data.missionQuote ? `<blockquote style="background: #f8fafc; border-left: 4px solid #10b981; padding: 14px 18px; border-radius: 0 12px 12px 0; font-style: italic; color: #1e293b; margin: 16px 0 0;">${escapeHtml(data.missionQuote)}</blockquote>` : ''}
            </div>
            ${photo ? `<div style="border-radius: 20px; overflow: hidden; border: 1px solid #e2e8f0;"><img src="${escapeAttr(photo)}" alt="${escapeAttr(data.photoAlt || '')}" style="width: 100%; height: auto; display: block;" loading="lazy"></div>` : ''}
          </div>
          ${
            milestones.length
              ? `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 20px; padding: 36px 28px; margin-top: 44px;">
                  <div class="text-center" style="margin-bottom: 28px;">
                    <h3 style="font-size: 1.45rem; color: #0c2b4e; margin: 0 0 8px;">${escapeHtml(data.timelineHeading || '')}</h3>
                    <p style="color: #64748b; max-width: 640px; margin: 0 auto;">${escapeHtml(data.timelineSubheading || '')}</p>
                  </div>
                  <div style="max-width: 800px; margin: 0 auto; display: flex; flex-direction: column; gap: 18px;">
                    ${milestones
                      .map(
                        (m: any) => `<div style="display: flex; gap: 18px; align-items: flex-start;">
                          <div style="width: 44px; height: 44px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.82rem; ${m.highlighted ? 'background: #059669; color: #ffffff;' : 'background: #ffffff; border: 2px solid #059669; color: #0c2b4e;'}">${escapeHtml(m.year || '')}</div>
                          <div>
                            <h4 style="margin: 0 0 4px; color: #0c2b4e; font-size: 1.02rem;">${escapeHtml(m.title || '')}</h4>
                            <p style="margin: 0; color: #64748b; font-size: 0.9rem; line-height: 1.6;">${escapeHtml(m.description || '')}</p>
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
      return `<section id="${secId}" class="section-padding" style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 32px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            <p style="color: #64748b; max-width: 720px; margin: 8px auto 0;">${escapeHtml(data.subheading || section.subheading || '')}</p>
          </div>
          ${
            f.name
              ? `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 32px; align-items: center; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 22px; padding: 28px; margin-bottom: 36px;">
                  ${fImg ? `<img src="${escapeAttr(fImg)}" alt="${escapeAttr(f.photoAlt || f.name)}" style="width: 100%; max-height: 440px; object-fit: cover; border-radius: 16px;">` : ''}
                  <div>
                    <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 8px;">
                      <strong style="font-size: 1.35rem; color: #0c2b4e;">${escapeHtml(f.name)}</strong>
                      <span style="background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; font-size: 0.76rem; font-weight: 700; padding: 4px 12px; border-radius: 9999px;">${escapeHtml(f.badge || '')}</span>
                    </div>
                    <h3 style="font-size: 1.45rem; color: #0c2b4e; margin: 6px 0 12px;">${escapeHtml(f.quoteHeading || '')}</h3>
                    <p style="color: #475569; line-height: 1.7;">${escapeHtml(f.bioParagraph1 || '')}</p>
                    <p style="color: #475569; line-height: 1.7;">${escapeHtml(f.bioParagraph2 || '')}</p>
                    ${f.profileUrl ? `<a href="${escapeAttr(f.profileUrl)}" class="btn btn-outline">${escapeHtml(f.profileLabel || 'View Full Profile')} →</a>` : ''}
                  </div>
                </div>`
              : ''
          }
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 20px;">
            ${members
              .map((m: any) => {
                const img = resolveAssetUrl(String(m.photoUrl || ''), rootPrefix, '');
                return `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 22px;">
                  <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 12px;">
                    ${img ? `<img src="${escapeAttr(img)}" alt="${escapeAttr(m.name || '')}" style="width: 64px; height: 64px; border-radius: 50%; object-fit: cover; border: 2px solid #10b981;">` : ''}
                    <div>
                      <h3 style="margin: 0; font-size: 1.05rem; color: #0c2b4e;">${escapeHtml(m.name || '')}</h3>
                      <div style="font-size: 0.76rem; font-weight: 700; color: #059669; text-transform: uppercase;">${escapeHtml(m.role || '')}</div>
                      <div style="font-size: 0.78rem; color: #64748b;">${escapeHtml(m.experience || '')}</div>
                    </div>
                  </div>
                  ${m.specialty ? `<div style="font-size: 0.82rem; font-weight: 600; color: #0c2b4e; margin-bottom: 8px;">${escapeHtml(m.specialty)}</div>` : ''}
                  <p style="font-size: 0.86rem; color: #475569; line-height: 1.6; margin: 0 0 12px;">${escapeHtml(m.bio || '')}</p>
                  <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.78rem; color: #64748b; border-top: 1px solid #f1f5f9; padding-top: 10px;">
                    <span>${escapeHtml(m.languages || '')}</span>
                    ${m.profileUrl ? `<a href="${escapeAttr(m.profileUrl)}" style="color: #059669; font-weight: 700; text-decoration: none;">View Profile →</a>` : ''}
                  </div>
                </div>`;
              })
              .join('')}
          </div>
          ${
            data.trainingTitle
              ? `<div style="margin-top: 32px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 24px 28px;">
                  <h3 style="margin: 0 0 8px; color: #0c2b4e;">${escapeHtml(data.trainingTitle)}</h3>
                  <p style="margin: 0 0 8px; color: #475569; line-height: 1.7;">${escapeHtml(data.trainingBody || '')}</p>
                  <div style="font-size: 0.86rem; color: #64748b;">${escapeHtml(data.trainingNote || '')}</div>
                </div>`
              : ''
          }
        </div>
      </section>`;
    }

    case 'about_routes_explorer': {
      const tiers = Array.isArray(data.tiers) ? data.tiers : [];
      const regions = Array.isArray(data.regions) ? data.regions : [];
      return `<section id="${secId}" class="section-padding" style="background: #ffffff; border-bottom: 1px solid #e2e8f0;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 32px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            <p style="color: #475569; max-width: 760px; margin: 10px auto 0; line-height: 1.8;">${escapeHtml(data.subheading || section.subheading || '')}</p>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; margin-bottom: 36px;">
            ${tiers
              .map((t: any) => {
                const tone = toneOf(t.tone, 'emerald');
                const bullets = Array.isArray(t.bullets) ? t.bullets : [];
                return `<div style="background: #ffffff; border: ${t.featured ? '2px solid #10b981' : '1px solid #e2e8f0'}; border-radius: 20px; padding: 28px 24px; display: flex; flex-direction: column; justify-content: space-between;">
                  <div>
                    <div style="font-size: 0.76rem; font-weight: 700; color: ${tone.color}; text-transform: uppercase; margin-bottom: 6px;">${escapeHtml(t.tierBadge || '')}</div>
                    <h3 style="margin: 0 0 6px; color: #0c2b4e;">${escapeHtml(t.title || '')}</h3>
                    <div style="font-size: 0.84rem; font-weight: 600; color: #334155; margin-bottom: 10px;">${escapeHtml(t.elevation || '')}</div>
                    <p style="color: #475569; font-size: 0.9rem; line-height: 1.6;">${escapeHtml(t.description || '')}</p>
                    <ul style="padding-left: 18px; color: #475569; font-size: 0.88rem; line-height: 1.7;">${bullets.map((b: string) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
                  </div>
                  ${t.ctaLabel ? `<a href="${escapeAttr(t.ctaUrl || 'nepal-trekking-packages')}" class="btn btn-primary" style="margin-top: 14px; text-align: center;">${escapeHtml(t.ctaLabel)} →</a>` : ''}
                </div>`;
              })
              .join('')}
          </div>
          <div style="background: #f1f5f9; border-radius: 20px; padding: 28px;">
            <h3 style="text-align: center; color: #0c2b4e; margin: 0 0 18px;">${escapeHtml(data.regionsHeading || 'The Regions We Explore')}</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px;">
              ${regions
                .map(
                  (r: any) => `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 16px;">
                    <strong style="color: #0c2b4e;">${escapeHtml(r.name || '')}:</strong>
                    <div style="color: #64748b; font-size: 0.88rem; margin-top: 4px;">${escapeHtml(r.summary || '')}</div>
                  </div>`
                )
                .join('')}
            </div>
            ${data.groupNote ? `<p style="text-align: center; font-style: italic; color: #475569; margin: 18px 0 0; font-size: 0.92rem;">${escapeHtml(data.groupNote)}</p>` : ''}
          </div>
        </div>
      </section>`;
    }

    case 'about_how_we_work': {
      const steps = Array.isArray(data.steps) ? data.steps : [];
      return `<section id="${secId}" class="section-padding" style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 32px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            <p style="color: #64748b; max-width: 680px; margin: 8px auto 0;">${escapeHtml(data.subheading || section.subheading || '')}</p>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(195px, 1fr)); gap: 16px;">
            ${steps
              .map(
                (s: any, idx: number) => `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 22px 18px; text-align: center;">
                  <div style="width: 40px; height: 40px; border-radius: 50%; background: ${s.highlighted ? '#059669' : '#0c2b4e'}; color: #ffffff; font-weight: 800; display: flex; align-items: center; justify-content: center; margin: 0 auto 14px;">${escapeHtml(s.marker || String(idx + 1))}</div>
                  <h3 style="font-size: 1rem; color: #0c2b4e; margin: 0 0 8px;">${escapeHtml(s.title || '')}</h3>
                  <p style="font-size: 0.86rem; color: #64748b; line-height: 1.6; margin: 0;">${escapeHtml(s.description || '')}</p>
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
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 40px; align-items: start;">
            <div>
              <h2 class="section-title" style="text-align: left; margin-bottom: 18px;">${escapeHtml(data.heading || section.heading || '')}</h2>
              ${paras.map((p: string) => `<p style="color: #475569; line-height: 1.8; margin-bottom: 14px;">${escapeHtml(p)}</p>`).join('')}
              <div style="background: #ecfdf5; border-left: 4px solid #10b981; padding: 14px 18px; border-radius: 0 10px 10px 0; color: #065f46; font-size: 0.92rem; line-height: 1.6;">
                <strong>${escapeHtml(data.insuranceTitle || '')}</strong> ${escapeHtml(data.insuranceText || '')}
              </div>
            </div>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 20px; padding: 28px;">
              <h3 style="color: #0c2b4e; margin: 0 0 12px;">${escapeHtml(data.crewHeading || '')}</h3>
              <p style="color: #475569; line-height: 1.7; margin-bottom: 12px;">${escapeHtml(data.crewIntro || '')}</p>
              <ul style="color: #475569; line-height: 1.8; padding-left: 20px; margin: 0 0 14px;">
                ${standards.map((s: any) => `<li><strong>${escapeHtml(s.label || '')}:</strong> ${escapeHtml(s.detail || '')}</li>`).join('')}
              </ul>
              <p style="color: #64748b; font-size: 0.88rem; margin: 0;">${escapeHtml(data.crewClosingNote || '')}</p>
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'about_pricing_breakdown': {
      const inclusions = Array.isArray(data.inclusions) ? data.inclusions : [];
      return `<section id="${secId}" class="section-padding" style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
        <div class="container" style="max-width: 900px; text-align: center;">
          <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
          <p style="color: #475569; line-height: 1.8; margin: 12px 0 16px;">${escapeHtml(data.introParagraph1 || '')}</p>
          <p style="color: #475569; line-height: 1.8; margin-bottom: 24px;">${escapeHtml(data.introParagraph2 || '')}</p>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; margin-bottom: 24px;">
            ${inclusions
              .map(
                (i: any) => `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 16px; font-weight: 700; color: #0c2b4e;">${escapeHtml(i.label || '')}</div>`
              )
              .join('')}
          </div>
          <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 20px; color: #334155;">
            <strong>${escapeHtml(data.noteStrong || '')}</strong> ${escapeHtml(data.noteBody || '')}
          </div>
        </div>
      </section>`;
    }

    case 'about_reviews_showcase': {
      const reviews = Array.isArray(data.reviews) ? data.reviews : [];
      return `<section id="${secId}" class="section-padding" style="background: #ffffff; border-bottom: 1px solid #e2e8f0;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 28px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            <p style="color: #64748b; max-width: 680px; margin: 8px auto 0;">${escapeHtml(data.subheading || section.subheading || '')}</p>
            <div style="display: flex; justify-content: center; gap: 28px; margin-top: 18px; flex-wrap: wrap;">
              <div><strong>Google ${escapeHtml(data.googleScore || '4.9')} ★</strong> · ${escapeHtml(data.googleReviewCount || '')}</div>
              <div><strong>TripAdvisor ${escapeHtml(data.tripadvisorScore || '5.0')} ★</strong> · ${escapeHtml(data.tripadvisorReviewCount || '')}</div>
            </div>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px;">
            ${reviews
              .map(
                (r: any) => `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 22px;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <div><strong style="color: #0c2b4e;">${escapeHtml(r.author || '')}</strong> <span style="font-size: 0.82rem; color: #64748b;">· ${escapeHtml(r.country || '')}</span></div>
                    <span style="font-size: 0.8rem; color: #64748b;">${escapeHtml(r.date || '')}</span>
                  </div>
                  <div style="color: #f59e0b; margin-bottom: 8px;">${'★'.repeat(Math.min(5, Math.max(1, Number(r.rating) || 5)))}</div>
                  <p style="color: #475569; font-size: 0.92rem; line-height: 1.65;">&ldquo;${escapeHtml(r.quote || '')}&rdquo;</p>
                  ${r.trekTag ? `<span style="display: inline-block; font-size: 0.78rem; font-weight: 700; color: #047857; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 3px 10px; border-radius: 9999px;">${escapeHtml(r.trekTag)}</span>` : ''}
                </div>`
              )
              .join('')}
          </div>
          ${
            data.protocolTitle
              ? `<div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 18px; padding: 26px 28px; margin-top: 32px;">
                  <h3 style="color: #0c2b4e; margin: 0 0 10px;">${escapeHtml(data.protocolTitle)}</h3>
                  <p style="color: #475569; line-height: 1.7; margin-bottom: 10px;">${escapeHtml(data.protocolParagraph1 || '')}</p>
                  <p style="color: #475569; line-height: 1.7; margin: 0;">${escapeHtml(data.protocolParagraph2 || '')}</p>
                </div>`
              : ''
          }
          ${data.ctaLabel ? `<div style="text-align: center; margin-top: 28px;"><a href="${escapeAttr(data.ctaUrl || 'reviews')}" class="btn btn-outline">${escapeHtml(data.ctaLabel)}</a></div>` : ''}
        </div>
      </section>`;
    }

    case 'about_official_registrations': {
      const regs = Array.isArray(data.registrations) ? data.registrations : [];
      const checks = Array.isArray(data.guaranteeItems) ? data.guaranteeItems : [];
      return `<section id="${secId}" class="section-padding" style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 36px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            <p style="color: #475569; max-width: 820px; margin: 12px auto 0; line-height: 1.8;">${escapeHtml(data.subheading || section.subheading || '')}</p>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px;">
            ${regs
              .map((r: any) => {
                const t = toneOf(r.statusTone, 'emerald');
                const img = r.emblemImageUrl ? resolveAssetUrl(String(r.emblemImageUrl), rootPrefix, '') : '';
                const pts = Array.isArray(r.points) ? r.points : [];
                return `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 22px; display: flex; flex-direction: column;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                    ${img ? `<img src="${escapeAttr(img)}" alt="${escapeAttr(r.title || '')}" style="height: 36px; object-fit: contain;">` : `<span style="font-weight: 800; color: #0c2b4e;">🏛</span>`}
                    <span style="font-size: 0.74rem; font-weight: 700; padding: 3px 10px; border-radius: 9999px; background: ${t.bg}; color: ${t.color}; border: 1px solid ${t.border};">${escapeHtml(r.statusBadge || 'Verified')}</span>
                  </div>
                  <div style="font-size: 0.76rem; color: #64748b; font-weight: 700; text-transform: uppercase;">${escapeHtml(r.authority || '')}</div>
                  <h3 style="margin: 4px 0; font-size: 1.06rem; color: #0c2b4e;">${escapeHtml(r.title || '')}</h3>
                  <div style="font-size: 0.82rem; color: #059669; font-weight: 600; margin-bottom: 10px;">${escapeHtml(r.docType || '')}</div>
                  <ul style="padding-left: 18px; color: #475569; font-size: 0.85rem; line-height: 1.6; margin: 0 0 12px;">${pts.map((pt: string) => `<li>${escapeHtml(pt)}</li>`).join('')}</ul>
                  <div style="margin-top: auto; padding-top: 10px; border-top: 1px solid #f1f5f9; font-size: 0.8rem;">
                    <div style="color: #64748b;">${escapeHtml(r.metaLabel || '')}</div>
                    <strong style="color: #0c2b4e;">${escapeHtml(r.metaValue || '')}</strong>
                  </div>
                </div>`;
              })
              .join('')}
          </div>
          <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 18px; padding: 28px; margin-top: 32px;">
            <h3 style="color: #0c2b4e; margin: 0 0 8px;">${escapeHtml(data.guaranteeTitle || '')}</h3>
            <p style="color: #475569; line-height: 1.7;">${escapeHtml(data.guaranteeBody || '')}</p>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px; margin: 14px 0 18px;">
              ${checks.map((c: any) => `<div style="font-size: 0.88rem; color: #334155;">✓ <strong>${escapeHtml(c.label || '')}:</strong> ${escapeHtml(c.detail || '')}</div>`).join('')}
            </div>
            <div style="display: flex; gap: 10px; flex-wrap: wrap;">
              ${data.primaryCtaUrl ? `<a href="${escapeAttr(data.primaryCtaUrl)}" class="btn btn-primary">${escapeHtml(data.primaryCtaLabel || 'Legal Documents')}</a>` : ''}
              ${data.whatsappUrl ? `<a href="${escapeAttr(data.whatsappUrl)}" target="_blank" rel="noopener" class="btn btn-outline">${escapeHtml(data.whatsappLabel || 'Verify via WhatsApp')}</a>` : ''}
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'about_booking_confidence': {
      const essentials = Array.isArray(data.essentials) ? data.essentials : [];
      return `<section id="${secId}" class="section-padding" style="background: #ffffff; border-bottom: 1px solid #e2e8f0;">
        <div class="container" style="max-width: 860px;">
          <h2 class="section-title" style="text-align: center; margin-bottom: 24px;">${escapeHtml(data.heading || section.heading || '')}</h2>
          <div style="display: flex; flex-direction: column; gap: 14px;">
            ${essentials
              .map(
                (e: any) => `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 18px 20px; color: #475569; line-height: 1.7;">${escapeHtml(e.text || '')}</div>`
              )
              .join('')}
            <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 14px; padding: 18px 20px; color: #78350f; line-height: 1.7;">
              <strong>${escapeHtml(data.weatherTitle || '')}</strong> ${escapeHtml(data.weatherText || '')}
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'about_faq_showcase': {
      const items = Array.isArray(data.items) ? data.items : [];
      return `<section id="${secId}" class="section-padding" style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
        <div class="container" style="max-width: 860px;">
          <div class="text-center" style="margin-bottom: 32px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            <p style="color: #64748b; margin-top: 8px;">${escapeHtml(data.subheading || section.subheading || '')}</p>
          </div>
          <div class="faq-frame-container">
            ${items
              .map(
                (it: any, idx: number) => `<div class="faq-accordion-item${idx === 0 ? ' active' : ''}">
                  <button type="button" class="faq-accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
                    <span class="faq-header-left"><span class="faq-question-title">${escapeHtml(it.question || '')}</span></span>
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
      return `<section id="${secId}" class="section-padding" style="background: #ffffff; border-bottom: 1px solid #e2e8f0;">
        <div class="container">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 36px; align-items: start;">
            <div>
              <h2 class="section-title" style="text-align: left; margin-bottom: 14px;">${escapeHtml(data.heading || section.heading || '')}</h2>
              <p style="color: #475569; line-height: 1.8; margin-bottom: 20px;">${escapeHtml(data.introParagraph || '')}</p>
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 16px; padding: 22px; margin-bottom: 20px;">
                <strong style="color: #0c2b4e; display: block; margin-bottom: 12px;">${escapeHtml(data.companyName || 'Namaste Hiking Trek')}</strong>
                <div style="margin-bottom: 10px;"><strong>${escapeHtml(data.officeLabel || 'Kathmandu Office')}:</strong> ${escapeHtml(data.officeAddress || '')}</div>
                <div style="margin-bottom: 10px;"><strong>${escapeHtml(data.phoneLabel || 'Phone & WhatsApp')}:</strong> <a href="${escapeAttr(data.phoneHref || '')}" style="color: #059669; font-weight: 600;">${escapeHtml(data.phoneDisplay || '')}</a></div>
                <div><strong>${escapeHtml(data.emailLabel || 'Email')}:</strong> <a href="mailto:${escapeAttr(data.emailAddress || '')}" style="color: #059669; font-weight: 600;">${escapeHtml(data.emailAddress || '')}</a></div>
              </div>
              ${data.mapEmbedUrl ? `<div style="border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; height: 240px;"><iframe title="${escapeAttr(data.mapTitle || 'Kathmandu Office')}" src="${escapeAttr(data.mapEmbedUrl)}" width="100%" height="100%" style="border:0;" loading="lazy"></iframe></div>` : ''}
            </div>
            <div style="background: #f8fafc; border: 1px solid #dbeafe; border-radius: 20px; padding: 28px;">
              <h3 style="color: #0c2b4e; margin: 0 0 8px;"><span style="color: #059669;">${escapeHtml(data.formHeadingAccent || 'Tell')}</span> ${escapeHtml(data.formHeadingRest || '')}</h3>
              <p style="color: #64748b; margin: 0 0 18px;">${escapeHtml(data.formSubheading || '')}</p>
              <p style="font-size: 0.9rem; color: #475569;">Interactive inquiry form active on live site · Submit CTA: <strong>${escapeHtml(data.submitLabel || 'Get in Touch')}</strong></p>
              <p style="font-size: 0.82rem; color: #64748b; margin: 0;">🔒 ${escapeHtml(data.privacyNote || 'Your information is safe with us.')}</p>
            </div>
          </div>
        </div>
      </section>`;
    }

    default:
      return null;
  }
}
