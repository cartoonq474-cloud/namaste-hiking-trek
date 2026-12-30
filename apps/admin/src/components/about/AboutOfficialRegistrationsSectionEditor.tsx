import { useMemo, useState } from 'react';
import {
  Check,
  FileText,
  ImagePlus,
  Mail,
  MessageCircle,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  AboutAccentTone,
  AboutIconKey,
  AboutOfficialRegistrationsData,
  AboutRegistrationCard,
  DEFAULT_ABOUT_REGISTRATIONS_DATA,
  normalizeAboutRegistrationsData,
  resolveAboutPreviewUrl,
  serializeAboutRegistrationsContent,
} from '../../lib/aboutUsPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import {
  ABOUT_ICON_OPTIONS,
  ABOUT_TONE_STYLES,
  AboutIcon,
  AboutSectionEditorBaseProps,
} from './AboutSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type RegTab = 'cards' | 'guarantee' | 'header';

export function AboutOfficialRegistrationsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: AboutSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<RegTab>('cards');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [pickerIdx, setPickerIdx] = useState<number | null>(null);

  const data = useMemo(
    () => normalizeAboutRegistrationsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: AboutOfficialRegistrationsData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeAboutRegistrationsContent(contentJson, next),
    });
  }

  function update(patch: Partial<AboutOfficialRegistrationsData>) {
    commit({ ...data, ...patch });
  }

  function updateCard(idx: number, patch: Partial<AboutRegistrationCard>) {
    commit({
      ...data,
      registrations: data.registrations.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    });
  }

  const safeIdx =
    data.registrations.length > 0 ? Math.min(selectedIdx, data.registrations.length - 1) : -1;
  const activeCard = safeIdx >= 0 ? data.registrations[safeIdx] : null;

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 12 · Official Registrations &amp; Legal Documents Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#official-registrations</code> on <code>about-us.html</code> — 8 government &amp; apex association credential cards with seals, verified badges, bullet points, and footer meta, plus the Traveler Verification Guarantee Banner.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_ABOUT_REGISTRATIONS_DATA,
                registrations: DEFAULT_ABOUT_REGISTRATIONS_DATA.registrations.map((r) => ({
                  ...r,
                  points: [...r.points],
                })),
                guaranteeItems: DEFAULT_ABOUT_REGISTRATIONS_DATA.guaranteeItems.map((g) => ({
                  ...g,
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load About Us Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Document Gallery
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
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

        <div className="about-studio-4col">
          {data.registrations.map((reg, idx) => {
            const tone = ABOUT_TONE_STYLES[reg.statusTone] || ABOUT_TONE_STYLES.emerald;
            const img = resolveAboutPreviewUrl(reg.emblemImageUrl);
            return (
              <button
                key={idx}
                type="button"
                className={`about-studio-doc-card${activeTab === 'cards' && safeIdx === idx ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedIdx(idx);
                  setActiveTab('cards');
                }}
              >
                <div className="about-studio-doc-head">
                  <span className="about-studio-doc-emblem">
                    {img ? (
                      <img src={img} alt={reg.title} />
                    ) : (
                      <AboutIcon name={reg.emblemIcon} size={18} />
                    )}
                  </span>
                  <span
                    className="about-studio-doc-badge"
                    style={{
                      background: tone.bg,
                      color: tone.color,
                      borderColor: tone.border,
                    }}
                  >
                    <Check size={10} /> {reg.statusBadge}
                  </span>
                </div>
                <div className="about-studio-doc-auth">{reg.authority}</div>
                <h4>{reg.title}</h4>
                <div className="about-studio-doc-type">{reg.docType}</div>
                <ul className="about-studio-mini-list">
                  {reg.points.slice(0, 2).map((pt, pIdx) => (
                    <li key={pIdx}>{pt}</li>
                  ))}
                </ul>
                <div className="about-studio-doc-meta">
                  <span>{reg.metaLabel}</span>
                  <strong>{reg.metaValue}</strong>
                </div>
              </button>
            );
          })}
        </div>

        {/* Guarantee Banner Preview */}
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-guarantee-box about-studio-zone${activeTab === 'guarantee' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('guarantee')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('guarantee')}
        >
          <div className="about-studio-guarantee-top">
            <span className="about-studio-fact-icon">
              <ShieldCheck size={22} />
            </span>
            <div>
              <h4>{data.guaranteeTitle}</h4>
              <p>{data.guaranteeBody}</p>
            </div>
          </div>
          <div className="about-studio-2col" style={{ marginTop: 12 }}>
            {data.guaranteeItems.map((g, idx) => (
              <div key={idx} className="about-studio-guarantee-item">
                <Check size={14} color="#10b981" />
                <span>
                  <strong>{g.label}:</strong> {g.detail}
                </span>
              </div>
            ))}
          </div>
          <div className="about-studio-cta-bar-btns" style={{ marginTop: 14, justifyContent: 'flex-start' }}>
            <span className="about-studio-pill-primary">
              <FileText size={13} /> {data.primaryCtaLabel}
            </span>
            <span className="about-studio-pill-outline">
              <MessageCircle size={13} color="#25D366" /> {data.whatsappLabel}
            </span>
            <span className="about-studio-pill-outline">
              <Mail size={13} /> {data.emailLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {([
          ['cards', `Credential Cards (${data.registrations.length})`],
          ['guarantee', 'Verification Guarantee Banner'],
          ['header', 'Section Header'],
        ] as Array<[RegTab, string]>).map(([key, label]) => (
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

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Intro Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'cards' && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 10, flexWrap: 'wrap' }}>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0C2B4E' }}>
              {activeCard
                ? `Editing Credential #${safeIdx + 1}: ${activeCard.title}`
                : 'Select or add a credential card'}
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const next: AboutRegistrationCard[] = [
                  ...data.registrations,
                  {
                    title: 'New Official Registration',
                    authority: 'Government Authority',
                    docType: 'Official Certificate',
                    statusBadge: 'Verified Active',
                    statusTone: 'emerald',
                    emblemImageUrl: '',
                    emblemIcon: 'shield',
                    points: ['Verified active registration.'],
                    metaLabel: 'Status',
                    metaValue: 'Active',
                  },
                ];
                commit({ ...data, registrations: next });
                setSelectedIdx(next.length - 1);
              }}
            >
              <Plus size={14} /> Add Registration Card
            </button>
          </div>

          {activeCard && (
            <div className="nht-repeat-item is-selected-card">
              <div className="nht-repeat-item-head">
                <span>
                  #{safeIdx + 1} · {activeCard.title}
                </span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() => {
                    const next = data.registrations.filter((_, i) => i !== safeIdx);
                    commit({ ...data, registrations: next });
                    setSelectedIdx(Math.max(0, safeIdx - 1));
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Institution / Document Title</label>
                  <input
                    value={activeCard.title}
                    onChange={(e) => updateCard(safeIdx, { title: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Issuing Authority</label>
                  <input
                    value={activeCard.authority}
                    onChange={(e) => updateCard(safeIdx, { authority: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Document Type Subtitle</label>
                  <input
                    value={activeCard.docType}
                    onChange={(e) => updateCard(safeIdx, { docType: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Status Badge &amp; Tone</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: 8 }}>
                    <input
                      value={activeCard.statusBadge}
                      onChange={(e) => updateCard(safeIdx, { statusBadge: e.target.value })}
                    />
                    <select
                      value={activeCard.statusTone}
                      onChange={(e) =>
                        updateCard(safeIdx, { statusTone: e.target.value as AboutAccentTone })
                      }
                    >
                      <option value="emerald">Emerald</option>
                      <option value="alpine">Alpine</option>
                      <option value="navy">Navy</option>
                    </select>
                  </div>
                </div>
                <div className="form-field">
                  <label>Emblem Logo Image (or fallback icon)</label>
                  <div className="nht-img-field-row">
                    {activeCard.emblemImageUrl && (
                      <img
                        src={resolveAboutPreviewUrl(activeCard.emblemImageUrl)}
                        alt=""
                        className="nht-img-preview"
                      />
                    )}
                    <input
                      value={activeCard.emblemImageUrl}
                      onChange={(e) => updateCard(safeIdx, { emblemImageUrl: e.target.value })}
                      placeholder="images/associations/logo-taan.png"
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setPickerIdx(safeIdx)}
                    >
                      <ImagePlus size={14} /> Media
                    </button>
                  </div>
                </div>
                <div className="form-field">
                  <label>Fallback Icon (when no logo image)</label>
                  <select
                    value={activeCard.emblemIcon}
                    onChange={(e) =>
                      updateCard(safeIdx, { emblemIcon: e.target.value as AboutIconKey })
                    }
                  >
                    {ABOUT_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Footer Meta Label</label>
                  <input
                    value={activeCard.metaLabel}
                    onChange={(e) => updateCard(safeIdx, { metaLabel: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Footer Meta Value</label>
                  <input
                    value={activeCard.metaValue}
                    onChange={(e) => updateCard(safeIdx, { metaValue: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Verification Bullet Points (one per line)</label>
                <textarea
                  rows={3}
                  value={activeCard.points.join('\n')}
                  onChange={(e) =>
                    updateCard(safeIdx, {
                      points: e.target.value
                        .split('\n')
                        .map((l) => l.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'guarantee' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Guarantee Banner Title</label>
            <input
              value={data.guaranteeTitle}
              onChange={(e) => update({ guaranteeTitle: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Guarantee Explanation</label>
            <RichTextarea
              rows={3}
              value={data.guaranteeBody}
              onChange={(e) => update({ guaranteeBody: e.target.value })}
            />
          </div>
          {data.guaranteeItems.map((g, idx) => (
            <div key={idx} className="nht-repeat-item">
              <div className="nht-repeat-item-head">
                <span>Checklist Item #{idx + 1}</span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() =>
                    update({ guaranteeItems: data.guaranteeItems.filter((_, i) => i !== idx) })
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="cms-form-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Bold Title</label>
                  <input
                    value={g.label}
                    onChange={(e) =>
                      update({
                        guaranteeItems: data.guaranteeItems.map((it, i) =>
                          i === idx ? { ...it, label: e.target.value } : it
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Detail</label>
                  <input
                    value={g.detail}
                    onChange={(e) =>
                      update({
                        guaranteeItems: data.guaranteeItems.map((it, i) =>
                          i === idx ? { ...it, detail: e.target.value } : it
                        ),
                      })
                    }
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginBottom: 14 }}
            onClick={() =>
              update({
                guaranteeItems: [...data.guaranteeItems, { label: 'New Protection', detail: '' }],
              })
            }
          >
            <Plus size={14} /> Add Guarantee Item
          </button>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Legal Documents Button Label</label>
              <input
                value={data.primaryCtaLabel}
                onChange={(e) => update({ primaryCtaLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Legal Documents URL</label>
              <input
                value={data.primaryCtaUrl}
                onChange={(e) => update({ primaryCtaUrl: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>WhatsApp Label &amp; URL</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input
                  value={data.whatsappLabel}
                  onChange={(e) => update({ whatsappLabel: e.target.value })}
                />
                <input
                  value={data.whatsappUrl}
                  onChange={(e) => update({ whatsappUrl: e.target.value })}
                />
              </div>
            </div>
            <div className="form-field">
              <label>Email Label &amp; Link</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input
                  value={data.emailLabel}
                  onChange={(e) => update({ emailLabel: e.target.value })}
                />
                <input
                  value={data.emailUrl}
                  onChange={(e) => update({ emailUrl: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {pickerIdx !== null && (
        <MediaPickerModal
          title="Choose Authority Emblem / Seal"
          onSelect={(item: PickableMedia) => {
            updateCard(pickerIdx, { emblemImageUrl: item.secureUrl });
            setPickerIdx(null);
          }}
          onClose={() => setPickerIdx(null)}
        />
      )}
    </div>
  );
}
