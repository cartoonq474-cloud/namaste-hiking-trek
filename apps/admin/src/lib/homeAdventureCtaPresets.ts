export type AdventureCtaActionType = 'inquiry_modal' | 'link';
export type AdventureCtaOverlayPreset = 'midnight' | 'deep_alpine' | 'emerald_dusk';
export type AdventureCtaFocalPosition = 'center center' | 'center top' | 'center bottom';

export interface HomeAdventureCtaData {
  layoutStyle: 'home_adventure_cta';
  eyebrow: string;
  ctaLabel: string;
  ctaActionType: AdventureCtaActionType;
  ctaUrl: string;
  ctaOpenInNewTab: boolean;
  inquiryContext: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  backgroundImageUrl: string;
  backgroundPosition: AdventureCtaFocalPosition;
  overlayPreset: AdventureCtaOverlayPreset;
  minHeightPx: number;
  borderRadiusPx: number;
}

export const DEFAULT_HOME_ADVENTURE_CTA_HEADING = 'Are You Ready to Start Your Adventure?';

export const DEFAULT_HOME_ADVENTURE_CTA_SUBHEADING =
  "Don't wait any longer. Start planning your dream Himalayan expedition today. Contact us to discuss your travel needs and let us handle all the details.";

export const DEFAULT_HOME_ADVENTURE_CTA_DATA: HomeAdventureCtaData = {
  layoutStyle: 'home_adventure_cta',
  eyebrow: '',
  ctaLabel: 'Join a Moment',
  ctaActionType: 'inquiry_modal',
  ctaUrl: '/custom-plan',
  ctaOpenInNewTab: false,
  inquiryContext: '',
  secondaryCtaLabel: '',
  secondaryCtaUrl: '',
  backgroundImageUrl: 'images/hero-himalayas.jpg',
  backgroundPosition: 'center center',
  overlayPreset: 'midnight',
  minHeightPx: 480,
  borderRadiusPx: 40,
};

export interface AdventureCtaOverlayOption {
  value: AdventureCtaOverlayPreset;
  label: string;
  description: string;
  gradientCss: string;
}

export const ADVENTURE_CTA_OVERLAY_OPTIONS: AdventureCtaOverlayOption[] = [
  {
    value: 'midnight',
    label: 'Midnight Navy (Live Default)',
    description: 'Matches index.html — subtle top clarity fading into deep Himalayan navy.',
    gradientCss: 'linear-gradient(180deg, rgba(7, 29, 54, 0.45) 0%, rgba(7, 29, 54, 0.8) 100%)',
  },
  {
    value: 'deep_alpine',
    label: 'Deep Alpine Contrast',
    description: 'Higher contrast veil for bright snow-capped mountain photos.',
    gradientCss: 'linear-gradient(180deg, rgba(7, 29, 54, 0.58) 0%, rgba(7, 29, 54, 0.88) 100%)',
  },
  {
    value: 'emerald_dusk',
    label: 'Emerald Dusk',
    description: 'Subtle forest-emerald tint blending into dark midnight navy.',
    gradientCss: 'linear-gradient(180deg, rgba(6, 52, 46, 0.48) 0%, rgba(7, 29, 54, 0.84) 100%)',
  },
];

export const ADVENTURE_CTA_FOCAL_OPTIONS: Array<{
  value: AdventureCtaFocalPosition;
  label: string;
}> = [
  { value: 'center center', label: 'Center (Default)' },
  { value: 'center top', label: 'Upper Peaks' },
  { value: 'center bottom', label: 'Lower Valley' },
];

export const ADVENTURE_CTA_BACKDROP_PRESETS = [
  { label: 'Hero Himalayas (Default)', url: 'images/hero-himalayas.jpg' },
  { label: 'Himalayan Panorama', url: 'images/himalayan-bg.jpg' },
];

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

export function getAdventureCtaOverlayGradient(preset: AdventureCtaOverlayPreset): string {
  return (
    ADVENTURE_CTA_OVERLAY_OPTIONS.find((opt) => opt.value === preset)?.gradientCss ||
    ADVENTURE_CTA_OVERLAY_OPTIONS[0].gradientCss
  );
}

export function cloneDefaultHomeAdventureCtaData(): HomeAdventureCtaData {
  return { ...DEFAULT_HOME_ADVENTURE_CTA_DATA };
}

