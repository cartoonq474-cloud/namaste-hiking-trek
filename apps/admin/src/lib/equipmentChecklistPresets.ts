/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for every section of the Namaste Hiking Trek Equipment Checklist page
 * (`equipment-checklist.html`).
 *
 * Sections covered 1-to-1:
 *  1. `equipment_hero_showcase`      — Full-viewport Himalayan guide hero (.guide-hero-section)
 *  2. `equipment_progress_tracker`   — Interactive localStorage packing progress bar (.checklist-progress-container)
 *  3. `equipment_checklist_category` — Individual categorized gear card (.checklist-group: Layering, Footwear, Packs, Headwear & Gloves, Accessories & Electronics)
 *  4. `equipment_checklist_all`      — Multi-category fallback studio (for legacy combined `checklist_categories` block)
 *  5. `equipment_rental_guide`       — Thamel Buy vs Rent comparison table + Local Guide Gear Inspection info callout (#rental-guide)
 *  6. `equipment_sidebar_nav`        — Sticky Quick Navigation & Related Guides sidebar (aside > .guide-sidebar-nav)
 */

export type EquipmentChecklistSectionKind =
  | 'equipment_hero_showcase'
  | 'equipment_progress_tracker'
  | 'equipment_checklist_category'
  | 'equipment_checklist_all'
  | 'equipment_rental_guide'
  | 'equipment_sidebar_nav';

export const EQUIPMENT_CHECKLIST_SECTION_LABELS: Record<
  EquipmentChecklistSectionKind,
  string
> = {
  equipment_hero_showcase: 'Checklist Hero',
  equipment_progress_tracker: 'Packing Progress Tracker',
  equipment_checklist_category: 'Gear Category Card',
  equipment_checklist_all: 'All Gear Categories',
  equipment_rental_guide: 'Thamel Rental Guide',
  equipment_sidebar_nav: 'Sticky Sidebar & Guides',
};

export type EquipmentIconKey =
  | 'layers'
  | 'footprints'
  | 'tent'
  | 'sun'
  | 'battery_charging'
  | 'tag'
  | 'check_square'
  | 'sleeping_bag'
  | 'jacket'
  | 'poles'
  | 'boots'
  | 'backpack'
  | 'shield'
  | 'compass'
  | 'first_aid'
  | 'info';

export type EquipmentBadgeType =
  | 'essential'
  | 'recommended'
  | 'optional'
  | 'included';

export type EquipmentRentalTone = 'emerald' | 'blue' | 'red' | 'amber';

export type EquipmentCalloutTone = 'info' | 'success' | 'warning' | 'emergency';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveEquipmentPreviewUrl(src: string): string {
  const s = String(src || '').trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asBool(val: unknown, fallback: boolean): boolean {
  return typeof val === 'boolean' ? val : fallback;
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function asArr<T = Record<string, unknown>>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

const VALID_ICONS = new Set<EquipmentIconKey>([
  'layers',
  'footprints',
  'tent',
  'sun',
  'battery_charging',
  'tag',
  'check_square',
  'sleeping_bag',
  'jacket',
  'poles',
  'boots',
  'backpack',
  'shield',
  'compass',
  'first_aid',
  'info',
]);

function asIcon(val: unknown, fallback: EquipmentIconKey): EquipmentIconKey {
  const s = asStr(val).trim() as EquipmentIconKey;
  return VALID_ICONS.has(s) ? s : fallback;
}

export function asBadgeType(
  val: unknown,
  fallback: EquipmentBadgeType = 'essential'
): EquipmentBadgeType {
  const s = asStr(val).trim().toLowerCase();
  if (s === 'essential' || s === 'recommended' || s === 'optional' || s === 'included') {
    return s;
  }
  return fallback;
}

export function getDefaultBadgeLabel(type: EquipmentBadgeType): string {
  switch (type) {
    case 'essential':
      return 'Essential';
    case 'recommended':
      return 'Recommended';
    case 'optional':
      return 'Optional';
    case 'included':
      return 'Provided by Us!';
  }
}

function asRentalTone(val: unknown, fallback: EquipmentRentalTone): EquipmentRentalTone {
  const s = asStr(val).trim().toLowerCase();
  if (s === 'emerald' || s === 'blue' || s === 'red' || s === 'amber') return s;
  return fallback;
}

function asCalloutTone(val: unknown, fallback: EquipmentCalloutTone): EquipmentCalloutTone {
  const s = asStr(val).trim().toLowerCase();
  if (s === 'info' || s === 'success' || s === 'warning' || s === 'emergency') return s;
  return fallback;
}

/**
 * Single source of truth for resolving whether a PageSectionItem should use
 * one of the dedicated Equipment Checklist Visual Studio editors.
 */
export function resolveEquipmentChecklistSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): EquipmentChecklistSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in EQUIPMENT_CHECKLIST_SECTION_LABELS) {
    return explicitStyle as EquipmentChecklistSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'equipment-checklist') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' && (key === 'hero' || key.includes('hero'))) {
    return 'equipment_hero_showcase';
  }
  if (
    key === 'packing_progress' ||
    key === 'packing-progress' ||
    key === 'progress_tracker' ||
    /packing progress/i.test(h)
  ) {
    return 'equipment_progress_tracker';
  }
  if (
    key === 'sidebar_nav' ||
    key === 'sidebar-nav' ||
    key === 'quick_nav' ||
    /checklist categories.*related guides|sticky sidebar/i.test(h)
  ) {
    return 'equipment_sidebar_nav';
  }
  if (
    sec.blockType === 'comparison_table' ||
    key === 'rental_guide' ||
    key === 'rental-guide' ||
    key === 'buying_vs_renting' ||
    /buying vs renting|thamel/i.test(h)
  ) {
    return 'equipment_rental_guide';
  }
  if (sec.blockType === 'checklist_group') {
    const groups = asArr(content.groups);
    if (key === 'checklist_categories' && groups.length > 1) {
      return 'equipment_checklist_all';
    }
    return 'equipment_checklist_category';
  }

  return null;
}

