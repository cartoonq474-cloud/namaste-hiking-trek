import { useMemo, useState } from 'react';
import {
  Check,
  ImagePlus,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CsrFeatureStoryData,
  DEFAULT_CSR_FEATURE_STORY_DATA,
  normalizeCsrFeatureStoryData,
  resolveCsrPreviewUrl,
  serializeCsrFeatureStoryContent,
} from '../../lib/csrPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { CsrSectionEditorBaseProps } from './CsrSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type StoryTab = 'narrative' | 'aid' | 'photos';
type PhotoPickerTarget = { kind: 'main' } | { kind: 'secondary'; idx: number } | null;

export function CsrFeatureStorySectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CsrSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<StoryTab>('narrative');
  const [pickerTarget, setPickerTarget] = useState<PhotoPickerTarget>(null);

  const data = useMemo(
    () => normalizeCsrFeatureStoryData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: CsrFeatureStoryData) {
    onChange({
      heading: next.heading,
      subheading: null,
      contentJson: serializeCsrFeatureStoryContent(contentJson, next),
    });
  }

  function update(patch: Partial<CsrFeatureStoryData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    if (!pickerTarget) return;
    if (pickerTarget.kind === 'main') {
      update({
        mainPhoto: {
          ...data.mainPhoto,
          imageUrl: item.secureUrl,
          alt: item.altText || item.title || data.mainPhoto.alt,
        },
      });
    } else {
      const next = data.secondaryPhotos.map((p, i) =>
        i === pickerTarget.idx
          ? { ...p, imageUrl: item.secureUrl, alt: item.altText || item.title || p.alt }
          : p
      );
      update({ secondaryPhotos: next });
    }
    setPickerTarget(null);
  }

  const mainImg = resolveCsrPreviewUrl(data.mainPhoto.imageUrl);

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · Flagship Relief Feature Story Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#feature-story</code> on <code>csr.html</code> — asymmetric 2-column feature layout with relief narrative + green-accented Itemized Aid Disbursed box on the left, and a 3-photo field evidence mosaic (1 featured + 2 secondary) on the right.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_CSR_FEATURE_STORY_DATA,
                paragraphs: [...DEFAULT_CSR_FEATURE_STORY_DATA.paragraphs],
                aidItems: DEFAULT_CSR_FEATURE_STORY_DATA.aidItems.map((a) => ({ ...a })),
                mainPhoto: { ...DEFAULT_CSR_FEATURE_STORY_DATA.mainPhoto },
                secondaryPhotos: DEFAULT_CSR_FEATURE_STORY_DATA.secondaryPhotos.map((p) => ({
                  ...p,
                })),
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
      <div className="about-studio-surface about-studio-surface--tint">
        <div className="csr-studio-feature-grid">
          <div className="csr-studio-feature-left">
            <div
              role="button"
              tabIndex={0}
              className={`about-studio-zone${activeTab === 'narrative' ? ' is-active' : ''}`}
              style={{ padding: 8 }}
              onClick={() => setActiveTab('narrative')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('narrative')}
            >
              <h3 className="about-studio-left-h3">{data.heading}</h3>
              {data.paragraphs.map((p, idx) => (
                <p key={idx} className="about-studio-body-p">
                  {p}
                </p>
              ))}
            </div>

            <div
              role="button"
              tabIndex={0}
              className={`csr-studio-aid-box about-studio-zone${activeTab === 'aid' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('aid')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('aid')}
            >
              <div className="csr-studio-aid-title">{data.aidBoxTitle}</div>
              <ul className="csr-studio-aid-list">
                {data.aidItems.map((item, idx) => (
                  <li key={idx}>
                    <Check size={14} className="csr-studio-check-icon" />
                    <span>
                      <strong>{item.lead}</strong> {item.detail}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`csr-studio-feature-mosaic about-studio-zone${activeTab === 'photos' ? ' is-active' : ''}`}
            style={{ padding: 6 }}
            onClick={() => setActiveTab('photos')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('photos')}
          >
            <div className="csr-studio-feature-main-photo">
              {mainImg ? (
                <img src={mainImg} alt={data.mainPhoto.alt} />
              ) : (
                <div className="about-studio-img-empty">Choose featured relief photo</div>
              )}
              <div className="csr-studio-photo-cap">
                {data.mainPhoto.captionLead && <strong>{data.mainPhoto.captionLead} </strong>}
                {data.mainPhoto.caption}
              </div>
            </div>
            <div className="csr-studio-feature-sub-grid">
              {data.secondaryPhotos.map((p, idx) => {
                const src = resolveCsrPreviewUrl(p.imageUrl);
                return (
                  <div key={idx} className="csr-studio-feature-sub-photo">
                    {src ? (
                      <img src={src} alt={p.alt} />
                    ) : (
                      <div className="about-studio-img-empty">Photo #{idx + 2}</div>
                    )}
                    <div className="csr-studio-photo-subcap">{p.caption}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        {([
          ['narrative', `Heading & Story (${data.paragraphs.length})`],
          ['aid', `Itemized Aid Record (${data.aidItems.length})`],
          ['photos', `Field Photo Mosaic (${1 + data.secondaryPhotos.length})`],
        ] as Array<[StoryTab, string]>).map(([key, label]) => (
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

      {activeTab === 'narrative' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Feature Story Heading</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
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

      {activeTab === 'aid' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Itemized Aid Box Title</label>
            <input
              value={data.aidBoxTitle}
              onChange={(e) => update({ aidBoxTitle: e.target.value })}
            />
          </div>
          {data.aidItems.map((item, idx) => (
            <div key={idx} className="nht-repeat-item">
              <div className="nht-repeat-item-head">
                <span>Aid Line Item #{idx + 1}</span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={data.aidItems.length <= 1}
                  onClick={() =>
                    update({ aidItems: data.aidItems.filter((_, i) => i !== idx) })
                  }
                >
                  <Trash2 size={13} />
                </button>
              </div>
              <div className="cms-form-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Bold Lead Figure / Label</label>
                  <input
                    value={item.lead}
                    onChange={(e) => {
                      const next = [...data.aidItems];
                      next[idx] = { ...next[idx], lead: e.target.value };
                      update({ aidItems: next });
                    }}
                    placeholder="100+ Displaced Families:"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Aid Details</label>
                  <input
                    value={item.detail}
                    onChange={(e) => {
                      const next = [...data.aidItems];
                      next[idx] = { ...next[idx], detail: e.target.value };
                      update({ aidItems: next });
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              update({ aidItems: [...data.aidItems, { lead: '', detail: '' }] })
            }
          >
            <Plus size={13} /> Add Aid Item
          </button>
        </div>
      )}

      {activeTab === 'photos' && (
        <div className="about-studio-panel">
          <div className="nht-repeat-item is-selected-card">
            <div className="nht-repeat-item-head">
              <span>Featured Top Field Photo</span>
            </div>
            <div className="form-field">
              <label>Photo URL</label>
              <div className="nht-img-field-row">
                {mainImg && <img src={mainImg} alt={data.mainPhoto.alt} className="nht-img-preview" />}
                <input
                  value={data.mainPhoto.imageUrl}
                  onChange={(e) =>
                    update({ mainPhoto: { ...data.mainPhoto, imageUrl: e.target.value } })
                  }
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPickerTarget({ kind: 'main' })}
                >
                  <ImagePlus size={14} /> Choose Photo
                </button>
              </div>
            </div>
            <div className="cms-form-grid">
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Caption Bold Prefix</label>
                <input
                  value={data.mainPhoto.captionLead || ''}
                  onChange={(e) =>
                    update({ mainPhoto: { ...data.mainPhoto, captionLead: e.target.value } })
                  }
                  placeholder="Field Photograph:"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Caption Description</label>
                <input
                  value={data.mainPhoto.caption}
                  onChange={(e) =>
                    update({ mainPhoto: { ...data.mainPhoto, caption: e.target.value } })
                  }
                />
              </div>
            </div>
          </div>

          {data.secondaryPhotos.map((photo, idx) => {
            const pSrc = resolveCsrPreviewUrl(photo.imageUrl);
            return (
              <div key={idx} className="nht-repeat-item">
                <div className="nht-repeat-item-head">
                  <span>Secondary Mosaic Photo #{idx + 1}</span>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() =>
                      update({
                        secondaryPhotos: data.secondaryPhotos.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="form-field">
                  <label>Photo URL</label>
                  <div className="nht-img-field-row">
                    {pSrc && <img src={pSrc} alt={photo.alt} className="nht-img-preview" />}
                    <input
                      value={photo.imageUrl}
                      onChange={(e) => {
                        const next = [...data.secondaryPhotos];
                        next[idx] = { ...next[idx], imageUrl: e.target.value };
                        update({ secondaryPhotos: next });
                      }}
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setPickerTarget({ kind: 'secondary', idx })}
                    >
                      <ImagePlus size={14} /> Choose Photo
                    </button>
                  </div>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Caption</label>
                    <input
                      value={photo.caption}
                      onChange={(e) => {
                        const next = [...data.secondaryPhotos];
                        next[idx] = { ...next[idx], caption: e.target.value };
                        update({ secondaryPhotos: next });
                      }}
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Alt Text</label>
                    <input
                      value={photo.alt}
                      onChange={(e) => {
                        const next = [...data.secondaryPhotos];
                        next[idx] = { ...next[idx], alt: e.target.value };
                        update({ secondaryPhotos: next });
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              update({
                secondaryPhotos: [
                  ...data.secondaryPhotos,
                  { imageUrl: '', alt: '', caption: '' },
                ],
              })
            }
          >
            <Plus size={13} /> Add Secondary Photo
          </button>
        </div>
      )}

      {pickerTarget && (
        <MediaPickerModal
          title="Choose Relief Mission Field Photo"
          onClose={() => setPickerTarget(null)}
          onSelect={handleMediaPick}
        />
      )}
    </div>
  );
}
