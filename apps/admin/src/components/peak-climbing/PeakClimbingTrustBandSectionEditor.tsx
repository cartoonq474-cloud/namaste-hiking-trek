import { useMemo, useState } from 'react';
import {
  Monitor,
  Plus,
  RotateCcw,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_PEAK_CLIMBING_TRUST_BAND_DATA,
  normalizePeakClimbingTrustBandData,
  PeakClimbingTrustBandData,
  PeakTrustIconKey,
  PeakTrustPillar,
  serializePeakClimbingTrustBandContent,
} from '../../lib/peakClimbingPresets';
import {
  PEAK_TRUST_ICON_OPTIONS,
  PeakTrustIcon,
  type PeakClimbingSectionEditorBaseProps,
} from './PeakClimbingSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type TrustTab = 'copy' | 'pillars';

export function PeakClimbingTrustBandSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: PeakClimbingSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<TrustTab>('copy');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  const data = useMemo(
    () => normalizePeakClimbingTrustBandData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.pillars.length - 1));
  const selectedPillar = data.pillars[safeIdx] || null;

  function commit(next: PeakClimbingTrustBandData) {
    onChange({
      heading: next.title,
      subheading: next.description || null,
      contentJson: serializePeakClimbingTrustBandContent(contentJson, next),
    });
  }

  function updatePillar(index: number, patch: Partial<PeakTrustPillar>) {
    commit({
      ...data,
      pillars: data.pillars.map((p, i) => (i === index ? { ...p, ...patch } : p)),
    });
  }

  function addPillar() {
    const nextPillar: PeakTrustPillar = {
      id: `pillar-${Date.now()}`,
      icon: 'safe',
      title: '1:1 / 1:2 Sherpa Ratio',
      description:
        'Dedicated summit-day climbing Sherpa ratios tailored to your pace and technical comfort.',
    };
    const nextPillars = [...data.pillars, nextPillar];
    commit({ ...data, pillars: nextPillars });
    setSelectedIdx(nextPillars.length - 1);
    setActiveTab('pillars');
  }

  function removePillar(index: number) {
    commit({ ...data, pillars: data.pillars.filter((_, i) => i !== index) });
    setSelectedIdx(Math.max(0, index - 1));
  }

  return (
    <div className="home-hero-studio pc-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 7 · Deep Navy Trust &amp; Custom Expedition Band</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section#peak-climbing-trust-band.region-trust-band</code> on{' '}
            <code>peak-climbing-nepal.html</code> — deep navy gradient banner with centered heading,
            alpine leadership statement, emerald inquiry CTA, and 2×2 glass trust pillars. Click any
            zone to edit.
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
            onClick={() => {
              commit({
                ...DEFAULT_PEAK_CLIMBING_TRUST_BAND_DATA,
                pillars: DEFAULT_PEAK_CLIMBING_TRUST_BAND_DATA.pillars.map((p) => ({ ...p })),
              });
              setSelectedIdx(0);
            }}
          >
            <RotateCcw size={13} /> Load Live Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard CTA Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className={`pc-trust-canvas${viewport === 'mobile' ? ' is-mobile-preview' : ''}`}>
        <div
          role="button"
          tabIndex={0}
          className={`pc-trust-head about-studio-zone about-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('copy')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
        >
          <h3 className="pc-trust-title">{data.title}</h3>
          <p className="pc-trust-desc">{data.description}</p>
          {data.ctaLabel && <span className="pc-btn-primary">{data.ctaLabel}</span>}
        </div>

        <div className="pc-trust-pillars">
          {data.pillars.map((pillar, idx) => (
            <div
              key={pillar.id || idx}
              role="button"
              tabIndex={0}
              className={`pc-trust-pillar${activeTab === 'pillars' && safeIdx === idx ? ' is-selected' : ''}`}
              onClick={() => {
                setSelectedIdx(idx);
                setActiveTab('pillars');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setSelectedIdx(idx);
                  setActiveTab('pillars');
                }
              }}
            >
              <span className="pc-trust-pillar-icon">
                <PeakTrustIcon icon={pillar.icon} size={18} />
              </span>
              <div>
                <strong>{pillar.title}</strong>
                <span>{pillar.description}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'copy' ? ' active' : ''}`}
          onClick={() => setActiveTab('copy')}
        >
          Headline &amp; CTA Button
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'pillars' ? ' active' : ''}`}
          onClick={() => setActiveTab('pillars')}
        >
          Trust Pillars ({data.pillars.length})
        </button>
      </div>

      {activeTab === 'copy' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Band Headline (H2)</label>
            <input
              value={data.title}
              onChange={(e) => commit({ ...data, title: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Leadership Statement</label>
            <RichTextarea
              rows={3}
              value={data.description}
              onChange={(e) => commit({ ...data, description: e.target.value })}
            />
          </div>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>CTA Button Label</label>
              <input
                value={data.ctaLabel}
                onChange={(e) => commit({ ...data, ctaLabel: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>CTA Button Action</label>
              <select
                value={data.ctaMode}
                onChange={(e) =>
                  commit({
                    ...data,
                    ctaMode: e.target.value === 'link' ? 'link' : 'inquiry',
                  })
                }
              >
                <option value="inquiry">Open Inquiry Modal (.open-inquiry-btn)</option>
                <option value="link">Navigate to Custom URL</option>
              </select>
            </div>
          </div>
          {data.ctaMode === 'link' && (
            <div className="form-field" style={{ marginTop: 12, marginBottom: 0 }}>
              <label>CTA Destination URL</label>
              <input
                value={data.ctaHref}
                onChange={(e) => commit({ ...data, ctaHref: e.target.value })}
                placeholder="custom-plan"
              />
            </div>
          )}
        </div>
      )}

      {activeTab === 'pillars' && (
        <div className="about-studio-panel">
          <div className="pc-item-pills">
            {data.pillars.map((pillar, idx) => (
              <button
                key={pillar.id || idx}
                type="button"
                className={`pc-item-pill${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                {idx + 1}. {pillar.title}
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addPillar}>
              <Plus size={13} /> Add Pillar
            </button>
          </div>

          {selectedPillar ? (
            <>
              <div className="pc-item-toolbar">
                <strong style={{ fontSize: '0.86rem', color: '#0c2b4e' }}>
                  Editing Pillar {safeIdx + 1}: {selectedPillar.title}
                </strong>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => removePillar(safeIdx)}
                >
                  <Trash2 size={13} /> Remove
                </button>
              </div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Pillar Title</label>
                  <input
                    value={selectedPillar.title}
                    onChange={(e) => updatePillar(safeIdx, { title: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Pillar Icon</label>
                  <select
                    value={selectedPillar.icon}
                    onChange={(e) =>
                      updatePillar(safeIdx, { icon: e.target.value as PeakTrustIconKey })
                    }
                  >
                    {PEAK_TRUST_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Pillar Description</label>
                <RichTextarea
                  rows={2}
                  value={selectedPillar.description}
                  onChange={(e) => updatePillar(safeIdx, { description: e.target.value })}
                />
              </div>
            </>
          ) : (
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b' }}>
              No trust pillars yet. Click &ldquo;Add Pillar&rdquo; above.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