// ============================================================================
// 1. EQUIPMENT CHECKLIST HERO (.guide-hero-section)
// ============================================================================

export interface EquipmentHeroData {
  layoutStyle: 'equipment_hero_showcase';
  badge: string;
  title: string;
  description: string;
  backgroundImageUrl: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
}

export const DEFAULT_EQUIPMENT_HERO_DATA: EquipmentHeroData = {
  layoutStyle: 'equipment_hero_showcase',
  badge: '',
  title: 'Nepal Trekking Equipment Checklist',
  description:
    'Interactive packing checklist curated by veteran Himalayan Sherpa guides. Tick items off as you pack, with expert advice on buying vs renting gear in Kathmandu.',
  backgroundImageUrl: 'images/himalayan-bg.jpg',
  primaryCtaLabel: 'Start Packing Checklist',
  primaryCtaUrl: '#checklist-start',
  secondaryCtaLabel: 'Thamel Rental Rates',
  secondaryCtaUrl: '#rental-guide',
};

export function normalizeEquipmentHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): EquipmentHeroData {
  const raw = asObj(contentJson);
  return {
    layoutStyle: 'equipment_hero_showcase',
    badge: asStr(raw.badge),
    title: asStr(raw.title) || asStr(heading) || DEFAULT_EQUIPMENT_HERO_DATA.title,
    description:
      asStr(raw.description) ||
      asStr(subheading) ||
      DEFAULT_EQUIPMENT_HERO_DATA.description,
    backgroundImageUrl:
      asStr(raw.backgroundImageUrl) ||
      asStr(raw.imageUrl) ||
      DEFAULT_EQUIPMENT_HERO_DATA.backgroundImageUrl,
    primaryCtaLabel:
      asStr(raw.primaryCtaLabel) ||
      asStr(raw.ctaLabel) ||
      DEFAULT_EQUIPMENT_HERO_DATA.primaryCtaLabel,
    primaryCtaUrl:
      asStr(raw.primaryCtaUrl) ||
      asStr(raw.ctaUrl) ||
      DEFAULT_EQUIPMENT_HERO_DATA.primaryCtaUrl,
    secondaryCtaLabel:
      asStr(raw.secondaryCtaLabel) || DEFAULT_EQUIPMENT_HERO_DATA.secondaryCtaLabel,
    secondaryCtaUrl:
      asStr(raw.secondaryCtaUrl) || DEFAULT_EQUIPMENT_HERO_DATA.secondaryCtaUrl,
  };
}

export function serializeEquipmentHeroContent(
  existing: Record<string, unknown>,
  data: EquipmentHeroData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'equipment_hero_showcase',
    heroStyle: 'equipment_hero_showcase',
    badge: data.badge,
    title: data.title,
    description: data.description,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    ctaLabel: data.primaryCtaLabel,
    ctaUrl: data.primaryCtaUrl,
    primaryCtaLabel: data.primaryCtaLabel,
    primaryCtaUrl: data.primaryCtaUrl,
    secondaryCtaLabel: data.secondaryCtaLabel,
    secondaryCtaUrl: data.secondaryCtaUrl,
  };
}

// ============================================================================
// 2. INTERACTIVE PACKING PROGRESS TRACKER (.checklist-progress-container)
// ============================================================================

export interface EquipmentProgressTrackerData {
  layoutStyle: 'equipment_progress_tracker';
  title: string;
  counterTemplate: string;
  resetButtonLabel: string;
  resetConfirmMessage: string;
  storageKeyPrefix: string;
  enablePersistence: boolean;
  icon: EquipmentIconKey;
}

export const DEFAULT_EQUIPMENT_PROGRESS_DATA: EquipmentProgressTrackerData = {
  layoutStyle: 'equipment_progress_tracker',
  title: 'Your Packing Progress',
  counterTemplate: '{checked} of {total} items packed ({pct}%)',
  resetButtonLabel: 'Reset All',
  resetConfirmMessage: 'Reset your packing checklist?',
  storageKeyPrefix: 'nht_gear_',
  enablePersistence: true,
  icon: 'check_square',
};

export function normalizeEquipmentProgressData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): EquipmentProgressTrackerData {
  const raw = asObj(contentJson);
  return {
    layoutStyle: 'equipment_progress_tracker',
    title: asStr(raw.title) || asStr(heading) || DEFAULT_EQUIPMENT_PROGRESS_DATA.title,
    counterTemplate:
      asStr(raw.counterTemplate) || DEFAULT_EQUIPMENT_PROGRESS_DATA.counterTemplate,
    resetButtonLabel:
      asStr(raw.resetButtonLabel) || DEFAULT_EQUIPMENT_PROGRESS_DATA.resetButtonLabel,
    resetConfirmMessage:
      asStr(raw.resetConfirmMessage) ||
      DEFAULT_EQUIPMENT_PROGRESS_DATA.resetConfirmMessage,
    storageKeyPrefix:
      asStr(raw.storageKeyPrefix) || DEFAULT_EQUIPMENT_PROGRESS_DATA.storageKeyPrefix,
    enablePersistence: asBool(raw.enablePersistence, true),
    icon: asIcon(raw.icon, 'check_square'),
  };
}

