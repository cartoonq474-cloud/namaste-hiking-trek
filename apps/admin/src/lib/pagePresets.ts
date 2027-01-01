import type { PageSectionItem } from '../components/ui/PageSectionBuilder';
import {
  DEFAULT_CONTACT_CHANNELS_DATA,
  DEFAULT_CONTACT_FAQ_CTA_DATA,
  DEFAULT_CONTACT_HERO_DATA,
  DEFAULT_CONTACT_OFFICE_MAP_DATA,
  DEFAULT_CONTACT_WORKSPACE_DATA,
  serializeContactChannelsContent,
  serializeContactFaqCtaContent,
  serializeContactHeroContent,
  serializeContactOfficeMapContent,
  serializeContactWorkspaceContent,
} from './contactPresets';
import { buildDefaultBlogsPageSections } from './blogsPagePresets';
import { buildDefaultFixedDeparturesSections } from './fixedDeparturesPresets';
import { buildDefaultNewsPageSections } from './newsPagePresets';
import { buildCustomPlanStarterSections } from './customPlanPresets';
import { buildTrekkingRegionsStarterSections } from './trekkingRegionsPresets';
import { buildDefaultTravelGuideSections } from './travelGuidePresets';
import { buildDefaultWhyUsSections } from './whyUsPresets';
import { buildDefaultNepalVisaSections } from './nepalVisaPresets';
import { buildDefaultPrivacyPolicySections } from './privacyPolicyPresets';
import { buildDefaultTermsConditionsSections } from './termsConditionsPresets';
import { buildDefaultTreksHubSections } from './treksHubPresets';
import { buildDefaultNepalTourPackagesSections } from './nepalTourPackagesPresets';
import { buildDefaultPeakClimbingSections } from './peakClimbingPresets';
import { buildMedicalKitStarterSections } from './medicalKitPresets';
import { buildTravelInsuranceStarterSections } from './travelInsurancePresets';
import { buildRestrictedAreaStarterSections } from './restrictedAreaPresets';
import { buildTeamStarterSections } from './teamPresets';
import { buildGuideProfileStarterSections } from './guideProfilePresets';
import { buildDefaultReviewsPageSections } from './reviewsPagePresets';
import {
  DEFAULT_HOME_ADVENTURE_CTA_DATA,
  DEFAULT_HOME_ADVENTURE_CTA_HEADING,
  DEFAULT_HOME_ADVENTURE_CTA_SUBHEADING,
  serializeHomeAdventureCtaContent,
} from './homeAdventureCtaPresets';
import {
  DEFAULT_HOME_FAQ_DATA,
  DEFAULT_HOME_FAQ_HEADING,
  DEFAULT_HOME_FAQ_SUBHEADING,
  serializeHomeFaqContent,
} from './homeFaqPresets';
import {
  DEFAULT_FOUNDER_HEADING,
  DEFAULT_HOME_FOUNDER_DATA,
  serializeHomeFounderContent,
} from './homeFounderMessagePresets';
import {
  DEFAULT_HOME_HERO_DATA,
  DEFAULT_HOME_HERO_HEADING,
  DEFAULT_HOME_HERO_SUBHEADING,
  serializeHomeHeroContent,
} from './homeHeroPresets';
import {
  DEFAULT_HOME_HOW_IT_WORKS_DATA,
  DEFAULT_HOME_HOW_IT_WORKS_HEADING,
  DEFAULT_HOME_HOW_IT_WORKS_SUBHEADING,
  serializeHomeHowItWorksContent,
} from './homeHowItWorksPresets';
import {
  DEFAULT_HOME_NEWSLETTER_CTA_DATA,
  DEFAULT_HOME_NEWSLETTER_CTA_HEADING,
  DEFAULT_HOME_NEWSLETTER_CTA_SUBHEADING,
  serializeHomeNewsletterCtaContent,
} from './homeNewsletterCtaPresets';
import {
  DEFAULT_HOME_PEAK_DATA,
  DEFAULT_HOME_PEAK_HEADING,
  DEFAULT_HOME_PEAK_SUBHEADING,
  serializeHomePeakClimbingContent,
} from './homePeakClimbingPresets';
import {
  DEFAULT_HOME_REGIONS_DATA,
  DEFAULT_HOME_REGIONS_HEADING,
  DEFAULT_HOME_REGIONS_SUBHEADING,
  serializeHomeRegionsContent,
} from './homeRegionsPresets';
import {
  DEFAULT_HOME_TRUSTED_PARTNER_DATA,
  DEFAULT_TRUSTED_PARTNER_HEADING,
  serializeHomeTrustedPartnerContent,
} from './homeTrustedPartnerPresets';
import {
  DEFAULT_HOME_TOUR_PACKAGES_DATA,
  DEFAULT_HOME_TOUR_PACKAGES_HEADING,
  DEFAULT_HOME_TOUR_PACKAGES_SUBHEADING,
  serializeHomeTourPackagesContent,
} from './homeTourPackagesPresets';

