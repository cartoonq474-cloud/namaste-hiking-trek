import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_PRIVACY_RIGHTS_CONTACT_DATA,
  normalizePrivacyRightsContactData,
  PrivacyRightsContactData,
  serializePrivacyRightsContactContent,
} from '../../lib/privacyPolicyPresets';
import {
  PRIVACY_CALLOUT_TONE_OPTIONS,
  PRIVACY_ICON_OPTIONS,
  PrivacyIcon,
  type PrivacySectionEditorBaseProps,
} from './PrivacySectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type RightsTab = 'rights' | 'officer';

export function PrivacyRightsContactSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: PrivacySectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<RightsTab>('officer');

  const data = useMemo(
    () => normalizePrivacyRightsContactData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: PrivacyRightsContactData) {
    onChange({
      heading: next.title || '7. Your Rights & Data Enquiries',
      subheading: next.paragraphs[0] || null,
      contentJson: serializePrivacyRightsContactContent(contentJson, next),
    });
  }

  function update(patch: Partial<PrivacyRightsContactData>) {
    commit({ ...data, ...patch });
  }

  return (
    <div className="home-hero-studio privacy-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 9 · Data Rights &amp; Privacy Officer Contact Card</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors Section 7 <code>.privacy-card</code> on <code>/privacy-policy</code> — help-circle icon header, data access/correction/deletion rights copy, and the blue-bordered Privacy Officer contact box with clickable email, WhatsApp/phone, and Kathmandu office address.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_PRIVACY_RIGHTS_CONTACT_DATA,
                paragraphs: [...DEFAULT_PRIVACY_RIGHTS_CONTACT_DATA.paragraphs],
              })
            }
          >
            <RotateCcw size={13} /> Load Live Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Contact Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring Section 7 + Blue Privacy Officer Box */}
      <div className="privacy-studio-canvas-shell">
        <div className="privacy-studio-card">
          <div
            role="button"
            tabIndex={0}
            className={`privacy-studio-zone privacy-studio-zone--light${activeTab === 'rights' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('rights')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('rights')}
          >
            <div className="privacy-studio-card-head" style={{ marginBottom: 10 }}>
              <span className="privacy-studio-card-icon">
                <PrivacyIcon name={data.icon} size={20} />
              </span>
              <h3 className="privacy-studio-card-title">{data.title}</h3>
            </div>
            <div className="privacy-studio-para-stack">
              {data.paragraphs.map((p, idx) => (
                <p key={idx} className="privacy-studio-para">
                  {p}
                </p>
              ))}
            </div>
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`privacy-studio-highlight-box tone-${data.officerBoxTone}${activeTab === 'officer' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('officer')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('officer')}
          >
            <p>
              <strong>{data.officerBoxTitle}</strong>
            </p>
            <div className="privacy-studio-officer-lines">
              <div className="privacy-studio-officer-line">
                <span>{data.emailLabel}</span>
                <span className="privacy-studio-officer-email">{data.emailAddress}</span>
              </div>
              <div className="privacy-studio-officer-line">
                <span>{data.phoneLabel}</span>
                <span className="privacy-studio-officer-phone">{data.phoneDisplay}</span>
              </div>
              <div className="privacy-studio-officer-line">
                <span>{data.officeLabel}</span>
                <span>{data.officeAddress}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'rights' ? ' active' : ''}`}
          onClick={() => setActiveTab('rights')}
        >
          Data Rights &amp; Header
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'officer' ? ' active' : ''}`}
          onClick={() => setActiveTab('officer')}
        >
          Privacy Officer Contact Box
        </button>
      </div>

      {activeTab === 'rights' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Card H2 Heading</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="7. Your Rights & Data Enquiries"
            />
          </div>
          <div className="form-field">
            <label>Emerald Leading Icon</label>
            <div className="privacy-studio-icon-grid">
              {PRIVACY_ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`privacy-studio-icon-chip${data.icon === opt.value ? ' active' : ''}`}
                  onClick={() => update({ icon: opt.value })}
                >
                  <PrivacyIcon name={opt.value} size={14} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
          <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 8 }}>
            Data Rights Paragraphs ({data.paragraphs.length})
          </label>
          {data.paragraphs.map((p, idx) => (
            <div key={idx} className="nht-repeat-item">
              <div className="nht-repeat-item-head">
                <span>Paragraph #{idx + 1}</span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={data.paragraphs.length <= 1}
                  onClick={() =>
                    update({ paragraphs: data.paragraphs.filter((_, i) => i !== idx) })
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <RichTextarea
                  rows={3}
                  value={p}
                  onChange={(e) =>
                    update({
                      paragraphs: data.paragraphs.map((val, i) =>
                        i === idx ? e.target.value : val
                      ),
                    })
                  }
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => update({ paragraphs: [...data.paragraphs, ''] })}
          >
            <Plus size={14} /> Add Paragraph
          </button>
        </div>
      )}

      {activeTab === 'officer' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Contact Box Accent Border</label>
            <div className="privacy-studio-tone-row">
              {PRIVACY_CALLOUT_TONE_OPTIONS.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  className={`privacy-studio-tone-pill${data.officerBoxTone === t.value ? ' active' : ''}`}
                  onClick={() => update({ officerBoxTone: t.value })}
                >
                  <span
                    className="privacy-studio-tone-dot"
                    style={{ backgroundColor: t.hex }}
                  />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-field">
            <label>Contact Box Title</label>
            <input
              value={data.officerBoxTitle}
              onChange={(e) => update({ officerBoxTitle: e.target.value })}
              placeholder="Contact Our Privacy Officer:"
            />
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Email Label</label>
              <input
                value={data.emailLabel}
                onChange={(e) => update({ emailLabel: e.target.value })}
                placeholder="Email:"
              />
            </div>
            <div className="form-field">
              <label>Email Address (Blue Link)</label>
              <input
                value={data.emailAddress}
                onChange={(e) => update({ emailAddress: e.target.value })}
                placeholder="info@namastehikingtrek.com"
              />
            </div>
            <div className="form-field">
              <label>Phone / WhatsApp Label</label>
              <input
                value={data.phoneLabel}
                onChange={(e) => update({ phoneLabel: e.target.value })}
                placeholder="WhatsApp / Phone:"
              />
            </div>
            <div className="form-field">
              <label>Display Phone Number (Emerald Link)</label>
              <input
                value={data.phoneDisplay}
                onChange={(e) => update({ phoneDisplay: e.target.value })}
                placeholder="+977 984-9009919"
              />
            </div>
          </div>

          <div className="form-field">
            <label>WhatsApp / Call Link URL</label>
            <input
              value={data.phoneUrl}
              onChange={(e) => update({ phoneUrl: e.target.value })}
              placeholder="https://wa.me/9779849009919"
            />
          </div>

          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Office Label</label>
              <input
                value={data.officeLabel}
                onChange={(e) => update({ officeLabel: e.target.value })}
                placeholder="Office:"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Kathmandu Office Address</label>
              <input
                value={data.officeAddress}
                onChange={(e) => update({ officeAddress: e.target.value })}
                placeholder="Ekata Basti Marg, Nayabazar (KMC-16), Kathmandu, Nepal"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
