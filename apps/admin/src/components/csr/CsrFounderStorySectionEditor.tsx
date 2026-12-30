import { useMemo, useState } from 'react';
import {
  ImagePlus,
  MessageCircle,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CsrFounderStoryData,
  DEFAULT_CSR_FOUNDER_STORY_DATA,
  normalizeCsrFounderStoryData,
  resolveCsrPreviewUrl,
  serializeCsrFounderStoryContent,
} from '../../lib/csrPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { CsrSectionEditorBaseProps } from './CsrSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type FounderTab = 'story' | 'portrait' | 'author';

export function CsrFounderStorySectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CsrSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<FounderTab>('story');
  const [showPicker, setShowPicker] = useState(false);

  const data = useMemo(
    () => normalizeCsrFounderStoryData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: CsrFounderStoryData) {
    onChange({
      heading: next.quoteHeading,
      subheading: next.eyebrow,
      contentJson: serializeCsrFounderStoryContent(contentJson, next),
    });
  }

  function update(patch: Partial<CsrFounderStoryData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({
      avatarUrl: item.secureUrl,
      avatarAlt: item.altText || item.title || data.avatarAlt,
    });
    setShowPicker(false);
  }

  const avatarSrc = resolveCsrPreviewUrl(data.avatarUrl);

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · Founder&apos;s Story &amp; Personal Promise Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#founder-story</code> (<code>.founder-manifesto</code>) on <code>csr.html</code> — deep navy manifesto card featuring Lal Gurung&apos;s circular portrait, origin badge, uppercase eyebrow, quote headline, story paragraphs, credentials bar, and direct WhatsApp CTA.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_CSR_FOUNDER_STORY_DATA,
                paragraphs: [...DEFAULT_CSR_FOUNDER_STORY_DATA.paragraphs],
              })
            }
          >
            <RotateCcw size={13} /> Load CSR Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Text Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="csr-studio-founder-card">
        <div className="csr-studio-founder-grid">
          <div
            role="button"
            tabIndex={0}
            className={`about-studio-zone about-studio-zone--dark csr-studio-founder-avatar-col${activeTab === 'portrait' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('portrait')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('portrait')}
          >
            {avatarSrc ? (
              <img src={avatarSrc} alt={data.avatarAlt} className="csr-studio-founder-avatar" />
            ) : (
              <div className="csr-studio-founder-avatar csr-studio-avatar-fallback">LG</div>
            )}
            <div className="csr-studio-founder-origin">{data.originTag}</div>
          </div>

          <div className="csr-studio-founder-content">
            <div
              role="button"
              tabIndex={0}
              className={`about-studio-zone about-studio-zone--dark${activeTab === 'story' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('story')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('story')}
            >
              <div className="csr-studio-founder-eyebrow">{data.eyebrow}</div>
              <h3 className="csr-studio-founder-quote">{data.quoteHeading}</h3>
              {data.paragraphs.map((p, idx) => (
                <p key={idx} className="csr-studio-founder-p">
                  {p}
                </p>
              ))}
            </div>

            <div
              role="button"
              tabIndex={0}
              className={`about-studio-zone about-studio-zone--dark csr-studio-founder-footer${activeTab === 'author' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('author')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('author')}
            >
              <div>
                <div className="csr-studio-founder-name">{data.authorName}</div>
                <div className="csr-studio-founder-creds">{data.authorCredentials}</div>
              </div>
              {data.ctaLabel && (
                <span className="csr-studio-founder-wa">
                  <MessageCircle size={13} /> {data.ctaLabel} ↗
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        {([
          ['story', `Manifesto Story (${data.paragraphs.length} paragraphs)`],
          ['portrait', 'Founder Portrait & Origin'],
          ['author', 'Credentials & WhatsApp CTA'],
        ] as Array<[FounderTab, string]>).map(([key, label]) => (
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

      {activeTab === 'story' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Uppercase Eyebrow</label>
            <input
              value={data.eyebrow}
              onChange={(e) => update({ eyebrow: e.target.value })}
              placeholder="A PERSONAL PROMISE TO OUR MOUNTAINS"
            />
          </div>
          <div className="form-field">
            <label>Quote Headline</label>
            <input
              value={data.quoteHeading}
              onChange={(e) => update({ quoteHeading: e.target.value })}
            />
          </div>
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
                  <Trash2 size={13} />
                </button>
              </div>
              <RichTextarea
                rows={3}
                value={p}
                onChange={(e) => {
                  const next = [...data.paragraphs];
                  next[idx] = e.target.value;
                  update({ paragraphs: next });
                }}
              />
            </div>
          ))}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => update({ paragraphs: [...data.paragraphs, ''] })}
          >
            <Plus size={13} /> Add Paragraph
          </button>
        </div>
      )}

      {activeTab === 'portrait' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Founder Avatar Image</label>
            <div className="nht-img-field-row">
              {avatarSrc && <img src={avatarSrc} alt={data.avatarAlt} className="nht-img-preview" />}
              <input
                value={data.avatarUrl}
                onChange={(e) => update({ avatarUrl: e.target.value })}
                placeholder="images/team/lal-gurung-2.jpeg"
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowPicker(true)}
              >
                <ImagePlus size={14} /> Choose Photo
              </button>
            </div>
          </div>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Origin Tag Below Portrait</label>
              <input
                value={data.originTag}
                onChange={(e) => update({ originTag: e.target.value })}
                placeholder="Native of Dhading"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Portrait Alt Text</label>
              <input
                value={data.avatarAlt}
                onChange={(e) => update({ avatarAlt: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'author' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Founder Name</label>
              <input
                value={data.authorName}
                onChange={(e) => update({ authorName: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Credentials Line</label>
              <input
                value={data.authorCredentials}
                onChange={(e) => update({ authorCredentials: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>WhatsApp Button Label</label>
              <input
                value={data.ctaLabel}
                onChange={(e) => update({ ctaLabel: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>WhatsApp URL</label>
              <input
                value={data.ctaUrl}
                onChange={(e) => update({ ctaUrl: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {showPicker && (
        <MediaPickerModal
          title="Choose Founder Portrait Photo"
          onClose={() => setShowPicker(false)}
          onSelect={handleMediaPick}
        />
      )}
    </div>
  );
}
