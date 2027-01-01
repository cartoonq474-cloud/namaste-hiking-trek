import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Code2,
  ExternalLink,
  EyeOff,
  FileText,
  Globe,
  ImagePlus,
  Layers,
  Save,
  Settings2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { slugifyText } from '../lib/errorFormat';
import {
  CONTACT_SECTION_LABELS,
  resolveContactSectionKind,
} from '../lib/contactPresets';
import {
  NEPAL_TOUR_PACKAGES_SECTION_LABELS,
  resolveNepalTourPackagesSectionKind,
} from '../lib/nepalTourPackagesPresets';
import {
  ABOUT_US_SECTION_LABELS,
  resolveAboutUsSectionKind,
} from '../lib/aboutUsPresets';
import {
  BLOGS_PAGE_SECTION_LABELS,
  resolveBlogsPageSectionKind,
} from '../lib/blogsPagePresets';
import {
  FIXED_DEPARTURES_SECTION_LABELS,
  resolveFixedDeparturesSectionKind,
} from '../lib/fixedDeparturesPresets';
import {
  NEWS_PAGE_SECTION_LABELS,
  resolveNewsPageSectionKind,
} from '../lib/newsPagePresets';
import {
  CAREERS_SECTION_LABELS,
  resolveCareersSectionKind,
} from '../lib/careersPresets';
import {
  CUSTOM_PLAN_SECTION_LABELS,
  resolveCustomPlanSectionKind,
} from '../lib/customPlanPresets';
import {
  CSR_SECTION_LABELS,
  resolveCsrSectionKind,
} from '../lib/csrPresets';
import {
  EQUIPMENT_CHECKLIST_SECTION_LABELS,
  resolveEquipmentChecklistSectionKind,
} from '../lib/equipmentChecklistPresets';
import {
  LEGAL_DOCUMENTS_SECTION_LABELS,
  resolveLegalDocumentsSectionKind,
} from '../lib/legalDocumentsPresets';
import {
  TREKKING_REGIONS_SECTION_LABELS,
  resolveTrekkingRegionsSectionKind,
} from '../lib/trekkingRegionsPresets';
import {
  WHY_US_SECTION_LABELS,
  resolveWhyUsSectionKind,
} from '../lib/whyUsPresets';
import {
  TRAVEL_GUIDE_SECTION_LABELS,
  resolveTravelGuideSectionKind,
} from '../lib/travelGuidePresets';
import {
  PRIVACY_POLICY_SECTION_LABELS,
  resolvePrivacyPolicySectionKind,
} from '../lib/privacyPolicyPresets';
import {
  TERMS_CONDITIONS_SECTION_LABELS,
  resolveTermsConditionsSectionKind,
} from '../lib/termsConditionsPresets';
import {
  TREKS_HUB_SECTION_LABELS,
  resolveTreksHubSectionKind,
} from '../lib/treksHubPresets';
import {
  PEAK_CLIMBING_SECTION_LABELS,
  resolvePeakClimbingSectionKind,
} from '../lib/peakClimbingPresets';
import {
  NEPAL_VISA_SECTION_LABELS,
  resolveNepalVisaSectionKind,
} from '../lib/nepalVisaPresets';
import {
  MEDICAL_KIT_SECTION_LABELS,
  resolveMedicalKitSectionKind,
} from '../lib/medicalKitPresets';
import {
  TRAVEL_INSURANCE_SECTION_LABELS,
  resolveTravelInsuranceSectionKind,
} from '../lib/travelInsurancePresets';
import {
  TEAM_SECTION_LABELS,
  resolveTeamSectionKind,
} from '../lib/teamPresets';
import {
  GUIDE_PROFILE_SECTION_LABELS,
  resolveGuideProfileSectionKind,
} from '../lib/guideProfilePresets';
import {
  RESTRICTED_AREA_SECTION_LABELS,
  resolveRestrictedAreaSectionKind,
} from '../lib/restrictedAreaPresets';
import {
  REVIEWS_PAGE_SECTION_LABELS,
  resolveReviewsPageSectionKind,
} from '../lib/reviewsPagePresets';
import {
  buildStarterSectionsForTemplate,
  getCleanPagePath,
  getLivePageUrl,
  getTemplateMeta,
  PAGE_TEMPLATE_OPTIONS,
} from '../lib/pagePresets';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { getBlockLabel, PageSectionBuilder, PageSectionItem } from './ui/PageSectionBuilder';

export interface PageSeoData {
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  robotsDirective?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImageId?: string | null;
  ogImage?: { id: string; secureUrl: string; title?: string | null; altText?: string | null } | null;
  ogType?: string | null;
  includeInSitemap?: boolean;
  sitemapPriority?: number | string | null;
}

export interface PageStudioDetail {
  id: string;
  title: string;
  slug: string;
  templateKey: string;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
  publishedAt?: string | null;
  updatedAt?: string | null;
  staticFilePath?: string;
  hasStaticFile?: boolean;
  sections?: PageSectionItem[];
  seo?: PageSeoData | null;
}

type StudioTab = 'sections' | 'settings' | 'seo';

interface WebsitePageStudioProps {
  page: PageStudioDetail;
  saving: boolean;
  isSuperAdmin: boolean;
  canPublish: boolean;
  onCancel: () => void;
  onSave: (payload: {
    meta: {
      title: string;
      slug: string;
      templateKey: string;
      status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
      seo: {
        metaTitle: string | null;
        metaDescription: string | null;
        canonicalUrl: string | null;
        robotsDirective: string;
        ogTitle: string | null;
        ogDescription: string | null;
        ogImageId: string | null;
        includeInSitemap: boolean;
        sitemapPriority: number;
      };
    };
    sections: PageSectionItem[];
  }) => Promise<void>;
  onRenderHtml?: () => void;
  onDelete?: () => void;
  backLabel?: string;
}

