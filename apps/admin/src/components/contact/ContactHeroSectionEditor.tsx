import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ImagePlus,
  MessageCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  ContactHeroData,
  DEFAULT_CONTACT_HERO_DATA,
  normalizeContactHeroData,
  resolveContactPreviewUrl,
  serializeContactHeroContent,
} from '../../lib/contactPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import { RichTextarea } from '../ui/RichTextEditor';

export interface ContactSectionEditorBaseProps {
  heading: string | null;
  subheading: string | null;
  contentJson: Record<string, unknown>;
  onChange: (patch: {
    heading?: string | null;
    subheading?: string | null;
    contentJson?: Record<string, unknown>;
  }) => void;
  allowModeSwitch?: boolean;
  onSwitchToStandard?: () => void;
}

type HeroTab = 'copy' | 'actions' | 'backdrop';

export function ContactHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: ContactSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeContactHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: ContactHeroData) {
    const fullHeading = [next.titleLead.trim(), next.titleHighlight.trim()]
      .filter(Boolean)
      .join(' ');
    onChange({
      heading: fullHeading || next.titleLead,
      subheading: next.subtitle,
      contentJson: serializeContactHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<ContactHeroData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  const bgUrl = resolveContactPreviewUrl(data.backgroundImageUrl);

  return (
    <div className="home-hero-studio about-studio-wrap contact-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Compact Cinematic Contact Hero Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.contact-hero</code> on <code>contact.html</code> — centered Himalayan dark gradient banner with emerald-accent headline phrase, direct copy, and emerald + glass pill CTAs. Click any preview zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_CONTACT_HERO_DATA })}
          >
            <RotateCcw size={13} /> Load Contact Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Hero Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div
        className="contact-studio-hero-canvas"
        style={{
          backgroundImage: bgUrl
            ? `linear-gradient(115deg, rgba(7, 29, 54, 0.90) 0%, rgba(12, 43, 78, 0.78) 55%, rgba(7, 29, 54, 0.88) 100%), url("${bgUrl}")`
            : 'linear-gradient(115deg, #071d36 0%, #0c2b4e 55%, #071d36 100%)',
        }}
      >
        <div className="contact-studio-hero-inner">
          <div
            role="button"
            tabIndex={0}
            className={`about-studio-zone about-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('copy')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
          >
            <h3 className="contact-studio-hero-title">
              {data.titleLead}{' '}
              {data.titleHighlight && (
                <span className="contact-studio-hero-accent">{data.titleHighlight}</span>
              )}
            </h3>
            <p className="contact-studio-hero-sub">{data.subtitle}</p>
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`contact-studio-hero-actions about-studio-zone about-studio-zone--dark${activeTab === 'actions' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('actions')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('actions')}
          >
            {data.primaryCtaLabel && (
              <span className="contact-studio-pill-primary">
                <span>{data.primaryCtaLabel}</span>
                <ArrowDown size={14} />
              </span>
            )}
            {data.secondaryCtaLabel && (
              <span className="contact-studio-pill-glass">
                <MessageCircle size={14} />
                <span>{data.secondaryCtaLabel}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {([
          ['copy', 'Headline & Subtitle'],
          ['actions', 'Action Pill CTAs'],
          ['backdrop', 'Hero Backdrop Image'],
        ] as Array<[HeroTab, string]>).map(([key, label]) => (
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

      {activeTab === 'copy' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Headline Lead Text (White)</label>
              <input
                value={data.titleLead}
                onChange={(e) => update({ titleLead: e.target.value })}
                placeholder="Talk Directly With Our"
              />
            </div>
            <div className="form-field">
              <label>Headline Emerald Highlight Span</label>
              <input
                value={data.titleHighlight}
                onChange={(e) => update({ titleHighlight: e.target.value })}
                placeholder="Kathmandu Team"
              />
            </div>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Supporting Subtitle Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.subtitle}
              onChange={(e) => update({ subtitle: e.target.value })}
              placeholder="No call centers or third-party brokers..."
            />
          </div>
        </div>
      )}

      {activeTab === 'actions' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Primary Emerald Pill Label</label>
              <input
                value={data.primaryCtaLabel}
                onChange={(e) => update({ primaryCtaLabel: e.target.value })}
                placeholder="Send a Direct Message"
              />
            </div>
            <div className="form-field">
              <label>Primary Pill Target URL / Anchor</label>
              <input
                value={data.primaryCtaUrl}
                onChange={(e) => update({ primaryCtaUrl: e.target.value })}
                placeholder="#contact-form-section"
              />
            </div>
            <div className="form-field">
              <label>Secondary Glass Pill Label (WhatsApp)</label>
              <input
                value={data.secondaryCtaLabel}
                onChange={(e) => update({ secondaryCtaLabel: e.target.value })}
                placeholder="Chat on WhatsApp"
              />
            </div>
            <div className="form-field">
              <label>Secondary Pill URL</label>
              <input
                value={data.secondaryCtaUrl}
                onChange={(e) => update({ secondaryCtaUrl: e.target.value })}
                placeholder="https://wa.me/9779849009919?text=..."
              />
            </div>
          </div>
          <label className="about-studio-check">
            <input
              type="checkbox"
              checked={data.secondaryCtaExternal}
              onChange={(e) => update({ secondaryCtaExternal: e.target.checked })}
            />
            <span>Open secondary button in a new browser tab (<code>target="_blank"</code>)</span>
          </label>
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Background Himalayan Image URL</label>
            <div className="nht-img-field-row">
              {bgUrl && <img src={bgUrl} alt="Hero backdrop preview" className="nht-img-preview" />}
              <input
                value={data.backgroundImageUrl}
                onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                placeholder="images/himalayan-bg.jpg"
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowMediaPicker(true)}
              >
                <ImagePlus size={14} /> Media Library
              </button>
            </div>
          </div>
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title="Choose Contact Hero Background"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
