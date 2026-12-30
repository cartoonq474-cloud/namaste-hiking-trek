import { FormEvent, ReactNode, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Clock,
  Code2,
  Compass,
  ExternalLink,
  Flag,
  Gem,
  HelpCircle,
  Home,
  ImagePlus,
  LayoutGrid,
  LifeBuoy,
  Map as MapIcon,
  Mountain,
  Phone,
  Plane,
  Plus,
  Save,
  Search,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Table2,
  Trash2,
  UserCheck,
  Waves,
} from 'lucide-react';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { slugifyText } from '../lib/errorFormat';
import {
  buildEverestRegionPreset,
  buildGenericRegionPreset,
  CHALLENGE_LEVEL_COLORS,
  COMPARISON_ICON_OPTIONS,
  ComparisonIconKey,
  LOGISTICS_ICON_OPTIONS,
  LogisticsIconKey,
  normalizeRegionSections,
  RegionComparisonRow,
  RegionExperienceCard,
  RegionFaqItem,
  RegionFeaturedTrekCard,
  RegionLogisticsCard,
  RegionSeasonRow,
  RegionSectionsData,
  RegionSeoData,
  RegionTrustPillar,
  SeasonBadgeTone,
  TRUST_ICON_OPTIONS,
  TrustIconKey,
} from '../lib/regionPresets';
import { RichTextarea } from './ui/RichTextEditor';

export interface LinkedTrekPreview {
  id: string;
  title: string;
  slug: string;
  durationDays: number;
  priceAmount: string | number;
  currency?: string;
  difficulty?: string;
  maxAltitudeM?: number | null;
  shortDescription?: string | null;
  status: string;
  featuredImage?: { id: string; secureUrl: string; title?: string | null; altText?: string | null } | null;
}

export interface RegionStudioDetail {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string | null;
  description?: string | null;
  sectionsData?: RegionSectionsData | null;
  featuredImageId?: string | null;
  featuredImage?: { id: string; secureUrl: string; title?: string | null; altText?: string | null } | null;
  displayOrder?: number;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
  seo?: RegionSeoData | null;
  destinations?: Array<{ id: string; name: string; slug: string; status: string; altitudeMaxM?: number | null }>;
  trekkingPackages?: LinkedTrekPreview[];
  tourPackages?: Array<{ id: string; title: string; slug: string; durationDays: number; priceAmount: string | number; status: string }>;
  _count?: { destinations: number; trekkingPackages: number; tourPackages: number };
}

type StudioSectionKey =
  | 'hero'
  | 'best-treks'
  | 'compare'
  | 'experiences'
  | 'guide'
  | 'logistics'
  | 'trust'
  | 'faq'
  | 'seo';

type MediaTarget =
  | { kind: 'cover' }
  | { kind: 'trek'; index: number }
  | { kind: 'experience'; index: number }
  | { kind: 'og' }
  | null;

interface RegionHubStudioProps {
  region: RegionStudioDetail;
  saving: boolean;
  onCancel: () => void;
  onSave: (payload: Record<string, unknown>) => Promise<void>;
  onRenderHtml?: () => void;
  onDelete?: () => void;
}

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