export function serializeEquipmentProgressContent(
  existing: Record<string, unknown>,
  data: EquipmentProgressTrackerData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'equipment_progress_tracker',
    title: data.title,
    counterTemplate: data.counterTemplate,
    resetButtonLabel: data.resetButtonLabel,
    resetConfirmMessage: data.resetConfirmMessage,
    storageKeyPrefix: data.storageKeyPrefix,
    enablePersistence: data.enablePersistence,
    icon: data.icon,
    items: [
      {
        value: '30 Items',
        label: data.title,
        note: data.enablePersistence
          ? 'Saved automatically in browser localStorage'
          : 'Session-only checklist progress',
      },
    ],
  };
}

// ============================================================================
// 3. GEAR CHECKLIST CATEGORY CARD (.checklist-group)
// ============================================================================

export interface EquipmentGearItem {
  id: string;
  title: string;
  badgeType: EquipmentBadgeType;
  badgeLabel: string;
  description: string;
  highlightPrefix?: string;
}

export interface EquipmentCategoryData {
  layoutStyle: 'equipment_checklist_category';
  anchorId: string;
  icon: EquipmentIconKey;
  title: string;
  categoryBadgeType: EquipmentBadgeType;
  categoryBadgeLabel: string;
  intro: string;
  items: EquipmentGearItem[];
}

