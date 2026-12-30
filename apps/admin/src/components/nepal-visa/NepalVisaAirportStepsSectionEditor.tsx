import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ExternalLink, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_NEPAL_VISA_AIRPORT_STEPS_DATA,
  NepalVisaAirportStepsData,
  NepalVisaArrivalStep,
  normalizeNepalVisaAirportStepsData,
  serializeNepalVisaAirportStepsContent,
} from '../../lib/nepalVisaPresets';
import type { NepalVisaSectionEditorBaseProps } from './NepalVisaSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type StepsTab = 'header' | 'steps';

export function NepalVisaAirportStepsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: NepalVisaSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<StepsTab>('steps');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeNepalVisaAirportStepsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.steps.length - 1));
  const selectedStep = data.steps[safeIdx];

  function commit(next: NepalVisaAirportStepsData) {
    onChange({
      heading: next.heading,
      subheading: next.intro,
      contentJson: serializeNepalVisaAirportStepsContent(contentJson, next),
    });
  }

  function update(patch: Partial<NepalVisaAirportStepsData>) {
    commit({ ...data, ...patch });
  }

  function updateStep(idx: number, patch: Partial<NepalVisaArrivalStep>) {
    const nextSteps = data.steps.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    update({ steps: nextSteps });
  }

  function addStep() {
    const num = String(data.steps.length + 1);
    const next: NepalVisaArrivalStep = {
      id: `step-${Date.now()}`,
      stepNumber: num,
      title: `Station ${num}`,
      primaryOptionLabel: '',
      description: 'Describe what travelers need to do at this KTM arrival station.',
      linkLabel: '',
      linkUrl: '',
      afterLinkText: '',
      secondaryOptionLabel: '',
      secondaryDescription: '',
    };
    const nextSteps = [...data.steps, next];
    update({ steps: nextSteps });
    setSelectedIdx(nextSteps.length - 1);
    setActiveTab('steps');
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

  function removeStep(idx: number) {
    const nextSteps = data.steps
      .filter((_, i) => i !== idx)
      .map((s, i) => ({ ...s, stepNumber: String(i + 1) }));
    update({ steps: nextSteps });
    setSelectedIdx(Math.max(0, Math.min(idx, nextSteps.length - 1)));
  }

  return (
    <div className="home-hero-studio nv-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · KTM Airport Arrival Steps (#airport-procedure)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#airport-procedure</code> on <code>/nepal-visa</code> — vertical stack of <code>.visa-step-card</code> cards with circular emerald number badges (1, 2, 3), optional Option A / Option B blocks, and clickable official portal links.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_NEPAL_VISA_AIRPORT_STEPS_DATA })}
          >
            <RotateCcw size={13} /> Load KTM 3-Step Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Timeline Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="nv-preview-surface">
        <div
          role="button"
          tabIndex={0}
          className={`nv-zone nv-zone--light${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3 className="nv-sec-h2">{data.heading}</h3>
          <p className="nv-sec-intro">{data.intro}</p>
        </div>

        <div className="nv-steps-stack">
          {data.steps.map((step, idx) => (
            <div
              key={step.id}
              role="button"
              tabIndex={0}
              className={`nv-step-card${activeTab === 'steps' && safeIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedIdx(idx);
                setActiveTab('steps');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setSelectedIdx(idx);
                  setActiveTab('steps');
                }
              }}
            >
              <div className="nv-step-badge">{step.stepNumber || idx + 1}</div>
              <div className="nv-step-content">
                <h4>{step.title || `Step ${idx + 1}`}</h4>
                <p>
                  {step.primaryOptionLabel && <strong>{step.primaryOptionLabel} </strong>}
                  {step.description}
                  {step.linkLabel && (
                    <>
                      {' '}
                      <span className="nv-inline-link">
                        {step.linkLabel} <ExternalLink size={11} />
                      </span>
                      .
                    </>
                  )}
                  {step.afterLinkText && <> {step.afterLinkText}</>}
                </p>
                {(step.secondaryOptionLabel || step.secondaryDescription) && (
                  <p style={{ marginTop: 6 }}>
                    {step.secondaryOptionLabel && <strong>{step.secondaryOptionLabel} </strong>}
                    {step.secondaryDescription}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['steps', `Arrival Stations (${data.steps.length})`],
            ['header', 'Section Heading & Intro'],
          ] as Array<[StepsTab, string]>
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

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading (H2)</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Intro Paragraph</label>
            <RichTextarea
              rows={2}
              value={data.intro}
              onChange={(e) => update({ intro: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'steps' && (
        <div className="about-studio-panel">
          <div className="nv-chip-bar">
            {data.steps.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                className={`nv-chip${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <span className="nv-chip-num">{s.stepNumber || idx + 1}</span>
                <span>{s.title || `Step ${idx + 1}`}</span>
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addStep}>
              <Plus size={13} /> Add Step
            </button>
          </div>

          {selectedStep && (
            <div className="nv-editor-box">
              <div className="nv-editor-box-head">
                <strong>Editing Step {selectedStep.stepNumber || safeIdx + 1}</strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move up"
                    disabled={safeIdx === 0}
                    onClick={() => moveStep(safeIdx, -1)}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move down"
                    disabled={safeIdx === data.steps.length - 1}
                    onClick={() => moveStep(safeIdx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Remove step"
                    disabled={data.steps.length <= 1}
                    onClick={() => removeStep(safeIdx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Step Badge Number</label>
                  <input
                    value={selectedStep.stepNumber}
                    onChange={(e) => updateStep(safeIdx, { stepNumber: e.target.value })}
                    placeholder="1"
                  />
                </div>
                <div className="form-field">
                  <label>Step Card Title (H3)</label>
                  <input
                    value={selectedStep.title}
                    onChange={(e) => updateStep(safeIdx, { title: e.target.value })}
                    placeholder="Fill the Electronic Visa Application"
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Optional Lead Bold Prefix (e.g. Option A (Recommended):)</label>
                <input
                  value={selectedStep.primaryOptionLabel}
                  onChange={(e) => updateStep(safeIdx, { primaryOptionLabel: e.target.value })}
                  placeholder="Leave blank for standard single-paragraph steps"
                />
              </div>

              <div className="form-field">
                <label>Main Step Instructions</label>
                <RichTextarea
                  rows={3}
                  value={selectedStep.description}
                  onChange={(e) => updateStep(safeIdx, { description: e.target.value })}
                />
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Optional Inline Official Link Label</label>
                  <input
                    value={selectedStep.linkLabel}
                    onChange={(e) => updateStep(safeIdx, { linkLabel: e.target.value })}
                    placeholder="nepaliport.immigration.gov.np"
                  />
                </div>
                <div className="form-field">
                  <label>Optional Inline Official Link URL</label>
                  <input
                    value={selectedStep.linkUrl}
                    onChange={(e) => updateStep(safeIdx, { linkUrl: e.target.value })}
                    placeholder="https://nepaliport.immigration.gov.np"
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Optional Follow-up Sentence After Link</label>
                <input
                  value={selectedStep.afterLinkText}
                  onChange={(e) => updateStep(safeIdx, { afterLinkText: e.target.value })}
                  placeholder="Print out the confirmation barcode slip."
                />
              </div>

              <div className="cms-form-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Optional Second Line Prefix (e.g. Option B:)</label>
                  <input
                    value={selectedStep.secondaryOptionLabel}
                    onChange={(e) => updateStep(safeIdx, { secondaryOptionLabel: e.target.value })}
                    placeholder="Option B:"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Optional Second Line Text</label>
                  <RichTextarea
                    rows={2}
                    value={selectedStep.secondaryDescription}
                    onChange={(e) => updateStep(safeIdx, { secondaryDescription: e.target.value })}
                    placeholder="Use one of the touch-screen electronic kiosk terminals..."
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
