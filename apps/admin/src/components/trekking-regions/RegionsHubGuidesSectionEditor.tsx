import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_REGIONS_HUB_GUIDES_DATA,
  normalizeRegionsHubGuidesData,
  RegionsHubGuidesData,
  resolveRegionsHubPreviewUrl,
  serializeRegionsHubGuidesContent,
} from '../../lib/trekkingRegionsPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { RegionsHubSectionEditorBaseProps } from './RegionsHubSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type GuidesTab = 'header' | 'guides';

export function RegionsHubGuidesSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: RegionsHubSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<GuidesTab>('guides');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeRegionsHubGuidesData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.guides.length - 1));
  const activeGuide = data.guides[safeIdx];

  function commit(next: RegionsHubGuidesData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading || null,
      contentJson: serializeRegionsHubGuidesContent(contentJson, next),
    });
  }

  function update(patch: Partial<RegionsHubGuidesData>) {
    commit({ ...data, ...patch });
  }

  function moveGuide(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.guides.length) return;
    const copy = [...data.guides];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ guides: copy });
    setSelectedIdx(target);
  }

  function handleMediaPick(item: PickableMedia) {
    if (!activeGuide) return;
    update({
      guides: data.guides.map((g, i) =>
        i === safeIdx
          ? { ...g, avatarUrl: item.secureUrl, avatarAlt: item.altText || g.name }
          : g
      ),
    });
    setShowMediaPicker(false);
  }

  return (
    <div className="home-hero-studio rhub-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 8 · What Our Guides Say About Each Region</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.hub-guides-grid</code> on <code>/trekking-regions-nepal</code> — 3
            authentic Kathmandu leadership &amp; senior guide quote cards with circular
            emerald-ringed portraits. Click any guide card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_REGIONS_HUB_GUIDES_DATA,
                guides: DEFAULT_REGIONS_HUB_GUIDES_DATA.guides.map((g) => ({ ...g })),
              })
            }
          >
            <RotateCcw size={13} /> Load 3 Default Guides
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Team Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="rhub-snow-canvas">
        <div
          role="button"
          tabIndex={0}
          className={`rhub-section-head-preview rhub-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h4>{data.heading}</h4>
          {data.subheading && <p>{data.subheading}</p>}
        </div>

        <div className="rhub-guides-grid">
          {data.guides.map((guide, idx) => {
            const avatarSrc = resolveRegionsHubPreviewUrl(guide.avatarUrl);
            return (
              <button
                key={idx}
                type="button"
                className={`rhub-guide-card${activeTab === 'guides' && safeIdx === idx ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedIdx(idx);
                  setActiveTab('guides');
                }}
              >
                <div className="rhub-guide-header">
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt={guide.avatarAlt || guide.name}
                      className="rhub-guide-avatar"
                    />
                  ) : (
                    <div className="rhub-guide-avatar rhub-guide-avatar--empty">
                      {(guide.name || 'G').charAt(0)}
                    </div>
                  )}
                  <div style={{ textAlign: 'left' }}>
                    <span className="rhub-guide-name">{guide.name || 'Guide Name'}</span>
                    <span className="rhub-guide-role">{guide.role}</span>
                  </div>
                </div>
                <p className="rhub-guide-quote">{guide.quote}</p>
              </button>
            );
          })}
        </div>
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
          className={`about-studio-tab${activeTab === 'guides' ? ' active' : ''}`}
          onClick={() => setActiveTab('guides')}
        >
          Guide Quotes ({data.guides.length})
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Optional Subtitle</label>
            <input
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
              placeholder="Leave blank to match live page layout"
            />
          </div>
        </div>
      )}

      {activeTab === 'guides' && (
        <div className="about-studio-panel">
          {activeGuide && (
            <div className="nht-repeat-item">
              <div className="nht-repeat-item-head">
                <span>
                  Editing Guide #{safeIdx + 1}: <strong>{activeGuide.name}</strong>
                </span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === 0}
                    onClick={() => moveGuide(safeIdx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === data.guides.length - 1}
                    onClick={() => moveGuide(safeIdx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  {data.guides.length > 1 && (
                    <button
                      type="button"
                      className="nht-icon-btn"
                      onClick={() => {
                        update({ guides: data.guides.filter((_, i) => i !== safeIdx) });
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
                  <label>Guide Full Name</label>
                  <input
                    value={activeGuide.name}
                    onChange={(e) =>
                      update({
                        guides: data.guides.map((g, i) =>
                          i === safeIdx ? { ...g, name: e.target.value } : g
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Role &amp; Years of Experience</label>
                  <input
                    value={activeGuide.role}
                    onChange={(e) =>
                      update({
                        guides: data.guides.map((g, i) =>
                          i === safeIdx ? { ...g, role: e.target.value } : g
                        ),
                      })
                    }
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Portrait Avatar URL</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    value={activeGuide.avatarUrl}
                    onChange={(e) =>
                      update({
                        guides: data.guides.map((g, i) =>
                          i === safeIdx ? { ...g, avatarUrl: e.target.value } : g
                        ),
                      })
                    }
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
                <label>First-Person Trail Perspective Quote</label>
                <RichTextarea
                  rows={3}
                  value={activeGuide.quote}
                  onChange={(e) =>
                    update({
                      guides: data.guides.map((g, i) =>
                        i === safeIdx ? { ...g, quote: e.target.value } : g
                      ),
                    })
                  }
                />
              </div>
            </div>
          )}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={() => {
              const next = [
                ...data.guides,
                {
                  name: 'New Mountain Guide',
                  role: 'Licensed Trekking Guide (10+ Years)',
                  avatarUrl: 'images/team/lal-gurung.avif',
                  avatarAlt: 'Mountain Guide',
                  quote: '"Share an authentic field insight about Nepal trekking regions."',
                },
              ];
              update({ guides: next });
              setSelectedIdx(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Guide Perspective
          </button>
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title="Select Guide Portrait"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
