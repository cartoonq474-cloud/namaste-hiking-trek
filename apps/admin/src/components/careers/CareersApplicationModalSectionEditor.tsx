import { useMemo, useState } from 'react';
import { CheckCircle2, Mail, Plus, RotateCcw, Sparkles, Trash2, X } from 'lucide-react';
import {
  CareersApplicationModalData,
  DEFAULT_CAREERS_MODAL_DATA,
  normalizeCareersModalData,
  serializeCareersModalContent,
} from '../../lib/careersPresets';
import type { CareersSectionEditorBaseProps } from './CareersSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type ModalTab = 'header' | 'fields' | 'options' | 'success';

export function CareersApplicationModalSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CareersSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('header');
  const [previewSuccess, setPreviewSuccess] = useState(false);

  const data = useMemo(
    () => normalizeCareersModalData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: CareersApplicationModalData) {
    onChange({
      heading: next.heading,
      subheading: `${next.introPrefix} ${next.targetEmail}${next.introSuffix}`,
      contentJson: serializeCareersModalContent(contentJson, next),
    });
  }

  function update(patch: Partial<CareersApplicationModalData>) {
    commit({ ...data, ...patch });
  }

  return (
    <div className="home-hero-studio careers-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 7 · Interactive Job Application Modal</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#career-application-modal</code> (<code>.careers-modal-card</code>) &amp; <code>js/careers.js</code> on <code>careers.html</code> — opened by the Hero General Application button and every role&apos;s Apply Now button.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setPreviewSuccess((v) => !v)}
          >
            {previewSuccess ? 'Preview Form View' : 'Preview Success State'}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_CAREERS_MODAL_DATA,
                positionOptions: [...DEFAULT_CAREERS_MODAL_DATA.positionOptions],
              })
            }
          >
            <RotateCcw size={13} /> Load Careers Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Contact Block
            </button>
          )}
        </div>
      </div>

      {/* Live Modal Preview Canvas */}
      <div className="careers-studio-modal-backdrop">
        <div className="careers-studio-modal-card">
          <span className="careers-studio-modal-close" aria-hidden="true">
            <X size={16} />
          </span>

          {!previewSuccess ? (
            <>
              <div
                role="button"
                tabIndex={0}
                className={`careers-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
                style={{ padding: 6, marginBottom: 14 }}
                onClick={() => setActiveTab('header')}
                onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
              >
                <span className="careers-studio-alpine-badge">{data.badge}</span>
                <h4 className="careers-studio-modal-title">{data.heading}</h4>
                <p className="careers-studio-modal-sub">
                  {data.introPrefix}{' '}
                  <strong style={{ color: '#059669' }}>{data.targetEmail}</strong>
                  {data.introSuffix}
                </p>
              </div>

              <div
                role="button"
                tabIndex={0}
                className={`careers-studio-zone${activeTab === 'fields' ? ' is-active' : ''}`}
                style={{ padding: 6 }}
                onClick={() => setActiveTab('fields')}
                onKeyDown={(e) => e.key === 'Enter' && setActiveTab('fields')}
              >
                <div className="careers-studio-modal-grid">
                  <div className="careers-studio-mock-field">
                    <span className="careers-studio-mock-lbl">{data.nameLabel}</span>
                    <div className="careers-studio-mock-box">{data.namePlaceholder}</div>
                  </div>
                  <div className="careers-studio-mock-field">
                    <span className="careers-studio-mock-lbl">{data.emailLabel}</span>
                    <div className="careers-studio-mock-box">{data.emailPlaceholder}</div>
                  </div>
                  <div className="careers-studio-mock-field">
                    <span className="careers-studio-mock-lbl">{data.phoneLabel}</span>
                    <div className="careers-studio-mock-box">{data.phonePlaceholder}</div>
                  </div>
                  <div
                    className="careers-studio-mock-field"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveTab('options');
                    }}
                  >
                    <span className="careers-studio-mock-lbl">{data.positionLabel}</span>
                    <div className="careers-studio-mock-box careers-studio-mock-select">
                      <span>{data.positionOptions[0] || data.generalOptionLabel}</span>
                      <span>▾</span>
                    </div>
                  </div>
                  <div className="careers-studio-mock-field">
                    <span className="careers-studio-mock-lbl">{data.experienceLabel}</span>
                    <div className="careers-studio-mock-box">{data.experiencePlaceholder}</div>
                  </div>
                  <div className="careers-studio-mock-field">
                    <span className="careers-studio-mock-lbl">{data.cvLabel}</span>
                    <div className="careers-studio-mock-box">{data.cvPlaceholder}</div>
                  </div>
                </div>

                <div className="careers-studio-mock-field" style={{ marginTop: 8 }}>
                  <span className="careers-studio-mock-lbl">{data.notesLabel}</span>
                  <div className="careers-studio-mock-box careers-studio-mock-textarea">
                    {data.notesPlaceholder}
                  </div>
                </div>

                <div className="careers-studio-modal-submit">{data.submitLabel}</div>
              </div>
            </>
          ) : (
            <div
              role="button"
              tabIndex={0}
              className={`careers-studio-success-preview careers-studio-zone${activeTab === 'success' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('success')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('success')}
            >
              <div className="careers-studio-success-icon">
                <CheckCircle2 size={28} />
              </div>
              <h4>{data.successHeading}</h4>
              <p>
                {data.successMessage} (<strong>{data.targetEmail}</strong>)
              </p>
              <span className="careers-studio-btn-primary">Close Window</span>
            </div>
          )}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {([
          ['header', 'Modal Header & HR Routing'],
          ['fields', 'Form Labels & Placeholders'],
          ['options', `Role Dropdown (${data.positionOptions.length + 1})`],
          ['success', 'Confirmation State'],
        ] as Array<[ModalTab, string]>).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`about-studio-tab${activeTab === key ? ' active' : ''}`}
            onClick={() => {
              setActiveTab(key);
              if (key === 'success') setPreviewSuccess(true);
              else setPreviewSuccess(false);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Alpine Eyebrow Badge</label>
              <input
                value={data.badge}
                onChange={(e) => update({ badge: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Modal Title</label>
              <input
                value={data.heading}
                onChange={(e) => update({ heading: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>
                <Mail size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                HR Routing Email Address
              </label>
              <input
                type="email"
                value={data.targetEmail}
                onChange={(e) => update({ targetEmail: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Submit Button Label</label>
              <input
                value={data.submitLabel}
                onChange={(e) => update({ submitLabel: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Intro Text Before Email</label>
              <input
                value={data.introPrefix}
                onChange={(e) => update({ introPrefix: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Intro Text After Email</label>
              <input
                value={data.introSuffix}
                onChange={(e) => update({ introSuffix: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'fields' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Full Name Label</label>
              <input
                value={data.nameLabel}
                onChange={(e) => update({ nameLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Full Name Placeholder</label>
              <input
                value={data.namePlaceholder}
                onChange={(e) => update({ namePlaceholder: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Email Label</label>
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
              <label>Phone / WhatsApp Label</label>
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
              <label>Experience Label</label>
              <input
                value={data.experienceLabel}
                onChange={(e) => update({ experienceLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Experience Placeholder</label>
              <input
                value={data.experiencePlaceholder}
                onChange={(e) => update({ experiencePlaceholder: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>CV / Portfolio Label</label>
              <input
                value={data.cvLabel}
                onChange={(e) => update({ cvLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>CV / Portfolio Placeholder</label>
              <input
                value={data.cvPlaceholder}
                onChange={(e) => update({ cvPlaceholder: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Introduction Field Label</label>
              <input
                value={data.notesLabel}
                onChange={(e) => update({ notesLabel: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Position Dropdown Label</label>
              <input
                value={data.positionLabel}
                onChange={(e) => update({ positionLabel: e.target.value })}
              />
            </div>
          </div>
          <div className="form-field" style={{ marginTop: 12, marginBottom: 0 }}>
            <label>Introduction Textarea Placeholder</label>
            <RichTextarea
              rows={2}
              value={data.notesPlaceholder}
              onChange={(e) => update({ notesPlaceholder: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'options' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Fallback &ldquo;General Application&rdquo; Option Label</label>
            <input
              value={data.generalOptionLabel}
              onChange={(e) => update({ generalOptionLabel: e.target.value })}
              placeholder="General Application (Unlisted Role)"
            />
          </div>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 8 }}>
            Selectable Position Options
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
            {data.positionOptions.map((opt, idx) => (
              <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  value={opt}
                  onChange={(e) =>
                    update({
                      positionOptions: data.positionOptions.map((o, i) =>
                        i === idx ? e.target.value : o
                      ),
                    })
                  }
                  placeholder="Role title…"
                />
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() =>
                    update({
                      positionOptions: data.positionOptions.filter((_, i) => i !== idx),
                    })
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              update({ positionOptions: [...data.positionOptions, 'New Role Option'] })
            }
          >
            <Plus size={14} /> Add Role Option
          </button>
        </div>
      )}

      {activeTab === 'success' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Confirmation Heading</label>
            <input
              value={data.successHeading}
              onChange={(e) => update({ successHeading: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Confirmation Message</label>
            <RichTextarea
              rows={3}
              value={data.successMessage}
              onChange={(e) => update({ successMessage: e.target.value })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
