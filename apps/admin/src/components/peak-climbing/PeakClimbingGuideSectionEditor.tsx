import { useMemo, useState } from 'react';
import {
  Activity,
  Check,
  Monitor,
  Plus,
  RotateCcw,
  Smartphone,
  Sparkles,
  Star,
  Sun,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_PEAK_CLIMBING_GUIDE_DATA,
  normalizePeakClimbingGuideData,
  PeakClimbingGuideData,
  PeakSeasonRow,
  PeakSeasonTone,
  serializePeakClimbingGuideContent,
} from '../../lib/peakClimbingPresets';
import type { PeakClimbingSectionEditorBaseProps } from './PeakClimbingSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type GuideTab = 'why' | 'seasons' | 'altitude';

export function PeakClimbingGuideSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: PeakClimbingSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<GuideTab>('why');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  const data = useMemo(
    () => normalizePeakClimbingGuideData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: PeakClimbingGuideData) {
    onChange({
      heading: next.whyHeading,
      subheading: null,
      contentJson: serializePeakClimbingGuideContent(contentJson, next),
    });
  }

  function updateWhyItem(idx: number, value: string) {
    commit({
      ...data,
      whyItems: data.whyItems.map((it, i) => (i === idx ? value : it)),
    });
  }

  function updateSeason(idx: number, patch: Partial<PeakSeasonRow>) {
    commit({
      ...data,
      seasons: data.seasons.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    });
  }

  function updateAltitudeItem(idx: number, value: string) {
    commit({
      ...data,
      altitudeItems: data.altitudeItems.map((it, i) => (i === idx ? value : it)),
    });
  }

  return (
    <div className="home-hero-studio pc-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 5 · 3-Column Climbing Guide</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the 3-column <code>.region-guide-grid</code> on{' '}
            <code>peak-climbing-nepal.html</code> — (1) Why Climb Peaks checklist, (2) Best Time
            seasonal rating matrix with status pills, and (3) Altitude &amp; Safety protocols. Click
            any of the 3 panels to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <div className="home-nl-viewport-toggle" role="group" aria-label="Preview viewport">
            <button
              type="button"
              className={`home-nl-viewport-btn${viewport === 'desktop' ? ' active' : ''}`}
              onClick={() => setViewport('desktop')}
            >
              <Monitor size={13} />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              className={`home-nl-viewport-btn${viewport === 'mobile' ? ' active' : ''}`}
              onClick={() => setViewport('mobile')}
            >
              <Smartphone size={13} />
              <span>Mobile</span>
            </button>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_PEAK_CLIMBING_GUIDE_DATA,
                whyItems: [...DEFAULT_PEAK_CLIMBING_GUIDE_DATA.whyItems],
                seasons: DEFAULT_PEAK_CLIMBING_GUIDE_DATA.seasons.map((s) => ({ ...s })),
                altitudeItems: [...DEFAULT_PEAK_CLIMBING_GUIDE_DATA.altitudeItems],
              })
            }
          >
            <RotateCcw size={13} /> Load Live Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Grid Block
            </button>
          )}
        </div>
      </div>

      {/* Live 3-Column Preview */}
      <div className={`pc-studio-canvas${viewport === 'mobile' ? ' is-mobile-preview' : ''}`}>
        <div className="pc-guide-grid">
          {/* Card 1: Why Climb */}
          <div
            role="button"
            tabIndex={0}
            className={`pc-guide-card${activeTab === 'why' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('why')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('why')}
          >
            <div>
              <h4 className="pc-guide-heading">
                <span className="pc-guide-icon">
                  <Star size={15} />
                </span>
                <span>{data.whyHeading}</span>
              </h4>
              <ul className="pc-checklist">
                {data.whyItems.slice(0, 5).map((item, idx) => (
                  <li key={idx}>
                    <span className="pc-check-icon">
                      <Check size={13} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
                {data.whyItems.length > 5 && (
                  <li style={{ color: '#64748b', fontStyle: 'italic' }}>
                    +{data.whyItems.length - 5} more checklist highlights…
                  </li>
                )}
              </ul>
            </div>
            {data.whyLinkLabel && <span className="pc-text-link">{data.whyLinkLabel}</span>}
          </div>

          {/* Card 2: Best Time to Trek */}
          <div
            role="button"
            tabIndex={0}
            className={`pc-guide-card${activeTab === 'seasons' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('seasons')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('seasons')}
          >
            <div>
              <h4 className="pc-guide-heading">
                <span className="pc-guide-icon">
                  <Sun size={15} />
                </span>
                <span>{data.seasonsHeading}</span>
              </h4>
              <div className="pc-season-list">
                {data.seasons.map((season, idx) => (
                  <div key={season.id || idx} className="pc-season-row">
                    <div>
                      <strong style={{ color: '#0c2b4e' }}>{season.label}</strong>
                      <span className="pc-season-note">{season.note}</span>
                    </div>
                    <span
                      className={`pc-season-badge pc-season-badge--${season.badgeTone}`}
                    >
                      {season.badgeText}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            {data.seasonsLinkLabel && (
              <span className="pc-text-link">{data.seasonsLinkLabel}</span>
            )}
          </div>

          {/* Card 3: Altitude & Safety */}
          <div
            role="button"
            tabIndex={0}
            className={`pc-guide-card${activeTab === 'altitude' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('altitude')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('altitude')}
          >
            <div>
              <h4 className="pc-guide-heading">
                <span className="pc-guide-icon">
                  <Activity size={15} />
                </span>
                <span>{data.altitudeHeading}</span>
              </h4>
              <ul className="pc-checklist">
                {data.altitudeItems.slice(0, 5).map((item, idx) => (
                  <li key={idx}>
                    <span style={{ color: '#0c2b4e', fontWeight: 800 }}>•</span>
                    <span>{item}</span>
                  </li>
                ))}
                {data.altitudeItems.length > 5 && (
                  <li style={{ color: '#64748b', fontStyle: 'italic' }}>
                    +{data.altitudeItems.length - 5} more safety protocols…
                  </li>
                )}
              </ul>
            </div>
            {data.altitudeLinkLabel && (
              <span className="pc-text-link">{data.altitudeLinkLabel}</span>
            )}
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'why' ? ' active' : ''}`}
          onClick={() => setActiveTab('why')}
        >
          1. Why Climb ({data.whyItems.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'seasons' ? ' active' : ''}`}
          onClick={() => setActiveTab('seasons')}
        >
          2. Best Seasons ({data.seasons.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'altitude' ? ' active' : ''}`}
          onClick={() => setActiveTab('altitude')}
        >
          3. Altitude &amp; Safety ({data.altitudeItems.length})
        </button>
      </div>

      {activeTab === 'why' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Card 1 Heading</label>
            <input
              value={data.whyHeading}
              onChange={(e) => commit({ ...data, whyHeading: e.target.value })}
            />
          </div>
          <label style={{ display: 'block', fontWeight: 700, fontSize: '0.8rem', marginBottom: 6 }}>
            Checkmarked Benefits
          </label>
          {data.whyItems.map((item, idx) => (
            <div key={idx} className="pc-list-row">
              <input
                value={item}
                onChange={(e) => updateWhyItem(idx, e.target.value)}
                placeholder="Benefit highlight..."
              />
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() =>
                  commit({
                    ...data,
                    whyItems: data.whyItems.filter((_, i) => i !== idx),
                  })
                }
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginBottom: 14 }}
            onClick={() => commit({ ...data, whyItems: [...data.whyItems, ''] })}
          >
            <Plus size={13} /> Add Checkmark Item
          </button>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Optional Footer Link Label</label>
              <input
                value={data.whyLinkLabel}
                onChange={(e) => commit({ ...data, whyLinkLabel: e.target.value })}
                placeholder="Leave blank to hide"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Optional Footer Link URL</label>
              <input
                value={data.whyLinkUrl}
                onChange={(e) => commit({ ...data, whyLinkUrl: e.target.value })}
                placeholder="why-us"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'seasons' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Card 2 Heading</label>
            <input
              value={data.seasonsHeading}
              onChange={(e) => commit({ ...data, seasonsHeading: e.target.value })}
            />
          </div>
          {data.seasons.map((season, idx) => (
            <div
              key={season.id || idx}
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: 10,
                padding: 12,
                marginBottom: 10,
                background: '#f8fafc',
              }}
            >
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Season Label</label>
                  <input
                    value={season.label}
                    onChange={(e) => updateSeason(idx, { label: e.target.value })}
                    placeholder="Spring (Apr–May)"
                  />
                </div>
                <div className="form-field">
                  <label>Badge Text</label>
                  <input
                    value={season.badgeText}
                    onChange={(e) => updateSeason(idx, { badgeText: e.target.value })}
                    placeholder="Excellent"
                  />
                </div>
                <div className="form-field">
                  <label>Badge Color Tone</label>
                  <select
                    value={season.badgeTone}
                    onChange={(e) =>
                      updateSeason(idx, { badgeTone: e.target.value as PeakSeasonTone })
                    }
                  >
                    <option value="excellent">Green (Excellent)</option>
                    <option value="good">Amber (Extreme Cold / Caution)</option>
                    <option value="rainy">Red (Unsafe / Closed)</option>
                  </select>
                </div>
                <div className="form-field" style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() =>
                      commit({
                        ...data,
                        seasons: data.seasons.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={13} /> Remove Season
                  </button>
                </div>
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Weather &amp; Climbing Note</label>
                <RichTextarea
                  rows={2}
                  value={season.note}
                  onChange={(e) => updateSeason(idx, { note: e.target.value })}
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginBottom: 14 }}
            onClick={() =>
              commit({
                ...data,
                seasons: [
                  ...data.seasons,
                  {
                    id: `season-${Date.now()}`,
                    label: 'Shoulder Season',
                    note: '',
                    badgeText: 'Good',
                    badgeTone: 'good',
                  },
                ],
              })
            }
          >
            <Plus size={13} /> Add Season Row
          </button>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Bottom Link Label</label>
              <input
                value={data.seasonsLinkLabel}
                onChange={(e) => commit({ ...data, seasonsLinkLabel: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Bottom Link URL</label>
              <input
                value={data.seasonsLinkUrl}
                onChange={(e) => commit({ ...data, seasonsLinkUrl: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'altitude' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Card 3 Heading</label>
            <input
              value={data.altitudeHeading}
              onChange={(e) => commit({ ...data, altitudeHeading: e.target.value })}
            />
          </div>
          <label style={{ display: 'block', fontWeight: 700, fontSize: '0.8rem', marginBottom: 6 }}>
            Safety &amp; Acclimatization Bullets
          </label>
          {data.altitudeItems.map((item, idx) => (
            <div key={idx} className="pc-list-row">
              <input
                value={item}
                onChange={(e) => updateAltitudeItem(idx, e.target.value)}
                placeholder="Safety protocol..."
              />
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() =>
                  commit({
                    ...data,
                    altitudeItems: data.altitudeItems.filter((_, i) => i !== idx),
                  })
                }
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginBottom: 14 }}
            onClick={() => commit({ ...data, altitudeItems: [...data.altitudeItems, ''] })}
          >
            <Plus size={13} /> Add Safety Point
          </button>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Bottom Link Label</label>
              <input
                value={data.altitudeLinkLabel}
                onChange={(e) => commit({ ...data, altitudeLinkLabel: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Bottom Link URL</label>
              <input
                value={data.altitudeLinkUrl}
                onChange={(e) => commit({ ...data, altitudeLinkUrl: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
