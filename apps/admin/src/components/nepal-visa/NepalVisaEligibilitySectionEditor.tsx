import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_NEPAL_VISA_ELIGIBILITY_DATA,
  NepalVisaEligibilityData,
  NepalVisaEligibilityRule,
  NepalVisaEligibilityTone,
  NepalVisaIconKey,
  normalizeNepalVisaEligibilityData,
  serializeNepalVisaEligibilityContent,
} from '../../lib/nepalVisaPresets';
import {
  NEPAL_VISA_ICON_OPTIONS,
  NepalVisaSectionEditorBaseProps,
  renderNepalVisaIcon,
} from './NepalVisaSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type EligTab = 'header' | 'rules';

function getToneColor(tone: NepalVisaEligibilityTone): string {
  if (tone === 'restricted') return '#D97706';
  if (tone === 'info') return '#2563EB';
  return '#10B981';
}

function getToneLabel(tone: NepalVisaEligibilityTone): string {
  switch (tone) {
    case 'exempt':
      return 'Visa Exempt (Emerald)';
    case 'gratis':
      return 'Gratis / Free Visa (Emerald)';
    case 'restricted':
      return 'Advance Embassy Visa (Amber)';
    case 'info':
      return 'General Rule (Blue)';
  }
}

export function NepalVisaEligibilitySectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: NepalVisaSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<EligTab>('rules');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeNepalVisaEligibilityData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.rules.length - 1));
  const selectedRule = data.rules[safeIdx];

  function commit(next: NepalVisaEligibilityData) {
    onChange({
      heading: next.heading,
      subheading: next.intro,
      contentJson: serializeNepalVisaEligibilityContent(contentJson, next),
    });
  }

  function update(patch: Partial<NepalVisaEligibilityData>) {
    commit({ ...data, ...patch });
  }

  function updateRule(idx: number, patch: Partial<NepalVisaEligibilityRule>) {
    const nextRules = data.rules.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    update({ rules: nextRules });
  }

  function addRule() {
    const next: NepalVisaEligibilityRule = {
      id: `elig-${Date.now()}`,
      tone: 'info',
      icon: 'globe',
      label: 'Children Under 10 Years',
      description:
        'Foreign children under 10 years of age receive a gratis visa on arrival (US citizens subject to reciprocal policy).',
    };
    const nextRules = [...data.rules, next];
    update({ rules: nextRules });
    setSelectedIdx(nextRules.length - 1);
    setActiveTab('rules');
  }

  function moveRule(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.rules.length) return;
    const copy = [...data.rules];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ rules: copy });
    setSelectedIdx(target);
  }

  function removeRule(idx: number) {
    const nextRules = data.rules.filter((_, i) => i !== idx);
    update({ rules: nextRules });
    setSelectedIdx(Math.max(0, Math.min(idx, nextRules.length - 1)));
  }

  return (
    <div className="home-hero-studio nv-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 5 · Nationalities &amp; Visa Exemptions (#eligibility)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#eligibility</code> on <code>/nepal-visa</code> — stacked white policy cards with emerald exemption/SAARC icons and amber warning icons for advance-visa nationalities. Click any card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_NEPAL_VISA_ELIGIBILITY_DATA })}
          >
            <RotateCcw size={13} /> Load Nationality Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Text Block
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

        <div className="nv-elig-list">
          {data.rules.map((rule, idx) => {
            const color = getToneColor(rule.tone);
            return (
              <div
                key={rule.id}
                role="button"
                tabIndex={0}
                className={`nv-elig-card nv-elig-card--${rule.tone}${activeTab === 'rules' && safeIdx === idx ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedIdx(idx);
                  setActiveTab('rules');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setSelectedIdx(idx);
                    setActiveTab('rules');
                  }
                }}
              >
                <span className="nv-elig-lead">
                  <span style={{ display: 'inline-flex', color }}>
                    {renderNepalVisaIcon(rule.icon, 16, color)}
                  </span>
                  <strong>{rule.label || 'Nationality Group'}:</strong>
                </span>{' '}
                <span>{rule.description}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['rules', `Eligibility Cards (${data.rules.length})`],
            ['header', 'Section Heading & Intro'],
          ] as Array<[EligTab, string]>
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

      {activeTab === 'rules' && (
        <div className="about-studio-panel">
          <div className="nv-chip-bar">
            {data.rules.map((r, idx) => (
              <button
                key={r.id}
                type="button"
                className={`nv-chip${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                {renderNepalVisaIcon(r.icon, 13, getToneColor(r.tone))}
                <span>{r.label || `Rule ${idx + 1}`}</span>
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addRule}>
              <Plus size={13} /> Add Nationality Rule
            </button>
          </div>

          {selectedRule && (
            <div className="nv-editor-box">
              <div className="nv-editor-box-head">
                <strong>Editing Policy {safeIdx + 1}: {selectedRule.label}</strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move up"
                    disabled={safeIdx === 0}
                    onClick={() => moveRule(safeIdx, -1)}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move down"
                    disabled={safeIdx === data.rules.length - 1}
                    onClick={() => moveRule(safeIdx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Remove rule"
                    disabled={data.rules.length <= 1}
                    onClick={() => removeRule(safeIdx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Nationality / Group Label</label>
                  <input
                    value={selectedRule.label}
                    onChange={(e) => updateRule(safeIdx, { label: e.target.value })}
                    placeholder="Indian Nationals"
                  />
                </div>
                <div className="form-field">
                  <label>Policy Status Tone</label>
                  <select
                    value={selectedRule.tone}
                    onChange={(e) => {
                      const tone = e.target.value as NepalVisaEligibilityTone;
                      const autoIcon: NepalVisaIconKey =
                        tone === 'restricted'
                          ? 'alert_triangle'
                          : tone === 'gratis'
                            ? 'globe'
                            : tone === 'info'
                              ? 'info'
                              : 'check_circle';
                      updateRule(safeIdx, { tone, icon: autoIcon });
                    }}
                  >
                    {(['exempt', 'gratis', 'restricted', 'info'] as NepalVisaEligibilityTone[]).map(
                      (t) => (
                        <option key={t} value={t}>
                          {getToneLabel(t)}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label>Icon</label>
                <select
                  value={selectedRule.icon}
                  onChange={(e) =>
                    updateRule(safeIdx, { icon: e.target.value as NepalVisaIconKey })
                  }
                >
                  {NEPAL_VISA_ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Policy Details</label>
                <RichTextarea
                  rows={3}
                  value={selectedRule.description}
                  onChange={(e) => updateRule(safeIdx, { description: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
