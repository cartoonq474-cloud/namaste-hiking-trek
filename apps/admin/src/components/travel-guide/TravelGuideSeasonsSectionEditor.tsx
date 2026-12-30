import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_TRAVEL_GUIDE_SEASONS_DATA,
  normalizeTravelGuideSeasonsData,
  serializeTravelGuideSeasonsContent,
  TravelGuideSeasonCard,
  TravelGuideSeasonsData,
  TravelGuideSeasonTone,
} from '../../lib/travelGuidePresets';
import type { TravelGuideSectionEditorBaseProps } from './TravelGuideSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type SeasonsTab = 'header' | 'cards';

const SEASON_TONE_META: Record<TravelGuideSeasonTone, { label: string; color: string }> = {
  emerald: { label: 'Emerald (#10B981)', color: '#10B981' },
  alpine: { label: 'Alpine Blue (#2C82C9)', color: '#2C82C9' },
  violet: { label: 'Violet (#8B5CF6)', color: '#8B5CF6' },
  slate: { label: 'Slate (#64748B)', color: '#64748B' },
};

export function TravelGuideSeasonsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelGuideSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<SeasonsTab>('cards');
  const [selectedCard, setSelectedCard] = useState<number>(0);

  const data = useMemo(
    () => normalizeTravelGuideSeasonsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TravelGuideSeasonsData) {
    onChange({
      heading: next.heading,
      subheading: next.intro || null,
      contentJson: serializeTravelGuideSeasonsContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelGuideSeasonsData>) {
    commit({ ...data, ...patch });
  }

  function updateSeason(idx: number, patch: Partial<TravelGuideSeasonCard>) {
    update({
      seasons: data.seasons.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    });
  }

  return (
    <div className="home-hero-studio tg-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · When to Trek Seasonal Breakdown Studio (#seasons)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#seasons</code> inside <code>.guide-body-content</code> on <code>nepal-travel-guide.html</code> — left-aligned H2, climate intro, and 2×2 seasonal window cards with color-coded tags (Autumn, Spring, Monsoon Rainshadow, Winter) and optional inline trek links.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_TRAVEL_GUIDE_SEASONS_DATA,
                seasons: DEFAULT_TRAVEL_GUIDE_SEASONS_DATA.seasons.map((s) => ({
                  ...s,
                  featuredLinks: s.featuredLinks.map((l) => ({ ...l })),
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load Seasons Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Grid Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring #seasons */}
      <div className="about-studio-surface">
        <div
          role="button"
          tabIndex={0}
          className={`tg-studio-article-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3 className="about-studio-left-h3">{data.heading}</h3>
          <p className="about-studio-body-p">{data.intro}</p>
        </div>

        <div className="about-studio-2col">
          {data.seasons.map((season, idx) => {
            const tone = SEASON_TONE_META[season.tone] || SEASON_TONE_META.emerald;
            const isSelected = activeTab === 'cards' && selectedCard === idx;
            return (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                className={`tg-studio-season-card about-studio-zone${isSelected ? ' is-active' : ''}`}
                onClick={() => {
                  setActiveTab('cards');
                  setSelectedCard(idx);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setActiveTab('cards');
                    setSelectedCard(idx);
                  }
                }}
              >
                <span className="tg-studio-season-badge" style={{ color: tone.color }}>
                  {season.badge}
                </span>
                <div className="tg-studio-season-title">{season.title}</div>
                <p className="tg-studio-season-desc">{season.description}</p>
                {season.featuredLinks.length > 0 && (
                  <div className="tg-studio-inline-links">
                    {season.featuredLinks.map((lnk, lIdx) => (
                      <span key={lIdx} className="tg-studio-inline-link-pill">
                        {lnk.label} ↗
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Heading &amp; Climate Intro
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'cards' ? ' active' : ''}`}
          onClick={() => setActiveTab('cards')}
        >
          Season Cards ({data.seasons.length})
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section H2 Heading</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Seasonal Intro Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.intro}
              onChange={(e) => update({ intro: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'cards' && (
        <div className="about-studio-panel">
          <div className="about-studio-repeat-grid">
            {data.seasons.map((season, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${selectedCard === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedCard(idx)}
              >
                <div className="nht-repeat-head">
                  <strong>Season {idx + 1}: {season.title || 'Untitled'}</strong>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.seasons.length <= 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      const next = data.seasons.filter((_, i) => i !== idx);
                      update({ seasons: next });
                      setSelectedCard(Math.max(0, Math.min(selectedCard, next.length - 1)));
                    }}
                    title="Remove season card"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Uppercase Tag</label>
                    <input
                      value={season.badge}
                      onChange={(e) => updateSeason(idx, { badge: e.target.value })}
                      placeholder="Peak Season"
                    />
                  </div>
                  <div className="form-field">
                    <label>Tag Accent Color</label>
                    <select
                      value={season.tone}
                      onChange={(e) =>
                        updateSeason(idx, { tone: e.target.value as TravelGuideSeasonTone })
                      }
                    >
                      {(Object.keys(SEASON_TONE_META) as TravelGuideSeasonTone[]).map((toneKey) => (
                        <option key={toneKey} value={toneKey}>
                          {SEASON_TONE_META[toneKey].label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-field">
                  <label>Season Title &amp; Months</label>
                  <input
                    value={season.title}
                    onChange={(e) => updateSeason(idx, { title: e.target.value })}
                    placeholder="Autumn (Sept — Nov)"
                  />
                </div>
                <div className="form-field">
                  <label>Seasonal Guidance</label>
                  <RichTextarea
                    rows={3}
                    value={season.description}
                    onChange={(e) => updateSeason(idx, { description: e.target.value })}
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Inline Highlighted Region Links (optional)</label>
                  {season.featuredLinks.map((lnk, lIdx) => (
                    <div
                      key={lIdx}
                      style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 6, marginBottom: 6 }}
                    >
                      <input
                        value={lnk.label}
                        placeholder="Label (e.g. Upper Mustang)"
                        onChange={(e) => {
                          const featuredLinks = season.featuredLinks.map((item, i) =>
                            i === lIdx ? { ...item, label: e.target.value } : item
                          );
                          updateSeason(idx, { featuredLinks });
                        }}
                      />
                      <input
                        value={lnk.url}
                        placeholder="treks/upper-mustang-trek"
                        onChange={(e) => {
                          const featuredLinks = season.featuredLinks.map((item, i) =>
                            i === lIdx ? { ...item, url: e.target.value } : item
                          );
                          updateSeason(idx, { featuredLinks });
                        }}
                      />
                      <button
                        type="button"
                        className="nht-icon-btn"
                        onClick={() =>
                          updateSeason(idx, {
                            featuredLinks: season.featuredLinks.filter((_, i) => i !== lIdx),
                          })
                        }
                        title="Remove link"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      updateSeason(idx, {
                        featuredLinks: [
                          ...season.featuredLinks,
                          { label: 'Region Trek', url: 'nepal-trekking-packages' },
                        ],
                      })
                    }
                  >
                    <Plus size={12} /> Add Inline Link
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const next: TravelGuideSeasonCard[] = [
                ...data.seasons,
                {
                  badge: 'Shoulder Window',
                  tone: 'emerald',
                  title: 'New Season Window',
                  description: 'Describe trail weather, crowd levels, and best regions.',
                  featuredLinks: [],
                },
              ];
              update({ seasons: next });
              setSelectedCard(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Season Card
          </button>
        </div>
      )}
    </div>
  );
}
