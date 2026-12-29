/**
 * Dedicated HTML renderer for all 9 structured Terms & Conditions page sections
 * (`layoutStyle: 'terms_*'`) used when previewing/rendering `terms-and-conditions` from CMS.
 * Mirrors `terms-and-conditions.html` visual styling and semantic markup 1-to-1.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

const OVERLAY_GRADIENTS: Record<string, string> = {
  deep: 'linear-gradient(rgba(15, 23, 42, 0.88), rgba(15, 23, 42, 0.94))',
  balanced: 'linear-gradient(rgba(15, 23, 42, 0.72), rgba(15, 23, 42, 0.84))',
  light: 'linear-gradient(rgba(15, 23, 42, 0.56), rgba(15, 23, 42, 0.72))',
};

const TONE_BORDER_COLORS: Record<string, string> = {
  emerald: '#10b981',
  red: '#ef4444',
  blue: '#3b82f6',
  amber: '#f59e0b',
};

function renderTermsSvgIcon(icon: string): string {
  const base =
    'width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;" aria-hidden="true"';
  switch (icon) {
    case 'credit_card':
      return `<svg ${base}><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`;
    case 'x_circle':
      return `<svg ${base}><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
    case 'shield':
      return `<svg ${base}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
    case 'cloud':
      return `<svg ${base}><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`;
    case 'heart':
      return `<svg ${base}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
    case 'globe':
      return `<svg ${base}><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`;
    case 'landmark':
      return `<svg ${base}><path d="M3 21h18"/><path d="M5 21V7l8-4 8 4v14"/><path d="M9 10a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2"/></svg>`;
    case 'alert_triangle':
      return `<svg ${base}><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    case 'check_circle':
      return `<svg ${base}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
    case 'file_text':
    default:
      return `<svg ${base}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;
  }
}

function renderHighlightBox(
  tone: string,
  title: string,
  body: string,
  escapeHtml: (val: unknown) => string
): string {
  const borderColor = TONE_BORDER_COLORS[tone] || '#10b981';
  return `<div class="terms-highlight-box" style="background: #f8fafc; border-left: 4px solid ${borderColor}; padding: 20px; border-radius: 0 12px 12px 0; margin: 20px 0;">
    <p style="margin: 0; font-size: 0.98rem; color: #334155; line-height: 1.75;">${
      title ? `<strong>${escapeHtml(title)}</strong> ` : ''
    }${escapeHtml(body)}</p>
  </div>`;
}

function renderCardShell(anchorId: string, innerHtml: string, escapeAttr: (val: unknown) => string): string {
  const idAttr = anchorId ? ` id="${escapeAttr(anchorId)}"` : '';
  return `<section${idAttr} style="max-width: 920px; margin: 0 auto; padding: 0 20px;">
    <div class="terms-card" style="background: #ffffff; border: 1px solid var(--color-neutral-200, #e2e8f0); border-radius: 16px; padding: 40px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04); margin-bottom: 36px;">
      ${innerHtml}
    </div>
  </section>`;
}

export function renderTermsConditionsStructuredSection(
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
  if (!style.startsWith('terms_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const anchorId = String(data.anchorId || section.sectionKey || '').trim();

  switch (style) {
    case 'terms_hero_showcase': {
      const title = String(data.title || section.heading || 'Terms & Conditions');
      const subtitle = String(data.subtitle || section.subheading || '');
      const showLastUpdated = data.showLastUpdated !== false;
      const lastUpdatedLabel = String(data.lastUpdatedLabel || 'Last Updated:');
      const lastUpdatedDate = String(data.lastUpdatedDate || 'August 2026');
      const gradient = OVERLAY_GRADIENTS[String(data.overlayStrength || 'deep')] || OVERLAY_GRADIENTS.deep;
      const rawBg = String(data.backgroundImageUrl || data.imageUrl || '').trim();
      const bgUrl = rawBg
        ? resolveAssetUrl(rawBg, rootPrefix, '')
        : 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80';

      return `<section id="${escapeAttr(section.sectionKey || 'hero')}" class="terms-hero" style="background: ${gradient}, url('${escapeAttr(bgUrl)}') center/cover no-repeat; color: #ffffff; padding: 100px 0 60px; text-align: center; margin-bottom: 48px;">
        <div class="container">
          <h1 style="font-size: 2.75rem; font-weight: 800; margin-bottom: 16px; color: #ffffff;">${escapeHtml(title)}</h1>
          ${
            subtitle
              ? `<p style="font-size: 1.15rem; color: #e2e8f0; max-width: 680px; margin: 0 auto 12px; line-height: 1.65;">${escapeHtml(subtitle)}</p>`
              : ''
          }
          ${
            showLastUpdated
              ? `<p style="font-size: 0.88rem; color: #10b981; font-weight: 600; margin: 0;">${escapeHtml(lastUpdatedLabel)} ${escapeHtml(lastUpdatedDate)}</p>`
              : ''
          }
        </div>
      </section>`;
    }

    case 'terms_contract_card': {
      const title = String(data.title || section.heading || 'Contract Agreement');
      const paragraphs: string[] = Array.isArray(data.paragraphs)
        ? data.paragraphs.map((p: unknown) => String(p || '').trim()).filter(Boolean)
        : [];
      const iconSvg = renderTermsSvgIcon(String(data.icon || 'file_text'));
      const parasHtml = paragraphs
        .map(
          (p) =>
            `<p style="color: #475569; font-size: 1.02rem; line-height: 1.75; margin-bottom: 16px;">${escapeHtml(p)}</p>`
        )
        .join('\n');
      const highlightHtml =
        data.showHighlightBox !== false && (data.highlightTitle || data.highlightBody)
          ? renderHighlightBox(
              String(data.highlightTone || 'emerald'),
              String(data.highlightTitle || ''),
              String(data.highlightBody || ''),
              escapeHtml
            )
          : '';

      return renderCardShell(
        anchorId,
        `<h2 style="font-size: 1.5rem; font-weight: 700; color: #0f172a; margin: 0 0 16px; display: flex; align-items: center; gap: 12px;">${iconSvg}<span>${escapeHtml(title)}</span></h2>
        ${parasHtml}
        ${highlightHtml}`,
        escapeAttr
      );
    }

    case 'terms_bullet_card': {
      const title = String(data.title || section.heading || '');
      const intro = String(data.introParagraph || data.body || section.subheading || '').trim();
      const inlineEmail = String(data.inlineEmailAddress || '').trim();
      const iconSvg = renderTermsSvgIcon(String(data.icon || 'credit_card'));

      let introHtml = '';
      if (intro) {
        if (inlineEmail && intro.includes(inlineEmail)) {
          const idx = intro.indexOf(inlineEmail);
          const before = escapeHtml(intro.slice(0, idx));
          const after = escapeHtml(intro.slice(idx + inlineEmail.length));
          const link = `<a href="mailto:${escapeAttr(inlineEmail)}" style="color: #10b981; font-weight: 600;">${escapeHtml(inlineEmail)}</a>`;
          introHtml = `<p style="color: #475569; font-size: 1.02rem; line-height: 1.75; margin-bottom: 16px;">${before}${link}${after}</p>`;
        } else {
          introHtml = `<p style="color: #475569; font-size: 1.02rem; line-height: 1.75; margin-bottom: 16px;">${escapeHtml(intro)}</p>`;
        }
      }

      const bulletItems = Array.isArray(data.bulletItems) ? data.bulletItems : [];
      const bulletsHtml = bulletItems.length
        ? `<ul style="color: #475569; font-size: 1.02rem; line-height: 1.75; margin: 0 0 16px; padding-left: 24px;">
            ${bulletItems
              .map((item: any) => {
                const lbl = String(item?.label || '').trim().replace(/:$/, '');
                const desc = String(item?.description || '').trim();
                return `<li style="margin-bottom: 10px;">${
                  lbl ? `<strong>${escapeHtml(lbl)}:</strong> ` : ''
                }${escapeHtml(desc)}</li>`;
              })
              .join('\n')}
          </ul>`
        : '';

      const highlightHtml =
        data.showHighlightBox && (data.highlightTitle || data.highlightBody)
          ? renderHighlightBox(
              String(data.highlightTone || 'emerald'),
              String(data.highlightTitle || ''),
              String(data.highlightBody || ''),
              escapeHtml
            )
          : '';

      return renderCardShell(
        anchorId,
        `<h2 style="font-size: 1.5rem; font-weight: 700; color: #0f172a; margin: 0 0 16px; display: flex; align-items: center; gap: 12px;">${iconSvg}<span>${escapeHtml(title)}</span></h2>
        ${introHtml}
        ${bulletsHtml}
        ${highlightHtml}`,
        escapeAttr
      );
    }

    case 'terms_narrative_card': {
      const title = String(data.title || section.heading || '');
      const iconSvg = renderTermsSvgIcon(String(data.icon || 'shield'));
      const paragraphs: string[] = Array.isArray(data.paragraphs)
        ? data.paragraphs.map((p: unknown) => String(p || '').trim()).filter(Boolean)
        : [];
      const closingParagraphs: string[] = Array.isArray(data.closingParagraphs)
        ? data.closingParagraphs.map((p: unknown) => String(p || '').trim()).filter(Boolean)
        : [];

      const parasHtml = paragraphs
        .map(
          (p) =>
            `<p style="color: #475569; font-size: 1.02rem; line-height: 1.75; margin-bottom: 16px;">${escapeHtml(p)}</p>`
        )
        .join('\n');

      const highlightHtml =
        data.showHighlightBox && (data.highlightTitle || data.highlightBody)
          ? renderHighlightBox(
              String(data.highlightTone || 'red'),
              String(data.highlightTitle || ''),
              String(data.highlightBody || ''),
              escapeHtml
            )
          : '';

      const closingHtml = closingParagraphs
        .map(
          (p) =>
            `<p style="color: #475569; font-size: 1.02rem; line-height: 1.75; margin-bottom: 16px;">${escapeHtml(p)}</p>`
        )
        .join('\n');

      return renderCardShell(
        anchorId,
        `<h2 style="font-size: 1.5rem; font-weight: 700; color: #0f172a; margin: 0 0 16px; display: flex; align-items: center; gap: 12px;">${iconSvg}<span>${escapeHtml(title)}</span></h2>
        ${parasHtml}
        ${highlightHtml}
        ${closingHtml}`,
        escapeAttr
      );
    }

    case 'terms_governing_law_contact': {
      const title = String(data.title || section.heading || '7. Governing Law & Dispute Resolution');
      const iconSvg = renderTermsSvgIcon(String(data.icon || 'landmark'));
      const paragraphs: string[] = Array.isArray(data.paragraphs)
        ? data.paragraphs.map((p: unknown) => String(p || '').trim()).filter(Boolean)
        : [];
      const parasHtml = paragraphs
        .map(
          (p) =>
            `<p style="color: #475569; font-size: 1.02rem; line-height: 1.75; margin-bottom: 16px;">${escapeHtml(p)}</p>`
        )
        .join('\n');

      const borderColor = TONE_BORDER_COLORS[String(data.contactBoxTone || 'blue')] || '#3b82f6';
      const boxTitle = String(data.contactBoxTitle || 'Contact Operations Team:');
      const emailLabel = String(data.emailLabel || 'Email:');
      const emailAddress = String(data.emailAddress || 'info@namastehikingtrek.com');
      const phoneLabel = String(data.phoneLabel || 'WhatsApp / Phone:');
      const phoneDisplay = String(data.phoneDisplay || '+977 984-9009919');
      const phoneUrl = String(data.phoneUrl || 'https://wa.me/9779849009919');
      const officeLabel = String(data.officeLabel || 'Head Office:');
      const officeAddress = String(
        data.officeAddress || 'Ekata Basti Marg, Nayabazar (KMC-16), Kathmandu, Nepal'
      );

      return renderCardShell(
        anchorId,
        `<h2 style="font-size: 1.5rem; font-weight: 700; color: #0f172a; margin: 0 0 16px; display: flex; align-items: center; gap: 12px;">${iconSvg}<span>${escapeHtml(title)}</span></h2>
        ${parasHtml}
        <div class="terms-highlight-box" style="background: #f8fafc; border-left: 4px solid ${borderColor}; padding: 20px; border-radius: 0 12px 12px 0; margin: 20px 0;">
          <p style="margin: 0; font-size: 0.98rem; color: #334155; line-height: 1.75;">
            <strong>${escapeHtml(boxTitle)}</strong><br>
            ${escapeHtml(emailLabel)} <a href="mailto:${escapeAttr(emailAddress)}" style="color: #3b82f6; font-weight: 600;">${escapeHtml(emailAddress)}</a><br>
            ${escapeHtml(phoneLabel)} <a href="${escapeAttr(phoneUrl)}" style="color: #10b981; font-weight: 600;">${escapeHtml(phoneDisplay)}</a><br>
            ${escapeHtml(officeLabel)} ${escapeHtml(officeAddress)}
          </p>
        </div>`,
        escapeAttr
      );
    }

    default:
      return null;
  }
}
