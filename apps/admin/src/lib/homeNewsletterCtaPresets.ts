export type NewsletterCardTheme = 'forest_emerald' | 'deep_navy' | 'summit_pine';

export interface HomeNewsletterCtaData {
  layoutStyle: 'home_newsletter_cta';
  description: string;
  emailLabel: string;
  emailPlaceholder: string;
  emailAriaLabel: string;
  buttonLabel: string;
  formId: string;
  successMessage: string;
  showLaptopGraphic: boolean;
  laptopImageUrl: string;
  laptopImageAlt: string;
  showBrandBadge: boolean;
  brandLogoUrl: string;
  brandLogoAlt: string;
  showDecorRing: boolean;
  enableIsometricTilt: boolean;
  showMountainBackdrop: boolean;
  backgroundImageUrl: string;
  cardTheme: NewsletterCardTheme;
}

export const DEFAULT_HOME_NEWSLETTER_CTA_HEADING = 'Subscribe to Our Newsletter';

export const DEFAULT_HOME_NEWSLETTER_CTA_SUBHEADING =
  'Keep up on our always evolving trekking routes, weather advisories, and guide tips. Enter your e-mail address and subscribe to our newsletter. You can cancel at any time.';

export const NEWSLETTER_CARD_THEME_OPTIONS: Array<{
  value: NewsletterCardTheme;
  label: string;
  desc: string;
  gradient: string;
  shadow: string;
  ringColor: string;
}> = [
  {
    value: 'forest_emerald',
    label: 'Forest Emerald (Homepage Default)',
    desc: 'Exact #153A26 → #1A4D33 → #0F3322 gradient from index.html',
    gradient: 'linear-gradient(135deg, #153A26 0%, #1A4D33 50%, #0F3322 100%)',
    shadow: '0 25px 60px rgba(15, 42, 28, 0.45)',
    ringColor: 'rgba(52, 211, 153, 0.15)',
  },
  {
    value: 'deep_navy',
    label: 'Deep Himalayan Navy',
    desc: 'Brand navy gradient (#071D36 → #0F2C4D → #0A2540)',
    gradient: 'linear-gradient(135deg, #071D36 0%, #0F2C4D 55%, #0A2540 100%)',
    shadow: '0 25px 60px rgba(7, 29, 54, 0.45)',
    ringColor: 'rgba(56, 189, 248, 0.16)',
  },
  {
    value: 'summit_pine',
    label: 'Summit Pine & Slate',
    desc: 'Rich alpine spruce (#0F2F28 → #134E4A → #0D2923)',
    gradient: 'linear-gradient(135deg, #0F2F28 0%, #134E4A 50%, #0D2923 100%)',
    shadow: '0 25px 60px rgba(15, 47, 40, 0.45)',
    ringColor: 'rgba(45, 212, 191, 0.16)',
  },
];

export const NEWSLETTER_LAPTOP_PHOTO_SUGGESTIONS: Array<{
  label: string;
  url: string;
  alt: string;
}> = [
  {
    label: 'Mardi Himal High Camp Sunrise (Default)',
    url: 'images/treks/mardi-himal/mardi-himal-high-camp-sunrise-06.jpg',
    alt: 'Namaste Hiking Trek Newsletter Preview - High Camp Sunrise',
  },
  {
    label: 'Everest Base Camp Mountain Panorama',
    url: 'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
    alt: 'Namaste Hiking Trek Newsletter Preview - Everest Panorama',
  },
  {
    label: 'Annapurna Base Camp Himalayan View',
    url: 'images/treks/annapurna-base-camp/annapurna-base-camp-sunrise-peaks-01.jpg',
    alt: 'Namaste Hiking Trek Newsletter Preview - Annapurna Sunrise',
  },
  {
    label: 'Himalayas Hero Landscape',
    url: 'images/hero-himalayas.jpg',
    alt: 'Namaste Hiking Trek Newsletter Preview - Nepal Himalayas',
  },
];

export const DEFAULT_HOME_NEWSLETTER_CTA_DATA: HomeNewsletterCtaData = {
  layoutStyle: 'home_newsletter_cta',
  description: DEFAULT_HOME_NEWSLETTER_CTA_SUBHEADING,
  emailLabel: 'Email Address',
  emailPlaceholder: 'Enter e-mail address',
  emailAriaLabel: 'Email Address for Newsletter',
  buttonLabel: 'SUBSCRIBE',
  formId: 'newsletter-form',
  successMessage: 'Subscribed! Thank you for joining Namaste Hiking Trek updates.',
  showLaptopGraphic: true,
  laptopImageUrl: 'images/treks/mardi-himal/mardi-himal-high-camp-sunrise-06.jpg',
  laptopImageAlt: 'Namaste Hiking Trek Newsletter Preview - High Camp Sunrise',
  showBrandBadge: true,
  brandLogoUrl: 'images/logo.png',
  brandLogoAlt: 'Namaste Hiking Trek Logo',
  showDecorRing: true,
  enableIsometricTilt: true,
  showMountainBackdrop: true,
  backgroundImageUrl: 'images/himalayan-bg.jpg',
  cardTheme: 'forest_emerald',
};

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

const VALID_THEMES = new Set<NewsletterCardTheme>([
  'forest_emerald',
  'deep_navy',
  'summit_pine',
]);

