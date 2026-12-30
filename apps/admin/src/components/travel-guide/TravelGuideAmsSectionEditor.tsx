import { useMemo, useState } from 'react';
import { AlertTriangle, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_TRAVEL_GUIDE_AMS_DATA,
  normalizeTravelGuideAmsData,
  serializeTravelGuideAmsContent,
  TravelGuideAmsData,
  TravelGuideAmsRule,
  TravelGuideIconKey,
} from '../../lib/travelGuidePresets';
import {
  TRAVEL_GUIDE_ICON_OPTIONS,
  TravelGuideIcon,
  TravelGuideSectionEditorBaseProps,
} from './TravelGuideSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type AmsTab = 'header' | 'warning' | 'rules';

export function TravelGuideAmsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelGuideSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<AmsTab>('rules');
  const [selectedRule, setSelectedRule] = useState<number>(0);

  const data = useMemo(
    () => normalizeTravelGuideAmsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TravelGuideAmsData) {
    onChange({
      heading: next.heading,
      subheading: next.intro || null,
      contentJson: serializeTravelGuideAmsContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelGuideAmsData>) {
    commit({ ...data, ...patch });
  }

  function updateRule(idx: number, patch: Partial<TravelGuideAmsRule>) {
    update({
      rules: data.rules.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    });
  }

  return (
    <div className="home-hero-studio tg-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · High-Altitude Health &amp; AMS Protocol Studio (#ams)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#ams</code> on <code>nepal-travel-guide.html</code> — intro overview, warm amber Golden Altitude Rule warning callout (<code>.guide-callout-warning</code>), and the 4 vertical acclimatization protocol cards with emerald icon badges.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_TRAVEL_GUIDE_AMS_DATA,
                rules: DEFAULT_TRAVEL_GUIDE_AMS_DATA.rules.map((r) => ({ ...r })),
              })
            }
          >
            <RotateCcw size={13} /> Load AMS Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Steps Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring #ams */}
      <div className="about-studio-surface">
        <div
          role="button"
          tabIndex={0}
          className={`tg-studio-article-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3 className="about-studio-left-h3">{data.heading}</h3>
          <p className="about-studio-body-p">{data.intro}</p>
        </div>

        <div
          role="button"
          tabIndex={0}
          className={`tg-studio-callout tg-studio-callout--warning about-studio-zone${activeTab === 'warning' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('warning')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('warning')}
        >
          <div className="tg-studio-callout-icon tg-studio-callout-icon--warning">
            <AlertTriangle size={20} />
          </div>
          <div>
            <div className="tg-studio-callout-title tg-studio-callout-title--warning">
              {data.warningTitle}
            </div>
            <p className="tg-studio-callout-body tg-studio-callout-body--warning">
              {data.warningBody}
            </p>
          </div>
        </div>

        <div className="tg-studio-ams-stack">
          {data.rules.map((rule, idx) => {
            const isSelected = activeTab === 'rules' && selectedRule === idx;
            return (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                className={`tg-studio-ams-row about-studio-zone${isSelected ? ' is-active' : ''}`}
                onClick={() => {
                  setActiveTab('rules');
                  setSelectedRule(idx);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setActiveTab('rules');
                    setSelectedRule(idx);
                  }
                }}
              >
                <span className="tg-studio-ams-icon">
                  <TravelGuideIcon name={rule.icon} size={18} />
                </span>
                <div>
                  <strong className="tg-studio-ams-title">{rule.title}</strong>
                  <p className="tg-studio-ams-desc">{rule.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Heading &amp; Intro
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'warning' ? ' active' : ''}`}
          onClick={() => setActiveTab('warning')}
        >
          Golden Rule Callout
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'rules' ? ' active' : ''}`}
          onClick={() => setActiveTab('rules')}
        >
          AMS Protocol Cards ({data.rules.length})
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section H2 Heading</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>AMS Intro Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.intro}
              onChange={(e) => update({ intro: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'warning' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Amber Warning Callout Title</label>
            <input
              value={data.warningTitle}
              onChange={(e) => update({ warningTitle: e.target.value })}
              placeholder="The Golden Altitude Rule"
            />
          </div>
          <div className="form-field">
            <label>Warning Guidance Body</label>
            <RichTextarea
              rows={3}
              value={data.warningBody}
              onChange={(e) => update({ warningBody: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'rules' && (
        <div className="about-studio-panel">
          <div className="about-studio-repeat-grid">
            {data.rules.map((rule, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${selectedRule === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedRule(idx)}
              >
                <div className="nht-repeat-head">
                  <strong>Protocol {idx + 1}</strong>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.rules.length <= 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      const next = data.rules.filter((_, i) => i !== idx);
                      update({ rules: next });
                      setSelectedRule(Math.max(0, Math.min(selectedRule, next.length - 1)));
                    }}
                    title="Remove rule"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Rule Title</label>
                    <input
                      value={rule.title}
                      onChange={(e) => updateRule(idx, { title: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Emerald Icon</label>
                    <select
                      value={rule.icon}
                      onChange={(e) =>
                        updateRule(idx, { icon: e.target.value as TravelGuideIconKey })
                      }
                    >
                      {TRAVEL_GUIDE_ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Rule Explanation</label>
                  <RichTextarea
                    rows={3}
                    value={rule.description}
                    onChange={(e) => updateRule(idx, { description: e.target.value })}
                  />
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const next = [
                ...data.rules,
                {
                  icon: 'activity' as TravelGuideIconKey,
                  title: 'New Acclimatization Protocol:',
                  description: 'Add field-tested high-altitude guidance for trekkers.',
                },
              ];
              update({ rules: next });
              setSelectedRule(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Protocol Card
          </button>
        </div>
      )}
    </div>
  );
}
