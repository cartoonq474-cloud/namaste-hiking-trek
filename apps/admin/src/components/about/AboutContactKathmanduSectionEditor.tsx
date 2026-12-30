import { useMemo, useState } from 'react';
import {
  Lock,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  AboutContactKathmanduData,
  DEFAULT_ABOUT_CONTACT_DATA,
  normalizeAboutContactData,
  serializeAboutContactContent,
} from '../../lib/aboutUsPresets';
import type { AboutSectionEditorBaseProps } from './AboutSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type ContactTab = 'office' | 'form';

export function AboutContactKathmanduSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: AboutSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<ContactTab>('office');

  const data = useMemo(
    () => normalizeAboutContactData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: AboutContactKathmanduData) {
    onChange({
      heading: next.heading,
      subheading: null,
      contentJson: serializeAboutContactContent(contentJson, next),
    });
  }

  function update(patch: Partial<AboutContactKathmanduData>) {
    commit({ ...data, ...patch });
  }

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 15 · Meet Us in Kathmandu &amp; Direct Inquiry Form Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#contact</code> on <code>about-us.html</code> — asymmetric 2-column layout with Kathmandu office contact details + Google Maps embed on the left, and the mountain-silhouette Direct Inquiry Form card on the right.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_ABOUT_CONTACT_DATA })}
          >
            <RotateCcw size={13} /> Load About Us Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Text Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="about-studio-surface">
        <div className="about-studio-contact-split">
          {/* Left: Kathmandu Office & Map */}
          <div
            role="button"
            tabIndex={0}
            className={`about-studio-zone${activeTab === 'office' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('office')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('office')}
          >
            <h3 className="about-studio-left-h3">{data.heading}</h3>
            <p className="about-studio-body-p">{data.introParagraph}</p>

            <div className="about-studio-office-card">
              <strong>{data.companyName}</strong>
              <div className="about-studio-office-row">
                <span className="about-studio-region-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
                  <MapPin size={15} />
                </span>
                <div>
                  <div className="about-studio-office-lbl">{data.officeLabel}</div>
                  <div className="about-studio-office-val">{data.officeAddress}</div>
                </div>
              </div>
              <div className="about-studio-office-row">
                <span className="about-studio-region-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
                  <Phone size={15} />
                </span>
                <div>
                  <div className="about-studio-office-lbl">{data.phoneLabel}</div>
                  <div className="about-studio-office-val is-green">{data.phoneDisplay}</div>
                </div>
              </div>
              <div className="about-studio-office-row">
                <span className="about-studio-region-icon" style={{ background: '#e0f2fe', color: '#2c82c9' }}>
                  <Mail size={15} />
                </span>
                <div>
                  <div className="about-studio-office-lbl">{data.emailLabel}</div>
                  <div className="about-studio-office-val is-green">{data.emailAddress}</div>
                </div>
              </div>
            </div>

            <div className="about-studio-map-preview">
              <MapPin size={16} color="#059669" />
              <span>
                Google Maps Embed: <strong>{data.mapTitle || 'Kathmandu Office Map'}</strong>
              </span>
            </div>
          </div>

          {/* Right: Inquiry Form Card */}
          <div
            role="button"
            tabIndex={0}
            className={`about-studio-inquiry-card about-studio-zone${activeTab === 'form' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('form')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('form')}
          >
            <h4 className="about-studio-inquiry-h4">
              <span className="about-studio-inquiry-accent">{data.formHeadingAccent}</span>{' '}
              {data.formHeadingRest}
            </h4>
            <p className="about-studio-muted-p" style={{ marginBottom: 14 }}>
              {data.formSubheading}
            </p>
            <div className="about-studio-mock-fields">
              <div className="about-studio-mock-input">Full Name *</div>
              <div className="about-studio-mock-input">Email Address *</div>
              <div className="about-studio-mock-input">+977 Phone / WhatsApp *</div>
              {data.showDestinationPicker && (
                <div className="about-studio-mock-input">Interested In (Trek / Tour / Peak) *</div>
              )}
              {data.showTravelDateField && (
                <div className="about-studio-mock-input">Preferred Travel Date</div>
              )}
              {data.showTravelersField && (
                <div className="about-studio-mock-input">Number of Travelers</div>
              )}
            </div>
            <div className="about-studio-mock-textarea">{data.messagePlaceholder}</div>
            <div className="about-studio-mock-submit">
              <Send size={14} /> {data.submitLabel}
            </div>
            <div className="about-studio-mock-privacy">
              <Lock size={12} /> {data.privacyNote}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'office' ? ' active' : ''}`}
          onClick={() => setActiveTab('office')}
        >
          Left · Kathmandu Office &amp; Google Map
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'form' ? ' active' : ''}`}
          onClick={() => setActiveTab('form')}
        >
          Right · Direct Inquiry Form Card
        </button>
      </div>

      {activeTab === 'office' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Section Heading</label>
              <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Company Name</label>
              <input
                value={data.companyName}
                onChange={(e) => update({ companyName: e.target.value })}
              />
            </div>
          </div>
          <div className="form-field">
            <label>Invitation Intro Paragraph</label>
            <RichTextarea
              rows={2}
              value={data.introParagraph}
              onChange={(e) => update({ introParagraph: e.target.value })}
            />
          </div>
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Office Label</label>
              <input
                value={data.officeLabel}
                onChange={(e) => update({ officeLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Office Street Address</label>
              <input
                value={data.officeAddress}
                onChange={(e) => update({ officeAddress: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Phone / WhatsApp Display</label>
              <input
                value={data.phoneDisplay}
                onChange={(e) => update({ phoneDisplay: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Phone / WhatsApp Link</label>
              <input
                value={data.phoneHref}
                onChange={(e) => update({ phoneHref: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Email Address</label>
              <input
                value={data.emailAddress}
                onChange={(e) => update({ emailAddress: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Google Map Iframe Title</label>
              <input value={data.mapTitle} onChange={(e) => update({ mapTitle: e.target.value })} />
            </div>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Google Maps Embed URL</label>
            <input
              value={data.mapEmbedUrl}
              onChange={(e) => update({ mapEmbedUrl: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'form' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Form Heading Accent Word</label>
              <input
                value={data.formHeadingAccent}
                onChange={(e) => update({ formHeadingAccent: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Form Heading Rest</label>
              <input
                value={data.formHeadingRest}
                onChange={(e) => update({ formHeadingRest: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Submit Button Label</label>
              <input
                value={data.submitLabel}
                onChange={(e) => update({ submitLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Privacy Lock Note</label>
              <input
                value={data.privacyNote}
                onChange={(e) => update({ privacyNote: e.target.value })}
              />
            </div>
          </div>
          <div className="form-field">
            <label>Form Subheading</label>
            <input
              value={data.formSubheading}
              onChange={(e) => update({ formSubheading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Message Textarea Placeholder</label>
            <input
              value={data.messagePlaceholder}
              onChange={(e) => update({ messagePlaceholder: e.target.value })}
            />
          </div>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.showDestinationPicker}
                onChange={(e) => update({ showDestinationPicker: e.target.checked })}
              />
              <span>Show Trek/Tour/Peak Picker</span>
            </label>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.showTravelDateField}
                onChange={(e) => update({ showTravelDateField: e.target.checked })}
              />
              <span>Show Preferred Travel Date Calendar</span>
            </label>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.showTravelersField}
                onChange={(e) => update({ showTravelersField: e.target.checked })}
              />
              <span>Show Number of Travelers Picker</span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
