import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ImagePlus,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CsrFieldJournalData,
  CsrIconKey,
  CsrJournalEntry,
  DEFAULT_CSR_FIELD_JOURNAL_DATA,
  normalizeCsrFieldJournalData,
  resolveCsrPreviewUrl,
  serializeCsrFieldJournalContent,
} from '../../lib/csrPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import {
  CSR_ICON_OPTIONS,
  CsrIcon,
  CsrSectionEditorBaseProps,
} from './CsrSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type JournalTab = 'entries' | 'header';

export function CsrFieldJournalSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CsrSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<JournalTab>('entries');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [photoPickerIdx, setPhotoPickerIdx] = useState<number | null>(null);

  const data = useMemo(
    () => normalizeCsrFieldJournalData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: CsrFieldJournalData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeCsrFieldJournalContent(contentJson, next),
    });
  }

  function updateEntry(idx: number, patch: Partial<CsrJournalEntry>) {
    commit({
      ...data,
      entries: data.entries.map((entry, i) => (i === idx ? { ...entry, ...patch } : entry)),
    });
  }

  function moveEntry(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.entries.length) return;
    const copy = [...data.entries];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, entries: copy });
    setSelectedIdx(target);
  }

  const safeIdx = data.entries.length > 0 ? Math.min(selectedIdx, data.entries.length - 1) : -1;
  const activeEntry = safeIdx >= 0 ? data.entries[safeIdx] : null;

  function handleMediaPick(item: PickableMedia) {
    if (photoPickerIdx === null || !activeEntry || safeIdx < 0) return;
    const nextPhotos = activeEntry.photos.map((p, i) =>
      i === photoPickerIdx
        ? { ...p, imageUrl: item.secureUrl, alt: item.altText || item.title || p.alt }
        : p
    );
    updateEntry(safeIdx, { photos: nextPhotos });
    setPhotoPickerIdx(null);
  }

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 5 · The 10-Year Field Journal Timeline Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#timeline</code> on <code>csr.html</code> — vertical gradient timeline track with navy/emerald icon nodes, year &amp; location badges, narrative, verified field impact box, and per-entry photo mosaics. Click any year card to edit it.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_CSR_FIELD_JOURNAL_DATA,
                entries: DEFAULT_CSR_FIELD_JOURNAL_DATA.entries.map((e) => ({
                  ...e,
                  impactItems: e.impactItems.map((i) => ({ ...i })),
                  photos: e.photos.map((p) => ({ ...p })),
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load CSR Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Timeline Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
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

        <div className="csr-studio-timeline">
          <div className="csr-studio-timeline-line" />
          {data.entries.map((entry, idx) => {
            const isSelected = activeTab === 'entries' && safeIdx === idx;
            return (
              <div key={idx} className="csr-studio-timeline-row">
                <div className="csr-studio-timeline-node">
                  <CsrIcon name={entry.icon} size={15} />
                </div>
                <button
                  type="button"
                  className={`csr-studio-timeline-card${isSelected ? ' is-active' : ''}`}
                  onClick={() => {
                    setSelectedIdx(idx);
                    setActiveTab('entries');
                  }}
                >
                  <div className="csr-studio-timeline-badges">
                    <span className="csr-studio-year-pill">{entry.yearBadge || 'Year'}</span>
                    {entry.regionBadge && (
                      <span className="csr-studio-region-pill">{entry.regionBadge}</span>
                    )}
                  </div>
                  <h4>{entry.title || 'Untitled Journal Project'}</h4>
                  <p className="csr-studio-timeline-body">{entry.body}</p>
                  {entry.impactItems.length > 0 && (
                    <div className="csr-studio-timeline-impact">
                      <div className="csr-studio-aid-title">{entry.impactBoxTitle}</div>
                      <ul className="csr-studio-aid-list">
                        {entry.impactItems.slice(0, 3).map((it, iIdx) => (
                          <li key={iIdx}>
                            <Check size={12} className="csr-studio-check-icon" />
                            <span>
                              <strong>{it.lead}</strong> {it.detail}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {entry.photos.length > 0 && (
                    <div className="csr-studio-timeline-thumbs">
                      {entry.photos.map((p, pIdx) => {
                        const pUrl = resolveCsrPreviewUrl(p.imageUrl);
                        return (
                          <div
                            key={pIdx}
                            className={`csr-studio-timeline-thumb${p.wide ? ' is-wide' : ''}`}
                          >
                            {pUrl ? (
                              <img
                                src={pUrl}
                                alt={p.alt}
                                style={{ objectPosition: p.objectPosition || 'center center' }}
                              />
                            ) : (
                              <div className="about-studio-img-empty">Photo</div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'entries' ? ' active' : ''}`}
          onClick={() => setActiveTab('entries')}
        >
          Journal Entries ({data.entries.length})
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
            <label>Timeline Section Heading</label>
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

      {activeTab === 'entries' && (
        <div className="about-studio-panel">
          <div className="csr-studio-chip-row">
            {data.entries.map((entry, idx) => (
              <button
                key={idx}
                type="button"
                className={`csr-studio-chip${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <strong>{entry.yearBadge || `#${idx + 1}`}</strong>
              </button>
            ))}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const next: CsrJournalEntry[] = [
                  ...data.entries,
                  {
                    yearBadge: `Year ${new Date().getFullYear()}`,
                    regionBadge: '',
                    icon: 'graduation_cap',
                    title: '',
                    body: '',
                    impactBoxTitle: 'Verified Field Impact:',
                    impactItems: [{ lead: '', detail: '' }],
                    photos: [],
                  },
                ];
                commit({ ...data, entries: next });
                setSelectedIdx(next.length - 1);
              }}
            >
              <Plus size={13} /> Add Year Entry
            </button>
          </div>

          {activeEntry && safeIdx >= 0 && (
            <div className="nht-repeat-item is-selected-card" style={{ marginBottom: 0 }}>
              <div className="nht-repeat-item-head">
                <span>
                  Editing Entry #{safeIdx + 1} — {activeEntry.yearBadge}
                </span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === 0}
                    onClick={() => moveEntry(safeIdx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === data.entries.length - 1}
                    onClick={() => moveEntry(safeIdx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.entries.length <= 1}
                    onClick={() => {
                      commit({
                        ...data,
                        entries: data.entries.filter((_, i) => i !== safeIdx),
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
                  <label>Year Badge</label>
                  <input
                    value={activeEntry.yearBadge}
                    onChange={(e) => updateEntry(safeIdx, { yearBadge: e.target.value })}
                    placeholder="Year 2025"
                  />
                </div>
                <div className="form-field">
                  <label>Node Icon</label>
                  <select
                    value={activeEntry.icon}
                    onChange={(e) =>
                      updateEntry(safeIdx, { icon: e.target.value as CsrIconKey })
                    }
                  >
                    {CSR_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label>Region / School Location Badge</label>
                <input
                  value={activeEntry.regionBadge}
                  onChange={(e) => updateEntry(safeIdx, { regionBadge: e.target.value })}
                  placeholder="Shree Kanyadevi Secondary School · Chalish Village, Dhading"
                />
              </div>

              <div className="form-field">
                <label>Project Headline</label>
                <input
                  value={activeEntry.title}
                  onChange={(e) => updateEntry(safeIdx, { title: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label>Project Story</label>
                <RichTextarea
                  rows={3}
                  value={activeEntry.body}
                  onChange={(e) => updateEntry(safeIdx, { body: e.target.value })}
                />
              </div>

              {/* Impact Data Box */}
              <div className="form-field">
                <label>Verified Impact Box Title</label>
                <input
                  value={activeEntry.impactBoxTitle}
                  onChange={(e) => updateEntry(safeIdx, { impactBoxTitle: e.target.value })}
                />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 6 }}>
                  Verified Impact Metrics ({activeEntry.impactItems.length})
                </label>
                {activeEntry.impactItems.map((it, iIdx) => (
                  <div key={iIdx} className="nht-repeat-item" style={{ background: '#ffffff' }}>
                    <div className="nht-repeat-item-head">
                      <span>Impact Bullet #{iIdx + 1}</span>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        onClick={() =>
                          updateEntry(safeIdx, {
                            impactItems: activeEntry.impactItems.filter((_, i) => i !== iIdx),
                          })
                        }
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                    <div className="cms-form-grid">
                      <div className="form-field" style={{ marginBottom: 0 }}>
                        <label>Bold Lead</label>
                        <input
                          value={it.lead}
                          onChange={(e) => {
                            const next = [...activeEntry.impactItems];
                            next[iIdx] = { ...next[iIdx], lead: e.target.value };
                            updateEntry(safeIdx, { impactItems: next });
                          }}
                        />
                      </div>
                      <div className="form-field" style={{ marginBottom: 0 }}>
                        <label>Detail</label>
                        <input
                          value={it.detail}
                          onChange={(e) => {
                            const next = [...activeEntry.impactItems];
                            next[iIdx] = { ...next[iIdx], detail: e.target.value };
                            updateEntry(safeIdx, { impactItems: next });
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
                    updateEntry(safeIdx, {
                      impactItems: [...activeEntry.impactItems, { lead: '', detail: '' }],
                    })
                  }
                >
                  <Plus size={12} /> Add Impact Bullet
                </button>
              </div>

              {/* Entry Photos */}
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 6 }}>
                  Field Photo Mosaic ({activeEntry.photos.length})
                </label>
                {activeEntry.photos.map((photo, pIdx) => {
                  const pUrl = resolveCsrPreviewUrl(photo.imageUrl);
                  return (
                    <div key={pIdx} className="nht-repeat-item" style={{ background: '#ffffff' }}>
                      <div className="nht-repeat-item-head">
                        <span>Photo #{pIdx + 1}</span>
                        <button
                          type="button"
                          className="nht-icon-btn"
                          onClick={() =>
                            updateEntry(safeIdx, {
                              photos: activeEntry.photos.filter((_, i) => i !== pIdx),
                            })
                          }
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                      <div className="form-field">
                        <label>Image URL</label>
                        <div className="nht-img-field-row">
                          {pUrl && <img src={pUrl} alt={photo.alt} className="nht-img-preview" />}
                          <input
                            value={photo.imageUrl}
                            onChange={(e) => {
                              const next = [...activeEntry.photos];
                              next[pIdx] = { ...next[pIdx], imageUrl: e.target.value };
                              updateEntry(safeIdx, { photos: next });
                            }}
                            style={{ flex: 1 }}
                          />
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setPhotoPickerIdx(pIdx)}
                          >
                            <ImagePlus size={13} /> Choose
                          </button>
                        </div>
                      </div>
                      <div className="cms-form-grid">
                        <div className="form-field">
                          <label>Caption</label>
                          <input
                            value={photo.caption}
                            onChange={(e) => {
                              const next = [...activeEntry.photos];
                              next[pIdx] = { ...next[pIdx], caption: e.target.value };
                              updateEntry(safeIdx, { photos: next });
                            }}
                          />
                        </div>
                        <div className="form-field">
                          <label>Focal Position (CSS object-position)</label>
                          <input
                            value={photo.objectPosition || 'center center'}
                            onChange={(e) => {
                              const next = [...activeEntry.photos];
                              next[pIdx] = { ...next[pIdx], objectPosition: e.target.value };
                              updateEntry(safeIdx, { photos: next });
                            }}
                            placeholder="center 25%"
                          />
                        </div>
                      </div>
                      <label className="about-studio-check">
                        <input
                          type="checkbox"
                          checked={Boolean(photo.wide)}
                          onChange={(e) => {
                            const next = [...activeEntry.photos];
                            next[pIdx] = { ...next[pIdx], wide: e.target.checked };
                            updateEntry(safeIdx, { photos: next });
                          }}
                        />
                        <span>Full-width mosaic photo (<code>.mosaic-wide</code>)</span>
                      </label>
                    </div>
                  );
                })}
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    updateEntry(safeIdx, {
                      photos: [
                        ...activeEntry.photos,
                        {
                          imageUrl: '',
                          alt: '',
                          caption: '',
                          objectPosition: 'center center',
                          wide: activeEntry.photos.length === 0,
                        },
                      ],
                    })
                  }
                >
                  <Plus size={12} /> Add Field Photo
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {photoPickerIdx !== null && (
        <MediaPickerModal
          title="Choose Field Journal Photo"
          onClose={() => setPhotoPickerIdx(null)}
          onSelect={handleMediaPick}
        />
      )}
    </div>
  );
}
