import { useMemo, useState } from 'react';
import {
  Calendar,
  ImagePlus,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import {
  AboutHeroData,
  DEFAULT_ABOUT_HERO_DATA,
  normalizeAboutHeroData,
  resolveAboutPreviewUrl,
  serializeAboutHeroContent,
} from '../../lib/aboutUsPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { AboutSectionEditorBaseProps } from './AboutSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'trust' | 'portrait' | 'backdrop';
type MediaTarget = 'portrait' | 'backdrop' | null;

export function AboutHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: AboutSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [mediaTarget, setMediaTarget] = useState<MediaTarget>(null);

  const data = useMemo(
    () => normalizeAboutHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: AboutHeroData) {
    onChange({
      heading: next.title,
      subheading: next.lead,
      contentJson: serializeAboutHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<AboutHeroData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    if (mediaTarget === 'portrait') {
      update({
        portraitImageUrl: item.secureUrl,
        portraitAlt: item.altText || item.title || data.portraitAlt,
      });
    } else if (mediaTarget === 'backdrop') {
      update({ backgroundImageUrl: item.secureUrl });
    }
    setMediaTarget(null);
  }

  const bgUrl = resolveAboutPreviewUrl(data.backgroundImageUrl);
  const portraitUrl = resolveAboutPreviewUrl(data.portraitImageUrl);

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · About Us 50/50 Split Hero Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.about-hero-fullscreen</code> on <code>about-us.html</code> — full-viewport Himalayan dark backdrop, left editorial headline + emerald/glass CTAs + 4-metric trust strip, and right founder portrait card with pulsing status dot. Click any preview zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_ABOUT_HERO_DATA,
                trustItems: DEFAULT_ABOUT_HERO_DATA.trustItems.map((i) => ({ ...i })),
              })
            }
          >
            <RotateCcw size={13} /> Load About Us Defaults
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
        className="about-studio-hero-canvas"
        style={{
          backgroundImage: bgUrl
            ? `linear-gradient(100deg, rgba(7, 21, 38, 0.94) 0%, rgba(12, 43, 78, 0.84) 55%, rgba(7, 21, 38, 0.88) 100%), url("${bgUrl}")`
            : 'linear-gradient(100deg, #071526 0%, #0C2B4E 55%, #071526 100%)',
        }}
      >
        <div className="about-studio-hero-grid">
          <div className="about-studio-hero-left">
            <div
              role="button"
              tabIndex={0}
              className={`about-studio-zone about-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('copy')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
            >
              <h3 className="about-studio-hero-title">{data.title}</h3>
              <p className="about-studio-hero-lead">{data.lead}</p>
              <div className="about-studio-hero-btns">
                <span className="about-studio-btn-emerald">
                  <Calendar size={14} /> {data.primaryCtaLabel}
                </span>
                {data.secondaryCtaLabel && (
                  <span className="about-studio-btn-glass">
                    <Users size={14} /> {data.secondaryCtaLabel}
                  </span>
                )}
              </div>
            </div>

            <div
              role="button"
              tabIndex={0}
              className={`about-studio-hero-trust about-studio-zone about-studio-zone--dark${activeTab === 'trust' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('trust')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('trust')}
            >
              {data.trustItems.map((item, idx) => (
                <div key={idx} className="about-studio-hero-trust-item">
                  <span className="about-studio-hero-trust-val">{item.value}</span>
                  <span className="about-studio-hero-trust-lbl">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`about-studio-hero-portrait${activeTab === 'portrait' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('portrait')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('portrait')}
          >
            {portraitUrl ? (
              <img
                src={portraitUrl}
                alt={data.portraitAlt}
                style={{ objectPosition: data.portraitObjectPosition || 'center 18%' }}
              />
            ) : (
              <div className="about-studio-img-empty">Choose founder portrait</div>
            )}
            <div className="about-studio-hero-portrait-cap">
              <div className="about-studio-hero-portrait-name">
                {data.portraitShowStatusDot && <span className="about-studio-dot" />}
                <span>{data.portraitName}</span>
              </div>
              <div className="about-studio-hero-portrait-role">{data.portraitRole}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {([
          ['copy', 'Headline & CTAs'],
          ['trust', `Trust Strip (${data.trustItems.length})`],
          ['portrait', 'Founder Portrait Frame'],
          ['backdrop', 'Backdrop Image'],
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
          <div className="form-field">
            <label>Hero H1 Headline</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="About Namaste Hiking Trek — The Local Team Behind Your Journey"
            />
          </div>
          <div className="form-field">
            <label>Hero Lead Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.lead}
              onChange={(e) => update({ lead: e.target.value })}
            />
          </div>
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Primary Emerald CTA Label</label>
              <input
                value={data.primaryCtaLabel}
                onChange={(e) => update({ primaryCtaLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Primary CTA Target URL (Fallback)</label>
              <input
                value={data.primaryCtaUrl}
                onChange={(e) => update({ primaryCtaUrl: e.target.value })}
                placeholder="#contact"
              />
            </div>
            <div className="form-field">
              <label>Secondary Glass CTA Label</label>
              <input
                value={data.secondaryCtaLabel}
                onChange={(e) => update({ secondaryCtaLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Secondary Glass CTA Link</label>
              <input
                value={data.secondaryCtaUrl}
                onChange={(e) => update({ secondaryCtaUrl: e.target.value })}
                placeholder="#our-team"
              />
            </div>
          </div>
          <label className="about-studio-check">
            <input
              type="checkbox"
              checked={data.primaryCtaOpensInquiry}
              onChange={(e) => update({ primaryCtaOpensInquiry: e.target.checked })}
            />
            <span>Primary CTA triggers the interactive Inquiry Modal (<code>.open-inquiry-btn</code>)</span>
          </label>
        </div>
      )}

      {activeTab === 'trust' && (
        <div className="about-studio-panel">
          <div className="about-studio-repeat-grid">
            {data.trustItems.map((item, idx) => (
              <div key={idx} className="nht-repeat-item">
                <div className="nht-repeat-item-head">
                  <span>Trust Metric #{idx + 1}</span>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() =>
                      update({ trustItems: data.trustItems.filter((_, i) => i !== idx) })
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Emerald Value</label>
                    <input
                      value={item.value}
                      onChange={(e) => {
                        const next = data.trustItems.map((t, i) =>
                          i === idx ? { ...t, value: e.target.value } : t
                        );
                        update({ trustItems: next });
                      }}
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Sub-Label</label>
                    <input
                      value={item.label}
                      onChange={(e) => {
                        const next = data.trustItems.map((t, i) =>
                          i === idx ? { ...t, label: e.target.value } : t
                        );
                        update({ trustItems: next });
                      }}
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
              update({ trustItems: [...data.trustItems, { value: '100%', label: 'Local Team' }] })
            }
          >
            <Plus size={14} /> Add Trust Metric
          </button>
        </div>
      )}

      {activeTab === 'portrait' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Founder Portrait Photo</label>
              <div className="nht-img-field-row">
                {portraitUrl && <img src={portraitUrl} alt="" className="nht-img-preview" />}
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setMediaTarget('portrait')}
                >
                  <ImagePlus size={14} /> Choose Portrait
                </button>
              </div>
            </div>
            <div className="form-field">
              <label>Portrait Focal Point (CSS object-position)</label>
              <input
                value={data.portraitObjectPosition}
                onChange={(e) => update({ portraitObjectPosition: e.target.value })}
                placeholder="center 18%"
              />
            </div>
            <div className="form-field">
              <label>Caption Name &amp; Title</label>
              <input
                value={data.portraitName}
                onChange={(e) => update({ portraitName: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Portrait Alt Text (SEO)</label>
              <input
                value={data.portraitAlt}
                onChange={(e) => update({ portraitAlt: e.target.value })}
              />
            </div>
          </div>
          <div className="form-field">
            <label>Caption Credential Line</label>
            <input
              value={data.portraitRole}
              onChange={(e) => update({ portraitRole: e.target.value })}
            />
          </div>
          <label className="about-studio-check">
            <input
              type="checkbox"
              checked={data.portraitShowStatusDot}
              onChange={(e) => update({ portraitShowStatusDot: e.target.checked })}
            />
            <span>Show glowing emerald status dot beside founder name</span>
          </label>
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Himalayan Backdrop Image URL</label>
            <div className="nht-img-field-row">
              {bgUrl && <img src={bgUrl} alt="" className="nht-img-preview" />}
              <input
                value={data.backgroundImageUrl}
                onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                placeholder="images/himalayan-bg.jpg"
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setMediaTarget('backdrop')}
              >
                <ImagePlus size={14} /> Media Library
              </button>
            </div>
          </div>
        </div>
      )}

      {mediaTarget && (
        <MediaPickerModal
          title={mediaTarget === 'portrait' ? 'Choose Founder Portrait' : 'Choose Hero Backdrop'}
          onSelect={handleMediaPick}
          onClose={() => setMediaTarget(null)}
        />
      )}
    </div>
  );
}
