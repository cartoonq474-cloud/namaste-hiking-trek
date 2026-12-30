import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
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
  DEFAULT_RESTRICTED_AREA_GUIDE_DATA,
  normalizeRestrictedAreaGuideData,
  RestrictedAreaGuideData,
  RestrictedAreaSeasonRow,
  RestrictedSeasonTone,
  serializeRestrictedAreaGuideContent,
} from '../../lib/restrictedAreaPresets';
import {
  moveArrayItem,
  type RestrictedAreaSectionEditorBaseProps,
} from './RestrictedAreaSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type GuideCardTab = 'why' | 'seasons' | 'altitude';

export function RestrictedAreaGuideSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: RestrictedAreaSectionEditorBaseProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [activeTab, setActiveTab] = useState<GuideCardTab>('why');

  const data = useMemo(
    () => normalizeRestrictedAreaGuideData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: RestrictedAreaGuideData) {
    onChange({
      heading: next.whyHeading || null,
      subheading: null,
      contentJson: serializeRestrictedAreaGuideContent(contentJson, next),
    });
  }

  function updateSeason(idx: number, patch: Partial<RestrictedAreaSeasonRow>) {
    commit({
      ...data,
      seasons: data.seasons.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    });
  }

  return (
    <div className="home-hero-studio ra-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 5 · 3-Column Restricted Area Guide Grid</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the 3-column <code>.region-guide-grid</code> — Column 1: Why Trek Restricted Areas ({data.whyItems.length} checkmarks), Column 2: Best Time to Trek ({data.seasons.length} seasonal badges), Column 3: Altitude &amp; Safety ({data.altitudeItems.length} protocols). Click any card to edit it.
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
                ...DEFAULT_RESTRICTED_AREA_GUIDE_DATA,
                whyItems: [...DEFAULT_RESTRICTED_AREA_GUIDE_DATA.whyItems],
                seasons: DEFAULT_RESTRICTED_AREA_GUIDE_DATA.seasons.map((s) => ({ ...s })),
                altitudeItems: [...DEFAULT_RESTRICTED_AREA_GUIDE_DATA.altitudeItems],
              })
            }
          >
            <RotateCcw size={13} /> Load Live Guide
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Grid Block
            </button>
          )}
        </div>
      </div>

      {/* Live 3-Column Guide Preview */}
      <div className={`ra-studio-surface-white${viewport === 'mobile' ? ' ra-studio-mobile-frame' : ''}`}>
        <div className="ra-guide-preview-grid">
          {/* Card 1 */}
          <div
            role="button"
            tabIndex={0}
            className={`ra-guide-card${activeTab === 'why' ? ' is-selected' : ''}`}
            onClick={() => setActiveTab('why')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('why')}
          >
            <div>
              <h4 className="ra-guide-heading">
                <span className="ra-guide-icon"><Star size={15} /></span>
                <span>{data.whyHeading}</span>
              </h4>
              <ul className="ra-guide-list">
                {data.whyItems.slice(0, 6).map((item, i) => (
                  <li key={i}>
                    <Check size={13} style={{ color: '#059669', flexShrink: 0, marginTop: 2 }} />
                    <span>{item}</span>
                  </li>
                ))}
                {data.whyItems.length > 6 && (
                  <li style={{ color: '#64748b', fontStyle: 'italic' }}>
                    +{data.whyItems.length - 6} more highlights…
                  </li>
                )}
              </ul>
            </div>
            {data.whyLinkLabel && <span className="ra-text-link">{data.whyLinkLabel}</span>}
          </div>

          {/* Card 2 */}
          <div
            role="button"
            tabIndex={0}
            className={`ra-guide-card${activeTab === 'seasons' ? ' is-selected' : ''}`}
            onClick={() => setActiveTab('seasons')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('seasons')}
          >
            <div>
              <h4 className="ra-guide-heading">
                <span className="ra-guide-icon"><Sun size={15} /></span>
                <span>{data.seasonsHeading}</span>
              </h4>
              <div>
                {data.seasons.map((s, i) => (
                  <div key={i} className="ra-season-row">
                    <div>
                      <strong style={{ color: '#0c2b4e' }}>{s.label}</strong>
                      <div style={{ color: '#64748b', fontSize: '0.7rem', marginTop: 2 }}>{s.note}</div>
                    </div>
                    <span className={`ra-season-badge ra-season-badge--${s.badgeTone}`}>
                      {s.badgeText}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            {data.seasonsLinkLabel && <span className="ra-text-link">{data.seasonsLinkLabel}</span>}
          </div>

          {/* Card 3 */}
          <div
            role="button"
            tabIndex={0}
            className={`ra-guide-card${activeTab === 'altitude' ? ' is-selected' : ''}`}
            onClick={() => setActiveTab('altitude')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('altitude')}
          >
            <div>
              <h4 className="ra-guide-heading">
                <span className="ra-guide-icon"><Activity size={15} /></span>
                <span>{data.altitudeHeading}</span>
              </h4>
              <ul className="ra-guide-list">
                {data.altitudeItems.slice(0, 6).map((item, i) => (
                  <li key={i}>
                    <span style={{ color: '#0c2b4e', fontWeight: 800 }}>•</span>
                    <span>{item}</span>
                  </li>
                ))}
                {data.altitudeItems.length > 6 && (
                  <li style={{ color: '#64748b', fontStyle: 'italic' }}>
                    +{data.altitudeItems.length - 6} more safety items…
                  </li>
                )}
              </ul>
            </div>
            {data.altitudeLinkLabel && <span className="ra-text-link">{data.altitudeLinkLabel}</span>}
          </div>
        </div>
      </div>

      {/* Column Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'why' ? ' active' : ''}`}
          onClick={() => setActiveTab('why')}
        >
          Column 1 · Why Trek Here ({data.whyItems.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'seasons' ? ' active' : ''}`}
          onClick={() => setActiveTab('seasons')}
        >
          Column 2 · Best Time to Trek ({data.seasons.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'altitude' ? ' active' : ''}`}
          onClick={() => setActiveTab('altitude')}
        >
          Column 3 · Altitude &amp; Safety ({data.altitudeItems.length})
        </button>
      </div>

      {/* Tab 1: Why Trek Restricted Areas */}
      {activeTab === 'why' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Card 1 Heading</label>
            <input
              value={data.whyHeading}
              onChange={(e) => commit({ ...data, whyHeading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Checklist Highlights ({data.whyItems.length})</label>
            {data.whyItems.map((item, idx) => (
              <div key={idx} className="ra-inline-row">
                <Check size={14} style={{ color: '#059669', flexShrink: 0 }} />
                <input
                  value={item}
                  onChange={(e) => {
                    const next = data.whyItems.slice();
                    next[idx] = e.target.value;
                    commit({ ...data, whyItems: next });
                  }}
                />
                <button
                  type="button"
                  className="region-studio-icon-btn"
                  disabled={idx === 0}
                  onClick={() =>
                    commit({ ...data, whyItems: moveArrayItem(data.whyItems, idx, idx - 1) })
                  }
                >
                  <ArrowUp size={12} />
                </button>
                <button
                  type="button"
                  className="region-studio-icon-btn"
                  disabled={idx === data.whyItems.length - 1}
                  onClick={() =>
                    commit({ ...data, whyItems: moveArrayItem(data.whyItems, idx, idx + 1) })
                  }
                >
                  <ArrowDown size={12} />
                </button>
                <button
                  type="button"
                  className="region-studio-icon-btn region-studio-icon-btn--danger"
                  onClick={() =>
                    commit({ ...data, whyItems: data.whyItems.filter((_, i) => i !== idx) })
                  }
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ marginTop: 6 }}
              onClick={() => commit({ ...data, whyItems: [...data.whyItems, ''] })}
            >
              <Plus size={13} /> Add Highlight
            </button>
          </div>
          <div className="cms-form-grid" style={{ marginBottom: 0 }}>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Optional Footer Link Label</label>
              <input
                value={data.whyLinkLabel}
                onChange={(e) => commit({ ...data, whyLinkLabel: e.target.value })}
                placeholder="Leave blank to match live page"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Optional Footer Link URL</label>
              <input
                value={data.whyLinkUrl}
                onChange={(e) => commit({ ...data, whyLinkUrl: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Best Time to Trek */}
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
            <div key={idx} className="trek-studio-repeater-card">
              <div className="trek-studio-repeater-head">
                <span className={`ra-season-badge ra-season-badge--${season.badgeTone}`}>
                  {season.badgeText || 'Season'}
                </span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="region-studio-icon-btn"
                    disabled={idx === 0}
                    onClick={() =>
                      commit({ ...data, seasons: moveArrayItem(data.seasons, idx, idx - 1) })
                    }
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    type="button"
                    className="region-studio-icon-btn"
                    disabled={idx === data.seasons.length - 1}
                    onClick={() =>
                      commit({ ...data, seasons: moveArrayItem(data.seasons, idx, idx + 1) })
                    }
                  >
                    <ArrowDown size={12} />
                  </button>
                  <button
                    type="button"
                    className="region-studio-icon-btn region-studio-icon-btn--danger"
                    onClick={() =>
                      commit({ ...data, seasons: data.seasons.filter((_, i) => i !== idx) })
                    }
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
              <div className="cms-form-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Season Title</label>
                  <input
                    value={season.label}
                    onChange={(e) => updateSeason(idx, { label: e.target.value })}
                    placeholder="Spring (Mar–May)"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Badge Label</label>
                  <input
                    value={season.badgeText}
                    onChange={(e) => updateSeason(idx, { badgeText: e.target.value })}
                    placeholder="Best: Mustang & Dolpo"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Badge Tone</label>
                  <select
                    value={season.badgeTone}
                    onChange={(e) =>
                      updateSeason(idx, { badgeTone: e.target.value as RestrictedSeasonTone })
                    }
                  >
                    <option value="excellent">Green (Excellent / Best)</option>
                    <option value="good">Amber (Passes Closed / Caution)</option>
                    <option value="rainy">Red (Rainy / Off-Season)</option>
                  </select>
                </div>
              </div>
              <div className="form-field" style={{ marginTop: 8, marginBottom: 0 }}>
                <label>Seasonal Notes</label>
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
                  { label: '', note: '', badgeText: 'Excellent', badgeTone: 'excellent' },
                ],
              })
            }
          >
            <Plus size={13} /> Add Season Row
          </button>

          <div className="cms-form-grid" style={{ marginBottom: 0 }}>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Footer Link Label</label>
              <input
                value={data.seasonsLinkLabel}
                onChange={(e) => commit({ ...data, seasonsLinkLabel: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Footer Link URL</label>
              <input
                value={data.seasonsLinkUrl}
                onChange={(e) => commit({ ...data, seasonsLinkUrl: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Altitude & Safety */}
      {activeTab === 'altitude' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Card 3 Heading</label>
            <input
              value={data.altitudeHeading}
              onChange={(e) => commit({ ...data, altitudeHeading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Safety &amp; Acclimatization Bullets ({data.altitudeItems.length})</label>
            {data.altitudeItems.map((item, idx) => (
              <div key={idx} className="ra-inline-row">
                <span style={{ color: '#0c2b4e', fontWeight: 800 }}>•</span>
                <input
                  value={item}
                  onChange={(e) => {
                    const next = data.altitudeItems.slice();
                    next[idx] = e.target.value;
                    commit({ ...data, altitudeItems: next });
                  }}
                />
                <button
                  type="button"
                  className="region-studio-icon-btn"
                  disabled={idx === 0}
                  onClick={() =>
                    commit({
                      ...data,
                      altitudeItems: moveArrayItem(data.altitudeItems, idx, idx - 1),
                    })
                  }
                >
                  <ArrowUp size={12} />
                </button>
                <button
                  type="button"
                  className="region-studio-icon-btn"
                  disabled={idx === data.altitudeItems.length - 1}
                  onClick={() =>
                    commit({
                      ...data,
                      altitudeItems: moveArrayItem(data.altitudeItems, idx, idx + 1),
                    })
                  }
                >
                  <ArrowDown size={12} />
                </button>
                <button
                  type="button"
                  className="region-studio-icon-btn region-studio-icon-btn--danger"
                  onClick={() =>
                    commit({
                      ...data,
                      altitudeItems: data.altitudeItems.filter((_, i) => i !== idx),
                    })
                  }
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ marginTop: 6 }}
              onClick={() => commit({ ...data, altitudeItems: [...data.altitudeItems, ''] })}
            >
              <Plus size={13} /> Add Safety Protocol
            </button>
          </div>
          <div className="cms-form-grid" style={{ marginBottom: 0 }}>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Footer Link Label</label>
              <input
                value={data.altitudeLinkLabel}
                onChange={(e) => commit({ ...data, altitudeLinkLabel: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Footer Link URL</label>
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
