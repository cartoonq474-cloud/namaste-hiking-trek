import { useMemo, useState } from 'react';
import { ArrowDown, ImagePlus, RotateCcw, Sparkles, Tag } from 'lucide-react';
import {
  DEFAULT_EQUIPMENT_HERO_DATA,
  EquipmentHeroData,
  normalizeEquipmentHeroData,
  resolveEquipmentPreviewUrl,
  serializeEquipmentHeroContent,
} from '../../lib/equipmentChecklistPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { EquipmentSectionEditorBaseProps } from './EquipmentSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'actions' | 'backdrop';

export function EquipmentHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: EquipmentSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [showPicker, setShowPicker] = useState(false);

  const data = useMemo(
    () => normalizeEquipmentHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: EquipmentHeroData) {
    onChange({
      heading: next.title,
      subheading: next.description,
      contentJson: serializeEquipmentHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<EquipmentHeroData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowPicker(false);
  }

  const bgUrl = resolveEquipmentPreviewUrl(data.backgroundImageUrl);

  return (
    <div className="home-hero-studio eq-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Equipment Checklist Guide Hero Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.guide-hero-section</code> on <code>/equipment-checklist</code> — centered Himalayan gradient backdrop, Outfit display headline, Sherpa-curated lead copy, primary emerald scroll button, and frosted-glass Thamel Rental Rates button. Click any preview zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_EQUIPMENT_HERO_DATA })}
          >
            <RotateCcw size={13} /> Load Checklist Hero Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Hero Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div
        className="eq-studio-hero-canvas"
        style={{
          backgroundImage: bgUrl
            ? `linear-gradient(180deg, rgba(7, 29, 54, 0.62) 0%, rgba(7, 29, 54, 0.85) 100%), url("${bgUrl}")`
            : 'linear-gradient(180deg, #071d36 0%, #0c2b4e 100%)',
        }}
      >
        <div className="eq-studio-hero-inner">
          <div
            role="button"
            tabIndex={0}
            className={`about-studio-zone about-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('copy')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
          >
            {data.badge.trim() && (
              <span className="eq-studio-hero-badge">{data.badge}</span>
            )}
            <h3 className="eq-studio-hero-title">{data.title}</h3>
            <p className="eq-studio-hero-desc">{data.description}</p>
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`eq-studio-hero-actions about-studio-zone about-studio-zone--dark${activeTab === 'actions' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('actions')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('actions')}
          >
            <span className="eq-studio-btn-primary">
              <span>{data.primaryCtaLabel || 'Start Packing Checklist'}</span>
              <ArrowDown size={15} />
            </span>
            {data.secondaryCtaLabel.trim() && (
              <span className="eq-studio-btn-glass">
                <Tag size={15} />
                <span>{data.secondaryCtaLabel}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['copy', 'Headline & Intro'],
            ['actions', 'Action Buttons (2)'],
            ['backdrop', 'Hero Backdrop'],
          ] as Array<[HeroTab, string]>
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

      {activeTab === 'copy' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Hero H1 Headline</label>
              <input
                value={data.title}
                onChange={(e) => update({ title: e.target.value })}
                placeholder="Nepal Trekking Equipment Checklist"
              />
            </div>
            <div className="form-field">
              <label>Optional Alpine Eyebrow Badge</label>
              <input
                value={data.badge}
                onChange={(e) => update({ badge: e.target.value })}
                placeholder="Leave blank to match live clean hero (or e.g. Nepal Travel Guide)"
              />
            </div>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Hero Description Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.description}
              onChange={(e) => update({ description: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'actions' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Primary Emerald CTA Label</label>
              <input
                value={data.primaryCtaLabel}
                onChange={(e) => update({ primaryCtaLabel: e.target.value })}
                placeholder="Start Packing Checklist"
              />
            </div>
            <div className="form-field">
              <label>Primary CTA Anchor / URL</label>
              <input
                value={data.primaryCtaUrl}
                onChange={(e) => update({ primaryCtaUrl: e.target.value })}
                placeholder="#checklist-start"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Secondary Glass CTA Label</label>
              <input
                value={data.secondaryCtaLabel}
                onChange={(e) => update({ secondaryCtaLabel: e.target.value })}
                placeholder="Thamel Rental Rates"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Secondary CTA Anchor / URL</label>
              <input
                value={data.secondaryCtaUrl}
                onChange={(e) => update({ secondaryCtaUrl: e.target.value })}
                placeholder="#rental-guide"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Himalayan Backdrop Image URL</label>
            <div className="nht-img-field-row">
              {bgUrl && (
                <img src={bgUrl} alt="Hero backdrop preview" className="nht-img-preview" />
              )}
              <input
                style={{ flex: 1 }}
                value={data.backgroundImageUrl}
                onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                placeholder="images/himalayan-bg.jpg"
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowPicker(true)}
              >
                <ImagePlus size={14} /> Media Library
              </button>
            </div>
          </div>
        </div>
      )}

      {showPicker && (
        <MediaPickerModal
          onClose={() => setShowPicker(false)}
          onSelect={handleMediaPick}
        />
      )}
    </div>
  );
}
