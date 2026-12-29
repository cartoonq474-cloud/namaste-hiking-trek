/**
 * Dedicated HTML renderer for the 5 structured Contact page sections
 * (`layoutStyle: 'contact_*'`) used when previewing/rendering `contact` from CMS.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

export function renderContactStructuredSection(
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
  if (!style.startsWith('contact_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const secId = escapeAttr(section.sectionKey || style);

  switch (style) {
    case 'contact_hero_showcase': {
      const bg = resolveAssetUrl(
        String(data.backgroundImageUrl || data.imageUrl || 'images/himalayan-bg.jpg'),
        rootPrefix,
        'images/himalayan-bg.jpg'
      );
      const titleLead = String(data.titleLead || '').trim();
      const titleHighlight = String(data.titleHighlight || '').trim();
      const h1Html =
        titleLead || titleHighlight
          ? `${escapeHtml(titleLead)}${titleHighlight ? ` <span style="color: #6EE7B7; white-space: nowrap;">${escapeHtml(titleHighlight)}</span>` : ''}`
          : escapeHtml(section.heading || 'Contact Us');
      const subtitle = String(data.subtitle || section.subheading || '').trim();
      const primaryLabel = String(data.primaryCtaLabel || data.ctaLabel || 'Send a Direct Message').trim();
      const primaryUrl = String(data.primaryCtaUrl || data.ctaUrl || '#contact-form-section').trim();
      const secondaryLabel = String(data.secondaryCtaLabel || '').trim();
      const secondaryUrl = String(data.secondaryCtaUrl || '').trim();
      const secAttrs = data.secondaryCtaExternal !== false ? ' target="_blank" rel="noopener noreferrer"' : '';

      return `<section id="${secId}" class="contact-hero" style="padding: 64px 0 98px 0; background: linear-gradient(115deg, rgba(7,29,54,0.90) 0%, rgba(12,43,78,0.78) 55%, rgba(7,29,54,0.88) 100%), url('${escapeAttr(bg)}') center/cover no-repeat; color: #ffffff; text-align: center;">
        <div class="container">
          <div class="contact-hero-inner" style="max-width: 960px; margin: 0 auto;">
            <h1 class="contact-hero-title" style="font-size: clamp(2.15rem, 4.4vw, 3.25rem); font-weight: 800; line-height: 1.12; color: #ffffff; margin: 0 0 16px;">${h1Html}</h1>
            ${subtitle ? `<p class="contact-hero-sub" style="font-size: 1.08rem; line-height: 1.65; color: #E2E8F0; max-width: 650px; margin: 0 auto 28px;">${escapeHtml(subtitle)}</p>` : ''}
            <div class="contact-hero-actions" style="display: flex; flex-wrap: wrap; justify-content: center; gap: 12px;">
              ${primaryLabel ? `<a href="${escapeAttr(primaryUrl)}" class="contact-btn-primary" style="display: inline-flex; align-items: center; gap: 8px; padding: 13px 26px; border-radius: 9999px; background: linear-gradient(135deg, #059669, #047857); color: #ffffff; font-weight: 700; text-decoration: none;">${escapeHtml(primaryLabel)}</a>` : ''}
              ${secondaryLabel && secondaryUrl ? `<a href="${escapeAttr(secondaryUrl)}"${secAttrs} class="contact-btn-glass" style="display: inline-flex; align-items: center; gap: 8px; padding: 13px 24px; border-radius: 9999px; background: rgba(255,255,255,0.12); color: #ffffff; font-weight: 600; border: 1px solid rgba(255,255,255,0.3); text-decoration: none;">${escapeHtml(secondaryLabel)}</a>` : ''}
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'contact_channels_strip': {
      const channels = Array.isArray(data.channels) ? data.channels : [];
      const mobileActions =
        data.mobileBarEnabled !== false && Array.isArray(data.mobileBarActions)
          ? data.mobileBarActions
          : [];
      const cardsHtml = channels
        .map((c: any) => {
          const isFeatured = Boolean(c.featured);
          const isNavy = c.iconTone === 'navy';
          const extAttrs = c.external ? ' target="_blank" rel="noopener noreferrer"' : '';
          return `<div class="contact-channel-card${isFeatured ? ' is-featured' : ''}" style="background: ${isFeatured ? 'linear-gradient(180deg, #F0FDF8 0%, #FFFFFF 60%)' : '#FFFFFF'}; border: 1px solid ${isFeatured ? 'rgba(16,185,129,0.45)' : '#E2E8F0'}; border-radius: 16px; padding: 20px; display: flex; flex-direction: column; justify-content: space-between; gap: 12px;">
            <div>
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px;">
                <div style="width: 42px; height: 42px; border-radius: 12px; background: ${isNavy ? '#EFF6FF' : '#ECFDF5'}; color: ${isNavy ? '#0C2B4E' : '#047857'}; display: inline-flex; align-items: center; justify-content: center; font-weight: 700;">●</div>
                ${c.badge ? `<span class="contact-channel-badge" style="font-size: 0.7rem; font-weight: 700; text-transform: uppercase; padding: 4px 9px; border-radius: 9999px; background: #ECFDF5; color: #065F46; border: 1px solid #A7F3D0;">${escapeHtml(c.badge)}</span>` : ''}
              </div>
              <h2 class="contact-channel-title" style="font-size: 1.05rem; font-weight: 700; color: #0C2B4E; margin: 12px 0 4px;">${escapeHtml(c.title || '')}</h2>
              <p class="contact-channel-desc" style="font-size: 0.85rem; color: #475569; line-height: 1.45; margin: 0;">${escapeHtml(c.description || '')}</p>
            </div>
            <div class="contact-channel-footer" style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 10px; border-top: 1px solid #F1F5F9;">
              <a href="${escapeAttr(c.linkUrl || '#')}"${extAttrs} class="contact-channel-link" style="font-size: 0.88rem; font-weight: 700; color: #047857; text-decoration: none;">${escapeHtml(c.linkLabel || c.linkUrl || '')}</a>
              ${c.copyValue ? `<button type="button" class="contact-copy-btn" data-copy="${escapeAttr(c.copyValue)}" aria-label="${escapeAttr(c.copyAriaLabel || 'Copy')}">Copy</button>` : ''}
            </div>
          </div>`;
        })
        .join('');

      const mobileBarHtml = mobileActions.length
        ? `\n<nav class="contact-mobile-bar" aria-label="Quick contact actions">${mobileActions
            .map((a: any) => {
              const ext = a.external ? ' target="_blank" rel="noopener noreferrer"' : '';
              return `<a href="${escapeAttr(a.url || '#')}"${ext} class="contact-mobile-action${a.highlight ? ' is-wa' : ''}"><span>${escapeHtml(a.label || '')}</span></a>`;
            })
            .join('')}</nav>`
        : '';

      return `<section id="${secId}" class="contact-channels-section" aria-label="${escapeAttr(data.sectionLabel || 'Direct contact channels')}" style="position: relative; z-index: 5; margin-top: -46px; padding-bottom: 18px;">
        <div class="container">
          <div class="contact-channels-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 16px;">${cardsHtml}</div>
        </div>
      </section>${mobileBarHtml}`;
    }

    case 'contact_workspace_split': {
      const teamMembers = Array.isArray(data.teamMembers) ? data.teamMembers : [];
      const steps = Array.isArray(data.steps) ? data.steps : [];
      const planningLinks = Array.isArray(data.planningLinks) ? data.planningLinks : [];

      return `<section id="${secId}" class="contact-workspace" style="padding: 46px 0 72px;">
        <div class="container">
          <div class="contact-layout-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap: 32px; align-items: start;">
            <div class="contact-form-card" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 16px; padding: 32px 34px;">
              <h2 class="contact-section-heading" style="color: #0C2B4E; margin: 0 0 8px;">${escapeHtml(data.formHeading || section.heading || 'Send Us a Message')}</h2>
              <p class="contact-section-sub" style="color: #334155; margin: 0 0 24px;">${escapeHtml(data.formSubheading || section.subheading || '')}</p>
              <form id="contact-page-form" novalidate>
                <div class="inquiry-fields-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px; margin-bottom: 18px;">
                  <div><label for="c-name">Full Name *</label><input type="text" id="c-name" name="full_name" class="inquiry-control" required placeholder="Enter your full name"></div>
                  <div><label for="c-email">Email Address *</label><input type="email" id="c-email" name="email" class="inquiry-control" required placeholder="Enter your email address"></div>
                  <div><label for="c-phone">Phone / WhatsApp (${escapeHtml(data.defaultCountryCode || '+977')}) *</label><input type="tel" id="c-phone" name="phone" class="inquiry-control" required placeholder="Enter phone number"></div>
                  ${data.showCountryField !== false ? `<div><label for="c-country">Country *</label><input type="text" id="c-country" name="country" class="inquiry-control" required placeholder="Select your country"></div>` : ''}
                  ${data.showDestinationPicker !== false ? `<div style="grid-column: 1 / -1;"><label for="c-destination">Destination / Trip *</label><input type="text" id="c-destination" name="destination" class="inquiry-control" required placeholder="Select your destination"></div>` : ''}
                  ${data.showTravelDateField !== false ? `<div><label for="c-start-date">Preferred Travel Date</label><input type="date" id="c-start-date" name="preferred_travel_date" class="inquiry-control"></div>` : ''}
                  ${data.showTravelersField !== false ? `<div><label for="c-travelers">Number of Travelers</label><input type="number" id="c-travelers" name="travelers" min="1" class="inquiry-control" placeholder="Select number"></div>` : ''}
                </div>
                <div style="margin-bottom: 18px;">
                  <label for="c-message">Your Message *</label>
                  <textarea id="c-message" name="message" rows="4" class="inquiry-control inquiry-textarea" required placeholder="${escapeAttr(data.messagePlaceholder || '')}"></textarea>
                </div>
                <button type="submit" class="contact-submit-btn" style="width: 100%; height: 48px; border-radius: 8px; border: none; background: #082D56; color: #FFFFFF; font-weight: 700; cursor: pointer;">${escapeHtml(data.submitLabel || 'Send Message')}</button>
                <p class="inquiry-privacy-note" style="text-align: center; margin: 14px 0 0; font-size: 0.84rem; color: #475569;">${escapeHtml(data.privacyNote || 'Your information is safe with us.')}</p>
              </form>
            </div>
            <aside class="contact-sidebar" style="display: flex; flex-direction: column; gap: 20px;">
              <div class="contact-side-card" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 20px; padding: 26px;">
                <h3 class="contact-side-title" style="margin: 0 0 6px; color: #0C2B4E;">${escapeHtml(data.teamTitle || "Who You'll Actually Speak With")}</h3>
                <p class="contact-side-sub" style="margin: 0 0 18px; color: #475569; font-size: 0.87rem;">${escapeHtml(data.teamSubtitle || '')}</p>
                <div class="contact-person-list" style="display: flex; flex-direction: column; gap: 14px;">
                  ${teamMembers
                    .map((p: any) => {
                      const img = resolveAssetUrl(String(p.photoUrl || ''), rootPrefix, '');
                      return `<a href="${escapeAttr(p.profileUrl || 'team')}" class="contact-person" style="display: flex; align-items: center; gap: 14px; padding: 12px; border-radius: 14px; background: #F8FAFC; border: 1px solid #E2E8F0; text-decoration: none;">
                        ${img ? `<img src="${escapeAttr(img)}" alt="${escapeAttr(p.photoAlt || p.name || '')}" width="58" height="58" class="contact-person-avatar" style="width: 58px; height: 58px; border-radius: 50%; object-fit: cover;">` : ''}
                        <div>
                          <div class="contact-person-name" style="font-weight: 700; color: #0C2B4E;">${escapeHtml(p.name || '')}</div>
                          <p class="contact-person-role" style="margin: 0; font-size: 0.8rem; color: #475569;">${escapeHtml(p.role || '')}</p>
                          ${p.meta ? `<span class="contact-person-meta" style="display: inline-block; margin-top: 4px; font-size: 0.74rem; font-weight: 700; color: #047857;">${escapeHtml(p.meta)}</span>` : ''}
                        </div>
                      </a>`;
                    })
                    .join('')}
                </div>
              </div>
              <div class="contact-side-card is-dark" style="background: linear-gradient(145deg, #071D36 0%, #0C2B4E 100%); color: #FFFFFF; border-radius: 20px; padding: 26px;">
                <h3 class="contact-side-title" style="margin: 0 0 6px; color: #FFFFFF;">${escapeHtml(data.stepsTitle || 'What Happens Next')}</h3>
                <p class="contact-side-sub" style="margin: 0 0 18px; color: #CBD5E1; font-size: 0.87rem;">${escapeHtml(data.stepsSubtitle || '')}</p>
                <ol class="contact-steps-list" style="list-style: none; display: flex; flex-direction: column; gap: 14px; margin: 0; padding: 0;">
                  ${steps
                    .map(
                      (s: any, idx: number) => `<li class="contact-step-item" style="display: flex; gap: 12px;">
                        <span class="contact-step-num" style="width: 28px; height: 28px; border-radius: 50%; background: rgba(16,185,129,0.2); border: 1px solid rgba(110,231,183,0.45); color: #6EE7B7; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; flex-shrink: 0;">${idx + 1}</span>
                        <div>
                          <div class="contact-step-heading" style="font-weight: 700; color: #FFFFFF;">${escapeHtml(s.heading || s.title || '')}</div>
                          <p class="contact-step-text" style="margin: 2px 0 0; font-size: 0.83rem; color: #CBD5E1;">${escapeHtml(s.description || '')}</p>
                        </div>
                      </li>`
                    )
                    .join('')}
                </ol>
              </div>
              <div class="contact-side-card" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 20px; padding: 26px;">
                <h3 class="contact-side-title" style="margin: 0 0 12px; color: #0C2B4E;">${escapeHtml(data.linksTitle || 'Useful Planning Links')}</h3>
                <div class="contact-alt-links" style="display: flex; flex-direction: column; gap: 10px;">
                  ${planningLinks
                    .map(
                      (l: any) => `<a href="${escapeAttr(l.url || '#')}" class="contact-alt-link" style="display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; border-radius: 12px; background: #F8FAFC; border: 1px solid #E2E8F0; color: #0C2B4E; font-weight: 600; text-decoration: none;"><span>${escapeHtml(l.label || '')}</span><span aria-hidden="true">&rarr;</span></a>`
                    )
                    .join('')}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>`;
    }

    case 'contact_office_map': {
      const photo = resolveAssetUrl(
        String(data.officePhotoUrl || data.imageUrl || 'images/namaste-kathmandu-office.jpg'),
        rootPrefix,
        'images/namaste-kathmandu-office.jpg'
      );
      return `<section id="${secId}" class="contact-office-section" style="background: #FFFFFF; border-top: 1px solid #E2E8F0; border-bottom: 1px solid #E2E8F0; padding: 72px 0;">
        <div class="container">
          <div class="contact-office-header" style="max-width: 680px; margin: 0 auto 38px; text-align: center;">
            <h2 class="contact-section-heading" style="color: #0C2B4E;">${escapeHtml(data.heading || section.heading || 'Visit Our Office in Nayabazar, Kathmandu')}</h2>
            ${data.subheading || section.subheading ? `<p class="contact-section-sub" style="color: #334155;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="contact-office-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap: 28px; align-items: stretch;">
            <div class="contact-office-card" style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 20px; overflow: hidden; display: flex; flex-direction: column;">
              ${photo ? `<div class="contact-office-photo-wrap" style="height: 290px; overflow: hidden;"><img src="${escapeAttr(photo)}" alt="${escapeAttr(data.officePhotoAlt || '')}" style="width: 100%; height: 100%; object-fit: cover; object-position: ${escapeAttr(data.officePhotoPosition || 'center 62%')}; display: block;" loading="lazy"></div>` : ''}
              <div class="contact-office-body" style="padding: 24px; display: flex; flex-direction: column; gap: 16px; flex: 1;">
                ${
                  data.liveClockEnabled !== false
                    ? `<div class="contact-clock-row" style="display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border-radius: 12px; background: #FFFFFF; border: 1px solid #E2E8F0;">
                        <div>
                          <div style="font-size: 0.72rem; color: #64748B; font-weight: 600; text-transform: uppercase;">${escapeHtml(data.clockLabel || 'Kathmandu Local Time (NPT)')}</div>
                          <div class="contact-clock-time" id="ktm-local-time" style="font-weight: 700; color: #0C2B4E;">${escapeHtml(data.clockFallback || 'UTC+5:45')}</div>
                        </div>
                        <span class="contact-open-badge" id="ktm-office-badge" style="font-size: 0.76rem; font-weight: 700; padding: 4px 10px; border-radius: 9999px; background: #ECFDF5; color: #065F46; border: 1px solid #A7F3D0;">${escapeHtml(data.officeHoursBadge || 'Sun–Fri • 9 AM–7 PM')}</span>
                      </div>`
                    : ''
                }
                <div class="contact-info-list" style="display: flex; flex-direction: column; gap: 12px; font-size: 0.92rem; color: #334155;">
                  <div><strong style="color: #0C2B4E;">${escapeHtml(data.companyName || 'Namaste Hiking Trek Pvt. Ltd.')}</strong><br>${escapeHtml(data.addressLine1 || '')}<br>${escapeHtml(data.addressLine2 || '')}</div>
                  <div><strong style="color: #0C2B4E;">${escapeHtml(data.officeHoursLabel || 'Office Hours:')}</strong> ${escapeHtml(data.officeHoursPrimary || '')}<br>${escapeHtml(data.officeHoursSaturdayNote || '')}<br><em style="color: #047857; font-style: normal; font-weight: 600;">${escapeHtml(data.emergencyNote || '')}</em></div>
                  <div><strong style="color: #0C2B4E;">${escapeHtml(data.directionsLabel || 'Directions:')}</strong> ${escapeHtml(data.directionsText || '')}</div>
                </div>
                <div class="contact-office-actions" style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: auto;">
                  ${data.mapsButtonUrl ? `<a href="${escapeAttr(data.mapsButtonUrl)}" target="_blank" rel="noopener noreferrer" class="contact-office-btn is-primary" style="flex: 1 1 160px; text-align: center; padding: 11px 16px; border-radius: 10px; background: #047857; color: #FFFFFF; font-weight: 700; text-decoration: none;">${escapeHtml(data.mapsButtonLabel || 'Open in Google Maps')} &nearr;</a>` : ''}
                  ${data.briefingButtonLabel ? `<button type="button" class="contact-office-btn is-outline open-inquiry-btn" data-trek-title="${escapeAttr(data.briefingTrekTitle || 'Office Briefing / Airport Pickup')}" style="flex: 1 1 160px; padding: 11px 16px; border-radius: 10px; background: #FFFFFF; color: #0C2B4E; border: 1px solid #CBD5E1; font-weight: 700; cursor: pointer;">${escapeHtml(data.briefingButtonLabel)}</button>` : ''}
                </div>
              </div>
            </div>
            <div class="contact-map-card" style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 20px; overflow: hidden; display: flex; flex-direction: column; min-height: 460px;">
              ${data.mapEmbedUrl ? `<iframe class="contact-map-frame" title="${escapeAttr(data.mapTitle || 'Kathmandu Office Map')}" src="${escapeAttr(data.mapEmbedUrl)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen style="width: 100%; flex: 1; min-height: 400px; border: 0;"></iframe>` : ''}
              <div class="contact-map-caption" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 20px; background: #FFFFFF; border-top: 1px solid #E2E8F0; font-size: 0.85rem; color: #475569;">
                <span>${escapeHtml(data.mapCaptionAddress || '')}</span>
                ${data.mapDirectionsUrl ? `<a href="${escapeAttr(data.mapDirectionsUrl)}" target="_blank" rel="noopener noreferrer" style="color: #047857; font-weight: 700; text-decoration: none;">${escapeHtml(data.mapDirectionsLabel || 'Get Directions →')}</a>` : ''}
              </div>
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'contact_faq_cta': {
      const items = Array.isArray(data.items) ? data.items : [];
      const ctaBlock =
        data.showCtaCard !== false
          ? `<div class="hub-cta-card">
              <div class="hub-cta-copy">
                <h3>${escapeHtml(data.ctaHeading || 'Still Have Questions Before Planning Your Trek?')}</h3>
                <p>${escapeHtml(data.ctaBody || '')}</p>
              </div>
              <div class="hub-cta-actions">
                ${data.ctaPrimaryLabel ? `<a href="${escapeAttr(data.ctaPrimaryUrl || 'custom-plan')}" class="btn btn-primary">${escapeHtml(data.ctaPrimaryLabel)}</a>` : ''}
                ${data.ctaSecondaryLabel ? `<a href="${escapeAttr(data.ctaSecondaryUrl || 'nepal-trekking-packages')}" class="btn region-btn-secondary">${escapeHtml(data.ctaSecondaryLabel)}</a>` : ''}
              </div>
            </div>`
          : '';

      return `<section id="${secId}" class="section-padding region-section--white">
        <div class="container">
          <div class="region-section-header">
            <h2 class="region-section-title">${escapeHtml(data.heading || section.heading || 'Frequently Asked Contact Questions')}</h2>
          </div>
          <div class="faq-frame-container">
            ${items
              .map(
                (it: any, idx: number) => `<div class="faq-accordion-item${idx === 0 ? ' active' : ''}">
                  <button type="button" class="faq-accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
                    <span class="faq-header-left">
                      <span class="faq-icon-bubble" aria-hidden="true">💬</span>
                      <span class="faq-question-title">${escapeHtml(it.question || '')}</span>
                    </span>
                    <span class="faq-chevron" aria-hidden="true">▼</span>
                  </button>
                  <div class="faq-accordion-body"><p>${escapeHtml(it.answer || '')}</p></div>
                </div>`
              )
              .join('')}
          </div>
          ${ctaBlock}
        </div>
      </section>`;
    }

    default:
      return null;
  }
}
