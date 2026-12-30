import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CsrTrailVoiceItem,
  CsrTrailVoicesData,
  DEFAULT_CSR_TRAIL_VOICES_DATA,
  normalizeCsrTrailVoicesData,
  serializeCsrTrailVoicesContent,
} from '../../lib/csrPresets';
import type { CsrSectionEditorBaseProps } from './CsrSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type VoicesTab = 'voices' | 'header';

export function CsrTrailVoicesSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CsrSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<VoicesTab>('voices');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeCsrTrailVoicesData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: CsrTrailVoicesData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeCsrTrailVoicesContent(contentJson, next),
    });
  }

  function updateVoice(idx: number, patch: Partial<CsrTrailVoiceItem>) {
    commit({
      ...data,
      voices: data.voices.map((v, i) => (i === idx ? { ...v, ...patch } : v)),
    });
  }

  function moveVoice(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.voices.length) return;
    const copy = [...data.voices];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, voices: copy });
    setSelectedIdx(target);
  }

  const safeIdx = data.voices.length > 0 ? Math.min(selectedIdx, data.voices.length - 1) : -1;
  const activeVoice = safeIdx >= 0 ? data.voices[safeIdx] : null;

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 7 · Authentic Voices from the Trail Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#trail-voices</code> on <code>csr.html</code> — 2-column verified testimony cards from porters, field leaders, and beneficiary village school educators with monogram avatar badges and bottom verification strips.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_CSR_TRAIL_VOICES_DATA,
                voices: DEFAULT_CSR_TRAIL_VOICES_DATA.voices.map((v) => ({ ...v })),
              })
            }
          >
            <RotateCcw size={13} /> Load CSR Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Testimonials Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="about-studio-surface about-studio-surface--tint">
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

        <div className="about-studio-2col">
          {data.voices.map((voice, idx) => (
            <button
              key={idx}
              type="button"
              className={`csr-studio-voice-card${activeTab === 'voices' && safeIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedIdx(idx);
                setActiveTab('voices');
              }}
            >
              <div>
                <div className="csr-studio-voice-head">
                  <span
                    className={`csr-studio-voice-avatar ${voice.avatarTone === 'emerald' ? 'is-emerald' : 'is-navy'}`}
                  >
                    {voice.initials || 'NH'}
                  </span>
                  <div>
                    <h4>{voice.name || 'Speaker Name'}</h4>
                    <div className="csr-studio-voice-meta">{voice.roleMeta}</div>
                  </div>
                </div>
                <p className="csr-studio-voice-quote">{voice.quote}</p>
              </div>
              <div className="csr-studio-voice-verified">
                <Check size={12} /> {voice.verifiedLabel}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'voices' ? ' active' : ''}`}
          onClick={() => setActiveTab('voices')}
        >
          Trail Voices ({data.voices.length})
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
            <input
              value={data.heading}
              onChange={(e) => commit({ ...data, heading: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Section Description</label>
            <RichTextarea
              rows={2}
              value={data.subheading}
              onChange={(e) => commit({ ...data, subheading: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'voices' && (
        <div className="about-studio-panel">
          <div className="csr-studio-chip-row">
            {data.voices.map((v, idx) => (
              <button
                key={idx}
                type="button"
                className={`csr-studio-chip${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <span>{v.initials}</span>
                <strong>{v.name || `Voice #${idx + 1}`}</strong>
              </button>
            ))}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const next: CsrTrailVoiceItem[] = [
                  ...data.voices,
                  {
                    initials: 'NH',
                    avatarTone: data.voices.length % 2 === 1 ? 'emerald' : 'navy',
                    name: '',
                    roleMeta: '',
                    quote: '',
                    verifiedLabel: 'Verified Community Voice',
                  },
                ];
                commit({ ...data, voices: next });
                setSelectedIdx(next.length - 1);
              }}
            >
              <Plus size={13} /> Add Voice Card
            </button>
          </div>

          {activeVoice && safeIdx >= 0 && (
            <div className="nht-repeat-item is-selected-card" style={{ marginBottom: 0 }}>
              <div className="nht-repeat-item-head">
                <span>Voice Card #{safeIdx + 1}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === 0}
                    onClick={() => moveVoice(safeIdx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === data.voices.length - 1}
                    onClick={() => moveVoice(safeIdx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.voices.length <= 1}
                    onClick={() => {
                      commit({
                        ...data,
                        voices: data.voices.filter((_, i) => i !== safeIdx),
                      });
                      setSelectedIdx(Math.max(0, safeIdx - 1));
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Full Name</label>
                  <input
                    value={activeVoice.name}
                    onChange={(e) => updateVoice(safeIdx, { name: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Avatar Initials</label>
                  <input
                    value={activeVoice.initials}
                    maxLength={3}
                    onChange={(e) => updateVoice(safeIdx, { initials: e.target.value.toUpperCase() })}
                  />
                </div>
                <div className="form-field">
                  <label>Avatar Badge Color</label>
                  <select
                    value={activeVoice.avatarTone}
                    onChange={(e) =>
                      updateVoice(safeIdx, {
                        avatarTone: e.target.value as 'navy' | 'emerald',
                      })
                    }
                  >
                    <option value="navy">Deep Navy (Emerald Initials)</option>
                    <option value="emerald">Emerald Green (White Initials)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Verified Footer Badge</label>
                  <input
                    value={activeVoice.verifiedLabel}
                    onChange={(e) => updateVoice(safeIdx, { verifiedLabel: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Role, Tenure &amp; Village / School Metadata</label>
                <input
                  value={activeVoice.roleMeta}
                  onChange={(e) => updateVoice(safeIdx, { roleMeta: e.target.value })}
                />
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Testimonial Quote</label>
                <RichTextarea
                  rows={4}
                  value={activeVoice.quote}
                  onChange={(e) => updateVoice(safeIdx, { quote: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