export const DEFAULT_EQUIPMENT_CATEGORIES: Record<string, EquipmentCategoryData> = {
  layering: {
    layoutStyle: 'equipment_checklist_category',
    anchorId: 'layering',
    icon: 'layers',
    title: '1. Clothing & 4-Layer System',
    categoryBadgeType: 'essential',
    categoryBadgeLabel: 'Essential',
    intro:
      'In the Himalayas, temperature swings from +20°C in sunny valleys down to -15°C above 4,000m. The 4-layer system (Wicking, Mid-Layer, Insulation, Shell) is non-negotiable.',
    items: [
      {
        id: 'gear-1',
        title: 'Thermal Base Layer Tops (2–3 pairs)',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'Moisture-wicking merino wool or high-grade synthetic. Never cotton, which holds moisture and chills you.',
      },
      {
        id: 'gear-2',
        title: 'Thermal Base Layer Bottoms (2 pairs)',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'Breathable merino wool leggings for cold mornings and sleeping at high altitudes.',
      },
      {
        id: 'gear-3',
        title: 'Fleece Jacket or Mid-Layer Pullover (1–2)',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'Polartec 200 or micro-grid fleece for warmth during chilly daytime ascents.',
      },
      {
        id: 'gear-4',
        title: 'Heavy Down Jacket (-15°C to -20°C rating)',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          '700–800 fill-power hooded down jacket. Essential for cold evenings in unheated teahouses. (Can be rented in Kathmandu for ~$2/day).',
      },
      {
        id: 'gear-5',
        title: 'Waterproof & Windproof Hard Shell Jacket',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'Gore-Tex or equivalent (15,000mm+ water column) with hood and underarm ventilation zips.',
      },
      {
        id: 'gear-6',
        title: 'Convertible / Quick-Dry Trekking Trousers (2 pairs)',
        badgeType: 'recommended',
        badgeLabel: 'Recommended',
        description:
          'Stretchy, abrasion-resistant pants that can roll up or zip off into shorts in warm lower valleys.',
      },
      {
        id: 'gear-7',
        title: 'Waterproof Rain Pants / Over-Trousers (1 pair)',
        badgeType: 'recommended',
        badgeLabel: 'Recommended',
        description:
          'Lightweight shell pants to slip over hiking trousers during sudden mountain rain or snow flurries.',
      },
    ],
  },
  footwear: {
    layoutStyle: 'equipment_checklist_category',
    anchorId: 'footwear',
    icon: 'footprints',
    title: '2. Footwear & Socks',
    categoryBadgeType: 'essential',
    categoryBadgeLabel: 'Essential',
    intro:
      'Your feet are your vehicle. Never embark on a trek in brand-new, unbroken boots!',
    items: [
      {
        id: 'gear-8',
        title: 'Waterproof Hiking Boots with Ankle Support',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'Broken-in leather or synthetic Gore-Tex boots with rugged Vibram lug soles.',
      },
      {
        id: 'gear-9',
        title: 'Merino Wool Trekking Socks (4–5 pairs)',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'Cushioned, naturally odor-resistant socks (e.g. Darn Tough or Smartwool). Bring 1 heavy pair reserved strictly for sleeping.',
      },
      {
        id: 'gear-10',
        title: 'Camp Shoes / Sandals / Down Booties (1 pair)',
        badgeType: 'recommended',
        badgeLabel: 'Recommended',
        description:
          'Slip-ons or running shoes to let your feet air out in the teahouse dining room after 6 hours on trail.',
      },
      {
        id: 'gear-11',
        title: 'Breathable Trekking Gaiters',
        badgeType: 'optional',
        badgeLabel: 'Optional',
        description:
          'Keeps snow, scree, and mud out of your boots on high passes (Thorong La, Cho La, Larkya La).',
      },
    ],
  },
  packs: {
    layoutStyle: 'equipment_checklist_category',
    anchorId: 'packs',
    icon: 'tent',
    title: '3. Packs & Sleeping Equipment',
    categoryBadgeType: 'essential',
    categoryBadgeLabel: 'Essential',
    intro: '',
    items: [
      {
        id: 'gear-12',
        title: 'Main Duffle Bag (60L–80L)',
        badgeType: 'included',
        badgeLabel: 'Provided by Us!',
        highlightPrefix:
          'Namaste Hiking Trek provides a complimentary heavy-duty waterproof expedition duffle bag',
        description: 'for our porter team to carry (weight limit 10–12kg).',
      },
      {
        id: 'gear-13',
        title: 'Daypack with Hip Belt (25L–35L)',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'To carry your daytime essentials: 2L water, rain jacket, fleece, sunblock, camera, passport, and snacks.',
      },
      {
        id: 'gear-14',
        title: 'Rain Cover for Daypack',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'Waterproof elastic cover to protect electronics and spare layers during afternoon downpours.',
      },
      {
        id: 'gear-15',
        title: '4-Season Down Sleeping Bag (-15°C to -20°C)',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'Teahouse rooms are unheated and blankets are limited. (High quality sleeping bags can be rented in Kathmandu for ~$2/day).',
      },
      {
        id: 'gear-16',
        title: 'Cotton / Silk Sleeping Bag Liner',
        badgeType: 'recommended',
        badgeLabel: 'Recommended',
        description:
          'Adds 3°C of thermal warmth and keeps your rental sleeping bag clean and fresh.',
      },
      {
        id: 'gear-17',
        title: 'Waterproof Dry Bags / Compression Sacks (2–3)',
        badgeType: 'recommended',
        badgeLabel: 'Recommended',
        description:
          'To pack clothing into waterproof bundles inside your porter duffle.',
      },
    ],
  },
  protection: {
    layoutStyle: 'equipment_checklist_category',
    anchorId: 'protection',
    icon: 'sun',
    title: '4. Headwear & Gloves',
    categoryBadgeType: 'essential',
    categoryBadgeLabel: 'Essential',
    intro: '',
    items: [
      {
        id: 'gear-18',
        title: 'UV Category 3 or 4 Glacier Sunglasses',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'High altitude UV reflection from snow can cause painful snow-blindness. Must offer 100% UVA/UVB protection.',
      },
      {
        id: 'gear-19',
        title: 'Sun Hat / Wide-Brim Cap',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description: 'Protects scalp, neck, and face during sunny daytime ascents.',
      },
      {
        id: 'gear-20',
        title: 'Thermal Wool / Fleece Beanie',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description: 'Covers ears completely for freezing mornings and night walking.',
      },
      {
        id: 'gear-21',
        title: 'Buff / Microfiber Neck Gaiter (2)',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'Crucial protection against the dry, dusty air that causes the infamous "Khumbu cough".',
      },
      {
        id: 'gear-22',
        title: 'Lightweight Touchscreen Liner Gloves',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description: 'For taking photos and mild chilly mornings.',
      },
      {
        id: 'gear-23',
        title: 'Heavy Waterproof Insulated Gloves / Mittens',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'Windproof, fleece-lined outer gloves for high pass crossings and sub-zero summit mornings.',
      },
    ],
  },
  electronics: {
    layoutStyle: 'equipment_checklist_category',
    anchorId: 'electronics',
    icon: 'battery_charging',
    title: '5. Accessories & Electronics',
    categoryBadgeType: 'essential',
    categoryBadgeLabel: 'Essential',
    intro: '',
    items: [
      {
        id: 'gear-24',
        title: 'Trekking Poles (Pair, Collapsible)',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'Reduces knee impact by up to 25% on rocky descents and provides stability on icy trails.',
      },
      {
        id: 'gear-25',
        title: 'LED Headlamp (250+ Lumens) + Spare Batteries',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'Vital for 4:00 AM summit pushes (Kala Patthar, Poon Hill) and unlit teahouses at night.',
      },
      {
        id: 'gear-26',
        title: 'High-Capacity Power Bank (20,000 mAh)',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'Cold temperatures deplete battery life rapidly. A power bank saves on high teahouse charging fees.',
      },
      {
        id: 'gear-27',
        title: 'Wide-Mouth Water Bottles (2 x 1-Liter Nalgene)',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'Must withstand boiling water. At night, fill with hot water and slide into your sleeping bag as a hot-water bottle!',
      },
      {
        id: 'gear-28',
        title: 'Water Purification Tablets / Filter',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'Chlorine dioxide drops or Aquatabs to avoid single-use plastic bottles on trails.',
      },
      {
        id: 'gear-29',
        title: 'High SPF 50+ Sunscreen & Lip Balm with Zinc',
        badgeType: 'essential',
        badgeLabel: 'Essential',
        description:
          'UV intensity increases by 10-12% for every 1,000m gained. Reapply multiple times daily.',
      },
      {
        id: 'gear-30',
        title: 'Quick-Dry Microfiber Towel & Biodegradable Wipes',
        badgeType: 'recommended',
        badgeLabel: 'Recommended',
        description:
          'Teahouses do not supply towels. Wet wipes are invaluable for quick hygiene on freezing evenings.',
      },
    ],
  },
};

