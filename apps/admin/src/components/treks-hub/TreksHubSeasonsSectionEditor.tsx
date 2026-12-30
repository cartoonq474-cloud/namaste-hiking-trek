import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_TREKS_HUB_SEASONS,
  DEFAULT_TREKS_HUB_SEASONS_DATA,
  normalizeTreksHubSeasonsData,
  serializeTreksHubSeasonsContent,
  TreksHubIconKey,
  TreksHubSeasonCard,
  TreksHubSeasonsData,
  TreksHubToneKey,
} from '../../lib/treksHubPresets';
import {
  TREKS_HUB_ICON_OPTIONS,
  TREKS_HUB_TONE_OPTIONS,
  TREKS_HUB_TONE_STYLES,
  TreksHubIcon,
  type TreksHubSectionEditorBaseProps,
} from './TreksHubIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type SeasonsTab = 'cards' | 'header';

export function TreksHubSeasonsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TreksHubSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<SeasonsTab>('cards');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeTreksHubSeasonsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TreksHubSeasonsData) {
    onChange({
      heading: next.heading,
      subheading: next.intro || null,
      contentJson: serializeTreksHubSeasonsContent(contentJson, next),
    });
  }

  function update(patch: Partial<TreksHubSeasonsData>) {
    commit({ ...data, ...patch });
  }

  function updateSeason(idx: number, patch: Partial<TreksHubSeasonCard>) {
    update({
      seasons: data.seasons.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    });
  }

  function moveSeason(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.seasons.length) return;
    const copy = [...data.seasons];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ seasons: copy });
    setSelectedIdx(target);
  }

  function addSeason() {
    const next = [
      ...data.seasons,
      {
        id: `season-${Date.now()}`,
        badge: 'Shoulder Window',
        title: 'Flexible Himalayan Window',
        description: 'Describe ideal altitude bands and trail highlights for this season.',
        icon: 'sun' as TreksHubIconKey,
        tone: 'teal' as TreksHubToneKey,
      },
    ];
    update({ seasons: next });
    setSelectedIdx(next.length - 1);
    setActiveTab('cards');
  }

  function removeSeason(idx: number) {
    const next = data.seasons.filter((_, i) => i !== idx);
    update({ seasons: next });
    setSelectedIdx((prev) => Math.max(0, Math.min(prev, next.length - 1)));
  }

  const safeIdx =
    data.seasons.length > 0 ? Math.min(selectedIdx, data.seasons.length - 1) : -1;
  const activeSeason = safeIdx >= 0 ? data.seasons[safeIdx] : null;

  return (
    <div className="home-hero-studio thub-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 5 · Best Seasons for Trekking Studio (4-Column Grid)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors Section B (<code>.hub-seasons-grid</code>) on <code>nepal-trekking-packages.html</code> — clean white band with centered heading and 4 color-coded seasonal cards (Autumn, Spring, Winter, Summer/Monsoon). Click any season card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              commit({
                ...DEFAULT_TREKS_HUB_SEASONS_DATA,
                seasons: DEFAULT_TREKS_HUB_SEASONS.map((s) => ({ ...s })),
              });
              setSelectedIdx(0);
            }}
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
          className={`about-studio-center-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3>{data.heading}</h3>
          <p className="about-studio-lead-p">{data.intro}</p>
        </div>

        <div className="thub-seasons-grid">
          {data.seasons.map((season, idx) => {
            const tone =
              TREKS_HUB_TONE_STYLES[season.tone] || TREKS_HUB_TONE_STYLES.emerald;
            return (
              <button
                key={season.id || idx}
                type="button"
                className={`thub-season-card${activeTab === 'cards' && safeIdx === idx ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedIdx(idx);
                  setActiveTab('cards');
                }}
              >
                <span
                  className="thub-season-icon"
                  style={{ background: tone.bg, color: tone.color }}
                >
                  <TreksHubIcon name={season.icon} size={19} />
                </span>
                <span
                  className="thub-season-badge"
                  style={{ background: tone.bg, color: tone.color }}
                >
                  {season.badge}
                </span>
                <h4>{season.title}</h4>
                <p>{season.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'cards' ? ' active' : ''}`}
          onClick={() => setActiveTab('cards')}
        >
          Season Cards ({data.seasons.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Heading &amp; Intro
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading (H2)</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Intro Paragraph</label>
            <RichTextarea
              rows={2}
              value={data.intro}
              onChange={(e) => update({ intro: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'cards' && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {data.seasons.map((s, idx) => (
                <button
                  key={s.id || idx}
                  type="button"
                  className={`btn btn-sm ${safeIdx === idx ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setSelectedIdx(idx)}
                >
                  {s.badge || `Season #${idx + 1}`}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addSeason}>
              <Plus size={14} /> Add Season Card
            </button>
          </div>

          {activeSeason && safeIdx >= 0 && (
            <div className="thub-selected-editor">
              <div className="thub-selected-editor-head">
                <strong>
                  Season #{safeIdx + 1}: {activeSeason.badge}
                </strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeIdx === 0}
                    onClick={() => moveSeason(safeIdx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeIdx === data.seasons.length - 1}
                    onClick={() => moveSeason(safeIdx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={data.seasons.length <= 1}
                    onClick={() => removeSeason(safeIdx)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Season Pill Badge</label>
                  <input
                    value={activeSeason.badge}
                    onChange={(e) => updateSeason(safeIdx, { badge: e.target.value })}
                    placeholder="Autumn (Sep – Nov)"
                  />
                </div>
                <div className="form-field">
                  <label>Card Title (H3)</label>
                  <input
                    value={activeSeason.title}
                    onChange={(e) => updateSeason(safeIdx, { title: e.target.value })}
                    placeholder="Peak Crisp Clarity"
                  />
                </div>
                <div className="form-field">
                  <label>Season Icon</label>
                  <select
                    value={activeSeason.icon}
                    onChange={(e) =>
                      updateSeason(safeIdx, { icon: e.target.value as TreksHubIconKey })
                    }
                  >
                    {TREKS_HUB_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Accent Color Tone</label>
                  <select
                    value={activeSeason.tone}
                    onChange={(e) =>
                      updateSeason(safeIdx, { tone: e.target.value as TreksHubToneKey })
                    }
                  >
                    {TREKS_HUB_TONE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-field">
                <label>Season Description</label>
                <RichTextarea
                  rows={3}
                  value={activeSeason.description}
                  onChange={(e) => updateSeason(safeIdx, { description: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
