import { useMemo } from 'react';
import { Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_FIXED_DEPARTURES_HOW_DATA,
  FixedDeparturesHowItWorksData,
  FixedDeparturesStepItem,
  normalizeFixedDeparturesHowData,
  serializeFixedDeparturesHowContent,
} from '../../lib/fixedDeparturesPresets';
import type { FixedDeparturesSectionEditorBaseProps } from './FixedDeparturesHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

export function FixedDeparturesHowItWorksSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: FixedDeparturesSectionEditorBaseProps) {
  const data = useMemo(
    () => normalizeFixedDeparturesHowData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: FixedDeparturesHowItWorksData) {
    onChange({
      heading: next.heading,
      subheading: next.subtitle || null,
      contentJson: serializeFixedDeparturesHowContent(contentJson, next),
    });
  }

  function update(patch: Partial<FixedDeparturesHowItWorksData>) {
    commit({ ...data, ...patch });
  }

  function updateStep(idx: number, patch: Partial<FixedDeparturesStepItem>) {
    update({
      steps: data.steps.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    });
  }

  function addStep() {
    update({
      steps: [
        ...data.steps,
        {
          stepNumber: String(data.steps.length + 1),
          title: 'New Step',
          description: 'Describe what happens during this step.',
        },
      ],
    });
  }

  function removeStep(idx: number) {
    update({
      steps: data.steps
        .filter((_, i) => i !== idx)
        .map((s, i) => ({ ...s, stepNumber: String(i + 1) })),
    });
  }

  return (
    <div className="home-hero-studio blogs-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · How Fixed Departures Work</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section.fd-how-section</code> — 3-step guide explaining how travelers select dates, place a 24-hour hold or deposit, and trek with licensed Sherpa guides.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_FIXED_DEPARTURES_HOW_DATA,
                steps: DEFAULT_FIXED_DEPARTURES_HOW_DATA.steps.map((s) => ({ ...s })),
              })
            }
          >
            <RotateCcw size={13} /> Load Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Steps Block
            </button>
          )}
        </div>
      </div>

      <div className="nht-sec-fields">
        <div className="nht-sec-grid-2">
          <div className="form-group">
            <label>Section Heading</label>
            <input
              type="text"
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Section Subtitle</label>
            <input
              type="text"
              value={data.subtitle}
              onChange={(e) => update({ subtitle: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gap: 12 }}>
          {data.steps.map((step, idx) => (
            <div key={idx} className="cms-card" style={{ padding: 14, marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong style={{ fontSize: '0.86rem', color: '#0c2b4e' }}>Step {step.stepNumber || idx + 1}</strong>
                <button
                  type="button"
                  className="nht-icon-btn"
                  title="Remove step"
                  onClick={() => removeStep(idx)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="nht-sec-grid-2">
                <div className="form-group">
                  <label>Step Number</label>
                  <input
                    type="text"
                    value={step.stepNumber}
                    onChange={(e) => updateStep(idx, { stepNumber: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Step Title</label>
                  <input
                    type="text"
                    value={step.title}
                    onChange={(e) => updateStep(idx, { title: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Description</label>
                <RichTextarea
                  value={step.description}
                  onChange={(e) => updateStep(idx, { description: e.target.value })}
                  rows={2}
                />
              </div>
            </div>
          ))}
        </div>

        <div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={addStep}>
            <Plus size={14} /> Add Step
          </button>
        </div>
      </div>
    </div>
  );
}
