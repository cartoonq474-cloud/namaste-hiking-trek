import { useMemo, useState } from 'react';
import { CheckCircle2, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA,
  normalizeRegionsHubStyleSeasonsData,
  RegionHubIconKey,
  RegionSeasonTone,
  RegionsHubStyleSeasonsData,
  serializeRegionsHubStyleSeasonsContent,
} from '../../lib/trekkingRegionsPresets';
import {
  REGION_HUB_ICON_OPTIONS,
  RegionsHubIcon,
  RegionsHubSectionEditorBaseProps,
  SeasonToneIcon,
} from './RegionsHubSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type StyleSeasonsTab = 'styles' | 'seasons';

export function RegionsHubStyleSeasonsSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: RegionsHubSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<StyleSeasonsTab>('styles');
  const [selectedStyleIdx, setSelectedStyleIdx] = useState(0);
  const [selectedSeasonIdx, setSelectedSeasonIdx] = useState(0);

  const data = useMemo(
    () => normalizeRegionsHubStyleSeasonsData(contentJson, heading),
    [contentJson, heading]
  );

  const safeStyleIdx = Math.min(selectedStyleIdx, Math.max(0, data.styleCards.length - 1));
  const safeSeasonIdx = Math.min(selectedSeasonIdx, Math.max(0, data.seasonRows.length - 1));
  const activeStyle = data.styleCards[safeStyleIdx];
  const activeSeason = data.seasonRows[safeSeasonIdx];

  function commit(next: RegionsHubStyleSeasonsData) {
    onChange({
      heading: next.styleHeading,
      subheading: null,
      contentJson: serializeRegionsHubStyleSeasonsContent(contentJson, next),
    });
  }

  function update(patch: Partial<RegionsHubStyleSeasonsData>) {
    commit({ ...data, ...patch });
  }

  return (
    <div className="home-hero-studio rhub-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 6 · Decision Breakdown: By Trekking Style &amp; By Season</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.hub-style-grid</code> and the seasonal <code>.region-comp-table</code>{' '}
            on <code>/trekking-regions-nepal</code> — 4 traveler-style recommendation cards stacked
            above the 4-season weather &amp; rain-shadow comparison matrix.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA,
                styleCards: DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA.styleCards.map((c) => ({ ...c })),
                seasonColumns: [...DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA.seasonColumns] as [
                  string,
                  string,
                  string,
                  string,
                ],
                seasonRows: DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA.seasonRows.map((r) => ({ ...r })),
              })
            }
          >
            <RotateCcw size={13} /> Load Style &amp; Season Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="rhub-snow-canvas">
        <div className="rhub-section-head-preview">
          <h4>{data.styleHeading}</h4>
        </div>

        <div className="rhub-style-grid">
          {data.styleCards.map((card, idx) => (
            <button
              key={idx}
              type="button"
              className={`rhub-style-card${activeTab === 'styles' && safeStyleIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedStyleIdx(idx);
                setActiveTab('styles');
              }}
            >
              <span className="rhub-style-icon-box">
                <RegionsHubIcon icon={card.icon} size={18} />
              </span>
              <h5>{card.title || 'Trekking Style'}</h5>
              <p>{card.description}</p>
              <div className="rhub-style-rec">
                <CheckCircle2 size={14} className="rhub-style-rec-icon" />
                <span>
                  <strong>{card.recommendedPrefix}</strong> {card.recommendedText}
                </span>
              </div>
            </button>
          ))}
        </div>

        <div className="rhub-section-head-preview" style={{ marginTop: 22 }}>
          <h4>{data.seasonHeading}</h4>
        </div>

        <div className="rhub-comp-table-wrap">
          <table className="rhub-comp-table">
            <thead>
              <tr>
                {data.seasonColumns.map((col, idx) => (
                  <th key={idx}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.seasonRows.map((row, idx) => (
                <tr
                  key={idx}
                  className={activeTab === 'seasons' && safeSeasonIdx === idx ? 'is-selected' : ''}
                  onClick={() => {
                    setSelectedSeasonIdx(idx);
                    setActiveTab('seasons');
                  }}
                >
                  <td>
                    <span className="rhub-table-cell-flex">
                      <SeasonToneIcon tone={row.seasonTone} />
                      <strong>{row.season}</strong>
                    </span>
                  </td>
                  <td>{row.months}</td>
                  <td>{row.conditions}</td>
                  <td>
                    {row.highlightRecommended ? (
                      <strong style={{ color: '#059669' }}>{row.recommendedRegions}</strong>
                    ) : (
                      row.recommendedRegions
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'styles' ? ' active' : ''}`}
          onClick={() => setActiveTab('styles')}
        >
          By Trekking Style ({data.styleCards.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'seasons' ? ' active' : ''}`}
          onClick={() => setActiveTab('seasons')}
        >
          By Season Table ({data.seasonRows.length})
        </button>
      </div>

      {activeTab === 'styles' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Style Subsection Heading</label>
            <input
              value={data.styleHeading}
              onChange={(e) => update({ styleHeading: e.target.value })}
            />
          </div>

          {activeStyle && (
            <div className="nht-repeat-item">
              <div className="nht-repeat-item-head">
                <span>
                  Editing Style Card #{safeStyleIdx + 1}: <strong>{activeStyle.title}</strong>
                </span>
                {data.styleCards.length > 1 && (
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() => {
                      update({
                        styleCards: data.styleCards.filter((_, i) => i !== safeStyleIdx),
                      });
                      setSelectedStyleIdx(Math.max(0, safeStyleIdx - 1));
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Style Card Title</label>
                  <input
                    value={activeStyle.title}
                    onChange={(e) =>
                      update({
                        styleCards: data.styleCards.map((c, i) =>
                          i === safeStyleIdx ? { ...c, title: e.target.value } : c
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Icon Badge</label>
                  <select
                    value={activeStyle.icon}
                    onChange={(e) =>
                      update({
                        styleCards: data.styleCards.map((c, i) =>
                          i === safeStyleIdx
                            ? { ...c, icon: e.target.value as RegionHubIconKey }
                            : c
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
                </div>
              </div>

              <div className="form-field">
                <label>Description</label>
                <RichTextarea
                  rows={2}
                  value={activeStyle.description}
                  onChange={(e) =>
                    update({
                      styleCards: data.styleCards.map((c, i) =>
                        i === safeStyleIdx ? { ...c, description: e.target.value } : c
                      ),
                    })
                  }
                />
              </div>

              <div className="cms-form-grid" style={{ marginBottom: 0 }}>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Recommendation Prefix</label>
                  <input
                    value={activeStyle.recommendedPrefix}
                    onChange={(e) =>
                      update({
                        styleCards: data.styleCards.map((c, i) =>
                          i === safeStyleIdx ? { ...c, recommendedPrefix: e.target.value } : c
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Recommended Regions</label>
                  <input
                    value={activeStyle.recommendedText}
                    onChange={(e) =>
                      update({
                        styleCards: data.styleCards.map((c, i) =>
                          i === safeStyleIdx ? { ...c, recommendedText: e.target.value } : c
                        ),
                      })
                    }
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
                ...data.styleCards,
                {
                  icon: 'compass' as RegionHubIconKey,
                  title: 'New Trekking Style',
                  description: 'Describe which travelers this style suits.',
                  recommendedPrefix: 'Recommended:',
                  recommendedText: 'Annapurna, Langtang.',
                },
              ];
              update({ styleCards: next });
              setSelectedStyleIdx(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Style Card
          </button>
        </div>
      )}

      {activeTab === 'seasons' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Seasons Table Heading</label>
            <input
              value={data.seasonHeading}
              onChange={(e) => update({ seasonHeading: e.target.value })}
            />
          </div>

          {activeSeason && (
            <div className="nht-repeat-item">
              <div className="nht-repeat-item-head">
                <span>
                  Editing Season #{safeSeasonIdx + 1}: <strong>{activeSeason.season}</strong>
                </span>
                {data.seasonRows.length > 1 && (
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() => {
                      update({
                        seasonRows: data.seasonRows.filter((_, i) => i !== safeSeasonIdx),
                      });
                      setSelectedSeasonIdx(Math.max(0, safeSeasonIdx - 1));
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Season Name</label>
                  <input
                    value={activeSeason.season}
                    onChange={(e) =>
                      update({
                        seasonRows: data.seasonRows.map((r, i) =>
                          i === safeSeasonIdx ? { ...r, season: e.target.value } : r
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Season Icon Tone</label>
                  <select
                    value={activeSeason.seasonTone}
                    onChange={(e) =>
                      update({
                        seasonRows: data.seasonRows.map((r, i) =>
                          i === safeSeasonIdx
                            ? { ...r, seasonTone: e.target.value as RegionSeasonTone }
                            : r
                        ),
                      })
                    }
                  >
                    <option value="spring">Spring (Emerald Sprout)</option>
                    <option value="monsoon">Summer / Monsoon (Sky Rain)</option>
                    <option value="autumn">Autumn (Amber Sun)</option>
                    <option value="winter">Winter (Alpine Blue Snowflake)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Months</label>
                  <input
                    value={activeSeason.months}
                    onChange={(e) =>
                      update({
                        seasonRows: data.seasonRows.map((r, i) =>
                          i === safeSeasonIdx ? { ...r, months: e.target.value } : r
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Recommended Regions</label>
                  <input
                    value={activeSeason.recommendedRegions}
                    onChange={(e) =>
                      update({
                        seasonRows: data.seasonRows.map((r, i) =>
                          i === safeSeasonIdx ? { ...r, recommendedRegions: e.target.value } : r
                        ),
                      })
                    }
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Weather &amp; Trail Conditions</label>
                <input
                  value={activeSeason.conditions}
                  onChange={(e) =>
                    update({
                      seasonRows: data.seasonRows.map((r, i) =>
                        i === safeSeasonIdx ? { ...r, conditions: e.target.value } : r
                      ),
                    })
                  }
                />
              </div>

              <label className="about-studio-check">
                <input
                  type="checkbox"
                  checked={activeSeason.highlightRecommended}
                  onChange={(e) =>
                    update({
                      seasonRows: data.seasonRows.map((r, i) =>
                        i === safeSeasonIdx
                          ? { ...r, highlightRecommended: e.target.checked }
                          : r
                      ),
                    })
                  }
                />
                <span>Highlight Recommended Regions in bold emerald (e.g. Rain-Shadow Monsoon)</span>
              </label>
            </div>
          )}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={() => {
              const next = [
                ...data.seasonRows,
                {
                  season: 'Shoulder Season',
                  seasonTone: 'spring' as RegionSeasonTone,
                  months: 'May – June',
                  conditions: 'Quieter trails with warm lower valleys',
                  recommendedRegions: 'Annapurna, Langtang',
                  highlightRecommended: false,
                },
              ];
              update({ seasonRows: next });
              setSelectedSeasonIdx(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Season Row
          </button>
        </div>
      )}
    </div>
  );
}
