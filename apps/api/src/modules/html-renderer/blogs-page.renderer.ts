/**
 * Dedicated HTML renderer for the 4 structured /blogs hub page sections
 * (`layoutStyle: 'blogs_*'`) used when previewing/rendering `blogs` from CMS.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

const NEWSLETTER_THEME_BG: Record<string, string> = {
  navy: 'var(--color-primary-dark, #071D36)',
  midnight: 'linear-gradient(135deg, #071D36 0%, #0C2B4E 100%)',
  emerald: 'linear-gradient(135deg, #064E3B 0%, #047857 100%)',
};

export function renderBlogsPageStructuredSection(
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
  if (!style.startsWith('blogs_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const secId = escapeAttr(section.sectionKey || style);

  switch (style) {
    case 'blogs_hero_showcase': {
      const bg = resolveAssetUrl(
        String(data.backgroundImageUrl || data.imageUrl || 'images/himalayan-bg.jpg'),
        rootPrefix,
        'images/himalayan-bg.jpg'
      );
      const titlePrefix = String(data.titlePrefix || section.heading || 'Himalayan Trekking Blog &').trim();
      const titleHighlight = String(data.titleHighlight || '').trim();
      const description = String(data.description || section.subheading || '').trim();
      const primaryLabel = String(data.primaryCtaLabel || data.ctaLabel || '').trim();
      const primaryUrl = String(data.primaryCtaUrl || data.ctaUrl || '#featured-guide').trim();
      const secondaryLabel = String(data.secondaryCtaLabel || '').trim();
      const secondaryUrl = String(data.secondaryCtaUrl || '#latest-articles').trim();
      const showGlow = data.showEmeraldGlow !== false;

      return `<section id="${secId}" class="blogs-hero" style="position: relative; background: linear-gradient(125deg, rgba(7, 29, 54, 0.90) 0%, rgba(12, 43, 78, 0.84) 55%, rgba(7, 29, 54, 0.94) 100%), url('${escapeAttr(bg)}') center/cover no-repeat; color: #FFFFFF; padding: clamp(64px, 9vh, 96px) 0; overflow: hidden;${showGlow ? ' border-bottom: 1px solid rgba(110, 231, 183, 0.35);' : ''}">
        <div class="container" style="position: relative; z-index: 2; max-width: 1240px;">
          <div class="blogs-hero-inner" style="max-width: 1120px; margin: 0 auto; text-align: center;">
            <h1 class="blogs-hero-title" style="font-family: var(--font-heading); font-size: clamp(1.65rem, 3.4vw, 3.1rem); font-weight: 800; line-height: 1.15; letter-spacing: -0.025em; color: #FFFFFF; margin: 0 0 16px 0;">
              ${escapeHtml(titlePrefix)}${titleHighlight ? ` <span style="color: var(--color-brand-emerald-light, #6EE7B7);">${escapeHtml(titleHighlight)}</span>` : ''}
            </h1>
            ${
              description
                ? `<p class="blogs-hero-desc" style="font-size: clamp(1rem, 1.35vw, 1.15rem); line-height: 1.68; color: #E2E8F0; max-width: 680px; margin: 0 auto 28px auto;">${escapeHtml(description)}</p>`
                : ''
            }
            ${
              primaryLabel || secondaryLabel
                ? `<div class="blogs-hero-actions" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px;">
                    ${
                      primaryLabel
                        ? `<a href="${escapeAttr(primaryUrl)}" class="blogs-hero-btn-primary" style="display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 13px 26px; border-radius: 9999px; background: linear-gradient(135deg, #059669, #047857); color: #FFFFFF; font-weight: 700; font-size: 0.95rem; text-decoration: none;"><span>${escapeHtml(primaryLabel)}</span> <span aria-hidden="true">&rarr;</span></a>`
                        : ''
                    }
                    ${
                      secondaryLabel
                        ? `<a href="${escapeAttr(secondaryUrl)}" class="blogs-hero-btn-glass" style="display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 24px; border-radius: 9999px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.28); color: #FFFFFF; font-weight: 600; font-size: 0.95rem; text-decoration: none;"><span>${escapeHtml(secondaryLabel)}</span> <span aria-hidden="true">&darr;</span></a>`
                        : ''
                    }
                  </div>`
                : ''
            }
          </div>
        </div>
      </section>`;
    }

    case 'blogs_featured_guide': {
      const title = String(data.title || section.heading || '').trim();
      const excerpt = String(data.excerpt || section.subheading || '').trim();
      const authorName = String(data.authorName || '').trim();
      const updatedLabel = String(data.updatedLabel || '').trim();
      const byline = [authorName ? `By ${authorName}` : '', updatedLabel].filter(Boolean).join(' · ');
      const img = resolveAssetUrl(
        String(data.imageUrl || 'images/hero-himalayas.jpg'),
        rootPrefix,
        'images/hero-himalayas.jpg'
      );
      const alt = String(data.imageAlt || title).trim();
      const pos = String(data.imageObjectPosition || 'center').trim();
      const ctaLabel = String(data.ctaLabel || 'Read Full Guide →').trim();
      const ctaUrl = String(data.ctaUrl || 'blogs').trim();

      return `<section id="${secId}" class="section-padding" style="padding-bottom: 40px;">
        <div class="container">
          <div class="card" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 30px; overflow: hidden; padding: 0;">
            <div style="height: 100%; min-height: 320px; max-height: 400px; overflow: hidden;">
              <img src="${escapeAttr(img)}" alt="${escapeAttr(alt)}" style="width: 100%; height: 100%; object-fit: cover; object-position: ${escapeAttr(pos)};">
            </div>
            <div style="padding: 36px 32px; display: flex; flex-direction: column; justify-content: center;">
              <h2 style="font-size: 1.8rem; margin-bottom: 12px; color: var(--color-primary-navy);">${escapeHtml(title)}</h2>
              ${excerpt ? `<p style="color: var(--color-neutral-600); font-size: 0.95rem; margin-bottom: 12px;">${escapeHtml(excerpt)}</p>` : ''}
              ${byline ? `<p style="color: var(--color-neutral-500); font-size: 0.84rem; font-weight: 600; margin-bottom: 20px;">${escapeHtml(byline)}</p>` : ''}
              <div>
                <a href="${escapeAttr(ctaUrl)}" class="btn btn-primary" style="padding: 10px 22px;">${escapeHtml(ctaLabel)}</a>
              </div>
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'blogs_articles_grid': {
      const heading = String(data.heading || section.heading || 'Latest Travel Articles').trim();
      const subheading = String(data.subheading || section.subheading || '').trim();
      const columns = data.columns === 2 ? 2 : 3;
      const enableSync = data.enableCmsLiveSync !== false;
      const articles = Array.isArray(data.articles)
        ? data.articles
        : Array.isArray(data.items)
          ? data.items
          : [];

      const cardsHtml = articles
        .map((a: any) => {
          const img = resolveAssetUrl(
            String(a.imageUrl || 'images/hero-himalayas.jpg'),
            rootPrefix,
            'images/hero-himalayas.jpg'
          );
          const category = String(a.category || a.badge || 'Travel Guide').trim();
          const title = String(a.title || '').trim();
          const excerpt = String(a.excerpt || a.description || '').trim();
          const linkLabel = String(a.linkLabel || 'Read Guide →').trim();
          const linkUrl = String(a.linkUrl || 'blogs').trim();
          const alt = String(a.imageAlt || title).trim();

          return `<div class="card">
            <div style="height: 180px; overflow: hidden;">
              <img src="${escapeAttr(img)}" alt="${escapeAttr(alt)}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
            <div style="padding: 24px;">
              <span style="font-size: 0.8rem; color: var(--color-copper-orange); font-weight: 700; text-transform: uppercase;">${escapeHtml(category)}</span>
              <h3 style="font-size: 1.2rem; margin: 6px 0 10px 0;">${escapeHtml(title)}</h3>
              ${excerpt ? `<p style="font-size: 0.88rem; color: var(--color-neutral-600); margin-bottom: 16px;">${escapeHtml(excerpt)}</p>` : ''}
              <a href="${escapeAttr(linkUrl)}" style="color: var(--color-copper-orange); font-weight: 700; font-size: 0.9rem;">${escapeHtml(linkLabel)}</a>
            </div>
          </div>`;
        })
        .join('\n');

      return `<section id="${secId}" class="section-padding" style="padding-top: 20px;">
        <div class="container">
          <h2 class="section-title" style="font-size: 1.8rem; margin-bottom: ${subheading ? '10px' : '30px'};">${escapeHtml(heading)}</h2>
          ${subheading ? `<p style="color: var(--color-neutral-600); margin-bottom: 28px; max-width: 720px;">${escapeHtml(subheading)}</p>` : ''}
          <div class="grid ${columns === 2 ? 'grid-2' : 'grid-3'}"${enableSync ? ' id="blogs-container"' : ''}>
            ${cardsHtml}
          </div>
        </div>
      </section>`;
    }

    case 'blogs_newsletter_cta': {
      const heading = String(
        data.heading || section.heading || 'Subscribe to Himalayan Travel Updates'
      ).trim();
      const description = String(
        data.description || data.body || section.subheading || ''
      ).trim();
      const placeholder = String(data.inputPlaceholder || 'Enter your email address').trim();
      const fieldLabel = String(data.fieldLabel || 'Email Address').trim();
      const buttonLabel = String(data.buttonLabel || data.ctaLabel || 'Subscribe').trim();
      const formId = String(data.formId || 'blog-newsletter-form').trim();
      const themeKey = String(data.theme || 'navy');
      const bg = NEWSLETTER_THEME_BG[themeKey] || NEWSLETTER_THEME_BG.navy;

      return `<section id="${secId}" style="background: ${bg}; color: white; padding: 60px 0; text-align: center;">
        <div class="container">
          <h2 style="font-size: 1.8rem; color: white; margin-bottom: 10px;">${escapeHtml(heading)}</h2>
          ${description ? `<p style="color: var(--color-neutral-300); max-width: 600px; margin: 0 auto 24px auto;">${escapeHtml(description)}</p>` : ''}
          <form id="${escapeAttr(formId)}" style="display: flex; justify-content: center; gap: 12px; max-width: 500px; margin: 0 auto; flex-wrap: wrap;">
            <input type="email" name="email" data-field-label="${escapeAttr(fieldLabel)}" placeholder="${escapeAttr(placeholder)}" class="form-input" style="background: white; flex: 1; min-width: 220px;" required>
            <button type="submit" class="btn btn-primary" style="white-space: nowrap;">${escapeHtml(buttonLabel)}</button>
          </form>
        </div>
      </section>`;
    }

    default:
      return null;
  }
}
