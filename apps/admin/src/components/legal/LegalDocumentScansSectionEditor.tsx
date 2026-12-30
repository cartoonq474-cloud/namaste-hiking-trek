import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CreditCard,
  Eye,
  ImagePlus,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEFAULT_LEGAL_SCANS_DATA,
  LegalDocumentScanCard,
  LegalDocumentScansData,
  LegalScanThumbMode,
  LegalTone,
  normalizeLegalScansData,
  resolveLegalPreviewUrl,
  serializeLegalScansContent,
} from '../../lib/legalDocumentsPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { LegalSectionEditorBaseProps } from './LegalSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type ScansTab = 'cards' | 'modal' | 'header';

export function LegalDocumentScansSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: LegalSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<ScansTab>('cards');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [previewLightbox, setPreviewLightbox] = useState<boolean>(false);
  const [showMediaPicker, setShowMediaPicker] = useState<boolean>(false);

  const data = useMemo(
    () => normalizeLegalScansData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: LegalDocumentScansData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeLegalScansContent(contentJson, next),
    });
  }

  function update(patch: Partial<LegalDocumentScansData>) {
    commit({ ...data, ...patch });
  }

  function updateCard(idx: number, patch: Partial<LegalDocumentScanCard>) {
    commit({
      ...data,
      cards: data.cards.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    });
  }

  function moveCard(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.cards.length) return;
    const copy = [...data.cards];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ cards: copy });
    setSelectedIdx(target);
  }

  const safeIdx = data.cards.length > 0 ? Math.min(selectedIdx, data.cards.length - 1) : -1;
  const activeCard = safeIdx >= 0 ? data.cards[safeIdx] : null;

  function handleMediaPick(item: PickableMedia) {
    if (safeIdx >= 0) {
      updateCard(safeIdx, {
        imageUrl: item.secureUrl,
        imageAlt: item.altText || item.title || activeCard?.imageAlt || '',
      });
    }
    setShowMediaPicker(false);
  }

  return (
    <div className="home-hero-studio legal-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · Official Document Scans Grid &amp; Lightbox Modal Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#document-scans</code> (<code>.doc-cards-grid</code>) + <code>#doc-modal</code> on <code>/legal-documents</code> — 4-column certificate showcase with high-res scan frames, association seals, checkmarked highlights, and interactive inspection modal details.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          {activeCard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setPreviewLightbox((v) => !v)}
            >
              <Eye size={13} /> {previewLightbox ? 'Hide Lightbox Preview' : 'Preview Lightbox Modal'}
            </button>
          )}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_LEGAL_SCANS_DATA,
                cards: DEFAULT_LEGAL_SCANS_DATA.cards.map((c) => ({
                  ...c,
                  points: [...c.points],
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load 8 Default Certificates
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Document Gallery
            </button>
          )}
        </div>
      </div>

      {/* Live 4-Column Certificate Cards Grid Preview */}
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

        <div className="legal-studio-doc-grid">
          {data.cards.map((card, idx) => {
            const imgUrl = resolveLegalPreviewUrl(card.imageUrl);
            const isSelected = activeTab === 'cards' && safeIdx === idx;
            return (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                className={`legal-studio-doc-card${isSelected ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedIdx(idx);
                  setActiveTab('cards');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setSelectedIdx(idx);
                    setActiveTab('cards');
                  }
                }}
              >
                <div
                  className={`legal-studio-doc-thumb legal-studio-doc-thumb--${card.thumbMode}`}
                >
                  <span
                    className={`legal-studio-thumb-badge${card.thumbBadgeTone === 'indigo' ? ' is-indigo' : ''}`}
                  >
                    {card.thumbBadge || 'Certificate'}
                  </span>
                  {card.thumbMode === 'icon' ? (
                    <div className="legal-studio-thumb-icon-wrap">
                      <CreditCard size={40} color="#818cf8" />
                    </div>
                  ) : imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={card.imageAlt || card.cardTitle}
                      className={
                        card.thumbMode === 'logo'
                          ? 'legal-studio-thumb-logo'
                          : 'legal-studio-thumb-scan'
                      }
                    />
                  ) : (
                    <div className="legal-studio-thumb-empty">No image</div>
                  )}
                </div>

                <div className="legal-studio-doc-body">
                  <div className="legal-studio-doc-auth">{card.authorityTag}</div>
                  <h4 className="legal-studio-doc-title">{card.cardTitle}</h4>
                  <p className="legal-studio-doc-desc">{card.cardDescription}</p>
                  <ul className="legal-studio-doc-points">
                    {card.points.slice(0, 3).map((pt, pIdx) => (
                      <li key={pIdx}>{pt}</li>
                    ))}
                  </ul>
                  <div className="legal-studio-doc-btn">
                    <Search size={12} /> {card.buttonLabel || 'Inspect Scan'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Inline Lightbox Modal Preview when toggled */}
        {previewLightbox && activeCard && (
          <div className="legal-studio-lightbox-preview">
            <div className="legal-studio-lightbox-head">
              <div>
                <div className="legal-studio-lightbox-auth">{activeCard.modalAuthority}</div>
                <div className="legal-studio-lightbox-title">{activeCard.modalTitle}</div>
              </div>
              <button
                type="button"
                className="legal-studio-lightbox-close"
                onClick={() => setPreviewLightbox(false)}
                aria-label="Close lightbox preview"
              >
                <X size={15} />
              </button>
            </div>
            <div className="legal-studio-lightbox-body">
              <div className="legal-studio-lightbox-img-col">
                {resolveLegalPreviewUrl(activeCard.imageUrl) ? (
                  <img
                    src={resolveLegalPreviewUrl(activeCard.imageUrl)}
                    alt={activeCard.modalTitle}
                  />
                ) : (
                  <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>No scan image set</span>
                )}
              </div>
              <div className="legal-studio-lightbox-info-col">
                <span className="legal-studio-status-pill" style={{ background: '#ecfdf5', color: '#059669', borderColor: '#a7f3d0', alignSelf: 'flex-start', marginBottom: 10 }}>
                  {activeCard.validityStatus || 'Verified Government Record'}
                </span>
                <h5>Statutory Authority &amp; Jurisdiction</h5>
                <p>{activeCard.modalAuthority}</p>
                <h5>License / Registration Scope</h5>
                <p>{activeCard.modalDescription}</p>
                <div className="legal-studio-lightbox-verify">
                  <div className="legal-studio-lightbox-verify-lbl">{data.modalVerificationTitle}</div>
                  <div className="legal-studio-lightbox-verify-txt">{data.modalVerificationText}</div>
                  <div className="legal-studio-lightbox-verify-links">
                    <span style={{ color: '#0284c7' }}>{data.modalFullScanLabel}</span>
                    <span style={{ color: '#059669' }}>{data.modalWhatsappLabel}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'cards' ? ' active' : ''}`}
          onClick={() => setActiveTab('cards')}
        >
          Certificate Cards &amp; Scan Details ({data.cards.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'modal' ? ' active' : ''}`}
          onClick={() => setActiveTab('modal')}
        >
          Shared Lightbox Verification Box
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
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Intro Paragraph</label>
            <RichTextarea
              rows={2}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'modal' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Verification Box Title</label>
              <input
                value={data.modalVerificationTitle}
                onChange={(e) => update({ modalVerificationTitle: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Full Scan Link Label</label>
              <input
                value={data.modalFullScanLabel}
                onChange={(e) => update({ modalFullScanLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>WhatsApp Verification Link Label</label>
              <input
                value={data.modalWhatsappLabel}
                onChange={(e) => update({ modalWhatsappLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>WhatsApp Verification URL</label>
              <input
                value={data.modalWhatsappUrl}
                onChange={(e) => update({ modalWhatsappUrl: e.target.value })}
              />
            </div>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Verification Guidance Copy</label>
            <RichTextarea
              rows={2}
              value={data.modalVerificationText}
              onChange={(e) => update({ modalVerificationText: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'cards' && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 10, flexWrap: 'wrap' }}>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0C2B4E' }}>
              {activeCard
                ? `Editing Certificate #${safeIdx + 1}: ${activeCard.cardTitle || 'Untitled'}`
                : 'Select or add a certificate card'}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {activeCard && (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeIdx === 0}
                    onClick={() => moveCard(safeIdx, -1)}
                  >
                    <ArrowUp size={13} /> Move Left
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeIdx === data.cards.length - 1}
                    onClick={() => moveCard(safeIdx, 1)}
                  >
                    <ArrowDown size={13} /> Move Right
                  </button>
                </>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  const next: LegalDocumentScanCard[] = [
                    ...data.cards,
                    {
                      thumbMode: 'scan',
                      thumbBadge: 'New License',
                      thumbBadgeTone: 'emerald',
                      overlayLabel: 'Inspect High-Res Scan',
                      imageUrl: '',
                      imageAlt: 'Official Certificate Scan',
                      pdfUrl: '',
                      authorityTag: 'Government Authority',
                      cardTitle: 'New Official Certificate',
                      cardDescription: 'Short summary displayed on the card.',
                      points: ['Verified government registration.'],
                      buttonLabel: 'Inspect Scan',
                      modalTitle: 'New Official Certificate',
                      modalAuthority: 'Government of Nepal',
                      docNumber: '',
                      validityStatus: 'Verified Active Record',
                      modalDescription: 'Full statutory details shown inside the inspection modal.',
                    },
                  ];
                  commit({ ...data, cards: next });
                  setSelectedIdx(next.length - 1);
                }}
              >
                <Plus size={14} /> Add Certificate Card
              </button>
            </div>
          </div>

          {activeCard && (
            <div className="nht-repeat-item is-selected-card">
              <div className="nht-repeat-item-head">
                <span>
                  #{safeIdx + 1} · {activeCard.cardTitle}
                </span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  title="Remove certificate card"
                  onClick={() => {
                    const next = data.cards.filter((_, i) => i !== safeIdx);
                    commit({ ...data, cards: next });
                    setSelectedIdx(Math.max(0, safeIdx - 1));
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {/* Card Appearance */}
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Card Title</label>
                  <input
                    value={activeCard.cardTitle}
                    onChange={(e) => updateCard(safeIdx, { cardTitle: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Authority Tag (Uppercase above title)</label>
                  <input
                    value={activeCard.authorityTag}
                    onChange={(e) => updateCard(safeIdx, { authorityTag: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Top-Left Thumbnail Pill Badge</label>
                  <input
                    value={activeCard.thumbBadge}
                    onChange={(e) => updateCard(safeIdx, { thumbBadge: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Thumbnail Display Mode</label>
                  <select
                    value={activeCard.thumbMode}
                    onChange={(e) =>
                      updateCard(safeIdx, { thumbMode: e.target.value as LegalScanThumbMode })
                    }
                  >
                    <option value="scan">Full-Bleed Document Scan Photo</option>
                    <option value="logo">Centered Association Seal / Logo (Navy Radial)</option>
                    <option value="icon">Centered Banking Emblem (Indigo Radial)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Badge Tone</label>
                  <select
                    value={activeCard.thumbBadgeTone}
                    onChange={(e) =>
                      updateCard(safeIdx, { thumbBadgeTone: e.target.value as LegalTone })
                    }
                  >
                    <option value="emerald">Dark Navy (Standard)</option>
                    <option value="indigo">Indigo (NRB Forex)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Inspect Button Label</label>
                  <input
                    value={activeCard.buttonLabel}
                    placeholder="Inspect Scan or Inspect Details"
                    onChange={(e) => updateCard(safeIdx, { buttonLabel: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Card Summary Paragraph</label>
                <RichTextarea
                  rows={2}
                  value={activeCard.cardDescription}
                  onChange={(e) => updateCard(safeIdx, { cardDescription: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label>Card Checkmark Highlights (one bullet per line)</label>
                <textarea
                  rows={3}
                  value={activeCard.points.join('\n')}
                  onChange={(e) =>
                    updateCard(safeIdx, {
                      points: e.target.value.split('\n').map((line) => line),
                    })
                  }
                />
              </div>

              {/* Scan Image & PDF */}
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Certificate Scan / Logo Image</label>
                  <div className="nht-img-field-row">
                    {resolveLegalPreviewUrl(activeCard.imageUrl) && (
                      <img
                        src={resolveLegalPreviewUrl(activeCard.imageUrl)}
                        alt={activeCard.cardTitle}
                        className="nht-img-preview"
                      />
                    )}
                    <input
                      value={activeCard.imageUrl}
                      placeholder="images/legal-documents/..."
                      onChange={(e) => updateCard(safeIdx, { imageUrl: e.target.value })}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setShowMediaPicker(true)}
                    >
                      <ImagePlus size={14} /> Library
                    </button>
                  </div>
                </div>
                <div className="form-field">
                  <label>Original PDF File Path (Optional)</label>
                  <input
                    value={activeCard.pdfUrl}
                    placeholder="Trek Images/official documents/..."
                    onChange={(e) => updateCard(safeIdx, { pdfUrl: e.target.value })}
                  />
                </div>
              </div>

              {/* Lightbox Modal Details */}
              <div className="legal-studio-subdivider">Interactive Lightbox Modal Fields</div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Modal Heading (supports Nepali title)</label>
                  <input
                    value={activeCard.modalTitle}
                    onChange={(e) => updateCard(safeIdx, { modalTitle: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Modal Authority &amp; Ministry</label>
                  <input
                    value={activeCard.modalAuthority}
                    onChange={(e) => updateCard(safeIdx, { modalAuthority: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Registration / License Number</label>
                  <input
                    value={activeCard.docNumber}
                    onChange={(e) => updateCard(safeIdx, { docNumber: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Validity / Status Pill (inside modal)</label>
                  <input
                    value={activeCard.validityStatus}
                    onChange={(e) => updateCard(safeIdx, { validityStatus: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Full Statutory Description (shown inside inspection modal)</label>
                <RichTextarea
                  rows={3}
                  value={activeCard.modalDescription}
                  onChange={(e) => updateCard(safeIdx, { modalDescription: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title="Choose Certificate Scan or Association Logo"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
