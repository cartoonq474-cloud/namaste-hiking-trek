import { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  Lock,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CustomPlanFormData,
  CustomPlanPickerOption,
  DEFAULT_BUDGET_OPTIONS,
  DEFAULT_CUSTOM_PLAN_FORM_DATA,
  DEFAULT_DURATION_OPTIONS,
  DEFAULT_TRAVELER_OPTIONS,
  normalizeCustomPlanFormData,
  serializeCustomPlanFormContent,
} from '../../lib/customPlanPresets';
import type { CustomPlanSectionEditorBaseProps } from './CustomPlanHeroSectionEditor';

type FormTab = 'contact' | 'dest_date' | 'travelers_duration' | 'budget' | 'submit';

export function CustomPlanFormSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CustomPlanSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<FormTab>('contact');

  const data = useMemo(
    () => normalizeCustomPlanFormData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: CustomPlanFormData) {
    onChange({
      heading: next.sectionHeading,
      subheading: next.sectionSubheading,
      contentJson: serializeCustomPlanFormContent(contentJson, next),
    });
  }

  function update(patch: Partial<CustomPlanFormData>) {
    commit({ ...data, ...patch });
  }

  function updateOptionList(
    field: 'travelerOptions' | 'durationOptions' | 'budgetOptions',
    idx: number,
    patch: Partial<CustomPlanPickerOption>
  ) {
    const next = data[field].map((item, i) => (i === idx ? { ...item, ...patch } : item));
    update({ [field]: next } as Partial<CustomPlanFormData>);
  }

  function removeOption(field: 'travelerOptions' | 'durationOptions' | 'budgetOptions', idx: number) {
    update({ [field]: data[field].filter((_, i) => i !== idx) } as Partial<CustomPlanFormData>);
  }

  function addOption(field: 'travelerOptions' | 'durationOptions' | 'budgetOptions') {
    update({
      [field]: [...data[field], { value: '', label: '', tag: '' }],
    } as Partial<CustomPlanFormData>);
  }

  return (
    <div className="home-hero-studio cp-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Left Column — Custom Trip Inquiry Form Card</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.inquiry-form-card</code> (<code>#custom-trip-form</code>) on{' '}
            <code>custom-plan.html</code> — crisp white 2-column form with flag dial-code phone
            picker, searchable country &amp; destination triggers, custom calendar, traveler exact
            stepper, duration &amp; budget presets, navy CTA, and privacy lock note. Click any zone
            to configure its fields.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_CUSTOM_PLAN_FORM_DATA,
                travelerOptions: DEFAULT_TRAVELER_OPTIONS.map((o) => ({ ...o })),
                durationOptions: DEFAULT_DURATION_OPTIONS.map((o) => ({ ...o })),
                budgetOptions: DEFAULT_BUDGET_OPTIONS.map((o) => ({ ...o })),
              })
            }
          >
            <RotateCcw size={13} /> Load Custom Plan Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Contact Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring .inquiry-form-card */}
      <div className="cp-stage-frame">
        <div className="cp-form-card">
          {/* Zone 1: Contact Fields (1–4) */}
          <div
            role="button"
            tabIndex={0}
            className={`cp-form-zone cp-studio-zone${activeTab === 'contact' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('contact')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('contact')}
          >
            <div className="cp-form-grid-2">
              <div className="cp-mock-field">
                <span className="cp-mock-label">{data.fullNameLabel}</span>
                <div className="cp-mock-input">{data.fullNamePlaceholder}</div>
              </div>
              <div className="cp-mock-field">
                <span className="cp-mock-label">{data.emailLabel}</span>
                <div className="cp-mock-input">{data.emailPlaceholder}</div>
              </div>
              <div className="cp-mock-field">
                <span className="cp-mock-label">{data.phoneLabel}</span>
                <div className="cp-mock-phone">
                  <span className="cp-mock-dial">
                    <span>{data.defaultCountryIso}</span>
                    <span>{data.defaultDialCode}</span>
                    <ChevronDown size={11} />
                  </span>
                  <div className="cp-mock-input">{data.phonePlaceholder}</div>
                </div>
              </div>
              <div className="cp-mock-field">
                <span className="cp-mock-label">{data.countryLabel}</span>
                <div className="cp-mock-input">
                  <span>{data.countryPlaceholder}</span>
                  <ChevronDown size={13} />
                </div>
              </div>
            </div>
          </div>

          {/* Zone 2: Destination Trigger (Full-width) + Preferred Start Date */}
          <div
            role="button"
            tabIndex={0}
            className={`cp-form-zone cp-studio-zone${activeTab === 'dest_date' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('dest_date')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('dest_date')}
          >
            <div className="cp-form-grid-2">
              <div className="cp-mock-field cp-mock-field--full">
                <span className="cp-mock-label">{data.destinationLabel}</span>
                <div className="cp-mock-input">
                  <span>{data.destinationPlaceholder}</span>
                  <ChevronDown size={13} />
                </div>
              </div>
              <div className="cp-mock-field">
                <span className="cp-mock-label">{data.startDateLabel}</span>
                <div className="cp-mock-input">
                  <span>{data.startDatePlaceholder}</span>
                  <Calendar size={14} />
                </div>
              </div>
              <div
                className="cp-mock-field"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveTab('travelers_duration');
                }}
              >
                <span className="cp-mock-label">{data.travelersLabel}</span>
                <div className="cp-mock-input">
                  <span>{data.travelersPlaceholder}</span>
                  <ChevronDown size={13} />
                </div>
                <div className="cp-mock-chips">
                  <span className="cp-mock-chip">{data.travelerOptions.length} presets</span>
                  {data.enableExactTravelerStepper && (
                    <span className="cp-mock-chip">
                      {data.exactStepperLabel} ({data.exactStepperDefault})
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Zone 3: Duration + Budget Row */}
          <div className="cp-form-grid-2">
            <div
              role="button"
              tabIndex={0}
              className={`cp-form-zone cp-studio-zone${activeTab === 'travelers_duration' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('travelers_duration')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('travelers_duration')}
            >
              <div className="cp-mock-field">
                <span className="cp-mock-label">{data.durationLabel}</span>
                <div className="cp-mock-input">
                  <span>{data.durationPlaceholder}</span>
                  <ChevronDown size={13} />
                </div>
                <div className="cp-mock-chips">
                  {data.durationOptions.slice(0, 3).map((opt, idx) => (
                    <span key={idx} className="cp-mock-chip">
                      {opt.tag || opt.label}
                    </span>
                  ))}
                  {data.durationOptions.length > 3 && (
                    <span className="cp-mock-chip">+{data.durationOptions.length - 3} more</span>
                  )}
                </div>
              </div>
            </div>

            <div
              role="button"
              tabIndex={0}
              className={`cp-form-zone cp-studio-zone${activeTab === 'budget' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('budget')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('budget')}
            >
              <div className="cp-mock-field">
                <span className="cp-mock-label">{data.budgetLabel}</span>
                <div className="cp-mock-input">
                  <span>{data.budgetPlaceholder}</span>
                  <ChevronDown size={13} />
                </div>
                <div className="cp-mock-chips">
                  {data.budgetOptions.slice(0, 3).map((opt, idx) => (
                    <span key={idx} className="cp-mock-chip">
                      {opt.tag || opt.label}
                    </span>
                  ))}
                  {data.budgetOptions.length > 3 && (
                    <span className="cp-mock-chip">+{data.budgetOptions.length - 3} more</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Zone 4: Message, Submit CTA & Privacy Lock */}
          <div
            role="button"
            tabIndex={0}
            className={`cp-form-zone cp-studio-zone${activeTab === 'submit' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('submit')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('submit')}
          >
            <div className="cp-mock-field" style={{ marginBottom: 10 }}>
              <span className="cp-mock-label">{data.messageLabel}</span>
              <div className="cp-mock-textarea">{data.messagePlaceholder}</div>
            </div>
            <div className="cp-mock-submit">
              <Send size={14} /> {data.submitButtonLabel}
            </div>
            <div className="cp-mock-privacy">
              <Lock size={12} />
              <span>{data.privacyNote}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['contact', 'Contact Fields (1–4)'],
            ['dest_date', 'Destination & Date (5–6)'],
            [
              'travelers_duration',
              `Travelers (${data.travelerOptions.length}) & Duration (${data.durationOptions.length})`,
            ],
            ['budget', `Budget Tiers (${data.budgetOptions.length})`],
            ['submit', 'Message, CTA & Privacy'],
          ] as Array<[FormTab, string]>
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

      {activeTab === 'contact' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Full Name Label</label>
              <input
                value={data.fullNameLabel}
                onChange={(e) => update({ fullNameLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Full Name Placeholder</label>
              <input
                value={data.fullNamePlaceholder}
                onChange={(e) => update({ fullNamePlaceholder: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Email Address Label</label>
              <input
                value={data.emailLabel}
                onChange={(e) => update({ emailLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Email Placeholder</label>
              <input
                value={data.emailPlaceholder}
                onChange={(e) => update({ emailPlaceholder: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>WhatsApp / Phone Label</label>
              <input
                value={data.phoneLabel}
                onChange={(e) => update({ phoneLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Phone Placeholder</label>
              <input
                value={data.phonePlaceholder}
                onChange={(e) => update({ phonePlaceholder: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Default Calling Code</label>
              <input
                value={data.defaultDialCode}
                onChange={(e) => update({ defaultDialCode: e.target.value })}
                placeholder="+977"
              />
            </div>
            <div className="form-field">
              <label>Default Flag ISO (2-letter)</label>
              <input
                value={data.defaultCountryIso}
                maxLength={2}
                onChange={(e) => update({ defaultCountryIso: e.target.value.toUpperCase() })}
                placeholder="NP"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Country Field Label</label>
              <input
                value={data.countryLabel}
                onChange={(e) => update({ countryLabel: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Country Trigger Placeholder</label>
              <input
                value={data.countryPlaceholder}
                onChange={(e) => update({ countryPlaceholder: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'dest_date' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Destination / Trip Field Label</label>
              <input
                value={data.destinationLabel}
                onChange={(e) => update({ destinationLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Destination Trigger Placeholder</label>
              <input
                value={data.destinationPlaceholder}
                onChange={(e) => update({ destinationPlaceholder: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ gridColumn: '1 / -1' }}>
              <label>Destination Search Input Placeholder</label>
              <input
                value={data.destinationSearchPlaceholder}
                onChange={(e) => update({ destinationSearchPlaceholder: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Preferred Start Date Label</label>
              <input
                value={data.startDateLabel}
                onChange={(e) => update({ startDateLabel: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Date Input Placeholder</label>
              <input
                value={data.startDatePlaceholder}
                onChange={(e) => update({ startDatePlaceholder: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Calendar Horizon (Years Ahead)</label>
              <input
                type="number"
                min={1}
                max={10}
                value={data.calendarYearsAhead}
                onChange={(e) =>
                  update({ calendarYearsAhead: Math.max(1, Number(e.target.value) || 3) })
                }
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'travelers_duration' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Travelers Field Label</label>
              <input
                value={data.travelersLabel}
                onChange={(e) => update({ travelersLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Travelers Placeholder</label>
              <input
                value={data.travelersPlaceholder}
                onChange={(e) => update({ travelersPlaceholder: e.target.value })}
              />
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              flexWrap: 'wrap',
              padding: '10px 12px',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 10,
              marginBottom: 14,
            }}
          >
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.enableExactTravelerStepper}
                onChange={(e) => update({ enableExactTravelerStepper: e.target.checked })}
              />
              <span>Show &ldquo;Exact size&rdquo; stepper bar in Travelers menu</span>
            </label>
            {data.enableExactTravelerStepper && (
              <>
                <input
                  style={{ width: 130, padding: '5px 8px', fontSize: '0.82rem' }}
                  value={data.exactStepperLabel}
                  onChange={(e) => update({ exactStepperLabel: e.target.value })}
                  placeholder="Exact size"
                />
                <input
                  type="number"
                  min={1}
                  max={50}
                  style={{ width: 72, padding: '5px 8px', fontSize: '0.82rem' }}
                  value={data.exactStepperDefault}
                  onChange={(e) =>
                    update({ exactStepperDefault: Math.max(1, Number(e.target.value) || 2) })
                  }
                />
              </>
            )}
          </div>

          <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#0e2944', marginBottom: 8 }}>
            Traveler Count Presets ({data.travelerOptions.length})
          </div>
          <div className="about-studio-repeat-grid">
            {data.travelerOptions.map((opt, idx) => (
              <div key={idx} className="nht-repeat-item">
                <div className="nht-repeat-item-head">
                  <span>Preset #{idx + 1}</span>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() => removeOption('travelerOptions', idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Display Label</label>
                    <input
                      value={opt.label}
                      onChange={(e) =>
                        updateOptionList('travelerOptions', idx, {
                          label: e.target.value,
                          value: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Right Pill Tag</label>
                    <input
                      value={opt.tag}
                      onChange={(e) =>
                        updateOptionList('travelerOptions', idx, { tag: e.target.value })
                      }
                      placeholder="Solo / Group Discount"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginBottom: 18 }}
            onClick={() => addOption('travelerOptions')}
          >
            <Plus size={14} /> Add Traveler Preset
          </button>

          <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '14px 0' }} />

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Trip Duration Field Label</label>
              <input
                value={data.durationLabel}
                onChange={(e) => update({ durationLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Duration Placeholder</label>
              <input
                value={data.durationPlaceholder}
                onChange={(e) => update({ durationPlaceholder: e.target.value })}
              />
            </div>
          </div>

          <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#0e2944', marginBottom: 8 }}>
            Trip Duration Presets ({data.durationOptions.length})
          </div>
          <div className="about-studio-repeat-grid">
            {data.durationOptions.map((opt, idx) => (
              <div key={idx} className="nht-repeat-item">
                <div className="nht-repeat-item-head">
                  <span>Duration #{idx + 1}</span>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() => removeOption('durationOptions', idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Display Label</label>
                    <input
                      value={opt.label}
                      onChange={(e) =>
                        updateOptionList('durationOptions', idx, {
                          label: e.target.value,
                          value: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Right Pill Tag</label>
                    <input
                      value={opt.tag}
                      onChange={(e) =>
                        updateOptionList('durationOptions', idx, { tag: e.target.value })
                      }
                      placeholder="1 Week / Classic"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => addOption('durationOptions')}
          >
            <Plus size={14} /> Add Duration Preset
          </button>
        </div>
      )}

      {activeTab === 'budget' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Budget per Person Label</label>
              <input
                value={data.budgetLabel}
                onChange={(e) => update({ budgetLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Budget Placeholder</label>
              <input
                value={data.budgetPlaceholder}
                onChange={(e) => update({ budgetPlaceholder: e.target.value })}
              />
            </div>
          </div>

          <div className="about-studio-repeat-grid">
            {data.budgetOptions.map((opt, idx) => (
              <div key={idx} className="nht-repeat-item">
                <div className="nht-repeat-item-head">
                  <span>Budget Tier #{idx + 1}</span>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() => removeOption('budgetOptions', idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Range Label</label>
                    <input
                      value={opt.label}
                      onChange={(e) =>
                        updateOptionList('budgetOptions', idx, {
                          label: e.target.value,
                          value: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Tier Tag</label>
                    <input
                      value={opt.tag}
                      onChange={(e) =>
                        updateOptionList('budgetOptions', idx, { tag: e.target.value })
                      }
                      placeholder="Popular / Luxury"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => addOption('budgetOptions')}
          >
            <Plus size={14} /> Add Budget Tier
          </button>
        </div>
      )}

      {activeTab === 'submit' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Message Textarea Label</label>
              <input
                value={data.messageLabel}
                onChange={(e) => update({ messageLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Message Textarea Placeholder</label>
              <input
                value={data.messagePlaceholder}
                onChange={(e) => update({ messagePlaceholder: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Primary Submit Button Label</label>
              <input
                value={data.submitButtonLabel}
                onChange={(e) => update({ submitButtonLabel: e.target.value })}
                placeholder="SEND MY INQUIRY"
              />
            </div>
            <div className="form-field">
              <label>Privacy Lock Note</label>
              <input
                value={data.privacyNote}
                onChange={(e) => update({ privacyNote: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Inquiry Recipient Email</label>
              <input
                type="email"
                value={data.email}
                onChange={(e) => update({ email: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>WhatsApp Support Line</label>
              <input
                value={data.whatsapp}
                onChange={(e) => update({ whatsapp: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
