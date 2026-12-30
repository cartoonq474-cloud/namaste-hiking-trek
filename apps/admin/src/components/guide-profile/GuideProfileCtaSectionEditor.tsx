import { useMemo, useState } from 'react';
import { ImagePlus, Sparkles } from 'lucide-react';
import {
  GuideProfileCtaData,
  normalizeGuideProfileCtaData,
  resolveGuideProfilePreviewUrl,
  serializeGuideProfileCtaContent,
} from '../../lib/guideProfilePresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { GuideProfileSectionEditorBaseProps } from './GuideProfileHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

export function GuideProfileCtaSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: GuideProfileSectionEditorBaseProps) {
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeGuideProfileCtaData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: GuideProfileCtaData) {
    onChange({
      heading: next.heading,
      subheading: next.description,
      contentJson: serializeGuideProfileCtaContent(contentJson, next),
    });
  }

  function update(patch: Partial<GuideProfileCtaData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  const bgPreview = resolveGuideProfilePreviewUrl(data.backgroundImageUrl);

  return (
    <div className="home-hero-studio team-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 5 · Reserve Guide CTA Banner</span>
          </div>
          <p className="home-hero-studio-desc">
            Bottom conversion banner allowing travelers to request this specific guide for their trek dates or start a WhatsApp chat.
          </p>
        </div>
        {allowModeSwitch && onSwitchToStandard && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
            Standard CTA Block
          </button>
        )}
      </div>

      <div
        className="team-studio-cta-canvas"
        style={{
          backgroundImage: `linear-gradient(rgba(7, 29, 54, 0.9), rgba(7, 29, 54, 0.95)), url('${bgPreview}')`,
        }}
      >
        <div className="team-studio-cta-inner">
          <h3 className="team-studio-cta-title">{data.heading}</h3>
          {data.description && <p className="team-studio-cta-desc">{data.description}</p>}
          <div className="team-studio-cta-actions">
            <span className="team-studio-cta-btn-primary">{data.primaryCtaLabel}</span>
            {data.secondaryCtaLabel && (
              <span className="team-studio-cta-btn-outline">{data.secondaryCtaLabel}</span>
            )}
          </div>
        </div>
      </div>

      <div className="team-studio-item-editor">
        <div className="form-field">
          <label>Banner Heading</label>
          <input
            value={data.heading}
            onChange={(e) => update({ heading: e.target.value })}
            placeholder="Want Lal Gurung on Your Trek?"
          />
        </div>

        <div className="form-field">
          <label>Description</label>
          <RichTextarea
            rows={2}
            value={data.description}
            onChange={(e) => update({ description: e.target.value })}
            placeholder="Tell us your preferred dates, group size, and route…"
          />
        </div>

        <div className="form-field">
          <label>Background Image URL</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              value={data.backgroundImageUrl}
              onChange={(e) => update({ backgroundImageUrl: e.target.value })}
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

        <div className="form-grid-2">
          <div className="form-field">
            <label>Primary CTA Button Label</label>
            <input
              value={data.primaryCtaLabel}
              onChange={(e) => update({ primaryCtaLabel: e.target.value })}
              placeholder="Reserve Your Guide Today"
            />
          </div>
          <div className="form-field">
            <label>Secondary WhatsApp Label &amp; URL</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 8 }}>
              <input
                value={data.secondaryCtaLabel}
                onChange={(e) => update({ secondaryCtaLabel: e.target.value })}
                placeholder="WhatsApp Us Now"
              />
              <input
                value={data.secondaryCtaUrl}
                onChange={(e) => update({ secondaryCtaUrl: e.target.value })}
                placeholder="https://wa.me/9779849009919"
              />
            </div>
          </div>
        </div>
      </div>

      {showMediaPicker && (
        <MediaPickerModal
          title="Select CTA Backdrop"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
