import { useMemo } from 'react';
import { AlertTriangle, CheckCircle2, Info, RotateCcw, Sparkles } from 'lucide-react';
import {
  DEFAULT_TRAVEL_INSURANCE_CALLOUT_DATA,
  normalizeTravelInsuranceCalloutData,
  serializeTravelInsuranceCalloutContent,
  TravelInsuranceCalloutData,
  TravelInsuranceCalloutTone,
} from '../../lib/travelInsurancePresets';
import type { TravelInsuranceSectionEditorBaseProps } from './TravelInsuranceSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

export function TravelInsuranceCalloutSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelInsuranceSectionEditorBaseProps) {
  const data = useMemo(
    () => normalizeTravelInsuranceCalloutData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: TravelInsuranceCalloutData) {
    onChange({
      heading: next.title,
      subheading: null,
      contentJson: serializeTravelInsuranceCalloutContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelInsuranceCalloutData>) {
    commit({ ...data, ...patch });
  }

  const toneIcon =
    data.tone === 'info' ? (
      <Info size={20} />
    ) : data.tone === 'success' ? (
      <CheckCircle2 size={20} />
    ) : (
      <AlertTriangle size={20} />
    );

  return (
    <div className="home-hero-studio ins-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Critical 6,000m Altitude Clause Callout</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the top emergency callout banner (<code>.guide-callout.guide-callout-emergency</code>) at the start of the insurance guide body. Highlights the non-negotiable 6,000m helicopter evacuation requirement.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_TRAVEL_INSURANCE_CALLOUT_DATA })}
          >
            <RotateCcw size={13} /> Reset Callout
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Text Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="ins-studio-canvas-surface">
        <div className={`ins-studio-callout ins-studio-callout--${data.tone}`}>
          <div className="ins-studio-callout-badge">{toneIcon}</div>
          <div>
            <h4 className="ins-studio-callout-title">{data.title}</h4>
            <p className="ins-studio-callout-body">
              {data.leadText}
              {data.leadText && data.highlightClause ? ' ' : ''}
              {data.highlightClause && <strong>{data.highlightClause}</strong>}
              {data.highlightClause && data.trailingText ? ' ' : ''}
              {data.trailingText}
            </p>
          </div>
        </div>
      </div>

      {/* Editor Panel */}
      <div className="about-studio-panel">
        <div className="cms-form-grid">
          <div className="form-field">
            <label>Callout Heading</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="The Non-Negotiable 6,000m Altitude Clause"
            />
          </div>
          <div className="form-field">
            <label>Visual Severity Tone</label>
            <select
              value={data.tone}
              onChange={(e) =>
                update({ tone: e.target.value as TravelInsuranceCalloutTone })
              }
            >
              <option value="emergency">Emergency Red (Live Default)</option>
              <option value="warning">Warning Amber</option>
              <option value="info">Info Blue</option>
              <option value="success">Success Emerald</option>
            </select>
          </div>
        </div>

        <div className="form-field">
          <label>Opening Sentence (Before Highlighted Clause)</label>
          <RichTextarea
            rows={2}
            value={data.leadText}
            onChange={(e) => update({ leadText: e.target.value })}
          />
        </div>

        <div className="form-field">
          <label>Bold Highlighted Requirement Clause</label>
          <RichTextarea
            rows={2}
            value={data.highlightClause}
            onChange={(e) => update({ highlightClause: e.target.value })}
          />
        </div>

        <div className="form-field" style={{ marginBottom: 0 }}>
          <label>Closing Consequence Note (After Highlighted Clause)</label>
          <RichTextarea
            rows={2}
            value={data.trailingText}
            onChange={(e) => update({ trailingText: e.target.value })}
          />
        </div>
      </div>
    </div>
  );
}
