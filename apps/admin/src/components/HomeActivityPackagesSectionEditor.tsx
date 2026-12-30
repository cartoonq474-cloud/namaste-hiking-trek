import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Clock,
  Compass,
  Copy,
  Eye,
  EyeOff,
  FolderKanban,
  ImagePlus,
  Layers,
  MapPin,
  Package,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import {
  ACTIVITY_DIFFICULTY_OPTIONS,
  ACTIVITY_ICON_OPTIONS,
  ACTIVITY_PACKAGE_ROUTE_SUGGESTIONS,
  ActivityCategoryIcon,
  ActivityPackageDifficulty,
  cloneDefaultHomeActivityPackagesData,
  composeActivityHeading,
  createBlankActivityCategory,
  createBlankActivityPackageCard,
  DEFAULT_ACTIVITY_HEADING,
  DEFAULT_ACTIVITY_SUBHEADING,
  HomeActivityCategory,
  HomeActivityPackageCard,
  HomeActivityPackagesData,
  normalizeHomeActivityPackagesData,
  serializeHomeActivityPackagesContent,
} from '../lib/homeActivityPackagesPresets';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { RichTextarea } from './ui/RichTextEditor';

type EditorTab = 'inspector' | 'packages' | 'categories' | 'header';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

function resolvePreviewUrl(src: string): string {
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

function formatDifficultyLabel(diff: ActivityPackageDifficulty): string {
  return diff.charAt(0).toUpperCase() + diff.slice(1);
}

function ActivityCategorySvg({ icon }: { icon: ActivityCategoryIcon }) {
  switch (icon) {
    case 'mountain':
      return (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m8 3 4 8 5-5 5 15H2L8 3z" />
          <path d="M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19" />
        </svg>
      );
    case 'flag':
      return (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m8 3 4 8 5-5 5 15H2L8 3z" />
          <path d="M12 11V3l4 2-4 2" />
        </svg>
      );
    case 'landmark':
      return (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="3" y1="21" x2="21" y2="21" />
          <line x1="6" y1="21" x2="6" y2="11" />
          <line x1="10" y1="21" x2="10" y2="11" />
          <line x1="14" y1="21" x2="14" y2="11" />
          <line x1="18" y1="21" x2="18" y2="11" />
          <polygon points="12 3 2 11 22 11 12 3" />
        </svg>
      );
    case 'sun':
      return (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 2v4" />
          <path d="m4.93 4.93 2.83 2.83" />
          <path d="M2 12h4" />
          <path d="m4.93 19.07 2.83-2.83" />
          <path d="m22 22-9-9" />
          <circle cx="12" cy="12" r="4" />
        </svg>
      );
    case 'helicopter':
      return (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 10h18" />
          <path d="M12 10v-6" />
          <path d="M7 4h10" />
          <path d="M17 10a5 5 0 0 1-10 0" />
          <path d="M5 16h14" />
          <path d="M7 19h10" />
        </svg>
      );
    default:
      return <Compass size={17} aria-hidden="true" />;
  }
}

export interface HomeActivityPackagesSectionEditorProps {
  heading: string | null;
  subheading: string | null;
  contentJson: Record<string, unknown>;
  onChange: (patch: {
    heading?: string | null;
    subheading?: string | null;
    contentJson?: Record<string, unknown>;
  }) => void;
  allowModeSwitch?: boolean;
  onSwitchToStandard?: () => void;
}

export function HomeActivityPackagesSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: HomeActivityPackagesSectionEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('inspector');
  const [selectedCatIdx, setSelectedCatIdx] = useState<number>(0);
  const [selectedPkgIdx, setSelectedPkgIdx] = useState<number>(0);
  const [peekDrawers, setPeekDrawers] = useState<boolean>(false);
  const [openDrawerIds, setOpenDrawerIds] = useState<Record<string, boolean>>({});
  const [newTagText, setNewTagText] = useState<string>('');
  const [mediaPickerOpen, setMediaPickerOpen] = useState<boolean>(false);

  const data = useMemo(
    () => normalizeHomeActivityPackagesData(contentJson, heading),
    [contentJson, heading]
  );

  const sectionSubheading =
    subheading !== null && subheading !== undefined
      ? subheading
      : DEFAULT_ACTIVITY_SUBHEADING;

  const safeCatIdx =
    data.categories.length > 0 ? Math.min(selectedCatIdx, data.categories.length - 1) : -1;
  const activeCategory: HomeActivityCategory | null =
    safeCatIdx >= 0 ? data.categories[safeCatIdx] : null;
  const activePackages = activeCategory?.packages ?? [];
  const safePkgIdx =
    activePackages.length > 0 ? Math.min(selectedPkgIdx, activePackages.length - 1) : -1;
  const selectedPkg: HomeActivityPackageCard | null =
    safePkgIdx >= 0 ? activePackages[safePkgIdx] : null;

  const totalPackages = useMemo(
    () => data.categories.reduce((sum, cat) => sum + cat.packages.length, 0),
    [data.categories]
  );

  function commit(
    nextData: HomeActivityPackagesData,
    subheadingOverride?: string
  ) {
    const nextHeading =
      composeActivityHeading(nextData.headingLead, nextData.headingHighlight) ||
      DEFAULT_ACTIVITY_HEADING;
    onChange({
      heading: nextHeading,
      ...(subheadingOverride !== undefined ? { subheading: subheadingOverride } : {}),
      contentJson: serializeHomeActivityPackagesContent(contentJson, nextData),
    });
  }

  function updateCategory(catIdx: number, patch: Partial<HomeActivityCategory>) {
    commit({
      ...data,
      categories: data.categories.map((cat, idx) =>
        idx === catIdx ? { ...cat, ...patch } : cat
      ),
    });
  }

  function setCategoryPackages(catIdx: number, packages: HomeActivityPackageCard[]) {
    updateCategory(catIdx, { packages });
  }

  function updatePackage(
    catIdx: number,
    pkgIdx: number,
    patch: Partial<HomeActivityPackageCard>
  ) {
    const cat = data.categories[catIdx];
    if (!cat) return;
    const nextPkgs = cat.packages.map((pkg, i) =>
      i === pkgIdx ? { ...pkg, ...patch } : pkg
    );
    setCategoryPackages(catIdx, nextPkgs);
  }

  function selectCategory(catIdx: number) {
    setSelectedCatIdx(catIdx);
    setSelectedPkgIdx(0);
    setOpenDrawerIds({});
  }

  function selectPackage(pkgIdx: number, switchToInspector = true) {
    setSelectedPkgIdx(pkgIdx);
    if (switchToInspector) setActiveTab('inspector');
  }

  function addPackageToCategory(catIdx: number) {
    const cat = data.categories[catIdx];
    if (!cat) return;
    const created = createBlankActivityPackageCard(cat.key, cat.packages.length + 1);
    const nextPkgs = [...cat.packages, created];
    setCategoryPackages(catIdx, nextPkgs);
    setSelectedCatIdx(catIdx);
    setSelectedPkgIdx(nextPkgs.length - 1);
    setActiveTab('inspector');
  }

  function duplicatePackage(catIdx: number, pkgIdx: number) {
    const cat = data.categories[catIdx];
    const orig = cat?.packages[pkgIdx];
    if (!cat || !orig) return;
    const copy: HomeActivityPackageCard = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      name: `${orig.name} (Copy)`,
      tags: [...orig.tags],
    };
    const nextPkgs = [
      ...cat.packages.slice(0, pkgIdx + 1),
      copy,
      ...cat.packages.slice(pkgIdx + 1),
    ];
    setCategoryPackages(catIdx, nextPkgs);
    setSelectedPkgIdx(pkgIdx + 1);
  }

  function movePackageWithinCategory(catIdx: number, pkgIdx: number, dir: -1 | 1) {
    const cat = data.categories[catIdx];
    if (!cat) return;
    const target = pkgIdx + dir;
    if (target < 0 || target >= cat.packages.length) return;
    const copy = cat.packages.slice();
    const [moved] = copy.splice(pkgIdx, 1);
    copy.splice(target, 0, moved);
    setCategoryPackages(catIdx, copy);
    if (safeCatIdx === catIdx && safePkgIdx === pkgIdx) {
      setSelectedPkgIdx(target);
    }
  }

  function movePackageToCategory(fromCatIdx: number, pkgIdx: number, toCatIdx: number) {
    if (fromCatIdx === toCatIdx) return;
    const fromCat = data.categories[fromCatIdx];
    const toCat = data.categories[toCatIdx];
    if (!fromCat || !toCat) return;
    const moved = fromCat.packages[pkgIdx];
    if (!moved) return;

    const nextCategories = data.categories.map((cat, idx) => {
      if (idx === fromCatIdx) {
        return { ...cat, packages: cat.packages.filter((_, i) => i !== pkgIdx) };
      }
      if (idx === toCatIdx) {
        return { ...cat, packages: [...cat.packages, moved] };
      }
      return cat;
    });

    commit({ ...data, categories: nextCategories });
    setSelectedCatIdx(toCatIdx);
    setSelectedPkgIdx(toCat.packages.length);
  }

  function removePackage(catIdx: number, pkgIdx: number) {
    const cat = data.categories[catIdx];
    if (!cat) return;
    const nextPkgs = cat.packages.filter((_, i) => i !== pkgIdx);
    setCategoryPackages(catIdx, nextPkgs);
    if (safeCatIdx === catIdx) {
      setSelectedPkgIdx(Math.max(0, Math.min(pkgIdx, nextPkgs.length - 1)));
    }
  }

  function addCategory() {
    const created = createBlankActivityCategory(data.categories.length + 1);
    const nextCats = [...data.categories, created];
    commit({ ...data, categories: nextCats });
    setSelectedCatIdx(nextCats.length - 1);
    setSelectedPkgIdx(0);
    setActiveTab('categories');
  }

  function moveCategory(catIdx: number, dir: -1 | 1) {
    const target = catIdx + dir;
    if (target < 0 || target >= data.categories.length) return;
    const copy = data.categories.slice();
    const [moved] = copy.splice(catIdx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, categories: copy });
    if (safeCatIdx === catIdx) setSelectedCatIdx(target);
  }

  function removeCategory(catIdx: number) {
    if (data.categories.length <= 1) return;
    const nextCats = data.categories.filter((_, i) => i !== catIdx);
    commit({ ...data, categories: nextCats });
    setSelectedCatIdx(Math.max(0, Math.min(catIdx, nextCats.length - 1)));
    setSelectedPkgIdx(0);
  }

  function handleApplyDefaults() {
    commit(cloneDefaultHomeActivityPackagesData(), DEFAULT_ACTIVITY_SUBHEADING);
    setSelectedCatIdx(0);
    setSelectedPkgIdx(0);
    setOpenDrawerIds({});
  }

  function handleAddTag() {
    if (!selectedPkg || safeCatIdx < 0 || safePkgIdx < 0) return;
    const cleaned = newTagText.trim().toUpperCase();
    if (!cleaned) return;
    if (!selectedPkg.tags.includes(cleaned)) {
      updatePackage(safeCatIdx, safePkgIdx, { tags: [...selectedPkg.tags, cleaned] });
    }
    setNewTagText('');
  }

  function handleMediaPick(item: PickableMedia) {
    if (safeCatIdx >= 0 && safePkgIdx >= 0 && selectedPkg) {
      updatePackage(safeCatIdx, safePkgIdx, {
        imageUrl: item.secureUrl,
        imageAlt: item.altText || item.title || selectedPkg.imageAlt || selectedPkg.name,
      });
    }
    setMediaPickerOpen(false);
  }

  function toggleCardDrawer(cardKey: string) {
    setOpenDrawerIds((prev) => ({ ...prev, [cardKey]: !prev[cardKey] }));
  }

  return (
    <div className="home-hero-studio">
      {/* Studio Intro Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Homepage Activity Packages Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#activity-packages</code> on <code>index.html</code> — left category
            selector sidebar, 3-card full-bleed trip showcase with expandable details drawers, and
            synced progress dots. Click any sidebar tab or trip card below to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className={`btn btn-secondary btn-sm${peekDrawers ? ' is-active-toggle' : ''}`}
            onClick={() => setPeekDrawers((v) => !v)}
            title="Preview the dark glassmorphic Trip highlights & details drawer on all visible cards"
          >
            {peekDrawers ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{peekDrawers ? 'Hide Details Drawers' : 'Peek All Drawers'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyDefaults}
            title="Restore the exact 5 categories & 15 packages from index.html and js/activity-packages.js"
          >
            <RotateCcw size={13} /> Load Homepage Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Switch to Standard Grid
            </button>
          )}
        </div>
      </div>

      {/* Live Visual Canvas Mirroring #activity-packages */}
      <div className="home-act-canvas">
        {/* Centered Header & Subtitle Preview */}
        <div
          role="button"
          tabIndex={0}
          className={`home-act-header-preview${activeTab === 'header' ? ' is-selected' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setActiveTab('header');
            }
          }}
          title="Click to edit two-tone section heading and subtitle"
        >
          <h2 className="home-act-preview-title">
            <span>{data.headingLead || DEFAULT_ACTIVITY_HEADING}</span>
            {data.headingHighlight.trim() && (
              <>
                {' '}
                <span className="home-act-title-emerald">{data.headingHighlight}</span>
              </>
            )}
          </h2>
          <p className="home-act-preview-sub">
            {sectionSubheading || DEFAULT_ACTIVITY_SUBHEADING}
          </p>
        </div>

        {/* Two-Column Panel Layout: Left Category Sidebar + Right 3-Card Grid */}
        <div className="home-act-panel-layout">
          {/* Left Category Selector Sidebar */}
          <div className="home-act-sidebar" role="tablist" aria-label="Activity categories">
            {data.categories.map((cat, cIdx) => {
              const isActive = cIdx === safeCatIdx;
              return (
                <button
                  key={`${cat.key}-${cIdx}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`home-act-cat-btn${isActive ? ' active' : ''}`}
                  onClick={() => selectCategory(cIdx)}
                >
                  <span className="home-act-cat-icon">
                    <ActivityCategorySvg icon={cat.icon} />
                  </span>
                  <span className="home-act-cat-label">{cat.label || `Category #${cIdx + 1}`}</span>
                  <span className="home-act-cat-count">{cat.packages.length}</span>
                </button>
              );
            })}
            <button
              type="button"
              className="home-act-cat-add-btn"
              onClick={addCategory}
              title="Add a new activity category tab to the sidebar"
            >
              <Plus size={14} />
              <span>Add Category</span>
            </button>
          </div>

          {/* Right 3-Card Showcase + Progress Dots */}
          <div className="home-act-showcase-col">
            <div className="home-act-showcase-bar">
              <div className="home-act-showcase-meta">
                <span className="home-act-active-cat-pill">
                  {activeCategory?.label || 'Category'}
                </span>
                <span className="home-act-showcase-count">
                  {activePackages.length} {activePackages.length === 1 ? 'package' : 'packages'}
                  {activePackages.length === 3 ? ' (3-card showcase)' : ''}
                </span>
              </div>
              {safeCatIdx >= 0 && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => addPackageToCategory(safeCatIdx)}
                >
                  <Plus size={13} /> Add Package
                </button>
              )}
            </div>

            {activePackages.length === 0 ? (
              <div className="home-act-empty-grid">
                No packages in <strong>{activeCategory?.label || 'this category'}</strong> yet.
                {safeCatIdx >= 0 && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ marginLeft: 10 }}
                    onClick={() => addPackageToCategory(safeCatIdx)}
                  >
                    <Plus size={13} /> Add First Package
                  </button>
                )}
              </div>
            ) : (
              <div className="home-act-cards-grid">
                {activePackages.map((pkg, pIdx) => {
                  const isSelected = pIdx === safePkgIdx;
                  const cardKey = `${activeCategory?.key || 'cat'}-${pkg.id}-${pIdx}`;
                  const drawerOpen = peekDrawers || Boolean(openDrawerIds[cardKey]);
                  const imgSrc = resolvePreviewUrl(pkg.imageUrl);
                  return (
                    <article
                      key={cardKey}
                      role="button"
                      tabIndex={0}
                      className={`home-act-trip-card${isSelected ? ' is-selected' : ''}${drawerOpen ? ' is-details-open' : ''}`}
                      onClick={() => selectPackage(pIdx)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          selectPackage(pIdx);
                        }
                      }}
                      title={`Click to edit ${pkg.name || `Package #${pIdx + 1}`}`}
                    >
                      {imgSrc ? (
                        <img
                          className="home-act-card-bg"
                          src={imgSrc}
                          alt={pkg.imageAlt || pkg.name}
                          loading="lazy"
                        />
                      ) : (
                        <div className="home-act-card-bg-placeholder" />
                      )}
                      <div className="home-act-card-scrim" aria-hidden="true" />

                      {/* Top Bar: White Duration Pill + Editing Badge */}
                      <div className="home-act-card-top">
                        <span className="home-act-duration-pill">
                          <Clock size={12} />
                          <span>{pkg.duration || '7 Days'}</span>
                        </span>
                        {isSelected && <span className="home-act-editing-pill">Editing</span>}
                      </div>

                      {/* Expandable Glassmorphic Details Drawer */}
                      <div className="home-act-card-drawer" aria-hidden={!drawerOpen}>
                        <div className="home-act-drawer-stack">
                          <div className="home-act-drawer-head">
                            <div>
                              <div className="home-act-drawer-title">
                                {pkg.name || 'Untitled Package'}
                              </div>
                              <div className="home-act-drawer-sub">
                                {pkg.region || 'Nepal Himalaya'}
                              </div>
                            </div>
                            <button
                              type="button"
                              className="home-act-drawer-close"
                              aria-label="Close trip details preview"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (peekDrawers) setPeekDrawers(false);
                                setOpenDrawerIds((prev) => ({ ...prev, [cardKey]: false }));
                              }}
                            >
                              <X size={12} />
                            </button>
                          </div>

                          {pkg.tags.length > 0 && (
                            <div className="home-act-drawer-tags">
                              {pkg.tags.slice(0, 3).map((tag, tIdx) => (
                                <span key={tIdx} className="home-act-drawer-tag">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="home-act-drawer-stats">
                            {pkg.altitude && (
                              <span>
                                Max: <strong>{pkg.altitude}</strong>
                              </span>
                            )}
                            {pkg.altitude && <span>•</span>}
                            <span>
                              Level: <strong>{formatDifficultyLabel(pkg.difficulty)}</strong>
                            </span>
                            <span>•</span>
                            <span>
                              Duration: <strong>{pkg.duration || '—'}</strong>
                            </span>
                          </div>

                          <p className="home-act-drawer-summary">
                            {pkg.summary || 'Add trip summary shown inside the details drawer…'}
                          </p>
                        </div>

                        <div className="home-act-drawer-footer">
                          <span className="home-act-drawer-trust">
                            ✓ {pkg.badge || 'Licensed Local Operator'}
                          </span>
                          <span className="home-act-drawer-link">
                            {pkg.detailsLinkLabel || 'View Details →'}
                          </span>
                        </div>
                      </div>

                      {/* Card Front Body */}
                      <div className="home-act-card-body">
                        <div className="home-act-card-subregion">
                          <MapPin size={11} />
                          <span>{pkg.region || 'Nepal Himalaya'}</span>
                        </div>
                        <h3 className="home-act-card-title">
                          {pkg.name || 'Untitled Package'}
                        </h3>
                        <div className="home-act-card-rating">
                          <span className="home-act-stars" aria-hidden="true">
                            {[0, 1, 2, 3, 4].map((s) => (
                              <Star key={s} size={12} fill="#F59E0B" stroke="none" />
                            ))}
                          </span>
                          <span>
                            {pkg.rating || '5.0'} ·{' '}
                            {pkg.reviews > 0 ? `${pkg.reviews} reviews` : 'Verified'}
                          </span>
                        </div>

                        <button
                          type="button"
                          className="home-act-details-trigger"
                          aria-expanded={drawerOpen}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCardDrawer(cardKey);
                          }}
                        >
                          <span>{drawerOpen ? 'Hide details' : 'Trip highlights & details'}</span>
                          <span className="home-act-plus-circle">
                            <Plus size={12} />
                          </span>
                        </button>

                        <div className="home-act-card-footer">
                          <div className="home-act-price-wrap">
                            <span className="home-act-price-label">Starting from</span>
                            <span className="home-act-price-val">{pkg.price || '$995'}</span>
                          </div>
                          <span className="home-act-cta-pill">
                            {pkg.ctaLabel || 'Inquire Now'}
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Bottom Progress Indicator Bar */}
            {data.showProgressDots && data.categories.length > 0 && (
              <div className="home-act-progress-bar" aria-label="Category progress indicator">
                {data.categories.map((cat, cIdx) => (
                  <button
                    key={`${cat.key}-dot-${cIdx}`}
                    type="button"
                    aria-label={`Switch to ${cat.label}`}
                    className={`home-act-progress-dot${cIdx === safeCatIdx ? ' active' : ''}`}
                    onClick={() => selectCategory(cIdx)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="home-hero-tabs" role="tablist" aria-label="Activity packages editor tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'inspector'}
          className={`home-hero-tab${activeTab === 'inspector' ? ' active' : ''}`}
          onClick={() => setActiveTab('inspector')}
        >
          <Package size={14} />
          <span>1. Selected Package{selectedPkg?.name ? `: ${selectedPkg.name}` : ''}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'packages'}
          className={`home-hero-tab${activeTab === 'packages' ? ' active' : ''}`}
          onClick={() => setActiveTab('packages')}
        >
          <Layers size={14} />
          <span>2. {activeCategory?.label || 'Category'} Packages</span>
          <span className="home-hero-tab-count">{activePackages.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'categories'}
          className={`home-hero-tab${activeTab === 'categories' ? ' active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          <FolderKanban size={14} />
          <span>3. Sidebar Categories</span>
          <span className="home-hero-tab-count">{data.categories.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'header'}
          className={`home-hero-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          <Type size={14} />
          <span>4. Header &amp; Layout</span>
          <span className="home-hero-tab-count">{totalPackages}</span>
        </button>
      </div>

      {/* Tab 1: Selected Package Inspector */}
      {activeTab === 'inspector' && (
        <div className="home-hero-panel">
          {!selectedPkg || safeCatIdx < 0 || safePkgIdx < 0 ? (
            <div className="nht-empty-state" style={{ padding: '24px 16px' }}>
              No package selected in this category. Add a package to start editing.
            </div>
          ) : (
            <>
              <div className="home-hero-panel-head">
                <div>
                  <h3 className="home-hero-panel-title">
                    Editing {activeCategory?.label} · Card #{safePkgIdx + 1}:{' '}
                    {selectedPkg.name || 'Untitled Package'}
                  </h3>
                  <p className="home-hero-panel-sub">
                    Updates both the full-bleed card front and the expandable glassmorphic details
                    drawer in real time.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safePkgIdx === 0}
                    onClick={() => movePackageWithinCategory(safeCatIdx, safePkgIdx, -1)}
                    title="Move card left"
                  >
                    <ArrowLeft size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safePkgIdx === activePackages.length - 1}
                    onClick={() => movePackageWithinCategory(safeCatIdx, safePkgIdx, 1)}
                    title="Move card right"
                  >
                    <ArrowRight size={13} />
                  </button>
                  {data.categories.length > 1 && (
                    <select
                      aria-label="Move package to another category"
                      value={safeCatIdx}
                      onChange={(e) =>
                        movePackageToCategory(safeCatIdx, safePkgIdx, Number(e.target.value))
                      }
                      style={{
                        padding: '5px 8px',
                        borderRadius: 8,
                        border: '1px solid var(--nht-border)',
                        fontSize: '0.8rem',
                        background: '#ffffff',
                      }}
                    >
                      {data.categories.map((cat, idx) => (
                        <option key={cat.key} value={idx}>
                          {idx === safeCatIdx ? `Category: ${cat.label}` : `Move → ${cat.label}`}
                        </option>
                      ))}
                    </select>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => duplicatePackage(safeCatIdx, safePkgIdx)}
                  >
                    <Copy size={13} /> Duplicate
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removePackage(safeCatIdx, safePkgIdx)}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </div>

              {/* Subcard A: Card Front */}
              <div className="home-hero-subcard">
                <div className="home-hero-subcard-head">
                  <strong>Card Front (Photo, Duration Pill, Title, Rating, Price &amp; CTA)</strong>
                </div>

                <div className="form-field">
                  <label>Full-Bleed Cover Photo</label>
                  <div className="nht-img-field-row">
                    {selectedPkg.imageUrl && (
                      <img
                        src={resolvePreviewUrl(selectedPkg.imageUrl)}
                        alt={selectedPkg.imageAlt || selectedPkg.name}
                        className="nht-img-preview"
                      />
                    )}
                    <input
                      style={{ flex: '1 1 240px' }}
                      value={selectedPkg.imageUrl}
                      onChange={(e) =>
                        updatePackage(safeCatIdx, safePkgIdx, { imageUrl: e.target.value })
                      }
                      placeholder="images/treks/everest-base-camp/..."
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setMediaPickerOpen(true)}
                    >
                      <ImagePlus size={14} /> Choose Photo
                    </button>
                  </div>
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Package Title</label>
                    <input
                      value={selectedPkg.name}
                      onChange={(e) =>
                        updatePackage(safeCatIdx, safePkgIdx, { name: e.target.value })
                      }
                      placeholder="Everest Base Camp Trek"
                    />
                  </div>
                  <div className="form-field">
                    <label>Subregion / Location Pin</label>
                    <input
                      value={selectedPkg.region}
                      onChange={(e) =>
                        updatePackage(safeCatIdx, safePkgIdx, { region: e.target.value })
                      }
                      placeholder="Khumbu Region, Nepal"
                    />
                  </div>
                  <div className="form-field">
                    <label>Duration Pill (Top-Left)</label>
                    <input
                      value={selectedPkg.duration}
                      onChange={(e) =>
                        updatePackage(safeCatIdx, safePkgIdx, { duration: e.target.value })
                      }
                      placeholder="16 Days"
                    />
                  </div>
                  <div className="form-field">
                    <label>Starting Price</label>
                    <input
                      value={selectedPkg.price}
                      onChange={(e) =>
                        updatePackage(safeCatIdx, safePkgIdx, { price: e.target.value })
                      }
                      placeholder="$1,345"
                    />
                  </div>
                  <div className="form-field">
                    <label>Package Detail URL / Slug</label>
                    <input
                      list="nht-activity-package-routes"
                      value={selectedPkg.url}
                      onChange={(e) =>
                        updatePackage(safeCatIdx, safePkgIdx, { url: e.target.value })
                      }
                      placeholder="treks/everest-base-camp-trek"
                    />
                    <datalist id="nht-activity-package-routes">
                      {ACTIVITY_PACKAGE_ROUTE_SUGGESTIONS.map((route) => (
                        <option key={route} value={route} />
                      ))}
                    </datalist>
                  </div>
                  <div className="form-field">
                    <label>Review Count &amp; Rating</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input
                        style={{ width: 82 }}
                        value={selectedPkg.rating}
                        onChange={(e) =>
                          updatePackage(safeCatIdx, safePkgIdx, { rating: e.target.value })
                        }
                        placeholder="5.0"
                        title="Star rating"
                      />
                      <input
                        type="number"
                        min={0}
                        style={{ flex: 1 }}
                        value={selectedPkg.reviews}
                        onChange={(e) =>
                          updatePackage(safeCatIdx, safePkgIdx, {
                            reviews: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        placeholder="142"
                        title="Verified review count"
                      />
                    </div>
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Primary CTA Button Label</label>
                    <input
                      value={selectedPkg.ctaLabel}
                      onChange={(e) =>
                        updatePackage(safeCatIdx, safePkgIdx, { ctaLabel: e.target.value })
                      }
                      placeholder="Inquire Now"
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Image Alt Text (Accessibility &amp; SEO)</label>
                    <input
                      value={selectedPkg.imageAlt}
                      onChange={(e) =>
                        updatePackage(safeCatIdx, safePkgIdx, { imageAlt: e.target.value })
                      }
                      placeholder="Everest Base Camp Trek Team Celebration"
                    />
                  </div>
                </div>
              </div>

              {/* Subcard B: Expandable Details Drawer */}
              <div className="home-hero-subcard">
                <div className="home-hero-subcard-head">
                  <strong>
                    Expandable Details Drawer (Tags, Max Altitude, Level, Summary &amp; Trust Note)
                  </strong>
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Max Elevation</label>
                    <input
                      value={selectedPkg.altitude}
                      onChange={(e) =>
                        updatePackage(safeCatIdx, safePkgIdx, { altitude: e.target.value })
                      }
                      placeholder="5545 m"
                    />
                  </div>
                  <div className="form-field">
                    <label>Difficulty Level</label>
                    <select
                      value={selectedPkg.difficulty}
                      onChange={(e) =>
                        updatePackage(safeCatIdx, safePkgIdx, {
                          difficulty: e.target.value as ActivityPackageDifficulty,
                        })
                      }
                    >
                      {ACTIVITY_DIFFICULTY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Trust Note (Drawer Footer Left)</label>
                    <input
                      value={selectedPkg.badge}
                      onChange={(e) =>
                        updatePackage(safeCatIdx, safePkgIdx, { badge: e.target.value })
                      }
                      placeholder="Licensed Local Operator"
                    />
                  </div>
                  <div className="form-field">
                    <label>Details Link Label (Drawer Footer Right)</label>
                    <input
                      value={selectedPkg.detailsLinkLabel}
                      onChange={(e) =>
                        updatePackage(safeCatIdx, safePkgIdx, {
                          detailsLinkLabel: e.target.value,
                        })
                      }
                      placeholder="View Details →"
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label>Drawer Tag Pills (Up to 3 uppercase pills)</label>
                  <div className="home-act-tag-editor">
                    {selectedPkg.tags.map((tag, tIdx) => (
                      <span key={`${tag}-${tIdx}`} className="home-act-tag-chip">
                        <span>{tag}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${tag}`}
                          onClick={() =>
                            updatePackage(safeCatIdx, safePkgIdx, {
                              tags: selectedPkg.tags.filter((_, i) => i !== tIdx),
                            })
                          }
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                    <div className="home-act-tag-input-row">
                      <input
                        value={newTagText}
                        onChange={(e) => setNewTagText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddTag();
                          }
                        }}
                        placeholder="Add tag (e.g. HIGH ALTITUDE)"
                      />
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={handleAddTag}
                      >
                        <Plus size={13} /> Add
                      </button>
                    </div>
                  </div>
                </div>

                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Drawer Summary (2–3 lines)</label>
                  <RichTextarea
                    rows={2}
                    value={selectedPkg.summary}
                    onChange={(e) =>
                      updatePackage(safeCatIdx, safePkgIdx, { summary: e.target.value })
                    }
                    placeholder="Trek to the foot of Mt. Everest through Sherpa villages, Tengboche Monastery, and Kala Patthar viewpoint."
                  />
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Tab 2: Active Category Packages List */}
      {activeTab === 'packages' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                {activeCategory?.label || 'Category'} Packages ({activePackages.length})
              </h3>
              <p className="home-hero-panel-sub">
                Reorder, duplicate, or move packages across categories. The live homepage showcases
                3 cards side-by-side per category.
              </p>
            </div>
            {safeCatIdx >= 0 && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => addPackageToCategory(safeCatIdx)}
              >
                <Plus size={14} /> Add Package
              </button>
            )}
          </div>

          {activePackages.length === 0 ? (
            <div className="nht-empty-state" style={{ padding: '20px 14px' }}>
              No packages in this category yet.
            </div>
          ) : (
            <div className="home-act-manage-list">
              {activePackages.map((pkg, idx) => (
                <div key={`${pkg.id}-${idx}`} className="home-act-manage-row">
                  {pkg.imageUrl ? (
                    <img
                      src={resolvePreviewUrl(pkg.imageUrl)}
                      alt={pkg.name}
                      className="home-act-manage-thumb"
                    />
                  ) : (
                    <span className="home-act-manage-thumb home-act-manage-thumb--empty">
                      #{idx + 1}
                    </span>
                  )}
                  <div className="home-act-manage-info">
                    <div className="home-act-manage-title">
                      <span>{pkg.name || 'Untitled Package'}</span>
                      <span className="home-act-mini-badge">{pkg.duration}</span>
                      <span className="home-act-mini-price">{pkg.price}</span>
                    </div>
                    <div className="home-act-manage-sub">
                      {pkg.region || 'No region'} · Max {pkg.altitude || '—'} ·{' '}
                      {formatDifficultyLabel(pkg.difficulty)} · {pkg.reviews} reviews ·{' '}
                      <code>/{pkg.url || '—'}</code>
                    </div>
                  </div>
                  <div className="home-act-manage-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => selectPackage(idx)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Move up"
                      disabled={idx === 0}
                      onClick={() => movePackageWithinCategory(safeCatIdx, idx, -1)}
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Move down"
                      disabled={idx === activePackages.length - 1}
                      onClick={() => movePackageWithinCategory(safeCatIdx, idx, 1)}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Duplicate package"
                      onClick={() => duplicatePackage(safeCatIdx, idx)}
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Delete package"
                      onClick={() => removePackage(safeCatIdx, idx)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Sidebar Categories Manager */}
      {activeTab === 'categories' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                Left Sidebar Activity Categories ({data.categories.length})
              </h3>
              <p className="home-hero-panel-sub">
                Controls the vertical category switcher pills (<code>.act-category-sidebar</code>)
                and synced progress dots underneath the cards.
              </p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={addCategory}>
              <Plus size={14} /> Add Category
            </button>
          </div>

          <div className="home-act-cat-manager-list">
            {data.categories.map((cat, idx) => (
              <div
                key={`${cat.key}-${idx}`}
                className={`home-act-cat-manager-row${idx === safeCatIdx ? ' is-current' : ''}`}
              >
                <div className="home-act-cat-manager-icon">
                  <ActivityCategorySvg icon={cat.icon} />
                </div>
                <div className="home-act-cat-manager-fields">
                  <input
                    value={cat.label}
                    onChange={(e) => updateCategory(idx, { label: e.target.value })}
                    placeholder="Category Label (e.g. Himalayan Trekking)"
                    aria-label={`Category ${idx + 1} label`}
                  />
                  <input
                    value={cat.key}
                    onChange={(e) =>
                      updateCategory(idx, {
                        key: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '-'),
                      })
                    }
                    placeholder="data-act-cat key (e.g. trekking)"
                    aria-label={`Category ${idx + 1} key`}
                    style={{ maxWidth: 160, fontFamily: 'monospace' }}
                  />
                  <select
                    value={cat.icon}
                    onChange={(e) =>
                      updateCategory(idx, { icon: e.target.value as ActivityCategoryIcon })
                    }
                    aria-label={`Category ${idx + 1} icon`}
                  >
                    {ACTIVITY_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="home-act-manage-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      selectCategory(idx);
                      setActiveTab('packages');
                    }}
                  >
                    {cat.packages.length} {cat.packages.length === 1 ? 'Card' : 'Cards'}
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move category up"
                    disabled={idx === 0}
                    onClick={() => moveCategory(idx, -1)}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move category down"
                    disabled={idx === data.categories.length - 1}
                    onClick={() => moveCategory(idx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title={
                      data.categories.length <= 1
                        ? 'At least one category is required'
                        : 'Remove category'
                    }
                    disabled={data.categories.length <= 1}
                    onClick={() => removeCategory(idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Section Header & Layout Options */}
      {activeTab === 'header' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Two-Tone Section Header &amp; Panel Options</h3>
              <p className="home-hero-panel-sub">
                Controls the centered H2 title (dark navy lead + emerald highlight span), lead
                subtitle, and category progress dots.
              </p>
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Heading Lead (Dark Navy Text)</label>
              <input
                value={data.headingLead}
                onChange={(e) => commit({ ...data, headingLead: e.target.value })}
                placeholder="Nepal Trekking Packages &"
              />
            </div>
            <div className="form-field">
              <label>Emerald Highlight Span (.highlight-emerald)</label>
              <input
                value={data.headingHighlight}
                onChange={(e) => commit({ ...data, headingHighlight: e.target.value })}
                placeholder="Himalayan Adventures"
              />
            </div>
          </div>

          <div className="form-field">
            <label>Section Subtitle Paragraph</label>
            <RichTextarea
              rows={3}
              value={sectionSubheading}
              onChange={(e) => commit(data, e.target.value)}
              placeholder="Choose from our curated Himalayan trekking, peak climbing, cultural tours, day hikes, and helicopter activities..."
            />
          </div>

          <label className="home-hero-toggle-label">
            <input
              type="checkbox"
              checked={data.showProgressDots}
              onChange={(e) => commit({ ...data, showProgressDots: e.target.checked })}
            />
            <span>Show synced bottom progress indicator dots (.act-progress-bar-wrapper)</span>
          </label>
        </div>
      )}

      {mediaPickerOpen && (
        <MediaPickerModal
          title="Choose Package Cover Photo"
          onSelect={handleMediaPick}
          onClose={() => setMediaPickerOpen(false)}
        />
      )}
    </div>
  );
}
