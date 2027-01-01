/**
 * Dedicated structured HTML parser for `fixed-departures.html` (all 4 sections).
 * Produces rich `fixed_departures_*` `contentJson` blocks mirroring the Admin
 * Dashboard's 4 /fixed-departures visual section studios:
 *   1. fixed_departures_hero
 *   2. fixed_departures_workspace
 *   3. fixed_departures_how_it_works
 *   4. fixed_departures_faq
 */

function decodeEntities(raw) {
  if (!raw) return '';
  return String(raw)
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&rarr;/g, '→')
    .replace(/&middot;/g, '·')
    .replace(/&#(\d+);/g, (_m, n) => String.fromCodePoint(Number(n)));
}

function stripTags(html) {
  return decodeEntities(
    String(html || '')
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
      .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<[^>]*>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function attr(tag, name) {
  const m = String(tag || '').match(
    new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i')
  );
  return decodeEntities(m ? m[1] ?? m[2] ?? '' : '').trim();
}

function inferTrustIcon(label, idx) {
  const s = String(label || '').toLowerCase();
  if (/group|max|people|small/.test(s)) return 'users';
  if (/hold|24h|deposit|date|calendar/.test(s)) return 'calendar';
  if (/rated|star|5\.0|review/.test(s)) return 'star';
  if (/guarant|safe|shield/.test(s)) return 'shield';
  return ['shield', 'users', 'calendar', 'star'][idx % 4];
}

export function extractFixedDeparturesSections(topSections) {
  const sections = [];

  const heroSec =
    topSections.find((s) => /fd-hero/i.test(s.className || '')) || topSections[0];
  const workspaceSec =
    topSections.find((s) => /fd-layout-section/i.test(s.className || '')) || topSections[1];
  const howSec =
    topSections.find((s) => /fd-how-section/i.test(s.className || '')) || topSections[2];
  const faqSec =
    topSections.find((s) => s.id === 'faq' || /fd-faq-section/i.test(s.className || '')) ||
    topSections[3];

  // 1. Hero Banner (.fd-hero)
  if (heroSec) {
    const html = heroSec.html;
    const eyebrow = stripTags(
      (html.match(/<span[^>]*class="[^"]*fd-hero-eyebrow[^"]*"[^>]*>([\s\S]*?)<\/span>/i) || [])[1] || ''
    );
    const title = stripTags(
      (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || 'Fixed Departure Treks in Nepal'
    );
    const subtitle = stripTags(
      (html.match(/<p[^>]*class="[^"]*fd-hero-subtitle[^"]*"[^>]*>([\s\S]*?)<\/p>/i) || [])[1] || ''
    );
    const trustMatches = [
      ...html.matchAll(/<span[^>]*class="[^"]*fd-hero-trust-item[^"]*"[^>]*>([\s\S]*?)<\/span>/gi),
    ];
    const trustItems = trustMatches
      .map((m, idx) => {
        const label = stripTags(m[1]);
        return label ? { icon: inferTrustIcon(label, idx), label } : null;
      })
      .filter(Boolean);
    const popularLabel =
      stripTags(
        (html.match(/<span[^>]*class="[^"]*fd-popular-label[^"]*"[^>]*>([\s\S]*?)<\/span>/i) || [])[1] || ''
      ) || 'Popular:';

    sections.push({
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: title,
      subheading: subtitle || null,
      contentJson: {
        layoutStyle: 'fixed_departures_hero',
        heroStyle: 'fixed_departures_hero',
        breadcrumbHomeLabel: 'Home',
        breadcrumbHomeUrl: 'https://www.namastehikingtrek.com/',
        breadcrumbCurrent: 'Fixed Departures',
        eyebrow: eyebrow || 'Live 2027–2028 Group Schedule',
        badge: eyebrow || 'Live 2027–2028 Group Schedule',
        title,
        subtitle,
        trustItems,
        showPopularBar: /fd-popular-bar/i.test(html),
        popularLabel,
      },
      sortOrder: 0,
      isVisible: true,
    });
  }

  // 2. Interactive Filter & Departures Workspace (.fd-layout-section)
  if (workspaceSec) {
    const html = workspaceSec.html;
    const sidebarTitle =
      stripTags(
        (html.match(/<h2[^>]*class="[^"]*fd-sidebar-title[^"]*"[^>]*>([\s\S]*?)<\/h2>/i) || [])[1] || ''
      ) || 'Filter Departures';
    const searchInputTag = (html.match(/<input[^>]*id=["']fd-package-search["'][^>]*>/i) || [''])[0];
    const searchPlaceholder = attr(searchInputTag, 'placeholder') || 'Search trek packages…';
    const showAllTreksLabel =
      stripTags(
        (html.match(/<button[^>]*id=["']fd-toggle-all-treks["'][^>]*>([\s\S]*?)<\/button>/i) || [])[1] || ''
      ) || 'Show all 39 packages';
    const seasonLegend =
      stripTags(
        (html.match(/<span[^>]*class="[^"]*fd-season-legend[^"]*"[^>]*>([\s\S]*?)<\/span>/i) || [])[1] || ''
      ) || 'Peak Nepal Trekking Season (Mar–May & Sep–Nov)';
    const resultsTitle =
      stripTags(
        (html.match(/<h2[^>]*id=["']fd-results-title["'][^>]*>([\s\S]*?)<\/h2>/i) || [])[1] || ''
      ) || 'Upcoming Fixed Departures';
    const resultsSub =
      stripTags(
        (html.match(/<p[^>]*id=["']fd-results-sub["'][^>]*>([\s\S]*?)<\/p>/i) || [])[1] || ''
      ) || 'Loading available small-group departures…';
    const loadMoreLabel =
      stripTags(
        (html.match(/<button[^>]*id=["']fd-load-more-btn["'][^>]*>([\s\S]*?)<\/button>/i) || [])[1] || ''
      ) || 'Show More Departures';

    const pbBlock = (html.match(/<div[^>]*class="[^"]*fd-private-banner[^"]*"[^>]*>[\s\S]*?<\/div>\s*<\/div>/i) || [''])[0];
    const pbHeading =
      stripTags((pbBlock.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i) || [])[1] || '') ||
      "Don't see your ideal departure date?";
    const pbDescription =
      stripTags((pbBlock.match(/<p[^>]*>([\s\S]*?)<\/p>/i) || [])[1] || '') ||
      'Start any of our 39 Nepal treks privately on the exact day you land — tailored to your group size, pace, and lodge comfort.';
    const pbBtnMatch = pbBlock.match(/<button([^>]*)>([\s\S]*?)<\/button>/i);
    const pbPrimaryCtaLabel = pbBtnMatch ? stripTags(pbBtnMatch[2]) : 'Request Private Date';
    const pbInquiryTitle = pbBtnMatch
      ? attr(`<button ${pbBtnMatch[1]}>`, 'data-trek-title') || 'Custom Private Departure'
      : 'Custom Private Departure';
    const pbWaMatch = pbBlock.match(/<a\b([^>]*)>([\s\S]*?)<\/a>/i);
    const pbWhatsappLabel = pbWaMatch ? stripTags(pbWaMatch[2]) : 'Chat on WhatsApp';
    const pbWhatsappUrl = pbWaMatch
      ? attr(`<a ${pbWaMatch[1]}>`, 'href') || 'https://wa.me/9779849009919'
      : 'https://wa.me/9779849009919';

    sections.push({
      sectionKey: 'departures-workspace',
      blockType: 'feature_grid',
      heading: resultsTitle,
      subheading: resultsSub,
      contentJson: {
        layoutStyle: 'fixed_departures_workspace',
        sidebarTitle,
        searchPlaceholder,
        mobileFilterLabel: 'Filter Packages',
        showAllTreksLabel,
        seasonLegend,
        resultsTitle,
        resultsSub,
        loadMoreLabel,
        privateBanner: {
          enabled: true,
          heading: pbHeading,
          description: pbDescription,
          primaryCtaLabel: pbPrimaryCtaLabel,
          inquiryTitle: pbInquiryTitle,
          whatsappLabel: pbWhatsappLabel,
          whatsappUrl: pbWhatsappUrl,
        },
        items: [],
      },
      sortOrder: sections.length,
      isVisible: true,
    });
  }

  // 3. How Fixed Departures Work (.fd-how-section)
  if (howSec) {
    const html = howSec.html;
    const heading =
      stripTags((html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i) || [])[1] || '') ||
      'How Fixed Departures Work';
    const subtitle = stripTags(
      (html.match(/<p[^>]*class="[^"]*fd-section-subtitle[^"]*"[^>]*>([\s\S]*?)<\/p>/i) || [])[1] || ''
    );
    const stepChunks = html.split(/<div\b[^>]*class="[^"]*fd-step-card[^"]*"[^>]*>/i).slice(1);
    const steps = stepChunks
      .map((chunk, idx) => {
        const stepNumber =
          stripTags((chunk.match(/<span[^>]*class="[^"]*fd-step-num[^"]*"[^>]*>([\s\S]*?)<\/span>/i) || [])[1] || '') ||
          String(idx + 1);
        const title = stripTags((chunk.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i) || [])[1] || '');
        const description = stripTags((chunk.match(/<p[^>]*>([\s\S]*?)<\/p>/i) || [])[1] || '');
        return title ? { stepNumber, title, description } : null;
      })
      .filter(Boolean);

    sections.push({
      sectionKey: 'how-it-works',
      blockType: 'timeline_steps',
      heading,
      subheading: subtitle || null,
      contentJson: {
        layoutStyle: 'fixed_departures_how_it_works',
        heading,
        subtitle,
        steps,
      },
      sortOrder: sections.length,
      isVisible: true,
    });
  }

  // 4. Fixed Departure FAQs (#faq)
  if (faqSec) {
    const html = faqSec.html;
    const heading =
      stripTags((html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i) || [])[1] || '') ||
      'Fixed Departure FAQs';
    const subtitle = stripTags(
      (html.match(/<p[^>]*class="[^"]*fd-section-subtitle[^"]*"[^>]*>([\s\S]*?)<\/p>/i) || [])[1] || ''
    );
    const faqChunks = html.split(/<div\b[^>]*class="[^"]*faq-accordion-item[^"]*"[^>]*>/i).slice(1);
    const items = faqChunks
      .map((chunk) => {
        const question = stripTags(
          (chunk.match(/<span[^>]*class="[^"]*faq-question-title[^"]*"[^>]*>([\s\S]*?)<\/span>/i) || [])[1] || ''
        );
        const answer = stripTags(
          (chunk.match(/<div[^>]*class="[^"]*faq-accordion-body[^"]*"[^>]*>([\s\S]*?)<\/div>/i) || [])[1] || ''
        );
        return question && answer ? { question, answer } : null;
      })
      .filter(Boolean);

    sections.push({
      sectionKey: 'faq',
      blockType: 'faq_list',
      heading,
      subheading: subtitle || null,
      contentJson: {
        layoutStyle: 'fixed_departures_faq',
        heading,
        subtitle,
        items,
      },
      sortOrder: sections.length,
      isVisible: true,
    });
  }

  return sections;
}
