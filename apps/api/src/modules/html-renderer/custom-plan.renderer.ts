/**
 * Dedicated HTML renderer for the 4 structured Custom Plan page sections
 * (`layoutStyle: 'custom_plan_*'`) used when previewing/rendering `custom-plan` from CMS.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

export function renderCustomPlanStructuredSection(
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
  if (!style.startsWith('custom_plan_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const secId = escapeAttr(section.sectionKey || style);

  switch (style) {
    case 'custom_plan_hero': {
      const bg = resolveAssetUrl(
        String(data.backgroundImageUrl || data.imageUrl || 'images/hero-himalayas.jpg'),
        rootPrefix,
        'images/hero-himalayas.jpg'
      );
      const logo = resolveAssetUrl(
        String(data.dividerLogoUrl || 'images/favicon-96x96.png'),
        rootPrefix,
        'images/favicon-96x96.png'
      );
      const stageBg = String(data.stageBackgroundColor || '#F4F8FC');
      const title = String(data.title || section.heading || 'Plan Your Himalayan Adventure');
      const subtitle = String(
        data.subtitle ||
          section.subheading ||
          'Tell us a little about your trip. Our team will help you plan the right journey.'
      );
      const showDivider = data.showBrandDivider !== false;

      return `<section id="${secId}" class="inquiry-hero-stage" style="position: relative; overflow: hidden; background-color: ${escapeAttr(stageBg)}; padding: 48px 0 36px; isolation: isolate;">
        <div class="inquiry-mountain-backdrop" aria-hidden="true" style="position: absolute; inset: 0; z-index: -1; background: linear-gradient(180deg, rgba(215,236,250,0.45) 0%, rgba(236,245,252,0.72) 60%, ${escapeAttr(stageBg)} 100%), url('${escapeAttr(bg)}') center 34%/cover no-repeat;"></div>
        <div class="container" style="max-width: 1140px; margin: 0 auto; padding: 0 20px;">
          <header class="inquiry-heading-wrap" style="text-align: center; max-width: 720px; margin: 0 auto;">
            <h1 class="inquiry-main-title" style="font-size: clamp(2rem, 3.8vw, 2.75rem); font-weight: 800; color: #0E2944; margin: 0 0 10px;">${escapeHtml(title)}</h1>
            <p class="inquiry-main-subtitle" style="font-size: 1.05rem; color: #2A4056; line-height: 1.5; margin: 0;">${escapeHtml(subtitle)}</p>
            ${
              showDivider
                ? `<div class="inquiry-title-divider" aria-hidden="true" style="display: flex; align-items: center; justify-content: center; gap: 14px; max-width: 310px; margin: 14px auto 0;">
              <span style="flex: 1; height: 1.5px; background: linear-gradient(90deg, rgba(71,122,124,0.25), rgba(45,108,110,0.85));"></span>
              <img src="${escapeAttr(logo)}" alt="${escapeAttr(data.dividerLogoAlt || '')}" width="36" height="36" style="width: 36px; height: 36px; border-radius: 50%; object-fit: contain; display: block;">
              <span style="flex: 1; height: 1.5px; background: linear-gradient(90deg, rgba(45,108,110,0.85), rgba(71,122,124,0.25));"></span>
            </div>`
                : ''
            }
          </header>
        </div>
      </section>`;
    }

    case 'custom_plan_form': {
      const travelerOptions = Array.isArray(data.travelerOptions) ? data.travelerOptions : [];
      const durationOptions = Array.isArray(data.durationOptions) ? data.durationOptions : [];
      const budgetOptions = Array.isArray(data.budgetOptions) ? data.budgetOptions : [];

      const renderOptions = (opts: any[], placeholder: string) =>
        `<option value="">${escapeHtml(placeholder)}</option>` +
        opts
          .map(
            (o) =>
              `<option value="${escapeAttr(o.value || o.label || '')}">${escapeHtml(o.label || o.value || '')}</option>`
          )
          .join('');

      return `<section id="${secId}" style="background: #F4F8FC; padding: 12px 0 36px;">
        <div class="container" style="max-width: 780px; margin: 0 auto; padding: 0 20px;">
          <div class="inquiry-form-card" style="background: #FFFFFF; border-radius: 12px; border: 1px solid #DFEAEF; box-shadow: 0 14px 36px rgba(14,41,68,0.08); padding: 26px 30px 22px;">
            <form id="custom-trip-form" novalidate>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px 22px; margin-bottom: 16px;">
                <div style="display: flex; flex-direction: column; gap: 6px;">
                  <label for="cust-name" style="font-size: 0.9rem; font-weight: 700; color: #0F2942;">${escapeHtml(data.fullNameLabel || 'Full Name')}</label>
                  <input type="text" id="cust-name" name="full_name" placeholder="${escapeAttr(data.fullNamePlaceholder || 'Enter your full name')}" required style="height: 43px; padding: 9px 14px; border: 1px solid #CBD5E1; border-radius: 6px;">
                </div>
                <div style="display: flex; flex-direction: column; gap: 6px;">
                  <label for="cust-email" style="font-size: 0.9rem; font-weight: 700; color: #0F2942;">${escapeHtml(data.emailLabel || 'Email Address')}</label>
                  <input type="email" id="cust-email" name="email" placeholder="${escapeAttr(data.emailPlaceholder || 'Enter your email address')}" required style="height: 43px; padding: 9px 14px; border: 1px solid #CBD5E1; border-radius: 6px;">
                </div>
                <div style="display: flex; flex-direction: column; gap: 6px;">
                  <label for="cust-phone" style="font-size: 0.9rem; font-weight: 700; color: #0F2942;">${escapeHtml(data.phoneLabel || 'WhatsApp / Phone Number')}</label>
                  <div style="display: flex;">
                    <span style="display: inline-flex; align-items: center; padding: 0 12px; border: 1px solid #CBD5E1; border-right: none; border-radius: 6px 0 0 6px; background: #F8FAFC; font-weight: 600; color: #0F2942;">${escapeHtml(data.defaultDialCode || '+977')}</span>
                    <input type="tel" id="cust-phone" name="phone" placeholder="${escapeAttr(data.phonePlaceholder || 'Enter phone number')}" required style="flex: 1; height: 43px; padding: 9px 14px; border: 1px solid #CBD5E1; border-radius: 0 6px 6px 0;">
                  </div>
                </div>
                <div style="display: flex; flex-direction: column; gap: 6px;">
                  <label for="cust-country" style="font-size: 0.9rem; font-weight: 700; color: #0F2942;">${escapeHtml(data.countryLabel || 'Country')}</label>
                  <input type="text" id="cust-country" name="country" placeholder="${escapeAttr(data.countryPlaceholder || 'Select your country')}" required style="height: 43px; padding: 9px 14px; border: 1px solid #CBD5E1; border-radius: 6px;">
                </div>
                <div style="grid-column: 1 / -1; display: flex; flex-direction: column; gap: 6px;">
                  <label for="cust-destination" style="font-size: 0.9rem; font-weight: 700; color: #0F2942;">${escapeHtml(data.destinationLabel || 'Destination / Trip')}</label>
                  <input type="text" id="cust-destination" name="destination" placeholder="${escapeAttr(data.destinationPlaceholder || 'Select your destination')}" required style="height: 43px; padding: 9px 14px; border: 1px solid #CBD5E1; border-radius: 6px;">
                </div>
                <div style="display: flex; flex-direction: column; gap: 6px;">
                  <label for="cust-start-date" style="font-size: 0.9rem; font-weight: 700; color: #0F2942;">${escapeHtml(data.startDateLabel || 'Preferred Start Date')}</label>
                  <input type="date" id="cust-start-date" name="preferred_start_date" style="height: 43px; padding: 9px 14px; border: 1px solid #CBD5E1; border-radius: 6px;">
                </div>
                <div style="display: flex; flex-direction: column; gap: 6px;">
                  <label for="cust-travelers" style="font-size: 0.9rem; font-weight: 700; color: #0F2942;">${escapeHtml(data.travelersLabel || 'Number of Travelers')}</label>
                  <select id="cust-travelers" name="travelers" style="height: 43px; padding: 9px 14px; border: 1px solid #CBD5E1; border-radius: 6px;">${renderOptions(travelerOptions, String(data.travelersPlaceholder || 'Select number'))}</select>
                </div>
                <div style="display: flex; flex-direction: column; gap: 6px;">
                  <label for="cust-duration" style="font-size: 0.9rem; font-weight: 700; color: #0F2942;">${escapeHtml(data.durationLabel || 'Trip Duration')}</label>
                  <select id="cust-duration" name="trip_duration" style="height: 43px; padding: 9px 14px; border: 1px solid #CBD5E1; border-radius: 6px;">${renderOptions(durationOptions, String(data.durationPlaceholder || 'Select duration'))}</select>
                </div>
                <div style="display: flex; flex-direction: column; gap: 6px;">
                  <label for="cust-budget" style="font-size: 0.9rem; font-weight: 700; color: #0F2942;">${escapeHtml(data.budgetLabel || 'Budget per Person')}</label>
                  <select id="cust-budget" name="budget_per_person" style="height: 43px; padding: 9px 14px; border: 1px solid #CBD5E1; border-radius: 6px;">${renderOptions(budgetOptions, String(data.budgetPlaceholder || 'Select budget range'))}</select>
                </div>
              </div>
              <div style="display: flex; flex-direction: column; gap: 6px; margin-bottom: 18px;">
                <label for="cust-notes" style="font-size: 0.9rem; font-weight: 700; color: #0F2942;">${escapeHtml(data.messageLabel || 'Message / Special Requirements')}</label>
                <textarea id="cust-notes" name="message" rows="${Number(data.messageRows) || 3}" placeholder="${escapeAttr(data.messagePlaceholder || 'Tell us more about your trip...')}" style="padding: 11px 14px; border: 1px solid #CBD5E1; border-radius: 6px;"></textarea>
              </div>
              <button type="submit" style="width: 100%; height: 48px; border: none; border-radius: 6px; background: #0F375D; color: #FFFFFF; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; cursor: pointer;">${escapeHtml(data.submitButtonLabel || 'SEND MY INQUIRY')}</button>
              <p style="text-align: center; margin: 13px 0 0; font-size: 0.83rem; color: #2A3F54;">${escapeHtml(data.privacyNote || 'Your details are only used to respond to your inquiry.')}</p>
            </form>
          </div>
        </div>
      </section>`;
    }

    case 'custom_plan_destinations': {
      const destinations = Array.isArray(data.destinations) ? data.destinations : [];
      const groups = new Map<string, any[]>();
      for (const d of destinations) {
        const g = String(d?.group || 'Custom Trip');
        if (!groups.has(g)) groups.set(g, []);
        groups.get(g)!.push(d);
      }

      const groupsHtml = [...groups.entries()]
        .map(
          ([groupName, items]) => `<div style="background: #FFFFFF; border: 1px solid #DFEAEF; border-radius: 10px; padding: 16px 18px;">
            <div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #186766; margin-bottom: 10px;">${escapeHtml(groupName)}</div>
            <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 6px;">
              ${items
                .map(
                  (item) => `<li style="display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 0.88rem; color: #0F2942;">
                    <span>${escapeHtml(item.name || '')}</span>
                    ${item.days ? `<span style="padding: 2px 8px; border-radius: 999px; background: #E6F4F1; color: #155E5D; font-size: 0.72rem; font-weight: 700; white-space: nowrap;">${escapeHtml(item.days)}</span>` : ''}
                  </li>`
                )
                .join('')}
            </ul>
          </div>`
        )
        .join('');

      return `<section id="${secId}" style="background: #F4F8FC; padding: 20px 0 36px;">
        <div class="container" style="max-width: 1140px; margin: 0 auto; padding: 0 20px;">
          <h2 style="font-size: 1.35rem; font-weight: 800; color: #0E2944; margin: 0 0 6px;">${escapeHtml(data.heading || section.heading || 'Destination & Package Picker Catalog')}</h2>
          ${data.subheading ? `<p style="font-size: 0.94rem; color: #2A4056; margin: 0 0 18px;">${escapeHtml(data.subheading)}</p>` : ''}
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 16px;">${groupsHtml}</div>
        </div>
      </section>`;
    }

    case 'custom_plan_journey_guide': {
      const steps = Array.isArray(data.steps) ? data.steps : [];
      const bgStyle =
        data.cardTheme === 'alpine_white'
          ? 'linear-gradient(180deg, #FFFFFF 0%, #F8FBFE 75%, #EEF5FB 100%)'
          : 'linear-gradient(180deg, #EAF4FC 0%, #E0EFFA 72%, #DAEBF8 100%)';

      return `<section id="${secId}" style="background: #F4F8FC; padding: 12px 0 56px;">
        <div class="container" style="max-width: 440px; margin: 0 auto; padding: 0 20px;">
          <aside class="inquiry-guide-card" aria-label="How planning works" style="position: relative; overflow: hidden; background: ${bgStyle}; border-radius: 12px; border: 1px solid #D3E5F2; box-shadow: 0 14px 36px rgba(14,41,68,0.06); padding: 30px 28px ${data.showMountainArtwork !== false ? '160px' : '30px'};">
            <h2 style="font-size: 1.55rem; font-weight: 800; color: #0E2944; margin: 0;">${escapeHtml(data.title || section.heading || 'Let’s plan your journey')}</h2>
            ${data.showAccentUnderline !== false ? '<div style="width: 44px; height: 2.5px; background: #1B6B6A; border-radius: 2px; margin: 10px 0 26px;"></div>' : ''}
            <ol style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 20px;">
              ${steps
                .map(
                  (s: any, i: number) => `<li style="display: flex; align-items: center; gap: 14px; font-size: 0.99rem; font-weight: 500; color: #163047;">
                    <span style="width: 34px; height: 34px; border-radius: 50%; background: #186766; color: #FFFFFF; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">${escapeHtml(s.marker || String(i + 1))}</span>
                    <span>${escapeHtml(s.text || s.title || '')}</span>
                  </li>`
                )
                .join('')}
            </ol>
            ${data.showDivider !== false ? '<div style="height: 1px; background: #C1D7E7; margin: 26px 0 22px;"></div>' : ''}
            <p style="text-align: center; font-size: 0.95rem; line-height: 1.55; color: #1B3852; margin: 0;">
              ${escapeHtml(data.helperLine1 || 'Need help choosing a trek?')}<br>
              ${escapeHtml(data.helperLine2 || 'Our team can guide you.')}
            </p>
            ${
              data.showQuickContacts
                ? `<div style="display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; margin-top: 16px;">
              ${data.whatsappUrl ? `<a href="${escapeAttr(data.whatsappUrl)}" target="_blank" rel="noopener" style="padding: 6px 14px; border-radius: 999px; background: #FFFFFF; border: 1px solid #BFD7E6; color: #0F375D; font-size: 0.84rem; font-weight: 700; text-decoration: none;">${escapeHtml(data.whatsappLabel || 'Chat on WhatsApp')}</a>` : ''}
              ${data.emailUrl ? `<a href="${escapeAttr(data.emailUrl)}" style="padding: 6px 14px; border-radius: 999px; background: #FFFFFF; border: 1px solid #BFD7E6; color: #0F375D; font-size: 0.84rem; font-weight: 700; text-decoration: none;">${escapeHtml(data.emailLabel || 'Email Us')}</a>` : ''}
            </div>`
                : ''
            }
          </aside>
        </div>
      </section>`;
    }

    default:
      return null;
  }
}

interface CustomPlanSectionInput {
  sectionKey: string;
  blockType: string;
  heading: string | null;
  subheading: string | null;
  contentJson: unknown;
}

const GUIDE_MOUNTAIN_SVG = `<div class="inquiry-guide-artwork" aria-hidden="true">
              <svg viewBox="0 0 400 180" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="mtnBack" x1="200" y1="40" x2="200" y2="180" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#9EBBD1" stop-opacity="0.62"/>
                    <stop offset="100%" stop-color="#C6DCEB" stop-opacity="0.18"/>
                  </linearGradient>
                  <linearGradient id="mtnMid" x1="200" y1="75" x2="200" y2="180" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#89AAC4" stop-opacity="0.58"/>
                    <stop offset="100%" stop-color="#BBD3E5" stop-opacity="0.28"/>
                  </linearGradient>
                </defs>
                <path d="M-10 142L45 92L92 126L154 58L208 110L272 44L334 102L380 68L410 98V180H-10V142Z" fill="url(#mtnBack)"/>
                <path d="M154 58L182 104L154 92L134 106L154 58Z" fill="#FFFFFF" fill-opacity="0.55"/>
                <path d="M272 44L304 96L274 82L250 96L272 44Z" fill="#FFFFFF" fill-opacity="0.6"/>
                <path d="M-10 156L54 118L118 148L188 108L254 144L324 100L410 142V180H-10V156Z" fill="url(#mtnMid)"/>
                <path d="M0 180V162L12 142L24 162L36 132L48 160L58 144L70 164L84 128L98 162L112 146L124 166L138 138L152 166L168 152L180 170L202 158L224 170L248 150L264 166L278 140L292 164L308 134L324 162L338 144L352 164L368 126L384 160L400 142V180H0Z" fill="#7D9FB9" fill-opacity="0.52"/>
              </svg>
            </div>`;

/**
 * Full-page 2-column composition for `/custom-plan` matching the handcrafted static layout:
 * combines custom_plan_hero, custom_plan_form, custom_plan_destinations, and custom_plan_journey_guide
 * inside a single `.inquiry-hero-stage` with `.inquiry-layout-grid` and full interactive picker markup.
 */
