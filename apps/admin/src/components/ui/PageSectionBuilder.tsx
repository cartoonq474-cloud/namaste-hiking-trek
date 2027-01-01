import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  ImagePlus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CONTACT_SECTION_LABELS,
  resolveContactSectionKind,
} from '../../lib/contactPresets';
import {
  NEPAL_TOUR_PACKAGES_SECTION_LABELS,
  resolveNepalTourPackagesSectionKind,
} from '../../lib/nepalTourPackagesPresets';
import {
  ABOUT_US_SECTION_LABELS,
  resolveAboutUsSectionKind,
} from '../../lib/aboutUsPresets';
import {
  BLOGS_PAGE_SECTION_LABELS,
  resolveBlogsPageSectionKind,
} from '../../lib/blogsPagePresets';
import {
  FIXED_DEPARTURES_SECTION_LABELS,
  resolveFixedDeparturesSectionKind,
} from '../../lib/fixedDeparturesPresets';
import {
  NEWS_PAGE_SECTION_LABELS,
  resolveNewsPageSectionKind,
} from '../../lib/newsPagePresets';
import {
  CAREERS_SECTION_LABELS,
  resolveCareersSectionKind,
} from '../../lib/careersPresets';
import {
  CUSTOM_PLAN_SECTION_LABELS,
  resolveCustomPlanSectionKind,
} from '../../lib/customPlanPresets';
import {
  CSR_SECTION_LABELS,
  resolveCsrSectionKind,
} from '../../lib/csrPresets';
import {
  EQUIPMENT_CHECKLIST_SECTION_LABELS,
  resolveEquipmentChecklistSectionKind,
} from '../../lib/equipmentChecklistPresets';
import {
  LEGAL_DOCUMENTS_SECTION_LABELS,
  resolveLegalDocumentsSectionKind,
} from '../../lib/legalDocumentsPresets';
import {
  TRAVEL_GUIDE_SECTION_LABELS,
  resolveTravelGuideSectionKind,
} from '../../lib/travelGuidePresets';
import {
  TREKKING_REGIONS_SECTION_LABELS,
  resolveTrekkingRegionsSectionKind,
} from '../../lib/trekkingRegionsPresets';
import {
  PRIVACY_POLICY_SECTION_LABELS,
  resolvePrivacyPolicySectionKind,
} from '../../lib/privacyPolicyPresets';
import {
  TERMS_CONDITIONS_SECTION_LABELS,
  resolveTermsConditionsSectionKind,
} from '../../lib/termsConditionsPresets';
import {
  TREKS_HUB_SECTION_LABELS,
  resolveTreksHubSectionKind,
} from '../../lib/treksHubPresets';
import {
  NEPAL_VISA_SECTION_LABELS,
  resolveNepalVisaSectionKind,
} from '../../lib/nepalVisaPresets';
import {
  PEAK_CLIMBING_SECTION_LABELS,
  resolvePeakClimbingSectionKind,
} from '../../lib/peakClimbingPresets';
import {
  MEDICAL_KIT_SECTION_LABELS,
  resolveMedicalKitSectionKind,
} from '../../lib/medicalKitPresets';
import {
  TRAVEL_INSURANCE_SECTION_LABELS,
  resolveTravelInsuranceSectionKind,
} from '../../lib/travelInsurancePresets';
import {
  TEAM_SECTION_LABELS,
  resolveTeamSectionKind,
} from '../../lib/teamPresets';
import {
  GUIDE_PROFILE_SECTION_LABELS,
  resolveGuideProfileSectionKind,
} from '../../lib/guideProfilePresets';
import {
  REVIEWS_PAGE_SECTION_LABELS,
  resolveReviewsPageSectionKind,
} from '../../lib/reviewsPagePresets';
import {
  RESTRICTED_AREA_SECTION_LABELS,
  resolveRestrictedAreaSectionKind,
} from '../../lib/restrictedAreaPresets';
import {
  WHY_US_SECTION_LABELS,
  resolveWhyUsSectionKind,
} from '../../lib/whyUsPresets';
import { ContactSectionDispatcher } from '../contact/ContactSectionDispatcher';
import { TourPackagesSectionDispatcher } from '../tour-packages/TourPackagesSectionDispatcher';
import { AboutUsSectionDispatcher } from '../about/AboutUsSectionDispatcher';
import { BlogsPageSectionDispatcher } from '../blogs/BlogsPageSectionDispatcher';
import { FixedDeparturesSectionDispatcher } from '../fixed-departures/FixedDeparturesSectionDispatcher';
import { NewsPageSectionDispatcher } from '../news/NewsPageSectionDispatcher';
import { CareersSectionDispatcher } from '../careers/CareersSectionDispatcher';
import { CustomPlanSectionDispatcher } from '../custom-plan/CustomPlanSectionDispatcher';
import { CsrSectionDispatcher } from '../csr/CsrSectionDispatcher';
import { EquipmentChecklistSectionDispatcher } from '../equipment/EquipmentChecklistSectionDispatcher';
import { LegalDocumentsSectionDispatcher } from '../legal/LegalDocumentsSectionDispatcher';
import { TravelGuideSectionDispatcher } from '../travel-guide/TravelGuideSectionDispatcher';
import { RegionsHubSectionDispatcher } from '../trekking-regions/RegionsHubSectionDispatcher';
import { PrivacyPolicySectionDispatcher } from '../privacy/PrivacyPolicySectionDispatcher';
import { TermsConditionsSectionDispatcher } from '../terms/TermsConditionsSectionDispatcher';
import { TreksHubSectionDispatcher } from '../treks-hub/TreksHubSectionDispatcher';
import { NepalVisaSectionDispatcher } from '../nepal-visa/NepalVisaSectionDispatcher';
import { PeakClimbingSectionDispatcher } from '../peak-climbing/PeakClimbingSectionDispatcher';
import { MedicalKitSectionDispatcher } from '../medical-kit/MedicalKitSectionDispatcher';
import { TravelInsuranceSectionDispatcher } from '../travel-insurance/TravelInsuranceSectionDispatcher';
import { TeamSectionDispatcher } from '../team/TeamSectionDispatcher';
import { GuideProfileSectionDispatcher } from '../guide-profile/GuideProfileSectionDispatcher';
import { ReviewsPageSectionDispatcher } from '../reviews/ReviewsPageSectionDispatcher';
import { RestrictedAreaSectionDispatcher } from '../restricted-area/RestrictedAreaSectionDispatcher';
import { WhyUsSectionDispatcher } from '../why-us/WhyUsSectionDispatcher';
import { HomeActivityPackagesSectionEditor } from '../HomeActivityPackagesSectionEditor';
import { HomeAdventureCtaSectionEditor } from '../HomeAdventureCtaSectionEditor';
import { HomeFaqSectionEditor } from '../HomeFaqSectionEditor';
import { HomeFounderMessageSectionEditor } from '../HomeFounderMessageSectionEditor';
import { HomeHeroSectionEditor } from '../HomeHeroSectionEditor';
import { HomeHowItWorksSectionEditor } from '../HomeHowItWorksSectionEditor';
import { HomeNewsletterCtaSectionEditor } from '../HomeNewsletterCtaSectionEditor';
import { HomePeakClimbingSectionEditor } from '../HomePeakClimbingSectionEditor';
import { HomePopularTreksSectionEditor } from '../HomePopularTreksSectionEditor';
import { HomeRegionsSectionEditor } from '../HomeRegionsSectionEditor';
import { HomeResourcesSectionEditor } from '../HomeResourcesSectionEditor';
import { HomeReviewsSectionEditor } from '../HomeReviewsSectionEditor';
import { HomeSocialResponsibilitySectionEditor } from '../HomeSocialResponsibilitySectionEditor';
import { HomeTeamSpecialistsSectionEditor } from '../HomeTeamSpecialistsSectionEditor';
import { HomeTourPackagesSectionEditor } from '../HomeTourPackagesSectionEditor';
import { HomeTrustedPartnerSectionEditor } from '../HomeTrustedPartnerSectionEditor';
import { HomeTrustSafetySectionEditor } from '../HomeTrustSafetySectionEditor';
import { MediaPickerModal, PickableMedia } from './MediaPickerModal';
import { RichTextarea } from './RichTextEditor';

export const PAGE_BLOCK_OPTIONS = [
  // Hero & Intro
  { value: 'hero_banner', label: 'Hero Banner', group: 'Hero & Intro', desc: 'Top banner with badge, headline, photo & CTAs' },
  { value: 'stats_bar', label: 'Stats & Impact Bar', group: 'Hero & Intro', desc: 'KPI numbers, impact ledger, or platform ratings' },
  { value: 'text_block', label: 'Text & Story Block', group: 'Content & Guides', desc: 'Heading, paragraphs, bullet list & callout note' },
  { value: 'feature_grid', label: 'Feature / Card Grid', group: 'Content & Guides', desc: 'Grid of highlights, pillars, or resource cards' },
  { value: 'timeline_steps', label: 'Timeline / Steps', group: 'Content & Guides', desc: 'Chronological story, field journal, or step-by-step flow' },
  { value: 'comparison_table', label: 'Comparison / Fee Table', group: 'Tables & Checklists', desc: 'Visa fees, license matrix, or route comparison table' },
  { value: 'checklist_group', label: 'Checklist Categories', group: 'Tables & Checklists', desc: 'Categorized packing, medical, or document checklists' },
  { value: 'faq_list', label: 'FAQ Accordion', group: 'Tables & Checklists', desc: 'Expandable Q&A items (auto-outputs FAQPage SEO schema)' },
  { value: 'team_list', label: 'Team & Guides', group: 'People & Proof', desc: 'Guides and leadership profiles with photos & links' },
  { value: 'document_gallery', label: 'Documents & Gallery', group: 'People & Proof', desc: 'Official registrations, certificates, or photo cards' },
  { value: 'testimonial_showcase', label: 'Traveler Testimonials', group: 'People & Proof', desc: 'Verified trekker stories and trail quotes' },
  { value: 'job_listings', label: 'Open Positions (Careers)', group: 'People & Proof', desc: 'Job openings with department, location & apply button' },
  { value: 'contact_info', label: 'Contact & Office Details', group: 'Conversion & Legal', desc: 'Email, phone, WhatsApp, Kathmandu office & map' },
  { value: 'cta_banner', label: 'Call to Action Banner', group: 'Conversion & Legal', desc: 'High-contrast banner driving custom trip inquiries' },
  { value: 'legal_clauses', label: 'Legal / Policy Clauses', group: 'Conversion & Legal', desc: 'Numbered privacy or booking terms with anchors' },
] as const;

export type PageBlockType = (typeof PAGE_BLOCK_OPTIONS)[number]['value'];

export interface PageSectionItem {
  sectionKey: string;
  blockType: PageBlockType | string;
  heading: string | null;
  subheading: string | null;
  contentJson: Record<string, unknown>;
  sortOrder: number;
  isVisible: boolean;
}

export function getBlockLabel(blockType: string): string {
  return PAGE_BLOCK_OPTIONS.find((b) => b.value === blockType)?.label || blockType;
}

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