function inferCategoryDefault(sectionKey?: string, heading?: string | null): EquipmentCategoryData {
  const k = String(sectionKey || '').trim().toLowerCase();
  const h = String(heading || '').trim().toLowerCase();
  if (k === 'layering' || /clothing|layer/i.test(h)) return DEFAULT_EQUIPMENT_CATEGORIES.layering;
  if (k === 'footwear' || /footwear|socks|boots/i.test(h)) return DEFAULT_EQUIPMENT_CATEGORIES.footwear;
  if (k === 'packs' || /pack|sleeping/i.test(h)) return DEFAULT_EQUIPMENT_CATEGORIES.packs;
  if (k === 'protection' || /headwear|gloves|protection/i.test(h)) return DEFAULT_EQUIPMENT_CATEGORIES.protection;
  if (k === 'electronics' || /accessor|electronic|tech/i.test(h)) return DEFAULT_EQUIPMENT_CATEGORIES.electronics;
  return DEFAULT_EQUIPMENT_CATEGORIES.layering;
}

function normalizeGearItem(rawItem: Record<string, unknown>, idx: number, anchorPrefix: string): EquipmentGearItem {
  let title = asStr(rawItem.title || rawItem.label).trim();
  let badgeType = asBadgeType(rawItem.badgeType, rawItem.required === false ? 'optional' : 'essential');
  let badgeLabel = asStr(rawItem.badgeLabel).trim();

  // Gracefully strip legacy trailing badge text if imported from older format
  if (!rawItem.badgeType && title) {
    if (/\bprovided by us!?\s*$/i.test(title)) {
      title = title.replace(/\s*provided by us!?\s*$/i, '').trim();
      badgeType = 'included';
      badgeLabel = 'Provided by Us!';
    } else if (/\brecommended\s*$/i.test(title)) {
      title = title.replace(/\s*recommended\s*$/i, '').trim();
      badgeType = 'recommended';
      badgeLabel = 'Recommended';
    } else if (/\boptional\s*$/i.test(title)) {
      title = title.replace(/\s*optional\s*$/i, '').trim();
      badgeType = 'optional';
      badgeLabel = 'Optional';
    } else if (/\bessential\s*$/i.test(title)) {
      title = title.replace(/\s*essential\s*$/i, '').trim();
      badgeType = 'essential';
      badgeLabel = 'Essential';
    }
  }

  return {
    id: asStr(rawItem.id).trim() || `${anchorPrefix || 'gear'}-${idx + 1}`,
    title,
    badgeType,
    badgeLabel: badgeLabel || getDefaultBadgeLabel(badgeType),
    description: asStr(rawItem.description ?? rawItem.note).trim(),
    highlightPrefix: asStr(rawItem.highlightPrefix).trim() || undefined,
  };
}

export function normalizeEquipmentCategoryData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null,
  sectionKey?: string
): EquipmentCategoryData {
  const raw = asObj(contentJson);
  const fallback = inferCategoryDefault(sectionKey, heading);

  // Support both direct single-category fields AND `groups[0]` format
  const firstGroup = asObj(asArr(raw.groups)[0]);
  const anchorId =
    asStr(raw.anchorId || firstGroup.anchorId || sectionKey || fallback.anchorId)
      .trim()
      .replace(/^#/, '') || fallback.anchorId;

  const rawItems = Array.isArray(raw.items)
    ? asArr<Record<string, unknown>>(raw.items)
    : Array.isArray(firstGroup.items)
      ? asArr<Record<string, unknown>>(firstGroup.items)
      : [];

  const items =
    rawItems.length > 0
      ? rawItems.map((it, idx) => normalizeGearItem(it, idx, anchorId))
      : fallback.items.map((it) => ({ ...it }));

  const categoryBadgeType = asBadgeType(
    raw.categoryBadgeType || firstGroup.categoryBadgeType,
    fallback.categoryBadgeType
  );

  return {
    layoutStyle: 'equipment_checklist_category',
    anchorId,
    icon: asIcon(raw.icon || firstGroup.icon, fallback.icon),
    title:
      asStr(raw.title) ||
      asStr(firstGroup.title) ||
      asStr(heading) ||
      fallback.title,
    categoryBadgeType,
    categoryBadgeLabel:
      asStr(raw.categoryBadgeLabel || firstGroup.categoryBadgeLabel) ||
      getDefaultBadgeLabel(categoryBadgeType),
    intro:
      raw.intro !== undefined
        ? asStr(raw.intro)
        : firstGroup.subtitle !== undefined
          ? asStr(firstGroup.subtitle)
          : subheading !== undefined && subheading !== null
            ? asStr(subheading)
            : fallback.intro,
    items,
  };
}

export function serializeEquipmentCategoryContent(
  existing: Record<string, unknown>,
  data: EquipmentCategoryData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'equipment_checklist_category',
    anchorId: data.anchorId,
    icon: data.icon,
    title: data.title,
    categoryBadgeType: data.categoryBadgeType,
    categoryBadgeLabel: data.categoryBadgeLabel,
    intro: data.intro,
    items: data.items,
    // Keep backwards-compatible `groups` mirror for generic checklist tools
    groups: [
      {
        anchorId: data.anchorId,
        icon: data.icon,
        title: data.title,
        subtitle: data.intro,
        categoryBadgeType: data.categoryBadgeType,
        categoryBadgeLabel: data.categoryBadgeLabel,
        items: data.items.map((it) => ({
          id: it.id,
          label: it.title,
          note: it.highlightPrefix
            ? `${it.highlightPrefix} ${it.description}`.trim()
            : it.description,
          badgeType: it.badgeType,
          badgeLabel: it.badgeLabel,
          required: it.badgeType === 'essential',
        })),
      },
    ],
  };
}

