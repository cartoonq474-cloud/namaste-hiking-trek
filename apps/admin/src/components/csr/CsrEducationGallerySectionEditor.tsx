import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CsrEducationGalleryData,
  CsrGalleryPhotoCard,
  CsrGallerySpan,
  DEFAULT_CSR_EDUCATION_GALLERY_DATA,
  normalizeCsrEducationGalleryData,
  resolveCsrPreviewUrl,
  serializeCsrEducationGalleryContent,
} from '../../lib/csrPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { CsrSectionEditorBaseProps } from './CsrSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type GalleryTab = 'photos' | 'header';

export function CsrEducationGallerySectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CsrSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<GalleryTab>('photos');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showPicker, setShowPicker] = useState(false);

  const data = useMemo(
    () => normalizeCsrEducationGalleryData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: CsrEducationGalleryData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeCsrEducationGalleryContent(contentJson, next),
    });
  }

  function updatePhoto(idx: number, patch: Partial<CsrGalleryPhotoCard>) {
    commit({
      ...data,
      photos: data.photos.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    });
  }

  function movePhoto(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.photos.length) return;
    const copy = [...data.photos];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, photos: copy });
    setSelectedIdx(target);
  }

  const safeIdx = data.photos.length > 0 ? Math.min(selectedIdx, data.photos.length - 1) : -1;
  const activePhoto = safeIdx >= 0 ? data.photos[safeIdx] : null;

  function handleMediaPick(item: PickableMedia) {
    if (safeIdx < 0) return;
    updatePhoto(safeIdx, {
      imageUrl: item.secureUrl,
      alt: item.altText || item.title || activePhoto?.alt || '',
    });
    setShowPicker(false);
  }

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 6 · Student Sponsorship &amp; Classroom Outreach Gallery Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#education-gallery</code> (<code>.csr-real-gallery-grid</code>) on <code>csr.html</code> — 6-column editorial mosaic with landscape hero card (<code>span-4</code>) + portrait sponsorship cards (<code>span-2</code>) and lightbox modal details. Click any photo card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_CSR_EDUCATION_GALLERY_DATA,
                photos: DEFAULT_CSR_EDUCATION_GALLERY_DATA.photos.map((p) => ({ ...p })),
              })
            }
          >
            <RotateCcw size={13} /> Load CSR Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Document Gallery
            </button>
          )}
        </div>
      </div>

      {/* Live 6-Column Mosaic Preview */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3>{data.heading}</h3>
          <p className="about-studio-muted-p">{data.subheading}</p>
        </div>

        <div className="csr-studio-gallery-grid">
          {data.photos.map((photo, idx) => {
            const imgUrl = resolveCsrPreviewUrl(photo.imageUrl);
            const spanClass =
              photo.spanClass === 'span-4'
                ? 'csr-studio-gal-span-4'
                : photo.spanClass === 'span-2 portrait-row'
                  ? 'csr-studio-gal-span-2 is-portrait'
                  : 'csr-studio-gal-span-2';
            return (
              <button
                key={idx}
                type="button"
                className={`csr-studio-gal-card ${spanClass}${activeTab === 'photos' && safeIdx === idx ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedIdx(idx);
                  setActiveTab('photos');
                }}
              >
                {imgUrl ? (
                  <img
                    src={imgUrl}
                    alt={photo.alt}
                    style={{ objectPosition: photo.objectPosition || 'center 20%' }}
                  />
                ) : (
                  <div className="about-studio-img-empty">Choose Photo</div>
                )}
                <span className="csr-studio-gal-caption">
                  <span className="csr-studio-gal-tag">{photo.tag}</span>
                  <span className="csr-studio-gal-title">{photo.title || 'Untitled Photo'}</span>
                  <span className="csr-studio-gal-hint">{photo.hint}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'photos' ? ' active' : ''}`}
          onClick={() => setActiveTab('photos')}
        >
          Gallery Photos ({data.photos.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Header
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Gallery Heading</label>
            <input
              value={data.heading}
              onChange={(e) => commit({ ...data, heading: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Gallery Intro Description</label>
            <RichTextarea
              rows={2}
              value={data.subheading}
              onChange={(e) => commit({ ...data, subheading: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'photos' && (
        <div className="about-studio-panel">
          <div className="csr-studio-chip-row">
            {data.photos.map((photo, idx) => (
              <button
                key={idx}
                type="button"
                className={`csr-studio-chip${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <span>#{idx + 1}</span>
                <strong>{photo.title || 'Photo'}</strong>
              </button>
            ))}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const next: CsrGalleryPhotoCard[] = [
                  ...data.photos,
                  {
                    imageUrl: '',
                    alt: '',
                    objectPosition: 'center 20%',
                    spanClass: 'span-2 portrait-row',
                    tag: 'Community Impact',
                    title: '',
                    hint: 'View photo ↗',
                    modalTitle: '',
                    modalAuthority: 'Namaste Hiking Trek Outreach Fund',
                    modalValidBadge: 'Verified Field Photograph',
                    modalDescription: '',
                  },
                ];
                commit({ ...data, photos: next });
                setSelectedIdx(next.length - 1);
              }}
            >
              <Plus size={13} /> Add Photo Card
            </button>
          </div>

          {activePhoto && safeIdx >= 0 && (
            <div className="nht-repeat-item is-selected-card" style={{ marginBottom: 0 }}>
              <div className="nht-repeat-item-head">
                <span>Photo Card #{safeIdx + 1}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === 0}
                    onClick={() => movePhoto(safeIdx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === data.photos.length - 1}
                    onClick={() => movePhoto(safeIdx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.photos.length <= 1}
                    onClick={() => {
                      commit({
                        ...data,
                        photos: data.photos.filter((_, i) => i !== safeIdx),
                      });
                      setSelectedIdx(Math.max(0, safeIdx - 1));
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div className="form-field">
                <label>Photograph URL</label>
                <div className="nht-img-field-row">
                  {activePhoto.imageUrl && (
                    <img
                      src={resolveCsrPreviewUrl(activePhoto.imageUrl)}
                      alt={activePhoto.alt}
                      className="nht-img-preview"
                    />
                  )}
                  <input
                    value={activePhoto.imageUrl}
                    onChange={(e) => updatePhoto(safeIdx, { imageUrl: e.target.value })}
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
                <div className="form-field">
                  <label>Grid Span Layout</label>
                  <select
                    value={activePhoto.spanClass}
                    onChange={(e) =>
                      updatePhoto(safeIdx, { spanClass: e.target.value as CsrGallerySpan })
                    }
                  >
                    <option value="span-4">Wide Landscape (4 of 6 cols)</option>
                    <option value="span-2">Standard Card (2 of 6 cols)</option>
                    <option value="span-2 portrait-row">Tall Portrait Row (2 of 6 cols)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Focal Position (CSS object-position)</label>
                  <input
                    value={activePhoto.objectPosition}
                    onChange={(e) => updatePhoto(safeIdx, { objectPosition: e.target.value })}
                    placeholder="center 22%"
                  />
                </div>
                <div className="form-field">
                  <label>Emerald Overlay Tag</label>
                  <input
                    value={activePhoto.tag}
                    onChange={(e) => updatePhoto(safeIdx, { tag: e.target.value })}
                    placeholder="Warmth for Learning"
                  />
                </div>
                <div className="form-field">
                  <label>Card Caption Title</label>
                  <input
                    value={activePhoto.title}
                    onChange={(e) => updatePhoto(safeIdx, { title: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Overlay Hint Label</label>
                  <input
                    value={activePhoto.hint}
                    onChange={(e) => updatePhoto(safeIdx, { hint: e.target.value })}
                    placeholder="View photo ↗"
                  />
                </div>
                <div className="form-field">
                  <label>Image Alt Text</label>
                  <input
                    value={activePhoto.alt}
                    onChange={(e) => updatePhoto(safeIdx, { alt: e.target.value })}
                  />
                </div>
              </div>

              <div
                style={{
                  borderTop: '1px solid #e2e8f0',
                  paddingTop: 12,
                  marginTop: 4,
                }}
              >
                <div
                  style={{
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: '#059669',
                    marginBottom: 8,
                  }}
                >
                  Lightbox Modal Metadata (Shown when clicked on /csr)
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Modal Title</label>
                    <input
                      value={activePhoto.modalTitle}
                      onChange={(e) => updatePhoto(safeIdx, { modalTitle: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Authority / Source</label>
                    <input
                      value={activePhoto.modalAuthority}
                      onChange={(e) => updatePhoto(safeIdx, { modalAuthority: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label>Verification Badge</label>
                  <input
                    value={activePhoto.modalValidBadge}
                    onChange={(e) => updatePhoto(safeIdx, { modalValidBadge: e.target.value })}
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Lightbox Description</label>
                  <RichTextarea
                    rows={2}
                    value={activePhoto.modalDescription}
                    onChange={(e) => updatePhoto(safeIdx, { modalDescription: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {showPicker && (
        <MediaPickerModal
          title="Choose Education Outreach Photograph"
          onClose={() => setShowPicker(false)}
          onSelect={handleMediaPick}
        />
      )}
    </div>
  );
}
