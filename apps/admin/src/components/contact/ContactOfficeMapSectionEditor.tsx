import { useMemo, useState } from 'react';
import {
  Clock,
  ExternalLink,
  ImagePlus,
  MapPin,
  RotateCcw,
  Shield,
  Sparkles,
} from 'lucide-react';
import {
  ContactOfficeMapData,
  DEFAULT_CONTACT_OFFICE_MAP_DATA,
  normalizeContactOfficeMapData,
  resolveContactPreviewUrl,
  serializeContactOfficeMapContent,
} from '../../lib/contactPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { ContactSectionEditorBaseProps } from './ContactHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

type OfficeTab = 'header_photo' | 'details' | 'map';

export function ContactOfficeMapSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: ContactSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<OfficeTab>('header_photo');
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);

  const data = useMemo(
    () => normalizeContactOfficeMapData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: ContactOfficeMapData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeContactOfficeMapContent(contentJson, next),
    });
  }

  function update(patch: Partial<ContactOfficeMapData>) {
    commit({ ...data, ...patch });
  }

  function handlePhotoPick(item: PickableMedia) {
    update({
      officePhotoUrl: item.secureUrl,
      officePhotoAlt: item.altText || item.title || data.officePhotoAlt,
    });
    setShowPhotoPicker(false);
  }

  const officePhoto = resolveContactPreviewUrl(data.officePhotoUrl);

  return (
    <div className="home-hero-studio about-studio-wrap contact-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · Kathmandu Office &amp; Interactive Google Map Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#office-location</code> on <code>contact.html</code> — centered section header, left office photo card with live Kathmandu NPT clock + hours + directions + dual CTAs, and right embedded Google Map with caption bar. Click any zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_CONTACT_OFFICE_MAP_DATA })}
          >
            <RotateCcw size={13} /> Load Contact Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Contact Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview: Centered Header + 0.95fr / 1.25fr Grid */}
      <div className="about-studio-surface">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head about-studio-zone${activeTab === 'header_photo' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header_photo')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header_photo')}
        >
          <h3 className="contact-studio-heading-bar is-centered">{data.heading}</h3>
          <p className="about-studio-muted-p">{data.subheading}</p>
        </div>

        <div className="contact-studio-office-grid">
          {/* Left: Office Photo & Details Card */}
          <div className="contact-studio-office-card">
            <div
              role="button"
              tabIndex={0}
              className={`contact-studio-office-photo about-studio-zone${activeTab === 'header_photo' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('header_photo')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header_photo')}
            >
              {officePhoto ? (
                <img
                  src={officePhoto}
                  alt={data.officePhotoAlt}
                  style={{ objectPosition: data.officePhotoPosition || 'center 62%' }}
                />
              ) : (
                <div className="about-studio-img-empty">Choose Kathmandu office photo</div>
              )}
            </div>

            <div
              role="button"
              tabIndex={0}
              className={`contact-studio-office-body about-studio-zone${activeTab === 'details' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('details')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('details')}
            >
              {data.liveClockEnabled && (
                <div className="contact-studio-clock-row">
                  <div>
                    <div className="contact-studio-clock-lbl">{data.clockLabel}</div>
                    <div className="contact-studio-clock-val">{data.clockFallback}</div>
                  </div>
                  <span className="contact-studio-open-badge">{data.officeHoursBadge}</span>
                </div>
              )}

              <div className="contact-studio-info-list">
                <div className="contact-studio-info-item">
                  <MapPin size={15} className="contact-studio-info-ic" />
                  <div>
                    <strong>{data.companyName}</strong>
                    <div>{data.addressLine1}</div>
                    <div>{data.addressLine2}</div>
                  </div>
                </div>

                <div className="contact-studio-info-item">
                  <Clock size={15} className="contact-studio-info-ic" />
                  <div>
                    <strong>{data.officeHoursLabel}</strong> {data.officeHoursPrimary}
                    {data.officeHoursSaturdayNote && <div>{data.officeHoursSaturdayNote}</div>}
                    {data.emergencyNote && (
                      <div className="contact-studio-emergency-note">{data.emergencyNote}</div>
                    )}
                  </div>
                </div>

                <div className="contact-studio-info-item">
                  <Shield size={15} className="contact-studio-info-ic" />
                  <div>
                    <strong>{data.directionsLabel}</strong> {data.directionsText}
                  </div>
                </div>
              </div>

              <div className="contact-studio-office-actions">
                <span className="contact-studio-office-btn is-primary">
                  {data.mapsButtonLabel} ↗
                </span>
                <span className="contact-studio-office-btn is-outline">
                  {data.briefingButtonLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Embedded Google Map Card */}
          <div
            role="button"
            tabIndex={0}
            className={`contact-studio-map-card about-studio-zone${activeTab === 'map' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('map')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('map')}
          >
            <div className="contact-studio-map-canvas">
              {data.mapEmbedUrl ? (
                <iframe
                  title={data.mapTitle || 'Kathmandu Office Map'}
                  src={data.mapEmbedUrl}
                  loading="lazy"
                  style={{ width: '100%', height: '100%', border: 0, pointerEvents: 'none' }}
                />
              ) : (
                <div className="contact-studio-map-empty">
                  <MapPin size={22} color="#059669" />
                  <span>Add a Google Maps Embed URL</span>
                </div>
              )}
            </div>
            <div className="contact-studio-map-caption">
              <span>{data.mapCaptionAddress}</span>
              <span className="contact-studio-map-dir">
                {data.mapDirectionsLabel} <ExternalLink size={11} />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {([
          ['header_photo', 'Header & Office Photo'],
          ['details', 'Clock, Address, Hours & Actions'],
          ['map', 'Google Maps Embed & Caption'],
        ] as Array<[OfficeTab, string]>).map(([key, label]) => (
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

      {activeTab === 'header_photo' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Section Subheading</label>
            <RichTextarea
              rows={2}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Office Exterior Photo</label>
            <div className="nht-img-field-row">
              {officePhoto && (
                <img src={officePhoto} alt={data.officePhotoAlt} className="nht-img-preview" />
              )}
              <input
                value={data.officePhotoUrl}
                onChange={(e) => update({ officePhotoUrl: e.target.value })}
                placeholder="images/namaste-kathmandu-office.jpg"
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowPhotoPicker(true)}
              >
                <ImagePlus size={14} /> Media Library
              </button>
            </div>
          </div>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Photo Alt Text</label>
              <input
                value={data.officePhotoAlt}
                onChange={(e) => update({ officePhotoAlt: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>CSS Object Position (Focal Crop)</label>
              <input
                value={data.officePhotoPosition}
                onChange={(e) => update({ officePhotoPosition: e.target.value })}
                placeholder="center 62%"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'details' && (
        <div className="about-studio-panel">
          <div style={{ marginBottom: 12 }}>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.liveClockEnabled}
                onChange={(e) => update({ liveClockEnabled: e.target.checked })}
              />
              <span>Display Live Kathmandu NPT Clock &amp; Open/Closed Status Pill</span>
            </label>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Clock Eyebrow Label</label>
              <input
                value={data.clockLabel}
                onChange={(e) => update({ clockLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Hours Status Badge (Static Fallback)</label>
              <input
                value={data.officeHoursBadge}
                onChange={(e) => update({ officeHoursBadge: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Company Legal Name</label>
              <input
                value={data.companyName}
                onChange={(e) => update({ companyName: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Address Line 1</label>
              <input
                value={data.addressLine1}
                onChange={(e) => update({ addressLine1: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Address Line 2 (City, Postal, Country)</label>
              <input
                value={data.addressLine2}
                onChange={(e) => update({ addressLine2: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Primary Office Hours</label>
              <input
                value={data.officeHoursPrimary}
                onChange={(e) => update({ officeHoursPrimary: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Saturday / Appointment Note</label>
              <input
                value={data.officeHoursSaturdayNote}
                onChange={(e) => update({ officeHoursSaturdayNote: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Emergency Line Highlight</label>
              <input
                value={data.emergencyNote}
                onChange={(e) => update({ emergencyNote: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label>Directions &amp; Landmarks Text</label>
            <RichTextarea
              rows={2}
              value={data.directionsText}
              onChange={(e) => update({ directionsText: e.target.value })}
            />
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Primary Button Label (Google Maps)</label>
              <input
                value={data.mapsButtonLabel}
                onChange={(e) => update({ mapsButtonLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Google Maps Search Link URL</label>
              <input
                value={data.mapsButtonUrl}
                onChange={(e) => update({ mapsButtonUrl: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Secondary Button Label (Modal Trigger)</label>
              <input
                value={data.briefingButtonLabel}
                onChange={(e) => update({ briefingButtonLabel: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Inquiry Modal Pre-Filled Subject (<code>data-trek-title</code>)</label>
              <input
                value={data.briefingTrekTitle}
                onChange={(e) => update({ briefingTrekTitle: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'map' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Google Maps Embed Iframe URL</label>
            <input
              value={data.mapEmbedUrl}
              onChange={(e) => update({ mapEmbedUrl: e.target.value })}
              placeholder="https://maps.google.com/maps?q=...&output=embed"
            />
          </div>
          <div className="form-field">
            <label>Map Iframe Accessible Title</label>
            <input value={data.mapTitle} onChange={(e) => update({ mapTitle: e.target.value })} />
          </div>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Bottom Caption Address Text</label>
              <input
                value={data.mapCaptionAddress}
                onChange={(e) => update({ mapCaptionAddress: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Directions Link Label</label>
              <input
                value={data.mapDirectionsLabel}
                onChange={(e) => update({ mapDirectionsLabel: e.target.value })}
              />
            </div>
          </div>
          <div className="form-field" style={{ marginTop: 12, marginBottom: 0 }}>
            <label>Google Maps Directions URL</label>
            <input
              value={data.mapDirectionsUrl}
              onChange={(e) => update({ mapDirectionsUrl: e.target.value })}
            />
          </div>
        </div>
      )}

      {showPhotoPicker && (
        <MediaPickerModal
          title="Choose Kathmandu Office Photo"
          onSelect={handlePhotoPick}
          onClose={() => setShowPhotoPicker(false)}
        />
      )}
    </div>
  );
}