export function renderCustomPlanPageComposition(
  sections: CustomPlanSectionInput[],
  rootPrefix: string,
  helpers: RenderHelpers,
  fallbackRender: (section: CustomPlanSectionInput) => string
): { bodyHtml: string } | null {
  const getStyle = (s: CustomPlanSectionInput) => {
    const c = s.contentJson && typeof s.contentJson === 'object' ? (s.contentJson as Record<string, any>) : {};
    return String(c.layoutStyle || c.heroStyle || '');
  };

  const hasCustomPlanSections = sections.some((s) => getStyle(s).startsWith('custom_plan_'));
  if (!hasCustomPlanSections) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;

  const heroSec = sections.find((s) => getStyle(s) === 'custom_plan_hero');
  const formSec = sections.find((s) => getStyle(s) === 'custom_plan_form');
  const destSec = sections.find((s) => getStyle(s) === 'custom_plan_destinations');
  const guideSec = sections.find((s) => getStyle(s) === 'custom_plan_journey_guide');
  const extraSections = sections.filter((s) => !getStyle(s).startsWith('custom_plan_'));

  const heroData = (heroSec?.contentJson && typeof heroSec.contentJson === 'object' ? heroSec.contentJson : {}) as Record<string, any>;
  const formData = (formSec?.contentJson && typeof formSec.contentJson === 'object' ? formSec.contentJson : {}) as Record<string, any>;
  const destData = (destSec?.contentJson && typeof destSec.contentJson === 'object' ? destSec.contentJson : {}) as Record<string, any>;
  const guideData = (guideSec?.contentJson && typeof guideSec.contentJson === 'object' ? guideSec.contentJson : {}) as Record<string, any>;

  const title = String(heroData.title || heroSec?.heading || 'Plan Your Himalayan Adventure').trim();
  const subtitle = String(
    heroData.subtitle ||
      heroSec?.subheading ||
      'Tell us a little about your trip. Our team will help you plan the right journey.'
  ).trim();
  const dividerLogo = resolveAssetUrl(
    String(heroData.dividerLogoUrl || 'images/favicon-96x96.png'),
    rootPrefix,
    'images/favicon-96x96.png'
  );
  const showBrandDivider = heroData.showBrandDivider !== false;
  const showMistOverlay = heroData.showMistOverlay !== false;
  const stageBg = String(heroData.stageBackgroundColor || '').trim();
  const bgOverride = heroData.backgroundImageUrl || heroData.imageUrl
    ? resolveAssetUrl(String(heroData.backgroundImageUrl || heroData.imageUrl), rootPrefix, 'images/hero-himalayas.jpg')
    : '';

  const defaultDialCode = String(formData.defaultDialCode || '+977').trim();
  const defaultIso = String(formData.defaultCountryIso || 'np').trim().toLowerCase();
  const destSearchPlaceholder = String(
    destData.searchPlaceholder || formData.destinationSearchPlaceholder || 'Search all treks, peak climbs & tours...'
  ).trim();
  const tabs = Array.isArray(destData.tabs) && destData.tabs.length > 0
    ? destData.tabs
    : [
        { key: 'all', label: 'All' },
        { key: 'trek', label: 'Treks' },
        { key: 'tour', label: 'Tours' },
        { key: 'peak', label: 'Peak Climbing' },
      ];

  const guideSteps = Array.isArray(guideData.steps) && guideData.steps.length > 0
    ? guideData.steps
    : [
        { marker: '1', text: 'Share your travel plans' },
        { marker: '2', text: 'Our trek expert contacts you' },
        { marker: '3', text: 'Receive a tailored itinerary' },
      ];
  const guideTitle = String(guideData.title || guideSec?.heading || "Let's plan your journey").trim();
  const helperLine1 = String(guideData.helperLine1 || 'Need help choosing a trek?').trim();
  const helperLine2 = String(guideData.helperLine2 || 'Our team can guide you.').trim();
  const showGuideArtwork = guideData.showMountainArtwork !== false;
  const showGuideUnderline = guideData.showAccentUnderline !== false;
  const showGuideDivider = guideData.showDivider !== false;
  const enableStepper = formData.enableExactTravelerStepper !== false;
  const stepperDefault = Number(formData.exactStepperDefault) || 2;

  const extraHtml = extraSections.length > 0
    ? '\n\n' + extraSections.map((s) => fallbackRender(s)).join('\n\n')
    : '';

  const stageStyleAttr = stageBg ? ` style="background-color: ${escapeAttr(stageBg)};"` : '';
  const backdropStyleAttr = bgOverride && bgOverride !== `${rootPrefix}images/hero-himalayas.jpg`
    ? ` style="background-image: linear-gradient(180deg, rgba(215, 236, 250, 0.36) 0%, rgba(232, 244, 252, 0.56) 44%, rgba(244, 248, 252, 0.90) 82%, #F4F8FC 100%), url('${escapeAttr(bgOverride)}');"`
    : '';

  const bodyHtml = `<section class="inquiry-hero-stage" aria-labelledby="inquiry-page-title"${stageStyleAttr}>
      <div class="inquiry-mountain-backdrop" aria-hidden="true"${backdropStyleAttr}>
        ${showMistOverlay ? '<div class="inquiry-backdrop-mist"></div>' : ''}
      </div>

      <div class="inquiry-shell">
        <header class="inquiry-heading-wrap">
          <h1 id="inquiry-page-title" class="inquiry-main-title">${escapeHtml(title)}</h1>
          <p class="inquiry-main-subtitle">${escapeHtml(subtitle)}</p>
          ${
            showBrandDivider
              ? `<div class="inquiry-title-divider" aria-hidden="true">
            <span class="inquiry-title-line"></span>
            <span class="inquiry-divider-icon">
              <img src="${escapeAttr(dividerLogo)}" alt="${escapeAttr(heroData.dividerLogoAlt || '')}" class="inquiry-divider-logo" width="36" height="36" decoding="async">
            </span>
            <span class="inquiry-title-line is-right"></span>
          </div>`
              : ''
          }
        </header>

        <div class="inquiry-layout-grid">
          <div class="inquiry-form-card">
            <form id="custom-trip-form" novalidate>
              <div class="inquiry-fields-grid">
                <div class="inquiry-field">
                  <label class="inquiry-label" for="cust-name">${escapeHtml(formData.fullNameLabel || 'Full Name')}</label>
                  <input type="text" id="cust-name" name="full_name" class="inquiry-control" autocomplete="name" data-field-label="Full Name" placeholder="${escapeAttr(formData.fullNamePlaceholder || 'Enter your full name')}" required>
                </div>

                <div class="inquiry-field">
                  <label class="inquiry-label" for="cust-email">${escapeHtml(formData.emailLabel || 'Email Address')}</label>
                  <input type="email" id="cust-email" name="email" class="inquiry-control" autocomplete="email" data-field-label="Email Address" placeholder="${escapeAttr(formData.emailPlaceholder || 'Enter your email address')}" required>
                </div>

                <div class="inquiry-field">
                  <label class="inquiry-label" for="cust-phone">${escapeHtml(formData.phoneLabel || 'WhatsApp / Phone Number')}</label>
                  <div class="inquiry-phone-wrap">
                    <div class="inquiry-code-picker" id="cust-code-picker">
                      <input type="hidden" id="cust-country-code" name="country_code" data-field-label="Country Code" value="${escapeAttr(defaultDialCode)}">
                      <button type="button" class="inquiry-code-trigger" id="cust-code-trigger" aria-haspopup="listbox" aria-expanded="false" aria-label="Select country calling code">
                        <span class="inquiry-code-trigger-left">
                          <span class="inquiry-flag-slot" id="cust-code-flag">
                            <img class="inquiry-flag-img" src="https://flagcdn.com/w40/${escapeAttr(defaultIso)}.png" srcset="https://flagcdn.com/w80/${escapeAttr(defaultIso)}.png 2x" width="22" height="15" alt="" onerror="this.style.display='none';this.parentNode.classList.add('is-fallback');">
                            <span class="inquiry-flag-fallback">${escapeHtml(defaultIso.toUpperCase())}</span>
                          </span>
                          <span id="cust-code-label">${escapeHtml(defaultDialCode)}</span>
                        </span>
                        <svg class="inquiry-code-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
                      </button>
                      <div class="inquiry-code-menu" id="cust-code-menu" role="dialog" aria-label="Country calling codes">
                        <div class="inquiry-code-search-wrap">
                          <input type="search" id="cust-code-search" class="inquiry-code-search" placeholder="Search country or code..." autocomplete="off" data-no-submit>
                        </div>
                        <ul class="inquiry-code-list" id="cust-code-list" role="listbox" aria-label="Country calling code options"></ul>
                      </div>
                    </div>
                    <input type="tel" id="cust-phone" name="phone" class="inquiry-control" autocomplete="tel-national" data-field-label="WhatsApp / Phone Number" placeholder="${escapeAttr(formData.phonePlaceholder || 'Enter phone number')}" required>
                  </div>
                </div>

                <div class="inquiry-field">
                  <label class="inquiry-label" for="cust-country-trigger">${escapeHtml(formData.countryLabel || 'Country')}</label>
                  <div class="inquiry-country-picker" id="cust-country-picker">
                    <input type="text" id="cust-country" name="country" class="inquiry-sr-input" tabindex="-1" aria-hidden="true" data-field-label="Country" required>
                    <button type="button" class="inquiry-country-trigger is-placeholder" id="cust-country-trigger" aria-haspopup="listbox" aria-expanded="false">
                      <span class="inquiry-country-trigger-left" id="cust-country-display">
                        <span>${escapeHtml(formData.countryPlaceholder || 'Select your country')}</span>
                      </span>
                      <svg class="inquiry-country-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
                    </button>
                    <div class="inquiry-country-menu" id="cust-country-menu" role="dialog" aria-label="Countries">
                      <div class="inquiry-code-search-wrap">
                        <input type="search" id="cust-country-search" class="inquiry-code-search" placeholder="${escapeAttr(formData.countrySearchPlaceholder || 'Search country...')}" autocomplete="off" data-no-submit>
                      </div>
                      <ul class="inquiry-code-list" id="cust-country-list" role="listbox" aria-label="Country options"></ul>
                    </div>
                  </div>
                </div>

                <div class="inquiry-field" style="grid-column: 1 / -1;">
                  <label class="inquiry-label" for="cust-dest-trigger">${escapeHtml(formData.destinationLabel || 'Destination / Trip')}</label>
                  <div class="inquiry-dest-picker" id="cust-dest-picker">
                    <input type="text" id="cust-destination" name="destination" class="inquiry-sr-input" tabindex="-1" aria-hidden="true" data-field-label="Destination / Trip" required>
                    <button type="button" class="inquiry-dest-trigger is-placeholder" id="cust-dest-trigger" aria-haspopup="listbox" aria-expanded="false">
                      <span class="inquiry-dest-trigger-left" id="cust-dest-display">
                        <span class="inquiry-dest-trigger-text">${escapeHtml(formData.destinationPlaceholder || 'Select your destination')}</span>
                      </span>
                      <svg class="inquiry-dest-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
                    </button>
                    <div class="inquiry-dest-menu" id="cust-dest-menu" role="dialog" aria-label="Destinations, treks and tours">
                      <div class="inquiry-code-search-wrap">
                        <input type="search" id="cust-dest-search" class="inquiry-code-search" placeholder="${escapeAttr(destSearchPlaceholder)}" autocomplete="off" data-no-submit>
                      </div>
                      <div class="inquiry-dest-tabs" role="tablist" aria-label="Package categories">
                        ${tabs
                          .map(
                            (tab: any, idx: number) =>
                              `<button type="button" class="inquiry-dest-tab${idx === 0 ? ' is-active' : ''}" data-dest-cat="${escapeAttr(tab.key || tab.id || 'all')}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}">${escapeHtml(tab.label || tab.name || '')}</button>`
                          )
                          .join('')}
                      </div>
                      <ul class="inquiry-dest-list" id="cust-dest-list" role="listbox" aria-label="Destination options"></ul>
                    </div>
                  </div>
                </div>

                <div class="inquiry-field">
                  <label class="inquiry-label" for="cust-date-trigger">${escapeHtml(formData.startDateLabel || 'Preferred Start Date')}</label>
                  <div class="inquiry-date-picker" id="cust-date-picker">
                    <input type="hidden" id="cust-start-date" name="preferred_start_date" data-field-label="Preferred Start Date" value="">
                    <input type="text" id="cust-date-trigger" class="inquiry-date-trigger" placeholder="${escapeAttr(formData.startDatePlaceholder || 'Select date')}" autocomplete="off" aria-haspopup="dialog" aria-expanded="false" data-no-submit>
                    <button type="button" id="cust-date-icon-btn" class="inquiry-date-icon-btn" aria-label="Toggle date calendar">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1.5A2.5 2.5 0 0 1 22 6.5v13A2.5 2.5 0 0 1 19.5 22h-15A2.5 2.5 0 0 1 2 19.5v-13A2.5 2.5 0 0 1 4.5 4H6V3a1 1 0 0 1 1-1zm12.5 7H4.5v10.5a.5.5 0 0 0 .5.5h14a.5.5 0 0 0 .5-.5V9zM8 12h3v3H8v-3z"/></svg>
                    </button>
                    <div class="inquiry-date-menu" id="cust-date-menu" role="dialog" aria-label="Choose preferred start date">
                      <div class="inquiry-cal-header">
                        <button type="button" class="inquiry-cal-nav" id="cust-cal-prev" aria-label="Previous month"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg></button>
                        <div class="inquiry-cal-selects">
                          <select id="cust-cal-month" class="inquiry-cal-select" aria-label="Select month" data-no-submit></select>
                          <select id="cust-cal-year" class="inquiry-cal-select" aria-label="Select year" data-no-submit></select>
                        </div>
                        <button type="button" class="inquiry-cal-nav" id="cust-cal-next" aria-label="Next month"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></button>
                      </div>
                      <div class="inquiry-cal-weekdays" aria-hidden="true"><span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span></div>
                      <div class="inquiry-cal-days" id="cust-cal-days"></div>
                      <div class="inquiry-cal-footer">
                        <button type="button" class="inquiry-cal-action is-clear" id="cust-cal-clear">Clear</button>
                        <button type="button" class="inquiry-cal-action is-today" id="cust-cal-today">Today</button>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="inquiry-field">
                  <label class="inquiry-label" for="cust-travelers-trigger">${escapeHtml(formData.travelersLabel || 'Number of Travelers')}</label>
                  <div class="inquiry-opt-picker" id="cust-travelers-picker">
                    <input type="hidden" id="cust-travelers" name="travelers" data-field-label="Number of Travelers" value="">
                    <button type="button" class="inquiry-opt-trigger is-placeholder" id="cust-travelers-trigger" aria-haspopup="listbox" aria-expanded="false">
                      <span class="inquiry-dest-trigger-text" id="cust-travelers-display">${escapeHtml(formData.travelersPlaceholder || 'Select number')}</span>
                      <svg class="inquiry-dest-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
                    </button>
                    <div class="inquiry-opt-menu" id="cust-travelers-menu" role="dialog" aria-label="Number of travelers">
                      <ul class="inquiry-opt-list" id="cust-travelers-list" role="listbox" aria-label="Traveler count presets"></ul>
                      ${
                        enableStepper
                          ? `<div class="inquiry-trav-stepper">
                        <span>${escapeHtml(formData.exactStepperLabel || 'Exact size')}</span>
                        <div class="inquiry-trav-controls">
                          <button type="button" class="inquiry-trav-btn" id="cust-trav-minus" aria-label="Decrease travelers">&minus;</button>
                          <span class="inquiry-trav-num" id="cust-trav-count">${escapeHtml(String(stepperDefault))}</span>
                          <button type="button" class="inquiry-trav-btn" id="cust-trav-plus" aria-label="Increase travelers">+</button>
                          <button type="button" class="inquiry-trav-apply" id="cust-trav-apply">Set</button>
                        </div>
                      </div>`
                          : ''
                      }
                    </div>
                  </div>
                </div>

                <div class="inquiry-field">
                  <label class="inquiry-label" for="cust-duration-trigger">${escapeHtml(formData.durationLabel || 'Trip Duration')}</label>
                  <div class="inquiry-opt-picker" id="cust-duration-picker">
                    <input type="hidden" id="cust-duration" name="trip_duration" data-field-label="Trip Duration" value="">
                    <button type="button" class="inquiry-opt-trigger is-placeholder" id="cust-duration-trigger" aria-haspopup="listbox" aria-expanded="false">
                      <span class="inquiry-dest-trigger-text" id="cust-duration-display">${escapeHtml(formData.durationPlaceholder || 'Select duration')}</span>
                      <svg class="inquiry-dest-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
                    </button>
                    <div class="inquiry-opt-menu" id="cust-duration-menu" role="dialog" aria-label="Trip duration">
                      <ul class="inquiry-opt-list" id="cust-duration-list" role="listbox" aria-label="Trip duration options"></ul>
                    </div>
                  </div>
                </div>

                <div class="inquiry-field">
                  <label class="inquiry-label" for="cust-budget-trigger">${escapeHtml(formData.budgetLabel || 'Budget per Person')}</label>
                  <div class="inquiry-opt-picker" id="cust-budget-picker">
                    <input type="hidden" id="cust-budget" name="budget_per_person" data-field-label="Budget per Person" value="">
                    <button type="button" class="inquiry-opt-trigger is-placeholder" id="cust-budget-trigger" aria-haspopup="listbox" aria-expanded="false">
                      <span class="inquiry-dest-trigger-text" id="cust-budget-display">${escapeHtml(formData.budgetPlaceholder || 'Select budget range')}</span>
                      <svg class="inquiry-dest-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
                    </button>
                    <div class="inquiry-opt-menu" id="cust-budget-menu" role="dialog" aria-label="Budget per person">
                      <ul class="inquiry-opt-list" id="cust-budget-list" role="listbox" aria-label="Budget range options"></ul>
                    </div>
                  </div>
                </div>
              </div>

              <div class="inquiry-field inquiry-field-full">
                <label class="inquiry-label" for="cust-notes">${escapeHtml(formData.messageLabel || 'Message / Special Requirements')}</label>
                <textarea id="cust-notes" name="message" class="inquiry-control inquiry-textarea" rows="${Number(formData.messageRows) || 3}" data-field-label="Message / Special Requirements" placeholder="${escapeAttr(formData.messagePlaceholder || 'Tell us more about your trip...')}"></textarea>
              </div>

              <button type="submit" class="inquiry-submit-btn">${escapeHtml(formData.submitButtonLabel || 'SEND MY INQUIRY')}</button>

              <p class="inquiry-privacy-note">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17 10h-1V7a4 4 0 0 0-8 0v3H7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zm-7-3a2 2 0 1 1 4 0v3h-4V7z"/></svg>
                <span>${escapeHtml(formData.privacyNote || 'Your details are only used to respond to your inquiry.')}</span>
              </p>
            </form>
          </div>

          <aside class="inquiry-guide-card" aria-label="How planning works">
            <h2 class="inquiry-guide-title">${escapeHtml(guideTitle)}</h2>
            ${showGuideUnderline ? '<div class="inquiry-guide-underline" aria-hidden="true"></div>' : ''}

            <ol class="inquiry-steps-list">
              ${guideSteps
                .map(
                  (s: any, i: number) => `<li class="inquiry-step-item">
                <span class="inquiry-step-badge">${escapeHtml(s.marker || String(i + 1))}</span>
                <span>${escapeHtml(s.text || s.title || '')}</span>
              </li>`
                )
                .join('\n              ')}
            </ol>

            ${showGuideDivider ? '<div class="inquiry-guide-divider" aria-hidden="true"></div>' : ''}

            <p class="inquiry-guide-helper">
              ${escapeHtml(helperLine1)}<br>
              ${escapeHtml(helperLine2)}
            </p>

            ${
              guideData.showQuickContacts
                ? `<div style="display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; margin-top: 16px; position: relative; z-index: 2;">
              ${guideData.whatsappUrl ? `<a href="${escapeAttr(guideData.whatsappUrl)}" target="_blank" rel="noopener" style="padding: 6px 14px; border-radius: 999px; background: #FFFFFF; border: 1px solid #BFD7E6; color: #0F375D; font-size: 0.84rem; font-weight: 700; text-decoration: none;">${escapeHtml(guideData.whatsappLabel || 'Chat on WhatsApp')}</a>` : ''}
              ${guideData.emailUrl ? `<a href="${escapeAttr(guideData.emailUrl)}" style="padding: 6px 14px; border-radius: 999px; background: #FFFFFF; border: 1px solid #BFD7E6; color: #0F375D; font-size: 0.84rem; font-weight: 700; text-decoration: none;">${escapeHtml(guideData.emailLabel || 'Email Us')}</a>` : ''}
            </div>`
                : ''
            }

            ${showGuideArtwork ? GUIDE_MOUNTAIN_SVG : ''}
          </aside>
        </div>
      </div>
    </section>${extraHtml}`;

  return { bodyHtml };
}
