import { useMemo, useState } from 'react';
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_LEGAL_HQ_DATA,
  LegalHeadquartersData,
  normalizeLegalHeadquartersData,
  serializeLegalHeadquartersContent,
} from '../../lib/legalDocumentsPresets';
import type { LegalSectionEditorBaseProps } from './LegalSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HqTab = 'premises' | 'map' | 'header';

export function LegalHeadquartersSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: LegalSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HqTab>('premises');

  const data = useMemo(
    () => normalizeLegalHeadquartersData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: LegalHeadquartersData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeLegalHeadquartersContent(contentJson, next),
    });
  }

  function update(patch: Partial<LegalHeadquartersData>) {
    commit({ ...data, ...patch });
  }

  return (
    <div className="home-hero-studio legal-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 5 · Visit Our Kathmandu Headquarters &amp; Google Map</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#office-verification</code> (<code>.hq-grid</code>) on <code>/legal-documents</code> — 50/50 split with the Physical Commercial Premises card (address, hours, WhatsApp, email &amp; appointment CTAs) on the left and embedded Google Maps location card on the right.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_LEGAL_HQ_DATA })}
          >
            <RotateCcw size={13} /> Load Kathmandu HQ Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Contact Block
            </button>
          )}
        </div>
      </div>

      {/* Live 50/50 HQ Split Preview */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3>{data.heading}</h3>
          <p className="about-studio-muted-p">{data.subheading}</p>
        </div>

        <div className="legal-studio-hq-grid">
          {/* Left: Premises Info Card */}
          <div
            role="button"
            tabIndex={0}
            className={`legal-studio-hq-card about-studio-zone${activeTab === 'premises' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('premises')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('premises')}
          >
            <div className="legal-studio-hq-eyebrow">{data.premisesEyebrow}</div>
            <h4 className="legal-studio-hq-company">{data.companyName}</h4>
            <p className="legal-studio-hq-desc">{data.officeDescription}</p>

            <div className="legal-studio-hq-list">
              <div className="legal-studio-hq-row">
                <MapPin size={16} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  <strong>{data.addressLabel}:</strong> {data.address}
                </span>
              </div>
              <div className="legal-studio-hq-row">
                <Clock size={16} color="#10b981" style={{ flexShrink: 0 }} />
                <span>
                  <strong>{data.hoursLabel}:</strong> {data.officeHours}
                </span>
              </div>
              <div className="legal-studio-hq-row">
                <Phone size={16} color="#10b981" style={{ flexShrink: 0 }} />
                <span>
                  <strong>{data.phoneLabel}:</strong>{' '}
                  <span style={{ color: '#059669', fontWeight: 700 }}>{data.phoneDisplay}</span>
                </span>
              </div>
              <div className="legal-studio-hq-row">
                <Mail size={16} color="#10b981" style={{ flexShrink: 0 }} />
                <span>
                  <strong>{data.emailLabel}:</strong>{' '}
                  <span style={{ color: '#059669', fontWeight: 700 }}>{data.email}</span>
                </span>
              </div>
            </div>

            <div className="legal-studio-hq-ctas">
              <span className="legal-studio-pill-outline">
                <MessageCircle size={14} color="#25D366" /> {data.whatsappCtaLabel}
              </span>
              <span className="legal-studio-pill-primary">{data.appointmentCtaLabel}</span>
            </div>
          </div>

          {/* Right: Map Preview Card */}
          <div
            role="button"
            tabIndex={0}
            className={`legal-studio-hq-map about-studio-zone${activeTab === 'map' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('map')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('map')}
          >
            <div className="legal-studio-hq-map-inner">
              <span className="legal-studio-hq-map-pin">
                <MapPin size={22} />
              </span>
              <strong>{data.mapTitle || 'Google Maps Location Embed'}</strong>
              <span className="legal-studio-hq-map-addr">{data.address}</span>
              <code className="legal-studio-hq-map-url">
                {data.mapEmbedUrl ? `${data.mapEmbedUrl.slice(0, 68)}…` : 'Add Google Maps embed URL'}
              </code>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'premises' ? ' active' : ''}`}
          onClick={() => setActiveTab('premises')}
        >
          Left · Commercial Premises &amp; CTAs
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'map' ? ' active' : ''}`}
          onClick={() => setActiveTab('map')}
        >
          Right · Google Maps Embed
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Header
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Open-Door Policy Intro</label>
            <RichTextarea
              rows={3}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'premises' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Emerald Uppercase Eyebrow</label>
              <input
                value={data.premisesEyebrow}
                onChange={(e) => update({ premisesEyebrow: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Registered Company Legal Name</label>
              <input
                value={data.companyName}
                onChange={(e) => update({ companyName: e.target.value })}
              />
            </div>
          </div>
          <div className="form-field">
            <label>Operational Desk Description</label>
            <RichTextarea
              rows={2}
              value={data.officeDescription}
              onChange={(e) => update({ officeDescription: e.target.value })}
            />
          </div>
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Street Address</label>
              <input value={data.address} onChange={(e) => update({ address: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Office Hours</label>
              <input
                value={data.officeHours}
                onChange={(e) => update({ officeHours: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Direct Phone / WhatsApp Display</label>
              <input
                value={data.phoneDisplay}
                onChange={(e) => update({ phoneDisplay: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>WhatsApp Link URL</label>
              <input
                value={data.whatsappUrl}
                onChange={(e) => update({ whatsappUrl: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Official Email Address</label>
              <input value={data.email} onChange={(e) => update({ email: e.target.value })} />
            </div>
            <div className="form-field">
              <label>WhatsApp Outline CTA Label</label>
              <input
                value={data.whatsappCtaLabel}
                onChange={(e) => update({ whatsappCtaLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Primary Appointment Button Label</label>
              <input
                value={data.appointmentCtaLabel}
                onChange={(e) => update({ appointmentCtaLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Appointment Fallback URL</label>
              <input
                value={data.appointmentCtaUrl}
                onChange={(e) => update({ appointmentCtaUrl: e.target.value })}
              />
            </div>
          </div>
          <label className="about-studio-check">
            <input
              type="checkbox"
              checked={data.appointmentOpensInquiry}
              onChange={(e) => update({ appointmentOpensInquiry: e.target.checked })}
            />
            <span>Appointment CTA triggers the interactive Inquiry Modal (<code>.open-inquiry-btn</code>)</span>
          </label>
        </div>
      )}

      {activeTab === 'map' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Google Map Iframe Accessible Title</label>
            <input value={data.mapTitle} onChange={(e) => update({ mapTitle: e.target.value })} />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Google Maps Embed URL (<code>src</code>)</label>
            <RichTextarea
              rows={3}
              value={data.mapEmbedUrl}
              onChange={(e) => update({ mapEmbedUrl: e.target.value })}
              placeholder="https://www.google.com/maps/embed?pb=..."
            />
          </div>
        </div>
      )}
    </div>
  );
}
