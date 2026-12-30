import { useMemo, useState } from 'react';
import {
  ImagePlus,
  Monitor,
  Plus,
  RotateCcw,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_TRAVEL_GUIDE_HERO_DATA,
  normalizeTravelGuideHeroData,
  resolveTravelGuidePreviewUrl,
  serializeTravelGuideHeroContent,
  TravelGuideHeroData,
  TravelGuideIconKey,
} from '../../lib/travelGuidePresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import {
  TRAVEL_GUIDE_ICON_OPTIONS,
  TravelGuideIcon,
  TravelGuideSectionEditorBaseProps,
} from './TravelGuideSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'chips' | 'backdrop';

export function TravelGuideHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelGuideSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeTravelGuideHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TravelGuideHeroData) {
    onChange({
      heading: next.title,
      subheading: next.description || null,
      contentJson: serializeTravelGuideHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelGuideHeroData>) {
    commit({ ...data, ...patch });
  }

  function updateChip(idx: number, patch: Partial<{ icon: TravelGuideIconKey; label: string }>) {
    const metaChips = data.metaChips.map((chip, i) => (i === idx ? { ...chip, ...patch } : chip));
    update({ metaChips });
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  const bgUrl = resolveTravelGuidePreviewUrl(data.backgroundImageUrl);

  return (
    <div className="home-hero-studio tg-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Nepal Travel Guide Hero Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section.guide-hero-section</code> on <code>nepal-travel-guide.html</code> — full-height dark Himalayan navy gradient over mountain photography, centered H1 headline, handbook lead paragraph, and emerald-icon verification chips. Click any zone in the preview to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <div className="home-nl-viewport-toggle" role="group" aria-label="Preview viewport">
            <button
              type="button"
              className={`home-nl-viewport-btn${viewport === 'desktop' ? ' active' : ''}`}
              onClick={() => setViewport('desktop')}
            >
              <Monitor size={13} />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              className={`home-nl-viewport-btn${viewport === 'mobile' ? ' active' : ''}`}
              onClick={() => setViewport('mobile')}
            >
              <Smartphone size={13} />
              <span>Mobile</span>
            </button>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_TRAVEL_GUIDE_HERO_DATA,
                metaChips: DEFAULT_TRAVEL_GUIDE_HERO_DATA.metaChips.map((c) => ({ ...c })),
              })
            }
          >
            <RotateCcw size={13} /> Load Guide Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Hero Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring .guide-hero-section */}
      <div
        className={`tg-studio-hero-canvas${viewport === 'mobile' ? ' is-mobile-preview' : ''}`}
        style={{
          backgroundImage: bgUrl
            ? `linear-gradient(180deg, rgba(7, 29, 54, 0.62) 0%, rgba(7, 29, 54, 0.85) 100%), url("${bgUrl}")`
            : 'linear-gradient(180deg, #071d36 0%, #0c2b4e 100%)',
        }}
      >
        <div className="tg-studio-hero-inner">
          <div
            role="button"
            tabIndex={0}
            className={`about-studio-zone about-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('copy')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
          >
            {data.eyebrowBadge.trim() && (
              <div className="tg-studio-hero-badge">{data.eyebrowBadge}</div>
            )}
            <h3 className="tg-studio-hero-title">{data.title}</h3>
            <p className="tg-studio-hero-desc">{data.description}</p>
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`tg-studio-hero-meta about-studio-zone about-studio-zone--dark${activeTab === 'chips' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('chips')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('chips')}
          >
            {data.metaChips.map((chip, idx) => (
              <span key={idx} className="tg-studio-meta-chip">
                <span className="tg-studio-meta-chip-icon">
                  <TravelGuideIcon name={chip.icon} size={14} />
                </span>
                <span>{chip.label || 'Meta Chip'}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['copy', 'Headline & Intro'],
            ['chips', `Trust Chips (${data.metaChips.length})`],
            ['backdrop', 'Backdrop Image'],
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
                placeholder="The Complete Nepal Travel Guide"
              />
            </div>
            <div className="form-field">
              <label>Optional Alpine Eyebrow Pill</label>
              <input
                value={data.eyebrowBadge}
                onChange={(e) => update({ eyebrowBadge: e.target.value })}
                placeholder="Leave blank to match clean live hero, or e.g. 2026 Trekking Handbook"
              />
            </div>
          </div>
          <div className="form-field">
            <label>Lead Description Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.description}
              onChange={(e) => update({ description: e.target.value })}
              placeholder="Your field-tested handbook for Himalayan trekking..."
            />
          </div>
        </div>
      )}

      {activeTab === 'chips' && (
        <div className="about-studio-panel">
          <div className="about-studio-repeat-grid">
            {data.metaChips.map((chip, idx) => (
              <div key={idx} className="nht-repeat-item">
                <div className="nht-repeat-head">
                  <strong>Verification Chip {idx + 1}</strong>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.metaChips.length <= 1}
                    onClick={() =>
                      update({ metaChips: data.metaChips.filter((_, i) => i !== idx) })
                    }
                    title="Remove chip"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Icon</label>
                    <select
                      value={chip.icon}
                      onChange={(e) =>
                        updateChip(idx, { icon: e.target.value as TravelGuideIconKey })
                      }
                    >
                      {TRAVEL_GUIDE_ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Chip Text</label>
                    <input
                      value={chip.label}
                      onChange={(e) => updateChip(idx, { label: e.target.value })}
                      placeholder="Updated for 2026 Season"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              update({
                metaChips: [
                  ...data.metaChips,
                  { icon: 'shield', label: 'New Verification Chip' },
                ],
              })
            }
          >
            <Plus size={14} /> Add Verification Chip
          </button>
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Hero Background Image URL</label>
            <div className="nht-img-field-row">
              {bgUrl && <img src={bgUrl} alt="Backdrop preview" className="nht-img-preview" />}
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
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
          title="Choose Travel Guide Hero Backdrop"
        />
      )}
    </div>
  );
}