// Multi-category legacy wrapper normalizer (when all 5 groups live inside one section)
export interface EquipmentAllCategoriesData {
  layoutStyle: 'equipment_checklist_all';
  categories: EquipmentCategoryData[];
}

export function normalizeEquipmentAllCategoriesData(
  contentJson: Record<string, unknown> | null | undefined
): EquipmentAllCategoriesData {
  const raw = asObj(contentJson);
  const rawGroups = asArr<Record<string, unknown>>(raw.groups);
  if (rawGroups.length === 0) {
    return {
      layoutStyle: 'equipment_checklist_all',
      categories: Object.values(DEFAULT_EQUIPMENT_CATEGORIES).map((c) => ({
        ...c,
        items: c.items.map((i) => ({ ...i })),
      })),
    };
  }
  return {
    layoutStyle: 'equipment_checklist_all',
    categories: rawGroups.map((g, idx) =>
      normalizeEquipmentCategoryData(
        g,
        asStr(g.title),
        asStr(g.subtitle),
        asStr(g.anchorId) || Object.keys(DEFAULT_EQUIPMENT_CATEGORIES)[idx]
      )
    ),
  };
}

export function serializeEquipmentAllCategoriesContent(
  existing: Record<string, unknown>,
  data: EquipmentAllCategoriesData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'equipment_checklist_all',
    groups: data.categories.map((cat) => ({
      anchorId: cat.anchorId,
      icon: cat.icon,
      title: cat.title,
      subtitle: cat.intro,
      categoryBadgeType: cat.categoryBadgeType,
      categoryBadgeLabel: cat.categoryBadgeLabel,
      items: cat.items.map((it) => ({
        id: it.id,
        title: it.title,
        label: it.title,
        description: it.description,
        note: it.highlightPrefix
          ? `${it.highlightPrefix} ${it.description}`.trim()
          : it.description,
        highlightPrefix: it.highlightPrefix,
        badgeType: it.badgeType,
        badgeLabel: it.badgeLabel,
        required: it.badgeType === 'essential',
      })),
    })),
  };
}

// ============================================================================
// 4. BUYING VS RENTING IN THAMEL, KATHMANDU (#rental-guide.checklist-rental-card)
// ============================================================================

export type EquipmentRecommendationKind = 'rent' | 'buy_or_rent' | 'buy_at_home' | 'provided';

export interface EquipmentRentalRow {
  gearName: string;
  icon: EquipmentIconKey;
  tone: EquipmentRentalTone;
  recommendationKind: EquipmentRecommendationKind;
  recommendationLabel: string;
  rentalRatePrimary: string;
  rentalRateSecondary: string;
  purchasePricePrimary: string;
  purchasePriceSecondary: string;
}

export interface EquipmentRentalGuideData {
  layoutStyle: 'equipment_rental_guide';
  anchorId: string;
  icon: EquipmentIconKey;
  heading: string;
  intro: string;
  columnHeaders: [string, string, string, string];
  rows: EquipmentRentalRow[];
  calloutTone: EquipmentCalloutTone;
  calloutStrong: string;
  calloutBody: string;
}

export const DEFAULT_EQUIPMENT_RENTAL_DATA: EquipmentRentalGuideData = {
  layoutStyle: 'equipment_rental_guide',
  anchorId: 'rental-guide',
  icon: 'tag',
  heading: 'Buying vs Renting Gear in Thamel, Kathmandu',
  intro:
    "You don't need to spend thousands on extreme expedition gear at home. Thamel, Kathmandu's tourist hub, is home to hundreds of gear shops where high-quality items can be rented or bought at a fraction of Western prices.",
  columnHeaders: [
    'Gear Item',
    'Buy or Rent?',
    'Rental Rate (Per Day)',
    'Purchase Price (Thamel)',
  ],
  rows: [
    {
      gearName: '4-Season Down Sleeping Bag (-20°C)',
      icon: 'sleeping_bag',
      tone: 'emerald',
      recommendationKind: 'rent',
      recommendationLabel: 'Rent',
      rentalRatePrimary: 'NPR 150 – 250',
      rentalRateSecondary: '($1.50 – $2.00)',
      purchasePricePrimary: 'NPR 12,000 – 25,000',
      purchasePriceSecondary: '($90 – $190)',
    },
    {
      gearName: 'Expedition Down Jacket (800FP)',
      icon: 'jacket',
      tone: 'emerald',
      recommendationKind: 'rent',
      recommendationLabel: 'Rent',
      rentalRatePrimary: 'NPR 150 – 250',
      rentalRateSecondary: '($1.50 – $2.00)',
      purchasePricePrimary: 'NPR 10,000 – 22,000',
      purchasePriceSecondary: '($75 – $165)',
    },
    {
      gearName: 'Trekking Poles (Pair)',
      icon: 'poles',
      tone: 'blue',
      recommendationKind: 'buy_or_rent',
      recommendationLabel: 'Buy or Rent',
      rentalRatePrimary: 'NPR 100',
      rentalRateSecondary: '($0.80)',
      purchasePricePrimary: 'NPR 1,500 – 3,000',
      purchasePriceSecondary: '($12 – $25)',
    },
    {
      gearName: 'Hiking Boots',
      icon: 'boots',
      tone: 'red',
      recommendationKind: 'buy_at_home',
      recommendationLabel: 'Buy at Home',
      rentalRatePrimary: 'Not recommended',
      rentalRateSecondary: '',
      purchasePricePrimary: 'Bring broken-in boots from home!',
      purchasePriceSecondary: '',
    },
  ],
  calloutTone: 'info',
  calloutStrong: 'Local Guide Gear Inspection:',
  calloutBody:
    'Our Namaste Hiking Trek guide will personally accompany you around trusted Thamel gear shops during your arrival briefing to inspect zippers, down loft, and fit before you pay any deposit.',
};