export function getNewsletterCardThemeMeta(theme: NewsletterCardTheme) {
  return (
    NEWSLETTER_CARD_THEME_OPTIONS.find((t) => t.value === theme) ||
    NEWSLETTER_CARD_THEME_OPTIONS[0]
  );
}

export function cloneDefaultHomeNewsletterCtaData(): HomeNewsletterCtaData {
  return { ...DEFAULT_HOME_NEWSLETTER_CTA_DATA };
}

export function normalizeHomeNewsletterCtaData(
  contentJson: Record<string, unknown> | null | undefined,
  fallbackSubheading?: string | null
): HomeNewsletterCtaData {
  const raw = asObj(contentJson);
  const rawTheme = asStr(raw.cardTheme).trim() as NewsletterCardTheme;
  const fallbackDesc =
    asStr(raw.description).trim() ||
    asStr(raw.body).trim() ||
    asStr(fallbackSubheading).trim() ||
    DEFAULT_HOME_NEWSLETTER_CTA_DATA.description;

  const rawButton =
    asStr(raw.buttonLabel).trim() ||
    (raw.layoutStyle === 'home_newsletter_cta'
      ? asStr(raw.ctaLabel || raw.ctaText).trim()
      : '') ||
    DEFAULT_HOME_NEWSLETTER_CTA_DATA.buttonLabel;

  return {
    layoutStyle: 'home_newsletter_cta',
    description:
      raw.description !== undefined ? asStr(raw.description) : fallbackDesc,
    emailLabel:
      raw.emailLabel !== undefined
        ? asStr(raw.emailLabel)
        : DEFAULT_HOME_NEWSLETTER_CTA_DATA.emailLabel,
    emailPlaceholder:
      raw.emailPlaceholder !== undefined
        ? asStr(raw.emailPlaceholder)
        : DEFAULT_HOME_NEWSLETTER_CTA_DATA.emailPlaceholder,
    emailAriaLabel:
      raw.emailAriaLabel !== undefined
        ? asStr(raw.emailAriaLabel)
        : DEFAULT_HOME_NEWSLETTER_CTA_DATA.emailAriaLabel,
    buttonLabel: rawButton,
    formId:
      asStr(raw.formId).trim() || DEFAULT_HOME_NEWSLETTER_CTA_DATA.formId,
    successMessage:
      raw.successMessage !== undefined
        ? asStr(raw.successMessage)
        : DEFAULT_HOME_NEWSLETTER_CTA_DATA.successMessage,
    showLaptopGraphic: raw.showLaptopGraphic !== false,
    laptopImageUrl:
      raw.laptopImageUrl !== undefined
        ? asStr(raw.laptopImageUrl)
        : DEFAULT_HOME_NEWSLETTER_CTA_DATA.laptopImageUrl,
    laptopImageAlt:
      raw.laptopImageAlt !== undefined
        ? asStr(raw.laptopImageAlt)
        : DEFAULT_HOME_NEWSLETTER_CTA_DATA.laptopImageAlt,
    showBrandBadge: raw.showBrandBadge !== false,
    brandLogoUrl:
      raw.brandLogoUrl !== undefined
        ? asStr(raw.brandLogoUrl)
        : DEFAULT_HOME_NEWSLETTER_CTA_DATA.brandLogoUrl,
    brandLogoAlt:
      raw.brandLogoAlt !== undefined
        ? asStr(raw.brandLogoAlt)
        : DEFAULT_HOME_NEWSLETTER_CTA_DATA.brandLogoAlt,
    showDecorRing: raw.showDecorRing !== false,
    enableIsometricTilt: raw.enableIsometricTilt !== false,
    showMountainBackdrop: raw.showMountainBackdrop !== false,
    backgroundImageUrl:
      raw.backgroundImageUrl !== undefined
        ? asStr(raw.backgroundImageUrl)
        : DEFAULT_HOME_NEWSLETTER_CTA_DATA.backgroundImageUrl,
    cardTheme: VALID_THEMES.has(rawTheme) ? rawTheme : 'forest_emerald',
  };
}

export function serializeHomeNewsletterCtaContent(
  existing: Record<string, unknown> | null | undefined,
  data: HomeNewsletterCtaData
): Record<string, unknown> {
  return {
    ...(existing || {}),
    layoutStyle: 'home_newsletter_cta',
    description: data.description,
    emailLabel: data.emailLabel,
    emailPlaceholder: data.emailPlaceholder,
    emailAriaLabel: data.emailAriaLabel,
    buttonLabel: data.buttonLabel,
    formId: data.formId,
    successMessage: data.successMessage,
    showLaptopGraphic: data.showLaptopGraphic,
    laptopImageUrl: data.laptopImageUrl,
    laptopImageAlt: data.laptopImageAlt,
    showBrandBadge: data.showBrandBadge,
    brandLogoUrl: data.brandLogoUrl,
    brandLogoAlt: data.brandLogoAlt,
    showDecorRing: data.showDecorRing,
    enableIsometricTilt: data.enableIsometricTilt,
    showMountainBackdrop: data.showMountainBackdrop,
    backgroundImageUrl: data.backgroundImageUrl,
    cardTheme: data.cardTheme,
    // Keep generic cta_banner fallback fields cleanly populated
    body: data.description,
    ctaLabel: data.buttonLabel || 'SUBSCRIBE',
    ctaText: data.buttonLabel || 'SUBSCRIBE',
    ctaUrl: '#newsletter-form',
  };
}
