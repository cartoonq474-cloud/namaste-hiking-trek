/**
 * Dedicated HTML renderer for the 4 structured /news hub page sections
 * (`layoutStyle: 'news_*'`) used when previewing/rendering `news` from CMS.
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

function sanitizeFeaturedCtaLabel(rawLabel: string, title: string): string {
  const trimmed = rawLabel.trim();
  if (!trimmed) return 'Read Full Story →';
  if (title && trimmed.length > 80 && trimmed.includes(title)) {
    const trailingMatch = trimmed.match(
      /(Read\s+(?:Full\s+)?(?:Story|Advisory|Update|More)\s*→?)$/i
    );
    return trailingMatch ? trailingMatch[1].trim() : 'Read Full Story →';
  }
  return trimmed;
}

export function renderNewsPageStructuredSection(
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
  if (!style.startsWith('news_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const secId = escapeAttr(section.sectionKey || style);

  switch (style) {
    case 'news_hero_showcase': {
      const bg = resolveAssetUrl(
        String(data.backgroundImageUrl || data.imageUrl || 'images/himalayan-bg.jpg'),
        rootPrefix,
        'images/himalayan-bg.jpg'
      );
      const titlePrefix = String(data.titlePrefix || section.heading || 'Himalayan Trekking News &').trim();
      const titleHighlight = String(data.titleHighlight || '').trim();
      const description = String(data.description || section.subheading || '').trim();
      const primaryLabel = String(data.primaryCtaLabel || data.ctaLabel || '').trim();
      const primaryUrl = String(data.primaryCtaUrl || data.ctaUrl || '#featured-news').trim();
      const secondaryLabel = String(data.secondaryCtaLabel || '').trim();
      const secondaryUrl = String(data.secondaryCtaUrl || '#latest-news').trim();

      return `<section id="${secId}" class="news-hero" style="background-image: linear-gradient(125deg, rgba(7, 29, 54, 0.90) 0%, rgba(12, 43, 78, 0.84) 55%, rgba(7, 29, 54, 0.94) 100%), url('${escapeAttr(bg)}');">
      <div class="container">
        <div class="news-hero-inner">
          <h1 class="news-hero-title">
            ${escapeHtml(titlePrefix)}${titleHighlight ? ` <span>${escapeHtml(titleHighlight)}</span>` : ''}
          </h1>
          ${description ? `<p class="news-hero-desc">${escapeHtml(description)}</p>` : ''}
          ${
            primaryLabel || secondaryLabel
              ? `<div class="news-hero-actions">
            ${
              primaryLabel
                ? `<a href="${escapeAttr(primaryUrl)}" class="news-hero-btn-primary">
              <span>${escapeHtml(primaryLabel)}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
            </a>`
                : ''
            }
            ${
              secondaryLabel
                ? `<a href="${escapeAttr(secondaryUrl)}" class="news-hero-btn-glass">
              <span>${escapeHtml(secondaryLabel)}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
            </a>`
                : ''
            }
          </div>`
              : ''
          }
        </div>
      </div>
    </section>`;
    }

    case 'news_featured_story': {
      const badge = String(data.categoryBadge || data.badge || 'Trail & Permits').trim();
      const title = String(data.title || section.heading || '').trim();
      const excerpt = String(data.excerpt || section.subheading || '').trim();
      const authorName = String(data.authorName || '').trim();
      const publishedLabel = String(data.publishedLabel || '').trim();
      const byline = [authorName ? `By ${authorName}` : '', publishedLabel].filter(Boolean).join(' · ');
      const img = resolveAssetUrl(
        String(data.imageUrl || 'images/hero-himalayas.jpg'),
        rootPrefix,
        'images/hero-himalayas.jpg'
      );
      const alt = String(data.imageAlt || title).trim();
      const pos = String(data.imageObjectPosition || 'center').trim();
      const ctaLabel = sanitizeFeaturedCtaLabel(String(data.ctaLabel || ''), title);
      const linkedNewsSlug = String(data.linkedNewsSlug || '')
        .trim()
        .replace(/^\/+|\/+$/g, '');
      const ctaUrl = String(
        data.ctaUrl || (linkedNewsSlug ? `news/${linkedNewsSlug}` : 'news')
      ).trim();

      return `<section id="${secId}" class="section-padding" style="padding-bottom: 40px;">
      <div class="container">
        <article class="card news-featured-card">
          <div class="news-featured-media">
            <img src="${escapeAttr(img)}" alt="${escapeAttr(alt)}" style="object-position: ${escapeAttr(pos)};">
          </div>
          <div class="news-featured-body">
            ${badge ? `<span class="news-badge">${escapeHtml(badge)}</span>` : ''}
            <h2 class="news-featured-title">${escapeHtml(title)}</h2>
            ${excerpt ? `<p class="news-featured-desc">${escapeHtml(excerpt)}</p>` : ''}
            ${byline ? `<p class="news-featured-meta">${escapeHtml(byline)}</p>` : ''}
            <div>
              <a href="${escapeAttr(ctaUrl)}" class="btn btn-primary" style="padding: 10px 22px;">${escapeHtml(ctaLabel)}</a>
            </div>
          </div>
        </article>
      </div>
    </section>`;
    }

    case 'news_dispatches_grid': {
      const heading = String(data.heading || section.heading || 'Latest News & Dispatches').trim();
      const subheading = String(data.subheading || section.subheading || '').trim();
      const columns = data.columns === 2 ? 2 : 3;
      const filters: Array<{ key: string; label: string }> =
        Array.isArray(data.filters) && data.filters.length > 0
          ? data.filters
          : [
              { key: 'all', label: 'All News' },
              { key: 'trail-permits', label: 'Trail & Permits' },
              { key: 'seasonal-updates', label: 'Seasonal Updates' },
              { key: 'company-community', label: 'Company & Community' },
            ];
      const dispatches = Array.isArray(data.dispatches)
        ? data.dispatches
        : Array.isArray(data.items)
          ? data.items
          : [];

      const filterBtnsHtml = filters
        .map(
          (f, idx) =>
            `<button type="button" class="news-filter-btn" data-filter="${escapeAttr(f.key)}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${escapeHtml(f.label)}</button>`
        )
        .join('\n            ');

      const cardsHtml = dispatches
        .map((d: any) => {
          const img = resolveAssetUrl(
            String(d.imageUrl || 'images/hero-himalayas.jpg'),
            rootPrefix,
            'images/hero-himalayas.jpg'
          );
          const category = String(d.category || d.badge || 'News').trim();
          const categoryKey = String(
            d.categoryKey ||
              category
                .toLowerCase()
                .replace(/&/g, '')
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '')
          ).trim();
          const publishedDate = String(d.publishedDate || '').trim();
          const title = String(d.title || '').trim();
          const excerpt = String(d.excerpt || d.description || '').trim();
          const linkLabel = String(d.linkLabel || 'Read Story →').trim();
          const linkUrl = String(d.linkUrl || 'news').trim();
          const alt = String(d.imageAlt || title).trim();

          return `<article class="card news-card" data-category="${escapeAttr(categoryKey)}">
            <div class="news-card-media">
              <img src="${escapeAttr(img)}" alt="${escapeAttr(alt)}" loading="lazy">
            </div>
            <div class="news-card-body">
              <div class="news-card-meta-row">
                <span class="news-card-cat">${escapeHtml(category)}</span>
                ${publishedDate ? `<span class="news-card-date">${escapeHtml(publishedDate)}</span>` : ''}
              </div>
              <h3 class="news-card-title">${escapeHtml(title)}</h3>
              ${excerpt ? `<p class="news-card-excerpt">${escapeHtml(excerpt)}</p>` : ''}
              <a href="${escapeAttr(linkUrl)}" class="news-card-link">${escapeHtml(linkLabel)}</a>
            </div>
          </article>`;
        })
        .join('\n\n          ');

      return `<section id="${secId}" class="section-padding" style="padding-top: 20px;">
      <div class="container">
        <div class="news-list-header">
          <div>
            <h2 class="section-title" style="font-size: 1.8rem; margin: 0;">${escapeHtml(heading)}</h2>
            ${subheading ? `<p style="color: var(--color-neutral-600); margin: 8px 0 0 0; max-width: 680px;">${escapeHtml(subheading)}</p>` : ''}
          </div>
          <div class="news-filter-bar" role="group" aria-label="Filter news by category">
            ${filterBtnsHtml}
          </div>
        </div>

        <div class="grid ${columns === 2 ? 'grid-2' : 'grid-3'}" id="news-container">
          ${cardsHtml}
        </div>
      </div>
    </section>`;
    }

    case 'news_newsletter_cta': {
      const heading = String(
        data.heading || section.heading || 'Subscribe to Himalayan Trail Updates'
      ).trim();
      const description = String(
        data.description || data.body || section.subheading || ''
      ).trim();
      const placeholder = String(data.inputPlaceholder || 'Enter your email address').trim();
      const fieldLabel = String(data.fieldLabel || 'Email Address').trim();
      const buttonLabel = String(data.buttonLabel || data.ctaLabel || 'Subscribe').trim();
      const formId = String(data.formId || 'news-newsletter-form').trim();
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
