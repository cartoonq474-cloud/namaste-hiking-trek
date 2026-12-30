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
  CsrAccentTone,
  CsrOfficialRecordCard,
  CsrPrimaryRecordsData,
  DEFAULT_CSR_PRIMARY_RECORDS_DATA,
  normalizeCsrPrimaryRecordsData,
  resolveCsrPreviewUrl,
  serializeCsrPrimaryRecordsContent,
} from '../../lib/csrPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import { CSR_TONE_STYLES, CsrSectionEditorBaseProps } from './CsrSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type RecordsTab = 'records' | 'verification' | 'header';

export function CsrPrimaryRecordsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CsrSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<RecordsTab>('records');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showPicker, setShowPicker] = useState(false);

  const data = useMemo(
    () => normalizeCsrPrimaryRecordsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: CsrPrimaryRecordsData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeCsrPrimaryRecordsContent(contentJson, next),
    });
  }

  function updateRecord(idx: number, patch: Partial<CsrOfficialRecordCard>) {
    commit({
      ...data,
      records: data.records.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    });
  }

  function moveRecord(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.records.length) return;
    const copy = [...data.records];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, records: copy });
    setSelectedIdx(target);
  }

  const safeIdx = data.records.length > 0 ? Math.min(selectedIdx, data.records.length - 1) : -1;
  const activeRecord = safeIdx >= 0 ? data.records[safeIdx] : null;

  function handleMediaPick(item: PickableMedia) {
    if (safeIdx < 0) return;
    updateRecord(safeIdx, { modalImageUrl: item.secureUrl });
    setShowPicker(false);
  }

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 8 · Official Verification Records &amp; Field Letters Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#primary-records</code> and <code>#doc-modal</code> on <code>csr.html</code> — 3-column statutory record cards with tone-coded authority badges, bilingual English/Nepali titles, and interactive document inspection modal data.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_CSR_PRIMARY_RECORDS_DATA,
                records: DEFAULT_CSR_PRIMARY_RECORDS_DATA.records.map((r) => ({ ...r })),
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

      {/* Live 3-Column Records Preview */}
      <div className="about-studio-surface">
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

        <div className="about-studio-3col">
          {data.records.map((rec, idx) => {
            const tone = CSR_TONE_STYLES[rec.badgeTone] || CSR_TONE_STYLES.emerald;
            return (
              <button
                key={idx}
                type="button"
                className={`csr-studio-record-card${activeTab === 'records' && safeIdx === idx ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedIdx(idx);
                  setActiveTab('records');
                }}
              >
                <div>
                  <div className="csr-studio-record-top">
                    <span
                      className="csr-studio-record-badge"
                      style={{
                        background: tone.bg,
                        color: tone.color,
                      }}
                    >
                      {rec.badgeLabel}
                    </span>
                    <span className="csr-studio-record-district">{rec.districtLabel}</span>
                  </div>
                  <h4>{rec.title || 'Untitled Official Record'}</h4>
                  <p>{rec.description}</p>
                </div>
                <span className="csr-studio-record-btn">{rec.buttonLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'records' ? ' active' : ''}`}
          onClick={() => setActiveTab('records')}
        >
          Official Record Cards ({data.records.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'verification' ? ' active' : ''}`}
          onClick={() => setActiveTab('verification')}
        >
          Modal Verification Footer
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
            <input
              value={data.heading}
              onChange={(e) => commit({ ...data, heading: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Section Subtitle</label>
            <RichTextarea
              rows={2}
              value={data.subheading}
              onChange={(e) => commit({ ...data, subheading: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'verification' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Verification Box Heading</label>
              <input
                value={data.modalVerifyHeading}
                onChange={(e) => commit({ ...data, modalVerifyHeading: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Direct Verification WhatsApp Link</label>
              <input
                value={data.modalWhatsappUrl}
                onChange={(e) => commit({ ...data, modalWhatsappUrl: e.target.value })}
              />
            </div>
          </div>
          <div className="form-field">
            <label>Verification Note</label>
            <RichTextarea
              rows={2}
              value={data.modalVerifyNote}
              onChange={(e) => commit({ ...data, modalVerifyNote: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>WhatsApp Link Text</label>
            <input
              value={data.modalWhatsappLabel}
              onChange={(e) => commit({ ...data, modalWhatsappLabel: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'records' && (
        <div className="about-studio-panel">
          <div className="csr-studio-chip-row">
            {data.records.map((rec, idx) => (
              <button
                key={idx}
                type="button"
                className={`csr-studio-chip${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <span>#{idx + 1}</span>
                <strong>{rec.badgeLabel || 'Record'}</strong>
              </button>
            ))}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const next: CsrOfficialRecordCard[] = [
                  ...data.records,
                  {
                    badgeLabel: 'Official Record',
                    badgeTone: 'emerald',
                    districtLabel: 'Kathmandu / Nepal',
                    title: '',
                    description: '',
                    buttonLabel: 'Inspect Official Record ↗',
                    modalTitle: '',
                    modalAuthority: '',
                    modalRecordNumber: '',
                    modalStatusLabel: 'Verified Record',
                    modalImageUrl: '',
                    modalDescription: '',
                  },
                ];
                commit({ ...data, records: next });
                setSelectedIdx(next.length - 1);
              }}
            >
              <Plus size={13} /> Add Record Card
            </button>
          </div>

          {activeRecord && safeIdx >= 0 && (
            <div className="nht-repeat-item is-selected-card" style={{ marginBottom: 0 }}>
              <div className="nht-repeat-item-head">
                <span>Record Card #{safeIdx + 1}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === 0}
                    onClick={() => moveRecord(safeIdx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === data.records.length - 1}
                    onClick={() => moveRecord(safeIdx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.records.length <= 1}
                    onClick={() => {
                      commit({
                        ...data,
                        records: data.records.filter((_, i) => i !== safeIdx),
                      });
                      setSelectedIdx(Math.max(0, safeIdx - 1));
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Category Badge Label</label>
                  <input
                    value={activeRecord.badgeLabel}
                    onChange={(e) => updateRecord(safeIdx, { badgeLabel: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Badge Color Theme</label>
                  <select
                    value={activeRecord.badgeTone}
                    onChange={(e) =>
                      updateRecord(safeIdx, { badgeTone: e.target.value as CsrAccentTone })
                    }
                  >
                    <option value="emerald">Emerald (School Official Record)</option>
                    <option value="alpine">Alpine Blue (Disaster Relief)</option>
                    <option value="amber">Amber (Statutory Audit)</option>
                    <option value="navy">Slate Navy</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>District / Audit Tag</label>
                  <input
                    value={activeRecord.districtLabel}
                    onChange={(e) => updateRecord(safeIdx, { districtLabel: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Inspect Button Text</label>
                  <input
                    value={activeRecord.buttonLabel}
                    onChange={(e) => updateRecord(safeIdx, { buttonLabel: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Card Title (English &amp; Optional Nepali)</label>
                <input
                  value={activeRecord.title}
                  onChange={(e) => updateRecord(safeIdx, { title: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label>Card Summary Description</label>
                <RichTextarea
                  rows={2}
                  value={activeRecord.description}
                  onChange={(e) => updateRecord(safeIdx, { description: e.target.value })}
                />
              </div>

              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 12, marginTop: 4 }}>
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
                  Interactive Inspection Modal Content
                </div>

                <div className="form-field">
                  <label>Document Scan / Proof Photo</label>
                  <div className="nht-img-field-row">
                    {activeRecord.modalImageUrl && (
                      <img
                        src={resolveCsrPreviewUrl(activeRecord.modalImageUrl)}
                        alt={activeRecord.modalTitle}
                        className="nht-img-preview"
                      />
                    )}
                    <input
                      value={activeRecord.modalImageUrl}
                      onChange={(e) => updateRecord(safeIdx, { modalImageUrl: e.target.value })}
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setShowPicker(true)}
                    >
                      <ImagePlus size={14} /> Choose Image
                    </button>
                  </div>
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Modal Headline</label>
                    <input
                      value={activeRecord.modalTitle}
                      onChange={(e) => updateRecord(safeIdx, { modalTitle: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Issuing Authority</label>
                    <input
                      value={activeRecord.modalAuthority}
                      onChange={(e) => updateRecord(safeIdx, { modalAuthority: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Record Reference / Number</label>
                    <input
                      value={activeRecord.modalRecordNumber}
                      onChange={(e) => updateRecord(safeIdx, { modalRecordNumber: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Modal Verification Status Badge</label>
                    <input
                      value={activeRecord.modalStatusLabel}
                      onChange={(e) => updateRecord(safeIdx, { modalStatusLabel: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Modal Verification Scope Description</label>
                  <RichTextarea
                    rows={2}
                    value={activeRecord.modalDescription}
                    onChange={(e) => updateRecord(safeIdx, { modalDescription: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {showPicker && (
        <MediaPickerModal
          title="Choose Official Record Proof Image"
          onClose={() => setShowPicker(false)}
          onSelect={handleMediaPick}
        />
      )}
    </div>
  );
}