function splitPriceText(text: string): [string, string] {
  const clean = text.trim();
  const m = clean.match(/^(.*?)\s*(\([^)]*\))$/);
  if (m) return [m[1].trim(), m[2].trim()];
  return [clean, ''];
}

function inferRecommendationKind(label: string): {
  kind: EquipmentRecommendationKind;
  tone: EquipmentRentalTone;
} {
  const l = label.toLowerCase();
  if (/home|own/.test(l)) return { kind: 'buy_at_home', tone: 'red' };
  if (/buy\s*or\s*rent|either/.test(l)) return { kind: 'buy_or_rent', tone: 'blue' };
  if (/provided|included|free/.test(l)) return { kind: 'provided', tone: 'emerald' };
  return { kind: 'rent', tone: 'emerald' };
}

function inferGearIcon(name: string): EquipmentIconKey {
  const l = name.toLowerCase();
  if (/sleep|bag/.test(l)) return 'sleeping_bag';
  if (/jacket|down/.test(l)) return 'jacket';
  if (/pole/.test(l)) return 'poles';
  if (/boot|shoe|foot/.test(l)) return 'boots';
  if (/pack|duffle/.test(l)) return 'backpack';
  return 'tag';
}

export function normalizeEquipmentRentalData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): EquipmentRentalGuideData {
  const raw = asObj(contentJson);

  const rawHeaders = Array.isArray(raw.columnHeaders)
    ? raw.columnHeaders
    : Array.isArray(raw.columns)
      ? raw.columns
      : [];

  const columnHeaders: [string, string, string, string] = [
    asStr(rawHeaders[0]) || DEFAULT_EQUIPMENT_RENTAL_DATA.columnHeaders[0],
    asStr(rawHeaders[1]) || DEFAULT_EQUIPMENT_RENTAL_DATA.columnHeaders[1],
    asStr(rawHeaders[2]) || DEFAULT_EQUIPMENT_RENTAL_DATA.columnHeaders[2],
    asStr(rawHeaders[3]) || DEFAULT_EQUIPMENT_RENTAL_DATA.columnHeaders[3],
  ];

  let rows: EquipmentRentalRow[] = [];
  if (Array.isArray(raw.rentalRows) && raw.rentalRows.length > 0) {
    rows = asArr<Record<string, unknown>>(raw.rentalRows).map((r) => {
      const gearName = asStr(r.gearName);
      const recLabel = asStr(r.recommendationLabel) || 'Rent';
      const inferred = inferRecommendationKind(recLabel);
      const recKind = (
        ['rent', 'buy_or_rent', 'buy_at_home', 'provided'].includes(
          asStr(r.recommendationKind)
        )
          ? asStr(r.recommendationKind)
          : inferred.kind
      ) as EquipmentRecommendationKind;
      return {
        gearName,
        icon: asIcon(r.icon, inferGearIcon(gearName)),
        tone: asRentalTone(r.tone, inferred.tone),
        recommendationKind: recKind,
        recommendationLabel: recLabel,
        rentalRatePrimary: asStr(r.rentalRatePrimary),
        rentalRateSecondary: asStr(r.rentalRateSecondary),
        purchasePricePrimary: asStr(r.purchasePricePrimary),
        purchasePriceSecondary: asStr(r.purchasePriceSecondary),
      };
    });
  } else if (Array.isArray(raw.rows) && raw.rows.length > 0) {
    // Gracefully convert legacy string[][] rows from generic comparison_table
    rows = (raw.rows as unknown[]).map((row) => {
      const cells = Array.isArray(row) ? row.map((c) => asStr(c)) : [];
      const gearName = cells[0] || '';
      const recLabel = cells[1] || 'Rent';
      const inferred = inferRecommendationKind(recLabel);
      const [rentP, rentS] = splitPriceText(cells[2] || '');
      const [buyP, buyS] = splitPriceText(cells[3] || '');
      return {
        gearName,
        icon: inferGearIcon(gearName),
        tone: inferred.tone,
        recommendationKind: inferred.kind,
        recommendationLabel: recLabel,
        rentalRatePrimary: rentP,
        rentalRateSecondary: rentS,
        purchasePricePrimary: buyP,
        purchasePriceSecondary: buyS,
      };
    });
  }

  return {
    layoutStyle: 'equipment_rental_guide',
    anchorId: asStr(raw.anchorId) || DEFAULT_EQUIPMENT_RENTAL_DATA.anchorId,
    icon: asIcon(raw.icon, 'tag'),
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_EQUIPMENT_RENTAL_DATA.heading,
    intro:
      asStr(raw.intro) ||
      asStr(subheading) ||
      DEFAULT_EQUIPMENT_RENTAL_DATA.intro,
    columnHeaders,
    rows:
      rows.length > 0
        ? rows
        : DEFAULT_EQUIPMENT_RENTAL_DATA.rows.map((r) => ({ ...r })),
    calloutTone: asCalloutTone(raw.calloutTone, 'info'),
    calloutStrong:
      raw.calloutStrong !== undefined
        ? asStr(raw.calloutStrong)
        : DEFAULT_EQUIPMENT_RENTAL_DATA.calloutStrong,
    calloutBody:
      raw.calloutBody !== undefined
        ? asStr(raw.calloutBody)
        : asStr(raw.note) || DEFAULT_EQUIPMENT_RENTAL_DATA.calloutBody,
  };
}

