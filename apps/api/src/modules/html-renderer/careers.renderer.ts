/**
 * Dedicated HTML renderer for the 7 structured Careers page sections
 * (`layoutStyle: 'careers_*'`) used when previewing/rendering `careers` from CMS.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

function getCareersIconSvg(iconKey: unknown, size = 24): string {
  const s = String(iconKey || '').trim().toLowerCase();
  const head = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">`;
  switch (s) {
    case 'scale':
      return `${head}<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h18"/></svg>`;
    case 'shield_plus':
      return `${head}<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>`;
    case 'graduation_cap':
      return `${head}<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`;
    case 'leaf':
      return `${head}<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.4 19 2c1 2 2 4.1 2 7 0 6-4.5 9-10 11z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
    case 'credit_card':
      return `${head}<rect x="2" y="4" width="20" height="16" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`;
    case 'activity':
      return `${head}<path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`;
    case 'package':
      return `${head}<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`;
    case 'mountain':
      return `${head}<path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>`;
    case 'calendar':
      return `${head}<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`;
    case 'check_circle':
      return `${head}<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
    case 'heart':
      return `${head}<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`;
    case 'users':
      return `${head}<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
    case 'award':
      return `${head}<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>`;
    case 'briefcase':
      return `${head}<rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`;
    case 'compass':
      return `${head}<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`;
    default:
      return `${head}<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
  }
}

export function renderCareersStructuredSection(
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
  if (!style.startsWith('careers_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const secId = escapeAttr(section.sectionKey || style);

  switch (style) {
    case 'careers_hero_showcase': {
      const bgRaw = String(data.backgroundImageUrl || data.imageUrl || '').trim();
      const bg = bgRaw
        ? resolveAssetUrl(bgRaw, rootPrefix, '')
        : 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1920&q=80';
      const primaryLabel = String(data.primaryCtaLabel || data.ctaLabel || 'View Open Positions ↓');
      const primaryUrl = String(data.primaryCtaUrl || data.ctaUrl || '#open-positions');
      const secondaryLabel = String(data.secondaryCtaLabel || '');
      const secondaryJobTitle = String(data.secondaryCtaJobTitle || 'General Application');
      const secondaryOpensModal = data.secondaryCtaOpensModal !== false;
      const secondaryUrl = String(data.secondaryCtaUrl || '#career-application-modal');

      const secondaryBtn = secondaryLabel
        ? secondaryOpensModal
          ? `<button type="button" class="btn apply-job-btn" data-job-title="${escapeAttr(secondaryJobTitle)}" style="background: rgba(255,255,255,0.15); color: white; border: 1px solid rgba(255,255,255,0.3); padding: 14px 28px; font-size: 1.05rem;">${escapeHtml(secondaryLabel)}</button>`
          : `<a href="${escapeAttr(secondaryUrl)}" class="btn" style="background: rgba(255,255,255,0.15); color: white; border: 1px solid rgba(255,255,255,0.3); padding: 14px 28px; font-size: 1.05rem;">${escapeHtml(secondaryLabel)}</a>`
        : '';

      return `<section id="${secId}" class="careers-hero-section" style="background-image: linear-gradient(135deg, rgba(7, 29, 54, 0.92) 0%, rgba(15, 23, 42, 0.96) 100%), url('${escapeAttr(bg)}');">
        <div class="container">
          <h1 class="careers-hero-title">${escapeHtml(data.title || section.heading || '')}</h1>
          <p class="careers-hero-desc">${escapeHtml(data.description || section.subheading || '')}</p>
          <div style="display: flex; gap: 16px; justify-content: center; flex-wrap: wrap;">
            <a href="${escapeAttr(primaryUrl)}" class="btn btn-primary" style="padding: 14px 28px; font-size: 1.05rem;">${escapeHtml(primaryLabel)}</a>
            ${secondaryBtn}
          </div>
        </div>
      </section>`;
    }

    case 'careers_values_grid': {
      const values = Array.isArray(data.values)
        ? data.values
        : Array.isArray(data.items)
          ? data.items
          : [];
      const sub = String(data.subheading || section.subheading || '').trim();
      return `<section id="${secId}" class="section-padding" style="background: #FFFFFF;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 40px;">
            <h2 style="font-size: 2.2rem; color: #0F172A;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${sub ? `<p style="color: #64748B; max-width: 720px; margin: 8px auto 0 auto; font-size: 0.98rem;">${escapeHtml(sub)}</p>` : ''}
          </div>
          <div class="careers-values-grid">
            ${values
              .map(
                (v: any) => `<div class="careers-value-card">
                  <div class="careers-value-icon">${getCareersIconSvg(v.icon || v.badge, 26)}</div>
                  <h3 style="font-size: 1.25rem; color: #0F172A; margin-bottom: 8px;">${escapeHtml(v.title || '')}</h3>
                  <p style="color: #64748B; font-size: 0.94rem; line-height: 1.6;">${escapeHtml(v.description || '')}</p>
                </div>`
              )
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'careers_open_positions': {
      const positions = (Array.isArray(data.positions) ? data.positions : []).filter(
        (p: any) => p && p.isActive !== false
      );
      const sub = String(data.subheading || section.subheading || '').trim();
      const mapPinSvg =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle; margin-right:4px;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';
      const awardSvg =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle; margin-right:4px;"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>';
      const paySvg =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle; margin-right:4px;"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><line x1="6" y1="12" x2="6.01" y2="12"/><line x1="18" y1="12" x2="18.01" y2="12"/></svg>';

      return `<section id="open-positions" class="section-padding" style="background: #F8FAFC; border-top: 1px solid #E2E8F0; border-bottom: 1px solid #E2E8F0;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 40px;">
            <h2 style="font-size: 2.2rem; color: #0F172A; margin-top: 8px;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${sub ? `<p style="color: #64748B; max-width: 680px; margin: 8px auto 0 auto; font-size: 0.98rem;">${escapeHtml(sub)}</p>` : ''}
          </div>
          <div class="job-listings-list" style="max-width: 1000px; margin: 0 auto;">
            ${positions
              .map(
                (job: any) => `<div class="job-card">
                  <div class="job-info-main">
                    <div class="job-tags-row">
                      <span class="job-dept-badge">${escapeHtml(job.department || 'Field Guiding')}</span>
                      <span class="job-type-badge">${escapeHtml(job.type || 'Full-Time')}</span>
                    </div>
                    <h3 class="job-title">${escapeHtml(job.title || '')}</h3>
                    <div class="job-meta-row">
                      ${job.location ? `<span>${mapPinSvg} ${escapeHtml(job.location)}</span>` : ''}
                      ${job.qualification ? `<span>${awardSvg} ${escapeHtml(job.qualification)}</span>` : ''}
                      ${job.compensation ? `<span>${paySvg} ${escapeHtml(job.compensation)}</span>` : ''}
                    </div>
                  </div>
                  <div class="job-actions">
                    <button type="button" class="btn btn-primary apply-job-btn" data-job-title="${escapeAttr(job.title || '')}" style="padding: 12px 24px; font-size: 0.94rem;">${escapeHtml(job.applyButtonLabel || 'Apply Now →')}</button>
                  </div>
                </div>`
              )
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'careers_perks_benefits': {
      const benefits = Array.isArray(data.benefits)
        ? data.benefits
        : Array.isArray(data.items)
          ? data.items
          : [];
      const sub = String(data.subheading || section.subheading || '').trim();
      return `<section id="${secId}" class="section-padding" style="background: #FFFFFF;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 40px;">
            <h2 style="font-size: 2.2rem; color: #0F172A;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${sub ? `<p style="color: #64748B; max-width: 680px; margin: 8px auto 0 auto; font-size: 0.98rem;">${escapeHtml(sub)}</p>` : ''}
          </div>
          <div class="benefits-grid">
            ${benefits
              .map(
                (b: any) => `<div class="benefit-card">
                  <div class="benefit-icon-circle">${getCareersIconSvg(b.icon || b.badge, 22)}</div>
                  <div>
                    <strong style="color: #0F172A; display: block; font-size: 1.05rem; margin-bottom: 4px;">${escapeHtml(b.title || '')}</strong>
                    <p style="color: #64748B; font-size: 0.9rem; line-height: 1.5; margin: 0;">${escapeHtml(b.description || '')}</p>
                  </div>
                </div>`
              )
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'careers_team_testimonials': {
      const testimonials = Array.isArray(data.testimonials)
        ? data.testimonials
        : Array.isArray(data.items)
          ? data.items
          : [];
      const sub = String(data.subheading || section.subheading || '').trim();
      return `<section id="${secId}" class="section-padding" style="background: #F8FAFC; border-top: 1px solid #E2E8F0;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 40px;">
            <h2 style="font-size: 2.2rem; color: #0F172A; margin-top: 8px;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${sub ? `<p style="color: #64748B; max-width: 680px; margin: 8px auto 0 auto; font-size: 0.98rem;">${escapeHtml(sub)}</p>` : ''}
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 24px; max-width: 960px; margin: 0 auto;">
            ${testimonials
              .map((t: any) => {
                const name = String(t.name || t.author || '');
                const initials =
                  String(t.initials || '').trim() ||
                  name
                    .split(/\s+/)
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join('')
                    .toUpperCase() ||
                  'NH';
                const roleTenure = String(t.roleTenure || t.country || '');
                return `<div style="background: white; padding: 28px; border-radius: 20px; border: 1px solid #E2E8F0;">
                  <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 16px;">
                    <div style="width: 50px; height: 50px; background: #10B981; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; font-weight: 800;">${escapeHtml(initials)}</div>
                    <div>
                      <strong style="color: #0F172A; font-size: 1.05rem; display: block;">${escapeHtml(name)}</strong>
                      <span style="font-size: 0.85rem; color: #64748B;">${escapeHtml(roleTenure)}</span>
                    </div>
                  </div>
                  <p style="color: #475569; font-size: 0.95rem; font-style: italic; line-height: 1.65; margin: 0;">&ldquo;${escapeHtml(t.quote || '')}&rdquo;</p>
                </div>`;
              })
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'careers_hiring_faq': {
      const items = Array.isArray(data.items) ? data.items : [];
      const sub = String(data.subheading || section.subheading || '').trim();
      const chatSvg =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
      return `<section id="${secId}" class="section-padding" style="background: #FFFFFF;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 36px;">
            <h2 style="font-size: 2.2rem; color: #0F172A;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${sub ? `<p style="color: #64748B; max-width: 680px; margin: 8px auto 0 auto; font-size: 0.98rem;">${escapeHtml(sub)}</p>` : ''}
          </div>
          <div class="faq-frame-container">
            ${items
              .map(
                (it: any, idx: number) => `<div class="faq-accordion-item${idx === 0 ? ' active' : ''}">
                  <button type="button" class="faq-accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
                    <span class="faq-header-left">
                      <span class="faq-icon-bubble" aria-hidden="true">${chatSvg}</span>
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

    case 'careers_application_modal': {
      const targetEmail = String(data.targetEmail || data.email || 'info@namastehikingtrek.com');
      const options = Array.isArray(data.positionOptions) ? data.positionOptions : [];
      const generalOptionLabel = String(
        data.generalOptionLabel || 'General Application (Unlisted Role)'
      );
      return `<div id="career-application-modal" class="modal-overlay">
        <div class="careers-modal-card">
          <button type="button" class="modal-close" id="career-modal-close-btn">&times;</button>
          <div style="margin-bottom: 20px;">
            <span class="badge badge-alpine" style="margin-bottom: 6px; display: inline-block;">${escapeHtml(data.badge || 'Join Our Expedition Team')}</span>
            <h3 style="font-size: 1.6rem; color: #0F172A; margin: 0;">${escapeHtml(data.heading || 'Job Application Form')}</h3>
            <p style="font-size: 0.9rem; color: #64748B; margin-top: 4px;">${escapeHtml(data.introPrefix || 'Fill out your details below (routed directly to')} <a href="mailto:${escapeAttr(targetEmail)}" style="color: #059669; font-weight: 600;">${escapeHtml(targetEmail)}</a>${escapeHtml(data.introSuffix || ') and our team will get in touch with you.')}</p>
          </div>
          <form id="career-application-form">
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; margin-bottom: 14px;">
              <div class="form-group">
                <label class="form-label" for="app-name">${escapeHtml(data.nameLabel || 'Full Name *')}</label>
                <input type="text" id="app-name" class="form-input" required placeholder="${escapeAttr(data.namePlaceholder || '')}">
              </div>
              <div class="form-group">
                <label class="form-label" for="app-email">${escapeHtml(data.emailLabel || 'Email Address *')}</label>
                <input type="email" id="app-email" class="form-input" required placeholder="${escapeAttr(data.emailPlaceholder || '')}">
              </div>
            </div>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; margin-bottom: 14px;">
              <div class="form-group">
                <label class="form-label" for="app-phone">${escapeHtml(data.phoneLabel || 'Phone / WhatsApp *')}</label>
                <input type="tel" id="app-phone" class="form-input" required placeholder="${escapeAttr(data.phonePlaceholder || '')}">
              </div>
              <div class="form-group">
                <label class="form-label" for="app-position">${escapeHtml(data.positionLabel || 'Position Applied For *')}</label>
                <select id="app-position" class="form-input" style="height: 46px;" required>
                  ${options
                    .map(
                      (opt: string) =>
                        `<option value="${escapeAttr(opt)}">${escapeHtml(opt)}</option>`
                    )
                    .join('')}
                  <option value="General Application">${escapeHtml(generalOptionLabel)}</option>
                </select>
              </div>
            </div>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; margin-bottom: 14px;">
              <div class="form-group">
                <label class="form-label" for="app-exp">${escapeHtml(data.experienceLabel || 'Years of Experience')}</label>
                <input type="text" id="app-exp" class="form-input" placeholder="${escapeAttr(data.experiencePlaceholder || '')}">
              </div>
              <div class="form-group">
                <label class="form-label" for="app-cv">${escapeHtml(data.cvLabel || 'CV / Portfolio Link')}</label>
                <input type="url" id="app-cv" class="form-input" placeholder="${escapeAttr(data.cvPlaceholder || '')}">
              </div>
            </div>
            <div class="form-group" style="margin-bottom: 20px;">
              <label class="form-label" for="app-notes">${escapeHtml(data.notesLabel || 'Short Introduction / Experience Overview')}</label>
              <textarea id="app-notes" class="form-textarea" rows="3" placeholder="${escapeAttr(data.notesPlaceholder || '')}"></textarea>
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%; padding: 14px; font-size: 1rem;">${escapeHtml(data.submitLabel || 'Submit Application')}</button>
          </form>
        </div>
      </div>`;
    }

    default:
      return null;
  }
}