function resolvePreviewImage(src?: string | null, fallbackUrl?: string | null): string {
  const candidate = (src || '').trim() || (fallbackUrl || '').trim();
  if (!candidate) return '';
  if (/^(https?:)?\/\//i.test(candidate) || candidate.startsWith('data:')) return candidate;
  const clean = candidate.replace(/^\/+/, '');
  return `${SITE_BASE_URL}/${clean}`;
}

function renderComparisonIcon(icon: ComparisonIconKey) {
  switch (icon) {
    case 'waves':
      return <Waves size={15} />;
    case 'peaks':
      return <Mountain size={15} />;
    case 'snowflake':
      return <Snowflake size={15} />;
    case 'clock':
      return <Clock size={15} />;
    case 'gem':
      return <Gem size={15} />;
    case 'map':
      return <MapIcon size={15} />;
    case 'flag':
      return <Flag size={15} />;
    default:
      return <Mountain size={15} />;
  }
}

function renderLogisticsIcon(icon: LogisticsIconKey) {
  switch (icon) {
    case 'lodge':
      return <Home size={16} />;
    case 'flight':
      return <Plane size={16} />;
    case 'peak':
      return <Mountain size={16} />;
    case 'compass':
      return <Compass size={16} />;
    case 'shield':
      return <ShieldCheck size={16} />;
    default:
      return <Check size={16} />;
  }
}

function renderTrustIcon(icon: TrustIconKey) {
  switch (icon) {
    case 'safe':
      return <ShieldCheck size={17} />;
    case 'emergency':
      return <LifeBuoy size={17} />;
    case 'authentic':
      return <Compass size={17} />;
    default:
      return <UserCheck size={17} />;
  }
}

function ChallengeLevelBars({ level }: { level: 1 | 2 | 3 | 4 }) {
  const activeColor = CHALLENGE_LEVEL_COLORS[level] || '#d97706';
  const heights = [6, 9, 12, 16];
  return (
    <span className="region-studio-level-bars" aria-label={`Level ${level} of 4`}>
      {heights.map((h, i) => (
        <span
          key={h}
          className="region-studio-level-bar"
          style={{
            height: h,
            background: i < level ? activeColor : '#cbd5e1',
          }}
        />
      ))}
    </span>
  );
}

function moveItem<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const copy = arr.slice();
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export function RegionHubStudio({ region, saving, onCancel, onSave, onRenderHtml, onDelete }: RegionHubStudioProps) {
  const [activeSection, setActiveSection] = useState<StudioSectionKey>('hero');
  const [mediaTarget, setMediaTarget] = useState<MediaTarget>(null);

  // Core Region DB fields
  const [name, setName] = useState(region.name);
  const [slug, setSlug] = useState(region.slug);
  const [showSlugEdit, setShowSlugEdit] = useState(false);
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED' | 'ARCHIVED'>(
    region.status === 'SCHEDULED' ? 'PUBLISHED' : region.status
  );
  const [displayOrder, setDisplayOrder] = useState(String(region.displayOrder ?? 0));
  const [shortDescription, setShortDescription] = useState(region.shortDescription || '');
  const [coverImage, setCoverImage] = useState<PickableMedia | null>(
    region.featuredImage
      ? {
          id: region.featuredImage.id,
          secureUrl: region.featuredImage.secureUrl,
          title: region.featuredImage.title ?? null,
          altText: region.featuredImage.altText ?? null,
        }
      : null
  );

  // Structured sections matching /everest-region-treks
  const [sections, setSections] = useState<Required<RegionSectionsData>>(() =>
    normalizeRegionSections(region.sectionsData, region.name, region.shortDescription)
  );

  // SEO metadata (stored in SeoMetadata with entityType = REGION)
  const [metaTitle, setMetaTitle] = useState(region.seo?.metaTitle || '');
  const [metaDescription, setMetaDescription] = useState(region.seo?.metaDescription || '');
  const [canonicalUrl, setCanonicalUrl] = useState(
    region.seo?.canonicalUrl || `${SITE_BASE_URL}/${region.slug}`
  );
  const [robotsDirective, setRobotsDirective] = useState(region.seo?.robotsDirective || 'index,follow');
  const [ogTitle, setOgTitle] = useState(region.seo?.ogTitle || '');
  const [ogDescription, setOgDescription] = useState(region.seo?.ogDescription || '');
  const [ogImageId, setOgImageId] = useState<string | null>(region.seo?.ogImageId ?? null);
  const [ogImageUrl, setOgImageUrl] = useState(
    (region.seo as { ogImage?: { secureUrl?: string } } | null)?.ogImage?.secureUrl || ''
  );
  const [includeInSitemap, setIncludeInSitemap] = useState(region.seo?.includeInSitemap ?? true);
  const [sitemapPriority, setSitemapPriority] = useState(String(region.seo?.sitemapPriority ?? 0.8));

  const isEverest = region.slug.toLowerCase().includes('everest');
  const linkedTreks = region.trekkingPackages || [];

  const navItems = useMemo(
    (): Array<{ key: StudioSectionKey; label: string; count: string; icon: ReactNode }> => [
      { key: 'hero', label: 'Hero & Basics', count: coverImage || sections.hero.backgroundImageUrl ? '✓' : '—', icon: <Mountain size={15} /> },
      { key: 'best-treks', label: 'Best Treks Grid', count: String(sections.bestTreks.cards?.length ?? 0), icon: <LayoutGrid size={15} /> },
      { key: 'compare', label: 'Compare Table', count: String(sections.comparison.rows?.length ?? 0), icon: <Table2 size={15} /> },
      { key: 'experiences', label: 'By Experience', count: String(sections.experiences.cards?.length ?? 0), icon: <Compass size={15} /> },
      {
        key: 'guide',
        label: 'Region Guide',
        count: String(
          (sections.guide.whyItems?.length ?? 0) +
            (sections.guide.seasons?.length ?? 0) +
            (sections.guide.altitudeItems?.length ?? 0)
        ),
        icon: <ShieldCheck size={15} />,
      },
      { key: 'logistics', label: 'Travel Logistics', count: String(sections.logistics.cards?.length ?? 0), icon: <Plane size={15} /> },
      { key: 'trust', label: 'Trust Band', count: String(sections.trustBand.pillars?.length ?? 0), icon: <UserCheck size={15} /> },
      { key: 'faq', label: 'FAQ & Planner', count: String(sections.faq.items?.length ?? 0), icon: <HelpCircle size={15} /> },
      { key: 'seo', label: 'SEO & Sharing', count: metaTitle.trim() ? '✓' : '—', icon: <Search size={15} /> },
    ],
    [coverImage, sections, metaTitle]
  );

  function updateHero(patch: Partial<Required<RegionSectionsData>['hero']>) {
    setSections((prev) => ({ ...prev, hero: { ...prev.hero, ...patch } }));
  }

  function updateBestTreks(patch: Partial<Required<RegionSectionsData>['bestTreks']>) {
    setSections((prev) => ({ ...prev, bestTreks: { ...prev.bestTreks, ...patch } }));
  }

  function updateComparison(patch: Partial<Required<RegionSectionsData>['comparison']>) {
    setSections((prev) => ({ ...prev, comparison: { ...prev.comparison, ...patch } }));
  }

  function updateExperiences(patch: Partial<Required<RegionSectionsData>['experiences']>) {
    setSections((prev) => ({ ...prev, experiences: { ...prev.experiences, ...patch } }));
  }

  function updateGuide(patch: Partial<Required<RegionSectionsData>['guide']>) {
    setSections((prev) => ({ ...prev, guide: { ...prev.guide, ...patch } }));
  }

  function updateLogistics(patch: Partial<Required<RegionSectionsData>['logistics']>) {
    setSections((prev) => ({ ...prev, logistics: { ...prev.logistics, ...patch } }));
  }

  function updateTrustBand(patch: Partial<Required<RegionSectionsData>['trustBand']>) {
    setSections((prev) => ({ ...prev, trustBand: { ...prev.trustBand, ...patch } }));
  }

  function updateFaq(patch: Partial<Required<RegionSectionsData>['faq']>) {
    setSections((prev) => ({ ...prev, faq: { ...prev.faq, ...patch } }));
  }

  function updateSeoExtra(patch: Partial<Required<RegionSectionsData>['seoExtra']>) {
    setSections((prev) => ({ ...prev, seoExtra: { ...prev.seoExtra, ...patch } }));
  }

  function handleApplyPreset() {
    const preset = isEverest ? buildEverestRegionPreset() : buildGenericRegionPreset(name);
    setSections(preset);
    if (!shortDescription.trim() && preset.hero.description) {
      setShortDescription(preset.hero.description);
    }
    if (!metaTitle.trim()) {
      setMetaTitle(
        isEverest
          ? 'Everest Region Treks 2026: Routes, Maps, Packages & Complete Guide — Namaste Hiking Trek'
          : `${name} Treks 2026: Routes, Packages & Complete Guide — Namaste Hiking Trek`
      );
    }
    if (!metaDescription.trim()) {
      setMetaDescription(
        isEverest
          ? 'Explore the Everest Khumbu region with Namaste Hiking Trek. Packages to Everest Base Camp, Gokyo Lakes, Three Passes, Short Treks, and Peak Climbing with certified local Sherpa guides.'
          : preset.hero.description || shortDescription
      );
    }
    if (isEverest) {
      if (!ogTitle.trim()) setOgTitle('Everest Region Treks 2026: Routes, Packages & Complete Guide');
      if (!ogDescription.trim()) {
        setOgDescription('Iconic Himalayan trekking in Solukhumbu. Packages to Everest Base Camp, Gokyo Lakes, and high mountain passes with certified Sherpa guides.');
      }
    }
  }

  function handleImportLinkedTreks() {
    if (!linkedTreks.length) return;
    const existingUrls = new Set((sections.bestTreks.cards || []).map((c) => c.url.trim()));
    const additions: RegionFeaturedTrekCard[] = [];
    for (const pkg of linkedTreks) {
      const url = `treks/${pkg.slug}`;
      if (existingUrls.has(url)) continue;
      const numPrice = Number(pkg.priceAmount);
      const formattedPrice = Number.isFinite(numPrice) && numPrice > 0 ? `$${numPrice.toLocaleString()}` : '';
      const diffLabel = pkg.difficulty ? pkg.difficulty.charAt(0) + pkg.difficulty.slice(1).toLowerCase() : 'Moderate';
      additions.push({
        title: pkg.title,
        url,
        imageSrc: pkg.featuredImage?.secureUrl || '',
        imageAlt: pkg.title,
        durationLabel: `${pkg.durationDays} Days`,
        subregionLabel: name,
        ratingText: '5.0 · Verified',
        priceText: formattedPrice,
        maxAltitude: pkg.maxAltitudeM ? `${pkg.maxAltitudeM.toLocaleString()} m` : '',
        difficultyLabel: diffLabel,
        tags: ['HIMALAYAN TREK', name.toUpperCase(), diffLabel.toUpperCase()],
        summary: (pkg.shortDescription || '').slice(0, 220),
        ctaLabel: 'Inquire Now',
        trustNote: '✓ Licensed Local Operator',
      });
    }
    if (additions.length > 0) {
      updateBestTreks({ cards: [...(sections.bestTreks.cards || []), ...additions] });
    }
  }

  function handleMediaSelect(item: PickableMedia) {
    if (!mediaTarget) return;
    if (mediaTarget.kind === 'cover') {
      setCoverImage(item);
      updateHero({ backgroundImageUrl: item.secureUrl });
    } else if (mediaTarget.kind === 'trek') {
      const cards = (sections.bestTreks.cards || []).slice();
      if (cards[mediaTarget.index]) {
        cards[mediaTarget.index] = {
          ...cards[mediaTarget.index],
          imageSrc: item.secureUrl,
          imageAlt: cards[mediaTarget.index].imageAlt || item.altText || cards[mediaTarget.index].title,
        };
        updateBestTreks({ cards });
      }
    } else if (mediaTarget.kind === 'experience') {
      const cards = (sections.experiences.cards || []).slice();
      if (cards[mediaTarget.index]) {
        cards[mediaTarget.index] = {
          ...cards[mediaTarget.index],
          imageSrc: item.secureUrl,
          imageAlt: cards[mediaTarget.index].imageAlt || item.altText || cards[mediaTarget.index].title,
        };
        updateExperiences({ cards });
      }
    } else if (mediaTarget.kind === 'og') {
      setOgImageId(item.id);
      setOgImageUrl(item.secureUrl);
    }
    setMediaTarget(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanedSections: RegionSectionsData = {
      hero: sections.hero,
      bestTreks: {
        ...sections.bestTreks,
        cards: (sections.bestTreks.cards || []).filter((c) => c.title.trim().length > 0),
      },
      comparison: {
        ...sections.comparison,
        rows: (sections.comparison.rows || []).filter((r) => r.trekName.trim().length > 0),
      },
      experiences: {
        ...sections.experiences,
        cards: (sections.experiences.cards || []).filter((c) => c.title.trim().length > 0),
      },
      guide: {
        ...sections.guide,
        whyItems: (sections.guide.whyItems || []).map((s) => s.trim()).filter(Boolean),
        seasons: (sections.guide.seasons || []).filter((s) => s.label.trim().length > 0),
        altitudeItems: (sections.guide.altitudeItems || []).map((s) => s.trim()).filter(Boolean),
      },
      logistics: {
        ...sections.logistics,
        cards: (sections.logistics.cards || [])
          .filter((c) => c.title.trim().length > 0)
          .map((c) => ({ ...c, items: (c.items || []).map((i) => i.trim()).filter(Boolean) })),
      },
      trustBand: {
        ...sections.trustBand,
        pillars: (sections.trustBand.pillars || []).filter((p) => p.title.trim().length > 0),
      },
      faq: {
        ...sections.faq,
        items: (sections.faq.items || []).filter((f) => f.question.trim() && f.answer.trim()),
      },
      seoExtra: sections.seoExtra,
    };

    const parsedPriority = Number(sitemapPriority);
    await onSave({
      name: name.trim(),
      slug: slug.trim(),
      status,
      displayOrder: Math.max(0, Number.parseInt(displayOrder || '0', 10) || 0),
      shortDescription: shortDescription.trim() || null,
      featuredImageId: coverImage?.id || null,
      sectionsData: cleanedSections,
      seo: {
        metaTitle: metaTitle.trim() || null,
        metaDescription: metaDescription.trim() || null,
        canonicalUrl: canonicalUrl.trim() || null,
        robotsDirective: robotsDirective.trim() || 'index,follow',
        ogTitle: ogTitle.trim() || null,
        ogDescription: ogDescription.trim() || null,
        ogImageId: ogImageId || null,
        ogType: 'website',
        includeInSitemap,
        sitemapPriority: Number.isFinite(parsedPriority)
          ? Math.min(1, Math.max(0.1, parsedPriority))
          : 0.8,
      },
    });
  }

  const heroPreviewBg = resolvePreviewImage(coverImage?.secureUrl, sections.hero.backgroundImageUrl);

  return (
    <form onSubmit={handleSubmit}>
      {/* Sticky Top Bar (matches TrekPackageStudio) */}
      <div className="trek-studio-topbar">
        <div className="trek-studio-topbar-meta">
          <div className="trek-studio-topbar-title-row">
            <span className="trek-studio-topbar-title">{name || region.name}</span>
            <span className="trek-studio-topbar-badge">Region Hub Studio</span>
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
            /{slug}/ • Structured to match the <code>/everest-region-treks</code> landing page layout
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyPreset}
            title={isEverest ? 'Populate all sections from the live /everest-region-treks page content' : 'Populate starter section layout'}
          >
            <Sparkles size={14} /> {isEverest ? 'Load Everest Preset' : 'Load Starter Layout'}
          </button>
          {onRenderHtml && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onRenderHtml}
              title="Preview, copy, download, or write static HTML to disk"
            >
              <Code2 size={14} /> Render HTML
            </button>
          )}
          <a
            href={`${SITE_BASE_URL}/${slug}`}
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
              title="Delete this region hub"
            >
              <Trash2 size={14} /> Delete
            </button>
          )}
          <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
            <ArrowLeft size={14} /> Back to Regions
          </button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            <Save size={14} /> {saving ? 'Saving…' : 'Save Region'}
          </button>
        </div>
      </div>

      <div className="trek-studio-layout">
        {/* Left Section Navigator */}
        <nav className="trek-studio-nav" aria-label="Region page sections">
          <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--nht-muted)', padding: '2px 8px 6px' }}>
            Page Sections
          </div>
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`trek-studio-nav-btn${activeSection === item.key ? ' active' : ''}`}
              onClick={() => setActiveSection(item.key)}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                {item.icon}
                <span>{item.label}</span>
              </span>
              <span className="trek-studio-nav-count">{item.count}</span>
            </button>
          ))}

          <div style={{ marginTop: 12, padding: '10px 10px 4px', borderTop: '1px solid var(--nht-border)', fontSize: '0.74rem', color: 'var(--nht-muted)', lineHeight: 1.45 }}>
            <div><strong>Linked Treks:</strong> {linkedTreks.length}</div>
            <div><strong>Destinations:</strong> {region._count?.destinations ?? 0}</div>
            <div><strong>Tours:</strong> {region._count?.tourPackages ?? 0}</div>
          </div>
        </nav>

        {/* Active Section Editor */}
        <div>
          {/* 1. HERO & BASICS */}
          {activeSection === 'hero' && (
            <section className="trek-studio-section">
              <div className="trek-studio-section-head">
                <div>
                  <h2 className="trek-studio-section-title">1. Hero Banner & Region Basics</h2>
                  <div className="trek-studio-accent-bar" />
                  <p className="trek-studio-section-sub">
                    Full-viewport hero shown at the top of <code>/{slug}</code> — title, description, background photo, and CTAs.
                  </p>
                </div>
              </div>

              {/* Live Hero Preview */}
              <div
                className="region-studio-hero-preview"
                style={heroPreviewBg ? { backgroundImage: `url("${heroPreviewBg}")` } : undefined}
              >
                <div className="region-studio-hero-eyebrow">Live Hero Preview • /{slug}/</div>
                <h3 className="region-studio-hero-title">{sections.hero.title || `${name} Treks`}</h3>
                <p className="region-studio-hero-desc">
                  {sections.hero.description || shortDescription || 'Add a compelling hero description for this trekking region.'}
                </p>
                <div className="region-studio-hero-actions">
                  <span className="region-studio-primary-btn">
                    {sections.hero.primaryCtaLabel || `Explore ${name} Treks ↓`}
                  </span>
                  <span className="region-studio-ghost-btn">
                    {sections.hero.secondaryCtaLabel || 'Plan Your Trek'}
                  </span>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label htmlFor="rs-name">Region Name (Admin & Cards) *</label>
                  <input id="rs-name" required value={name} onChange={(e) => setName(e.target.value)} />
                  <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)', marginTop: 4 }}>
                    Link: <code>/{slug}/</code>{' '}
                    <button
                      type="button"
                      style={{ background: 'none', border: 'none', color: '#059669', cursor: 'pointer', padding: 0, fontWeight: 600 }}
                      onClick={() => setShowSlugEdit((v) => !v)}
                    >
                      {showSlugEdit ? 'Hide' : 'Edit link'}
                    </button>
                  </div>
                </div>
                <div className="form-field">
                  <label htmlFor="rs-status">Publication Status</label>
                  <select id="rs-status" value={status} onChange={(e) => setStatus(e.target.value as 'DRAFT' | 'PUBLISHED' | 'ARCHIVED')}>
                    <option value="PUBLISHED">Published</option>
                    <option value="DRAFT">Draft</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="rs-order">Display Order</label>
                  <input id="rs-order" type="number" min={0} value={displayOrder} onChange={(e) => setDisplayOrder(e.target.value)} />
                </div>
                {showSlugEdit && (
                  <div className="form-field">
                    <label htmlFor="rs-slug">Custom Web Link (Slug)</label>
                    <input id="rs-slug" required value={slug} onChange={(e) => setSlug(slugifyText(e.target.value))} />
                  </div>
                )}
              </div>

              <div className="form-field">
                <label>Hero Cover Photo (Media Library + Fallback Path)</label>
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
                  {heroPreviewBg && (
                    <img src={heroPreviewBg} alt={name} className="region-studio-img-preview" />
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: '1 1 260px' }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMediaTarget({ kind: 'cover' })}>
                        <ImagePlus size={14} /> {coverImage ? 'Change Library Photo' : 'Choose Cover Photo'}
                      </button>
                      {coverImage && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setCoverImage(null)}>
                          Remove Library Photo
                        </button>
                      )}
                    </div>
                    <input
                      value={sections.hero.backgroundImageUrl || ''}
                      onChange={(e) => updateHero({ backgroundImageUrl: e.target.value })}
                      placeholder="images/treks/everest-base-camp/everest-base-camp-high-mountain-sunrise-13.jpg"
                    />
                    <span style={{ fontSize: '0.75rem', color: 'var(--nht-muted)' }}>
                      Choosing from Media Library saves <code>featuredImageId</code>. The text path is used as a relative asset fallback for static HTML generation.
                    </span>
                  </div>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label htmlFor="rs-hero-title">Hero H1 Heading</label>
                  <input
                    id="rs-hero-title"
                    value={sections.hero.title || ''}
                    onChange={(e) => updateHero({ title: e.target.value })}
                    placeholder="Everest Region Treks"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="rs-cta-primary">Primary Button Label</label>
                  <input
                    id="rs-cta-primary"
                    value={sections.hero.primaryCtaLabel || ''}
                    onChange={(e) => updateHero({ primaryCtaLabel: e.target.value })}
                    placeholder="Explore Everest Treks ↓"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="rs-cta-href">Primary Button Target</label>
                  <input
                    id="rs-cta-href"
                    value={sections.hero.primaryCtaHref || ''}
                    onChange={(e) => updateHero({ primaryCtaHref: e.target.value })}
                    placeholder="#best-treks"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="rs-cta-secondary">Secondary Button Label (Opens Inquiry Modal)</label>
                  <input
                    id="rs-cta-secondary"
                    value={sections.hero.secondaryCtaLabel || ''}
                    onChange={(e) => updateHero({ secondaryCtaLabel: e.target.value })}
                    placeholder="Plan Your Everest Trek"
                  />
                </div>
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label htmlFor="rs-hero-desc">Hero Subtitle / Short Summary</label>
                <RichTextarea
                  id="rs-hero-desc"
                  rows={3}
                  value={sections.hero.description || ''}
                  onChange={(e) => {
                    updateHero({ description: e.target.value });
                    setShortDescription(e.target.value);
                  }}
                  placeholder="Explore the Everest region through classic base camp journeys, high-altitude passes, turquoise alpine lakes..."
                />
              </div>
            </section>
          )}

          {/* 2. BEST TREKS GRID */}
          {activeSection === 'best-treks' && (
            <section className="trek-studio-section">
              <div className="trek-studio-section-head">
                <div>
                  <h2 className="trek-studio-section-title">2. Best Treks Grid (<code>#best-treks</code>)</h2>
                  <div className="trek-studio-accent-bar" />
                  <p className="trek-studio-section-sub">
                    Manage the interactive trek showcase cards shown directly under the hero banner.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <label className={`region-studio-visibility-toggle${sections.bestTreks.visible === false ? ' is-hidden' : ''}`}>
                    <input
                      type="checkbox"
                      checked={sections.bestTreks.visible !== false}
                      onChange={(e) => updateBestTreks({ visible: e.target.checked })}
                    />
                    <span>{sections.bestTreks.visible !== false ? 'Visible on page' : 'Hidden'}</span>
                  </label>
                  {linkedTreks.length > 0 && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={handleImportLinkedTreks}>
                      <Plus size={14} /> Import Linked Treks ({linkedTreks.length})
                    </button>
                  )}
                </div>
              </div>

              {linkedTreks.length > 0 && (
                <div className="region-studio-linked-strip">
                  <strong>{linkedTreks.length} trek packages linked in database:</strong>
                  <span>{linkedTreks.map((t) => t.title).slice(0, 5).join(', ')}{linkedTreks.length > 5 ? ` +${linkedTreks.length - 5} more` : ''}</span>
                </div>
              )}

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Section Heading</label>
                  <input
                    value={sections.bestTreks.heading || ''}
                    onChange={(e) => updateBestTreks({ heading: e.target.value })}
                    placeholder="Best Treks in the Everest Region"
                  />
                </div>
                <div className="form-field">
                  <label>Section Subtitle</label>
                  <input
                    value={sections.bestTreks.subtitle || ''}
                    onChange={(e) => updateBestTreks({ subtitle: e.target.value })}
                    placeholder="Handcrafted itineraries guided by licensed local Sherpa experts."
                  />
                </div>
              </div>

              {(sections.bestTreks.cards || []).length === 0 ? (
                <div className="nht-empty-state">
                  No trek cards configured yet. Click <strong>Add Trek Card</strong>, <strong>Import Linked Treks</strong>, or <strong>{isEverest ? 'Load Everest Preset' : 'Load Starter Layout'}</strong>.
                </div>
              ) : (
                <div className="region-studio-cards-grid">
                  {(sections.bestTreks.cards || []).map((card, idx) => {
                    const cards = sections.bestTreks.cards || [];
                    const imgUrl = resolvePreviewImage(card.imageSrc);
                    const patchCard = (patch: Partial<RegionFeaturedTrekCard>) => {
                      const next = cards.slice();
                      next[idx] = { ...next[idx], ...patch };
                      updateBestTreks({ cards: next });
                    };
                    return (
                      <div key={`${card.title}-${idx}`} className="region-studio-card-item">
                        <div className="region-studio-card-thumb">
                          {imgUrl && <img src={imgUrl} alt={card.imageAlt || card.title} loading="lazy" />}
                          {card.durationLabel && (
                            <span className="region-studio-card-thumb-pill">{card.durationLabel}</span>
                          )}
                          {card.priceText && (
                            <span className="region-studio-card-thumb-price">{card.priceText}</span>
                          )}
                        </div>
                        <div className="region-studio-card-body">
                          <div className="form-field" style={{ marginBottom: 0 }}>
                            <label>Trek Title</label>
                            <input value={card.title} onChange={(e) => patchCard({ title: e.target.value })} />
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                            <div className="form-field" style={{ marginBottom: 0 }}>
                              <label>Duration</label>
                              <input value={card.durationLabel} onChange={(e) => patchCard({ durationLabel: e.target.value })} placeholder="16 Days" />
                            </div>
                            <div className="form-field" style={{ marginBottom: 0 }}>
                              <label>Price</label>
                              <input value={card.priceText} onChange={(e) => patchCard({ priceText: e.target.value })} placeholder="$1,345" />
                            </div>
                            <div className="form-field" style={{ marginBottom: 0 }}>
                              <label>Max Altitude</label>
                              <input value={card.maxAltitude} onChange={(e) => patchCard({ maxAltitude: e.target.value })} placeholder="5,545 m" />
                            </div>
                            <div className="form-field" style={{ marginBottom: 0 }}>
                              <label>Rating Text</label>
                              <input value={card.ratingText} onChange={(e) => patchCard({ ratingText: e.target.value })} placeholder="5.0 · 142 reviews" />
                            </div>
                          </div>
                          <div className="form-field" style={{ marginBottom: 0 }}>
                            <label>Subregion Label</label>
                            <input value={card.subregionLabel} onChange={(e) => patchCard({ subregionLabel: e.target.value })} placeholder="Everest Region" />
                          </div>
                          <div className="form-field" style={{ marginBottom: 0 }}>
                            <label>Difficulty Level</label>
                            <input value={card.difficultyLabel} onChange={(e) => patchCard({ difficultyLabel: e.target.value })} placeholder="Moderate" />
                          </div>
                          <div className="form-field" style={{ marginBottom: 0 }}>
                            <label>Card Link URL</label>
                            <input value={card.url} onChange={(e) => patchCard({ url: e.target.value })} placeholder="treks/everest-base-camp-trek" />
                          </div>
                          <div className="form-field" style={{ marginBottom: 0 }}>
                            <label>Card Photo</label>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <input value={card.imageSrc} onChange={(e) => patchCard({ imageSrc: e.target.value })} placeholder="images/treks/..." />
                              <button
                                type="button"
                                className="region-studio-icon-btn"
                                title="Choose from Media Library"
                                onClick={() => setMediaTarget({ kind: 'trek', index: idx })}
                              >
                                <ImagePlus size={14} />
                              </button>
                            </div>
                          </div>
                          <div className="form-field" style={{ marginBottom: 0 }}>
                            <label>Tags (comma-separated, max 5)</label>
                            <input
                              value={(card.tags || []).join(', ')}
                              onChange={(e) =>
                                patchCard({
                                  tags: e.target.value
                                    .split(',')
                                    .map((t) => t.trim())
                                    .filter(Boolean)
                                    .slice(0, 5),
                                })
                              }
                              placeholder="HIMALAYAN TREK, EVEREST REGION, MODERATE"
                            />
                          </div>
                          <div className="form-field" style={{ marginBottom: 0 }}>
                            <label>Drawer Summary</label>
                            <RichTextarea rows={2} value={card.summary} onChange={(e) => patchCard({ summary: e.target.value })} />
                          </div>
                          <details className="region-studio-advanced-details">
                            <summary>Card Labels, Alt Text &amp; Drawer Copy</summary>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                              <div className="form-field" style={{ marginBottom: 0 }}>
                                <label>Image Alt Text</label>
                                <input value={card.imageAlt || ''} onChange={(e) => patchCard({ imageAlt: e.target.value })} placeholder={card.title} />
                              </div>
                              <div className="form-field" style={{ marginBottom: 0 }}>
                                <label>Star Count (1–5)</label>
                                <select
                                  value={String(card.starCount ?? 5)}
                                  onChange={(e) => patchCard({ starCount: Number(e.target.value) })}
                                >
                                  <option value="5">5 Stars</option>
                                  <option value="4">4 Stars</option>
                                  <option value="3">3 Stars</option>
                                  <option value="2">2 Stars</option>
                                  <option value="1">1 Star</option>
                                </select>
                              </div>
                              <div className="form-field" style={{ marginBottom: 0 }}>
                                <label>Price Prefix</label>
                                <input value={card.priceLabel ?? 'Starting from'} onChange={(e) => patchCard({ priceLabel: e.target.value })} placeholder="Starting from" />
                              </div>
                              <div className="form-field" style={{ marginBottom: 0 }}>
                                <label>CTA Button Label</label>
                                <input value={card.ctaLabel || ''} onChange={(e) => patchCard({ ctaLabel: e.target.value })} placeholder="Inquire Now" />
                              </div>
                              <div className="form-field" style={{ marginBottom: 0 }}>
                                <label>Details Trigger Label</label>
                                <input value={card.detailsTriggerLabel ?? 'Trip highlights & details'} onChange={(e) => patchCard({ detailsTriggerLabel: e.target.value })} placeholder="Trip highlights & details" />
                              </div>
                              <div className="form-field" style={{ marginBottom: 0 }}>
                                <label>Drawer Link Label</label>
                                <input value={card.itineraryLinkLabel ?? 'View Itinerary →'} onChange={(e) => patchCard({ itineraryLinkLabel: e.target.value })} placeholder="View Itinerary →" />
                              </div>
                              <div className="form-field" style={{ marginBottom: 0 }}>
                                <label>Drawer Trust Note</label>
                                <input value={card.trustNote || ''} onChange={(e) => patchCard({ trustNote: e.target.value })} placeholder="✓ Licensed Local Operator" />
                              </div>
                              <div className="form-field" style={{ marginBottom: 0 }}>
                                <label>Inquiry Modal Subject</label>
                                <input value={card.inquiryTitle || ''} onChange={(e) => patchCard({ inquiryTitle: e.target.value })} placeholder={card.title} />
                              </div>
                            </div>
                          </details>
                          <div className="region-studio-card-actions">
                            <span style={{ fontSize: '0.74rem', color: 'var(--nht-muted)', fontWeight: 600 }}>Card #{idx + 1}</span>
                            <div style={{ display: 'flex', gap: 4 }}>
                              <button type="button" className="region-studio-icon-btn" disabled={idx === 0} onClick={() => updateBestTreks({ cards: moveItem(cards, idx, idx - 1) })} title="Move up">
                                <ArrowUp size={13} />
                              </button>
                              <button type="button" className="region-studio-icon-btn" disabled={idx === cards.length - 1} onClick={() => updateBestTreks({ cards: moveItem(cards, idx, idx + 1) })} title="Move down">
                                <ArrowDown size={13} />
                              </button>
                              <button
                                type="button"
                                className="region-studio-icon-btn region-studio-icon-btn--danger"
                                onClick={() => updateBestTreks({ cards: cards.filter((_, i) => i !== idx) })}
                                title="Remove card"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--nht-border)' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    updateBestTreks({
                      cards: [
                        ...(sections.bestTreks.cards || []),
                        {
                          title: 'New Trek Package',
                          url: 'treks/',
                          imageSrc: '',
                          imageAlt: '',
                          durationLabel: '14 Days',
                          subregionLabel: name,
                          ratingText: '5.0 · Verified',
                          priceText: '$1,290',
                          maxAltitude: '5,364 m',
                          difficultyLabel: 'Moderate',
                          tags: ['HIMALAYAN TREK', name.toUpperCase(), 'MODERATE'],
                          summary: '',
                          ctaLabel: 'Inquire Now',
                          trustNote: '✓ Licensed Local Operator',
                        },
                      ],
                    })
                  }
                >
                  <Plus size={14} /> Add Trek Card
                </button>
              </div>
            </section>
          )}

          {/* 3. COMPARE TABLE */}
          {activeSection === 'compare' && (
            <section className="trek-studio-section">
              <div className="trek-studio-section-head">
                <div>
                  <h2 className="trek-studio-section-title">3. Compare Treks Table</h2>
                  <div className="trek-studio-accent-bar" />
                  <p className="trek-studio-section-sub">
                    Side-by-side matrix comparing experience style, terrain/challenge severity bars (1–4), and highlights.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <label className={`region-studio-visibility-toggle${sections.comparison.visible === false ? ' is-hidden' : ''}`}>
                    <input
                      type="checkbox"
                      checked={sections.comparison.visible !== false}
                      onChange={(e) => updateComparison({ visible: e.target.checked })}
                    />
                    <span>{sections.comparison.visible !== false ? 'Visible on page' : 'Hidden'}</span>
                  </label>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() =>
                      updateComparison({
                        rows: [
                          ...(sections.comparison.rows || []),
                          {
                            trekName: '',
                            trekUrl: '',
                            icon: 'mountain',
                            experience: 'Classic',
                            challengeLevel: 2,
                            challengeLabel: 'Moderate to challenging',
                            highlights: '',
                          },
                        ],
                      })
                    }
                  >
                    <Plus size={14} /> Add Comparison Row
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Section Heading</label>
                  <input
                    value={sections.comparison.heading || ''}
                    onChange={(e) => updateComparison({ heading: e.target.value })}
                    placeholder="Compare Everest Region Treks"
                  />
                </div>
                <div className="form-field">
                  <label>Section Subtitle</label>
                  <input
                    value={sections.comparison.subtitle || ''}
                    onChange={(e) => updateComparison({ subtitle: e.target.value })}
                    placeholder="See how each trek differs in terms of experience, terrain and highlights."
                  />
                </div>
              </div>

              <div className="trek-studio-repeater-card" style={{ marginBottom: 16 }}>
                <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--nht-muted)', marginBottom: 8 }}>
                  Table Column Headers
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8 }}>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Column 1</label>
                    <input
                      value={sections.comparison.columns?.trek ?? 'Trek'}
                      onChange={(e) => updateComparison({ columns: { ...sections.comparison.columns, trek: e.target.value } })}
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Column 2</label>
                    <input
                      value={sections.comparison.columns?.experience ?? 'Experience'}
                      onChange={(e) => updateComparison({ columns: { ...sections.comparison.columns, experience: e.target.value } })}
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Column 3</label>
                    <input
                      value={sections.comparison.columns?.challenge ?? 'Terrain / Challenge'}
                      onChange={(e) => updateComparison({ columns: { ...sections.comparison.columns, challenge: e.target.value } })}
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Column 4</label>
                    <input
                      value={sections.comparison.columns?.highlights ?? 'Main Highlights'}
                      onChange={(e) => updateComparison({ columns: { ...sections.comparison.columns, highlights: e.target.value } })}
                    />
                  </div>
                </div>
              </div>

              {(sections.comparison.rows || []).length > 0 && (
                <div className="region-studio-compare-preview">
                  <table>
                    <thead>
                      <tr>
                        <th>{sections.comparison.columns?.trek || 'Trek'}</th>
                        <th>{sections.comparison.columns?.experience || 'Experience'}</th>
                        <th>{sections.comparison.columns?.challenge || 'Terrain / Challenge'}</th>
                        <th>{sections.comparison.columns?.highlights || 'Main Highlights'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(sections.comparison.rows || []).map((row, idx) => (
                        <tr key={idx}>
                          <td><strong>{row.trekName || `Row #${idx + 1}`}</strong></td>
                          <td>{row.experience}</td>
                          <td>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                              <ChallengeLevelBars level={row.challengeLevel} />
                              <span>{row.challengeLabel}</span>
                            </span>
                          </td>
                          <td>{row.highlights}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {(sections.comparison.rows || []).length === 0 ? (
                <div className="nht-empty-state">No comparison rows yet. Add rows to build the side-by-side trek matrix.</div>
              ) : (
                (sections.comparison.rows || []).map((row, idx) => {
                  const rows = sections.comparison.rows || [];
                  const patchRow = (patch: Partial<RegionComparisonRow>) => {
                    const next = rows.slice();
                    next[idx] = { ...next[idx], ...patch };
                    updateComparison({ rows: next });
                  };
                  return (
                    <div key={idx} className="trek-studio-repeater-card">
                      <div className="trek-studio-repeater-head">
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 7, background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0' }}>
                            {renderComparisonIcon(row.icon)}
                          </span>
                          <strong>{row.trekName || `Row #${idx + 1}`}</strong>
                          <ChallengeLevelBars level={row.challengeLevel} />
                        </div>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button type="button" className="region-studio-icon-btn" disabled={idx === 0} onClick={() => updateComparison({ rows: moveItem(rows, idx, idx - 1) })}>
                            <ArrowUp size={13} />
                          </button>
                          <button type="button" className="region-studio-icon-btn" disabled={idx === rows.length - 1} onClick={() => updateComparison({ rows: moveItem(rows, idx, idx + 1) })}>
                            <ArrowDown size={13} />
                          </button>
                          <button type="button" className="region-studio-icon-btn region-studio-icon-btn--danger" onClick={() => updateComparison({ rows: rows.filter((_, i) => i !== idx) })}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 10 }}>
                        <div className="form-field" style={{ marginBottom: 0 }}>
                          <label>Trek Name</label>
                          <input value={row.trekName} onChange={(e) => patchRow({ trekName: e.target.value })} placeholder="Everest Base Camp" />
                        </div>
                        <div className="form-field" style={{ marginBottom: 0 }}>
                          <label>Icon</label>
                          <select value={row.icon} onChange={(e) => patchRow({ icon: e.target.value as ComparisonIconKey })}>
                            {COMPARISON_ICON_OPTIONS.map((o) => (
                              <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                          </select>
                        </div>
                        <div className="form-field" style={{ marginBottom: 0 }}>
                          <label>Experience</label>
                          <input value={row.experience} onChange={(e) => patchRow({ experience: e.target.value })} placeholder="Classic" />
                        </div>
                        <div className="form-field" style={{ marginBottom: 0 }}>
                          <label>Challenge Bars (1–4)</label>
                          <select
                            value={String(row.challengeLevel)}
                            onChange={(e) => patchRow({ challengeLevel: Number(e.target.value) as 1 | 2 | 3 | 4 })}
                          >
                            <option value="1">1 — Easy / Moderate (Emerald)</option>
                            <option value="2">2 — Moderate to Challenging (Amber)</option>
                            <option value="3">3 — Challenging (Orange)</option>
                            <option value="4">4 — Demanding / Summit (Red)</option>
                          </select>
                        </div>
                        <div className="form-field" style={{ marginBottom: 0 }}>
                          <label>Terrain / Challenge Label</label>
                          <input value={row.challengeLabel} onChange={(e) => patchRow({ challengeLabel: e.target.value })} placeholder="Moderate to challenging" />
                        </div>
                        <div className="form-field" style={{ marginBottom: 0 }}>
                          <label>Optional Trek Link URL</label>
                          <input value={row.trekUrl || ''} onChange={(e) => patchRow({ trekUrl: e.target.value })} placeholder="treks/everest-base-camp-trek" />
                        </div>
                        <div className="form-field" style={{ marginBottom: 0, gridColumn: '1 / -1' }}>
                          <label>Main Highlights</label>
                          <input value={row.highlights} onChange={(e) => patchRow({ highlights: e.target.value })} placeholder="EBC, Kala Patthar, Sherpa culture" />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </section>
          )}

          {/* 4. CHOOSE YOUR TREK BY EXPERIENCE */}
          {activeSection === 'experiences' && (
            <section className="trek-studio-section">
              <div className="trek-studio-section-head">
                <div>
                  <h2 className="trek-studio-section-title">4. Choose Your Trek by Experience</h2>
                  <div className="trek-studio-accent-bar" />
                  <p className="trek-studio-section-sub">
                    Photo cards helping travelers pick the right route by style (First-Time, Lakes, Luxury, Mountaineers, etc.).
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <label className={`region-studio-visibility-toggle${sections.experiences.visible === false ? ' is-hidden' : ''}`}>
                    <input
                      type="checkbox"
                      checked={sections.experiences.visible !== false}
                      onChange={(e) => updateExperiences({ visible: e.target.checked })}
                    />
                    <span>{sections.experiences.visible !== false ? 'Visible on page' : 'Hidden'}</span>
                  </label>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() =>
                      updateExperiences({
                        cards: [
                          ...(sections.experiences.cards || []),
                          { title: '', description: '', imageSrc: '', imageAlt: '', linkLabel: 'View Treks →', linkUrl: 'treks/' },
                        ],
                      })
                    }
                  >
                    <Plus size={14} /> Add Experience Card
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Section Heading</label>
                  <input value={sections.experiences.heading || ''} onChange={(e) => updateExperiences({ heading: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Section Subtitle</label>
                  <input value={sections.experiences.subtitle || ''} onChange={(e) => updateExperiences({ subtitle: e.target.value })} />
                </div>
              </div>

              {(sections.experiences.cards || []).length === 0 ? (
                <div className="nht-empty-state">No experience cards yet. Typical region hubs feature 4–6 cards.</div>
              ) : (
                <div className="region-studio-cards-grid">
                  {(sections.experiences.cards || []).map((card, idx) => {
                    const cards = sections.experiences.cards || [];
                    const imgUrl = resolvePreviewImage(card.imageSrc);
                    const patchCard = (patch: Partial<RegionExperienceCard>) => {
                      const next = cards.slice();
                      next[idx] = { ...next[idx], ...patch };
                      updateExperiences({ cards: next });
                    };
                    return (
                      <div key={idx} className="region-studio-card-item">
                        <div className="region-studio-card-thumb">
                          {imgUrl && <img src={imgUrl} alt={card.imageAlt || card.title} loading="lazy" />}
                        </div>
                        <div className="region-studio-card-body">
                          <div className="form-field" style={{ marginBottom: 0 }}>
                            <label>Card Title</label>
                            <input value={card.title} onChange={(e) => patchCard({ title: e.target.value })} placeholder="First-Time Trekkers" />
                          </div>
                          <div className="form-field" style={{ marginBottom: 0 }}>
                            <label>Description</label>
                            <RichTextarea rows={2} value={card.description} onChange={(e) => patchCard({ description: e.target.value })} />
                          </div>
                          <div className="form-field" style={{ marginBottom: 0 }}>
                            <label>Image Path / URL</label>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <input value={card.imageSrc} onChange={(e) => patchCard({ imageSrc: e.target.value })} placeholder="images/gallery-bridge.jpg" />
                              <button type="button" className="region-studio-icon-btn" onClick={() => setMediaTarget({ kind: 'experience', index: idx })} title="Choose from Media Library">
                                <ImagePlus size={14} />
                              </button>
                            </div>
                          </div>
                          <div className="form-field" style={{ marginBottom: 0 }}>
                            <label>Image Alt Text</label>
                            <input value={card.imageAlt || ''} onChange={(e) => patchCard({ imageAlt: e.target.value })} placeholder={card.title || 'Experience photo description'} />
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                            <div className="form-field" style={{ marginBottom: 0 }}>
                              <label>Link Label</label>
                              <input value={card.linkLabel} onChange={(e) => patchCard({ linkLabel: e.target.value })} placeholder="View Treks →" />
                            </div>
                            <div className="form-field" style={{ marginBottom: 0 }}>
                              <label>Link URL</label>
                              <input value={card.linkUrl} onChange={(e) => patchCard({ linkUrl: e.target.value })} placeholder="treks/..." />
                            </div>
                          </div>
                          <div className="region-studio-card-actions">
                            <span style={{ fontSize: '0.74rem', color: 'var(--nht-muted)', fontWeight: 600 }}>Experience #{idx + 1}</span>
                            <div style={{ display: 'flex', gap: 4 }}>
                              <button type="button" className="region-studio-icon-btn" disabled={idx === 0} onClick={() => updateExperiences({ cards: moveItem(cards, idx, idx - 1) })}>
                                <ArrowUp size={13} />
                              </button>
                              <button type="button" className="region-studio-icon-btn" disabled={idx === cards.length - 1} onClick={() => updateExperiences({ cards: moveItem(cards, idx, idx + 1) })}>
                                <ArrowDown size={13} />
                              </button>
                              <button type="button" className="region-studio-icon-btn region-studio-icon-btn--danger" onClick={() => updateExperiences({ cards: cards.filter((_, i) => i !== idx) })}>
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* 5. 3-COLUMN REGION GUIDE */}
          {activeSection === 'guide' && (
            <section className="trek-studio-section">
              <div className="trek-studio-section-head">
                <div>
                  <h2 className="trek-studio-section-title">5. 3-Column Region Guide Grid</h2>
                  <div className="trek-studio-accent-bar" />
                  <p className="trek-studio-section-sub">
                    Why Trek Here checklist, Best Time to Trek seasonal badges, and Altitude & Acclimatization tips.
                  </p>
                </div>
                <label className={`region-studio-visibility-toggle${sections.guide.visible === false ? ' is-hidden' : ''}`}>
                  <input
                    type="checkbox"
                    checked={sections.guide.visible !== false}
                    onChange={(e) => updateGuide({ visible: e.target.checked })}
                  />
                  <span>{sections.guide.visible !== false ? 'Visible on page' : 'Hidden'}</span>
                </label>
              </div>

              <div className="region-studio-guide-grid">
                {/* Column 1: Why Trek Here */}
                <div className="trek-studio-repeater-card" style={{ marginBottom: 0 }}>
                  <div className="form-field">
                    <label>Card 1 Heading (Checkmark List)</label>
                    <input value={sections.guide.whyHeading || ''} onChange={(e) => updateGuide({ whyHeading: e.target.value })} />
                  </div>
                  {(sections.guide.whyItems || []).map((item, idx) => {
                    const items = sections.guide.whyItems || [];
                    return (
                      <div key={idx} className="region-studio-list-row">
                        <Check size={14} style={{ color: '#059669', flexShrink: 0 }} />
                        <input
                          value={item}
                          onChange={(e) => {
                            const next = items.slice();
                            next[idx] = e.target.value;
                            updateGuide({ whyItems: next });
                          }}
                        />
                        <button type="button" className="region-studio-icon-btn" disabled={idx === 0} onClick={() => updateGuide({ whyItems: moveItem(items, idx, idx - 1) })} title="Move up">
                          <ArrowUp size={12} />
                        </button>
                        <button type="button" className="region-studio-icon-btn" disabled={idx === items.length - 1} onClick={() => updateGuide({ whyItems: moveItem(items, idx, idx + 1) })} title="Move down">
                          <ArrowDown size={12} />
                        </button>
                        <button
                          type="button"
                          className="region-studio-icon-btn region-studio-icon-btn--danger"
                          onClick={() => updateGuide({ whyItems: items.filter((_, i) => i !== idx) })}
                          title="Remove"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ marginBottom: 10 }}
                    onClick={() => updateGuide({ whyItems: [...(sections.guide.whyItems || []), ''] })}
                  >
                    <Plus size={13} /> Add Highlight
                  </button>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    <input value={sections.guide.whyLinkLabel || ''} onChange={(e) => updateGuide({ whyLinkLabel: e.target.value })} placeholder="Optional Link Label" />
                    <input value={sections.guide.whyLinkUrl || ''} onChange={(e) => updateGuide({ whyLinkUrl: e.target.value })} placeholder="Optional Link URL" />
                  </div>
                </div>

                {/* Column 2: Best Time to Trek */}
                <div className="trek-studio-repeater-card" style={{ marginBottom: 0 }}>
                  <div className="form-field">
                    <label>Card 2 Heading (Seasonal Guide)</label>
                    <input value={sections.guide.seasonsHeading || ''} onChange={(e) => updateGuide({ seasonsHeading: e.target.value })} />
                  </div>
                  {(sections.guide.seasons || []).map((season, idx) => {
                    const seasons = sections.guide.seasons || [];
                    const patchSeason = (patch: Partial<RegionSeasonRow>) => {
                      const next = seasons.slice();
                      next[idx] = { ...next[idx], ...patch };
                      updateGuide({ seasons: next });
                    };
                    return (
                      <div key={idx} style={{ border: '1px solid var(--nht-border)', background: '#fff', borderRadius: 8, padding: 10, marginBottom: 8 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <span className={`region-studio-season-badge region-studio-season-badge--${season.badgeTone}`}>
                            {season.badgeText || 'Badge'}
                          </span>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <button type="button" className="region-studio-icon-btn" disabled={idx === 0} onClick={() => updateGuide({ seasons: moveItem(seasons, idx, idx - 1) })} title="Move up">
                              <ArrowUp size={12} />
                            </button>
                            <button type="button" className="region-studio-icon-btn" disabled={idx === seasons.length - 1} onClick={() => updateGuide({ seasons: moveItem(seasons, idx, idx + 1) })} title="Move down">
                              <ArrowDown size={12} />
                            </button>
                            <button
                              type="button"
                              className="region-studio-icon-btn region-studio-icon-btn--danger"
                              onClick={() => updateGuide({ seasons: seasons.filter((_, i) => i !== idx) })}
                              title="Remove"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                        <div className="form-field" style={{ marginBottom: 6 }}>
                          <input value={season.label} onChange={(e) => patchSeason({ label: e.target.value })} placeholder="Spring (Mar–May)" />
                        </div>
                        <div className="form-field" style={{ marginBottom: 6 }}>
                          <input value={season.note} onChange={(e) => patchSeason({ note: e.target.value })} placeholder="Warm days, blooming rhododendrons." />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                          <input value={season.badgeText} onChange={(e) => patchSeason({ badgeText: e.target.value })} placeholder="Excellent" />
                          <select value={season.badgeTone} onChange={(e) => patchSeason({ badgeTone: e.target.value as SeasonBadgeTone })}>
                            <option value="excellent">Green (Excellent)</option>
                            <option value="good">Amber (Good / Layers)</option>
                            <option value="rainy">Slate (Rainy)</option>
                          </select>
                        </div>
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ marginBottom: 10 }}
                    onClick={() =>
                      updateGuide({
                        seasons: [...(sections.guide.seasons || []), { label: '', note: '', badgeText: 'Excellent', badgeTone: 'excellent' }],
                      })
                    }
                  >
                    <Plus size={13} /> Add Season Row
                  </button>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    <input value={sections.guide.seasonsLinkLabel || ''} onChange={(e) => updateGuide({ seasonsLinkLabel: e.target.value })} placeholder="Link Label" />
                    <input value={sections.guide.seasonsLinkUrl || ''} onChange={(e) => updateGuide({ seasonsLinkUrl: e.target.value })} placeholder="nepal-travel-guide" />
                  </div>
                </div>

                {/* Column 3: Altitude & Acclimatization */}
                <div className="trek-studio-repeater-card" style={{ marginBottom: 0 }}>
                  <div className="form-field">
                    <label>Card 3 Heading (Acclimatization)</label>
                    <input value={sections.guide.altitudeHeading || ''} onChange={(e) => updateGuide({ altitudeHeading: e.target.value })} />
                  </div>
                  {(sections.guide.altitudeItems || []).map((item, idx) => {
                    const items = sections.guide.altitudeItems || [];
                    return (
                      <div key={idx} className="region-studio-list-row">
                        <span style={{ color: '#059669', fontWeight: 800 }}>•</span>
                        <input
                          value={item}
                          onChange={(e) => {
                            const next = items.slice();
                            next[idx] = e.target.value;
                            updateGuide({ altitudeItems: next });
                          }}
                        />
                        <button type="button" className="region-studio-icon-btn" disabled={idx === 0} onClick={() => updateGuide({ altitudeItems: moveItem(items, idx, idx - 1) })} title="Move up">
                          <ArrowUp size={12} />
                        </button>
                        <button type="button" className="region-studio-icon-btn" disabled={idx === items.length - 1} onClick={() => updateGuide({ altitudeItems: moveItem(items, idx, idx + 1) })} title="Move down">
                          <ArrowDown size={12} />
                        </button>
                        <button
                          type="button"
                          className="region-studio-icon-btn region-studio-icon-btn--danger"
                          onClick={() => updateGuide({ altitudeItems: items.filter((_, i) => i !== idx) })}
                          title="Remove"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ marginBottom: 10 }}
                    onClick={() => updateGuide({ altitudeItems: [...(sections.guide.altitudeItems || []), ''] })}
                  >
                    <Plus size={13} /> Add Tip
                  </button>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    <input value={sections.guide.altitudeLinkLabel || ''} onChange={(e) => updateGuide({ altitudeLinkLabel: e.target.value })} placeholder="Learn More →" />
                    <input value={sections.guide.altitudeLinkUrl || ''} onChange={(e) => updateGuide({ altitudeLinkUrl: e.target.value })} placeholder="nepal-travel-guide" />
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* 6. ESSENTIAL TRAVEL LOGISTICS */}
          {activeSection === 'logistics' && (
            <section className="trek-studio-section">
              <div className="trek-studio-section-head">
                <div>
                  <h2 className="trek-studio-section-title">6. Essential Travel Logistics</h2>
                  <div className="trek-studio-accent-bar" />
                  <p className="trek-studio-section-sub">
                    Permits & regulations, food & lodging, transport access, and climbing extension cards.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <label className={`region-studio-visibility-toggle${sections.logistics.visible === false ? ' is-hidden' : ''}`}>
                    <input
                      type="checkbox"
                      checked={sections.logistics.visible !== false}
                      onChange={(e) => updateLogistics({ visible: e.target.checked })}
                    />
                    <span>{sections.logistics.visible !== false ? 'Visible on page' : 'Hidden'}</span>
                  </label>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() =>
                      updateLogistics({
                        cards: [
                          ...(sections.logistics.cards || []),
                          { icon: 'permit', title: '', items: [''], linkLabel: 'Learn More →', linkUrl: 'nepal-travel-guide' },
                        ],
                      })
                    }
                  >
                    <Plus size={14} /> Add Logistics Card
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Section Heading</label>
                  <input value={sections.logistics.heading || ''} onChange={(e) => updateLogistics({ heading: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Section Subtitle</label>
                  <input value={sections.logistics.subtitle || ''} onChange={(e) => updateLogistics({ subtitle: e.target.value })} />
                </div>
              </div>

              <div className="region-studio-cards-grid">
                {(sections.logistics.cards || []).map((card, idx) => {
                  const cards = sections.logistics.cards || [];
                  const patchCard = (patch: Partial<RegionLogisticsCard>) => {
                    const next = cards.slice();
                    next[idx] = { ...next[idx], ...patch };
                    updateLogistics({ cards: next });
                  };
                  return (
                    <div key={idx} className="trek-studio-repeater-card" style={{ marginBottom: 0 }}>
                      <div className="trek-studio-repeater-head">
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ display: 'inline-flex', width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 7, background: '#ecfdf5', color: '#059669' }}>
                            {renderLogisticsIcon(card.icon)}
                          </span>
                          <strong>{card.title || `Logistics #${idx + 1}`}</strong>
                        </div>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button type="button" className="region-studio-icon-btn" disabled={idx === 0} onClick={() => updateLogistics({ cards: moveItem(cards, idx, idx - 1) })} title="Move card up">
                            <ArrowUp size={13} />
                          </button>
                          <button type="button" className="region-studio-icon-btn" disabled={idx === cards.length - 1} onClick={() => updateLogistics({ cards: moveItem(cards, idx, idx + 1) })} title="Move card down">
                            <ArrowDown size={13} />
                          </button>
                          <button type="button" className="region-studio-icon-btn region-studio-icon-btn--danger" onClick={() => updateLogistics({ cards: cards.filter((_, i) => i !== idx) })} title="Remove card">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                        <div className="form-field" style={{ marginBottom: 0 }}>
                          <label>Icon</label>
                          <select value={card.icon} onChange={(e) => patchCard({ icon: e.target.value as LogisticsIconKey })}>
                            {LOGISTICS_ICON_OPTIONS.map((o) => (
                              <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                          </select>
                        </div>
                        <div className="form-field" style={{ marginBottom: 0 }}>
                          <label>Title</label>
                          <input value={card.title} onChange={(e) => patchCard({ title: e.target.value })} placeholder="Permits & Regulations" />
                        </div>
                      </div>
                      <div className="form-field" style={{ marginBottom: 8 }}>
                        <label>Bullet Points</label>
                        {(card.items || []).map((item, bIdx) => (
                          <div key={bIdx} className="region-studio-list-row">
                            <input
                              value={item}
                              onChange={(e) => {
                                const nextItems = (card.items || []).slice();
                                nextItems[bIdx] = e.target.value;
                                patchCard({ items: nextItems });
                              }}
                            />
                            <button
                              type="button"
                              className="region-studio-icon-btn region-studio-icon-btn--danger"
                              onClick={() => patchCard({ items: (card.items || []).filter((_, i) => i !== bIdx) })}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        ))}
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => patchCard({ items: [...(card.items || []), ''] })}>
                          <Plus size={12} /> Add Bullet
                        </button>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <div className="form-field" style={{ marginBottom: 0 }}>
                          <label>Link Label</label>
                          <input value={card.linkLabel} onChange={(e) => patchCard({ linkLabel: e.target.value })} />
                        </div>
                        <div className="form-field" style={{ marginBottom: 0 }}>
                          <label>Link URL</label>
                          <input value={card.linkUrl} onChange={(e) => patchCard({ linkUrl: e.target.value })} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 7. TRUST BAND */}
          {activeSection === 'trust' && (
            <section className="trek-studio-section">
              <div className="trek-studio-section-head">
                <div>
                  <h2 className="trek-studio-section-title">7. Trust Band & Safety Pillars</h2>
                  <div className="trek-studio-accent-bar" />
                  <p className="trek-studio-section-sub">
                    High-contrast navy conversion banner with your 4 core operational trust guarantees.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <label className={`region-studio-visibility-toggle${sections.trustBand.visible === false ? ' is-hidden' : ''}`}>
                    <input
                      type="checkbox"
                      checked={sections.trustBand.visible !== false}
                      onChange={(e) => updateTrustBand({ visible: e.target.checked })}
                    />
                    <span>{sections.trustBand.visible !== false ? 'Visible on page' : 'Hidden'}</span>
                  </label>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() =>
                      updateTrustBand({
                        pillars: [...(sections.trustBand.pillars || []), { icon: 'guides', title: '', description: '' }],
                      })
                    }
                  >
                    <Plus size={14} /> Add Pillar
                  </button>
                </div>
              </div>

              {/* Live Trust Band Preview */}
              <div className="region-studio-trust-preview">
                <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto' }}>
                  <h3 style={{ margin: '0 0 8px', fontSize: '1.3rem', fontWeight: 800 }}>
                    {sections.trustBand.title || 'Experienced Guides. Proven Support. Real Adventures.'}
                  </h3>
                  <p style={{ margin: '0 0 14px', fontSize: '0.86rem', color: 'rgba(255,255,255,0.82)' }}>
                    {sections.trustBand.description}
                  </p>
                  <span className="region-studio-primary-btn">
                    {sections.trustBand.ctaLabel || 'Request a Custom Itinerary →'}
                  </span>
                </div>
                <div className="region-studio-trust-pillars-grid">
                  {(sections.trustBand.pillars || []).map((p, i) => (
                    <div key={i} className="region-studio-trust-pillar">
                      <span className="region-studio-trust-pillar-icon">{renderTrustIcon(p.icon)}</span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>{p.title || 'Pillar Title'}</div>
                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.75)' }}>{p.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Headline</label>
                  <input value={sections.trustBand.title || ''} onChange={(e) => updateTrustBand({ title: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>CTA Button Label</label>
                  <input value={sections.trustBand.ctaLabel || ''} onChange={(e) => updateTrustBand({ ctaLabel: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>CTA Link URL (Blank = Opens Inquiry Modal)</label>
                  <input value={sections.trustBand.ctaHref || ''} onChange={(e) => updateTrustBand({ ctaHref: e.target.value })} placeholder="Leave blank for inquiry modal, or e.g. custom-plan" />
                </div>
              </div>
              <div className="form-field">
                <label>Description</label>
                <RichTextarea rows={2} value={sections.trustBand.description || ''} onChange={(e) => updateTrustBand({ description: e.target.value })} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                {(sections.trustBand.pillars || []).map((pillar, idx) => {
                  const pillars = sections.trustBand.pillars || [];
                  const patchPillar = (patch: Partial<RegionTrustPillar>) => {
                    const next = pillars.slice();
                    next[idx] = { ...next[idx], ...patch };
                    updateTrustBand({ pillars: next });
                  };
                  return (
                    <div key={idx} className="trek-studio-repeater-card" style={{ marginBottom: 0 }}>
                      <div className="trek-studio-repeater-head">
                        <strong>Pillar #{idx + 1}</strong>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button type="button" className="region-studio-icon-btn" disabled={idx === 0} onClick={() => updateTrustBand({ pillars: moveItem(pillars, idx, idx - 1) })} title="Move pillar up">
                            <ArrowUp size={13} />
                          </button>
                          <button type="button" className="region-studio-icon-btn" disabled={idx === pillars.length - 1} onClick={() => updateTrustBand({ pillars: moveItem(pillars, idx, idx + 1) })} title="Move pillar down">
                            <ArrowDown size={13} />
                          </button>
                          <button type="button" className="region-studio-icon-btn region-studio-icon-btn--danger" onClick={() => updateTrustBand({ pillars: pillars.filter((_, i) => i !== idx) })} title="Remove pillar">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <div className="form-field" style={{ marginBottom: 8 }}>
                        <label>Icon</label>
                        <select value={pillar.icon} onChange={(e) => patchPillar({ icon: e.target.value as TrustIconKey })}>
                          {TRUST_ICON_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-field" style={{ marginBottom: 8 }}>
                        <label>Title</label>
                        <input value={pillar.title} onChange={(e) => patchPillar({ title: e.target.value })} placeholder="Sherpa Guides" />
                      </div>
                      <div className="form-field" style={{ marginBottom: 0 }}>
                        <label>Short Subtitle</label>
                        <input value={pillar.description} onChange={(e) => patchPillar({ description: e.target.value })} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 8. FAQ & STICKY PLANNER CARD */}
          {activeSection === 'faq' && (
            <section className="trek-studio-section">
              <div className="trek-studio-section-head">
                <div>
                  <h2 className="trek-studio-section-title">8. Frequently Asked Questions & Planner Card</h2>
                  <div className="trek-studio-accent-bar" />
                  <p className="trek-studio-section-sub">
                    Accordion Q&amp;A items on the left paired with the sticky specialist consultation card on the right.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <label className={`region-studio-visibility-toggle${sections.faq.visible === false ? ' is-hidden' : ''}`}>
                    <input
                      type="checkbox"
                      checked={sections.faq.visible !== false}
                      onChange={(e) => updateFaq({ visible: e.target.checked })}
                    />
                    <span>{sections.faq.visible !== false ? 'Visible on page' : 'Hidden'}</span>
                  </label>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => updateFaq({ items: [...(sections.faq.items || []), { question: '', answer: '' }] })}
                  >
                    <Plus size={14} /> Add FAQ
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>FAQ Section Heading</label>
                  <input value={sections.faq.heading || ''} onChange={(e) => updateFaq({ heading: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>FAQ Section Subtitle (Optional)</label>
                  <input value={sections.faq.subtitle || ''} onChange={(e) => updateFaq({ subtitle: e.target.value })} placeholder="Optional subtitle under Frequently Asked Questions" />
                </div>
              </div>

              <div className="region-studio-faq-layout">
                <div>
                  {(sections.faq.items || []).length === 0 ? (
                    <div className="nht-empty-state">No FAQs added yet. Click <strong>Add FAQ</strong> to create regional questions.</div>
                  ) : (
                    (sections.faq.items || []).map((faq, idx) => {
                      const items = sections.faq.items || [];
                      const patchFaq = (patch: Partial<RegionFaqItem>) => {
                        const next = items.slice();
                        next[idx] = { ...next[idx], ...patch };
                        updateFaq({ items: next });
                      };
                      return (
                        <div key={idx} className="trek-studio-repeater-card">
                          <div className="trek-studio-repeater-head">
                            <strong>Question #{idx + 1}</strong>
                            <div style={{ display: 'flex', gap: 4 }}>
                              <button type="button" className="region-studio-icon-btn" disabled={idx === 0} onClick={() => updateFaq({ items: moveItem(items, idx, idx - 1) })}>
                                <ArrowUp size={13} />
                              </button>
                              <button type="button" className="region-studio-icon-btn" disabled={idx === items.length - 1} onClick={() => updateFaq({ items: moveItem(items, idx, idx + 1) })}>
                                <ArrowDown size={13} />
                              </button>
                              <button type="button" className="region-studio-icon-btn region-studio-icon-btn--danger" onClick={() => updateFaq({ items: items.filter((_, i) => i !== idx) })}>
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                          <div className="form-field" style={{ marginBottom: 8 }}>
                            <label>Question</label>
                            <input value={faq.question} onChange={(e) => patchFaq({ question: e.target.value })} placeholder="What permits are required?" />
                          </div>
                          <div className="form-field" style={{ marginBottom: 0 }}>
                            <label>Answer</label>
                            <RichTextarea rows={2} value={faq.answer} onChange={(e) => patchFaq({ answer: e.target.value })} />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Sticky Planner Card Editor & Preview */}
                <div className="region-studio-planner-card">
                  <div className="region-studio-planner-icon">
                    <Phone size={20} />
                  </div>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#047857', marginBottom: 8 }}>
                    Sticky Planner Card
                  </div>
                  <div className="form-field" style={{ marginBottom: 10 }}>
                    <label>Card Title</label>
                    <input value={sections.faq.plannerTitle || ''} onChange={(e) => updateFaq({ plannerTitle: e.target.value })} placeholder="Ready to Plan Your Everest Trek?" />
                  </div>
                  <div className="form-field" style={{ marginBottom: 10 }}>
                    <label>Card Description</label>
                    <RichTextarea rows={2} value={sections.faq.plannerDescription || ''} onChange={(e) => updateFaq({ plannerDescription: e.target.value })} />
                  </div>
                  <div className="form-field" style={{ marginBottom: 12 }}>
                    <label>Button Label</label>
                    <input value={sections.faq.plannerCtaLabel || ''} onChange={(e) => updateFaq({ plannerCtaLabel: e.target.value })} placeholder="Talk to a Trek Specialist →" />
                  </div>
                  <div className="region-studio-primary-btn" style={{ width: '100%', justifyContent: 'center' }}>
                    {sections.faq.plannerCtaLabel || 'Talk to a Trek Specialist →'}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* 9. SEO & SOCIAL SHARING */}
          {activeSection === 'seo' && (
            <section className="trek-studio-section">
              <div className="trek-studio-section-head">
                <div>
                  <h2 className="trek-studio-section-title">9. SEO, Open Graph & Search Preview</h2>
                  <div className="trek-studio-accent-bar" />
                  <p className="trek-studio-section-sub">
                    Stored in <code>SeoMetadata</code> (<code>REGION</code>) for search rankings, canonical URL, sitemap priority, and social sharing cards.
                  </p>
                </div>
              </div>

              {/* Live SERP Preview */}
              <div style={{ border: '1px solid var(--nht-border)', borderRadius: 12, padding: '14px 18px', background: '#ffffff', marginBottom: 18 }}>
                <div style={{ fontSize: '0.72rem', color: '#475569', marginBottom: 4 }}>{canonicalUrl || `${SITE_BASE_URL}/${slug}`}</div>
                <div style={{ fontSize: '1.08rem', color: '#1d4ed8', fontWeight: 600, marginBottom: 4 }}>
                  {metaTitle || `${name} Treks — Namaste Hiking Trek`}
                </div>
                <div style={{ fontSize: '0.84rem', color: '#334155', lineHeight: 1.45 }}>
                  {metaDescription || shortDescription || 'Add a meta description to improve search click-through rate.'}
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="rs-seo-title">Meta Title ({metaTitle.length}/60 recommended)</label>
                <input id="rs-seo-title" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} placeholder="Everest Region Treks 2026: Routes, Maps & Complete Guide" />
              </div>
              <div className="form-field">
                <label htmlFor="rs-seo-desc">Meta Description ({metaDescription.length}/160 recommended)</label>
                <textarea id="rs-seo-desc" rows={3} value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} />
              </div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label htmlFor="rs-seo-canonical">Canonical URL</label>
                  <input id="rs-seo-canonical" value={canonicalUrl} onChange={(e) => setCanonicalUrl(e.target.value)} />
                </div>
                <div className="form-field">
                  <label htmlFor="rs-seo-robots">Robots Directive</label>
                  <select id="rs-seo-robots" value={robotsDirective} onChange={(e) => setRobotsDirective(e.target.value)}>
                    <option value="index,follow">index,follow (Public)</option>
                    <option value="noindex,nofollow">noindex,nofollow (Hidden)</option>
                    <option value="noindex,follow">noindex,follow</option>
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="rs-seo-priority">Sitemap Priority (0.1–1.0)</label>
                  <input id="rs-seo-priority" type="number" step="0.1" min="0.1" max="1.0" value={sitemapPriority} onChange={(e) => setSitemapPriority(e.target.value)} />
                </div>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 22 }}>
                  <input
                    id="rs-seo-sitemap"
                    type="checkbox"
                    checked={includeInSitemap}
                    onChange={(e) => setIncludeInSitemap(e.target.checked)}
                    style={{ width: 16, height: 16 }}
                  />
                  <label htmlFor="rs-seo-sitemap" style={{ margin: 0, cursor: 'pointer' }}>Include in sitemap.xml</label>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label htmlFor="rs-og-title">Open Graph Title (Optional)</label>
                  <input id="rs-og-title" value={ogTitle} onChange={(e) => setOgTitle(e.target.value)} />
                </div>
                <div className="form-field">
                  <label htmlFor="rs-og-desc">Open Graph Description (Optional)</label>
                  <input id="rs-og-desc" value={ogDescription} onChange={(e) => setOgDescription(e.target.value)} />
                </div>
              </div>

              <div className="form-field">
                <label>Social Sharing (OG / Twitter) Image</label>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                  {(ogImageUrl || sections.seoExtra?.ogImageUrl) && (
                    <img
                      src={resolvePreviewImage(ogImageUrl, sections.seoExtra?.ogImageUrl)}
                      alt="OG preview"
                      className="region-studio-img-preview"
                      style={{ maxWidth: 180, height: 94 }}
                    />
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: '1 1 260px' }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMediaTarget({ kind: 'og' })}>
                        <ImagePlus size={14} /> {ogImageId ? 'Change Library OG Image' : 'Choose OG Image'}
                      </button>
                      {ogImageId && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setOgImageId(null);
                            setOgImageUrl('');
                          }}
                        >
                          Remove Library Image
                        </button>
                      )}
                    </div>
                    <input
                      value={sections.seoExtra?.ogImageUrl || ''}
                      onChange={(e) => updateSeoExtra({ ogImageUrl: e.target.value })}
                      placeholder="Optional direct OG/Twitter image URL fallback"
                    />
                  </div>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label htmlFor="rs-tw-title">Twitter Card Title (Optional)</label>
                  <input
                    id="rs-tw-title"
                    value={sections.seoExtra?.twitterTitle || ''}
                    onChange={(e) => updateSeoExtra({ twitterTitle: e.target.value })}
                    placeholder="Defaults to OG Title / Meta Title"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="rs-tw-desc">Twitter Card Description (Optional)</label>
                  <input
                    id="rs-tw-desc"
                    value={sections.seoExtra?.twitterDescription || ''}
                    onChange={(e) => updateSeoExtra({ twitterDescription: e.target.value })}
                    placeholder="Defaults to OG Description / Meta Description"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="rs-bc-label">Breadcrumb Schema Label</label>
                  <input
                    id="rs-bc-label"
                    value={sections.seoExtra?.breadcrumbLabel || ''}
                    onChange={(e) => updateSeoExtra({ breadcrumbLabel: e.target.value })}
                    placeholder="Everest Region Treks"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="rs-schema-name">JSON-LD CollectionPage Name</label>
                  <input
                    id="rs-schema-name"
                    value={sections.seoExtra?.schemaName || ''}
                    onChange={(e) => updateSeoExtra({ schemaName: e.target.value })}
                    placeholder="Everest Region Treks & Expeditions"
                  />
                </div>
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label htmlFor="rs-schema-desc">JSON-LD CollectionPage Description</label>
                <RichTextarea
                  id="rs-schema-desc"
                  rows={2}
                  value={sections.seoExtra?.schemaDescription || ''}
                  onChange={(e) => updateSeoExtra({ schemaDescription: e.target.value })}
                  placeholder="Comprehensive guide and package list for trekking in the Khumbu Everest region of Nepal."
                />
              </div>
            </section>
          )}
        </div>
      </div>

      {mediaTarget && (
        <MediaPickerModal
          title={
            mediaTarget.kind === 'cover'
              ? 'Choose Region Hero Cover Photo'
              : mediaTarget.kind === 'og'
                ? 'Choose Social Sharing Image'
                : 'Choose Card Photo'
          }
          selectedId={
            mediaTarget.kind === 'cover'
              ? coverImage?.id
              : mediaTarget.kind === 'og'
                ? ogImageId
                : undefined
          }
          onSelect={handleMediaSelect}
          onClose={() => setMediaTarget(null)}
        />
      )}
    </form>
  );
}