function resolvePreviewImg(src: string): string {
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^\/+/, '')}`;
}

function asString(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asStringArray(val: unknown): string[] {
  return Array.isArray(val) ? val.map((x) => (typeof x === 'string' ? x : x == null ? '' : String(x))) : [];
}

function asArray<T extends Record<string, unknown>>(val: unknown): T[] {
  return Array.isArray(val) ? (val.filter((item) => item && typeof item === 'object') as T[]) : [];
}

export function makeUniqueSectionKey(blockType: string, existing: PageSectionItem[]): string {
  const base = blockType.replace(/[^a-z0-9_-]/gi, '_').toLowerCase();
  let n = existing.length + 1;
  while (existing.some((s) => s.sectionKey === `${base}_${n}`)) {
    n += 1;
  }
  return `${base}_${n}`;
}

export function getDefaultBlockContent(blockType: PageBlockType): Record<string, unknown> {
  switch (blockType) {
    case 'hero_banner':
      return { badge: '', imageUrl: '', ctaLabel: 'Plan Your Trek', ctaUrl: '/custom-plan', secondaryCtaLabel: '', secondaryCtaUrl: '' };
    case 'stats_bar':
      return { items: [{ value: '100%', label: 'Licensed Local Guides', note: '' }] };
    case 'feature_grid':
      return { items: [{ badge: '', title: '', description: '', linkLabel: '', linkUrl: '' }] };
    case 'timeline_steps':
      return { steps: [{ marker: 'Step 1', title: '', description: '' }] };
    case 'comparison_table':
      return { columns: ['Category', 'Details', 'Notes'], rows: [['', '', '']], note: '' };
    case 'checklist_group':
      return { groups: [{ title: 'Core Items', subtitle: '', items: [{ label: '', note: '', required: true }] }] };
    case 'faq_list':
      return { items: [{ question: '', answer: '' }] };
    case 'team_list':
      return { members: [{ name: '', role: '', experience: '', bio: '', photoUrl: '', profileUrl: '' }] };
    case 'document_gallery':
      return { items: [{ title: '', authority: '', regNumber: '', imageUrl: '', caption: '' }] };
    case 'testimonial_showcase':
      return { items: [{ author: '', country: '', trip: '', rating: 5, quote: '' }] };
    case 'job_listings':
      return { positions: [{ title: '', department: 'Mountain Operations', location: 'Kathmandu / Nepal', type: 'Full-Time', summary: '', applyUrl: '/contact' }] };
    case 'contact_info':
      return { email: 'info@namastehikingtrek.com', phone: '+977 984-9009919', emergencyPhone: '', whatsapp: '+977 984-9009919', address: 'Nayabazar, Kathmandu 44600, Nepal', officeHours: 'Sun–Fri: 8:00 AM – 8:00 PM NPT', mapEmbedUrl: '' };
    case 'cta_banner':
      return { body: '', ctaLabel: 'Contact Us', ctaUrl: '/contact', secondaryCtaLabel: '', secondaryCtaUrl: '' };
    case 'legal_clauses':
      return { effectiveDate: new Date().getFullYear().toString(), clauses: [{ id: 'clause-1', title: '', body: '' }] };
    case 'text_block':
    default:
      return { eyebrow: '', body: '', bullets: [], note: '' };
  }
}

type PickerTarget =
  | { sectionIdx: number; field: 'imageUrl' }
  | { sectionIdx: number; field: 'teamPhoto'; itemIdx: number }
  | { sectionIdx: number; field: 'docImage'; itemIdx: number }
  | null;

export function PageSectionBuilder({
  sections,
  onChange,
  isSuperAdmin = false,
  activeSectionIndex,
  onActiveSectionChange,
  pageSlug,
  templateKey,
}: {
  sections: PageSectionItem[];
  onChange: (next: PageSectionItem[]) => void;
  isSuperAdmin?: boolean;
  activeSectionIndex?: number | null;
  onActiveSectionChange?: (idx: number | null) => void;
  pageSlug?: string;
  templateKey?: string;
}) {
  const normalizedSlug = String(pageSlug || '').trim().toLowerCase();
  const isHomePage = normalizedSlug === 'home' || normalizedSlug === 'index';
  const isLandingTemplate = String(templateKey || '').trim().toLowerCase() === 'landing';
  const [internalExpanded, setInternalExpanded] = useState<number | null>(sections.length > 0 ? 0 : null);
  const expandedIdx = activeSectionIndex !== undefined ? activeSectionIndex : internalExpanded;
  const setExpandedIdx = (idx: number | null) => {
    setInternalExpanded(idx);
    onActiveSectionChange?.(idx);
  };

  useEffect(() => {
    if (activeSectionIndex !== undefined && activeSectionIndex !== null) {
      const el = document.getElementById(`page-sec-card-${activeSectionIndex}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeSectionIndex]);

  const [pickerTarget, setPickerTarget] = useState<PickerTarget>(null);

  function updateSection(idx: number, patch: Partial<PageSectionItem>) {
    onChange(sections.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  }

  function updateContent(idx: number, patch: Record<string, unknown>) {
    const current = sections[idx];
    updateSection(idx, {
      contentJson: { ...(current.contentJson || {}), ...patch },
    });
  }

  function moveSection(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    onChange(copy.map((s, i) => ({ ...s, sortOrder: i })));
    setExpandedIdx(target);
  }

  function duplicateSection(idx: number) {
    const orig = sections[idx];
    const copy: PageSectionItem = {
      ...orig,
      sectionKey: makeUniqueSectionKey(orig.sectionKey, sections),
      heading: orig.heading ? `${orig.heading} (Copy)` : orig.heading,
      contentJson: JSON.parse(JSON.stringify(orig.contentJson || {})),
      sortOrder: idx + 1,
    };
    const next = [...sections.slice(0, idx + 1), copy, ...sections.slice(idx + 1)].map((s, i) => ({
      ...s,
      sortOrder: i,
    }));
    onChange(next);
    setExpandedIdx(idx + 1);
  }

  function removeSection(idx: number) {
    const next = sections.filter((_, i) => i !== idx).map((s, i) => ({ ...s, sortOrder: i }));
    onChange(next);
    if (expandedIdx === idx) setExpandedIdx(null);
    else if (expandedIdx !== null && expandedIdx > idx) setExpandedIdx(expandedIdx - 1);
  }

  function handleMediaPick(item: PickableMedia) {
    if (!pickerTarget) return;
    const { sectionIdx } = pickerTarget;
    if (pickerTarget.field === 'imageUrl') {
      updateContent(sectionIdx, { imageUrl: item.secureUrl, imageAlt: item.altText || item.title || '' });
    } else if (pickerTarget.field === 'teamPhoto') {
      const members = [...asArray(sections[sectionIdx].contentJson.members)];
      members[pickerTarget.itemIdx] = { ...(members[pickerTarget.itemIdx] || {}), photoUrl: item.secureUrl };
      updateContent(sectionIdx, { members });
    } else if (pickerTarget.field === 'docImage') {
      const items = [...asArray(sections[sectionIdx].contentJson.items)];
      items[pickerTarget.itemIdx] = { ...(items[pickerTarget.itemIdx] || {}), imageUrl: item.secureUrl };
      updateContent(sectionIdx, { items });
    }
    setPickerTarget(null);
  }

  return (
    <div>
      {sections.length === 0 ? (
        <div className="nht-empty-state" style={{ padding: '28px 16px', marginBottom: 14, border: '1px dashed var(--nht-border)', borderRadius: 12 }}>
          No sections on this page yet.
        </div>
      ) : (
        <div className="nht-sec-list">
          {sections.map((sec, idx) => {
            const expanded = expandedIdx === idx;
            const content = sec.contentJson || {};
            const useHomeHeroStudio =
              sec.blockType === 'hero_banner' &&
              (content.heroStyle === 'home_showcase' ||
                (isHomePage && content.heroStyle !== 'standard'));
            const useHomePopularTreksStudio =
              sec.blockType === 'feature_grid' &&
              (content.layoutStyle === 'home_popular_treks_showcase' ||
                (isHomePage &&
                  (sec.sectionKey === 'popular-treks' ||
                    sec.sectionKey === 'popular_treks' ||
                    /popular treks|trekking regions & routes/i.test(sec.heading || '')) &&
                  content.layoutStyle !== 'standard' &&
                  content.layoutStyle !== 'home_regions_showcase' &&
                  content.layoutStyle !== 'home_activity_packages' &&
                  content.layoutStyle !== 'home_tour_packages_showcase'));
            const useHomeRegionsStudio =
              !useHomePopularTreksStudio &&
              sec.blockType === 'feature_grid' &&
              (content.layoutStyle === 'home_regions_showcase' ||
                (isHomePage &&
                  (sec.sectionKey === 'regions' ||
                    (/trekking region/i.test(sec.heading || '') &&
                      sec.sectionKey !== 'popular-treks' &&
                      sec.sectionKey !== 'popular_treks')) &&
                  content.layoutStyle !== 'standard' &&
                  content.layoutStyle !== 'home_activity_packages' &&
                  content.layoutStyle !== 'home_tour_packages_showcase'));
            const useHomeActivityPackagesStudio =
              sec.blockType === 'feature_grid' &&
              !useHomeRegionsStudio &&
              !useHomePopularTreksStudio &&
              (content.layoutStyle === 'home_activity_packages' ||
                (isHomePage &&
                  (sec.sectionKey === 'activity-packages' ||
                    sec.sectionKey === 'activity_packages') &&
                  content.layoutStyle !== 'standard' &&
                  content.layoutStyle !== 'home_tour_packages_showcase'));
            const useHomeTourPackagesStudio =
              sec.blockType === 'feature_grid' &&
              !useHomeRegionsStudio &&
              !useHomePopularTreksStudio &&
              !useHomeActivityPackagesStudio &&
              (content.layoutStyle === 'home_tour_packages_showcase' ||
                (isHomePage &&
                  (sec.sectionKey === 'tour-packages' ||
                    sec.sectionKey === 'tour_packages' ||
                    /tour package/i.test(sec.heading || '')) &&
                  content.layoutStyle !== 'standard' &&
                  content.layoutStyle !== 'home_trusted_partner'));
            const useHomeTrustedPartnerStudio =
              sec.blockType === 'feature_grid' &&
              !useHomeRegionsStudio &&
              !useHomePopularTreksStudio &&
              !useHomeActivityPackagesStudio &&
              !useHomeTourPackagesStudio &&
              (content.layoutStyle === 'home_trusted_partner' ||
                (isHomePage &&
                  (sec.sectionKey === 'trusted-partner' ||
                    sec.sectionKey === 'trusted_partner' ||
                    /trusted partner/i.test(sec.heading || '')) &&
                  content.layoutStyle !== 'standard'));
            const useHomePeakClimbingStudio =
              sec.blockType === 'feature_grid' &&
              !useHomeRegionsStudio &&
              !useHomePopularTreksStudio &&
              !useHomeActivityPackagesStudio &&
              !useHomeTourPackagesStudio &&
              !useHomeTrustedPartnerStudio &&
              (content.layoutStyle === 'home_peak_climbing_showcase' ||
                (isHomePage &&
                  (sec.sectionKey === 'peak_climbing' ||
                    sec.sectionKey === 'peak-climbing' ||
                    /peak climbing/i.test(sec.heading || '')) &&
                  content.layoutStyle !== 'standard' &&
                  content.layoutStyle !== 'home_trust_safety'));
            const useHomeTrustSafetyStudio =
              sec.blockType === 'feature_grid' &&
              !useHomeRegionsStudio &&
              !useHomePopularTreksStudio &&
              !useHomeActivityPackagesStudio &&
              !useHomeTourPackagesStudio &&
              !useHomeTrustedPartnerStudio &&
              !useHomePeakClimbingStudio &&
              (content.layoutStyle === 'home_trust_safety' ||
                (isHomePage &&
                  (sec.sectionKey === 'trust-safety' ||
                    sec.sectionKey === 'trust_safety' ||
                    /why choose namaste/i.test(sec.heading || '')) &&
                  content.layoutStyle !== 'standard' &&
                  content.layoutStyle !== 'home_reviews_showcase'));
            const useHomeReviewsStudio =
              (sec.blockType === 'feature_grid' || sec.blockType === 'testimonial_showcase') &&
              !useHomeRegionsStudio &&
              !useHomePopularTreksStudio &&
              !useHomeActivityPackagesStudio &&
              !useHomeTourPackagesStudio &&
              !useHomeTrustedPartnerStudio &&
              !useHomePeakClimbingStudio &&
              !useHomeTrustSafetyStudio &&
              (content.layoutStyle === 'home_reviews_showcase' ||
                (isHomePage &&
                  (sec.sectionKey === 'reviews-section' ||
                    sec.sectionKey === 'reviews_section' ||
                    sec.sectionKey === 'reviews' ||
                    /trekking reviews|traveler stories/i.test(sec.heading || '')) &&
                  content.layoutStyle !== 'standard' &&
                  content.layoutStyle !== 'home_resources_showcase'));
            const useHomeResourcesStudio =
              sec.blockType === 'feature_grid' &&
              !useHomeRegionsStudio &&
              !useHomePopularTreksStudio &&
              !useHomeActivityPackagesStudio &&
              !useHomeTourPackagesStudio &&
              !useHomeTrustedPartnerStudio &&
              !useHomePeakClimbingStudio &&
              !useHomeTrustSafetyStudio &&
              !useHomeReviewsStudio &&
              (content.layoutStyle === 'home_resources_showcase' ||
                (isHomePage &&
                  (sec.sectionKey === 'resources-section' ||
                    sec.sectionKey === 'resources_section' ||
                    sec.sectionKey === 'resources' ||
                    /travel resources|trekking guides & travel resources/i.test(sec.heading || '')) &&
                  content.layoutStyle !== 'standard'));
            const useHomeHowItWorksStudio =
              sec.blockType === 'timeline_steps' &&
              (content.layoutStyle === 'home_how_it_works' ||
                (isHomePage &&
                  (sec.sectionKey === 'how-it-works' ||
                    sec.sectionKey === 'how_it_works' ||
                    /how\s+(?:does|it|we)\b/i.test(sec.heading || '')) &&
                  content.layoutStyle !== 'standard'));
            const useHomeSocialResponsibilityStudio =
              sec.blockType === 'document_gallery' &&
              (content.layoutStyle === 'home_social_responsibility' ||
                (isHomePage &&
                  (sec.sectionKey === 'social-responsibility' ||
                    sec.sectionKey === 'social_responsibility' ||
                    /social responsibility/i.test(sec.heading || '')) &&
                  content.layoutStyle !== 'standard'));
            const useHomeFounderMessageStudio =
              sec.blockType === 'text_block' &&
              (content.layoutStyle === 'home_founder_message' ||
                (isHomePage &&
                  (sec.sectionKey === 'founder-message' ||
                    sec.sectionKey === 'founder_message' ||
                    /message from our founder|founder'?s?\s*(?:message|note)/i.test(
                      sec.heading || ''
                    )) &&
                  content.layoutStyle !== 'standard'));
            const useHomeNewsletterCtaStudio =
              sec.blockType === 'cta_banner' &&
              (content.layoutStyle === 'home_newsletter_cta' ||
                (isHomePage &&
                  (sec.sectionKey === 'newsletter-cta' ||
                    sec.sectionKey === 'newsletter_cta' ||
                    /newsletter/i.test(sec.heading || '')) &&
                  content.layoutStyle !== 'standard' &&
                  content.layoutStyle !== 'home_adventure_cta'));
            const useHomeAdventureCtaStudio =
              sec.blockType === 'cta_banner' &&
              !useHomeNewsletterCtaStudio &&
              (content.layoutStyle === 'home_adventure_cta' ||
                (isHomePage &&
                  (sec.sectionKey === 'are_you_ready_to_start_your_adventure' ||
                    sec.sectionKey === 'adventure-cta' ||
                    sec.sectionKey === 'adventure_cta' ||
                    sec.sectionKey === 'cta' ||
                    /ready to start|start your adventure/i.test(sec.heading || '')) &&
                  !/newsletter/i.test(`${sec.sectionKey} ${sec.heading || ''}`) &&
                  content.layoutStyle !== 'standard'));
            const useHomeTeamSpecialistsStudio =
              (sec.blockType === 'feature_grid' || sec.blockType === 'team_list') &&
              !useHomeRegionsStudio &&
              !useHomePopularTreksStudio &&
              !useHomeActivityPackagesStudio &&
              !useHomeTourPackagesStudio &&
              !useHomeTrustedPartnerStudio &&
              !useHomePeakClimbingStudio &&
              !useHomeTrustSafetyStudio &&
              !useHomeReviewsStudio &&
              !useHomeResourcesStudio &&
              (content.layoutStyle === 'home_team_specialists' ||
                (isHomePage &&
                  (sec.sectionKey === 'team-specialists' ||
                    sec.sectionKey === 'team_specialists' ||
                    /trekking specialists|team specialists/i.test(sec.heading || '')) &&
                  content.layoutStyle !== 'standard'));
            const tourPackagesSectionKind = resolveNepalTourPackagesSectionKind(sec, pageSlug);
            const fallbackTourPackagesKind =
              !tourPackagesSectionKind &&
              (normalizedSlug === 'nepal-tour-packages' ||
                normalizedSlug === 'tours-nepal' ||
                normalizedSlug === 'tours')
                ? resolveNepalTourPackagesSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const contactSectionKind = !tourPackagesSectionKind
              ? resolveContactSectionKind(sec, pageSlug)
              : null;
            const fallbackContactKind =
              !contactSectionKind &&
              (normalizedSlug === 'contact' || normalizedSlug === 'contact-us')
                ? resolveContactSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const aboutSectionKind = !contactSectionKind
              ? resolveAboutUsSectionKind(sec, pageSlug)
              : null;
            const fallbackAboutKind =
              !aboutSectionKind &&
              (normalizedSlug === 'about-us' || normalizedSlug === 'about')
                ? resolveAboutUsSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const blogsSectionKind = !aboutSectionKind
              ? resolveBlogsPageSectionKind(sec, pageSlug)
              : null;
            const fixedDeparturesSectionKind =
              !aboutSectionKind && !blogsSectionKind
                ? resolveFixedDeparturesSectionKind(sec, pageSlug)
                : null;
            const newsPageSectionKind =
              !aboutSectionKind && !blogsSectionKind && !fixedDeparturesSectionKind
                ? resolveNewsPageSectionKind(sec, pageSlug)
                : null;
            const fallbackBlogsKind =
              !aboutSectionKind &&
              !blogsSectionKind &&
              (normalizedSlug === 'blogs' || normalizedSlug === 'blog')
                ? resolveBlogsPageSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const careersSectionKind =
              !aboutSectionKind && !blogsSectionKind
                ? resolveCareersSectionKind(sec, pageSlug)
                : null;
            const fallbackCareersKind =
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              (normalizedSlug === 'careers' || normalizedSlug === 'career')
                ? resolveCareersSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const customPlanSectionKind =
              !aboutSectionKind && !blogsSectionKind && !careersSectionKind
                ? resolveCustomPlanSectionKind(sec, pageSlug)
                : null;
            const fallbackCustomPlanKind =
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              (normalizedSlug === 'custom-plan' || normalizedSlug === 'custom_plan')
                ? resolveCustomPlanSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const csrSectionKind =
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind
                ? resolveCsrSectionKind(sec, pageSlug)
                : null;
            const fallbackCsrKind =
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              normalizedSlug === 'csr'
                ? resolveCsrSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const equipmentSectionKind =
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind
                ? resolveEquipmentChecklistSectionKind(sec, pageSlug)
                : null;
            const fallbackEquipmentKind =
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              normalizedSlug === 'equipment-checklist'
                ? resolveEquipmentChecklistSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const legalDocsSectionKind =
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind
                ? resolveLegalDocumentsSectionKind(sec, pageSlug)
                : null;
            const fallbackLegalDocsKind =
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              (normalizedSlug === 'legal-documents' || normalizedSlug === 'legal_documents')
                ? resolveLegalDocumentsSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const travelGuideSectionKind =
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind
                ? resolveTravelGuideSectionKind(sec, pageSlug)
                : null;
            const fallbackTravelGuideKind =
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              normalizedSlug === 'nepal-travel-guide'
                ? resolveTravelGuideSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const treksHubSectionKind =
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind
                ? resolveTreksHubSectionKind(sec, pageSlug)
                : null;
            const fallbackTreksHubKind =
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              (normalizedSlug === 'nepal-trekking-packages' || normalizedSlug === 'treks')
                ? resolveTreksHubSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const privacyPolicySectionKind =
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind
                ? resolvePrivacyPolicySectionKind(sec, pageSlug)
                : null;
            const fallbackPrivacyPolicyKind =
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              (normalizedSlug === 'privacy-policy' || normalizedSlug === 'privacy_policy')
                ? resolvePrivacyPolicySectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const termsConditionsSectionKind =
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind
                ? resolveTermsConditionsSectionKind(sec, pageSlug)
                : null;
            const fallbackTermsConditionsKind =
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              !termsConditionsSectionKind &&
              (normalizedSlug === 'terms-and-conditions' || normalizedSlug === 'terms_and_conditions')
                ? resolveTermsConditionsSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const nepalVisaSectionKind =
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind
                ? resolveNepalVisaSectionKind(sec, pageSlug)
                : null;
            const fallbackNepalVisaKind =
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              !termsConditionsSectionKind &&
              !nepalVisaSectionKind &&
              (normalizedSlug === 'nepal-visa' || normalizedSlug === 'nepal-tourist-visa')
                ? resolveNepalVisaSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const peakClimbingSectionKind =
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              !nepalVisaSectionKind
                ? resolvePeakClimbingSectionKind(sec, pageSlug)
                : null;
            const fallbackPeakClimbingKind =
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              !termsConditionsSectionKind &&
              !nepalVisaSectionKind &&
              !peakClimbingSectionKind &&
              (normalizedSlug === 'peak-climbing-nepal' || normalizedSlug === 'peak-climbing')
                ? resolvePeakClimbingSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const guideProfileSectionKind = resolveGuideProfileSectionKind(sec, pageSlug);
            const fallbackGuideProfileKind =
              !guideProfileSectionKind && normalizedSlug.startsWith('team/')
                ? resolveGuideProfileSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const teamSectionKind =
              !guideProfileSectionKind &&
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              !termsConditionsSectionKind &&
              !nepalVisaSectionKind &&
              !peakClimbingSectionKind
                ? resolveTeamSectionKind(sec, pageSlug)
                : null;
            const fallbackTeamKind =
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              !termsConditionsSectionKind &&
              !nepalVisaSectionKind &&
              !peakClimbingSectionKind &&
              !teamSectionKind &&
              (normalizedSlug === 'team' ||
                normalizedSlug === 'our-team' ||
                normalizedSlug === 'meet-our-team')
                ? resolveTeamSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const medicalKitSectionKind =
              !tourPackagesSectionKind &&
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              !termsConditionsSectionKind &&
              !nepalVisaSectionKind &&
              !peakClimbingSectionKind &&
              !teamSectionKind
                ? resolveMedicalKitSectionKind(sec, pageSlug)
                : null;
            const fallbackMedicalKitKind =
              !tourPackagesSectionKind &&
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              !termsConditionsSectionKind &&
              !nepalVisaSectionKind &&
              !peakClimbingSectionKind &&
              !teamSectionKind &&
              !medicalKitSectionKind &&
              (normalizedSlug === 'recommended-medical-kit' ||
                normalizedSlug === 'recommended_medical_kit')
                ? resolveMedicalKitSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const restrictedAreaSectionKind =
              !tourPackagesSectionKind &&
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              !termsConditionsSectionKind &&
              !nepalVisaSectionKind &&
              !peakClimbingSectionKind &&
              !teamSectionKind &&
              !medicalKitSectionKind
                ? resolveRestrictedAreaSectionKind(sec, pageSlug)
                : null;
            const fallbackRestrictedAreaKind =
              !tourPackagesSectionKind &&
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              !termsConditionsSectionKind &&
              !nepalVisaSectionKind &&
              !peakClimbingSectionKind &&
              !teamSectionKind &&
              !medicalKitSectionKind &&
              !restrictedAreaSectionKind &&
              (normalizedSlug === 'restricted-area-treks-nepal' ||
                normalizedSlug === 'restricted-area-treks')
                ? resolveRestrictedAreaSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const reviewsPageSectionKind =
              !tourPackagesSectionKind &&
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              !termsConditionsSectionKind &&
              !nepalVisaSectionKind &&
              !peakClimbingSectionKind &&
              !teamSectionKind &&
              !medicalKitSectionKind &&
              !restrictedAreaSectionKind
                ? resolveReviewsPageSectionKind(sec, pageSlug)
                : null;
            const fallbackReviewsPageKind =
              !tourPackagesSectionKind &&
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              !termsConditionsSectionKind &&
              !nepalVisaSectionKind &&
              !peakClimbingSectionKind &&
              !teamSectionKind &&
              !medicalKitSectionKind &&
              !restrictedAreaSectionKind &&
              !reviewsPageSectionKind &&
              (normalizedSlug === 'reviews' ||
                normalizedSlug === 'review' ||
                normalizedSlug === 'testimonials')
                ? resolveReviewsPageSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const travelInsuranceSectionKind = resolveTravelInsuranceSectionKind(sec, pageSlug);
            const fallbackTravelInsuranceKind =
              !travelInsuranceSectionKind &&
              (normalizedSlug === 'travel-insurance' ||
                normalizedSlug === 'travel_insurance')
                ? resolveTravelInsuranceSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const whyUsSectionKind =
              !tourPackagesSectionKind &&
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              !termsConditionsSectionKind &&
              !nepalVisaSectionKind &&
              !peakClimbingSectionKind &&
              !teamSectionKind &&
              !medicalKitSectionKind &&
              !restrictedAreaSectionKind &&
              !reviewsPageSectionKind &&
              !travelInsuranceSectionKind
                ? resolveWhyUsSectionKind(sec, pageSlug)
                : null;
            const fallbackWhyUsKind =
              !tourPackagesSectionKind &&
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              !termsConditionsSectionKind &&
              !nepalVisaSectionKind &&
              !peakClimbingSectionKind &&
              !teamSectionKind &&
              !medicalKitSectionKind &&
              !restrictedAreaSectionKind &&
              !reviewsPageSectionKind &&
              !travelInsuranceSectionKind &&
              !whyUsSectionKind &&
              (normalizedSlug === 'why-us' || normalizedSlug === 'why_us')
                ? resolveWhyUsSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const trekkingRegionsSectionKind =
              !tourPackagesSectionKind &&
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              !termsConditionsSectionKind &&
              !nepalVisaSectionKind &&
              !peakClimbingSectionKind &&
              !teamSectionKind &&
              !medicalKitSectionKind &&
              !restrictedAreaSectionKind &&
              !reviewsPageSectionKind &&
              !travelInsuranceSectionKind &&
              !whyUsSectionKind
                ? resolveTrekkingRegionsSectionKind(sec, pageSlug)
                : null;
            const fallbackTrekkingRegionsKind =
              !tourPackagesSectionKind &&
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              !termsConditionsSectionKind &&
              !nepalVisaSectionKind &&
              !peakClimbingSectionKind &&
              !teamSectionKind &&
              !medicalKitSectionKind &&
              !restrictedAreaSectionKind &&
              !reviewsPageSectionKind &&
              !travelInsuranceSectionKind &&
              !whyUsSectionKind &&
              !trekkingRegionsSectionKind &&
              (normalizedSlug === 'trekking-regions-nepal' ||
                normalizedSlug === 'trekking_regions_nepal' ||
                normalizedSlug === 'regions')
                ? resolveTrekkingRegionsSectionKind(
                    {
                      ...sec,
                      contentJson: { ...content, layoutStyle: undefined, heroStyle: undefined },
                    },
                    pageSlug
                  )
                : null;
            const useHomeFaqStudio =
              !tourPackagesSectionKind &&
              !contactSectionKind &&
              !aboutSectionKind &&
              !blogsSectionKind &&
              !careersSectionKind &&
              !customPlanSectionKind &&
              !csrSectionKind &&
              !equipmentSectionKind &&
              !legalDocsSectionKind &&
              !travelGuideSectionKind &&
              !treksHubSectionKind &&
              !privacyPolicySectionKind &&
              !termsConditionsSectionKind &&
              !nepalVisaSectionKind &&
              !peakClimbingSectionKind &&
              !teamSectionKind &&
              !medicalKitSectionKind &&
              !restrictedAreaSectionKind &&
              !reviewsPageSectionKind &&
              !travelInsuranceSectionKind &&
              !whyUsSectionKind &&
              !trekkingRegionsSectionKind &&
              sec.blockType === 'faq_list' &&
              (content.layoutStyle === 'home_faq_showcase' ||
                (isHomePage && content.layoutStyle !== 'standard'));
            const usesCustomHeader =
              Boolean(trekkingRegionsSectionKind) ||
              Boolean(whyUsSectionKind) ||
              Boolean(reviewsPageSectionKind) ||
              Boolean(travelInsuranceSectionKind) ||
              Boolean(tourPackagesSectionKind) ||
              Boolean(contactSectionKind) ||
              Boolean(aboutSectionKind) ||
              Boolean(blogsSectionKind) ||
              Boolean(careersSectionKind) ||
              Boolean(customPlanSectionKind) ||
              Boolean(csrSectionKind) ||
              Boolean(equipmentSectionKind) ||
              Boolean(legalDocsSectionKind) ||
              Boolean(travelGuideSectionKind) ||
              Boolean(treksHubSectionKind) ||
              Boolean(privacyPolicySectionKind) ||
              Boolean(termsConditionsSectionKind) ||
              Boolean(nepalVisaSectionKind) ||
              Boolean(peakClimbingSectionKind) ||
              Boolean(teamSectionKind) ||
              Boolean(medicalKitSectionKind) ||
              Boolean(restrictedAreaSectionKind) ||
              useHomeHeroStudio ||
              useHomePopularTreksStudio ||
              useHomeRegionsStudio ||
              useHomeActivityPackagesStudio ||
              useHomeTourPackagesStudio ||
              useHomeTrustedPartnerStudio ||
              useHomePeakClimbingStudio ||
              useHomeTrustSafetyStudio ||
              useHomeReviewsStudio ||
              useHomeResourcesStudio ||
              useHomeHowItWorksStudio ||
              useHomeSocialResponsibilityStudio ||
              useHomeFounderMessageStudio ||
              useHomeNewsletterCtaStudio ||
              useHomeAdventureCtaStudio ||
              useHomeTeamSpecialistsStudio ||
              useHomeFaqStudio;
            return (
              <div
                id={`page-sec-card-${idx}`}
                key={`${sec.sectionKey}-${idx}`}
                className={`nht-sec-card${expanded ? ' expanded' : ''}${!sec.isVisible ? ' hidden-section' : ''}`}
              >
                <div className="nht-sec-header">
                  <button
                    type="button"
                    className="nht-sec-toggle"
                    onClick={() => setExpandedIdx(expanded ? null : idx)}
                  >
                    {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    <span className="nht-sec-type-badge">
                      {tourPackagesSectionKind
                        ? NEPAL_TOUR_PACKAGES_SECTION_LABELS[tourPackagesSectionKind]
                        : contactSectionKind
                        ? CONTACT_SECTION_LABELS[contactSectionKind]
                        : aboutSectionKind
                        ? ABOUT_US_SECTION_LABELS[aboutSectionKind]
                        : blogsSectionKind
                          ? BLOGS_PAGE_SECTION_LABELS[blogsSectionKind]
                          : fixedDeparturesSectionKind
                            ? FIXED_DEPARTURES_SECTION_LABELS[fixedDeparturesSectionKind]
                            : newsPageSectionKind
                              ? NEWS_PAGE_SECTION_LABELS[newsPageSectionKind]
                              : careersSectionKind
                            ? CAREERS_SECTION_LABELS[careersSectionKind]
                            : customPlanSectionKind
                              ? CUSTOM_PLAN_SECTION_LABELS[customPlanSectionKind]
                              : csrSectionKind
                                ? CSR_SECTION_LABELS[csrSectionKind]
                                : equipmentSectionKind
                                  ? EQUIPMENT_CHECKLIST_SECTION_LABELS[equipmentSectionKind]
                                  : legalDocsSectionKind
                                    ? LEGAL_DOCUMENTS_SECTION_LABELS[legalDocsSectionKind]
                                    : travelGuideSectionKind
                                      ? TRAVEL_GUIDE_SECTION_LABELS[travelGuideSectionKind]
                                      : treksHubSectionKind
                                        ? TREKS_HUB_SECTION_LABELS[treksHubSectionKind]
                                        : privacyPolicySectionKind
                                          ? PRIVACY_POLICY_SECTION_LABELS[privacyPolicySectionKind]
                                          : termsConditionsSectionKind
                                            ? TERMS_CONDITIONS_SECTION_LABELS[termsConditionsSectionKind]
                                          : nepalVisaSectionKind
                                            ? NEPAL_VISA_SECTION_LABELS[nepalVisaSectionKind]
                                            : peakClimbingSectionKind
                                              ? PEAK_CLIMBING_SECTION_LABELS[peakClimbingSectionKind]
                                              : guideProfileSectionKind
                                                ? GUIDE_PROFILE_SECTION_LABELS[guideProfileSectionKind]
                                                : teamSectionKind
                                                  ? TEAM_SECTION_LABELS[teamSectionKind]
                                                : medicalKitSectionKind
                                                  ? MEDICAL_KIT_SECTION_LABELS[medicalKitSectionKind]
                                                  : restrictedAreaSectionKind
                                                    ? RESTRICTED_AREA_SECTION_LABELS[restrictedAreaSectionKind]
                                                    : reviewsPageSectionKind
                                                      ? REVIEWS_PAGE_SECTION_LABELS[reviewsPageSectionKind]
                                                      : travelInsuranceSectionKind
                                                        ? TRAVEL_INSURANCE_SECTION_LABELS[travelInsuranceSectionKind]
                                                        : whyUsSectionKind
                                                          ? WHY_US_SECTION_LABELS[whyUsSectionKind]
                                                          : trekkingRegionsSectionKind
                                                            ? TREKKING_REGIONS_SECTION_LABELS[trekkingRegionsSectionKind]
                                                      : useHomeHeroStudio
                        ? 'Home Hero Showcase'
                        : useHomePopularTreksStudio
                          ? 'Popular Treks Showcase'
                          : useHomeRegionsStudio
                            ? 'Regions Showcase'
                            : useHomeActivityPackagesStudio
                              ? 'Activity Packages'
                              : useHomeTourPackagesStudio
                                ? 'Tour Packages Carousel'
                                : useHomeTrustedPartnerStudio
                                  ? 'Trusted Partner'
                                  : useHomePeakClimbingStudio
                                    ? 'Peak Climbing Showcase'
                                    : useHomeTrustSafetyStudio
                                      ? 'Trust & Safety'
                                      : useHomeReviewsStudio
                                        ? 'Reviews Showcase'
                                        : useHomeResourcesStudio
                                          ? 'Travel Resources'
                                          : useHomeHowItWorksStudio
                                        ? 'How It Works Showcase'
                                        : useHomeSocialResponsibilityStudio
                                          ? 'Social Responsibility'
                                          : useHomeFounderMessageStudio
                                            ? "Founder's Message"
                                            : useHomeNewsletterCtaStudio
                                              ? 'Newsletter CTA Banner'
                                              : useHomeAdventureCtaStudio
                                                ? 'Adventure CTA Banner'
                                                : useHomeTeamSpecialistsStudio
                                                  ? 'Team Specialists'
                                                  : useHomeFaqStudio
                                                    ? 'Home FAQ Showcase'
                                                    : getBlockLabel(sec.blockType)}
                    </span>
                    <span className="nht-sec-title">
                      {sec.heading?.trim() || sec.sectionKey.replace(/_/g, ' ')}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--nht-muted)', fontFamily: 'monospace' }}>#{sec.sectionKey}</span>
                    {!sec.isVisible && <span className="cms-role-pill">Hidden</span>}
                  </button>

                  <div className="nht-sec-actions">
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title={sec.isVisible ? 'Hide section on website' : 'Show section on website'}
                      onClick={() => updateSection(idx, { isVisible: !sec.isVisible })}
                    >
                      {sec.isVisible ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>
                    <button type="button" className="nht-icon-btn" title="Duplicate section" onClick={() => duplicateSection(idx)}>
                      <Copy size={14} />
                    </button>
                    <button type="button" className="nht-icon-btn" title="Move up" disabled={idx === 0} onClick={() => moveSection(idx, -1)}>
                      <ArrowUp size={15} />
                    </button>
                    <button type="button" className="nht-icon-btn" title="Move down" disabled={idx === sections.length - 1} onClick={() => moveSection(idx, 1)}>
                      <ArrowDown size={15} />
                    </button>
                    <button type="button" className="nht-icon-btn" title="Remove section" onClick={() => removeSection(idx)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="nht-sec-body">
                    {tourPackagesSectionKind ? (
                      <TourPackagesSectionDispatcher
                        kind={tourPackagesSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : contactSectionKind ? (
                      <ContactSectionDispatcher
                        kind={contactSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : aboutSectionKind ? (
                      <AboutUsSectionDispatcher
                        kind={aboutSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : blogsSectionKind ? (
                      <BlogsPageSectionDispatcher
                        kind={blogsSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : fixedDeparturesSectionKind ? (
                      <FixedDeparturesSectionDispatcher
                        kind={fixedDeparturesSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : newsPageSectionKind ? (
                      <NewsPageSectionDispatcher
                        kind={newsPageSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : careersSectionKind ? (
                      <CareersSectionDispatcher
                        kind={careersSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : customPlanSectionKind ? (
                      <CustomPlanSectionDispatcher
                        kind={customPlanSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : csrSectionKind ? (
                      <CsrSectionDispatcher
                        kind={csrSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : equipmentSectionKind ? (
                      <EquipmentChecklistSectionDispatcher
                        kind={equipmentSectionKind}
                        sectionKey={sec.sectionKey}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : legalDocsSectionKind ? (
                      <LegalDocumentsSectionDispatcher
                        kind={legalDocsSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : travelGuideSectionKind ? (
                      <TravelGuideSectionDispatcher
                        kind={travelGuideSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : treksHubSectionKind ? (
                      <TreksHubSectionDispatcher
                        kind={treksHubSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : privacyPolicySectionKind ? (
                      <PrivacyPolicySectionDispatcher
                        kind={privacyPolicySectionKind}
                        sectionKey={sec.sectionKey}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : termsConditionsSectionKind ? (
                      <TermsConditionsSectionDispatcher
                        kind={termsConditionsSectionKind}
                        sectionKey={sec.sectionKey}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : nepalVisaSectionKind ? (
                      <NepalVisaSectionDispatcher
                        kind={nepalVisaSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : peakClimbingSectionKind ? (
                      <PeakClimbingSectionDispatcher
                        kind={peakClimbingSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : guideProfileSectionKind ? (
                      <GuideProfileSectionDispatcher
                        kind={guideProfileSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : teamSectionKind ? (
                      <TeamSectionDispatcher
                        kind={teamSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : medicalKitSectionKind ? (
                      <MedicalKitSectionDispatcher
                        kind={medicalKitSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : restrictedAreaSectionKind ? (
                      <RestrictedAreaSectionDispatcher
                        kind={restrictedAreaSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : reviewsPageSectionKind ? (
                      <ReviewsPageSectionDispatcher
                        kind={reviewsPageSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : travelInsuranceSectionKind ? (
                      <TravelInsuranceSectionDispatcher
                        kind={travelInsuranceSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : whyUsSectionKind ? (
                      <WhyUsSectionDispatcher
                        kind={whyUsSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : trekkingRegionsSectionKind ? (
                      <RegionsHubSectionDispatcher
                        kind={trekkingRegionsSectionKind}
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch
                        onSwitchToStandard={() =>
                          updateContent(idx, {
                            layoutStyle: 'standard',
                            ...(sec.blockType === 'hero_banner' ? { heroStyle: 'standard' } : {}),
                          })
                        }
                      />
                    ) : (
                      <>
                    {fallbackTrekkingRegionsKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /trekking-regions-nepal Page Studio (
                          {TREKKING_REGIONS_SECTION_LABELS[fallbackTrekkingRegionsKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackTrekkingRegionsKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackTrekkingRegionsKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use{' '}
                          {TREKKING_REGIONS_SECTION_LABELS[fallbackTrekkingRegionsKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackWhyUsKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /why-us Page Studio (
                          {WHY_US_SECTION_LABELS[fallbackWhyUsKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackWhyUsKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackWhyUsKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use{' '}
                          {WHY_US_SECTION_LABELS[fallbackWhyUsKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackTravelInsuranceKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /travel-insurance Page Studio (
                          {TRAVEL_INSURANCE_SECTION_LABELS[fallbackTravelInsuranceKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackTravelInsuranceKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackTravelInsuranceKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use{' '}
                          {TRAVEL_INSURANCE_SECTION_LABELS[fallbackTravelInsuranceKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackReviewsPageKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /reviews Page Studio (
                          {REVIEWS_PAGE_SECTION_LABELS[fallbackReviewsPageKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackReviewsPageKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackReviewsPageKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use{' '}
                          {REVIEWS_PAGE_SECTION_LABELS[fallbackReviewsPageKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackRestrictedAreaKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /restricted-area-treks-nepal Studio ({RESTRICTED_AREA_SECTION_LABELS[fallbackRestrictedAreaKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackRestrictedAreaKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackRestrictedAreaKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {RESTRICTED_AREA_SECTION_LABELS[fallbackRestrictedAreaKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackMedicalKitKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /recommended-medical-kit Studio ({MEDICAL_KIT_SECTION_LABELS[fallbackMedicalKitKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackMedicalKitKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackMedicalKitKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {MEDICAL_KIT_SECTION_LABELS[fallbackMedicalKitKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackGuideProfileKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                          padding: '10px 12px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual Guide Profile Studio ({GUIDE_PROFILE_SECTION_LABELS[fallbackGuideProfileKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackGuideProfileKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackGuideProfileKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {GUIDE_PROFILE_SECTION_LABELS[fallbackGuideProfileKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackTeamKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /team Page Studio ({TEAM_SECTION_LABELS[fallbackTeamKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackTeamKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackTeamKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {TEAM_SECTION_LABELS[fallbackTeamKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackPeakClimbingKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /peak-climbing-nepal Studio ({PEAK_CLIMBING_SECTION_LABELS[fallbackPeakClimbingKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackPeakClimbingKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackPeakClimbingKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {PEAK_CLIMBING_SECTION_LABELS[fallbackPeakClimbingKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackNepalVisaKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /nepal-visa Studio ({NEPAL_VISA_SECTION_LABELS[fallbackNepalVisaKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackNepalVisaKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackNepalVisaKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {NEPAL_VISA_SECTION_LABELS[fallbackNepalVisaKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackPrivacyPolicyKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /privacy-policy Page Studio ({PRIVACY_POLICY_SECTION_LABELS[fallbackPrivacyPolicyKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackPrivacyPolicyKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackPrivacyPolicyKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {PRIVACY_POLICY_SECTION_LABELS[fallbackPrivacyPolicyKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackTermsConditionsKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /terms-and-conditions Page Studio ({TERMS_CONDITIONS_SECTION_LABELS[fallbackTermsConditionsKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackTermsConditionsKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackTermsConditionsKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {TERMS_CONDITIONS_SECTION_LABELS[fallbackTermsConditionsKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackTreksHubKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /nepal-trekking-packages Studio ({TREKS_HUB_SECTION_LABELS[fallbackTreksHubKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackTreksHubKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackTreksHubKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {TREKS_HUB_SECTION_LABELS[fallbackTreksHubKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackTravelGuideKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /nepal-travel-guide Page Studio ({TRAVEL_GUIDE_SECTION_LABELS[fallbackTravelGuideKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackTravelGuideKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackTravelGuideKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {TRAVEL_GUIDE_SECTION_LABELS[fallbackTravelGuideKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackLegalDocsKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /legal-documents Page Studio ({LEGAL_DOCUMENTS_SECTION_LABELS[fallbackLegalDocsKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackLegalDocsKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackLegalDocsKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {LEGAL_DOCUMENTS_SECTION_LABELS[fallbackLegalDocsKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackEquipmentKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual Equipment Checklist Studio ({EQUIPMENT_CHECKLIST_SECTION_LABELS[fallbackEquipmentKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackEquipmentKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackEquipmentKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {EQUIPMENT_CHECKLIST_SECTION_LABELS[fallbackEquipmentKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackCsrKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual CSR Studio ({CSR_SECTION_LABELS[fallbackCsrKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackCsrKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackCsrKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {CSR_SECTION_LABELS[fallbackCsrKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackContactKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /contact Page Studio ({CONTACT_SECTION_LABELS[fallbackContactKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackContactKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackContactKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {CONTACT_SECTION_LABELS[fallbackContactKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackTourPackagesKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /nepal-tour-packages Studio ({NEPAL_TOUR_PACKAGES_SECTION_LABELS[fallbackTourPackagesKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackTourPackagesKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackTourPackagesKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {NEPAL_TOUR_PACKAGES_SECTION_LABELS[fallbackTourPackagesKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackAboutKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual About Us Studio ({ABOUT_US_SECTION_LABELS[fallbackAboutKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackAboutKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackAboutKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {ABOUT_US_SECTION_LABELS[fallbackAboutKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackBlogsKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /blogs Page Studio ({BLOGS_PAGE_SECTION_LABELS[fallbackBlogsKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackBlogsKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackBlogsKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {BLOGS_PAGE_SECTION_LABELS[fallbackBlogsKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackCareersKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                          Switch back to the visual /careers Page Studio ({CAREERS_SECTION_LABELS[fallbackCareersKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackCareersKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackCareersKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {CAREERS_SECTION_LABELS[fallbackCareersKind]} Studio
                        </button>
                      </div>
                    )}
                    {fallbackCustomPlanKind && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: '#e6f4f1',
                          border: '1px solid #b5ded8',
                          marginBottom: 14,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#0e2944', fontWeight: 600 }}>
                          Switch back to the visual /custom-plan Page Studio ({CUSTOM_PLAN_SECTION_LABELS[fallbackCustomPlanKind]})?
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            updateContent(idx, {
                              layoutStyle: fallbackCustomPlanKind,
                              ...(sec.blockType === 'hero_banner'
                                ? { heroStyle: fallbackCustomPlanKind }
                                : {}),
                            })
                          }
                        >
                          <Sparkles size={13} /> Use {CUSTOM_PLAN_SECTION_LABELS[fallbackCustomPlanKind]} Studio
                        </button>
                      </div>
                    )}
                    {!usesCustomHeader && (
                      <div className="cms-form-grid">
                        <div className="form-field">
                          <label>Section Heading</label>
                          <input
                            value={sec.heading || ''}
                            onChange={(e) => updateSection(idx, { heading: e.target.value })}
                            placeholder="e.g. About Namaste Hiking Trek"
                          />
                        </div>
                        <div className="form-field">
                          <label>Subheading (Optional)</label>
                          <input
                            value={sec.subheading || ''}
                            onChange={(e) => updateSection(idx, { subheading: e.target.value })}
                            placeholder="Short supporting sentence"
                          />
                        </div>
                      </div>
                    )}

                    {/* HERO BANNER — Homepage Showcase Studio */}
                    {useHomeHeroStudio && (
                      <HomeHeroSectionEditor
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch={!isHomePage}
                        onSwitchToStandard={() => updateContent(idx, { heroStyle: 'standard' })}
                      />
                    )}

                    {/* HERO BANNER — Standard Layout */}
                    {sec.blockType === 'hero_banner' && !useHomeHeroStudio && (
                      <>
                        {(isHomePage || isLandingTemplate) && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 12,
                              flexWrap: 'wrap',
                              padding: '10px 14px',
                              borderRadius: 10,
                              background: '#ecfdf5',
                              border: '1px solid #a7f3d0',
                              marginBottom: 14,
                            }}
                          >
                            <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                              Want the live Homepage Hero layout (video backdrop, Google 5.0 badge, emerald pill H1, proof CTA pill &amp; scrolling ticker)?
                            </span>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => updateContent(idx, { heroStyle: 'home_showcase' })}
                            >
                              <Sparkles size={13} /> Use Homepage Hero Studio
                            </button>
                          </div>
                        )}
                        <div className="cms-form-grid">
                          <div className="form-field">
                            <label>Eyebrow / Badge Label</label>
                            <input
                              value={asString(content.badge || content.eyebrow)}
                              onChange={(e) => updateContent(idx, { badge: e.target.value })}
                              placeholder="e.g. Licensed Kathmandu Operator"
                            />
                          </div>
                          <div className="form-field">
                            <label>Background Photo</label>
                            <div className="nht-img-field-row">
                              {asString(content.imageUrl) && (
                                <img src={resolvePreviewImg(asString(content.imageUrl))} alt="Hero preview" className="nht-img-preview" />
                              )}
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                                onClick={() => setPickerTarget({ sectionIdx: idx, field: 'imageUrl' })}
                              >
                                <ImagePlus size={15} />
                                <span>{asString(content.imageUrl) ? 'Change Photo' : 'Choose Photo'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                        <div className="cms-form-grid">
                          <div className="form-field">
                            <label>Primary Button Text</label>
                            <input
                              value={asString(content.ctaLabel || content.ctaText)}
                              onChange={(e) => updateContent(idx, { ctaLabel: e.target.value, ctaText: e.target.value })}
                              placeholder="Plan Your Trek"
                            />
                          </div>
                          <div className="form-field">
                            <label>Primary Button Link</label>
                            <input
                              value={asString(content.ctaUrl)}
                              onChange={(e) => updateContent(idx, { ctaUrl: e.target.value })}
                              placeholder="/custom-plan"
                            />
                          </div>
                          <div className="form-field">
                            <label>Secondary Button Text (Optional)</label>
                            <input
                              value={asString(content.secondaryCtaLabel)}
                              onChange={(e) => updateContent(idx, { secondaryCtaLabel: e.target.value })}
                              placeholder="Explore All Treks"
                            />
                          </div>
                          <div className="form-field">
                            <label>Secondary Button Link (Optional)</label>
                            <input
                              value={asString(content.secondaryCtaUrl)}
                              onChange={(e) => updateContent(idx, { secondaryCtaUrl: e.target.value })}
                              placeholder="/nepal-trekking-packages"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {/* STATS BAR */}
                    {sec.blockType === 'stats_bar' && (
                      <div>
                        <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 8 }}>Key Metrics & Stats</label>
                        {asArray(content.items).map((item, itemIdx) => (
                          <div key={itemIdx} className="nht-repeat-item">
                            <div className="nht-repeat-item-head">
                              <span>Stat #{itemIdx + 1}</span>
                              <button
                                type="button"
                                className="nht-icon-btn"
                                onClick={() => updateContent(idx, { items: asArray(content.items).filter((_, i) => i !== itemIdx) })}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="cms-form-grid">
                              <div className="form-field" style={{ marginBottom: 0 }}>
                                <label>Number / Value</label>
                                <input
                                  value={asString(item.value)}
                                  placeholder="e.g. 5.0 / 5 or 1,200+"
                                  onChange={(e) => {
                                    const next = [...asArray(content.items)];
                                    next[itemIdx] = { ...next[itemIdx], value: e.target.value };
                                    updateContent(idx, { items: next });
                                  }}
                                />
                              </div>
                              <div className="form-field" style={{ marginBottom: 0 }}>
                                <label>Label</label>
                                <input
                                  value={asString(item.label)}
                                  placeholder="e.g. Verified Trekker Reviews"
                                  onChange={(e) => {
                                    const next = [...asArray(content.items)];
                                    next[itemIdx] = { ...next[itemIdx], label: e.target.value };
                                    updateContent(idx, { items: next });
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => updateContent(idx, { items: [...asArray(content.items), { value: '', label: '', note: '' }] })}
                        >
                          + Add Stat
                        </button>
                      </div>
                    )}

                    {/* TEXT BLOCK — Homepage Founder's Message Split-Card Studio */}
                    {useHomeFounderMessageStudio && (
                      <HomeFounderMessageSectionEditor
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch={!isHomePage}
                        onSwitchToStandard={() => updateContent(idx, { layoutStyle: 'standard' })}
                      />
                    )}

                    {/* TEXT BLOCK — Standard */}
                    {sec.blockType === 'text_block' && !useHomeFounderMessageStudio && (
                      <>
                        {(isHomePage || isLandingTemplate) && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 12,
                              flexWrap: 'wrap',
                              padding: '10px 14px',
                              borderRadius: 10,
                              background: '#ecfdf5',
                              border: '1px solid #a7f3d0',
                              marginBottom: 14,
                            }}
                          >
                            <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                              Want the live Homepage Founder&apos;s Message split-card layout (full-bleed portrait, credential chips, inline pill highlights, promise callout &amp; CTAs)?
                            </span>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => updateContent(idx, { layoutStyle: 'home_founder_message' })}
                            >
                              <Sparkles size={13} /> Use Founder&apos;s Message Studio
                            </button>
                          </div>
                        )}
                        <div className="form-field">
                          <label>Main Content (separate paragraphs with a blank line)</label>
                          <textarea
                            rows={5}
                            value={asString(content.body || content.text || '')}
                            onChange={(e) => updateContent(idx, { body: e.target.value })}
                            placeholder="Write your content here…"
                          />
                        </div>
                        <div className="form-field">
                          <label>Bullet Points (Optional, one per line)</label>
                          <textarea
                            rows={3}
                            value={asStringArray(content.bullets).join('\n')}
                            onChange={(e) =>
                              updateContent(idx, {
                                bullets: e.target.value
                                  .split('\n')
                                  .map((line) => line.trim())
                                  .filter(Boolean),
                              })
                            }
                            placeholder="Licensed Nepal Government trekking guides&#10;Small group sizes with 24/7 Kathmandu support"
                          />
                        </div>
                        <div className="form-field">
                          <label>Highlighted Callout Note (Optional)</label>
                          <input
                            value={asString(content.note)}
                            onChange={(e) => updateContent(idx, { note: e.target.value })}
                            placeholder="e.g. Tip: Carry 2 passport photos for TIMS & National Park permits."
                          />
                        </div>
                      </>
                    )}

                    {/* CTA BANNER — Homepage Newsletter CTA Studio */}
                    {useHomeNewsletterCtaStudio && (
                      <HomeNewsletterCtaSectionEditor
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch={!isHomePage}
                        onSwitchToStandard={() => updateContent(idx, { layoutStyle: 'standard' })}
                      />
                    )}

                    {/* CTA BANNER — Homepage Adventure CTA Studio */}
                    {useHomeAdventureCtaStudio && (
                      <HomeAdventureCtaSectionEditor
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch={!isHomePage}
                        onSwitchToStandard={() => updateContent(idx, { layoutStyle: 'standard' })}
                      />
                    )}

                    {/* CTA BANNER — Standard */}
                    {sec.blockType === 'cta_banner' &&
                      !useHomeNewsletterCtaStudio &&
                      !useHomeAdventureCtaStudio && (
                      <>
                        {(isHomePage || isLandingTemplate) && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 12,
                              flexWrap: 'wrap',
                              padding: '10px 14px',
                              borderRadius: 10,
                              background: '#ecfdf5',
                              border: '1px solid #a7f3d0',
                              marginBottom: 14,
                            }}
                          >
                            <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                              Upgrade this CTA block to a dedicated Homepage Showcase Studio:
                            </span>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => updateContent(idx, { layoutStyle: 'home_adventure_cta' })}
                              >
                                <Sparkles size={13} /> Adventure CTA Banner
                              </button>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => updateContent(idx, { layoutStyle: 'home_newsletter_cta' })}
                              >
                                <Sparkles size={13} /> Newsletter CTA Studio
                              </button>
                            </div>
                          </div>
                        )}
                        <div className="cms-form-grid">
                          <div className="form-field">
                            <label>Primary Button Text</label>
                            <input
                              value={asString(content.ctaLabel || content.ctaText)}
                              onChange={(e) => updateContent(idx, { ctaLabel: e.target.value, ctaText: e.target.value })}
                              placeholder="Talk to a Guide"
                            />
                          </div>
                          <div className="form-field">
                            <label>Primary Button Link</label>
                            <input
                              value={asString(content.ctaUrl)}
                              onChange={(e) => updateContent(idx, { ctaUrl: e.target.value })}
                              placeholder="/contact"
                            />
                          </div>
                          <div className="form-field">
                            <label>Secondary Button Text (Optional)</label>
                            <input
                              value={asString(content.secondaryCtaLabel)}
                              onChange={(e) => updateContent(idx, { secondaryCtaLabel: e.target.value })}
                              placeholder="Browse All Treks"
                            />
                          </div>
                          <div className="form-field">
                            <label>Secondary Button Link (Optional)</label>
                            <input
                              value={asString(content.secondaryCtaUrl)}
                              onChange={(e) => updateContent(idx, { secondaryCtaUrl: e.target.value })}
                              placeholder="/nepal-trekking-packages"
                            />
                          </div>
                          <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                            <label>Supporting Text</label>
                            <RichTextarea
                              rows={2}
                              value={asString(content.body)}
                              onChange={(e) => updateContent(idx, { body: e.target.value })}
                              placeholder="Our Kathmandu team replies within 2 hours."
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {/* CONTACT INFO */}
                    {sec.blockType === 'contact_info' && (
                      <div className="cms-form-grid">
                        <div className="form-field">
                          <label>Email Address</label>
                          <input type="email" value={asString(content.email)} onChange={(e) => updateContent(idx, { email: e.target.value })} />
                        </div>
                        <div className="form-field">
                          <label>Office Phone</label>
                          <input value={asString(content.phone)} onChange={(e) => updateContent(idx, { phone: e.target.value })} />
                        </div>
                        <div className="form-field">
                          <label>WhatsApp</label>
                          <input value={asString(content.whatsapp)} onChange={(e) => updateContent(idx, { whatsapp: e.target.value })} />
                        </div>
                        <div className="form-field">
                          <label>24/7 Emergency Line</label>
                          <input value={asString(content.emergencyPhone)} onChange={(e) => updateContent(idx, { emergencyPhone: e.target.value })} />
                        </div>
                        <div className="form-field">
                          <label>Office Hours</label>
                          <input value={asString(content.officeHours)} onChange={(e) => updateContent(idx, { officeHours: e.target.value })} />
                        </div>
                        <div className="form-field">
                          <label>Google Maps Embed URL (Optional)</label>
                          <input value={asString(content.mapEmbedUrl)} onChange={(e) => updateContent(idx, { mapEmbedUrl: e.target.value })} placeholder="https://www.google.com/maps/embed?..." />
                        </div>
                        <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                          <label>Office Address</label>
                          <RichTextarea rows={2} value={asString(content.address)} onChange={(e) => updateContent(idx, { address: e.target.value })} />
                        </div>
                      </div>
                    )}

                    {/* FEATURE GRID — Homepage Popular Treks & Finder Showcase */}
                    {useHomePopularTreksStudio && (
                      <HomePopularTreksSectionEditor
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch={!isHomePage}
                        onSwitchToStandard={() => updateContent(idx, { layoutStyle: 'standard' })}
                      />
                    )}

                    {/* FEATURE GRID — Homepage Regions Dual-Row Showcase */}
                    {useHomeRegionsStudio && (
                      <HomeRegionsSectionEditor
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch={!isHomePage}
                        onSwitchToStandard={() => updateContent(idx, { layoutStyle: 'standard' })}
                      />
                    )}

                    {/* FEATURE GRID — Homepage Activity Packages Interactive Studio */}
                    {useHomeActivityPackagesStudio && (
                      <HomeActivityPackagesSectionEditor
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch={!isHomePage}
                        onSwitchToStandard={() => updateContent(idx, { layoutStyle: 'standard' })}
                      />
                    )}

                    {/* FEATURE GRID — Homepage Tour Packages Carousel Studio */}
                    {useHomeTourPackagesStudio && (
                      <HomeTourPackagesSectionEditor
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch={!isHomePage}
                        onSwitchToStandard={() => updateContent(idx, { layoutStyle: 'standard' })}
                      />
                    )}

                    {/* FEATURE GRID — Homepage Trusted Partner Showcase Studio */}
                    {useHomeTrustedPartnerStudio && (
                      <HomeTrustedPartnerSectionEditor
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch={!isHomePage}
                        onSwitchToStandard={() => updateContent(idx, { layoutStyle: 'standard' })}
                      />
                    )}

                    {/* FEATURE GRID — Homepage Peak Climbing Carousel Studio */}
                    {useHomePeakClimbingStudio && (
                      <HomePeakClimbingSectionEditor
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch={!isHomePage}
                        onSwitchToStandard={() => updateContent(idx, { layoutStyle: 'standard' })}
                      />
                    )}

                    {/* FEATURE GRID — Homepage Trust & Safety Split Editorial Studio */}
                    {useHomeTrustSafetyStudio && (
                      <HomeTrustSafetySectionEditor
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch={!isHomePage}
                        onSwitchToStandard={() => updateContent(idx, { layoutStyle: 'standard' })}
                      />
                    )}

                    {/* FEATURE GRID / TESTIMONIAL SHOWCASE — Homepage Reviews Studio */}
                    {useHomeReviewsStudio && (
                      <HomeReviewsSectionEditor
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch={!isHomePage}
                        onSwitchToStandard={() => updateContent(idx, { layoutStyle: 'standard' })}
                      />
                    )}

                    {/* FEATURE GRID — Homepage Travel Resources Studio (#resources-section) */}
                    {useHomeResourcesStudio && (
                      <HomeResourcesSectionEditor
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch={!isHomePage}
                        onSwitchToStandard={() => updateContent(idx, { layoutStyle: 'standard' })}
                      />
                    )}

                    {/* FEATURE GRID / TEAM LIST — Homepage Team Specialists Studio */}
                    {useHomeTeamSpecialistsStudio && (
                      <HomeTeamSpecialistsSectionEditor
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch={!isHomePage}
                        onSwitchToStandard={() => updateContent(idx, { layoutStyle: 'standard' })}
                      />
                    )}

                    {/* FEATURE GRID — Standard */}
                    {sec.blockType === 'feature_grid' &&
                      !useHomeRegionsStudio &&
                      !useHomePopularTreksStudio &&
                      !useHomeActivityPackagesStudio &&
                      !useHomeTourPackagesStudio &&
                      !useHomeTrustedPartnerStudio &&
                      !useHomePeakClimbingStudio &&
                      !useHomeTrustSafetyStudio &&
                      !useHomeReviewsStudio &&
                      !useHomeResourcesStudio &&
                      !useHomeTeamSpecialistsStudio && (
                      <div>
                        {(isHomePage || isLandingTemplate) && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 12,
                              flexWrap: 'wrap',
                              padding: '10px 14px',
                              borderRadius: 10,
                              background: '#ecfdf5',
                              border: '1px solid #a7f3d0',
                              marginBottom: 14,
                            }}
                          >
                            <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                              Upgrade this grid to a dedicated Homepage Showcase Studio:
                            </span>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => updateContent(idx, { layoutStyle: 'home_regions_showcase' })}
                              >
                                <Sparkles size={13} /> Regions Showcase
                              </button>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => updateContent(idx, { layoutStyle: 'home_team_specialists' })}
                              >
                                <Sparkles size={13} /> Team Specialists Studio
                              </button>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => updateContent(idx, { layoutStyle: 'home_activity_packages' })}
                              >
                                <Sparkles size={13} /> Activity Packages Studio
                              </button>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() =>
                                  updateContent(idx, { layoutStyle: 'home_popular_treks_showcase' })
                                }
                              >
                                <Sparkles size={13} /> Popular Treks Studio
                              </button>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() =>
                                  updateContent(idx, { layoutStyle: 'home_tour_packages_showcase' })
                                }
                              >
                                <Sparkles size={13} /> Tour Packages Carousel
                              </button>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() =>
                                  updateContent(idx, { layoutStyle: 'home_trusted_partner' })
                                }
                              >
                                <Sparkles size={13} /> Trusted Partner Studio
                              </button>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() =>
                                  updateContent(idx, { layoutStyle: 'home_peak_climbing_showcase' })
                                }
                              >
                                <Sparkles size={13} /> Peak Climbing Carousel
                              </button>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() =>
                                  updateContent(idx, { layoutStyle: 'home_trust_safety' })
                                }
                              >
                                <Sparkles size={13} /> Trust &amp; Safety Studio
                              </button>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() =>
                                  updateContent(idx, { layoutStyle: 'home_reviews_showcase' })
                                }
                              >
                                <Sparkles size={13} /> Reviews Showcase Studio
                              </button>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() =>
                                  updateContent(idx, { layoutStyle: 'home_resources_showcase' })
                                }
                              >
                                <Sparkles size={13} /> Travel Resources Studio
                              </button>
                            </div>
                          </div>
                        )}
                        <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 8 }}>Cards / Highlights ({asArray(content.items).length})</label>
                        {asArray(content.items).map((item, itemIdx) => (
                          <div key={itemIdx} className="nht-repeat-item">
                            <div className="nht-repeat-item-head">
                              <span>{asString(item.title) || `Highlight #${itemIdx + 1}`}</span>
                              <button
                                type="button"
                                className="nht-icon-btn"
                                onClick={() => updateContent(idx, { items: asArray(content.items).filter((_, i) => i !== itemIdx) })}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="cms-form-grid">
                              <div className="form-field">
                                <label>Title</label>
                                <input
                                  value={asString(item.title)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.items)];
                                    next[itemIdx] = { ...next[itemIdx], title: e.target.value };
                                    updateContent(idx, { items: next });
                                  }}
                                />
                              </div>
                              <div className="form-field">
                                <label>Badge / Tag (Optional)</label>
                                <input
                                  value={asString(item.badge)}
                                  placeholder="e.g. Safety, Verified"
                                  onChange={(e) => {
                                    const next = [...asArray(content.items)];
                                    next[itemIdx] = { ...next[itemIdx], badge: e.target.value };
                                    updateContent(idx, { items: next });
                                  }}
                                />
                              </div>
                              <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                                <label>Description</label>
                                <RichTextarea
                                  rows={2}
                                  value={asString(item.description)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.items)];
                                    next[itemIdx] = { ...next[itemIdx], description: e.target.value };
                                    updateContent(idx, { items: next });
                                  }}
                                />
                              </div>
                              <div className="form-field" style={{ marginBottom: 0 }}>
                                <label>Link Label (Optional)</label>
                                <input
                                  value={asString(item.linkLabel)}
                                  placeholder="Learn More →"
                                  onChange={(e) => {
                                    const next = [...asArray(content.items)];
                                    next[itemIdx] = { ...next[itemIdx], linkLabel: e.target.value };
                                    updateContent(idx, { items: next });
                                  }}
                                />
                              </div>
                              <div className="form-field" style={{ marginBottom: 0 }}>
                                <label>Link URL (Optional)</label>
                                <input
                                  value={asString(item.linkUrl)}
                                  placeholder="/about-us"
                                  onChange={(e) => {
                                    const next = [...asArray(content.items)];
                                    next[itemIdx] = { ...next[itemIdx], linkUrl: e.target.value };
                                    updateContent(idx, { items: next });
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => updateContent(idx, { items: [...asArray(content.items), { badge: '', title: '', description: '', linkLabel: '', linkUrl: '' }] })}
                        >
                          + Add Card
                        </button>
                      </div>
                    )}

                    {/* TIMELINE / STEPS — Homepage How It Works Showcase */}
                    {useHomeHowItWorksStudio && (
                      <HomeHowItWorksSectionEditor
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch={!isHomePage}
                        onSwitchToStandard={() => updateContent(idx, { layoutStyle: 'standard' })}
                      />
                    )}

                    {/* TIMELINE / STEPS — Standard */}
                    {sec.blockType === 'timeline_steps' && !useHomeHowItWorksStudio && (
                      <div>
                        {(isHomePage || isLandingTemplate) && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 12,
                              flexWrap: 'wrap',
                              padding: '10px 14px',
                              borderRadius: 10,
                              background: '#ecfdf5',
                              border: '1px solid #a7f3d0',
                              marginBottom: 14,
                            }}
                          >
                            <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                              Want the live Homepage &ldquo;How It Works&rdquo; carousel layout (frosted mountain backdrop, emerald-badge heading, video preview play button, step cards &amp; progress bar)?
                            </span>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => updateContent(idx, { layoutStyle: 'home_how_it_works' })}
                            >
                              <Sparkles size={13} /> Use How It Works Studio
                            </button>
                          </div>
                        )}
                        <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 8 }}>Steps / Milestones ({asArray(content.steps).length})</label>
                        {asArray(content.steps).map((st, itemIdx) => (
                          <div key={itemIdx} className="nht-repeat-item">
                            <div className="nht-repeat-item-head">
                              <span>{asString(st.marker) || `Step #${itemIdx + 1}`} — {asString(st.title) || 'Untitled'}</span>
                              <button
                                type="button"
                                className="nht-icon-btn"
                                onClick={() => updateContent(idx, { steps: asArray(content.steps).filter((_, i) => i !== itemIdx) })}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="cms-form-grid">
                              <div className="form-field">
                                <label>Year / Step Marker</label>
                                <input
                                  value={asString(st.marker)}
                                  placeholder="e.g. 2016 or Step 1"
                                  onChange={(e) => {
                                    const next = [...asArray(content.steps)];
                                    next[itemIdx] = { ...next[itemIdx], marker: e.target.value };
                                    updateContent(idx, { steps: next });
                                  }}
                                />
                              </div>
                              <div className="form-field">
                                <label>Title</label>
                                <input
                                  value={asString(st.title)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.steps)];
                                    next[itemIdx] = { ...next[itemIdx], title: e.target.value };
                                    updateContent(idx, { steps: next });
                                  }}
                                />
                              </div>
                              <div className="form-field" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                                <label>Description</label>
                                <RichTextarea
                                  rows={2}
                                  value={asString(st.description)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.steps)];
                                    next[itemIdx] = { ...next[itemIdx], description: e.target.value };
                                    updateContent(idx, { steps: next });
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => updateContent(idx, { steps: [...asArray(content.steps), { marker: `Step ${asArray(content.steps).length + 1}`, title: '', description: '' }] })}
                        >
                          + Add Step
                        </button>
                      </div>
                    )}

                    {/* COMPARISON / FEE TABLE */}
                    {sec.blockType === 'comparison_table' && (() => {
                      const cols = asStringArray(content.columns);
                      const rows: string[][] = Array.isArray(content.rows)
                        ? content.rows.map((r) => (Array.isArray(r) ? r.map((c) => asString(c)) : []))
                        : [];
                      const colCount = Math.max(cols.length, rows[0]?.length || 3);
                      const normalizedCols = Array.from({ length: colCount }, (_, cIdx) => cols[cIdx] || `Column ${cIdx + 1}`);
                      return (
                        <div>
                          <div className="form-field">
                            <label>Column Headers (comma-separated)</label>
                            <input
                              value={normalizedCols.join(', ')}
                              onChange={(e) => {
                                const nextCols = e.target.value.split(',').map((s) => s.trim());
                                const nextRows = rows.map((r) => Array.from({ length: Math.max(1, nextCols.length) }, (_, cIdx) => r[cIdx] || ''));
                                updateContent(idx, { columns: nextCols, rows: nextRows });
                              }}
                              placeholder="Duration, Official Fee, Best For"
                            />
                          </div>
                          <div style={{ overflowX: 'auto', marginBottom: 10 }}>
                            <table className="cms-table" style={{ fontSize: '0.84rem' }}>
                              <thead>
                                <tr>
                                  {normalizedCols.map((c, cIdx) => (
                                    <th key={cIdx}>{c}</th>
                                  ))}
                                  <th style={{ width: 44 }} />
                                </tr>
                              </thead>
                              <tbody>
                                {rows.map((row, rIdx) => (
                                  <tr key={rIdx}>
                                    {normalizedCols.map((_, cIdx) => (
                                      <td key={cIdx} style={{ padding: 6 }}>
                                        <input
                                          style={{ width: '100%', padding: '6px 8px', fontSize: '0.82rem' }}
                                          value={row[cIdx] || ''}
                                          onChange={(e) => {
                                            const nextRows = rows.map((r) => [...r]);
                                            nextRows[rIdx][cIdx] = e.target.value;
                                            updateContent(idx, { columns: normalizedCols, rows: nextRows });
                                          }}
                                        />
                                      </td>
                                    ))}
                                    <td style={{ padding: 6 }}>
                                      <button
                                        type="button"
                                        className="nht-icon-btn"
                                        onClick={() => updateContent(idx, { columns: normalizedCols, rows: rows.filter((_, i) => i !== rIdx) })}
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => updateContent(idx, { columns: normalizedCols, rows: [...rows, Array(normalizedCols.length).fill('')] })}
                            >
                              + Add Row
                            </button>
                          </div>
                          <div className="form-field" style={{ marginBottom: 0 }}>
                            <label>Table Footnote (Optional)</label>
                            <input
                              value={asString(content.note)}
                              onChange={(e) => updateContent(idx, { note: e.target.value })}
                              placeholder="e.g. Fees are payable in USD cash or major cards at Tribhuvan International Airport."
                            />
                          </div>
                        </div>
                      );
                    })()}

                    {/* CHECKLIST GROUP */}
                    {sec.blockType === 'checklist_group' && (
                      <div>
                        <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 8 }}>Checklist Categories ({asArray(content.groups).length})</label>
                        {asArray(content.groups).map((g, gIdx) => {
                          const gItems = asArray(g.items);
                          const linesValue = gItems
                            .map((it) => (asString(it.note) ? `${asString(it.label)} — ${asString(it.note)}` : asString(it.label)))
                            .join('\n');
                          return (
                            <div key={gIdx} className="nht-repeat-item">
                              <div className="nht-repeat-item-head">
                                <span>{asString(g.title) || `Category #${gIdx + 1}`} ({gItems.length} items)</span>
                                <button
                                  type="button"
                                  className="nht-icon-btn"
                                  onClick={() => updateContent(idx, { groups: asArray(content.groups).filter((_, i) => i !== gIdx) })}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                              <div className="cms-form-grid">
                                <div className="form-field">
                                  <label>Category Title</label>
                                  <input
                                    value={asString(g.title)}
                                    onChange={(e) => {
                                      const next = [...asArray(content.groups)];
                                      next[gIdx] = { ...next[gIdx], title: e.target.value };
                                      updateContent(idx, { groups: next });
                                    }}
                                  />
                                </div>
                                <div className="form-field">
                                  <label>Short Subtitle</label>
                                  <input
                                    value={asString(g.subtitle)}
                                    onChange={(e) => {
                                      const next = [...asArray(content.groups)];
                                      next[gIdx] = { ...next[gIdx], subtitle: e.target.value };
                                      updateContent(idx, { groups: next });
                                    }}
                                  />
                                </div>
                              </div>
                              <div className="form-field" style={{ marginBottom: 0 }}>
                                <label>Items (one per line; optional note after " — ")</label>
                                <textarea
                                  rows={5}
                                  value={linesValue}
                                  onChange={(e) => {
                                    const parsed = e.target.value
                                      .split('\n')
                                      .map((line) => line.trim())
                                      .filter(Boolean)
                                      .map((line) => {
                                        const parts = line.split(' — ');
                                        return {
                                          label: parts[0].trim(),
                                          note: parts.slice(1).join(' — ').trim(),
                                          required: true,
                                        };
                                      });
                                    const next = [...asArray(content.groups)];
                                    next[gIdx] = { ...next[gIdx], items: parsed };
                                    updateContent(idx, { groups: next });
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => updateContent(idx, { groups: [...asArray(content.groups), { title: '', subtitle: '', items: [] }] })}
                        >
                          + Add Checklist Category
                        </button>
                      </div>
                    )}

                    {/* FAQ LIST — Homepage Categorized FAQ Showcase */}
                    {useHomeFaqStudio && (
                      <HomeFaqSectionEditor
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch={!isHomePage}
                        onSwitchToStandard={() => updateContent(idx, { layoutStyle: 'standard' })}
                      />
                    )}

                    {/* FAQ LIST — Standard */}
                    {sec.blockType === 'faq_list' && !useHomeFaqStudio && (
                      <div>
                        {(isHomePage || isLandingTemplate) && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 12,
                              flexWrap: 'wrap',
                              padding: '10px 14px',
                              borderRadius: 10,
                              background: '#ecfdf5',
                              border: '1px solid #a7f3d0',
                              marginBottom: 14,
                            }}
                          >
                            <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                              Want the live Homepage Categorized FAQ layout (two-tone emerald heading, pill category bar, framed accordion cards &amp; chat icon bubbles)?
                            </span>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => updateContent(idx, { layoutStyle: 'home_faq_showcase' })}
                            >
                              <Sparkles size={13} /> Use Homepage FAQ Studio
                            </button>
                          </div>
                        )}
                        <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 8 }}>Questions & Answers ({asArray(content.items).length})</label>
                        {asArray(content.items).map((faq, itemIdx) => (
                          <div key={itemIdx} className="nht-repeat-item">
                            <div className="nht-repeat-item-head">
                              <span>FAQ #{itemIdx + 1}</span>
                              <button
                                type="button"
                                className="nht-icon-btn"
                                onClick={() => updateContent(idx, { items: asArray(content.items).filter((_, i) => i !== itemIdx) })}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="form-field">
                              <label>Question</label>
                              <input
                                value={asString(faq.question)}
                                onChange={(e) => {
                                  const next = [...asArray(content.items)];
                                  next[itemIdx] = { ...next[itemIdx], question: e.target.value };
                                  updateContent(idx, { items: next });
                                }}
                              />
                            </div>
                            <div className="form-field" style={{ marginBottom: 0 }}>
                              <label>Answer</label>
                              <RichTextarea
                                rows={3}
                                value={asString(faq.answer)}
                                onChange={(e) => {
                                  const next = [...asArray(content.items)];
                                  next[itemIdx] = { ...next[itemIdx], answer: e.target.value };
                                  updateContent(idx, { items: next });
                                }}
                              />
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => updateContent(idx, { items: [...asArray(content.items), { question: '', answer: '' }] })}
                        >
                          + Add FAQ Item
                        </button>
                      </div>
                    )}

                    {/* TEAM LIST */}
                    {sec.blockType === 'team_list' && !useHomeTeamSpecialistsStudio && (
                      <div>
                        {(isHomePage || isLandingTemplate) && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 12,
                              flexWrap: 'wrap',
                              padding: '10px 14px',
                              borderRadius: 10,
                              background: '#ecfdf5',
                              border: '1px solid #a7f3d0',
                              marginBottom: 14,
                            }}
                          >
                            <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                              Want the live Homepage Team Specialists showcase (5-column portrait cards, hover bios, directory CTA &amp; 24/7 Kathmandu support pill)?
                            </span>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() =>
                                updateContent(idx, { layoutStyle: 'home_team_specialists' })
                              }
                            >
                              <Sparkles size={13} /> Use Team Specialists Studio
                            </button>
                          </div>
                        )}
                        <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 8 }}>Team Members ({asArray(content.members).length})</label>
                        {asArray(content.members).map((m, itemIdx) => (
                          <div key={itemIdx} className="nht-repeat-item">
                            <div className="nht-repeat-item-head">
                              <span>{asString(m.name) || `Team Member #${itemIdx + 1}`}</span>
                              <button
                                type="button"
                                className="nht-icon-btn"
                                onClick={() => updateContent(idx, { members: asArray(content.members).filter((_, i) => i !== itemIdx) })}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="cms-form-grid">
                              <div className="form-field">
                                <label>Full Name</label>
                                <input
                                  value={asString(m.name)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.members)];
                                    next[itemIdx] = { ...next[itemIdx], name: e.target.value };
                                    updateContent(idx, { members: next });
                                  }}
                                />
                              </div>
                              <div className="form-field">
                                <label>Role / Title</label>
                                <input
                                  value={asString(m.role)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.members)];
                                    next[itemIdx] = { ...next[itemIdx], role: e.target.value };
                                    updateContent(idx, { members: next });
                                  }}
                                />
                              </div>
                              <div className="form-field">
                                <label>Experience / Certifications</label>
                                <input
                                  value={asString(m.experience)}
                                  placeholder="e.g. 15+ yrs · Licensed NATHM Guide"
                                  onChange={(e) => {
                                    const next = [...asArray(content.members)];
                                    next[itemIdx] = { ...next[itemIdx], experience: e.target.value };
                                    updateContent(idx, { members: next });
                                  }}
                                />
                              </div>
                              <div className="form-field">
                                <label>Profile Link (e.g. team/lal-gurung)</label>
                                <input
                                  value={asString(m.profileUrl)}
                                  placeholder="team/lal-gurung"
                                  onChange={(e) => {
                                    const next = [...asArray(content.members)];
                                    next[itemIdx] = { ...next[itemIdx], profileUrl: e.target.value };
                                    updateContent(idx, { members: next });
                                  }}
                                />
                              </div>
                              <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                                <label>Short Bio</label>
                                <RichTextarea
                                  rows={2}
                                  value={asString(m.bio)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.members)];
                                    next[itemIdx] = { ...next[itemIdx], bio: e.target.value };
                                    updateContent(idx, { members: next });
                                  }}
                                />
                              </div>
                            </div>
                            <div className="nht-img-field-row">
                              {asString(m.photoUrl) && (
                                <img src={resolvePreviewImg(asString(m.photoUrl))} alt={asString(m.name)} className="nht-img-preview" style={{ width: 52, height: 52, borderRadius: '999px' }} />
                              )}
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => setPickerTarget({ sectionIdx: idx, field: 'teamPhoto', itemIdx })}
                              >
                                <ImagePlus size={14} /> {asString(m.photoUrl) ? 'Change Photo' : 'Pick Photo'}
                              </button>
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => updateContent(idx, { members: [...asArray(content.members), { name: '', role: '', experience: '', bio: '', photoUrl: '', profileUrl: '' }] })}
                        >
                          + Add Team Member
                        </button>
                      </div>
                    )}

                    {/* DOCUMENT GALLERY — Homepage Social Responsibility & CSR Studio */}
                    {useHomeSocialResponsibilityStudio && (
                      <HomeSocialResponsibilitySectionEditor
                        heading={sec.heading}
                        subheading={sec.subheading}
                        contentJson={content}
                        onChange={(patch) => updateSection(idx, patch)}
                        allowModeSwitch={!isHomePage}
                        onSwitchToStandard={() => updateContent(idx, { layoutStyle: 'standard' })}
                      />
                    )}

                    {/* DOCUMENT GALLERY — Standard */}
                    {sec.blockType === 'document_gallery' && !useHomeSocialResponsibilityStudio && (
                      <div>
                        {(isHomePage || isLandingTemplate) && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 12,
                              flexWrap: 'wrap',
                              padding: '10px 14px',
                              borderRadius: 10,
                              background: '#ecfdf5',
                              border: '1px solid #a7f3d0',
                              marginBottom: 14,
                            }}
                          >
                            <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                              Want the live Homepage Social Responsibility &amp; CSR collage (3 impact pillars, 5-card asymmetric gallery &amp; timeline CTA)?
                            </span>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => updateContent(idx, { layoutStyle: 'home_social_responsibility' })}
                            >
                              <Sparkles size={13} /> Use Social Responsibility Studio
                            </button>
                          </div>
                        )}
                        <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 8 }}>Documents / Certificates ({asArray(content.items).length})</label>
                        {asArray(content.items).map((doc, itemIdx) => (
                          <div key={itemIdx} className="nht-repeat-item">
                            <div className="nht-repeat-item-head">
                              <span>{asString(doc.title) || `Document #${itemIdx + 1}`}</span>
                              <button
                                type="button"
                                className="nht-icon-btn"
                                onClick={() => updateContent(idx, { items: asArray(content.items).filter((_, i) => i !== itemIdx) })}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="cms-form-grid">
                              <div className="form-field">
                                <label>Document Title</label>
                                <input
                                  value={asString(doc.title)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.items)];
                                    next[itemIdx] = { ...next[itemIdx], title: e.target.value };
                                    updateContent(idx, { items: next });
                                  }}
                                />
                              </div>
                              <div className="form-field">
                                <label>Issuing Authority</label>
                                <input
                                  value={asString(doc.authority)}
                                  placeholder="e.g. Department of Tourism, Nepal"
                                  onChange={(e) => {
                                    const next = [...asArray(content.items)];
                                    next[itemIdx] = { ...next[itemIdx], authority: e.target.value };
                                    updateContent(idx, { items: next });
                                  }}
                                />
                              </div>
                              <div className="form-field">
                                <label>Registration / License No.</label>
                                <input
                                  value={asString(doc.regNumber)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.items)];
                                    next[itemIdx] = { ...next[itemIdx], regNumber: e.target.value };
                                    updateContent(idx, { items: next });
                                  }}
                                />
                              </div>
                              <div className="form-field">
                                <label>Caption</label>
                                <input
                                  value={asString(doc.caption)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.items)];
                                    next[itemIdx] = { ...next[itemIdx], caption: e.target.value };
                                    updateContent(idx, { items: next });
                                  }}
                                />
                              </div>
                            </div>
                            <div className="nht-img-field-row">
                              {asString(doc.imageUrl) && (
                                <img src={resolvePreviewImg(asString(doc.imageUrl))} alt={asString(doc.title)} className="nht-img-preview" />
                              )}
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => setPickerTarget({ sectionIdx: idx, field: 'docImage', itemIdx })}
                              >
                                <ImagePlus size={14} /> {asString(doc.imageUrl) ? 'Change Image' : 'Pick Scan / Photo'}
                              </button>
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => updateContent(idx, { items: [...asArray(content.items), { title: '', authority: '', regNumber: '', imageUrl: '', caption: '' }] })}
                        >
                          + Add Document / Photo
                        </button>
                      </div>
                    )}

                    {/* JOB LISTINGS */}
                    {sec.blockType === 'job_listings' && (
                      <div>
                        <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 8 }}>Open Positions ({asArray(content.positions).length})</label>
                        {asArray(content.positions).map((job, itemIdx) => (
                          <div key={itemIdx} className="nht-repeat-item">
                            <div className="nht-repeat-item-head">
                              <span>{asString(job.title) || `Position #${itemIdx + 1}`}</span>
                              <button
                                type="button"
                                className="nht-icon-btn"
                                onClick={() => updateContent(idx, { positions: asArray(content.positions).filter((_, i) => i !== itemIdx) })}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="cms-form-grid">
                              <div className="form-field">
                                <label>Role Title</label>
                                <input
                                  value={asString(job.title)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.positions)];
                                    next[itemIdx] = { ...next[itemIdx], title: e.target.value };
                                    updateContent(idx, { positions: next });
                                  }}
                                />
                              </div>
                              <div className="form-field">
                                <label>Department</label>
                                <input
                                  value={asString(job.department)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.positions)];
                                    next[itemIdx] = { ...next[itemIdx], department: e.target.value };
                                    updateContent(idx, { positions: next });
                                  }}
                                />
                              </div>
                              <div className="form-field">
                                <label>Location</label>
                                <input
                                  value={asString(job.location)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.positions)];
                                    next[itemIdx] = { ...next[itemIdx], location: e.target.value };
                                    updateContent(idx, { positions: next });
                                  }}
                                />
                              </div>
                              <div className="form-field">
                                <label>Employment Type</label>
                                <input
                                  value={asString(job.type)}
                                  placeholder="Full-Time / Seasonal"
                                  onChange={(e) => {
                                    const next = [...asArray(content.positions)];
                                    next[itemIdx] = { ...next[itemIdx], type: e.target.value };
                                    updateContent(idx, { positions: next });
                                  }}
                                />
                              </div>
                              <div className="form-field" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                                <label>Summary</label>
                                <RichTextarea
                                  rows={2}
                                  value={asString(job.summary)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.positions)];
                                    next[itemIdx] = { ...next[itemIdx], summary: e.target.value };
                                    updateContent(idx, { positions: next });
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => updateContent(idx, { positions: [...asArray(content.positions), { title: '', department: 'Mountain Operations', location: 'Kathmandu', type: 'Seasonal', summary: '', applyUrl: '/contact' }] })}
                        >
                          + Add Open Position
                        </button>
                      </div>
                    )}

                    {/* TESTIMONIAL SHOWCASE — Standard */}
                    {sec.blockType === 'testimonial_showcase' && !useHomeReviewsStudio && (
                      <div>
                        {(isHomePage || isLandingTemplate) && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 12,
                              flexWrap: 'wrap',
                              padding: '10px 14px',
                              borderRadius: 10,
                              background: '#ecfdf5',
                              border: '1px solid #a7f3d0',
                              marginBottom: 14,
                            }}
                          >
                            <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: 600 }}>
                              Want the live Homepage 3-Tab Reviews Showcase (Platform Reviews carousel, Customer gradient ticker &amp; Video cards)?
                            </span>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => updateContent(idx, { layoutStyle: 'home_reviews_showcase' })}
                            >
                              <Sparkles size={13} /> Use Reviews Showcase Studio
                            </button>
                          </div>
                        )}
                        <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 8 }}>Featured Quotes ({asArray(content.items).length})</label>
                        {asArray(content.items).map((rev, itemIdx) => (
                          <div key={itemIdx} className="nht-repeat-item">
                            <div className="nht-repeat-item-head">
                              <span>{asString(rev.author) || `Quote #${itemIdx + 1}`}</span>
                              <button
                                type="button"
                                className="nht-icon-btn"
                                onClick={() => updateContent(idx, { items: asArray(content.items).filter((_, i) => i !== itemIdx) })}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="cms-form-grid">
                              <div className="form-field">
                                <label>Author Name</label>
                                <input
                                  value={asString(rev.author)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.items)];
                                    next[itemIdx] = { ...next[itemIdx], author: e.target.value };
                                    updateContent(idx, { items: next });
                                  }}
                                />
                              </div>
                              <div className="form-field">
                                <label>Country / Trip</label>
                                <input
                                  value={asString(rev.trip || rev.country)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.items)];
                                    next[itemIdx] = { ...next[itemIdx], trip: e.target.value };
                                    updateContent(idx, { items: next });
                                  }}
                                />
                              </div>
                              <div className="form-field" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                                <label>Quote</label>
                                <RichTextarea
                                  rows={2}
                                  value={asString(rev.quote)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.items)];
                                    next[itemIdx] = { ...next[itemIdx], quote: e.target.value };
                                    updateContent(idx, { items: next });
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => updateContent(idx, { items: [...asArray(content.items), { author: '', country: '', trip: '', rating: 5, quote: '' }] })}
                        >
                          + Add Quote
                        </button>
                      </div>
                    )}

                    {/* LEGAL CLAUSES */}
                    {sec.blockType === 'legal_clauses' && (
                      <div>
                        <div className="form-field">
                          <label>Effective / Updated Year or Date</label>
                          <input
                            value={asString(content.effectiveDate)}
                            placeholder="e.g. January 2026"
                            onChange={(e) => updateContent(idx, { effectiveDate: e.target.value })}
                          />
                        </div>
                        <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 8 }}>Policy Clauses ({asArray(content.clauses).length})</label>
                        {asArray(content.clauses).map((c, itemIdx) => (
                          <div key={itemIdx} className="nht-repeat-item">
                            <div className="nht-repeat-item-head">
                              <span>{asString(c.title) || `Clause #${itemIdx + 1}`}</span>
                              <button
                                type="button"
                                className="nht-icon-btn"
                                onClick={() => updateContent(idx, { clauses: asArray(content.clauses).filter((_, i) => i !== itemIdx) })}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="cms-form-grid">
                              <div className="form-field">
                                <label>Clause Heading</label>
                                <input
                                  value={asString(c.title)}
                                  onChange={(e) => {
                                    const next = [...asArray(content.clauses)];
                                    next[itemIdx] = { ...next[itemIdx], title: e.target.value };
                                    updateContent(idx, { clauses: next });
                                  }}
                                />
                              </div>
                              <div className="form-field">
                                <label>Anchor ID (Optional, e.g. cancellation)</label>
                                <input
                                  value={asString(c.id)}
                                  placeholder="cancellation"
                                  onChange={(e) => {
                                    const next = [...asArray(content.clauses)];
                                    next[itemIdx] = { ...next[itemIdx], id: e.target.value };
                                    updateContent(idx, { clauses: next });
                                  }}
                                />
                              </div>
                            </div>
                            <div className="form-field" style={{ marginBottom: 0 }}>
                              <label>Details</label>
                              <RichTextarea
                                rows={3}
                                value={asString(c.body)}
                                onChange={(e) => {
                                  const next = [...asArray(content.clauses)];
                                  next[itemIdx] = { ...next[itemIdx], body: e.target.value };
                                  updateContent(idx, { clauses: next });
                                }}
                              />
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => updateContent(idx, { clauses: [...asArray(content.clauses), { id: '', title: '', body: '' }] })}
                        >
                          + Add Policy Clause
                        </button>
                      </div>
                    )}
                      </>
                    )}

                    {isSuperAdmin && (
                      <details style={{ marginTop: 14 }}>
                        <summary style={{ cursor: 'pointer', fontSize: '0.78rem', color: 'var(--nht-muted)' }}>
                          Advanced: Section key & raw JSON (Super Admin)
                        </summary>
                        <div className="form-field" style={{ marginTop: 8 }}>
                          <label>Section Anchor Key</label>
                          <input
                            value={sec.sectionKey}
                            onChange={(e) =>
                              updateSection(idx, {
                                sectionKey: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '_'),
                              })
                            }
                          />
                        </div>
                        <textarea
                          rows={6}
                          style={{ width: '100%', fontFamily: 'monospace', fontSize: '0.78rem', padding: 8, borderRadius: 6, border: '1px solid var(--nht-border)' }}
                          defaultValue={JSON.stringify(content, null, 2)}
                          onBlur={(e) => {
                            try {
                              const parsed = JSON.parse(e.target.value);
                              if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                                updateSection(idx, { contentJson: parsed });
                              }
                            } catch {
                              // Ignore invalid intermediate edits
                            }
                          }}
                        />
                      </details>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {pickerTarget && (
        <MediaPickerModal
          title="Choose Photo"
          onSelect={handleMediaPick}
          onClose={() => setPickerTarget(null)}
        />
      )}
    </div>
  );
}
