import { useMemo, useState } from 'react';
import { CheckCircle2, Mail, Plus, RotateCcw, Sparkles, Trash2, X } from 'lucide-react';
import {
  DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA,
  normalizeReviewsSubmissionModalData,
  ReviewsSubmissionModalData,
  serializeReviewsSubmissionModalContent,
} from '../../lib/reviewsPagePresets';
import type { ReviewsSectionEditorBaseProps } from './ReviewsSectionHelpers';
import { RichTextarea } from '../ui/RichTextEditor';

type ModalTab = 'header' | 'fields' | 'dropdowns' | 'success';

export function ReviewsSubmissionModalSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: ReviewsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('header');
  const [previewSuccess, setPreviewSuccess] = useState(false);

  const data = useMemo(
    () => normalizeReviewsSubmissionModalData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: ReviewsSubmissionModalData) {
    onChange({
      heading: next.heading,
      subheading: next.subtitle || null,
      contentJson: serializeReviewsSubmissionModalContent(contentJson, next),
    });
  }

  function update(patch: Partial<ReviewsSubmissionModalData>) {
    commit({ ...data, ...patch });
  }

  return (
    <div className="home-hero-studio reviews-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 7 · Interactive Leave a Review Modal</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#leave-review-modal</code> (<code>.careers-modal-card</code>) &amp;{' '}
            <code>js/reviews-page.js</code> on <code>reviews.html</code> — opened by the Hero
            &ldquo;Write a Review&rdquo; CTA button so past trekkers can submit verified stories
            directly to your Kathmandu office.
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
                ...DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA,
                trekOptions: [...DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.trekOptions],
                guideOptions: [...DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.guideOptions],
              })
            }
          >
            <RotateCcw size={13} /> Load Reviews Defaults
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
                className={`reviews-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
                style={{ padding: 6, marginBottom: 14 }}
                onClick={() => setActiveTab('header')}
                onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
              >
                <span className="careers-studio-alpine-badge">{data.badge}</span>
                <h4 className="careers-studio-modal-title">{data.heading}</h4>
                <p className="careers-studio-modal-sub">{data.subtitle}</p>
              </div>

              <div
                role="button"
                tabIndex={0}
                className={`reviews-studio-zone${activeTab === 'fields' ? ' is-active' : ''}`}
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
                    <span className="careers-studio-mock-lbl">{data.countryLabel}</span>
                    <div className="careers-studio-mock-box">{data.countryPlaceholder}</div>
                  </div>
                  <div className="careers-studio-mock-field">
                    <span className="careers-studio-mock-lbl">{data.trekLabel}</span>
                    <div className="careers-studio-mock-box">
                      {data.trekOptions[0] || 'Select trek…'} ▾
                    </div>
                  </div>
                  <div className="careers-studio-mock-field">
                    <span className="careers-studio-mock-lbl">{data.guideLabel}</span>
                    <div className="careers-studio-mock-box">
                      {data.guideOptions[0] || 'Select guide…'} ▾
                    </div>
                  </div>
                  <div className="careers-studio-mock-field">
                    <span className="careers-studio-mock-lbl">{data.ratingLabel}</span>
                    <div className="careers-studio-mock-box">5 / 5 - Excellent ▾</div>
                  </div>
                  <div className="careers-studio-mock-field">
                    <span className="careers-studio-mock-lbl">{data.headlineLabel}</span>
                    <div className="careers-studio-mock-box">{data.headlinePlaceholder}</div>
                  </div>
                </div>

                <div className="careers-studio-mock-field" style={{ marginTop: 10 }}>
                  <span className="careers-studio-mock-lbl">{data.reviewLabel}</span>
                  <div className="careers-studio-mock-box" style={{ minHeight: 54 }}>
                    {data.reviewPlaceholder}
                  </div>
                </div>

                <div style={{ marginTop: 12 }}>
                  <span
                    className="reviews-studio-btn-primary"
                    style={{ width: '100%', justifyContent: 'center', boxSizing: 'border-box' }}
                  >
                    {data.submitLabel}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div
              role="button"
              tabIndex={0}
              className={`reviews-studio-zone${activeTab === 'success' ? ' is-active' : ''}`}
              style={{ textAlign: 'center', padding: '18px 12px' }}
              onClick={() => setActiveTab('success')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('success')}
            >
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: '50%',
                  background: '#ECFDF5',
                  color: '#10B981',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 12,
                }}
              >
                <CheckCircle2 size={28} />
              </div>
              <h4 className="careers-studio-modal-title" style={{ marginBottom: 6 }}>
                {data.successTitle}
              </h4>
              <p className="careers-studio-modal-sub" style={{ maxWidth: 420, margin: '0 auto 14px' }}>
                {data.successMessage} (<strong>{data.targetEmail}</strong>)
              </p>
              <span className="reviews-studio-btn-primary">{data.closeLabel}</span>
            </div>
          )}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['header', 'Header & Delivery'],
            ['fields', 'Form Labels & Placeholders'],
            ['dropdowns', `Trek (${data.trekOptions.length}) & Guide (${data.guideOptions.length}) Lists`],
            ['success', 'Success Confirmation'],
          ] as Array<[ModalTab, string]>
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
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Alpine Eyebrow Badge</label>
              <input value={data.badge} onChange={(e) => update({ badge: e.target.value })} />
            </div>
            <div className="form-field">
              <label>
                <Mail size={13} style={{ verticalAlign: -2 }} /> Verification Delivery Email
              </label>
              <input
                value={data.targetEmail}
                onChange={(e) => update({ targetEmail: e.target.value })}
                placeholder="info@namastehikingtrek.com"
              />
            </div>
          </div>
          <div className="form-field">
            <label>Modal Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Modal Subtitle</label>
            <input value={data.subtitle} onChange={(e) => update({ subtitle: e.target.value })} />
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
              <label>Country / City Label</label>
              <input
                value={data.countryLabel}
                onChange={(e) => update({ countryLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Country / City Placeholder</label>
              <input
                value={data.countryPlaceholder}
                onChange={(e) => update({ countryPlaceholder: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Trek Dropdown Label</label>
              <input
                value={data.trekLabel}
                onChange={(e) => update({ trekLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Guide Dropdown Label</label>
              <input
                value={data.guideLabel}
                onChange={(e) => update({ guideLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Overall Rating Label</label>
              <input
                value={data.ratingLabel}
                onChange={(e) => update({ ratingLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Review Headline Label</label>
              <input
                value={data.headlineLabel}
                onChange={(e) => update({ headlineLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Headline Placeholder</label>
              <input
                value={data.headlinePlaceholder}
                onChange={(e) => update({ headlinePlaceholder: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Submit Button Label</label>
              <input
                value={data.submitLabel}
                onChange={(e) => update({ submitLabel: e.target.value })}
              />
            </div>
          </div>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Detailed Review Label</label>
              <input
                value={data.reviewLabel}
                onChange={(e) => update({ reviewLabel: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Detailed Review Placeholder</label>
              <input
                value={data.reviewPlaceholder}
                onChange={(e) => update({ reviewPlaceholder: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'dropdowns' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.84rem', marginBottom: 8 }}>
                Trek Completed Options ({data.trekOptions.length})
              </div>
              {data.trekOptions.map((opt, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                  <input
                    value={opt}
                    onChange={(e) =>
                      update({
                        trekOptions: data.trekOptions.map((o, i) =>
                          i === idx ? e.target.value : o
                        ),
                      })
                    }
                  />
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() =>
                      update({ trekOptions: data.trekOptions.filter((_, i) => i !== idx) })
                    }
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => update({ trekOptions: [...data.trekOptions, 'New Trek Package'] })}
              >
                <Plus size={13} /> Add Trek Option
              </button>
            </div>

            <div>
              <div style={{ fontWeight: 700, fontSize: '0.84rem', marginBottom: 8 }}>
                Lead Guide Name Options ({data.guideOptions.length})
              </div>
              {data.guideOptions.map((opt, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                  <input
                    value={opt}
                    onChange={(e) =>
                      update({
                        guideOptions: data.guideOptions.map((o, i) =>
                          i === idx ? e.target.value : o
                        ),
                      })
                    }
                  />
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() =>
                      update({ guideOptions: data.guideOptions.filter((_, i) => i !== idx) })
                    }
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => update({ guideOptions: [...data.guideOptions, 'New Guide Name'] })}
              >
                <Plus size={13} /> Add Guide Option
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'success' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Success Modal Title</label>
              <input
                value={data.successTitle}
                onChange={(e) => update({ successTitle: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Close Button Label</label>
              <input
                value={data.closeLabel}
                onChange={(e) => update({ closeLabel: e.target.value })}
              />
            </div>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Success Confirmation Message</label>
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