export const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export type PageCategoryKey =
  | 'all'
  | 'core'
  | 'company'
  | 'guide_profiles'
  | 'travel_guide'
  | 'conversion'
  | 'legal';

export interface PageTemplateOption {
  value: string;
  label: string;
  category: Exclude<PageCategoryKey, 'all'>;
  badgeColor: string;
  badgeBg: string;
  description: string;
}

export const PAGE_TEMPLATE_OPTIONS: PageTemplateOption[] = [
  {
    value: 'landing',
    label: 'Landing / Home',
    category: 'core',
    badgeColor: '#0369a1',
    badgeBg: '#e0f2fe',
    description: 'Primary homepage or campaign landing page with multi-section showcase.',
  },
  {
    value: 'directory',
    label: 'Hub / Directory',
    category: 'core',
    badgeColor: '#0f766e',
    badgeBg: '#ccfbf1',
    description: 'Trekking, tour, region, peak climbing, restricted area, or blog index hub.',
  },
  {
    value: 'company',
    label: 'Company & Brand',
    category: 'company',
    badgeColor: '#047857',
    badgeBg: '#dcfce7',
    description: 'About Us, Why Us, Team, CSR, Legal Docs, Careers, and Reviews pages.',
  },
  {
    value: 'guide_profile',
    label: 'Leader / Guide Profile',
    category: 'guide_profiles',
    badgeColor: '#0f766e',
    badgeBg: '#d1fae5',
    description: 'Individual expedition leader or mountain guide profile page (/team/<slug>).',
  },
  {
    value: 'travel_guide',
    label: 'Travel Guide',
    category: 'travel_guide',
    badgeColor: '#b45309',
    badgeBg: '#fef3c7',
    description: 'Visa, packing checklists, insurance, medical kit, and preparation guides.',
  },
  {
    value: 'conversion',
    label: 'Contact & Planner',
    category: 'conversion',
    badgeColor: '#7c3aed',
    badgeBg: '#ede9fe',
    description: 'Contact page, Kathmandu office details, and custom trip planner pages.',
  },
  {
    value: 'legal',
    label: 'Legal & Policy',
    category: 'legal',
    badgeColor: '#475569',
    badgeBg: '#f1f5f9',
    description: 'Privacy Policy, Terms & Conditions, and formal booking clauses.',
  },
  {
    value: 'standard',
    label: 'Standard Page',
    category: 'company',
    badgeColor: '#334155',
    badgeBg: '#f1f5f9',
    description: 'Flexible multi-section website page.',
  },
];

export const PAGE_CATEGORY_TABS: Array<{ key: PageCategoryKey; label: string }> = [
  { key: 'all', label: 'All Pages' },
  { key: 'core', label: 'Core & Hubs' },
  { key: 'company', label: 'Company & Brand' },
  { key: 'guide_profiles', label: 'Leaders & Guides' },
  { key: 'travel_guide', label: 'Travel Guides' },
  { key: 'conversion', label: 'Contact & Planning' },
  { key: 'legal', label: 'Legal & Policies' },
];

export function getTemplateMeta(templateKey?: string | null): PageTemplateOption {
  const normalized = String(templateKey || 'standard').toLowerCase();
  if (normalized === 'about') {
    return PAGE_TEMPLATE_OPTIONS.find((t) => t.value === 'company')!;
  }
  return (
    PAGE_TEMPLATE_OPTIONS.find((t) => t.value === normalized) ||
    PAGE_TEMPLATE_OPTIONS[PAGE_TEMPLATE_OPTIONS.length - 1]
  );
}

export function getPageCategory(templateKey?: string | null, slug?: string): Exclude<PageCategoryKey, 'all'> {
  const s = String(slug || '').toLowerCase();
  if (s.startsWith('team/') || String(templateKey || '').toLowerCase() === 'guide_profile') {
    return 'guide_profiles';
  }
  const meta = getTemplateMeta(templateKey);
  if (templateKey && templateKey !== 'standard') return meta.category;
  if (
    s === 'home' ||
    s === 'index' ||
    s.includes('packages') ||
    s.includes('regions') ||
    s === 'blogs' ||
    s === 'news' ||
    s === 'fixed-departures' ||
    s.includes('climbing') ||
    s.includes('restricted')
  ) {
    return 'core';
  }
  if (s.includes('visa') || s.includes('guide') || s.includes('checklist') || s.includes('insurance') || s.includes('medical')) {
    return 'travel_guide';
  }
  if (s.includes('contact') || s.includes('custom-plan')) return 'conversion';
  if (s.includes('privacy') || s.includes('terms')) return 'legal';
  return 'company';
}

