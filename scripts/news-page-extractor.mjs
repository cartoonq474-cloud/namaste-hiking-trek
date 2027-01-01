/**
 * Dedicated structured HTML parser for `news.html` (all 4 sections).
 * Produces rich `news_*` `contentJson` blocks mirroring the Admin Dashboard's
 * 4 /news visual section studios:
 *   1. news_hero_showcase
 *   2. news_featured_story
 *   3. news_dispatches_grid
 *   4. news_newsletter_cta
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
    .replace(/&darr;/g, '↓')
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

function cleanAsset(src) {
  return String(src || '').replace(/^(\.\.\/)+/, '').replace(/^\/+/, '').trim();
}

function cleanHref(href) {
  return String(href || '').replace(/\.html$/i, '').trim();
}

export function extractNewsPageSections(topSections, fullHtml = '') {
  const sections = [];

  const heroSec =
    topSections.find((s) => /news-hero/i.test(s.className || '')) || topSections[0];
  const featuredSec =
    topSections.find((s) => s.id === 'featured-news') || topSections[1];
  const dispatchesSec =
    topSections.find((s) => s.id === 'latest-news' || /news-container/i.test(s.html)) ||
    topSections[2];
  const newsletterSec =
    topSections.find((s) => /news-newsletter-form/i.test(s.html)) || topSections[3];

  // 1. News Editorial Hero Banner (.news-hero)
  if (heroSec) {
    const html = heroSec.html;
    const h1Inner = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '';
    const spanMatch = h1Inner.match(/<span[^>]*>([\s\S]*?)<\/span>/i);
    const titleHighlight = stripTags(spanMatch ? spanMatch[1] : '');
    const titlePrefix = stripTags(spanMatch ? h1Inner.replace(spanMatch[0], '') : h1Inner);
    const fullHeading = [titlePrefix, titleHighlight].filter(Boolean).join(' ');

    const description = stripTags(
      (html.match(/<p[^>]*class="[^"]*news-hero-desc[^"]*"[^>]*>([\s\S]*?)<\/p>/i) ||
        html.match(/<p[^>]*>([\s\S]*?)<\/p>/i) ||
        [])[1] || ''
    );

    const primaryMatch = html.match(
      /<a\b([^>]*)class="[^"]*news-hero-btn-primary[^"]*"([^>]*)>([\s\S]*?)<\/a>/i
    );
    const primaryCtaUrl = primaryMatch
      ? cleanHref(attr(`<a ${primaryMatch[1]} ${primaryMatch[2]}>`, 'href'))
      : 'news/nepal-trekking-permits-and-flight-logistics-update-2027';
    const primaryCtaLabel = primaryMatch
      ? stripTags(primaryMatch[3])
      : 'Read Latest Advisory';

    const secondaryMatch = html.match(
      /<a\b([^>]*)class="[^"]*news-hero-btn-glass[^"]*"([^>]*)>([\s\S]*?)<\/a>/i
    );
    const secondaryCtaUrl = secondaryMatch
      ? cleanHref(attr(`<a ${secondaryMatch[1]} ${secondaryMatch[2]}>`, 'href'))
      : '#latest-news';
    const secondaryCtaLabel = secondaryMatch
      ? stripTags(secondaryMatch[3])
      : 'Browse All Dispatches';

    const bgMatch = String(fullHtml || html).match(
      /\.news-hero[\s\S]*?url\(\s*['"]?([^'")]+)['"]?\s*\)/i
    );
    const backgroundImageUrl = cleanAsset(bgMatch ? bgMatch[1] : 'images/himalayan-bg.jpg');

    sections.push({
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: fullHeading || 'Himalayan Trekking News & Trail Updates',
      subheading: description || null,
      contentJson: {
        layoutStyle: 'news_hero_showcase',
        heroStyle: 'news_hero_showcase',
        titlePrefix: titlePrefix || 'Himalayan Trekking News &',
        titleHighlight: titleHighlight || 'Trail Updates',
        description,
        backgroundImageUrl,
        imageUrl: backgroundImageUrl,
        primaryCtaLabel,
        primaryCtaUrl,
        ctaLabel: primaryCtaLabel,
        ctaText: primaryCtaLabel,
        ctaUrl: primaryCtaUrl,
        secondaryCtaLabel,
        secondaryCtaUrl,
        showEmeraldGlow: true,
      },
      sortOrder: 0,
      isVisible: true,
    });
  }

  // 2. Featured News Story (#featured-news)
  if (featuredSec) {
    const html = featuredSec.html;
    const imgTag = (html.match(/<img\b[^>]*>/i) || [''])[0];
    const imageUrl = cleanAsset(attr(imgTag, 'src'));
    const imageAlt = attr(imgTag, 'alt');
    const categoryBadge =
      stripTags((html.match(/<span[^>]*class="[^"]*news-badge[^"]*"[^>]*>([\s\S]*?)<\/span>/i) || [])[1] || '') ||
      'Trail & Permits';
    const title = stripTags((html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i) || [])[1] || '');
    const excerpt = stripTags(
      (html.match(/<p[^>]*class="[^"]*news-featured-desc[^"]*"[^>]*>([\s\S]*?)<\/p>/i) || [])[1] || ''
    );
    const bylineRaw = stripTags(
      (html.match(/<p[^>]*class="[^"]*news-featured-meta[^"]*"[^>]*>([\s\S]*?)<\/p>/i) || [])[1] || ''
    );
    const bylineParts = bylineRaw.split(/[·•|]/).map((s) => s.trim()).filter(Boolean);
    const authorName = (bylineParts[0] || '').replace(/^by\s+/i, '').trim();
    const publishedLabel = bylineParts[1] || '';

    const linkMatch = html.match(/<a\b([^>]*)>([\s\S]*?)<\/a>/i);
    const ctaUrl = linkMatch ? cleanHref(attr(`<a ${linkMatch[1]}>`, 'href')) : '';
    const ctaLabel = linkMatch ? stripTags(linkMatch[2]) : 'Read Full Story →';
    const linkedNewsSlug = ctaUrl.startsWith('news/') ? ctaUrl.slice('news/'.length) : '';

    sections.push({
      sectionKey: 'featured-news',
      blockType: 'text_block',
      heading: title || 'Featured News Story',
      subheading: excerpt || null,
      contentJson: {
        layoutStyle: 'news_featured_story',
        categoryBadge,
        badge: categoryBadge,
        title,
        excerpt,
        authorName,
        publishedLabel,
        imageUrl,
        imageAlt: imageAlt || title,
        imageObjectPosition: 'center',
        ctaLabel,
        ctaUrl,
        linkedNewsSlug,
        eyebrow: categoryBadge,
        body: [excerpt, bylineRaw].filter(Boolean).join('\n\n'),
      },
      sortOrder: sections.length,
      isVisible: true,
    });
  }

  // 3. Latest News & Dispatches Grid (#latest-news / #news-container)
  if (dispatchesSec) {
    const html = dispatchesSec.html;
    const heading =
      stripTags((html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i) || [])[1] || '') ||
      'Latest News & Dispatches';
    const columns = /grid-2/i.test(html) && !/grid-3/i.test(html) ? 2 : 3;

    const filterMatches = [
      ...html.matchAll(/<button([^>]*)class="[^"]*news-filter-btn[^"]*"([^>]*)>([\s\S]*?)<\/button>/gi),
    ];
    const filters = filterMatches
      .map((m) => ({
        key: attr(`<button ${m[1]} ${m[2]}>`, 'data-filter') || 'all',
        label: stripTags(m[3]),
      }))
      .filter((f) => f.label);

    const cardMatches = [
      ...html.matchAll(/<article([^>]*)class="[^"]*news-card[^"]*"([^>]*)>([\s\S]*?)<\/article>/gi),
    ];
    const dispatches = [];
    for (let i = 0; i < cardMatches.length; i += 1) {
      const m = cardMatches[i];
      const openTag = `<article ${m[1]} ${m[2]}>`;
      const chunk = m[3];
      const categoryKey = attr(openTag, 'data-category') || 'trail-permits';
      const imgTag = (chunk.match(/<img\b[^>]*>/i) || [''])[0];
      const imageUrl = cleanAsset(attr(imgTag, 'src'));
      const imageAlt = attr(imgTag, 'alt');
      const category =
        stripTags((chunk.match(/<span[^>]*class="[^"]*news-card-cat[^"]*"[^>]*>([\s\S]*?)<\/span>/i) || [])[1] || '') ||
        'News';
      const publishedDate = stripTags(
        (chunk.match(/<span[^>]*class="[^"]*news-card-date[^"]*"[^>]*>([\s\S]*?)<\/span>/i) || [])[1] || ''
      );
      const title = stripTags((chunk.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i) || [])[1] || '');
      const excerpt = stripTags((chunk.match(/<p[^>]*>([\s\S]*?)<\/p>/i) || [])[1] || '');
      const linkMatch = chunk.match(/<a\b([^>]*)>([\s\S]*?)<\/a>/i);
      const linkUrl = linkMatch ? cleanHref(attr(`<a ${linkMatch[1]}>`, 'href')) : '';
      const linkLabel = linkMatch ? stripTags(linkMatch[2]) : 'Read Story →';
      if (!title) continue;

      dispatches.push({
        id: `dispatch-${i + 1}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32)}`,
        category,
        categoryKey,
        publishedDate,
        title,
        excerpt,
        imageUrl,
        imageAlt: imageAlt || title,
        linkLabel,
        linkUrl,
      });
    }

    sections.push({
      sectionKey: 'latest-news',
      blockType: 'feature_grid',
      heading,
      subheading: null,
      contentJson: {
        layoutStyle: 'news_dispatches_grid',
        heading,
        subheading: '',
        columns,
        filters:
          filters.length > 0
            ? filters
            : [
                { key: 'all', label: 'All News' },
                { key: 'trail-permits', label: 'Trail & Permits' },
                { key: 'seasonal-updates', label: 'Seasonal Updates' },
                { key: 'company-community', label: 'Company & Community' },
              ],
        dispatches,
        items: dispatches.map((d) => ({
          badge: d.category,
          title: d.title,
          description: d.excerpt,
          linkLabel: d.linkLabel,
          linkUrl: d.linkUrl,
          imageUrl: d.imageUrl,
          imageAlt: d.imageAlt,
        })),
      },
      sortOrder: sections.length,
      isVisible: true,
    });
  }

  // 4. Newsletter CTA Banner (#news-newsletter-form)
  if (newsletterSec) {
    const html = newsletterSec.html;
    const heading =
      stripTags((html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i) || [])[1] || '') ||
      'Subscribe to Himalayan Trail Updates';
    const description = stripTags((html.match(/<p[^>]*>([\s\S]*?)<\/p>/i) || [])[1] || '');
    const formTag = (html.match(/<form\b[^>]*>/i) || [''])[0];
    const formId = attr(formTag, 'id') || 'news-newsletter-form';
    const inputTag = (html.match(/<input\b[^>]*>/i) || [''])[0];
    const inputPlaceholder = attr(inputTag, 'placeholder') || 'Enter your email address';
    const fieldLabel = attr(inputTag, 'data-field-label') || 'Email Address';
    const buttonLabel =
      stripTags((html.match(/<button[^>]*>([\s\S]*?)<\/button>/i) || [])[1] || '') ||
      'Subscribe';

    sections.push({
      sectionKey: 'news-newsletter',
      blockType: 'cta_banner',
      heading,
      subheading: description || null,
      contentJson: {
        layoutStyle: 'news_newsletter_cta',
        heading,
        description,
        inputPlaceholder,
        fieldLabel,
        buttonLabel,
        formId,
        theme: 'navy',
        body: description,
        ctaLabel: buttonLabel,
        ctaUrl: `#${formId}`,
      },
      sortOrder: sections.length,
      isVisible: true,
    });
  }

  return sections;
}
