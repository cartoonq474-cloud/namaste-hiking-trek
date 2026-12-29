/**
 * Dedicated HTML renderer for all 9 structured `/privacy-policy` sections
 * (`layoutStyle: 'privacy_*'`) mirroring `privacy-policy.html`.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

const PRIVACY_SVG_ICONS: Record<string, string> = {
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  file_text:
    '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>',
  layers:
    '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  credit_card:
    '<rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>',
  users:
    '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  camera:
    '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  help_circle:
    '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  globe:
    '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
};

const CALLOUT_BORDER_COLORS: Record<string, string> = {
  emerald: '#10b981',
  blue: '#3b82f6',
  amber: '#f59e0b',
};

const HERO_OVERLAYS: Record<string, string> = {
  deep: 'linear-gradient(rgba(15, 23, 42, 0.88), rgba(15, 23, 42, 0.94))',
  balanced: 'linear-gradient(rgba(15, 23, 42, 0.78), rgba(15, 23, 42, 0.88))',
  light: 'linear-gradient(rgba(15, 23, 42, 0.64), rgba(15, 23, 42, 0.78))',
};

function renderIconSvg(iconKey: string): string {
  const inner = PRIVACY_SVG_ICONS[iconKey] || PRIVACY_SVG_ICONS.shield;
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;">${inner}</svg>`;
}

function renderHighlightBox(
  data: Record<string, any>,
  escapeHtml: (val: unknown) => string
): string {
  if (!data.showHighlightBox) return '';
  const title = String(data.highlightTitle || '').trim();
  const body = String(data.highlightBody || '').trim();
  if (!title && !body) return '';
  const borderColor = CALLOUT_BORDER_COLORS[String(data.highlightTone || 'emerald')] || '#10b981';
  return `<div class="privacy-highlight-box" style="background: #f8fafc; border-left: 4px solid ${borderColor}; padding: 20px; border-radius: 0 12px 12px 0; margin: 20px 0 0;">
    <p style="margin: 0; font-size: 0.98rem; color: #334155; line-height: 1.75;">${title ? `<strong>${escapeHtml(title)}</strong> ` : ''}${escapeHtml(body)}</p>
  </div>`;
}

function wrapPrivacyCard(secId: string, innerHtml: string): string {
  return `<section id="${secId}" style="max-width: 920px; margin: 0 auto; padding: 0 20px;">
    <div class="privacy-card" style="background: #ffffff; border: 1px solid var(--color-neutral-200, #e2e8f0); border-radius: 16px; padding: 40px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04); margin: 32px 0;">
      ${innerHtml}
    </div>
  </section>`;
}

export function renderPrivacyPolicyStructuredSection(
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
  if (!style.startsWith('privacy_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const secId = escapeAttr(section.sectionKey || style);

  switch (style) {
    case 'privacy_hero_showcase': {
      const title = String(data.title || section.heading || 'Privacy Policy').trim();
      const subtitle = String(data.subtitle || section.subheading || '').trim();
      const showLastUpdated = data.showLastUpdated !== false;
      const lastUpdatedLabel = String(data.lastUpdatedLabel || 'Last Updated:').trim();
      const lastUpdatedDate = String(data.lastUpdatedDate || 'August 2026').trim();
      const overlay = HERO_OVERLAYS[String(data.overlayStrength || 'deep')] || HERO_OVERLAYS.deep;
      const rawBg = String(
        data.backgroundImageUrl ||
          data.imageUrl ||
          'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80'
      ).trim();
      const bg = resolveAssetUrl(rawBg, rootPrefix, rawBg);

      return `<section id="${secId}" class="privacy-hero" style="background: ${overlay}, url('${escapeAttr(bg)}') center/cover no-repeat; color: #ffffff; padding: 100px 0 60px; text-align: center;">
        <div class="container">
          <h1 style="font-size: 2.75rem; font-weight: 800; margin-bottom: 16px; color: #ffffff;">${escapeHtml(title)}</h1>
          ${
            subtitle
              ? `<p style="font-size: 1.15rem; color: #e2e8f0; max-width: 680px; margin: 0 auto 12px;">${escapeHtml(subtitle)}</p>`
              : ''
          }
          ${
            showLastUpdated
              ? `<p style="font-size: 0.88rem; color: #10b981; font-weight: 600;">${escapeHtml(lastUpdatedLabel)} ${escapeHtml(lastUpdatedDate)}</p>`
              : ''
          }
        </div>
      </section>`;
    }

    case 'privacy_commitment_card':
    case 'privacy_narrative_card': {
      const iconKey = String(
        data.icon || (style === 'privacy_commitment_card' ? 'shield' : 'activity')
      );
      const title = String(data.title || section.heading || '').trim();
      const paragraphs: string[] = Array.isArray(data.paragraphs)
        ? data.paragraphs.map((p: unknown) => String(p || '').trim()).filter(Boolean)
        : String(data.body || section.subheading || '')
            .split(/\n{2,}/)
            .map((p) => p.trim())
            .filter(Boolean);

      const parasHtml = paragraphs
        .map(
          (p) =>
            `<p style="color: #475569; font-size: 1.02rem; line-height: 1.75; margin-bottom: 16px;">${escapeHtml(p)}</p>`
        )
        .join('\n');

      return wrapPrivacyCard(
        secId,
        `<h2 style="font-size: 1.5rem; font-weight: 700; color: #0f172a; margin-bottom: 16px; display: flex; align-items: center; gap: 12px;">
          ${renderIconSvg(iconKey)}
          ${escapeHtml(title)}
        </h2>
        ${parasHtml}
        ${renderHighlightBox(data, escapeHtml)}`
      );
    }

    case 'privacy_bullet_card': {
      const iconKey = String(data.icon || 'file_text');
      const title = String(data.title || section.heading || '').trim();
      const intro = String(data.introParagraph || data.body || section.subheading || '').trim();
      const bulletItems = Array.isArray(data.bulletItems) ? data.bulletItems : [];

      const bulletsHtml = bulletItems.length
        ? `<ul style="color: #475569; font-size: 1.02rem; line-height: 1.75; margin-bottom: 16px; padding-left: 24px;">
            ${bulletItems
              .map((b: any) => {
                const label = String(b?.label || '').trim();
                const desc = String(b?.description || '').trim();
                return `<li style="margin-bottom: 10px;">${label ? `<strong>${escapeHtml(label)}:</strong> ` : ''}${escapeHtml(desc)}</li>`;
              })
              .join('\n')}
          </ul>`
        : '';

      return wrapPrivacyCard(
        secId,
        `<h2 style="font-size: 1.5rem; font-weight: 700; color: #0f172a; margin-bottom: 16px; display: flex; align-items: center; gap: 12px;">
          ${renderIconSvg(iconKey)}
          ${escapeHtml(title)}
        </h2>
        ${intro ? `<p style="color: #475569; font-size: 1.02rem; line-height: 1.75; margin-bottom: 16px;">${escapeHtml(intro)}</p>` : ''}
        ${bulletsHtml}
        ${renderHighlightBox(data, escapeHtml)}`
      );
    }

    case 'privacy_rights_contact': {
      const iconKey = String(data.icon || 'help_circle');
      const title = String(data.title || section.heading || '7. Your Rights & Data Enquiries').trim();
      const paragraphs: string[] = Array.isArray(data.paragraphs)
        ? data.paragraphs.map((p: unknown) => String(p || '').trim()).filter(Boolean)
        : [String(section.subheading || '').trim()].filter(Boolean);

      const borderColor =
        CALLOUT_BORDER_COLORS[String(data.officerBoxTone || 'blue')] || '#3b82f6';
      const officerBoxTitle = String(data.officerBoxTitle || 'Contact Our Privacy Officer:').trim();
      const emailLabel = String(data.emailLabel || 'Email:').trim();
      const emailAddress = String(data.emailAddress || data.email || 'info@namastehikingtrek.com').trim();
      const phoneLabel = String(data.phoneLabel || 'WhatsApp / Phone:').trim();
      const phoneDisplay = String(data.phoneDisplay || data.phone || '+977 984-9009919').trim();
      const phoneUrl = String(data.phoneUrl || 'https://wa.me/9779849009919').trim();
      const officeLabel = String(data.officeLabel || 'Office:').trim();
      const officeAddress = String(
        data.officeAddress || data.address || 'Ekata Basti Marg, Nayabazar (KMC-16), Kathmandu, Nepal'
      ).trim();

      const parasHtml = paragraphs
        .map(
          (p) =>
            `<p style="color: #475569; font-size: 1.02rem; line-height: 1.75; margin-bottom: 16px;">${escapeHtml(p)}</p>`
        )
        .join('\n');

      return wrapPrivacyCard(
        secId,
        `<h2 style="font-size: 1.5rem; font-weight: 700; color: #0f172a; margin-bottom: 16px; display: flex; align-items: center; gap: 12px;">
          ${renderIconSvg(iconKey)}
          ${escapeHtml(title)}
        </h2>
        ${parasHtml}
        <div class="privacy-highlight-box" style="background: #f8fafc; border-left: 4px solid ${borderColor}; padding: 20px; border-radius: 0 12px 12px 0; margin: 20px 0 0;">
          <p style="margin: 0; font-size: 0.98rem; color: #334155; line-height: 1.75;">
            <strong>${escapeHtml(officerBoxTitle)}</strong><br>
            ${escapeHtml(emailLabel)} <a href="mailto:${escapeAttr(emailAddress)}" style="color: #3b82f6; font-weight: 600;">${escapeHtml(emailAddress)}</a><br>
            ${escapeHtml(phoneLabel)} <a href="${escapeAttr(phoneUrl)}" style="color: #10b981; font-weight: 600;">${escapeHtml(phoneDisplay)}</a><br>
            ${escapeHtml(officeLabel)} ${escapeHtml(officeAddress)}
          </p>
        </div>`
      );
    }

    default:
      return null;
  }
}
