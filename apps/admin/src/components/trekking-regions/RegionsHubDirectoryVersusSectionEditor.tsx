import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_REGIONS_HUB_DIRECTORY_VERSUS_DATA,
  normalizeRegionsHubDirectoryVersusData,
  RegionsHubDirectoryVersusData,
  serializeRegionsHubDirectoryVersusContent,
} from '../../lib/trekkingRegionsPresets';
import type { RegionsHubSectionEditorBaseProps } from './RegionsHubSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type DirVersusTab = 'directory' | 'versus';

export function RegionsHubDirectoryVersusSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: RegionsHubSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<DirVersusTab>('directory');
  const [selectedColIdx, setSelectedColIdx] = useState(0);
  const [selectedSideIdx, setSelectedSideIdx] = useState(0);

  const data = useMemo(
    () => normalizeRegionsHubDirectoryVersusData(contentJson, heading),
    [contentJson, heading]
  );

  const safeColIdx = Math.min(selectedColIdx, Math.max(0, data.directoryColumns.length - 1));
  const safeSideIdx = Math.min(selectedSideIdx, Math.max(0, data.versusSides.length - 1));
  const activeCol = data.directoryColumns[safeColIdx];
  const activeSide = data.versusSides[safeSideIdx];

  function commit(next: RegionsHubDirectoryVersusData) {
    onChange({
      heading: next.directoryHeading,
      subheading: null,
      contentJson: serializeRegionsHubDirectoryVersusContent(contentJson, next),
    });
  }

  function update(patch: Partial<RegionsHubDirectoryVersusData>) {
    commit({ ...data, ...patch });
  }

  return (
    <div className="home-hero-studio rhub-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 7 · Trekking Routes Directory &amp; Everest vs Annapurna</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.hub-directory-grid</code> and <code>.hub-versus-box</code> on{' '}
            <code>/trekking-regions-nepal</code> — 4 regional route index columns paired with the
            emerald side-by-side Everest vs Annapurna decision card.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_REGIONS_HUB_DIRECTORY_VERSUS_DATA,
                directoryColumns: DEFAULT_REGIONS_HUB_DIRECTORY_VERSUS_DATA.directoryColumns.map(
                  (c) => ({ ...c, links: c.links.map((l) => ({ ...l })) })
                ),
                versusSides: DEFAULT_REGIONS_HUB_DIRECTORY_VERSUS_DATA.versusSides.map((s) => ({
                  ...s,
                  points: [...s.points],
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load Directory Defaults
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
        <div className="rhub-section-head-preview rhub-section-head-preview--left">
          <h4>{data.directoryHeading}</h4>
        </div>

        <div className="rhub-dir-grid">
          {data.directoryColumns.map((col, idx) => (
            <div
              key={idx}
              role="button"
              tabIndex={0}
              className={`rhub-dir-card${activeTab === 'directory' && safeColIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedColIdx(idx);
                setActiveTab('directory');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setSelectedColIdx(idx);
                  setActiveTab('directory');
                }
              }}
            >
              <h5>{col.title}</h5>
              <ul>
                {col.links.map((lnk, lIdx) => (
                  <li key={lIdx}>• {lnk.label}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div
          className={`rhub-versus-box${activeTab === 'versus' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('versus')}
        >
          <h5>{data.versusHeading}</h5>
          <p className="rhub-versus-intro">{data.versusIntro}</p>
          <div className="rhub-versus-grid">
            {data.versusSides.map((side, idx) => (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                className={`rhub-versus-card${activeTab === 'versus' && safeSideIdx === idx ? ' is-selected' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedSideIdx(idx);
                  setActiveTab('versus');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setSelectedSideIdx(idx);
                    setActiveTab('versus');
                  }
                }}
              >
                <h6>{side.title}</h6>
                <ul>
                  {side.points.map((pt, pIdx) => (
                    <li key={pIdx}>{pt}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'directory' ? ' active' : ''}`}
          onClick={() => setActiveTab('directory')}
        >
          Routes Directory ({data.directoryColumns.length} Columns)
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'versus' ? ' active' : ''}`}
          onClick={() => setActiveTab('versus')}
        >
          Everest vs Annapurna Box ({data.versusSides.length} Sides)
        </button>
      </div>

      {activeTab === 'directory' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Directory Heading</label>
            <input
              value={data.directoryHeading}
              onChange={(e) => update({ directoryHeading: e.target.value })}
            />
          </div>

          <div className="rhub-pill-selector-row" style={{ marginBottom: 12 }}>
            {data.directoryColumns.map((col, idx) => (
              <button
                key={idx}
                type="button"
                className={`rhub-selector-pill${safeColIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedColIdx(idx)}
              >
                {col.title || `Column ${idx + 1}`} ({col.links.length})
              </button>
            ))}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const next = [...data.directoryColumns, { title: 'New Group', links: [] }];
                update({ directoryColumns: next });
                setSelectedColIdx(next.length - 1);
              }}
            >
              <Plus size={13} /> Add Column
            </button>
          </div>

          {activeCol && (
            <div className="nht-repeat-item">
              <div className="nht-repeat-item-head">
                <span>
                  Editing Directory Column #{safeColIdx + 1}: <strong>{activeCol.title}</strong>
                </span>
                {data.directoryColumns.length > 1 && (
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() => {
                      update({
                        directoryColumns: data.directoryColumns.filter((_, i) => i !== safeColIdx),
                      });
                      setSelectedColIdx(Math.max(0, safeColIdx - 1));
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div className="form-field">
                <label>Column Title</label>
                <input
                  value={activeCol.title}
                  onChange={(e) =>
                    update({
                      directoryColumns: data.directoryColumns.map((c, i) =>
                        i === safeColIdx ? { ...c, title: e.target.value } : c
                      ),
                    })
                  }
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {activeCol.links.map((lnk, lIdx) => (
                  <div key={lIdx} className="rhub-inline-edit-row">
                    <input
                      value={lnk.label}
                      placeholder="Everest Base Camp Trek (14D)"
                      onChange={(e) =>
                        update({
                          directoryColumns: data.directoryColumns.map((c, i) =>
                            i === safeColIdx
                              ? {
                                  ...c,
                                  links: c.links.map((l, j) =>
                                    j === lIdx ? { ...l, label: e.target.value } : l
                                  ),
                                }
                              : c
                          ),
                        })
                      }
                    />
                    <input
                      value={lnk.href}
                      placeholder="treks/everest-base-camp-trek"
                      onChange={(e) =>
                        update({
                          directoryColumns: data.directoryColumns.map((c, i) =>
                            i === safeColIdx
                              ? {
                                  ...c,
                                  links: c.links.map((l, j) =>
                                    j === lIdx ? { ...l, href: e.target.value } : l
                                  ),
                                }
                              : c
                          ),
                        })
                      }
                    />
                    <button
                      type="button"
                      className="nht-icon-btn"
                      onClick={() =>
                        update({
                          directoryColumns: data.directoryColumns.map((c, i) =>
                            i === safeColIdx
                              ? { ...c, links: c.links.filter((_, j) => j !== lIdx) }
                              : c
                          ),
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
                  update({
                    directoryColumns: data.directoryColumns.map((c, i) =>
                      i === safeColIdx
                        ? {
                            ...c,
                            links: [
                              ...c.links,
                              { label: 'New Trek Route (10D)', href: 'nepal-trekking-packages' },
                            ],
                          }
                        : c
                    ),
                  })
                }
              >
                <Plus size={13} /> Add Route Link
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'versus' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Comparison Box Heading</label>
            <input
              value={data.versusHeading}
              onChange={(e) => update({ versusHeading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Comparison Intro Copy</label>
            <RichTextarea
              rows={2}
              value={data.versusIntro}
              onChange={(e) => update({ versusIntro: e.target.value })}
            />
          </div>

          <div className="rhub-pill-selector-row" style={{ marginBottom: 12 }}>
            {data.versusSides.map((s, idx) => (
              <button
                key={idx}
                type="button"
                className={`rhub-selector-pill${safeSideIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedSideIdx(idx)}
              >
                {s.title || `Side ${idx + 1}`}
              </button>
            ))}
          </div>

          {activeSide && (
            <div className="nht-repeat-item">
              <div className="form-field">
                <label>Card Title</label>
                <input
                  value={activeSide.title}
                  onChange={(e) =>
                    update({
                      versusSides: data.versusSides.map((s, i) =>
                        i === safeSideIdx ? { ...s, title: e.target.value } : s
                      ),
                    })
                  }
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {activeSide.points.map((pt, pIdx) => (
                  <div key={pIdx} className="rhub-inline-edit-row rhub-inline-edit-row--1">
                    <input
                      value={pt}
                      onChange={(e) =>
                        update({
                          versusSides: data.versusSides.map((s, i) =>
                            i === safeSideIdx
                              ? {
                                  ...s,
                                  points: s.points.map((p, j) =>
                                    j === pIdx ? e.target.value : p
                                  ),
                                }
                              : s
                          ),
                        })
                      }
                    />
                    <button
                      type="button"
                      className="nht-icon-btn"
                      onClick={() =>
                        update({
                          versusSides: data.versusSides.map((s, i) =>
                            i === safeSideIdx
                              ? { ...s, points: s.points.filter((_, j) => j !== pIdx) }
                              : s
                          ),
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
                  update({
                    versusSides: data.versusSides.map((s, i) =>
                      i === safeSideIdx
                        ? { ...s, points: [...s.points, 'New decision criterion'] }
                        : s
                    ),
                  })
                }
              >
                <Plus size={13} /> Add Bullet Point
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
