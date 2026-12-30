import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Monitor,
  Plus,
  RotateCcw,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_RESTRICTED_AREA_TRUST_BAND_DATA,
  normalizeRestrictedAreaTrustBandData,
  RESTRICTED_TRUST_ICON_OPTIONS,
  RestrictedAreaTrustBandData,
  RestrictedAreaTrustPillar,
  RestrictedTrustIconKey,
  serializeRestrictedAreaTrustBandContent,
} from '../../lib/restrictedAreaPresets';
import {
  moveArrayItem,
  renderRestrictedTrustIcon,
  type RestrictedAreaSectionEditorBaseProps,
} from './RestrictedAreaSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

export function RestrictedAreaTrustBandSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: RestrictedAreaSectionEditorBaseProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeRestrictedAreaTrustBandData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.pillars.length - 1));
  const selectedPillar = data.pillars[safeIdx];

  function commit(next: RestrictedAreaTrustBandData) {
    onChange({
      heading: next.title || null,
      subheading: next.description || null,
      contentJson: serializeRestrictedAreaTrustBandContent(contentJson, next),
    });
  }

  function updatePillar(idx: number, patch: Partial<RestrictedAreaTrustPillar>) {
    commit({
      ...data,
      pillars: data.pillars.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    });
  }

  function addPillar() {
    const nextPillars: RestrictedAreaTrustPillar[] = [
      ...data.pillars,
      {
        icon: 'guides',
        title: 'New Operational Pillar',
        description: 'Describe how your agency handles permits, safety, or logistics.',
      },
    ];
    commit({ ...data, pillars: nextPillars });
    setSelectedIdx(nextPillars.length - 1);
  }

  function removePillar(idx: number) {
    const nextPillars = data.pillars.filter((_, i) => i !== idx);
    commit({ ...data, pillars: nextPillars });
    setSelectedIdx(Math.max(0, Math.min(safeIdx, nextPillars.length - 1)));
  }

  return (
    <div className="home-hero-studio ra-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 7 · Deep Navy Trust &amp; Permits Band ({data.pillars.length} Pillars)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section#restricted-area-trust-band.region-trust-band</code> — centered navy gradient conversion band highlighting official Department of Immigration RAP filing, CTA button, and 2×2 frosted trust pillars.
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
                ...DEFAULT_RESTRICTED_AREA_TRUST_BAND_DATA,
                pillars: DEFAULT_RESTRICTED_AREA_TRUST_BAND_DATA.pillars.map((p) => ({ ...p })),
              })
            }
          >
            <RotateCcw size={13} /> Load Live Defaults
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={addPillar}>
            <Plus size={13} /> Add Pillar
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard CTA Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className={`ra-trust-canvas${viewport === 'mobile' ? ' ra-studio-mobile-frame' : ''}`}>
        <div className="ra-trust-header">
          <h3 className="ra-trust-title">{data.title}</h3>
          <p className="ra-trust-desc">{data.description}</p>
          {data.ctaLabel && (
            <span className="ra-btn-primary-preview">{data.ctaLabel}</span>
          )}
        </div>

        <div className="ra-trust-pillars">
          {data.pillars.map((pillar, idx) => (
            <button
              key={`${pillar.title}-${idx}`}
              type="button"
              className={`ra-trust-pillar${safeIdx === idx ? ' is-selected' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <span className="ra-trust-pillar-icon">
                {renderRestrictedTrustIcon(pillar.icon)}
              </span>
              <div>
                <strong>{pillar.title || `Pillar #${idx + 1}`}</strong>
                <span>{pillar.description}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Band Headline & CTA Controls */}
      <div className="about-studio-panel">
        <div className="cms-form-grid">
          <div className="form-field">
            <label>Headline</label>
            <input
              value={data.title}
              onChange={(e) => commit({ ...data, title: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>CTA Button Label</label>
            <input
              value={data.ctaLabel}
              onChange={(e) => commit({ ...data, ctaLabel: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>CTA Action Mode</label>
            <select
              value={data.ctaOpensModal ? 'modal' : 'link'}
              onChange={(e) =>
                commit({ ...data, ctaOpensModal: e.target.value === 'modal' })
              }
            >
              <option value="modal">Open Inquiry Modal (.open-inquiry-btn)</option>
              <option value="link">Navigate to Custom Link</option>
            </select>
          </div>
          <div className="form-field">
            <label>{data.ctaOpensModal ? 'Inquiry Modal Subject' : 'CTA Link URL'}</label>
            {data.ctaOpensModal ? (
              <input
                value={data.ctaInquiryTitle}
                onChange={(e) => commit({ ...data, ctaInquiryTitle: e.target.value })}
              />
            ) : (
              <input
                value={data.ctaHref}
                onChange={(e) => commit({ ...data, ctaHref: e.target.value })}
                placeholder="/custom-plan"
              />
            )}
          </div>
        </div>

        <div className="form-field" style={{ marginBottom: 0 }}>
          <label>Lead Description</label>
          <RichTextarea
            rows={3}
            value={data.description}
            onChange={(e) => commit({ ...data, description: e.target.value })}
          />
        </div>
      </div>

      {/* Selected Pillar Editor */}
      {selectedPillar && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="cms-role-pill">Pillar #{safeIdx + 1}</span>
              <strong style={{ color: '#0c2b4e' }}>{selectedPillar.title}</strong>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safeIdx === 0}
                onClick={() => {
                  commit({
                    ...data,
                    pillars: moveArrayItem(data.pillars, safeIdx, safeIdx - 1),
                  });
                  setSelectedIdx(safeIdx - 1);
                }}
              >
                <ArrowUp size={13} /> Up
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safeIdx === data.pillars.length - 1}
                onClick={() => {
                  commit({
                    ...data,
                    pillars: moveArrayItem(data.pillars, safeIdx, safeIdx + 1),
                  });
                  setSelectedIdx(safeIdx + 1);
                }}
              >
                <ArrowDown size={13} /> Down
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => removePillar(safeIdx)}
              >
                <Trash2 size={13} /> Remove
              </button>
            </div>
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
                  updatePillar(safeIdx, {
                    icon: e.target.value as RestrictedTrustIconKey,
                  })
                }
              >
                {RESTRICTED_TRUST_ICON_OPTIONS.map((opt) => (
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
        </div>
      )}
    </div>
  );
}