export function WebsitePageStudio({
  page,
  saving,
  isSuperAdmin,
  canPublish,
  onCancel,
  onSave,
  onRenderHtml,
  onDelete,
  backLabel = 'Back to Pages',
}: WebsitePageStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('sections');
  const [activeSectionIndex, setActiveSectionIndex] = useState<number | null>(
    (page.sections?.length ?? 0) > 0 ? 0 : null
  );
  const [showOgPicker, setShowOgPicker] = useState(false);

  // Page metadata
  const [title, setTitle] = useState(page.title);
  const [slug, setSlug] = useState(page.slug);
  const [showSlugEdit, setShowSlugEdit] = useState(false);
  const [templateKey, setTemplateKey] = useState(page.templateKey || 'standard');
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED' | 'ARCHIVED'>(
    page.status === 'SCHEDULED' ? 'PUBLISHED' : page.status
  );

  // Structured sections
  const [sections, setSections] = useState<PageSectionItem[]>(() =>
    (page.sections || []).map((s, idx) => ({
      sectionKey: s.sectionKey,
      blockType: s.blockType,
      heading: s.heading || '',
      subheading: s.subheading || '',
      contentJson: s.contentJson || {},
      sortOrder: s.sortOrder ?? idx,
      isVisible: s.isVisible ?? true,
    }))
  );

  // SEO metadata
  const [metaTitle, setMetaTitle] = useState(page.seo?.metaTitle || '');
  const [metaDescription, setMetaDescription] = useState(page.seo?.metaDescription || '');
  const [canonicalUrl, setCanonicalUrl] = useState(page.seo?.canonicalUrl || getLivePageUrl(page.slug));
  const [robotsDirective, setRobotsDirective] = useState(page.seo?.robotsDirective || 'index,follow');
  const [ogTitle, setOgTitle] = useState(page.seo?.ogTitle || '');
  const [ogDescription, setOgDescription] = useState(page.seo?.ogDescription || '');
  const [ogImageId, setOgImageId] = useState<string | null>(page.seo?.ogImageId ?? null);
  const [ogImageUrl, setOgImageUrl] = useState(page.seo?.ogImage?.secureUrl || '');
  const [includeInSitemap, setIncludeInSitemap] = useState(page.seo?.includeInSitemap ?? true);
  const [sitemapPriority, setSitemapPriority] = useState(String(page.seo?.sitemapPriority ?? 0.8));

  const templateMeta = getTemplateMeta(templateKey);
  const cleanPath = getCleanPagePath(slug);
  const liveUrl = getLivePageUrl(slug);
  const visibleCount = sections.filter((s) => s.isVisible !== false).length;
  const seoComplete = Boolean(metaTitle.trim() && metaDescription.trim());

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsedPriority = Number(sitemapPriority);
    await onSave({
      meta: {
        title: title.trim(),
        slug: slug.trim(),
        templateKey: templateKey.trim() || 'standard',
        ...(canPublish ? { status } : {}),
        seo: {
          metaTitle: metaTitle.trim() || null,
          metaDescription: metaDescription.trim() || null,
          canonicalUrl: canonicalUrl.trim() || null,
          robotsDirective: robotsDirective.trim() || 'index,follow',
          ogTitle: ogTitle.trim() || null,
          ogDescription: ogDescription.trim() || null,
          ogImageId: ogImageId || null,
          includeInSitemap,
          sitemapPriority: Number.isFinite(parsedPriority)
            ? Math.min(1, Math.max(0.1, parsedPriority))
            : 0.7,
        },
      },
      sections: sections.map((s, idx) => ({
        sectionKey: s.sectionKey,
        blockType: s.blockType,
        heading: s.heading?.trim() || null,
        subheading: s.subheading?.trim() || null,
        contentJson: s.contentJson || {},
        sortOrder: idx,
        isVisible: s.isVisible,
      })),
    });
  }

  function handleApplyStarterLayout() {
    const starter = buildStarterSectionsForTemplate(templateKey, title, slug);
    setSections(starter);
    setActiveSectionIndex(0);
    setActiveTab('sections');
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Sticky Studio Top Bar */}
      <div className="trek-studio-topbar">
        <div className="trek-studio-topbar-meta">
          <div className="trek-studio-topbar-title-row">
            <span className="trek-studio-topbar-title">{title || page.title}</span>
            <span className="trek-studio-topbar-badge">{templateMeta.label}</span>
            <span
              className="trek-studio-topbar-badge"
              style={{
                color: status === 'PUBLISHED' ? '#6ee7b7' : '#fcd34d',
                borderColor: status === 'PUBLISHED' ? 'rgba(110, 231, 183, 0.3)' : 'rgba(252, 211, 77, 0.35)',
                background: status === 'PUBLISHED' ? 'rgba(16, 185, 129, 0.16)' : 'rgba(245, 158, 11, 0.16)',
              }}
            >
              {status}
            </span>
          </div>
          <div className="trek-studio-topbar-sub">
            <code>{cleanPath}</code> • {visibleCount} visible of {sections.length} {sections.length === 1 ? 'section' : 'sections'}
            {page.hasStaticFile && page.staticFilePath ? (
              <>
                {' '}• Handcrafted static file <code>{page.staticFilePath}</code> detected (preserved on auto-sync)
              </>
            ) : null}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {sections.length === 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleApplyStarterLayout}
              title="Populate starter sections for this page template"
            >
              <Sparkles size={14} /> Load Starter Layout
            </button>
          )}
          {onRenderHtml && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onRenderHtml}
              title="Preview, download, or write static HTML"
            >
              <Code2 size={14} /> Render HTML
            </button>
          )}
          <a
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
          >
            <ExternalLink size={14} /> Live Page
          </a>
          {onDelete && (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={onDelete}
              disabled={saving}
              title="Archive this website page"
            >
              <Trash2 size={14} /> Delete
            </button>
          )}
          <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
            <ArrowLeft size={14} /> {backLabel}
          </button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            <Save size={14} /> {saving ? 'Saving…' : 'Save Page'}
          </button>
        </div>
      </div>

      <div className="trek-studio-layout">
        {/* Left Studio Navigator & Section Outline */}
        <nav className="trek-studio-nav" aria-label="Website page studio">
          <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--nht-muted)', padding: '2px 8px 6px' }}>
            Workspace
          </div>

          <button
            type="button"
            className={`trek-studio-nav-btn${activeTab === 'sections' ? ' active' : ''}`}
            onClick={() => setActiveTab('sections')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Layers size={15} />
              <span>Page Sections</span>
            </span>
            <span className="cms-role-pill">{sections.length}</span>
          </button>

          <button
            type="button"
            className={`trek-studio-nav-btn${activeTab === 'settings' ? ' active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Settings2 size={15} />
              <span>Page Settings</span>
            </span>
          </button>

          <button
            type="button"
            className={`trek-studio-nav-btn${activeTab === 'seo' ? ' active' : ''}`}
            onClick={() => setActiveTab('seo')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Globe size={15} />
              <span>Search &amp; SEO</span>
            </span>
            {seoComplete ? (
              <CheckCircle2 size={14} style={{ color: '#059669' }} />
            ) : (
              <span className="cms-role-pill">Setup</span>
            )}
          </button>

          {sections.length > 0 && (
            <>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--nht-muted)', padding: '14px 8px 6px' }}>
                Section Outline ({sections.length})
              </div>
              <div className="page-studio-outline">
                {sections.map((sec, idx) => {
                  const isCurrent = activeTab === 'sections' && activeSectionIndex === idx;
                  const tourPackagesKind = resolveNepalTourPackagesSectionKind(sec, slug);
                  const contactKind = !tourPackagesKind ? resolveContactSectionKind(sec, slug) : null;
                  const aboutKind = !contactKind ? resolveAboutUsSectionKind(sec, slug) : null;
                  const blogsKind = resolveBlogsPageSectionKind(sec, slug);
                  const fixedDeparturesKind = !blogsKind
                    ? resolveFixedDeparturesSectionKind(sec, slug)
                    : null;
                  const newsPageKind =
                    !blogsKind && !fixedDeparturesKind
                      ? resolveNewsPageSectionKind(sec, slug)
                      : null;
                  const careersKind = resolveCareersSectionKind(sec, slug);
                  const customPlanKind =
                    !aboutKind && !blogsKind && !careersKind
                      ? resolveCustomPlanSectionKind(sec, slug)
                      : null;
                  const csrKind =
                    !aboutKind && !blogsKind && !careersKind && !customPlanKind
                      ? resolveCsrSectionKind(sec, slug)
                      : null;
                  const equipmentKind =
                    !aboutKind && !blogsKind && !careersKind && !customPlanKind && !csrKind
                      ? resolveEquipmentChecklistSectionKind(sec, slug)
                      : null;
                  const legalDocsKind =
                    !aboutKind &&
                    !blogsKind &&
                    !careersKind &&
                    !customPlanKind &&
                    !csrKind &&
                    !equipmentKind
                      ? resolveLegalDocumentsSectionKind(sec, slug)
                      : null;
                  const whyUsKind =
                    !contactKind &&
                    !aboutKind &&
                    !blogsKind &&
                    !careersKind &&
                    !customPlanKind &&
                    !csrKind &&
                    !equipmentKind &&
                    !legalDocsKind
                      ? resolveWhyUsSectionKind(sec, slug)
                      : null;
                  const travelGuideKind =
                    !contactKind &&
                    !aboutKind &&
                    !blogsKind &&
                    !careersKind &&
                    !customPlanKind &&
                    !csrKind &&
                    !equipmentKind &&
                    !legalDocsKind
                      ? resolveTravelGuideSectionKind(sec, slug)
                      : null;
                  const treksHubKind =
                    !contactKind &&
                    !aboutKind &&
                    !blogsKind &&
                    !careersKind &&
                    !customPlanKind &&
                    !csrKind &&
                    !equipmentKind &&
                    !legalDocsKind &&
                    !travelGuideKind
                      ? resolveTreksHubSectionKind(sec, slug)
                      : null;
                  const privacyPolicyKind =
                    !contactKind &&
                    !aboutKind &&
                    !blogsKind &&
                    !careersKind &&
                    !customPlanKind &&
                    !csrKind &&
                    !equipmentKind &&
                    !legalDocsKind &&
                    !travelGuideKind &&
                    !treksHubKind
                      ? resolvePrivacyPolicySectionKind(sec, slug)
                      : null;
                  const termsConditionsKind =
                    !contactKind &&
                    !aboutKind &&
                    !blogsKind &&
                    !careersKind &&
                    !customPlanKind &&
                    !csrKind &&
                    !equipmentKind &&
                    !legalDocsKind &&
                    !travelGuideKind &&
                    !treksHubKind &&
                    !privacyPolicyKind
                      ? resolveTermsConditionsSectionKind(sec, slug)
                      : null;
                  const nepalVisaKind =
                    !contactKind &&
                    !aboutKind &&
                    !blogsKind &&
                    !careersKind &&
                    !customPlanKind &&
                    !csrKind &&
                    !equipmentKind &&
                    !legalDocsKind &&
                    !travelGuideKind &&
                    !treksHubKind &&
                    !privacyPolicyKind
                      ? resolveNepalVisaSectionKind(sec, slug)
                      : null;
                  const peakClimbingKind =
                    !contactKind &&
                    !aboutKind &&
                    !blogsKind &&
                    !careersKind &&
                    !customPlanKind &&
                    !csrKind &&
                    !equipmentKind &&
                    !legalDocsKind &&
                    !travelGuideKind &&
                    !treksHubKind &&
                    !privacyPolicyKind &&
                    !nepalVisaKind
                      ? resolvePeakClimbingSectionKind(sec, slug)
                      : null;
                  const guideProfileKind = resolveGuideProfileSectionKind(sec, slug);
                  const teamKind =
                    !guideProfileKind &&
                    !contactKind &&
                    !aboutKind &&
                    !blogsKind &&
                    !careersKind &&
                    !customPlanKind &&
                    !csrKind &&
                    !equipmentKind &&
                    !legalDocsKind &&
                    !travelGuideKind &&
                    !treksHubKind &&
                    !privacyPolicyKind &&
                    !nepalVisaKind &&
                    !peakClimbingKind
                      ? resolveTeamSectionKind(sec, slug)
                      : null;
                  const medicalKitKind =
                    !tourPackagesKind &&
                    !contactKind &&
                    !aboutKind &&
                    !blogsKind &&
                    !careersKind &&
                    !customPlanKind &&
                    !csrKind &&
                    !equipmentKind &&
                    !legalDocsKind &&
                    !travelGuideKind &&
                    !treksHubKind &&
                    !privacyPolicyKind &&
                    !nepalVisaKind &&
                    !peakClimbingKind &&
                    !teamKind
                      ? resolveMedicalKitSectionKind(sec, slug)
                      : null;
                  const travelInsuranceKind = resolveTravelInsuranceSectionKind(sec, slug);
                  const reviewsPageKind =
                    !tourPackagesKind &&
                    !contactKind &&
                    !aboutKind &&
                    !blogsKind &&
                    !careersKind &&
                    !customPlanKind &&
                    !csrKind &&
                    !equipmentKind &&
                    !legalDocsKind &&
                    !travelGuideKind &&
                    !treksHubKind &&
                    !privacyPolicyKind &&
                    !nepalVisaKind &&
                    !peakClimbingKind &&
                    !teamKind &&
                    !medicalKitKind
                      ? resolveReviewsPageSectionKind(sec, slug)
                      : null;
                  const restrictedAreaKind =
                    !tourPackagesKind &&
                    !contactKind &&
                    !aboutKind &&
                    !blogsKind &&
                    !careersKind &&
                    !customPlanKind &&
                    !csrKind &&
                    !equipmentKind &&
                    !legalDocsKind &&
                    !travelGuideKind &&
                    !treksHubKind &&
                    !privacyPolicyKind &&
                    !nepalVisaKind &&
                    !peakClimbingKind &&
                    !teamKind &&
                    !medicalKitKind &&
                    !reviewsPageKind
                      ? resolveRestrictedAreaSectionKind(sec, slug)
                      : null;
                  const trekkingRegionsKind =
                    !tourPackagesKind &&
                    !contactKind &&
                    !aboutKind &&
                    !blogsKind &&
                    !careersKind &&
                    !customPlanKind &&
                    !csrKind &&
                    !equipmentKind &&
                    !legalDocsKind &&
                    !whyUsKind &&
                    !travelGuideKind &&
                    !treksHubKind &&
                    !privacyPolicyKind &&
                    !termsConditionsKind &&
                    !nepalVisaKind &&
                    !peakClimbingKind &&
                    !teamKind &&
                    !medicalKitKind &&
                    !travelInsuranceKind &&
                    !reviewsPageKind &&
                    !restrictedAreaKind
                      ? resolveTrekkingRegionsSectionKind(sec, slug)
                      : null;
                  return (
                    <button
                      key={`${sec.sectionKey}-${idx}`}
                      type="button"
                      className={`page-studio-outline-btn${isCurrent ? ' active' : ''}${!sec.isVisible ? ' is-hidden' : ''}`}
                      onClick={() => {
                        setActiveTab('sections');
                        setActiveSectionIndex(idx);
                      }}
                    >
                      <span className="page-studio-outline-num">{idx + 1}</span>
                      <span className="page-studio-outline-copy">
                        <span className="page-studio-outline-title">
                          {sec.heading?.trim() || sec.sectionKey.replace(/_/g, ' ')}
                        </span>
                        <span className="page-studio-outline-type">
                          {guideProfileKind
                            ? GUIDE_PROFILE_SECTION_LABELS[guideProfileKind]
                            : tourPackagesKind
                            ? NEPAL_TOUR_PACKAGES_SECTION_LABELS[tourPackagesKind]
                            : contactKind
                            ? CONTACT_SECTION_LABELS[contactKind]
                            : aboutKind
                            ? ABOUT_US_SECTION_LABELS[aboutKind]
                            : blogsKind
                              ? BLOGS_PAGE_SECTION_LABELS[blogsKind]
                              : fixedDeparturesKind
                                ? FIXED_DEPARTURES_SECTION_LABELS[fixedDeparturesKind]
                                : newsPageKind
                                  ? NEWS_PAGE_SECTION_LABELS[newsPageKind]
                                  : careersKind
                                ? CAREERS_SECTION_LABELS[careersKind]
                                : customPlanKind
                                  ? CUSTOM_PLAN_SECTION_LABELS[customPlanKind]
                                  : csrKind
                                    ? CSR_SECTION_LABELS[csrKind]
                                    : equipmentKind
                                      ? EQUIPMENT_CHECKLIST_SECTION_LABELS[equipmentKind]
                                      : legalDocsKind
                                        ? LEGAL_DOCUMENTS_SECTION_LABELS[legalDocsKind]
                                        : whyUsKind
                                          ? WHY_US_SECTION_LABELS[whyUsKind]
                                        : travelGuideKind
                                          ? TRAVEL_GUIDE_SECTION_LABELS[travelGuideKind]
                                          : treksHubKind
                                            ? TREKS_HUB_SECTION_LABELS[treksHubKind]
                                            : privacyPolicyKind
                                              ? PRIVACY_POLICY_SECTION_LABELS[privacyPolicyKind]
                                              : termsConditionsKind
                                                ? TERMS_CONDITIONS_SECTION_LABELS[termsConditionsKind]
                                              : nepalVisaKind
                                                ? NEPAL_VISA_SECTION_LABELS[nepalVisaKind]
                                                : peakClimbingKind
                                                  ? PEAK_CLIMBING_SECTION_LABELS[peakClimbingKind]
                                                  : teamKind
                                                    ? TEAM_SECTION_LABELS[teamKind]
                                                    : medicalKitKind
                                                      ? MEDICAL_KIT_SECTION_LABELS[medicalKitKind]
                                                      : travelInsuranceKind
                                                        ? TRAVEL_INSURANCE_SECTION_LABELS[travelInsuranceKind]
                                                      : reviewsPageKind
                                                        ? REVIEWS_PAGE_SECTION_LABELS[reviewsPageKind]
                                                        : restrictedAreaKind
                                                          ? RESTRICTED_AREA_SECTION_LABELS[restrictedAreaKind]
                                                          : trekkingRegionsKind
                                                            ? TREKKING_REGIONS_SECTION_LABELS[trekkingRegionsKind]
                                                          : sec.blockType === 'hero_banner' &&
                          (sec.contentJson?.heroStyle === 'home_showcase' ||
                            ((slug === 'home' || slug === 'index') &&
                              sec.contentJson?.heroStyle !== 'standard'))
                            ? 'Home Hero Showcase'
                            : sec.blockType === 'feature_grid' &&
                                (sec.contentJson?.layoutStyle === 'home_popular_treks_showcase' ||
                                  ((slug === 'home' || slug === 'index') &&
                                    (sec.sectionKey === 'popular-treks' ||
                                      sec.sectionKey === 'popular_treks' ||
                                      /popular treks|trekking regions & routes/i.test(
                                        sec.heading || ''
                                      )) &&
                                    sec.contentJson?.layoutStyle !== 'standard' &&
                                    sec.contentJson?.layoutStyle !== 'home_regions_showcase' &&
                                    sec.contentJson?.layoutStyle !== 'home_activity_packages' &&
                                    sec.contentJson?.layoutStyle !== 'home_tour_packages_showcase' &&
                                    sec.contentJson?.layoutStyle !== 'home_trusted_partner'))
                              ? 'Popular Treks Showcase'
                              : sec.blockType === 'feature_grid' &&
                                  (sec.contentJson?.layoutStyle === 'home_regions_showcase' ||
                                    ((slug === 'home' || slug === 'index') &&
                                      (sec.sectionKey === 'regions' ||
                                        /trekking region/i.test(sec.heading || '')) &&
                                      sec.contentJson?.layoutStyle !== 'standard' &&
                                      sec.contentJson?.layoutStyle !== 'home_activity_packages' &&
                                      sec.contentJson?.layoutStyle !== 'home_tour_packages_showcase' &&
                                      sec.contentJson?.layoutStyle !== 'home_trusted_partner'))
                                ? 'Regions Showcase'
                              : sec.blockType === 'feature_grid' &&
                                  (sec.contentJson?.layoutStyle === 'home_activity_packages' ||
                                    ((slug === 'home' || slug === 'index') &&
                                      (sec.sectionKey === 'activity-packages' ||
                                        sec.sectionKey === 'activity_packages') &&
                                      sec.contentJson?.layoutStyle !== 'standard' &&
                                      sec.contentJson?.layoutStyle !== 'home_tour_packages_showcase'))
                                ? 'Activity Packages'
                                : sec.blockType === 'feature_grid' &&
                                    (sec.contentJson?.layoutStyle === 'home_tour_packages_showcase' ||
                                      ((slug === 'home' || slug === 'index') &&
                                        (sec.sectionKey === 'tour-packages' ||
                                          sec.sectionKey === 'tour_packages' ||
                                          /tour package/i.test(sec.heading || '')) &&
                                        sec.contentJson?.layoutStyle !== 'standard' &&
                                        sec.contentJson?.layoutStyle !== 'home_trust_safety'))
                                  ? 'Tour Packages Carousel'
                                  : sec.blockType === 'feature_grid' &&
                                      (sec.contentJson?.layoutStyle === 'home_trust_safety' ||
                                        ((slug === 'home' || slug === 'index') &&
                                          (sec.sectionKey === 'trust-safety' ||
                                            sec.sectionKey === 'trust_safety' ||
                                            /why choose namaste/i.test(sec.heading || '')) &&
                                          sec.contentJson?.layoutStyle !== 'standard'))
                                    ? 'Trust & Safety'
                                    : sec.blockType === 'timeline_steps' &&
                                      (sec.contentJson?.layoutStyle === 'home_how_it_works' ||
                                        ((slug === 'home' || slug === 'index') &&
                                          (sec.sectionKey === 'how-it-works' ||
                                            sec.sectionKey === 'how_it_works' ||
                                            /how\s+(?:does|it|we)\b/i.test(sec.heading || '')) &&
                                          sec.contentJson?.layoutStyle !== 'standard'))
                                    ? 'How It Works'
                                    : sec.blockType === 'feature_grid' &&
                                        (sec.contentJson?.layoutStyle === 'home_trusted_partner' ||
                                          ((slug === 'home' || slug === 'index') &&
                                            (sec.sectionKey === 'trusted-partner' ||
                                              sec.sectionKey === 'trusted_partner' ||
                                              /trusted partner/i.test(sec.heading || '')) &&
                                            sec.contentJson?.layoutStyle !== 'standard'))
                                      ? 'Trusted Partner'
                                      : sec.blockType === 'document_gallery' &&
                                          (sec.contentJson?.layoutStyle === 'home_social_responsibility' ||
                                            ((slug === 'home' || slug === 'index') &&
                                              (sec.sectionKey === 'social-responsibility' ||
                                                sec.sectionKey === 'social_responsibility' ||
                                                /social responsibility/i.test(sec.heading || '')) &&
                                              sec.contentJson?.layoutStyle !== 'standard'))
                                        ? 'Social Responsibility'
                                        : sec.blockType === 'feature_grid' &&
                                            (sec.contentJson?.layoutStyle === 'home_peak_climbing_showcase' ||
                                              ((slug === 'home' || slug === 'index') &&
                                                (sec.sectionKey === 'peak_climbing' ||
                                                  sec.sectionKey === 'peak-climbing' ||
                                                  /peak climbing/i.test(sec.heading || '')) &&
                                                sec.contentJson?.layoutStyle !== 'standard'))
                                          ? 'Peak Climbing Showcase'
                                          : (sec.blockType === 'feature_grid' ||
                                                sec.blockType === 'testimonial_showcase') &&
                                              (sec.contentJson?.layoutStyle ===
                                                'home_reviews_showcase' ||
                                                ((slug === 'home' || slug === 'index') &&
                                                  (sec.sectionKey === 'reviews-section' ||
                                                    sec.sectionKey === 'reviews_section' ||
                                                    sec.sectionKey === 'reviews' ||
                                                    /trekking reviews|traveler stories/i.test(
                                                      sec.heading || ''
                                                    )) &&
                                                  sec.contentJson?.layoutStyle !== 'standard'))
                                            ? 'Reviews Showcase'
                                            : sec.blockType === 'feature_grid' &&
                                                (sec.contentJson?.layoutStyle ===
                                                  'home_resources_showcase' ||
                                                  ((slug === 'home' || slug === 'index') &&
                                                    (sec.sectionKey === 'resources-section' ||
                                                      sec.sectionKey === 'resources_section' ||
                                                      sec.sectionKey === 'resources' ||
                                                      /travel resources|trekking guides & travel resources/i.test(
                                                        sec.heading || ''
                                                      )) &&
                                                    sec.contentJson?.layoutStyle !== 'standard'))
                                              ? 'Travel Resources'
                                              : sec.blockType === 'text_block' &&
                                                  (sec.contentJson?.layoutStyle ===
                                                    'home_founder_message' ||
                                                    ((slug === 'home' || slug === 'index') &&
                                                      (sec.sectionKey === 'founder-message' ||
                                                        sec.sectionKey === 'founder_message' ||
                                                        /message from our founder|founder'?s?\s*(?:message|note)/i.test(
                                                          sec.heading || ''
                                                        )) &&
                                                      sec.contentJson?.layoutStyle !== 'standard'))
                                                ? "Founder's Message"
                                                : sec.blockType === 'cta_banner' &&
                                                    (sec.contentJson?.layoutStyle ===
                                                      'home_newsletter_cta' ||
                                                      ((slug === 'home' || slug === 'index') &&
                                                        (sec.sectionKey === 'newsletter-cta' ||
                                                          sec.sectionKey === 'newsletter_cta' ||
                                                          /newsletter/i.test(sec.heading || '')) &&
                                                        sec.contentJson?.layoutStyle !== 'standard'))
                                                  ? 'Newsletter CTA Banner'
                                                  : sec.blockType === 'faq_list' &&
                                                      (sec.contentJson?.layoutStyle ===
                                                        'home_faq_showcase' ||
                                                        ((slug === 'home' || slug === 'index') &&
                                                          sec.contentJson?.layoutStyle !==
                                                            'standard'))
                                                    ? 'Home FAQ Showcase'
                                                    : (sec.blockType === 'feature_grid' ||
                                                          sec.blockType === 'team_list') &&
                                                        (sec.contentJson?.layoutStyle ===
                                                          'home_team_specialists' ||
                                                          ((slug === 'home' || slug === 'index') &&
                                                            (sec.sectionKey ===
                                                              'team-specialists' ||
                                                              sec.sectionKey ===
                                                                'team_specialists' ||
                                                              /trekking specialists|team specialists/i.test(
                                                                sec.heading || ''
                                                              )) &&
                                                            sec.contentJson?.layoutStyle !==
                                                              'standard'))
                                                      ? 'Team Specialists'
                                                      : sec.blockType === 'cta_banner' &&
                                                          (sec.contentJson?.layoutStyle ===
                                                            'home_adventure_cta' ||
                                                            ((slug === 'home' || slug === 'index') &&
                                                              (sec.sectionKey ===
                                                                'are_you_ready_to_start_your_adventure' ||
                                                                sec.sectionKey === 'adventure-cta' ||
                                                                sec.sectionKey === 'adventure_cta' ||
                                                                sec.sectionKey === 'cta' ||
                                                                /ready to start|start your adventure/i.test(
                                                                  sec.heading || ''
                                                                )) &&
                                                              !/newsletter/i.test(
                                                                `${sec.sectionKey} ${sec.heading || ''}`
                                                              ) &&
                                                              sec.contentJson?.layoutStyle !==
                                                                'standard' &&
                                                              sec.contentJson?.layoutStyle !==
                                                                'home_newsletter_cta'))
                                                        ? 'Adventure CTA Banner'
                                                        : getBlockLabel(sec.blockType)}
                        </span>
                      </span>
                      {!sec.isVisible && <EyeOff size={12} style={{ color: 'var(--nht-muted)', flexShrink: 0 }} />}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </nav>

        {/* Main Studio Workspace */}
        <div className="trek-studio-main">
          {activeTab === 'sections' && (
            <div className="cms-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
                <div>
                  <h2 style={{ margin: '0 0 4px', fontSize: '1.1rem' }}>Page Sections</h2>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--nht-muted)' }}>
                    Reorder, duplicate, hide, or edit any section. Supports all 15 Namaste Hiking Trek frontend block types.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setActiveSectionIndex(null)}
                  >
                    Collapse All
                  </button>
                </div>
              </div>

              <PageSectionBuilder
                sections={sections}
                onChange={setSections}
                isSuperAdmin={isSuperAdmin}
                activeSectionIndex={activeSectionIndex}
                onActiveSectionChange={setActiveSectionIndex}
                pageSlug={slug}
                templateKey={templateKey}
              />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="cms-card">
              <h2 style={{ margin: '0 0 4px', fontSize: '1.1rem' }}>Page Settings &amp; Blueprint</h2>
              <p style={{ margin: '0 0 18px', fontSize: '0.84rem', color: 'var(--nht-muted)' }}>
                Configure page title, clean URL path, layout blueprint, and publication status.
              </p>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label htmlFor="ps-title">Page Title *</label>
                  <input
                    id="ps-title"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. About Namaste Hiking Trek"
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="ps-template">Page Category / Blueprint</label>
                  <select
                    id="ps-template"
                    value={templateKey}
                    onChange={(e) => setTemplateKey(e.target.value)}
                  >
                    {PAGE_TEMPLATE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label} — {opt.description}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label>Clean Live URL</label>
                  <div style={{ padding: '9px 12px', borderRadius: 8, background: '#f8fafc', border: '1px solid var(--nht-border)', fontSize: '0.86rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <code>{liveUrl}</code>
                    <button
                      type="button"
                      style={{ background: 'none', border: 'none', color: '#059669', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' }}
                      onClick={() => setShowSlugEdit((v) => !v)}
                    >
                      {showSlugEdit ? 'Lock slug' : 'Edit slug'}
                    </button>
                  </div>
                </div>

                {canPublish && (
                  <div className="form-field">
                    <label htmlFor="ps-status">Publication Status</label>
                    <select
                      id="ps-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as 'DRAFT' | 'PUBLISHED' | 'ARCHIVED')}
                    >
                      <option value="DRAFT">Draft (Hidden from live site)</option>
                      <option value="PUBLISHED">Published (Live on website)</option>
                      <option value="ARCHIVED">Archived</option>
                    </select>
                  </div>
                )}
              </div>

              {showSlugEdit && (
                <div className="form-field">
                  <label htmlFor="ps-slug">Custom URL Slug</label>
                  <input
                    id="ps-slug"
                    required
                    value={slug}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (templateKey === 'guide_profile' || raw.toLowerCase().startsWith('team/')) {
                        const rest = raw.replace(/^team\//i, '');
                        setSlug(`team/${slugifyText(rest)}`);
                      } else {
                        setSlug(slugifyText(raw));
                      }
                    }}
                    placeholder={templateKey === 'guide_profile' ? 'team/lal-gurung' : 'about-us'}
                  />
                  <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)', marginTop: 4 }}>
                    {templateKey === 'guide_profile' ? (
                      <>
                        Guide profile pages use the <code>team/&lt;name-slug&gt;</code> URL structure (e.g. <code>team/lal-gurung</code>).
                      </>
                    ) : (
                      <>
                        Use <code>home</code> for the homepage (<code>index.html</code>), or a clean hyphenated slug like <code>nepal-visa</code>.
                      </>
                    )}
                  </div>
                </div>
              )}

              <div style={{ marginTop: 18, padding: 14, borderRadius: 10, background: '#f8fafc', border: '1px solid var(--nht-border)', display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <FileText size={18} style={{ color: '#059669', flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: '0.84rem', lineHeight: 1.55 }}>
                  <div style={{ fontWeight: 600, marginBottom: 2 }}>
                    Frontend Static File: <code>{page.staticFilePath || (slug === 'home' ? 'index.html' : `${slug}.html`)}</code>
                  </div>
                  <div style={{ color: 'var(--nht-muted)' }}>
                    {page.hasStaticFile
                      ? 'This page has a handcrafted frontend HTML file in the repository. Saving here updates the CMS database safely without overwriting custom HTML; use "Render HTML" when you want to preview or export generated HTML.'
                      : 'No handcrafted static file exists for this slug yet. Publishing this page will automatically sync a clean CMS-generated static HTML file to the site.'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'seo' && (
            <div className="cms-card">
              <h2 style={{ margin: '0 0 4px', fontSize: '1.1rem' }}>Search Engine &amp; Social Sharing (SEO)</h2>
              <p style={{ margin: '0 0 18px', fontSize: '0.84rem', color: 'var(--nht-muted)' }}>
                Control how this page appears in Google search results, sitemaps, and WhatsApp/Facebook link previews.
              </p>

              {/* Live Google SERP Preview */}
              <div style={{ padding: 16, borderRadius: 12, border: '1px solid var(--nht-border)', background: '#ffffff', marginBottom: 20 }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--nht-muted)', marginBottom: 8 }}>
                  Google Search Preview
                </div>
                <div style={{ fontSize: '0.8rem', color: '#166534', marginBottom: 2 }}>{canonicalUrl || liveUrl}</div>
                <div style={{ fontSize: '1.08rem', fontWeight: 600, color: '#1d4ed8', marginBottom: 4 }}>
                  {metaTitle.trim() || `${title || page.title} — Namaste Hiking Trek`}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.5 }}>
                  {metaDescription.trim() || 'Add a concise 140–160 character meta description to improve click-through rates from Google search.'}
                </div>
              </div>

              <div className="form-field">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label htmlFor="seo-title">Meta Title</label>
                  <span style={{ fontSize: '0.76rem', color: metaTitle.length > 65 ? '#b45309' : 'var(--nht-muted)' }}>
                    {metaTitle.length} / 60–65 recommended
                  </span>
                </div>
                <input
                  id="seo-title"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder={`${title} — Namaste Hiking Trek`}
                />
              </div>

              <div className="form-field">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label htmlFor="seo-desc">Meta Description</label>
                  <span style={{ fontSize: '0.76rem', color: metaDescription.length > 165 ? '#b45309' : 'var(--nht-muted)' }}>
                    {metaDescription.length} / 155–160 recommended
                  </span>
                </div>
                <textarea
                  id="seo-desc"
                  rows={3}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="Describe this page clearly for travelers searching on Google…"
                />
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label htmlFor="seo-canonical">Canonical URL</label>
                  <input
                    id="seo-canonical"
                    value={canonicalUrl}
                    onChange={(e) => setCanonicalUrl(e.target.value)}
                    placeholder={liveUrl}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="seo-robots">Search Indexing (Robots)</label>
                  <select
                    id="seo-robots"
                    value={robotsDirective}
                    onChange={(e) => setRobotsDirective(e.target.value)}
                  >
                    <option value="index,follow">Index &amp; Follow (Default)</option>
                    <option value="noindex,follow">No Index, Follow</option>
                    <option value="noindex,nofollow">No Index, No Follow</option>
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="seo-og-title">Social Share Title (Open Graph)</label>
                  <input
                    id="seo-og-title"
                    value={ogTitle}
                    onChange={(e) => setOgTitle(e.target.value)}
                    placeholder="Leave blank to use Meta Title"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="seo-priority">Sitemap Priority (0.1 – 1.0)</label>
                  <input
                    id="seo-priority"
                    type="number"
                    min="0.1"
                    max="1.0"
                    step="0.05"
                    value={sitemapPriority}
                    onChange={(e) => setSitemapPriority(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="seo-og-desc">Social Share Description</label>
                <textarea
                  id="seo-og-desc"
                  rows={2}
                  value={ogDescription}
                  onChange={(e) => setOgDescription(e.target.value)}
                  placeholder="Leave blank to use Meta Description"
                />
              </div>

              <div className="form-field">
                <label>Social Share Image (OG Image)</label>
                <div className="nht-img-field-row">
                  {ogImageUrl && <img src={ogImageUrl} alt="OG preview" className="nht-img-preview" />}
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowOgPicker(true)}>
                    <ImagePlus size={14} /> {ogImageUrl ? 'Change Image' : 'Choose Social Image'}
                  </button>
                  {ogImageUrl && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setOgImageId(null);
                        setOgImageUrl('');
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={includeInSitemap}
                  onChange={(e) => setIncludeInSitemap(e.target.checked)}
                />
                <span>Include this page in <code>sitemap.xml</code></span>
              </label>
            </div>
          )}
        </div>
      </div>

      {showOgPicker && (
        <MediaPickerModal
          title="Choose Social Share Image"
          selectedId={ogImageId}
          onSelect={(item: PickableMedia) => {
            setOgImageId(item.id);
            setOgImageUrl(item.secureUrl);
            setShowOgPicker(false);
          }}
          onClose={() => setShowOgPicker(false)}
        />
      )}
    </form>
  );
}