export function serializeEquipmentRentalContent(
  existing: Record<string, unknown>,
  data: EquipmentRentalGuideData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'equipment_rental_guide',
    anchorId: data.anchorId,
    icon: data.icon,
    heading: data.heading,
    intro: data.intro,
    columnHeaders: data.columnHeaders,
    rentalRows: data.rows,
    calloutTone: data.calloutTone,
    calloutStrong: data.calloutStrong,
    calloutBody: data.calloutBody,
    // Keep generic comparison_table compatibility
    columns: data.columnHeaders,
    rows: data.rows.map((r) => [
      r.gearName,
      r.recommendationLabel,
      [r.rentalRatePrimary, r.rentalRateSecondary].filter(Boolean).join(' '),
      [r.purchasePricePrimary, r.purchasePriceSecondary].filter(Boolean).join(' '),
    ]),
    note: [data.calloutStrong, data.calloutBody].filter(Boolean).join(' '),
  };
}

// ============================================================================
// 5. STICKY QUICK NAVIGATION & RELATED GUIDES SIDEBAR (aside > .guide-sidebar-nav)
// ============================================================================

export interface EquipmentSidebarNavLink {
  label: string;
  href: string;
  icon: EquipmentIconKey;
}

export interface EquipmentRelatedGuideLink {
  label: string;
  href: string;
}

export interface EquipmentSidebarNavData {
  layoutStyle: 'equipment_sidebar_nav';
  title: string;
  navLinks: EquipmentSidebarNavLink[];
  relatedTitle: string;
  relatedGuides: EquipmentRelatedGuideLink[];
}

export const DEFAULT_EQUIPMENT_SIDEBAR_DATA: EquipmentSidebarNavData = {
  layoutStyle: 'equipment_sidebar_nav',
  title: 'Checklist Categories',
  navLinks: [
    { label: '1. Layering System', href: '#layering', icon: 'layers' },
    { label: '2. Footwear & Socks', href: '#footwear', icon: 'footprints' },
    { label: '3. Packs & Sleeping', href: '#packs', icon: 'tent' },
    { label: '4. Headwear & Gloves', href: '#protection', icon: 'sun' },
    { label: '5. Accessories & Tech', href: '#electronics', icon: 'battery_charging' },
    { label: 'Thamel Rental Rates', href: '#rental-guide', icon: 'tag' },
  ],
  relatedTitle: 'Related Guides',
  relatedGuides: [
    { label: 'Recommended Medical Kit', href: 'recommended-medical-kit' },
    { label: 'Travel & Heli Insurance', href: 'travel-insurance' },
  ],
};

export function normalizeEquipmentSidebarData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): EquipmentSidebarNavData {
  const raw = asObj(contentJson);
  const rawLinks = asArr<Record<string, unknown>>(raw.navLinks)
    .map((l) => ({
      label: asStr(l.label),
      href: asStr(l.href) || '#',
      icon: asIcon(l.icon, 'layers'),
    }))
    .filter((l) => l.label);

  const rawRelated = asArr<Record<string, unknown>>(raw.relatedGuides)
    .map((g) => ({
      label: asStr(g.label).replace(/^→\s*/, ''),
      href: asStr(g.href),
    }))
    .filter((g) => g.label);

  return {
    layoutStyle: 'equipment_sidebar_nav',
    title: asStr(raw.title) || asStr(heading) || DEFAULT_EQUIPMENT_SIDEBAR_DATA.title,
    navLinks:
      rawLinks.length > 0
        ? rawLinks
        : DEFAULT_EQUIPMENT_SIDEBAR_DATA.navLinks.map((l) => ({ ...l })),
    relatedTitle:
      asStr(raw.relatedTitle) || DEFAULT_EQUIPMENT_SIDEBAR_DATA.relatedTitle,
    relatedGuides:
      rawRelated.length > 0
        ? rawRelated
        : DEFAULT_EQUIPMENT_SIDEBAR_DATA.relatedGuides.map((g) => ({ ...g })),
  };
}

export function serializeEquipmentSidebarContent(
  existing: Record<string, unknown>,
  data: EquipmentSidebarNavData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'equipment_sidebar_nav',
    title: data.title,
    navLinks: data.navLinks,
    relatedTitle: data.relatedTitle,
    relatedGuides: data.relatedGuides,
    items: data.navLinks.map((l) => ({
      badge: l.href,
      title: l.label,
      description: '',
      linkLabel: l.label,
      linkUrl: l.href,
    })),
  };
}
