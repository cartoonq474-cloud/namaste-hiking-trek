/**
 * Dedicated HTML composition & section renderer for Leader / Guide Profile pages
 * (`/team/<slug>` -> `team/<slug>.html`) with `layoutStyle: 'guide_profile_*'`.
 * Mirrors the exact handcrafted structure of `team/lal-gurung.html` and all 13 profiles.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (
    raw: string | null | undefined,
    rootPrefix: string,
    fallback: string
  ) => string;
}

interface PageSectionInput {
  sectionKey: string;
  blockType: string;
  heading: string | null;
  subheading: string | null;
  contentJson: unknown;
}

export const GUIDE_PROFILE_INLINE_STYLE = `<style>
    /* Profile Page Custom Styles */
    .profile-hero {
      background: linear-gradient(160deg, #071d36 0%, #0c2b4e 100%);
      color: #ffffff;
      padding: 60px 0 80px 0;
      position: relative;
    }
    .profile-hero-grid {
      display: grid;
      grid-template-columns: 320px 1fr;
      gap: 40px;
      align-items: center;
    }
    @media (max-width: 860px) {
      .profile-hero-grid {
        grid-template-columns: 1fr;
        text-align: center;
      }
    }
    .profile-photo-wrap {
      position: relative;
      border-radius: 20px;
      overflow: hidden;
      border: 4px solid rgba(255, 255, 255, 0.15);
      box-shadow: 0 15px 35px rgba(0, 0, 0, 0.3);
      max-width: 320px;
      margin: 0 auto;
    }
    .profile-photo-wrap img {
      width: 100%;
      height: 380px;
      object-fit: cover;
      display: block;
    }
    .profile-badge-overlay {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background: linear-gradient(transparent, rgba(7, 29, 54, 0.95));
      padding: 20px 16px 12px 16px;
      text-align: center;
    }
    .guide-tag-pill {
      display: inline-block;
      background: #059669;
      color: #ffffff;
      padding: 4px 12px;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .stats-card-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-top: 24px;
    }
    @media (max-width: 768px) {
      .stats-card-row { grid-template-columns: repeat(2, 1fr); }
    }
    .stats-card-item {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 12px;
      padding: 12px 14px;
      text-align: center;
    }
    .stats-card-num {
      font-size: 1.25rem;
      font-weight: 800;
      color: #f59e0b;
      margin-bottom: 2px;
    }
    .stats-card-label {
      font-size: 0.72rem;
      color: #cbd5e1;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .profile-main-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 40px;
    }
    @media (max-width: 860px) {
      .profile-main-grid {
        grid-template-columns: 1fr;
      }
    }
  </style>`;

function getLayoutStyle(section: PageSectionInput): string {
  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};
  return String(data.layoutStyle || data.heroStyle || '');
}

function normalizeRelativeHref(raw: unknown, rootPrefix: string, fallback: string): string {
  const val = String(raw || '').trim();
  if (!val) return `${rootPrefix}${fallback}`;
  if (/^https?:\/\//i.test(val) || val.startsWith('mailto:') || val.startsWith('tel:') || val.startsWith('#')) {
    return val;
  }
  const cleaned = val.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
  return `${rootPrefix}${cleaned}`;
}

function renderProfileHero(
  section: PageSectionInput,
  rootPrefix: string,
  helpers: RenderHelpers
): string {
  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};

  const name = String(data.name || section.heading || '').trim();
  const role = String(data.role || '').trim();
  const summaryLine = String(data.summaryLine || section.subheading || '').trim();
  const quote = String(data.quote || '').trim().replace(/^[“"]+|[”"]+$/g, '');
  const photoUrl = resolveAssetUrl(
    String(data.photoUrl || data.imageUrl || ''),
    rootPrefix,
    'images/team/lal-gurung.avif'
  );
  const photoPosition = String(data.photoPosition || 'center 20%').trim();
  const badgeLabel = String(data.badgeLabel || 'Govt. Licensed Guide').trim();
  const firstName = name.split(/\s+/)[0] || 'Guide';
  const primaryCtaLabel = String(data.primaryCtaLabel || `Request ${firstName} for Your Trek`).trim();
  const primaryCtaOpensInquiry = data.primaryCtaOpensInquiry !== false;
  const primaryCtaUrl = normalizeRelativeHref(data.primaryCtaUrl, rootPrefix, 'custom-plan');
  const secondaryCtaLabel = String(data.secondaryCtaLabel ?? 'WhatsApp Us').trim();
  const secondaryCtaUrl = String(data.secondaryCtaUrl || 'https://wa.me/9779849009919').trim();
  const fastFacts = Array.isArray(data.fastFacts) ? data.fastFacts : [];

  const backTeamLabel = String(data.backTeamLabel || '← Back to All Team').trim();
  const backTeamUrl = normalizeRelativeHref(data.backTeamUrl, rootPrefix, 'team');
  const storyLinkLabel = String(data.storyLinkLabel || 'Explore Company Story').trim();
  const storyLinkUrl = normalizeRelativeHref(data.storyLinkUrl, rootPrefix, 'about-us#our-team');

  const primaryBtn = primaryCtaOpensInquiry
    ? `<button type="button" class="btn btn-primary open-inquiry-btn" style="padding: 10px 24px; font-weight: 700;">${escapeHtml(primaryCtaLabel)}</button>`
    : `<a href="${escapeAttr(primaryCtaUrl)}" class="btn btn-primary" style="padding: 10px 24px; font-weight: 700; text-decoration: none;">${escapeHtml(primaryCtaLabel)}</a>`;

  return `<!-- Back Navigation -->
  <div style="background: #ffffff; border-bottom: 1px solid #e2e8f0; padding: 14px 0;">
    <div class="container" style="display: flex; justify-content: flex-end; align-items: center; flex-wrap: wrap; gap: 10px;">
      <div style="display: flex; gap: 16px; font-size: 0.86rem;">
        <a href="${escapeAttr(backTeamUrl)}" style="color: #0284c7; font-weight: 600; text-decoration: none;">${escapeHtml(backTeamLabel)}</a>
        ${storyLinkLabel ? `<a href="${escapeAttr(storyLinkUrl)}" style="color: #64748b; text-decoration: none;">${escapeHtml(storyLinkLabel)}</a>` : ''}
      </div>
    </div>
  </div>

  <!-- Hero Section -->
  <section id="${escapeAttr(section.sectionKey || 'hero')}" class="profile-hero">
    <div class="container">
      <div class="profile-hero-grid">
        <div class="profile-photo-wrap">
          <img src="${escapeAttr(photoUrl)}" alt="${escapeAttr(role ? `${name} - ${role}` : name)}" style="object-position: ${escapeAttr(photoPosition)};">
          ${badgeLabel ? `<div class="profile-badge-overlay"><span class="guide-tag-pill">${escapeHtml(badgeLabel)}</span></div>` : ''}
        </div>

        <div>
          ${role ? `<div style="font-size: 0.88rem; font-weight: 700; color: #f59e0b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px;">${escapeHtml(role)}</div>` : ''}
          <h1 style="font-size: clamp(2rem, 3.8vw, 2.8rem); font-weight: 800; margin: 0 0 10px 0; color: #ffffff;">${escapeHtml(name)}</h1>
          ${summaryLine ? `<p style="font-size: 1.05rem; color: #cbd5e1; margin: 0 0 16px 0; line-height: 1.6;">${escapeHtml(summaryLine)}</p>` : ''}
          ${quote ? `<div style="background: rgba(255, 255, 255, 0.08); border-left: 4px solid #f59e0b; padding: 12px 18px; border-radius: 0 10px 10px 0; margin-bottom: 22px; font-style: italic; color: #e2e8f0; font-size: 0.95rem; line-height: 1.6;">&ldquo;${escapeHtml(quote)}&rdquo;</div>` : ''}

          <div style="display: flex; gap: 12px; flex-wrap: wrap;">
            ${primaryBtn}
            ${
              secondaryCtaLabel
                ? `<a href="${escapeAttr(secondaryCtaUrl)}" class="btn btn-outline" style="border: 2px solid #ffffff; color: #ffffff; padding: 10px 22px; font-weight: 700; text-decoration: none;" target="_blank" rel="noopener">${escapeHtml(secondaryCtaLabel)}</a>`
                : ''
            }
          </div>

          ${
            fastFacts.length > 0
              ? `<div class="stats-card-row">
                  ${fastFacts
                    .map(
                      (f: any) => `<div class="stats-card-item">
                        <div class="stats-card-num">${escapeHtml(f.value || '')}</div>
                        <div class="stats-card-label">${escapeHtml(f.label || '')}</div>
                      </div>`
                    )
                    .join('')}
                </div>`
              : ''
          }
        </div>
      </div>
    </div>
  </section>`;
}

function renderProfileBioBlock(
  section: PageSectionInput,
  helpers: RenderHelpers
): string {
  const { escapeHtml } = helpers;
  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};
  const heading = String(data.heading || section.heading || 'About & Mountain Journey').trim();
  const paragraphs: string[] = Array.isArray(data.paragraphs)
    ? data.paragraphs.map((p: unknown) => String(p || '').trim()).filter(Boolean)
    : String(data.body || '')
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);

  return `<div style="margin-bottom: 40px;">
    <h2 style="font-size: 1.65rem; color: #0f172a; margin-bottom: 16px; border-bottom: 2px solid #f1f5f9; padding-bottom: 10px;">
      ${escapeHtml(heading)}
    </h2>
    ${paragraphs
      .map(
        (p) =>
          `<p style="color: #475569; font-size: 0.96rem; line-height: 1.75; margin-bottom: 16px;">${escapeHtml(p)}</p>`
      )
      .join('\n')}
  </div>`;
}

function renderProfileSidebarCard(
  section: PageSectionInput,
  rootPrefix: string,
  helpers: RenderHelpers
): string {
  const { escapeHtml, escapeAttr } = helpers;
  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};
  const sb = (data.sidebar && typeof data.sidebar === 'object' ? data.sidebar : {}) as Record<string, any>;

  const cardTitle = String(sb.title || 'Guide Profile Details').trim();
  const rows: Array<{ label: string; value: string }> = [
    { label: 'Role & Title:', value: String(sb.role || '').trim() },
    { label: 'Home District:', value: String(sb.homeDistrict || '').trim() },
    { label: 'Spoken Languages:', value: String(sb.languages || '').trim() },
    { label: 'Verified Qualifications:', value: String(sb.qualifications || '').trim() },
    { label: 'Operating Longevity:', value: String(sb.longevity || '').trim() },
  ].filter((r) => r.value);

  const requestCtaLabel = String(sb.requestCtaLabel || 'Request Guide').trim();
  const allTeamLabel = String(sb.allTeamLabel || 'View All 13 Team Members').trim();
  const allTeamUrl = normalizeRelativeHref(sb.allTeamUrl, rootPrefix, 'team');

  return `<div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 16px; padding: 26px; position: sticky; top: 100px;">
    <h3 style="font-size: 1.25rem; color: #0f172a; margin: 0 0 16px 0;">${escapeHtml(cardTitle)}</h3>
    ${rows
      .map(
        (r, idx) => `<div style="margin-bottom: ${idx === rows.length - 1 ? '24px' : '16px'}; font-size: 0.88rem;">
          <strong style="color: #0f172a; display: block; margin-bottom: 4px;">${escapeHtml(r.label)}</strong>
          <span style="color: #64748b;">${escapeHtml(r.value)}</span>
        </div>`
      )
      .join('\n')}
    <button type="button" class="btn btn-primary open-inquiry-btn" style="width: 100%; text-align: center; padding: 12px; font-weight: 700; margin-bottom: 10px;">
      ${escapeHtml(requestCtaLabel)}
    </button>
    <a href="${escapeAttr(allTeamUrl)}" class="btn btn-outline" style="width: 100%; text-align: center; padding: 10px; font-weight: 600; text-decoration: none; display: block; box-sizing: border-box; border-radius: 9999px;">
      ${escapeHtml(allTeamLabel)}
    </a>
  </div>`;
}

function renderProfileTreksBlock(
  section: PageSectionInput,
  rootPrefix: string,
  helpers: RenderHelpers
): string {
  const { escapeHtml, escapeAttr } = helpers;
  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};
  const heading = String(data.heading || section.heading || 'Featured Treks & Expeditions Led').trim();
  const treks = Array.isArray(data.treks)
    ? data.treks
    : Array.isArray(data.items)
      ? data.items
      : [];
  if (treks.length === 0) return '';

  return `<div style="margin-bottom: 40px;">
    <h3 style="font-size: 1.45rem; color: #0f172a; margin-bottom: 16px; border-bottom: 2px solid #f1f5f9; padding-bottom: 10px;">
      ${escapeHtml(heading)}
    </h3>
    <div style="display: flex; flex-direction: column; gap: 12px;">
      ${treks
        .map((t: any) => {
          const href = normalizeRelativeHref(t.url || t.linkUrl, rootPrefix, 'nepal-trekking-packages');
          const ctaLabel = String(t.ctaLabel || t.linkLabel || 'View Trek →').trim();
          const meta = String(t.meta || t.description || '').trim();
          return `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; display: flex; justify-content: space-between; align-items: center; gap: 12px; transition: transform 0.2s ease;">
            <div>
              <h4 style="font-size: 1.05rem; color: #0f172a; margin: 0 0 4px 0;">${escapeHtml(t.title || '')}</h4>
              ${meta ? `<div style="font-size: 0.8rem; color: #64748b;">${escapeHtml(meta)}</div>` : ''}
            </div>
            <a href="${escapeAttr(href)}" class="btn btn-outline" style="padding: 6px 14px; font-size: 0.8rem; text-decoration: none; border-radius: 9999px; white-space: nowrap;">${escapeHtml(ctaLabel)}</a>
          </div>`;
        })
        .join('\n')}
    </div>
  </div>`;
}

function renderProfileReviewsBlock(
  section: PageSectionInput,
  helpers: RenderHelpers
): string {
  const { escapeHtml } = helpers;
  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};
  const heading = String(data.heading || section.heading || 'What Trekkers Say').trim();
  const reviews = Array.isArray(data.reviews)
    ? data.reviews
    : Array.isArray(data.items)
      ? data.items
      : [];
  if (reviews.length === 0) return '';

  return `<div style="margin-bottom: 40px;">
    <h3 style="font-size: 1.45rem; color: #0f172a; margin-bottom: 16px; border-bottom: 2px solid #f1f5f9; padding-bottom: 10px;">
      ${escapeHtml(heading)}
    </h3>
    ${reviews
      .map((r: any) => {
        const rating = Math.min(5, Math.max(1, Number(r.rating) || 5));
        const stars = '★'.repeat(rating);
        const authorLine = [r.author, r.country].filter(Boolean).join(' · ');
        const tripLine = [r.trip, r.date].filter(Boolean).join(' · ');
        const quote = String(r.quote || '').trim().replace(/^[“"]+|[”"]+$/g, '');
        return `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 22px; margin-bottom: 16px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <div style="font-weight: 700; color: #0f172a; font-size: 0.95rem;">${escapeHtml(authorLine)}</div>
            <div style="color: #f59e0b; font-size: 0.85rem; letter-spacing: 1px;">${stars}</div>
          </div>
          ${tripLine ? `<div style="font-size: 0.8rem; color: #059669; font-weight: 600; margin-bottom: 10px;">${escapeHtml(tripLine)}</div>` : ''}
          <p style="font-size: 0.9rem; color: #475569; line-height: 1.65; margin: 0; font-style: italic;">&ldquo;${escapeHtml(quote)}&rdquo;</p>
        </div>`;
      })
      .join('\n')}
  </div>`;
}

function renderProfileCta(
  section: PageSectionInput,
  rootPrefix: string,
  helpers: RenderHelpers
): string {
  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};
  const bgRaw = String(data.backgroundImageUrl || data.imageUrl || '').trim();
  const bg = bgRaw
    ? resolveAssetUrl(bgRaw, rootPrefix, '')
    : 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80';
  const heading = String(data.heading || section.heading || 'Want This Guide on Your Trek?').trim();
  const description = String(data.description || data.body || section.subheading || '').trim();
  const primaryLabel = String(data.primaryCtaLabel || data.ctaLabel || 'Reserve Your Guide Today').trim();
  const primaryOpensInquiry = data.primaryCtaOpensInquiry !== false;
  const primaryUrl = normalizeRelativeHref(data.primaryCtaUrl || data.ctaUrl, rootPrefix, 'custom-plan');
  const secLabel = String(data.secondaryCtaLabel ?? 'WhatsApp Us Now').trim();
  const secUrl = String(data.secondaryCtaUrl || 'https://wa.me/9779849009919').trim();

  const primaryBtn = primaryOpensInquiry
    ? `<button type="button" class="btn btn-primary open-inquiry-btn" style="padding: 12px 30px; font-weight: 700; font-size: 1rem;">${escapeHtml(primaryLabel)}</button>`
    : `<a href="${escapeAttr(primaryUrl)}" class="btn btn-primary" style="padding: 12px 30px; font-weight: 700; font-size: 1rem; text-decoration: none;">${escapeHtml(primaryLabel)}</a>`;

  return `<section id="${escapeAttr(section.sectionKey || 'reserve-guide-cta')}" class="section-padding" style="background: linear-gradient(rgba(7, 29, 54, 0.92), rgba(7, 29, 54, 0.96)), url('${escapeAttr(bg)}') center/cover no-repeat; color: white; text-align: center;">
    <div class="container">
      <h2 style="font-size: clamp(1.8rem, 3.5vw, 2.4rem); font-weight: 800; color: #ffffff; margin-bottom: 12px;">${escapeHtml(heading)}</h2>
      ${description ? `<p style="color: #cbd5e1; max-width: 620px; margin: 0 auto 28px auto; font-size: 1rem; line-height: 1.7;">${escapeHtml(description)}</p>` : ''}
      <div style="display: flex; gap: 14px; justify-content: center; flex-wrap: wrap;">
        ${primaryBtn}
        ${secLabel ? `<a href="${escapeAttr(secUrl)}" class="btn btn-outline" style="background: transparent; color: white; border: 2px solid white; padding: 12px 26px; font-weight: 700; font-size: 1rem; text-decoration: none;" target="_blank" rel="noopener">${escapeHtml(secLabel)}</a>` : ''}
      </div>
    </div>
  </section>`;
}

export function buildGuideProfilePersonJsonLd(
  sections: PageSectionInput[],
  canonicalUrl: string,
  siteOrigin: string
): Record<string, unknown> | null {
  const hero = sections.find((s) => getLayoutStyle(s) === 'guide_profile_hero');
  const bio = sections.find((s) => getLayoutStyle(s) === 'guide_profile_bio_details');
  if (!hero) return null;
  const hd = (hero.contentJson && typeof hero.contentJson === 'object' ? hero.contentJson : {}) as Record<string, any>;
  const bd = (bio?.contentJson && typeof bio.contentJson === 'object' ? bio.contentJson : {}) as Record<string, any>;
  const sb = (bd.sidebar && typeof bd.sidebar === 'object' ? bd.sidebar : {}) as Record<string, any>;

  const name = String(hd.name || hero.heading || '').trim();
  if (!name) return null;
  const role = String(hd.role || sb.role || '').trim();
  const langs = String(sb.languages || '')
    .split(/[,/]+/)
    .map((x) => x.trim())
    .filter(Boolean);
  const firstPara = Array.isArray(bd.paragraphs) && bd.paragraphs[0]
    ? String(bd.paragraphs[0]).trim()
    : String(hd.summaryLine || '').trim();
  const rawPhoto = String(hd.photoUrl || hd.imageUrl || '').trim();
  const absImage = rawPhoto
    ? /^https?:\/\//i.test(rawPhoto)
      ? rawPhoto
      : `${siteOrigin}/${rawPhoto.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`
    : `${siteOrigin}/images/team/lal-gurung.avif`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name,
    ...(role ? { jobTitle: role } : {}),
    worksFor: {
      '@type': 'TravelAgency',
      name: 'Namaste Hiking Trek',
      url: siteOrigin,
      email: 'info@namastehikingtrek.com',
    },
    ...(langs.length > 0 ? { knowsLanguage: langs } : {}),
    ...(firstPara ? { description: firstPara } : {}),
    image: absImage,
    url: canonicalUrl,
  };
}

export function renderGuideProfilePageComposition(
  visibleSections: PageSectionInput[],
  rootPrefix: string,
  helpers: RenderHelpers,
  renderFallbackSection: (section: PageSectionInput) => string
): { bodyHtml: string; inlineStyle: string } | null {
  const hasGuideProfile = visibleSections.some((s) =>
    getLayoutStyle(s).startsWith('guide_profile_')
  );
  if (!hasGuideProfile) return null;

  const heroSec = visibleSections.find((s) => getLayoutStyle(s) === 'guide_profile_hero');
  const bioSec = visibleSections.find((s) => getLayoutStyle(s) === 'guide_profile_bio_details');
  const treksSec = visibleSections.find((s) => getLayoutStyle(s) === 'guide_profile_treks');
  const reviewsSec = visibleSections.find((s) => getLayoutStyle(s) === 'guide_profile_reviews');
  const ctaSec = visibleSections.find((s) => getLayoutStyle(s) === 'guide_profile_cta');

  const consumed = new Set([heroSec, bioSec, treksSec, reviewsSec, ctaSec].filter(Boolean));
  const extraSections = visibleSections.filter((s) => !consumed.has(s));

  const parts: string[] = [];

  if (heroSec) {
    parts.push(renderProfileHero(heroSec, rootPrefix, helpers));
  }

  if (bioSec || treksSec || reviewsSec) {
    const leftParts: string[] = [];
    if (bioSec) leftParts.push(renderProfileBioBlock(bioSec, helpers));
    if (treksSec) leftParts.push(renderProfileTreksBlock(treksSec, rootPrefix, helpers));
    if (reviewsSec) leftParts.push(renderProfileReviewsBlock(reviewsSec, helpers));

    const sidebarHtml = bioSec
      ? renderProfileSidebarCard(bioSec, rootPrefix, helpers)
      : '';

    parts.push(`<section class="section-padding" style="background: #ffffff; padding-top: 50px;">
    <div class="container" style="max-width: 1080px;">
      <div class="${sidebarHtml ? 'profile-main-grid' : ''}">
        <div>
          ${leftParts.filter(Boolean).join('\n\n')}
        </div>
        ${sidebarHtml ? `<div>\n          ${sidebarHtml}\n        </div>` : ''}
      </div>
    </div>
  </section>`);
  }

  for (const extra of extraSections) {
    parts.push(renderFallbackSection(extra));
  }

  if (ctaSec) {
    parts.push(renderProfileCta(ctaSec, rootPrefix, helpers));
  }

  return {
    bodyHtml: parts.filter(Boolean).join('\n\n'),
    inlineStyle: GUIDE_PROFILE_INLINE_STYLE,
  };
}