export function normalizeHomeAdventureCtaData(
  contentJson: Record<string, unknown> | null | undefined
): HomeAdventureCtaData {
  const raw = asObj(contentJson);
  const rawAction = asStr(raw.ctaActionType).trim().toLowerCase();
  const rawUrl = asStr(raw.ctaUrl).trim();
  const ctaActionType: AdventureCtaActionType =
    rawAction === 'link' || rawAction === 'inquiry_modal'
      ? rawAction
      : raw.ctaOpensInquiryModal === false
        ? 'link'
        : raw.ctaOpensInquiryModal === true
          ? 'inquiry_modal'
          : raw.layoutStyle === 'home_adventure_cta'
            ? 'inquiry_modal'
            : rawUrl && rawUrl !== '/custom-plan' && rawUrl !== '#inquiry-modal'
              ? 'link'
              : 'inquiry_modal';

  const rawOverlay = asStr(raw.overlayPreset).trim().toLowerCase() as AdventureCtaOverlayPreset;
  const overlayPreset: AdventureCtaOverlayPreset = ADVENTURE_CTA_OVERLAY_OPTIONS.some(
    (opt) => opt.value === rawOverlay
  )
    ? rawOverlay
    : DEFAULT_HOME_ADVENTURE_CTA_DATA.overlayPreset;

  const rawFocal = asStr(raw.backgroundPosition).trim().toLowerCase() as AdventureCtaFocalPosition;
  const backgroundPosition: AdventureCtaFocalPosition = ADVENTURE_CTA_FOCAL_OPTIONS.some(
    (opt) => opt.value === rawFocal
  )
    ? rawFocal
    : DEFAULT_HOME_ADVENTURE_CTA_DATA.backgroundPosition;

  const parsedHeight = Number(raw.minHeightPx);
  const minHeightPx =
    Number.isFinite(parsedHeight) && parsedHeight >= 280 && parsedHeight <= 680
      ? Math.round(parsedHeight)
      : DEFAULT_HOME_ADVENTURE_CTA_DATA.minHeightPx;

  const parsedRadius = Number(raw.borderRadiusPx);
  const borderRadiusPx =
    Number.isFinite(parsedRadius) && parsedRadius >= 0 && parsedRadius <= 64
      ? Math.round(parsedRadius)
      : DEFAULT_HOME_ADVENTURE_CTA_DATA.borderRadiusPx;

  const savedLabel = asStr(raw.ctaLabel || raw.ctaText).trim();
  const isLegacyUnmigratedDefault =
    raw.layoutStyle !== 'home_adventure_cta' &&
    (savedLabel === '' || savedLabel === 'Plan Your Trek');

  return {
    layoutStyle: 'home_adventure_cta',
    eyebrow: asStr(raw.eyebrow),
    ctaLabel: isLegacyUnmigratedDefault
      ? DEFAULT_HOME_ADVENTURE_CTA_DATA.ctaLabel
      : savedLabel || DEFAULT_HOME_ADVENTURE_CTA_DATA.ctaLabel,
    ctaActionType,
    ctaUrl: rawUrl || DEFAULT_HOME_ADVENTURE_CTA_DATA.ctaUrl,
    ctaOpenInNewTab: Boolean(raw.ctaOpenInNewTab),
    inquiryContext: asStr(raw.inquiryContext),
    secondaryCtaLabel: asStr(raw.secondaryCtaLabel),
    secondaryCtaUrl: asStr(raw.secondaryCtaUrl),
    backgroundImageUrl:
      raw.backgroundImageUrl !== undefined
        ? asStr(raw.backgroundImageUrl)
        : raw.imageUrl !== undefined
          ? asStr(raw.imageUrl)
          : DEFAULT_HOME_ADVENTURE_CTA_DATA.backgroundImageUrl,
    backgroundPosition,
    overlayPreset,
    minHeightPx,
    borderRadiusPx,
  };
}

export function serializeHomeAdventureCtaContent(
  existing: Record<string, unknown> | null | undefined,
  data: HomeAdventureCtaData
): Record<string, unknown> {
  return {
    ...(existing || {}),
    layoutStyle: 'home_adventure_cta',
    eyebrow: data.eyebrow,
    ctaLabel: data.ctaLabel,
    ctaText: data.ctaLabel,
    ctaActionType: data.ctaActionType,
    ctaOpensInquiryModal: data.ctaActionType === 'inquiry_modal',
    ctaUrl: data.ctaUrl,
    ctaOpenInNewTab: data.ctaOpenInNewTab,
    inquiryContext: data.inquiryContext,
    secondaryCtaLabel: data.secondaryCtaLabel,
    secondaryCtaUrl: data.secondaryCtaUrl,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    backgroundPosition: data.backgroundPosition,
    overlayPreset: data.overlayPreset,
    minHeightPx: data.minHeightPx,
    borderRadiusPx: data.borderRadiusPx,
  };
}
