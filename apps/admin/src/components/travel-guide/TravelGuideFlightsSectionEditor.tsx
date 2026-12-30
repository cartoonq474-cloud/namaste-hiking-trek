import { useMemo, useState } from 'react';
import { AlertTriangle, Lightbulb, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';
import {
  DEFAULT_TRAVEL_GUIDE_FLIGHTS_DATA,
  normalizeTravelGuideFlightsData,
  serializeTravelGuideFlightsContent,
  TravelGuideCalloutTone,
  TravelGuideFlightsData,
} from '../../lib/travelGuidePresets';
import type { TravelGuideSectionEditorBaseProps } from './TravelGuideSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type FlightsTab = 'narrative' | 'callout';

export function TravelGuideFlightsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelGuideSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<FlightsTab>('narrative');

  const data = useMemo(
    () => normalizeTravelGuideFlightsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TravelGuideFlightsData) {
    onChange({
      heading: next.heading,
      subheading: null,
      contentJson: serializeTravelGuideFlightsContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelGuideFlightsData>) {
    commit({ ...data, ...patch });
  }

  const toneClass =
    data.calloutTone === 'warning'
      ? 'warning'
      : data.calloutTone === 'emerald'
        ? 'emerald'
        : 'info';

  return (
    <div className="home-hero-studio tg-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 7 · Domestic Flights &amp; Weather Delays Studio (#flights)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#flights</code> on <code>nepal-travel-guide.html</code> — VFR mountain airstrip advisory (Lukla &amp; Jomsom) paired with the alpine info callout box (<code>.guide-callout-info</code>) recommending 1–2 Kathmandu buffer days.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_TRAVEL_GUIDE_FLIGHTS_DATA })}
          >
            <RotateCcw size={13} /> Load Flights Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Text Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring #flights */}
      <div className="about-studio-surface">
        <div
          role="button"
          tabIndex={0}
          className={`tg-studio-article-head about-studio-zone${activeTab === 'narrative' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('narrative')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('narrative')}
        >
          <h3 className="about-studio-left-h3">{data.heading}</h3>
          <p className="about-studio-body-p">{data.body}</p>
        </div>

        <div
          role="button"
          tabIndex={0}
          className={`tg-studio-callout tg-studio-callout--${toneClass} about-studio-zone${activeTab === 'callout' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('callout')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('callout')}
        >
          <div className={`tg-studio-callout-icon tg-studio-callout-icon--${toneClass}`}>
            {toneClass === 'warning' ? (
              <AlertTriangle size={20} />
            ) : toneClass === 'emerald' ? (
              <ShieldCheck size={20} />
            ) : (
              <Lightbulb size={20} />
            )}
          </div>
          <div>
            <div className={`tg-studio-callout-title tg-studio-callout-title--${toneClass}`}>
              {data.calloutTitle}
            </div>
            <p className={`tg-studio-callout-body tg-studio-callout-body--${toneClass}`}>
              {data.calloutBody}
            </p>
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'narrative' ? ' active' : ''}`}
          onClick={() => setActiveTab('narrative')}
        >
          Heading &amp; Flight Advisory
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'callout' ? ' active' : ''}`}
          onClick={() => setActiveTab('callout')}
        >
          Buffer Days Callout Box
        </button>
      </div>

      {activeTab === 'narrative' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section H2 Heading</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>VFR Mountain Flights Narrative</label>
            <RichTextarea
              rows={4}
              value={data.body}
              onChange={(e) => update({ body: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'callout' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Callout Headline</label>
              <input
                value={data.calloutTitle}
                onChange={(e) => update({ calloutTitle: e.target.value })}
                placeholder="Golden Rule for International Flights"
              />
            </div>
            <div className="form-field">
              <label>Callout Visual Theme</label>
              <select
                value={data.calloutTone}
                onChange={(e) =>
                  update({ calloutTone: e.target.value as TravelGuideCalloutTone })
                }
              >
                <option value="info">Alpine Info Blue (Default on Live)</option>
                <option value="warning">Amber Warning</option>
                <option value="emerald">Emerald Highlight</option>
              </select>
            </div>
          </div>
          <div className="form-field">
            <label>Callout Guidance Text</label>
            <RichTextarea
              rows={3}
              value={data.calloutBody}
              onChange={(e) => update({ calloutBody: e.target.value })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
