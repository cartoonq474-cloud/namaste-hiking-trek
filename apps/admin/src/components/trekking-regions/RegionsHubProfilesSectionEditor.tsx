import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Plus,
  RotateCcw,
  Route,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_REGIONS_HUB_PROFILES_DATA,
  normalizeRegionsHubProfilesData,
  RegionHubIconKey,
  RegionProfileCard,
  RegionsHubProfilesData,
  resolveRegionsHubPreviewUrl,
  serializeRegionsHubProfilesContent,
} from '../../lib/trekkingRegionsPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import {
  REGION_HUB_ICON_OPTIONS,
  RegionsHubIcon,
  RegionsHubSectionEditorBaseProps,
} from './RegionsHubSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type ProfilesTab = 'header' | 'profile_core' | 'profile_specs' | 'profile_treks';

export function RegionsHubProfilesSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: RegionsHubSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<ProfilesTab>('profile_core');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeRegionsHubProfilesData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.regions.length - 1));
  const activeRegion = data.regions[safeIdx];

  function commit(next: RegionsHubProfilesData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeRegionsHubProfilesContent(contentJson, next),
    });
  }

  function update(patch: Partial<RegionsHubProfilesData>) {
    commit({ ...data, ...patch });
  }

  function updateRegion(idx: number, patch: Partial<RegionProfileCard>) {
    update({
      regions: data.regions.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    });
  }

  function moveRegion(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.regions.length) return;
    const copy = [...data.regions];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ regions: copy });
    setSelectedIdx(target);
  }

  function handleMediaPick(item: PickableMedia) {
    if (!activeRegion) return;
    updateRegion(safeIdx, {
      imageUrl: item.secureUrl,
      imageAlt: item.altText || item.title || activeRegion.imageAlt,
    });
    setShowMediaPicker(false);
  }

  const previewImgUrl = activeRegion ? resolveRegionsHubPreviewUrl(activeRegion.imageUrl) : '';

  return (
    <div className="home-hero-studio rhub-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 5 · 12 Detailed Region Profiles Showcase (#explore-regions)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#explore-regions</code> &amp; <code>.templated-region-card</code> on{' '}
            <code>/trekking-regions-nepal</code> — alternating split media/content cards with icon
            badges, 6-stat specification grids, popular trek pills, and hub CTA buttons.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_REGIONS_HUB_PROFILES_DATA,
                regions: DEFAULT_REGIONS_HUB_PROFILES_DATA.regions.map((r) => ({
                  ...r,
                  specs: r.specs.map((s) => ({ ...s })),
                  treks: r.treks.map((t) => ({ ...t })),
                  actions: r.actions.map((a) => ({ ...a })),
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load All 12 Regions
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Grid
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="rhub-white-canvas">
        <div
          role="button"
          tabIndex={0}
          className={`rhub-section-head-preview rhub-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h4>{data.heading}</h4>
          <p>{data.subheading}</p>
        </div>

        {/* Region Card Selector Strip */}
        <div className="rhub-pill-selector-row" style={{ marginBottom: 14 }}>
          {data.regions.map((reg, idx) => (
            <button
              key={`${reg.anchorId}-${idx}`}
              type="button"
              className={`rhub-selector-pill${safeIdx === idx ? ' active' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <RegionsHubIcon icon={reg.icon} size={13} />
              <span>{reg.title.replace(/^\d+\.\s*/, '')}</span>
            </button>
          ))}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const nextNum = data.regions.length + 1;
              const next: RegionProfileCard = {
                anchorId: `region-${nextNum}`,
                title: `${nextNum}. New Trekking Region`,
                icon: 'mountain',
                mediaPosition: nextNum % 2 === 1 ? 'left' : 'right',
                imageUrl: 'images/hero-himalayas.jpg',
                imageAlt: 'New Himalayan Region',
                description: 'Describe this region’s alpine character, culture, and highlights.',
                specs: [
                  { icon: 'trending_up', label: 'Highest Point', value: '5,000 m' },
                  { icon: 'calendar', label: 'Best Seasons', value: 'Mar–May & Sep–Nov' },
                ],
                treksLabel: 'Popular Treks:',
                treks: [{ label: 'Signature Trek (12 Days)', href: 'nepal-trekking-packages' }],
                actions: [
                  { label: 'Explore Region Hub →', href: 'trekking-regions-nepal', variant: 'primary' },
                ],
              };
              update({ regions: [...data.regions, next] });
              setSelectedIdx(data.regions.length);
              setActiveTab('profile_core');
            }}
          >
            <Plus size={13} /> Add Region
          </button>
        </div>

        {/* Active Region Split-Card Live Preview */}
        {activeRegion && (
          <div
            className={`rhub-profile-card-preview${
              activeRegion.mediaPosition === 'right' ? ' is-media-right' : ''
            }`}
          >
            <div className="rhub-profile-media-preview">
              {previewImgUrl ? (
                <img src={previewImgUrl} alt={activeRegion.imageAlt || activeRegion.title} />
              ) : (
                <div className="rhub-profile-media-placeholder">No region photo selected</div>
              )}
              <span className="rhub-profile-anchor-tag">#{activeRegion.anchorId}</span>
            </div>

            <div className="rhub-profile-content-preview">
              <div
                role="button"
                tabIndex={0}
                className={`rhub-zone${activeTab === 'profile_core' ? ' is-active' : ''}`}
                style={{ padding: 6 }}
                onClick={() => setActiveTab('profile_core')}
                onKeyDown={(e) => e.key === 'Enter' && setActiveTab('profile_core')}
              >
                <div className="rhub-profile-title-row">
                  <span className="rhub-profile-icon-box">
                    <RegionsHubIcon icon={activeRegion.icon} size={18} />
                  </span>
                  <h5>{activeRegion.title}</h5>
                </div>
                <p className="rhub-profile-desc">{activeRegion.description}</p>
              </div>

              {activeRegion.specs.length > 0 && (
                <div
                  role="button"
                  tabIndex={0}
                  className={`rhub-profile-specs-grid rhub-zone${activeTab === 'profile_specs' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('profile_specs')}
                  onKeyDown={(e) => e.key === 'Enter' && setActiveTab('profile_specs')}
                >
                  {activeRegion.specs.map((spec, sIdx) => (
                    <div key={sIdx} className="rhub-profile-spec-item">
                      <span className="rhub-profile-spec-label">
                        <RegionsHubIcon icon={spec.icon} size={12} />
                        <span>{spec.label}</span>
                      </span>
                      <span className="rhub-profile-spec-val">{spec.value}</span>
                    </div>
                  ))}
                </div>
              )}

              <div
                role="button"
                tabIndex={0}
                className={`rhub-zone${activeTab === 'profile_treks' ? ' is-active' : ''}`}
                style={{ padding: 6 }}
                onClick={() => setActiveTab('profile_treks')}
                onKeyDown={(e) => e.key === 'Enter' && setActiveTab('profile_treks')}
              >
                <div className="rhub-profile-treks-label">
                  <Route size={13} />
                  <span>{activeRegion.treksLabel}</span>
                </div>
                <div className="rhub-profile-treks-pills">
                  {activeRegion.treks.map((t, tIdx) => (
                    <span key={tIdx} className="rhub-trek-pill">
                      {t.label}
                    </span>
                  ))}
                </div>
                <div className="rhub-profile-actions-row">
                  {activeRegion.actions.map((act, aIdx) => (
                    <span
                      key={aIdx}
                      className={
                        act.variant === 'secondary'
                          ? 'rhub-btn-secondary-preview'
                          : 'rhub-btn-primary-preview rhub-btn-primary-preview--sm'
                      }
                    >
                      {act.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Header
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'profile_core' ? ' active' : ''}`}
          onClick={() => setActiveTab('profile_core')}
        >
          Region Details &amp; Photo
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'profile_specs' ? ' active' : ''}`}
          onClick={() => setActiveTab('profile_specs')}
        >
          Specs Grid ({activeRegion?.specs.length || 0})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'profile_treks' ? ' active' : ''}`}
          onClick={() => setActiveTab('profile_treks')}
        >
          Popular Treks &amp; CTAs ({activeRegion?.treks.length || 0})
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Section Subtitle</label>
            <RichTextarea
              rows={3}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'profile_core' && activeRegion && (
        <div className="about-studio-panel">
          <div className="nht-repeat-item">
            <div className="nht-repeat-item-head">
              <span>
                Region #{safeIdx + 1} of {data.regions.length}: <strong>{activeRegion.title}</strong>
              </span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={safeIdx === 0}
                  onClick={() => moveRegion(safeIdx, -1)}
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={safeIdx === data.regions.length - 1}
                  onClick={() => moveRegion(safeIdx, 1)}
                >
                  <ArrowDown size={13} />
                </button>
                {data.regions.length > 1 && (
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() => {
                      update({ regions: data.regions.filter((_, i) => i !== safeIdx) });
                      setSelectedIdx(Math.max(0, safeIdx - 1));
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>

            <div className="cms-form-grid">
              <div className="form-field">
                <label>Card Title</label>
                <input
                  value={activeRegion.title}
                  onChange={(e) => updateRegion(safeIdx, { title: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Anchor ID (used by Range Explorer &amp; Quick Finder)</label>
                <input
                  value={activeRegion.anchorId}
                  onChange={(e) => updateRegion(safeIdx, { anchorId: e.target.value })}
                  placeholder="everest"
                />
              </div>
              <div className="form-field">
                <label>Region Title Icon</label>
                <select
                  value={activeRegion.icon}
                  onChange={(e) =>
                    updateRegion(safeIdx, { icon: e.target.value as RegionHubIconKey })
                  }
                >
                  {REGION_HUB_ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>Split Photo Position</label>
                <select
                  value={activeRegion.mediaPosition}
                  onChange={(e) =>
                    updateRegion(safeIdx, {
                      mediaPosition: e.target.value as 'left' | 'right',
                    })
                  }
                >
                  <option value="left">Photo Left · Content Right (46% / 54%)</option>
                  <option value="right">Content Left · Photo Right (54% / 46%)</option>
                </select>
              </div>
            </div>

            <div className="form-field">
              <label>Region Narrative Description</label>
              <RichTextarea
                rows={3}
                value={activeRegion.description}
                onChange={(e) => updateRegion(safeIdx, { description: e.target.value })}
              />
            </div>

            <div className="cms-form-grid" style={{ marginBottom: 0 }}>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Region Photo URL</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    value={activeRegion.imageUrl}
                    onChange={(e) => updateRegion(safeIdx, { imageUrl: e.target.value })}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setShowMediaPicker(true)}
                  >
                    <ImagePlus size={14} /> Pick
                  </button>
                </div>
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Photo Alt Text</label>
                <input
                  value={activeRegion.imageAlt}
                  onChange={(e) => updateRegion(safeIdx, { imageAlt: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'profile_specs' && activeRegion && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {activeRegion.specs.map((spec, sIdx) => (
              <div key={sIdx} className="rhub-inline-edit-row rhub-inline-edit-row--3">
                <select
                  value={spec.icon}
                  onChange={(e) =>
                    updateRegion(safeIdx, {
                      specs: activeRegion.specs.map((s, i) =>
                        i === sIdx ? { ...s, icon: e.target.value as RegionHubIconKey } : s
                      ),
                    })
                  }
                >
                  {REGION_HUB_ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <input
                  value={spec.label}
                  placeholder="Highest Point"
                  onChange={(e) =>
                    updateRegion(safeIdx, {
                      specs: activeRegion.specs.map((s, i) =>
                        i === sIdx ? { ...s, label: e.target.value } : s
                      ),
                    })
                  }
                />
                <input
                  value={spec.value}
                  placeholder="Kala Patthar (5,545 m)"
                  onChange={(e) =>
                    updateRegion(safeIdx, {
                      specs: activeRegion.specs.map((s, i) =>
                        i === sIdx ? { ...s, value: e.target.value } : s
                      ),
                    })
                  }
                />
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() =>
                    updateRegion(safeIdx, {
                      specs: activeRegion.specs.filter((_, i) => i !== sIdx),
                    })
                  }
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={() =>
              updateRegion(safeIdx, {
                specs: [
                  ...activeRegion.specs,
                  { icon: 'trending_up', label: 'New Spec', value: 'Value' },
                ],
              })
            }
          >
            <Plus size={13} /> Add Specification Cell
          </button>
        </div>
      )}

      {activeTab === 'profile_treks' && activeRegion && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Popular Treks Strip Label</label>
            <input
              value={activeRegion.treksLabel}
              onChange={(e) => updateRegion(safeIdx, { treksLabel: e.target.value })}
              placeholder="Popular Treks in Everest:"
            />
          </div>

          <div style={{ fontWeight: 700, fontSize: '0.78rem', marginBottom: 6 }}>
            Popular Trek Pills ({activeRegion.treks.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
            {activeRegion.treks.map((trek, tIdx) => (
              <div key={tIdx} className="rhub-inline-edit-row">
                <input
                  value={trek.label}
                  placeholder="Everest Base Camp (14 Days)"
                  onChange={(e) =>
                    updateRegion(safeIdx, {
                      treks: activeRegion.treks.map((t, i) =>
                        i === tIdx ? { ...t, label: e.target.value } : t
                      ),
                    })
                  }
                />
                <input
                  value={trek.href}
                  placeholder="treks/everest-base-camp-trek"
                  onChange={(e) =>
                    updateRegion(safeIdx, {
                      treks: activeRegion.treks.map((t, i) =>
                        i === tIdx ? { ...t, href: e.target.value } : t
                      ),
                    })
                  }
                />
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() =>
                    updateRegion(safeIdx, {
                      treks: activeRegion.treks.filter((_, i) => i !== tIdx),
                    })
                  }
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
            <div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  updateRegion(safeIdx, {
                    treks: [
                      ...activeRegion.treks,
                      { label: 'New Trek Package (10 Days)', href: 'nepal-trekking-packages' },
                    ],
                  })
                }
              >
                <Plus size={13} /> Add Trek Pill
              </button>
            </div>
          </div>

          <div style={{ fontWeight: 700, fontSize: '0.78rem', marginBottom: 6 }}>
            Hub CTA Buttons ({activeRegion.actions.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {activeRegion.actions.map((act, aIdx) => (
              <div key={aIdx} className="rhub-inline-edit-row rhub-inline-edit-row--3">
                <input
                  value={act.label}
                  placeholder="Explore Everest Region Hub →"
                  onChange={(e) =>
                    updateRegion(safeIdx, {
                      actions: activeRegion.actions.map((a, i) =>
                        i === aIdx ? { ...a, label: e.target.value } : a
                      ),
                    })
                  }
                />
                <input
                  value={act.href}
                  placeholder="everest-region-treks"
                  onChange={(e) =>
                    updateRegion(safeIdx, {
                      actions: activeRegion.actions.map((a, i) =>
                        i === aIdx ? { ...a, href: e.target.value } : a
                      ),
                    })
                  }
                />
                <select
                  value={act.variant}
                  onChange={(e) =>
                    updateRegion(safeIdx, {
                      actions: activeRegion.actions.map((a, i) =>
                        i === aIdx
                          ? { ...a, variant: e.target.value as 'primary' | 'secondary' }
                          : a
                      ),
                    })
                  }
                >
                  <option value="primary">Primary Emerald Button</option>
                  <option value="secondary">Secondary Outline Button</option>
                </select>
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() =>
                    updateRegion(safeIdx, {
                      actions: activeRegion.actions.filter((_, i) => i !== aIdx),
                    })
                  }
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
            <div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  updateRegion(safeIdx, {
                    actions: [
                      ...activeRegion.actions,
                      { label: 'Explore Hub →', href: 'trekking-regions-nepal', variant: 'secondary' },
                    ],
                  })
                }
              >
                <Plus size={13} /> Add Action Button
              </button>
            </div>
          </div>
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title="Select Region Profile Photo"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
