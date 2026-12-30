import { useMemo, useState } from 'react';
import { ImagePlus, Plus, Quote, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_WHY_US_FOUNDER_DATA,
  normalizeWhyUsFounderData,
  resolveWhyUsPreviewUrl,
  serializeWhyUsFounderContent,
  WhyUsFounderMessageData,
  WhyUsIconKey,
} from '../../lib/whyUsPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import { WHY_US_ICON_OPTIONS, WhyUsIcon, WhyUsSectionEditorBaseProps } from './WhyUsSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type FounderTab = 'quote' | 'portrait' | 'meta';

export function WhyUsFounderMessageSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: WhyUsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<FounderTab>('quote');
  const [showPicker, setShowPicker] = useState(false);

  const data = useMemo(
    () => normalizeWhyUsFounderData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: WhyUsFounderMessageData) {
    onChange({
      heading: `Founder's Message — ${next.founderName || 'Lal Gurung'}`,
      subheading: null,
      contentJson: serializeWhyUsFounderContent(contentJson, next),
    });
  }

  function update(patch: Partial<WhyUsFounderMessageData>) {
    commit({ ...data, ...patch });
  }

  const photoPreview = resolveWhyUsPreviewUrl(data.photoUrl);

  return (
    <div className="home-hero-studio whyus-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Founder&apos;s Editorial Message Box</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.founder-message-box</code> on <code>/why-us</code> — deep navy editorial card with founder portrait on the left, emerald quote icon, mission statement blockquote, and 3 credential badges.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_WHY_US_FOUNDER_DATA,
                metaItems: DEFAULT_WHY_US_FOUNDER_DATA.metaItems.map((m) => ({ ...m })),
              })
            }
          >
            <RotateCcw size={13} /> Load Founder Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Text Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="about-studio-surface">
        <div className="whyus-founder-box">
          <div
            role="button"
            tabIndex={0}
            className={`whyus-founder-thumb whyus-studio-zone${activeTab === 'portrait' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('portrait')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('portrait')}
          >
            {photoPreview && <img src={photoPreview} alt={data.photoAlt || data.founderName} />}
          </div>
          <div>
            <div
              role="button"
              tabIndex={0}
              className={`whyus-studio-zone whyus-studio-zone--dark${activeTab === 'quote' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('quote')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('quote')}
            >
              <div className="whyus-founder-quote-mark">
                <Quote size={16} />
              </div>
              <blockquote className="whyus-founder-quote">{data.quote}</blockquote>
              <div className="whyus-founder-name">{data.founderName}</div>
            </div>

            <div
              role="button"
              tabIndex={0}
              className={`whyus-founder-meta whyus-studio-zone whyus-studio-zone--dark${activeTab === 'meta' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('meta')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('meta')}
            >
              {data.metaItems.map((m, idx) => (
                <span key={idx} className="whyus-founder-meta-item">
                  <WhyUsIcon name={m.icon} size={13} />
                  <span>{m.label}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'quote' ? ' active' : ''}`}
          onClick={() => setActiveTab('quote')}
        >
          Quote &amp; Founder Name
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'portrait' ? ' active' : ''}`}
          onClick={() => setActiveTab('portrait')}
        >
          Portrait Photo
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'meta' ? ' active' : ''}`}
          onClick={() => setActiveTab('meta')}
        >
          Credential Badges ({data.metaItems.length})
        </button>
      </div>

      {activeTab === 'quote' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Founder Full Name</label>
            <input
              value={data.founderName}
              onChange={(e) => update({ founderName: e.target.value })}
              placeholder="Lal Gurung"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Founder Blockquote Statement</label>
            <RichTextarea
              rows={4}
              value={data.quote}
              onChange={(e) => update({ quote: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'portrait' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Founder Portrait Image</label>
            <div className="nht-img-field-row">
              {photoPreview && <img src={photoPreview} alt={data.photoAlt} className="nht-img-preview" />}
              <input
                value={data.photoUrl}
                onChange={(e) => update({ photoUrl: e.target.value })}
                placeholder="team images/lal-gurunng.avif"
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
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Portrait Alt Text</label>
            <input
              value={data.photoAlt}
              onChange={(e) => update({ photoAlt: e.target.value })}
              placeholder="Lal Gurung - Founder of Namaste Hiking Trek"
            />
          </div>
        </div>
      )}

      {activeTab === 'meta' && (
        <div className="about-studio-panel">
          <div className="about-studio-repeat-grid">
            {data.metaItems.map((m, idx) => (
              <div key={idx} className="nht-repeat-item">
                <div className="nht-repeat-item-head">
                  <span>Badge #{idx + 1}</span>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() =>
                      update({ metaItems: data.metaItems.filter((_, i) => i !== idx) })
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Icon</label>
                    <select
                      value={m.icon}
                      onChange={(e) =>
                        update({
                          metaItems: data.metaItems.map((x, i) =>
                            i === idx ? { ...x, icon: e.target.value as WhyUsIconKey } : x
                          ),
                        })
                      }
                    >
                      {WHY_US_ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Credential Label</label>
                    <input
                      value={m.label}
                      onChange={(e) =>
                        update({
                          metaItems: data.metaItems.map((x, i) =>
                            i === idx ? { ...x, label: e.target.value } : x
                          ),
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={() =>
              update({
                metaItems: [
                  ...data.metaItems,
                  { icon: 'shield_check' as WhyUsIconKey, label: 'Licensed Mountain Leader' },
                ],
              })
            }
          >
            <Plus size={14} /> Add Credential Badge
          </button>
        </div>
      )}

      {showPicker && (
        <MediaPickerModal
          title="Select Founder Portrait"
          onSelect={(item: PickableMedia) => {
            update({ photoUrl: item.secureUrl, photoAlt: item.altText || data.photoAlt });
            setShowPicker(false);
          }}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}
