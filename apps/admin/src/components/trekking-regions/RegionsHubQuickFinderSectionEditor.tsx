import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_REGIONS_HUB_QUICK_FINDER_DATA,
  normalizeRegionsHubQuickFinderData,
  RegionsHubQuickFinderData,
  serializeRegionsHubQuickFinderContent,
} from '../../lib/trekkingRegionsPresets';
import type { RegionsHubSectionEditorBaseProps } from './RegionsHubSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type FinderTab = 'header' | 'options';

export function RegionsHubQuickFinderSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: RegionsHubSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<FinderTab>('options');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeRegionsHubQuickFinderData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.options.length - 1));
  const activeOption = data.options[safeIdx];

  function commit(next: RegionsHubQuickFinderData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeRegionsHubQuickFinderContent(contentJson, next),
    });
  }

  function update(patch: Partial<RegionsHubQuickFinderData>) {
    commit({ ...data, ...patch });
  }

  function moveOption(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.options.length) return;
    const copy = [...data.options];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ options: copy });
    setSelectedIdx(target);
  }

  return (
    <div className="home-hero-studio rhub-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · Quick Region Finder Priority Grid</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.quick-finder-grid</code> on <code>/trekking-regions-nepal</code> — 9
            trip-priority matcher cards with muted sub-labels, bold navy priorities, and emerald
            region jump pills. Click any card to edit it directly.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_REGIONS_HUB_QUICK_FINDER_DATA,
                options: DEFAULT_REGIONS_HUB_QUICK_FINDER_DATA.options.map((o) => ({ ...o })),
              })
            }
          >
            <RotateCcw size={13} /> Load 9 Default Priorities
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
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

        <div className="rhub-finder-grid">
          {data.options.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              className={`rhub-finder-card${activeTab === 'options' && safeIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedIdx(idx);
                setActiveTab('options');
              }}
            >
              <div className="rhub-finder-card-copy">
                <span className="rhub-finder-sub">{opt.subLabel || 'Looking for...'}</span>
                <span className="rhub-finder-main">{opt.title || 'Trip Priority'}</span>
              </div>
              <span className="rhub-finder-pill">{opt.targetLabel || '→ Region'}</span>
            </button>
          ))}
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
          className={`about-studio-tab${activeTab === 'options' ? ' active' : ''}`}
          onClick={() => setActiveTab('options')}
        >
          Priority Cards ({data.options.length})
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
              rows={2}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'options' && (
        <div className="about-studio-panel">
          {activeOption && (
            <div className="nht-repeat-item">
              <div className="nht-repeat-item-head">
                <span>
                  Editing Priority Card #{safeIdx + 1}: <strong>{activeOption.title}</strong>
                </span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === 0}
                    onClick={() => moveOption(safeIdx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === data.options.length - 1}
                    onClick={() => moveOption(safeIdx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() => {
                      const next = data.options.filter((_, i) => i !== safeIdx);
                      update({ options: next });
                      setSelectedIdx(Math.max(0, safeIdx - 1));
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Eyebrow Sub-Label</label>
                  <input
                    value={activeOption.subLabel}
                    onChange={(e) =>
                      update({
                        options: data.options.map((o, i) =>
                          i === safeIdx ? { ...o, subLabel: e.target.value } : o
                        ),
                      })
                    }
                    placeholder="Looking for..."
                  />
                </div>
                <div className="form-field">
                  <label>Main Trip Priority</label>
                  <input
                    value={activeOption.title}
                    onChange={(e) =>
                      update({
                        options: data.options.map((o, i) =>
                          i === safeIdx ? { ...o, title: e.target.value } : o
                        ),
                      })
                    }
                    placeholder="Iconic Himalayan Views"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Target Pill Label</label>
                  <input
                    value={activeOption.targetLabel}
                    onChange={(e) =>
                      update({
                        options: data.options.map((o, i) =>
                          i === safeIdx ? { ...o, targetLabel: e.target.value } : o
                        ),
                      })
                    }
                    placeholder="→ Everest"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Anchor / Destination URL</label>
                  <input
                    value={activeOption.href}
                    onChange={(e) =>
                      update({
                        options: data.options.map((o, i) =>
                          i === safeIdx ? { ...o, href: e.target.value } : o
                        ),
                      })
                    }
                    placeholder="#everest"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={() => {
              const next = [
                ...data.options,
                {
                  subLabel: 'Looking for...',
                  title: 'New Trekking Priority',
                  targetLabel: '→ Region',
                  href: '#explore-regions',
                },
              ];
              update({ options: next });
              setSelectedIdx(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Priority Card
          </button>
        </div>
      )}
    </div>
  );
}
