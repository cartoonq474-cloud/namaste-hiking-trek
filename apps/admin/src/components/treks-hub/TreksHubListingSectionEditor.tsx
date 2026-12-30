import { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  ExternalLink,
  MapPin,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../lib/api';
import {
  DEFAULT_TREKS_HUB_LISTING_DATA,
  normalizeTreksHubListingData,
  resolveTreksHubPreviewUrl,
  serializeTreksHubListingContent,
  TreksHubListingData,
} from '../../lib/treksHubPresets';
import type { TreksHubSectionEditorBaseProps } from './TreksHubIcons';
import { RichTextarea } from '../ui/RichTextEditor';

interface CmsTrekSummary {
  id: string;
  title: string;
  slug: string;
  durationDays?: number | null;
  priceAmount?: number | string | null;
  currency?: string | null;
  difficulty?: string | null;
  status?: string | null;
  region?: { name?: string | null; slug?: string | null } | null;
  featuredImage?: { secureUrl?: string | null; altText?: string | null } | null;
  coverImageUrl?: string | null;
}

type ListingTab = 'header' | 'cards' | 'empty_state';

function formatTrekPrice(currency?: string | null, amount?: number | string | null): string {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return '$1,345';
  const code = String(currency || 'USD').toUpperCase();
  const prefix = code === 'USD' ? '$' : `${code} `;
  return `${prefix}${Math.round(num).toLocaleString('en-US')}`;
}

export function TreksHubListingSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TreksHubSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<ListingTab>('header');
  const [previewSearch, setPreviewSearch] = useState('');
  const [previewRegion, setPreviewRegion] = useState('all');
  const [showEmptyPreview, setShowEmptyPreview] = useState(false);
  const [cmsTreks, setCmsTreks] = useState<CmsTrekSummary[]>([]);
  const [loadingTreks, setLoadingTreks] = useState(false);

  const data = useMemo(
    () => normalizeTreksHubListingData(contentJson, heading),
    [contentJson, heading]
  );

  useEffect(() => {
    let active = true;
    setLoadingTreks(true);
    apiRequest<CmsTrekSummary[]>('/api/v1/admin/packages?page=1&limit=100')
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setCmsTreks(res.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingTreks(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const publishedTreks = useMemo(
    () => cmsTreks.filter((t) => !t.status || t.status === 'PUBLISHED'),
    [cmsTreks]
  );

  const filteredPreviewTreks = useMemo(() => {
    const q = previewSearch.trim().toLowerCase();
    return publishedTreks
      .filter((t) => {
        if (previewRegion !== 'all') {
          const rSlug = String(t.region?.slug || t.region?.name || '').toLowerCase();
          if (!rSlug.includes(previewRegion)) return false;
        }
        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          String(t.region?.name || '').toLowerCase().includes(q)
        );
      })
      .slice(0, 6);
  }, [publishedTreks, previewSearch, previewRegion]);

  function commit(next: TreksHubListingData) {
    const countLabel = next.totalCountOverride
      ? ` (${next.totalCountOverride})`
      : publishedTreks.length > 0
        ? ` (${publishedTreks.length})`
        : '';
    onChange({
      heading: `${next.headingPrefix}${countLabel}`,
      subheading: next.sortLabel || null,
      contentJson: serializeTreksHubListingContent(contentJson, next),
    });
  }

  function update(patch: Partial<TreksHubListingData>) {
    commit({ ...data, ...patch });
  }

  const displayTotal = data.totalCountOverride || publishedTreks.length || 39;

  return (
    <div className="home-hero-studio thub-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · Treks Grid Listing Studio (#treks-container)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the 3-column <code>.trip-card.trek-item</code> catalog grid on <code>nepal-trekking-packages.html</code> — centered count heading, right-aligned sort label, interactive trip cards with expandable details drawer, empty-filter state banner, and live <code>cms-sync.js</code> feed from your Trek Packages catalog.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <Link to="/packages" className="btn btn-secondary btn-sm">
            <ExternalLink size={13} /> Manage All Trek Packages ({publishedTreks.length || 39})
          </Link>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_TREKS_HUB_LISTING_DATA })}
          >
            <RotateCcw size={13} /> Load Page Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Card Grid
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="about-studio-surface">
        <div
          role="button"
          tabIndex={0}
          className={`thub-listing-header-preview about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <div className="thub-listing-header-spacer">
            {data.enableCmsLiveSync && (
              <span className="blogs-studio-sync-pill">
                <RefreshCw size={11} /> Live CMS Sync
              </span>
            )}
          </div>
          <h3>
            {data.headingPrefix || 'Showing All Available Treks'} ({displayTotal})
          </h3>
          <span className="thub-listing-sort-label">
            {data.sortLabel || 'Sorted by Popularity'}
          </span>
        </div>

        {/* Interactive preview toolbar */}
        <div className="thub-listing-preview-bar">
          <div className="thub-listing-search-wrap">
            <Search size={13} />
            <input
              value={previewSearch}
              onChange={(e) => setPreviewSearch(e.target.value)}
              placeholder="Preview live CMS treks by name..."
            />
          </div>
          <select
            value={previewRegion}
            onChange={(e) => setPreviewRegion(e.target.value)}
            aria-label="Filter preview by region"
          >
            <option value="all">All Regions</option>
            <option value="everest">Everest</option>
            <option value="annapurna">Annapurna</option>
            <option value="langtang">Langtang</option>
            <option value="manaslu">Manaslu</option>
            <option value="mustang">Mustang</option>
          </select>
          <button
            type="button"
            className={`btn btn-sm ${showEmptyPreview ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setShowEmptyPreview((v) => !v);
              setActiveTab('empty_state');
            }}
          >
            {showEmptyPreview ? 'Showing Empty State' : 'Preview Empty State'}
          </button>
        </div>

        {showEmptyPreview ? (
          <div
            role="button"
            tabIndex={0}
            className={`thub-empty-preview about-studio-zone${activeTab === 'empty_state' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('empty_state')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('empty_state')}
          >
            <h4>{data.emptyStateTitle}</h4>
            <p>{data.emptyStateDescription}</p>
            <span className="thub-empty-preview-btn">{data.emptyStateButtonLabel}</span>
          </div>
        ) : (
          <div
            className={`thub-trip-grid${data.columns === 2 ? ' is-2col' : ''}`}
            onClick={() => setActiveTab('cards')}
          >
            {loadingTreks ? (
              <div className="thub-loading-note">Loading live trek packages from CMS…</div>
            ) : filteredPreviewTreks.length > 0 ? (
              filteredPreviewTreks.map((trek) => {
                const img = resolveTreksHubPreviewUrl(
                  trek.featuredImage?.secureUrl ||
                    trek.coverImageUrl ||
                    'images/hero-himalayas.jpg'
                );
                return (
                  <div key={trek.id} className="thub-trip-card">
                    <img
                      src={img}
                      alt={trek.title}
                      className="thub-trip-card-bg"
                    />
                    <div className="thub-trip-card-scrim" />
                    <div className="thub-trip-card-top">
                      <span className="thub-trip-pill">
                        <Clock size={11} />
                        <span>{trek.durationDays || 14} Days</span>
                      </span>
                    </div>
                    <div className="thub-trip-card-body">
                      <div className="thub-trip-subregion">
                        <MapPin size={11} />
                        <span>{trek.region?.name || 'Nepal Himalaya'}</span>
                      </div>
                      <h4>{trek.title}</h4>
                      <div className="thub-trip-rating">
                        <Star size={11} fill="currentColor" />
                        <Star size={11} fill="currentColor" />
                        <Star size={11} fill="currentColor" />
                        <Star size={11} fill="currentColor" />
                        <Star size={11} fill="currentColor" />
                        <span>5.0 · Verified</span>
                      </div>
                      <div className="thub-trip-trigger">
                        <span>{data.cardTriggerLabel}</span>
                        <span className="thub-trip-plus">
                          <Plus size={10} />
                        </span>
                      </div>
                      <div className="thub-trip-footer">
                        <div>
                          <div className="thub-trip-price-lbl">Starting from</div>
                          <div className="thub-trip-price-val">
                            {formatTrekPrice(trek.currency, trek.priceAmount)}
                          </div>
                        </div>
                        <span className="thub-trip-cta">{data.cardCtaLabel}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="thub-loading-note">
                Showing live preview of 39 handcrafted <code>.trip-card</code> items from <code>nepal-trekking-packages.html</code> and Trek Packages CMS.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['header', 'Header & Grid Layout'],
            ['cards', 'Trip Card Labels & Sync'],
            ['empty_state', 'No-Match Empty State'],
          ] as Array<[ListingTab, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`about-studio-tab${activeTab === key ? ' active' : ''}`}
            onClick={() => setActiveTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Grid Heading Prefix</label>
              <input
                value={data.headingPrefix}
                onChange={(e) => update({ headingPrefix: e.target.value })}
                placeholder="Showing All Available Treks"
              />
            </div>
            <div className="form-field">
              <label>Display Count Override (optional)</label>
              <input
                type="number"
                min={1}
                value={data.totalCountOverride ?? ''}
                onChange={(e) =>
                  update({
                    totalCountOverride: e.target.value ? Number(e.target.value) : null,
                  })
                }
                placeholder="39"
              />
            </div>
            <div className="form-field">
              <label>Right-Aligned Sort Label</label>
              <input
                value={data.sortLabel}
                onChange={(e) => update({ sortLabel: e.target.value })}
                placeholder="Sorted by Popularity"
              />
            </div>
            <div className="form-field">
              <label>Desktop Grid Columns</label>
              <select
                value={String(data.columns)}
                onChange={(e) => update({ columns: e.target.value === '2' ? 2 : 3 })}
              >
                <option value="3">3 Columns (Default .grid-3)</option>
                <option value="2">2 Columns (.grid-2)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'cards' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Card CTA Button Text</label>
              <input
                value={data.cardCtaLabel}
                onChange={(e) => update({ cardCtaLabel: e.target.value })}
                placeholder="Inquire Now"
              />
            </div>
            <div className="form-field">
              <label>Drawer Trigger Label</label>
              <input
                value={data.cardTriggerLabel}
                onChange={(e) => update({ cardTriggerLabel: e.target.value })}
                placeholder="Trip highlights & details"
              />
            </div>
            <div className="form-field">
              <label>Drawer Trust Footnote</label>
              <input
                value={data.cardTrustNote}
                onChange={(e) => update({ cardTrustNote: e.target.value })}
                placeholder="✓ Licensed Local Operator"
              />
            </div>
          </div>
          <label className="about-studio-check" style={{ marginTop: 8 }}>
            <input
              type="checkbox"
              checked={data.enableCmsLiveSync}
              onChange={(e) => update({ enableCmsLiveSync: e.target.checked })}
            />
            <span>
              Preserve <code>id=&quot;treks-container&quot;</code> so newly published CMS Trek Packages auto-append via <code>js/cms-sync.js</code>
            </span>
          </label>
        </div>
      )}

      {activeTab === 'empty_state' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Empty Filter State Title</label>
              <input
                value={data.emptyStateTitle}
                onChange={(e) => update({ emptyStateTitle: e.target.value })}
                placeholder="No exact treks matched those filters"
              />
            </div>
            <div className="form-field">
              <label>Reset Button Text</label>
              <input
                value={data.emptyStateButtonLabel}
                onChange={(e) => update({ emptyStateButtonLabel: e.target.value })}
                placeholder="Show All Treks"
              />
            </div>
          </div>
          <div className="form-field">
            <label>Empty Filter State Description</label>
            <RichTextarea
              rows={2}
              value={data.emptyStateDescription}
              onChange={(e) => update({ emptyStateDescription: e.target.value })}
              placeholder="Try resetting filters or contact our team for a custom route."
            />
          </div>
        </div>
      )}
    </div>
  );
}
