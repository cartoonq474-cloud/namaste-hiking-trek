import { useMemo, useState } from 'react';
import { ImagePlus, RotateCcw, Sparkles } from 'lucide-react';
import {
  DEFAULT_TEAM_RESERVE_CTA_DATA,
  normalizeTeamReserveCtaData,
  resolveTeamPreviewUrl,
  serializeTeamReserveCtaContent,
  TeamReserveCtaData,
} from '../../lib/teamPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { TeamSectionEditorBaseProps } from './TeamSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type CtaTab = 'copy' | 'buttons' | 'backdrop';

export function TeamReserveCtaSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TeamSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<CtaTab>('copy');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeTeamReserveCtaData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TeamReserveCtaData) {
    onChange({
      heading: next.heading,
      subheading: next.description,
      contentJson: serializeTeamReserveCtaContent(contentJson, next),
    });
  }

  function update(patch: Partial<TeamReserveCtaData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  const bgUrl = resolveTeamPreviewUrl(data.backgroundImageUrl);

  return (
    <div className="home-hero-studio team-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 7 · Reserve Specific Guide CTA Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the full-width dark mountain CTA banner at the bottom of <code>team.html</code>{' '}
            — headline, guide reservation pitch, primary inquiry modal CTA, and white-outline
            WhatsApp button. Click any zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_TEAM_RESERVE_CTA_DATA })}
          >
            <RotateCcw size={13} /> Load CTA Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard CTA Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div
        className="team-studio-cta-canvas"
        style={{
          backgroundImage: bgUrl
            ? `linear-gradient(rgba(7, 29, 54, 0.92), rgba(7, 29, 54, 0.96)), url("${bgUrl}")`
            : 'linear-gradient(135deg, #071D36 0%, #0F172A 100%)',
        }}
      >
        <div className="team-studio-cta-inner">
          <div
            role="button"
            tabIndex={0}
            className={`team-studio-zone team-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('copy')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
          >
            <h3 className="team-studio-cta-title">{data.heading}</h3>
            <p className="team-studio-cta-desc">{data.description}</p>
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`team-studio-cta-actions team-studio-zone team-studio-zone--dark${activeTab === 'buttons' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('buttons')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('buttons')}
          >
            <span className="team-studio-cta-btn-primary">{data.primaryCtaLabel}</span>
            {data.secondaryCtaLabel && (
              <span className="team-studio-cta-btn-outline">{data.secondaryCtaLabel}</span>
            )}
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['copy', 'Headline & Message'],
            ['buttons', 'Action Buttons'],
            ['backdrop', 'Mountain Backdrop'],
          ] as Array<[CtaTab, string]>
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
          <div className="form-field">
            <label>CTA Headline (H2)</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
              placeholder="Want a Specific Guide for Your Trek?"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Description Copy</label>
            <RichTextarea
              rows={3}
              value={data.description}
              onChange={(e) => update({ description: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'buttons' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Primary Emerald Button Label</label>
              <input
                value={data.primaryCtaLabel}
                onChange={(e) => update({ primaryCtaLabel: e.target.value })}
                placeholder="Reserve Your Guide Today"
              />
            </div>
            <div className="form-field">
              <label>Primary Fallback URL (when modal disabled)</label>
              <input
                value={data.primaryCtaUrl}
                onChange={(e) => update({ primaryCtaUrl: e.target.value })}
                placeholder="/custom-plan"
              />
            </div>
            <div className="form-field">
              <label>Secondary White-Outline Button Label</label>
              <input
                value={data.secondaryCtaLabel}
                onChange={(e) => update({ secondaryCtaLabel: e.target.value })}
                placeholder="WhatsApp Us Now"
              />
            </div>
            <div className="form-field">
              <label>Secondary Button URL</label>
              <input
                value={data.secondaryCtaUrl}
                onChange={(e) => update({ secondaryCtaUrl: e.target.value })}
                placeholder="https://wa.me/9779849009919"
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.primaryCtaOpensInquiry}
                onChange={(e) => update({ primaryCtaOpensInquiry: e.target.checked })}
              />
              <span>
                Primary button opens the Custom Trip Inquiry Modal (<code>.open-inquiry-btn</code>)
              </span>
            </label>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.secondaryCtaNewTab}
                onChange={(e) => update({ secondaryCtaNewTab: e.target.checked })}
              />
              <span>Open secondary button link in a new browser tab</span>
            </label>
          </div>
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Mountain Backdrop Image URL</label>
            <div className="nht-img-field-row">
              {bgUrl && <img src={bgUrl} alt="" className="nht-img-preview" />}
              <input
                value={data.backgroundImageUrl}
                onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                placeholder="https://images.unsplash.com/photo-1544735716-392fe2489ffa..."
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
          title="Choose CTA Mountain Backdrop"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
