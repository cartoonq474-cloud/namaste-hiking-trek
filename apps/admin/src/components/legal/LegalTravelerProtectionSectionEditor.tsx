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
  DEFAULT_LEGAL_PROTECTION_DATA,
  LegalIconKey,
  LegalProtectionPillar,
  LegalTravelerProtectionData,
  normalizeLegalProtectionData,
  serializeLegalProtectionContent,
} from '../../lib/legalDocumentsPresets';
import {
  LEGAL_ICON_OPTIONS,
  LegalIcon,
  LegalSectionEditorBaseProps,
} from './LegalSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type ProtectionTab = 'pillars' | 'header';

export function LegalTravelerProtectionSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: LegalSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<ProtectionTab>('pillars');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeLegalProtectionData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: LegalTravelerProtectionData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeLegalProtectionContent(contentJson, next),
    });
  }

  function update(patch: Partial<LegalTravelerProtectionData>) {
    commit({ ...data, ...patch });
  }

  function updatePillar(idx: number, patch: Partial<LegalProtectionPillar>) {
    commit({
      ...data,
      pillars: data.pillars.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    });
  }

  function movePillar(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.pillars.length) return;
    const copy = [...data.pillars];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ pillars: copy });
    setSelectedIdx(target);
  }

  const safeIdx = data.pillars.length > 0 ? Math.min(selectedIdx, data.pillars.length - 1) : -1;
  const activePillar = safeIdx >= 0 ? data.pillars[safeIdx] : null;

  return (
    <div className="home-hero-studio legal-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · Why Legal Registration Protects Your Trek (4 Pillars)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#traveler-protection</code> (<code>.protection-grid</code>) on <code>/legal-documents</code> — 4-column protection cards with rounded emerald icon badges covering Central Bank payments, helicopter rescue, legitimate permits, and mandatory crew insurance.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_LEGAL_PROTECTION_DATA,
                pillars: DEFAULT_LEGAL_PROTECTION_DATA.pillars.map((p) => ({ ...p })),
              })
            }
          >
            <RotateCcw size={13} /> Load 4 Default Pillars
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Feature Grid
            </button>
          )}
        </div>
      </div>

      {/* Live 4-Column Protection Pillars Preview */}
      <div className="about-studio-surface">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3>{data.heading}</h3>
          <p className="about-studio-muted-p">{data.subheading}</p>
        </div>

        <div className="legal-studio-protection-grid">
          {data.pillars.map((pillar, idx) => (
            <button
              key={idx}
              type="button"
              className={`legal-studio-protection-card${activeTab === 'pillars' && safeIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedIdx(idx);
                setActiveTab('pillars');
              }}
            >
              <span className="legal-studio-protection-icon">
                <LegalIcon name={pillar.icon} size={22} />
              </span>
              <h4>{pillar.title || 'Protection Pillar'}</h4>
              <p>{pillar.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'pillars' ? ' active' : ''}`}
          onClick={() => setActiveTab('pillars')}
        >
          Protection Pillars ({data.pillars.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Header
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Section Intro</label>
            <RichTextarea
              rows={2}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'pillars' && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 10, flexWrap: 'wrap' }}>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0C2B4E' }}>
              {activePillar
                ? `Editing Pillar #${safeIdx + 1}: ${activePillar.title || 'Untitled'}`
                : 'Select or add a protection pillar'}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {activePillar && (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeIdx === 0}
                    onClick={() => movePillar(safeIdx, -1)}
                  >
                    <ArrowUp size={13} /> Move Left
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeIdx === data.pillars.length - 1}
                    onClick={() => movePillar(safeIdx, 1)}
                  >
                    <ArrowDown size={13} /> Move Right
                  </button>
                </>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  const next: LegalProtectionPillar[] = [
                    ...data.pillars,
                    {
                      icon: 'shield_check',
                      title: 'New Traveler Safeguard',
                      description: 'Explain how statutory licensing protects international trekkers.',
                    },
                  ];
                  commit({ ...data, pillars: next });
                  setSelectedIdx(next.length - 1);
                }}
              >
                <Plus size={14} /> Add Pillar
              </button>
            </div>
          </div>

          {activePillar && (
            <div className="nht-repeat-item is-selected-card">
              <div className="nht-repeat-item-head">
                <span>
                  Pillar #{safeIdx + 1} · {activePillar.title}
                </span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  title="Remove pillar"
                  onClick={() => {
                    const next = data.pillars.filter((_, i) => i !== safeIdx);
                    commit({ ...data, pillars: next });
                    setSelectedIdx(Math.max(0, safeIdx - 1));
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Pillar Heading</label>
                  <input
                    value={activePillar.title}
                    onChange={(e) => updatePillar(safeIdx, { title: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Emerald Icon Badge</label>
                  <select
                    value={activePillar.icon}
                    onChange={(e) =>
                      updatePillar(safeIdx, { icon: e.target.value as LegalIconKey })
                    }
                  >
                    {LEGAL_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Explanation Paragraph</label>
                <RichTextarea
                  rows={3}
                  value={activePillar.description}
                  onChange={(e) => updatePillar(safeIdx, { description: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
