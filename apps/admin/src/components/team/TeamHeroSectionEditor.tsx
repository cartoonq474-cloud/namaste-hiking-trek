import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_TEAM_HERO_DATA,
  normalizeTeamHeroData,
  resolveTeamPreviewUrl,
  serializeTeamHeroContent,
  TeamHeroData,
  TeamIconKey,
  TeamTrustMetricItem,
} from '../../lib/teamPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import { TEAM_ICON_OPTIONS, TeamIcon, TeamSectionEditorBaseProps } from './TeamSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'metrics' | 'backdrop';

export function TeamHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TeamSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [selectedMetricIdx, setSelectedMetricIdx] = useState(0);
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeTeamHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedMetricIdx, Math.max(0, data.trustMetrics.length - 1));
  const activeMetric = data.trustMetrics[safeIdx];

  function commit(next: TeamHeroData) {
    onChange({
      heading: next.title,
      subheading: next.description,
      contentJson: serializeTeamHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<TeamHeroData>) {
    commit({ ...data, ...patch });
  }

  function updateMetric(idx: number, patch: Partial<TeamTrustMetricItem>) {
    const next = data.trustMetrics.map((m, i) => (i === idx ? { ...m, ...patch } : m));
    update({ trustMetrics: next });
  }

  function moveMetric(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.trustMetrics.length) return;
    const next = [...data.trustMetrics];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    update({ trustMetrics: next });
    setSelectedMetricIdx(target);
  }

  function addMetric() {
    const next: TeamTrustMetricItem[] = [
      ...data.trustMetrics,
      { icon: 'shield_check', value: 'New Metric', label: 'Trust Highlight' },
    ];
    update({ trustMetrics: next });
    setSelectedMetricIdx(next.length - 1);
    setActiveTab('metrics');
  }

  function removeMetric(idx: number) {
    if (data.trustMetrics.length <= 1) return;
    const next = data.trustMetrics.filter((_, i) => i !== idx);
    update({ trustMetrics: next });
    setSelectedMetricIdx(Math.max(0, idx - 1));
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  const bgUrl = resolveTeamPreviewUrl(data.backgroundImageUrl);

  return (
    <div className="home-hero-studio team-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Team Hero &amp; Key Trust Metrics Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.team-hero-section</code> &amp; <code>.hero-trust-grid</code> on{' '}
            <code>team.html</code> — deep navy Himalayan backdrop, display headline, intro copy,
            and 4 glassmorphic trust metric cards. Click any zone or metric card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_TEAM_HERO_DATA,
                trustMetrics: DEFAULT_TEAM_HERO_DATA.trustMetrics.map((m) => ({ ...m })),
              })
            }
          >
            <RotateCcw size={13} /> Load Team Hero Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Hero Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div
        className="team-studio-hero-canvas"
        style={{
          backgroundImage: bgUrl
            ? `linear-gradient(rgba(7, 29, 54, 0.88), rgba(7, 29, 54, 0.94)), url("${bgUrl}")`
            : 'linear-gradient(135deg, #071D36 0%, #0F172A 100%)',
        }}
      >
        <div className="team-studio-hero-inner">
          <div
            role="button"
            tabIndex={0}
            className={`team-studio-zone team-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('copy')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
          >
            <h3 className="team-studio-hero-title">{data.title}</h3>
            <p className="team-studio-hero-desc">{data.description}</p>
          </div>

          <div className="team-studio-trust-grid">
            {data.trustMetrics.map((metric, idx) => {
              const isSelected = activeTab === 'metrics' && safeIdx === idx;
              return (
                <button
                  key={`${metric.value}-${idx}`}
                  type="button"
                  className={`team-studio-trust-card${isSelected ? ' is-active' : ''}`}
                  onClick={() => {
                    setSelectedMetricIdx(idx);
                    setActiveTab('metrics');
                  }}
                >
                  <span className="team-studio-trust-icon">
                    <TeamIcon name={metric.icon} size={18} />
                  </span>
                  <span className="team-studio-trust-value">{metric.value || '—'}</span>
                  <span className="team-studio-trust-label">{metric.label || 'Label'}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['copy', 'Headline & Subtitle'],
            ['metrics', `Trust Metrics (${data.trustMetrics.length})`],
            ['backdrop', 'Mountain Backdrop'],
          ] as Array<[HeroTab, string]>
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

      {activeTab === 'copy' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Hero H1 Headline</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Meet the Mountain Professionals Behind Namaste Hiking Trek"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Hero Subtitle Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.description}
              onChange={(e) => update({ description: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'metrics' && (
        <div className="about-studio-panel">
          <div className="team-studio-pill-bar">
            {data.trustMetrics.map((m, idx) => (
              <button
                key={idx}
                type="button"
                className={`team-studio-pill-btn${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedMetricIdx(idx)}
              >
                #{idx + 1} {m.value || 'Metric'}
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addMetric}>
              <Plus size={13} /> Add Metric Card
            </button>
          </div>

          {activeMetric && (
            <div className="team-studio-item-editor">
              <div className="team-studio-item-editor-head">
                <strong>
                  Trust Card #{safeIdx + 1}: {activeMetric.value || 'Untitled'}
                </strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move left"
                    disabled={safeIdx === 0}
                    onClick={() => moveMetric(safeIdx, -1)}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move right"
                    disabled={safeIdx === data.trustMetrics.length - 1}
                    onClick={() => moveMetric(safeIdx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Remove metric"
                    disabled={data.trustMetrics.length <= 1}
                    onClick={() => removeMetric(safeIdx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Emerald Stat Value</label>
                  <input
                    value={activeMetric.value}
                    onChange={(e) => updateMetric(safeIdx, { value: e.target.value })}
                    placeholder="e.g. 20+ Years"
                  />
                </div>
                <div className="form-field">
                  <label>Card Label</label>
                  <input
                    value={activeMetric.label}
                    onChange={(e) => updateMetric(safeIdx, { label: e.target.value })}
                    placeholder="e.g. Operating Longevity"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Icon</label>
                  <select
                    value={activeMetric.icon}
                    onChange={(e) =>
                      updateMetric(safeIdx, { icon: e.target.value as TeamIconKey })
                    }
                  >
                    {TEAM_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Mountain Backdrop Image URL</label>
            <div className="nht-img-field-row">
              {bgUrl && <img src={bgUrl} alt="" className="nht-img-preview" />}
              <input
                value={data.backgroundImageUrl}
                onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                placeholder="https://images.unsplash.com/photo-1544735716-392fe2489ffa..."
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowMediaPicker(true)}
              >
                <ImagePlus size={14} /> Media Library
              </button>
            </div>
          </div>
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title="Choose Team Hero Backdrop"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