export function getCleanPagePath(slug: string): string {
  const s = String(slug || '').trim().replace(/^\/+|\/+$/g, '');
  if (!s || s === 'home' || s === 'index') return '/';
  return `/${s}`;
}

export function getLivePageUrl(slug: string): string {
  const cleanPath = getCleanPagePath(slug);
  return cleanPath === '/' ? `${SITE_BASE_URL}/` : `${SITE_BASE_URL}${cleanPath}`;
}

export function buildStarterSectionsForTemplate(
  templateKey: string,
  title: string,
  slug?: string
): PageSectionItem[] {
  const normalizedSlug = String(slug || '').trim().toLowerCase();
  if (normalizedSlug === 'blogs' || normalizedSlug === 'blog') {
    return buildDefaultBlogsPageSections();
  }
  if (normalizedSlug === 'fixed-departures' || normalizedSlug === 'fixed_departures') {
    return buildDefaultFixedDeparturesSections();
  }
  if (normalizedSlug === 'news') {
    return buildDefaultNewsPageSections();
  }
  if (normalizedSlug === 'reviews' || normalizedSlug === 'review' || normalizedSlug === 'testimonials') {
    return buildDefaultReviewsPageSections();
  }
  if (normalizedSlug === 'custom-plan' || normalizedSlug === 'custom_plan') {
    return buildCustomPlanStarterSections();
  }
  if (
    normalizedSlug === 'trekking-regions-nepal' ||
    normalizedSlug === 'trekking_regions_nepal' ||
    normalizedSlug === 'regions'
  ) {
    return buildTrekkingRegionsStarterSections();
  }
  if (normalizedSlug === 'nepal-travel-guide') {
    return buildDefaultTravelGuideSections();
  }
  if (normalizedSlug === 'why-us' || normalizedSlug === 'why_us') {
    return buildDefaultWhyUsSections();
  }
  if (normalizedSlug === 'nepal-visa' || normalizedSlug === 'nepal-tourist-visa') {
    return buildDefaultNepalVisaSections();
  }
  if (normalizedSlug === 'travel-insurance' || normalizedSlug === 'travel_insurance') {
    return buildTravelInsuranceStarterSections();
  }
  if (normalizedSlug === 'privacy-policy' || normalizedSlug === 'privacy_policy') {
    return buildDefaultPrivacyPolicySections();
  }
  if (normalizedSlug === 'terms-and-conditions' || normalizedSlug === 'terms_and_conditions') {
    return buildDefaultTermsConditionsSections();
  }
  if (normalizedSlug === 'nepal-trekking-packages' || normalizedSlug === 'treks') {
    return buildDefaultTreksHubSections();
  }
  if (normalizedSlug === 'nepal-tour-packages' || normalizedSlug === 'tours-nepal' || normalizedSlug === 'tours') {
    return buildDefaultNepalTourPackagesSections();
  }
  if (normalizedSlug === 'peak-climbing-nepal' || normalizedSlug === 'peak-climbing') {
    return buildDefaultPeakClimbingSections();
  }
  if (
    templateKey === 'guide_profile' ||
    normalizedSlug.startsWith('team/')
  ) {
    return buildGuideProfileStarterSections({ name: title });
  }
  if (
    normalizedSlug === 'team' ||
    normalizedSlug === 'our-team' ||
    normalizedSlug === 'meet-our-team'
  ) {
    return buildTeamStarterSections();
  }
  if (normalizedSlug === 'recommended-medical-kit' || normalizedSlug === 'recommended_medical_kit') {
    return buildMedicalKitStarterSections();
  }
  if (normalizedSlug === 'restricted-area-treks-nepal' || normalizedSlug === 'restricted-area-treks') {
    return buildRestrictedAreaStarterSections();
  }
  const cleanTitle = title.trim() || 'New Page';
  switch (templateKey) {
    case 'travel_guide':
      return [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: cleanTitle,
          subheading: 'Practical, field-verified advice from our Kathmandu mountain operations team.',
          contentJson: { badge: 'Nepal Travel Guide', imageUrl: 'images/hero-himalayas.jpg', ctaLabel: 'Plan Your Trek', ctaUrl: '/custom-plan' },
          sortOrder: 0,
          isVisible: true,
        },
        {
          sectionKey: 'guide_overview',
          blockType: 'text_block',
          heading: 'Essential Overview',
          subheading: 'What every trekker should prepare before arriving in Kathmandu.',
          contentJson: { body: '', bullets: [''], note: '' },
          sortOrder: 1,
          isVisible: true,
        },
        {
          sectionKey: 'guide_checklist',
          blockType: 'checklist_group',
          heading: 'Preparation Checklist',
          subheading: null,
          contentJson: {
            groups: [
              {
                title: 'Core Essentials',
                subtitle: 'Must-have items before departure',
                items: [{ label: '', note: '', required: true }],
              },
            ],
          },
          sortOrder: 2,
          isVisible: true,
        },
        {
          sectionKey: 'faqs',
          blockType: 'faq_list',
          heading: 'Frequently Asked Questions',
          subheading: null,
          contentJson: { items: [{ question: '', answer: '' }] },
          sortOrder: 3,
          isVisible: true,
        },
      ];

    case 'legal':
      return [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: cleanTitle,
          subheading: 'Official policy terms for bookings and services operated by Namaste Hiking Trek Pvt. Ltd.',
          contentJson: { badge: 'Official Policy', imageUrl: '', ctaLabel: 'Contact Office', ctaUrl: '/contact' },
          sortOrder: 0,
          isVisible: true,
        },
        {
          sectionKey: 'policy_clauses',
          blockType: 'legal_clauses',
          heading: cleanTitle,
          subheading: null,
          contentJson: {
            effectiveDate: new Date().getFullYear().toString(),
            clauses: [{ id: 'clause-1', title: '1. Scope & Agreement', body: '' }],
          },
          sortOrder: 1,
          isVisible: true,
        },
      ];

    case 'conversion':
      return [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: `${DEFAULT_CONTACT_HERO_DATA.titleLead} ${DEFAULT_CONTACT_HERO_DATA.titleHighlight}`,
          subheading: DEFAULT_CONTACT_HERO_DATA.subtitle,
          contentJson: serializeContactHeroContent({}, DEFAULT_CONTACT_HERO_DATA),
          sortOrder: 0,
          isVisible: true,
        },
        {
          sectionKey: 'contact-channels',
          blockType: 'feature_grid',
          heading: 'Direct Contact Channels',
          subheading: null,
          contentJson: serializeContactChannelsContent({}, DEFAULT_CONTACT_CHANNELS_DATA),
          sortOrder: 1,
          isVisible: true,
        },
        {
          sectionKey: 'contact-form-section',
          blockType: 'contact_info',
          heading: DEFAULT_CONTACT_WORKSPACE_DATA.formHeading,
          subheading: DEFAULT_CONTACT_WORKSPACE_DATA.formSubheading,
          contentJson: serializeContactWorkspaceContent({}, DEFAULT_CONTACT_WORKSPACE_DATA),
          sortOrder: 2,
          isVisible: true,
        },
        {
          sectionKey: 'office-location',
          blockType: 'contact_info',
          heading: DEFAULT_CONTACT_OFFICE_MAP_DATA.heading,
          subheading: DEFAULT_CONTACT_OFFICE_MAP_DATA.subheading,
          contentJson: serializeContactOfficeMapContent({}, DEFAULT_CONTACT_OFFICE_MAP_DATA),
          sortOrder: 3,
          isVisible: true,
        },
        {
          sectionKey: 'contact-faq',
          blockType: 'faq_list',
          heading: DEFAULT_CONTACT_FAQ_CTA_DATA.heading,
          subheading: null,
          contentJson: serializeContactFaqCtaContent({}, DEFAULT_CONTACT_FAQ_CTA_DATA),
          sortOrder: 4,
          isVisible: true,
        },
      ];

    case 'landing':
      return [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: DEFAULT_HOME_HERO_HEADING,
          subheading: DEFAULT_HOME_HERO_SUBHEADING,
          contentJson: serializeHomeHeroContent({}, DEFAULT_HOME_HERO_DATA),
          sortOrder: 0,
          isVisible: true,
        },
        {
          sectionKey: 'regions',
          blockType: 'feature_grid',
          heading: DEFAULT_HOME_REGIONS_HEADING,
          subheading: DEFAULT_HOME_REGIONS_SUBHEADING,
          contentJson: serializeHomeRegionsContent({}, DEFAULT_HOME_REGIONS_DATA),
          sortOrder: 1,
          isVisible: true,
        },
        {
          sectionKey: 'peak-climbing',
          blockType: 'feature_grid',
          heading: DEFAULT_HOME_PEAK_HEADING,
          subheading: DEFAULT_HOME_PEAK_SUBHEADING,
          contentJson: serializeHomePeakClimbingContent({}, DEFAULT_HOME_PEAK_DATA),
          sortOrder: 2,
          isVisible: true,
        },
        {
          sectionKey: 'tour-packages',
          blockType: 'feature_grid',
          heading: DEFAULT_HOME_TOUR_PACKAGES_HEADING,
          subheading: DEFAULT_HOME_TOUR_PACKAGES_SUBHEADING,
          contentJson: serializeHomeTourPackagesContent({}, DEFAULT_HOME_TOUR_PACKAGES_DATA),
          sortOrder: 3,
          isVisible: true,
        },
        {
          sectionKey: 'how-it-works',
          blockType: 'timeline_steps',
          heading: DEFAULT_HOME_HOW_IT_WORKS_HEADING,
          subheading: DEFAULT_HOME_HOW_IT_WORKS_SUBHEADING,
          contentJson: serializeHomeHowItWorksContent({}, DEFAULT_HOME_HOW_IT_WORKS_DATA),
          sortOrder: 4,
          isVisible: true,
        },
        {
          sectionKey: 'trusted-partner',
          blockType: 'feature_grid',
          heading: DEFAULT_TRUSTED_PARTNER_HEADING,
          subheading: null,
          contentJson: serializeHomeTrustedPartnerContent({}, DEFAULT_HOME_TRUSTED_PARTNER_DATA),
          sortOrder: 5,
          isVisible: true,
        },
        {
          sectionKey: 'founder-message',
          blockType: 'text_block',
          heading: DEFAULT_FOUNDER_HEADING,
          subheading: null,
          contentJson: serializeHomeFounderContent({}, DEFAULT_HOME_FOUNDER_DATA),
          sortOrder: 6,
          isVisible: true,
        },
        {
          sectionKey: 'newsletter-cta',
          blockType: 'cta_banner',
          heading: DEFAULT_HOME_NEWSLETTER_CTA_HEADING,
          subheading: DEFAULT_HOME_NEWSLETTER_CTA_SUBHEADING,
          contentJson: serializeHomeNewsletterCtaContent({}, DEFAULT_HOME_NEWSLETTER_CTA_DATA),
          sortOrder: 7,
          isVisible: true,
        },
        {
          sectionKey: 'faq',
          blockType: 'faq_list',
          heading: DEFAULT_HOME_FAQ_HEADING,
          subheading: DEFAULT_HOME_FAQ_SUBHEADING,
          contentJson: serializeHomeFaqContent({}, DEFAULT_HOME_FAQ_DATA),
          sortOrder: 8,
          isVisible: true,
        },
        {
          sectionKey: 'are_you_ready_to_start_your_adventure',
          blockType: 'cta_banner',
          heading: DEFAULT_HOME_ADVENTURE_CTA_HEADING,
          subheading: DEFAULT_HOME_ADVENTURE_CTA_SUBHEADING,
          contentJson: serializeHomeAdventureCtaContent({}, DEFAULT_HOME_ADVENTURE_CTA_DATA),
          sortOrder: 9,
          isVisible: true,
        },
      ];

    case 'company':
    case 'directory':
    default:
      return [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: cleanTitle,
          subheading: 'Authentic Himalayan trekking and tours led by licensed local Nepali guides.',
          contentJson: { badge: 'Namaste Hiking Trek', imageUrl: 'images/hero-himalayas.jpg', ctaLabel: 'Plan Your Trek', ctaUrl: '/custom-plan' },
          sortOrder: 0,
          isVisible: true,
        },
        {
          sectionKey: 'regions',
          blockType: 'feature_grid',
          heading: DEFAULT_HOME_REGIONS_HEADING,
          subheading: DEFAULT_HOME_REGIONS_SUBHEADING,
          contentJson: serializeHomeRegionsContent({}, DEFAULT_HOME_REGIONS_DATA),
          sortOrder: 1,
          isVisible: true,
        },
        {
          sectionKey: 'cta',
          blockType: 'cta_banner',
          heading: 'Ready to Plan Your Himalayan Adventure?',
          subheading: 'Talk directly with our Kathmandu team for a custom route and transparent quote.',
          contentJson: { ctaLabel: 'Plan Your Custom Trek', ctaUrl: '/custom-plan' },
          sortOrder: 2,
          isVisible: true,
        },
      ];
  }
}
