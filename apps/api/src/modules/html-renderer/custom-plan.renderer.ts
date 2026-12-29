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
