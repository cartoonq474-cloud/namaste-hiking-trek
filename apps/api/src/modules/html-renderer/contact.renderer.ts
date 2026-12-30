/**
 * Dedicated HTML renderer for the 5 structured Contact page sections
 * (`layoutStyle: 'contact_*'`) mirroring `contact.html`'s exact CSS classes and interactive pickers.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

function getChannelIconSvg(icon: unknown, idx: number): string {
  const key = String(icon || '');
  if (key === 'whatsapp' || (!key && idx === 0)) {
    return '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>';
  }
  if (key === 'phone' || (!key && idx === 1)) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
  }
  if (key === 'email' || key === 'mail' || (!key && idx === 2)) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>';
  }
  return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';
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
      const rawBg = String(data.backgroundImageUrl || data.imageUrl || '').trim();
      const customBgStyle =
        rawBg && rawBg !== 'images/himalayan-bg.jpg'
          ? ` style="background: linear-gradient(115deg, rgba(7,29,54,0.90) 0%, rgba(12,43,78,0.78) 55%, rgba(7,29,54,0.88) 100%), url('${escapeAttr(resolveAssetUrl(rawBg, rootPrefix, 'images/himalayan-bg.jpg'))}') center/cover no-repeat;"`
          : '';
      const titleLead = String(data.titleLead || '').trim();
      const titleHighlight = String(data.titleHighlight || '').trim();
      const h1Html =
        titleLead || titleHighlight
          ? `${escapeHtml(titleLead)}${titleHighlight ? ` <span style="white-space: nowrap;">${escapeHtml(titleHighlight)}</span>` : ''}`
          : escapeHtml(section.heading || 'Contact Us');
      const subtitle = String(data.subtitle || section.subheading || '').trim();
      const primaryLabel = String(data.primaryCtaLabel || data.ctaLabel || 'Send a Direct Message').trim();
      const primaryUrl = String(data.primaryCtaUrl || data.ctaUrl || '#contact-form-section').trim();
      const secondaryLabel = String(data.secondaryCtaLabel || '').trim();
      const secondaryUrl = String(data.secondaryCtaUrl || '').trim();
      const secAttrs = data.secondaryCtaExternal !== false ? ' target="_blank" rel="noopener noreferrer"' : '';

      return `<section id="${secId}" class="contact-hero"${customBgStyle}>
      <div class="container">
        <div class="contact-hero-inner">
          <h1 class="contact-hero-title">${h1Html}</h1>
          ${subtitle ? `<p class="contact-hero-sub">${escapeHtml(subtitle)}</p>` : ''}
          <div class="contact-hero-actions">
            ${primaryLabel ? `<a href="${escapeAttr(primaryUrl)}" class="contact-btn-primary"><span>${escapeHtml(primaryLabel)}</span><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg></a>` : ''}
            ${secondaryLabel && secondaryUrl ? `<a href="${escapeAttr(secondaryUrl)}"${secAttrs} class="contact-btn-glass"><svg width="20" height="20" viewBox="5.75 5.75 12.5 12.5" fill="currentColor" aria-hidden="true"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86.173.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.145.39-.086s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.099.824z"/></svg><span>${escapeHtml(secondaryLabel)}</span></a>` : ''}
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
        .map((c: any, idx: number) => {
          const isFeatured = Boolean(c.featured);
          const isNavy = c.iconTone === 'navy';
          const extAttrs = c.external ? ' target="_blank" rel="noopener noreferrer"' : '';
          return `<div class="contact-channel-card${isFeatured ? ' is-featured' : ''}">
            <div>
              <div class="contact-channel-top">
                <div class="contact-channel-icon${isNavy ? ' is-navy' : ''}" aria-hidden="true">${getChannelIconSvg(c.icon, idx)}</div>
                ${c.badge ? `<span class="contact-channel-badge">${escapeHtml(c.badge)}</span>` : ''}
              </div>
              <h2 class="contact-channel-title" style="margin-top: 12px;">${escapeHtml(c.title || '')}</h2>
              <p class="contact-channel-desc">${escapeHtml(c.description || '')}</p>
            </div>
            <div class="contact-channel-footer">
              <a href="${escapeAttr(c.linkUrl || '#')}"${extAttrs} class="contact-channel-link"${String(c.linkUrl || '').startsWith('mailto:') ? ' style="font-size: 0.82rem;"' : ''}>${escapeHtml(c.linkLabel || c.linkUrl || '')}</a>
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

      return `<section id="${secId}" class="contact-channels-section" aria-label="${escapeAttr(data.sectionLabel || 'Direct contact channels')}">
      <div class="container">
        <div class="contact-channels-grid">${cardsHtml}</div>
      </div>
    </section>${mobileBarHtml}`;
    }

    case 'contact_workspace_split': {
      const teamMembers = Array.isArray(data.teamMembers) ? data.teamMembers : [];
      const steps = Array.isArray(data.steps) ? data.steps : [];
      const planningLinks = Array.isArray(data.planningLinks) ? data.planningLinks : [];
      const defaultCode = String(data.defaultCountryCode || '+977').trim() || '+977';

      return `<section class="contact-workspace" id="${secId === 'contact_workspace_split' ? 'contact-form-section' : secId}">
      <div class="container">
        <div class="contact-layout-grid">
          <div class="contact-form-card">
            <h2 class="contact-section-heading">${escapeHtml(data.formHeading || section.heading || 'Send Us a Message')}</h2>
            <p class="contact-section-sub">${escapeHtml(data.formSubheading || section.subheading || '')}</p>
            <form id="contact-page-form" novalidate>
              <div class="inquiry-fields-grid">
                <div class="inquiry-field">
                  <label class="inquiry-label" for="c-name">
                    <svg class="contact-label-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 12c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm0 2c-3.34 0-10 1.68-10 5v2c0 .55.45 1 1 1h18c.55 0 1-.45 1-1v-2c0-3.32-6.66-5-10-5z"/></svg>
                    <span>Full Name</span>
                    <span class="contact-req-star" aria-hidden="true">*</span>
                  </label>
                  <input type="text" id="c-name" name="full_name" class="inquiry-control" autocomplete="name" data-field-label="Full Name" required placeholder="Enter your full name">
                </div>
                <div class="inquiry-field">
                  <label class="inquiry-label" for="c-email">
                    <svg class="contact-label-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>
                    <span>Email Address</span>
                    <span class="contact-req-star" aria-hidden="true">*</span>
                  </label>
                  <input type="email" id="c-email" name="email" class="inquiry-control" autocomplete="email" data-field-label="Email Address" required placeholder="Enter your email address">
                </div>
                <div class="inquiry-field">
                  <label class="inquiry-label" for="c-phone">
                    <svg class="contact-label-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z"/></svg>
                    <span>Phone / WhatsApp</span>
                    <span class="contact-req-star" aria-hidden="true">*</span>
                  </label>
                  <div class="inquiry-phone-wrap">
                    <div class="inquiry-code-picker" id="c-code-picker">
                      <input type="hidden" id="c-country-code" name="country_code" data-field-label="Country Code" value="${escapeAttr(defaultCode)}">
                      <button type="button" class="inquiry-code-trigger" id="c-code-trigger" aria-haspopup="listbox" aria-expanded="false" aria-label="Select country calling code">
                        <span class="inquiry-code-trigger-left">
                          <span class="inquiry-flag-slot" id="c-code-flag">
                            <img class="inquiry-flag-img" src="https://flagcdn.com/w40/np.png" srcset="https://flagcdn.com/w80/np.png 2x" width="22" height="15" alt="" onerror="this.style.display='none';this.parentNode.classList.add('is-fallback');">
                            <span class="inquiry-flag-fallback">NP</span>
                          </span>
                          <span id="c-code-label">${escapeHtml(defaultCode)}</span>
                        </span>
                        <svg class="inquiry-code-chevron" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 10l5 5 5-5z"/></svg>
                      </button>
                      <div class="inquiry-code-menu" id="c-code-menu" role="dialog" aria-label="Country calling codes">
                        <div class="inquiry-code-search-wrap">
                          <input type="search" id="c-code-search" class="inquiry-code-search" placeholder="Search country or code..." autocomplete="off" data-no-submit>
                        </div>
                        <ul class="inquiry-code-list" id="c-code-list" role="listbox" aria-label="Country calling code options"></ul>
                      </div>
                    </div>
                    <input type="tel" id="c-phone" name="phone" class="inquiry-control" autocomplete="tel-national" data-field-label="Phone / WhatsApp" required placeholder="Enter phone number">
                  </div>
                </div>
                ${
                  data.showCountryField !== false
                    ? `<div class="inquiry-field">
                        <label class="inquiry-label" for="c-country-trigger">
                          <svg class="contact-label-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
                          <span>Country</span>
                          <span class="contact-req-star" aria-hidden="true">*</span>
                        </label>
                        <div class="inquiry-country-picker" id="c-country-picker">
                          <input type="text" id="c-country" name="country" class="inquiry-sr-input" tabindex="-1" aria-hidden="true" data-field-label="Country" required>
                          <button type="button" class="inquiry-country-trigger is-placeholder" id="c-country-trigger" aria-haspopup="listbox" aria-expanded="false">
                            <span class="inquiry-country-trigger-left" id="c-country-display"><span>Select your country</span></span>
                            <svg class="inquiry-country-chevron" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 10l5 5 5-5z"/></svg>
                          </button>
                          <div class="inquiry-country-menu" id="c-country-menu" role="dialog" aria-label="Countries">
                            <div class="inquiry-code-search-wrap">
                              <input type="search" id="c-country-search" class="inquiry-code-search" placeholder="Search country..." autocomplete="off" data-no-submit>
                            </div>
                            <ul class="inquiry-code-list" id="c-country-list" role="listbox" aria-label="Country options"></ul>
                          </div>
                        </div>
                      </div>`
                    : ''
                }
                ${
                  data.showDestinationPicker !== false
                    ? `<div class="inquiry-field" style="grid-column: 1 / -1;">
                        <label class="inquiry-label" for="c-dest-trigger">
                          <svg class="contact-label-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>
                          <span>Destination / Trip</span>
                          <span class="contact-req-star" aria-hidden="true">*</span>
                        </label>
                        <div class="inquiry-dest-picker" id="c-dest-picker">
                          <input type="text" id="c-destination" name="destination" class="inquiry-sr-input" tabindex="-1" aria-hidden="true" data-field-label="Destination / Trip" required>
                          <button type="button" class="inquiry-dest-trigger is-placeholder" id="c-dest-trigger" aria-haspopup="listbox" aria-expanded="false">
                            <span class="inquiry-dest-trigger-left" id="c-dest-display"><span class="inquiry-dest-trigger-text">Select your destination</span></span>
                            <svg class="inquiry-dest-chevron" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 10l5 5 5-5z"/></svg>
                          </button>
                          <div class="inquiry-dest-menu" id="c-dest-menu" role="dialog" aria-label="Destinations, treks and tours">
                            <div class="inquiry-code-search-wrap">
                              <input type="search" id="c-dest-search" class="inquiry-code-search" placeholder="Search all treks, peak climbs &amp; tours..." autocomplete="off" data-no-submit>
                            </div>
                            <div class="inquiry-dest-tabs" role="tablist" aria-label="Package categories">
                              <button type="button" class="inquiry-dest-tab is-active" data-dest-cat="all" role="tab" aria-selected="true">All</button>
                              <button type="button" class="inquiry-dest-tab" data-dest-cat="trek" role="tab" aria-selected="false">Treks</button>
                              <button type="button" class="inquiry-dest-tab" data-dest-cat="tour" role="tab" aria-selected="false">Tours</button>
                              <button type="button" class="inquiry-dest-tab" data-dest-cat="peak" role="tab" aria-selected="false">Peak Climbing</button>
                            </div>
                            <ul class="inquiry-dest-list" id="c-dest-list" role="listbox" aria-label="Destination options"></ul>
                          </div>
                        </div>
                      </div>`
                    : ''
                }
                ${
                  data.showTravelDateField !== false
                    ? `<div class="inquiry-field">
                        <label class="inquiry-label" for="c-date-trigger">
                          <svg class="contact-label-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1.5A2.5 2.5 0 0 1 22 6.5v13A2.5 2.5 0 0 1 19.5 22h-15A2.5 2.5 0 0 1 2 19.5v-13A2.5 2.5 0 0 1 4.5 4H6V3a1 1 0 0 1 1-1zm12.5 7H4.5v10.5a.5.5 0 0 0 .5.5h14a.5.5 0 0 0 .5-.5V9zM8 12h3v3H8v-3zm5 0h3v3h-3v-3z"/></svg>
                          <span>Preferred Travel Date</span>
                        </label>
                        <div class="inquiry-date-picker" id="c-date-picker">
                          <input type="hidden" id="c-start-date" name="preferred_travel_date" data-field-label="Preferred Travel Date" value="">
                          <input type="text" id="c-date-trigger" class="inquiry-date-trigger" placeholder="Select date" autocomplete="off" aria-haspopup="dialog" aria-expanded="false" data-no-submit>
                          <button type="button" id="c-date-icon-btn" class="inquiry-date-icon-btn" aria-label="Toggle date calendar">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1.5A2.5 2.5 0 0 1 22 6.5v13A2.5 2.5 0 0 1 19.5 22h-15A2.5 2.5 0 0 1 2 19.5v-13A2.5 2.5 0 0 1 4.5 4H6V3a1 1 0 0 1 1-1zm12.5 7H4.5v10.5a.5.5 0 0 0 .5.5h14a.5.5 0 0 0 .5-.5V9zM8 12h3v3H8v-3z"/></svg>
                          </button>
                          <div class="inquiry-date-menu" id="c-date-menu" role="dialog" aria-label="Choose preferred travel date">
                            <div class="inquiry-cal-header">
                              <button type="button" class="inquiry-cal-nav" id="c-cal-prev" aria-label="Previous month"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg></button>
                              <div class="inquiry-cal-selects">
                                <select id="c-cal-month" class="inquiry-cal-select" aria-label="Select month" data-no-submit></select>
                                <select id="c-cal-year" class="inquiry-cal-select" aria-label="Select year" data-no-submit></select>
                              </div>
                              <button type="button" class="inquiry-cal-nav" id="c-cal-next" aria-label="Next month"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></button>
                            </div>
                            <div class="inquiry-cal-weekdays" aria-hidden="true"><span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span></div>
                            <div class="inquiry-cal-days" id="c-cal-days"></div>
                            <div class="inquiry-cal-footer">
                              <button type="button" class="inquiry-cal-action is-clear" id="c-cal-clear">Clear</button>
                              <button type="button" class="inquiry-cal-action is-today" id="c-cal-today">Today</button>
                            </div>
                          </div>
                        </div>
                      </div>`
                    : ''
                }
                ${
                  data.showTravelersField !== false
                    ? `<div class="inquiry-field">
                        <label class="inquiry-label" for="c-travelers-trigger">
                          <svg class="contact-label-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
                          <span>Number of Travelers</span>
                        </label>
                        <div class="inquiry-opt-picker" id="c-travelers-picker">
                          <input type="hidden" id="c-travelers" name="travelers" data-field-label="Number of Travelers" value="">
                          <button type="button" class="inquiry-opt-trigger is-placeholder" id="c-travelers-trigger" aria-haspopup="listbox" aria-expanded="false">
                            <span class="inquiry-dest-trigger-text" id="c-travelers-display">Select number</span>
                            <svg class="inquiry-dest-chevron" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 10l5 5 5-5z"/></svg>
                          </button>
                          <div class="inquiry-opt-menu" id="c-travelers-menu" role="dialog" aria-label="Number of travelers">
                            <ul class="inquiry-opt-list" id="c-travelers-list" role="listbox" aria-label="Traveler count presets"></ul>
                            <div class="inquiry-trav-stepper">
                              <span>Exact size</span>
                              <div class="inquiry-trav-controls">
                                <button type="button" class="inquiry-trav-btn" id="c-trav-minus" aria-label="Decrease travelers">&minus;</button>
                                <span class="inquiry-trav-num" id="c-trav-count">2</span>
                                <button type="button" class="inquiry-trav-btn" id="c-trav-plus" aria-label="Increase travelers">+</button>
                                <button type="button" class="inquiry-trav-apply" id="c-trav-apply">Set</button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>`
                    : ''
                }
              </div>
              <div class="inquiry-field inquiry-field-full">
                <label class="inquiry-label" for="c-message">
                  <svg class="contact-label-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM8 11H6V9h2v2zm5 0h-2V9h2v2zm5 0h-2V9h2v2z"/></svg>
                  <span>Your Message</span>
                  <span class="contact-req-star" aria-hidden="true">*</span>
                </label>
                <textarea id="c-message" name="message" class="inquiry-control inquiry-textarea" rows="4" data-field-label="Your Message" required placeholder="${escapeAttr(data.messagePlaceholder || 'Tell us about your travel plans, questions, or special requirements...')}"></textarea>
              </div>
              <button type="submit" class="contact-submit-btn">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
                <span>${escapeHtml(data.submitLabel || 'Send Message')}</span>
              </button>
              <p class="inquiry-privacy-note">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17 10h-1V7a4 4 0 0 0-8 0v3H7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zm-7-3a2 2 0 1 1 4 0v3h-4V7z"/></svg>
                <span>${escapeHtml(data.privacyNote || 'Your information is safe with us.')}</span>
              </p>
            </form>
          </div>
          <aside class="contact-sidebar" aria-label="Support team and response process">
            <div class="contact-side-card">
              <h3 class="contact-side-title">${escapeHtml(data.teamTitle || "Who You'll Actually Speak With")}</h3>
              <p class="contact-side-sub">${escapeHtml(data.teamSubtitle || '')}</p>
              <div class="contact-person-list">
                ${teamMembers
                  .map((p: any) => {
                    const img = resolveAssetUrl(String(p.photoUrl || ''), rootPrefix, '');
                    return `<a href="${escapeAttr(p.profileUrl || 'team')}" class="contact-person">
                      ${img ? `<img src="${escapeAttr(img)}" alt="${escapeAttr(p.photoAlt || p.name || '')}" width="58" height="58" loading="eager" decoding="async" class="contact-person-avatar">` : ''}
                      <div>
                        <div class="contact-person-name">${escapeHtml(p.name || '')}</div>
                        <p class="contact-person-role">${escapeHtml(p.role || '')}</p>
                        ${p.meta ? `<span class="contact-person-meta">${escapeHtml(p.meta)}</span>` : ''}
                      </div>
                    </a>`;
                  })
                  .join('')}
              </div>
            </div>
            <div class="contact-side-card is-dark">
              <h3 class="contact-side-title">${escapeHtml(data.stepsTitle || 'What Happens Next')}</h3>
              <p class="contact-side-sub">${escapeHtml(data.stepsSubtitle || '')}</p>
              <ol class="contact-steps-list">
                ${steps
                  .map(
                    (s: any, idx: number) => `<li class="contact-step-item">
                      <span class="contact-step-num">${idx + 1}</span>
                      <div>
                        <div class="contact-step-heading">${escapeHtml(s.heading || s.title || '')}</div>
                        <p class="contact-step-text">${escapeHtml(s.description || '')}</p>
                      </div>
                    </li>`
                  )
                  .join('')}
              </ol>
            </div>
            <div class="contact-side-card is-span-full">
              <h3 class="contact-side-title">${escapeHtml(data.linksTitle || 'Useful Planning Links')}</h3>
              <div class="contact-alt-links">
                ${planningLinks
                  .map(
                    (l: any) => `<a href="${escapeAttr(l.url || '#')}" class="contact-alt-link"><span>${escapeHtml(l.label || '')}</span><span aria-hidden="true">&rarr;</span></a>`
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
      return `<section id="${secId}" class="contact-office-section">
      <div class="container">
        <div class="contact-office-header">
          <h2 class="contact-section-heading">${escapeHtml(data.heading || section.heading || 'Visit Our Office in Nayabazar, Kathmandu')}</h2>
          ${data.subheading || section.subheading ? `<p class="contact-section-sub">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
        </div>
        <div class="contact-office-grid">
          <div class="contact-office-card">
            ${photo ? `<div class="contact-office-photo-wrap"><img src="${escapeAttr(photo)}" alt="${escapeAttr(data.officePhotoAlt || '')}"${data.officePhotoPosition ? ` style="object-position: ${escapeAttr(data.officePhotoPosition)};"` : ''} loading="lazy"></div>` : ''}
            <div class="contact-office-body">
              ${
                data.liveClockEnabled !== false
                  ? `<div class="contact-clock-row">
                      <div>
                        <div style="font-size: 0.72rem; color: #64748B; font-weight: 600; text-transform: uppercase;">${escapeHtml(data.clockLabel || 'Kathmandu Local Time (NPT)')}</div>
                        <div class="contact-clock-time" id="ktm-local-time">${escapeHtml(data.clockFallback || 'UTC+5:45')}</div>
                      </div>
                      <span class="contact-open-badge" id="ktm-office-badge">${escapeHtml(data.officeHoursBadge || 'Sun–Fri • 9 AM–7 PM')}</span>
                    </div>`
                  : ''
              }
              <div class="contact-info-list">
                <div class="contact-info-item">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  <div><strong style="color: #0C2B4E;">${escapeHtml(data.companyName || 'Namaste Hiking Trek Pvt. Ltd.')}</strong><br>${escapeHtml(data.addressLine1 || '')}<br>${escapeHtml(data.addressLine2 || '')}</div>
                </div>
                <div class="contact-info-item">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  <div><strong style="color: #0C2B4E;">${escapeHtml(data.officeHoursLabel || 'Office Hours:')}</strong> ${escapeHtml(data.officeHoursPrimary || '')}<br>${escapeHtml(data.officeHoursSaturdayNote || '')}<br><em style="color: #047857; font-style: normal; font-weight: 600;">${escapeHtml(data.emergencyNote || '')}</em></div>
                </div>
                <div class="contact-info-item">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                  <div><strong style="color: #0C2B4E;">${escapeHtml(data.directionsLabel || 'Directions:')}</strong> ${escapeHtml(data.directionsText || '')}</div>
                </div>
              </div>
              <div class="contact-office-actions">
                ${data.mapsButtonUrl ? `<a href="${escapeAttr(data.mapsButtonUrl)}" target="_blank" rel="noopener noreferrer" class="contact-office-btn is-primary">${escapeHtml(data.mapsButtonLabel || 'Open in Google Maps')} &nearr;</a>` : ''}
                ${data.briefingButtonLabel ? `<button type="button" class="contact-office-btn is-outline open-inquiry-btn" data-trek-title="${escapeAttr(data.briefingTrekTitle || 'Office Briefing / Airport Pickup')}">${escapeHtml(data.briefingButtonLabel)}</button>` : ''}
              </div>
            </div>
          </div>
          <div class="contact-map-card">
            ${data.mapEmbedUrl ? `<iframe class="contact-map-frame" title="${escapeAttr(data.mapTitle || 'Kathmandu Office Map')}" src="${escapeAttr(data.mapEmbedUrl)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>` : ''}
            <div class="contact-map-caption">
              <span>${escapeHtml(data.mapCaptionAddress || '')}</span>
              ${data.mapDirectionsUrl ? `<a href="${escapeAttr(data.mapDirectionsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(data.mapDirectionsLabel || 'Get Directions →')}</a>` : ''}
            </div>
          </div>
        </div>
      </div>
    </section>`;
    }

    case 'contact_faq_cta': {
      const items = Array.isArray(data.items) ? data.items : [];
      const bubbleSvg =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
      const ctaBlock =
        data.showCtaCard !== false
          ? `<div class="hub-cta-card">
              <div class="hub-cta-copy">
                <h3>${escapeHtml(data.ctaHeading || 'Still Have Questions Before Planning Your Trek?')}</h3>
                <p>${escapeHtml(data.ctaBody || '')}</p>
              </div>
              <div class="hub-cta-actions">
                ${data.ctaPrimaryLabel ? `<a href="${escapeAttr(data.ctaPrimaryUrl || 'custom-plan')}" class="hub-cta-btn-primary">${escapeHtml(data.ctaPrimaryLabel)}</a>` : ''}
                ${data.ctaSecondaryLabel ? `<a href="${escapeAttr(data.ctaSecondaryUrl || 'https://wa.me/9779849009919')}" target="_blank" rel="noopener noreferrer" class="hub-cta-btn-wa">${escapeHtml(data.ctaSecondaryLabel)}</a>` : ''}
              </div>
            </div>`
          : '';

      return `<section id="${secId}" class="section-padding region-section--white">
      <div class="container">
        <div class="region-section-header">
          <h2 class="section-title">${escapeHtml(data.heading || section.heading || 'Quick Answers Before You Reach Out')}</h2>
          ${data.subheading || section.subheading ? `<p class="section-desc">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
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
        ${ctaBlock}
      </div>
    </section>`;
    }

    default:
      return null;
  }
}
