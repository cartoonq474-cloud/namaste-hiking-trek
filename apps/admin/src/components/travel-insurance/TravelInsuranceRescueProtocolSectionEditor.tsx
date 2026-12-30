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
  DEFAULT_TRAVEL_INSURANCE_RESCUE_DATA,
  normalizeTravelInsuranceRescueData,
  RescueProtocolStepItem,
  serializeTravelInsuranceRescueContent,
  TravelInsuranceRescueProtocolData,
} from '../../lib/travelInsurancePresets';
import type { TravelInsuranceSectionEditorBaseProps } from './TravelInsuranceSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type RescueTab = 'steps' | 'header';

export function TravelInsuranceRescueProtocolSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelInsuranceSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<RescueTab>('steps');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeTravelInsuranceRescueData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TravelInsuranceRescueProtocolData) {
    onChange({
      heading: next.heading,
      subheading: next.lead || null,
      contentJson: serializeTravelInsuranceRescueContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelInsuranceRescueProtocolData>) {
    commit({ ...data, ...patch });
  }

  function updateStep(idx: number, patch: Partial<RescueProtocolStepItem>) {
    const steps = data.steps.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    update({ steps });
  }

  function addStep() {
    const nextNum = String(data.steps.length + 1);
    const steps: RescueProtocolStepItem[] = [
      ...data.steps,
      {
        stepNumber: nextNum,
        title: 'New Emergency Protocol Step',
        description: 'Describe what happens during this stage of mountain rescue coordination.',
      },
    ];
    update({ steps });
    setSelectedIdx(steps.length - 1);
    setActiveTab('steps');
  }

  function removeStep(idx: number) {
    if (data.steps.length <= 1) return;
    const steps = data.steps
      .filter((_, i) => i !== idx)
      .map((s, i) => ({ ...s, stepNumber: String(i + 1) }));
    update({ steps });
    setSelectedIdx(Math.max(0, Math.min(selectedIdx, steps.length - 1)));
  }

  function moveStep(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.steps.length) return;
    const copy = [...data.steps];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    const renumbered = copy.map((s, i) => ({ ...s, stepNumber: String(i + 1) }));
    update({ steps: renumbered });
    setSelectedIdx(target);
  }

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.steps.length - 1));
  const activeStep = data.steps[safeIdx];

  return (
    <div className="home-hero-studio ins-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 6 · Emergency Rescue Protocol Timeline (#{data.anchorId})</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#rescue-protocol</code> on <code>/travel-insurance</code> — vertical connected timeline (<code>.ins-protocol-timeline</code>) with emerald circular step markers walking through trail triage, dispatch, Airbus H125 evacuation, and Kathmandu hospital admission. Click any step to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_TRAVEL_INSURANCE_RESCUE_DATA })}
          >
            <RotateCcw size={13} /> Reset Protocol Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Timeline Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="ins-studio-canvas-surface">
        <div
          className="ins-studio-section-head"
          style={{ cursor: 'pointer' }}
          onClick={() => setActiveTab('header')}
        >
          <h3 className="ins-studio-section-title">{data.heading}</h3>
          {data.lead && <p className="ins-studio-section-lead">{data.lead}</p>}
        </div>

        <div className="ins-studio-timeline">
          {data.steps.map((step, idx) => (
            <div
              key={`${step.title}-${idx}`}
              role="button"
              tabIndex={0}
              className={`ins-studio-step-card${activeTab === 'steps' && safeIdx === idx ? ' is-selected' : ''}`}
              onClick={() => {
                setActiveTab('steps');
                setSelectedIdx(idx);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setActiveTab('steps');
                  setSelectedIdx(idx);
                }
              }}
            >
              <div className="ins-studio-step-num">
                {step.stepNumber || idx + 1}
              </div>
              <div>
                <h4 className="ins-studio-step-title">{step.title}</h4>
                <p className="ins-studio-step-desc">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'steps' ? ' active' : ''}`}
          onClick={() => setActiveTab('steps')}
        >
          Protocol Steps ({data.steps.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Heading &amp; Anchor
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Section Heading</label>
              <input
                value={data.heading}
                onChange={(e) => update({ heading: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>HTML Anchor ID</label>
              <input
                value={data.anchorId}
                onChange={(e) =>
                  update({ anchorId: e.target.value.replace(/^#/, '') })
                }
              />
            </div>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Lead Intro Paragraph</label>
            <RichTextarea
              rows={2}
              value={data.lead}
              onChange={(e) => update({ lead: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'steps' && (
        <div className="about-studio-panel">
          <div className="eq-studio-items-editor-split">
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <strong style={{ fontSize: '0.82rem', color: '#334155' }}>
                  Steps ({data.steps.length})
                </strong>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={addStep}
                >
                  <Plus size={13} /> Add Step
                </button>
              </div>
              <div className="eq-studio-items-rail">
                {data.steps.map((step, idx) => (
                  <button
                    key={`${step.title}-${idx}`}
                    type="button"
                    className={`eq-studio-rail-btn${safeIdx === idx ? ' active' : ''}`}
                    onClick={() => setSelectedIdx(idx)}
                  >
                    <span className="eq-studio-rail-num">
                      {step.stepNumber || idx + 1}
                    </span>
                    <span style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          color: '#0f172a',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {step.title || 'Untitled step'}
                      </div>
                      <div style={{ fontSize: '0.71rem', color: '#64748b' }}>
                        Step {step.stepNumber || idx + 1}
                      </div>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {activeStep && (
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: 14,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  <strong style={{ fontSize: '0.86rem', color: '#0f172a' }}>
                    Editing Step #{safeIdx + 1}
                  </strong>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={safeIdx === 0}
                      onClick={() => moveStep(safeIdx, -1)}
                      title="Move up"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={safeIdx === data.steps.length - 1}
                      onClick={() => moveStep(safeIdx, 1)}
                      title="Move down"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={data.steps.length <= 1}
                      onClick={() => removeStep(safeIdx)}
                      title="Remove step"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Step Badge Number</label>
                    <input
                      value={activeStep.stepNumber}
                      onChange={(e) =>
                        updateStep(safeIdx, { stepNumber: e.target.value })
                      }
                      placeholder={String(safeIdx + 1)}
                    />
                  </div>
                  <div className="form-field">
                    <label>Step Title</label>
                    <input
                      value={activeStep.title}
                      onChange={(e) =>
                        updateStep(safeIdx, { title: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Step Protocol Description</label>
                  <RichTextarea
                    rows={3}
                    value={activeStep.description}
                    onChange={(e) =>
                      updateStep(safeIdx, { description: e.target.value })
                    }
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
