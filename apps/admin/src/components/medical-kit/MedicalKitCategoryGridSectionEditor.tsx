import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_MEDKIT_CATEGORY_GRIDS,
  MedicalKitBandTheme,
  MedicalKitCategoryGridData,
  MedicalKitGridSectionKind,
  MedicalKitNoteIconKey,
  MedicalKitPillTone,
  MEDKIT_GRID_SECTION_META,
  normalizeMedkitCategoryGridData,
  serializeMedkitCategoryGridContent,
} from '../../lib/medicalKitPresets';
import {
  MEDKIT_NOTE_ICON_OPTIONS,
  MEDKIT_PILL_TONE_OPTIONS,
  MedicalKitNoteIcon,
  MedicalKitSectionEditorBaseProps,
} from './MedicalKitSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

interface MedicalKitCategoryGridSectionEditorProps extends MedicalKitSectionEditorBaseProps {
  kind: MedicalKitGridSectionKind;
}

type GridTab = 'header' | 'cards';

export function MedicalKitCategoryGridSectionEditor({
  kind,
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: MedicalKitCategoryGridSectionEditorProps) {
  const [activeTab, setActiveTab] = useState<GridTab>('cards');
  const [selectedCardIdx, setSelectedCardIdx] = useState(0);

  const meta = MEDKIT_GRID_SECTION_META[kind];
  const data = useMemo(
    () => normalizeMedkitCategoryGridData(kind, contentJson, heading, subheading),
    [kind, contentJson, heading, subheading]
  );

  function commit(next: MedicalKitCategoryGridData) {
    onChange({
      heading: next.heading,
      subheading: next.lead,
      contentJson: serializeMedkitCategoryGridContent(contentJson, next),
    });
  }

  function update(patch: Partial<MedicalKitCategoryGridData>) {
    commit({ ...data, ...patch });
  }

  function updateCard(
    idx: number,
    patch: Partial<MedicalKitCategoryGridData['cards'][number]>
  ) {
    const nextCards = data.cards.map((c, i) => (i === idx ? { ...c, ...patch } : c));
    update({ cards: nextCards });
  }

  function moveCard(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.cards.length) return;
    const copy = [...data.cards];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ cards: copy });
    setSelectedCardIdx(target);
  }

  const defaults = DEFAULT_MEDKIT_CATEGORY_GRIDS[kind];

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>{meta.studioTitle}</span>
          </div>
          <p className="home-hero-studio-desc">{meta.studioDesc}</p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...defaults,
                cards: defaults.cards.map((c) => ({ ...c })),
              })
            }
          >
            <RotateCcw size={13} /> Load Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Grid Block
            </button>
          )}
        </div>
      </div>

      {/* Live Band Preview */}
      <div
        className={`medkit-studio-band medkit-studio-band--${data.bandTheme === 'soft' ? 'soft' : 'white'}`}
      >
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-zone medkit-studio-band-head${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3 className="medkit-studio-band-title">{data.heading}</h3>
          <p className="medkit-studio-band-lead">{data.lead}</p>
        </div>

        <div
          className={
            data.gridVariant === 'grid-4' ? 'medkit-studio-grid-4' : 'medkit-studio-grid-2'
          }
        >
          {data.cards.map((card, idx) => (
            <button
              key={idx}
              type="button"
              className={`medkit-studio-item-card${activeTab === 'cards' && selectedCardIdx === idx ? ' is-selected' : ''}`}
              onClick={() => {
                setActiveTab('cards');
                setSelectedCardIdx(idx);
              }}
            >
              <div>
                <div className="medkit-studio-item-top">
                  <h4 className="medkit-studio-item-title">{card.title || `Item #${idx + 1}`}</h4>
                  {card.pillText.trim() && (
                    <span
                      className={`medkit-studio-pill medkit-studio-pill--${card.pillTone || 'emerald'}`}
                    >
                      {card.pillText}
                    </span>
                  )}
                </div>
                <p className="medkit-studio-item-desc">{card.description}</p>
              </div>

              {(card.noteLabel.trim() || card.noteText.trim()) && (
                <div className="medkit-studio-item-note">
                  <MedicalKitNoteIcon name={card.noteIcon} size={15} />
                  <span>
                    {card.noteLabel.trim() ? <strong>{card.noteLabel} </strong> : null}
                    {card.noteText}
                  </span>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        {([
          ['header', 'Section Header & Band Theme'],
          ['cards', `Medication / Kit Cards (${data.cards.length})`],
        ] as Array<[GridTab, string]>).map(([key, label]) => (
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
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Band Heading</label>
              <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Anchor ID (used by Hero Quick Cards)</label>
              <input
                value={data.anchorId}
                onChange={(e) => update({ anchorId: e.target.value.replace(/^#/, '') })}
                placeholder={defaults.anchorId}
              />
            </div>
            <div className="form-field">
              <label>Band Background Surface</label>
              <select
                value={data.bandTheme}
                onChange={(e) => update({ bandTheme: e.target.value as MedicalKitBandTheme })}
              >
                <option value="white">Crisp White (.medkit-band-white)</option>
                <option value="soft">Soft Slate (.medkit-band-soft)</option>
              </select>
            </div>
            <div className="form-field">
              <label>Grid Layout Variant</label>
              <select
                value={data.gridVariant}
                onChange={(e) =>
                  update({ gridVariant: e.target.value as 'grid-2' | 'grid-4' })
                }
              >
                <option value="grid-2">2-Column Feature Cards (.medkit-grid-2)</option>
                <option value="grid-4">2×2 Compact 4-Card Grid (.medkit-grid-4)</option>
              </select>
            </div>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Band Lead Subtitle</label>
            <RichTextarea rows={2} value={data.lead} onChange={(e) => update({ lead: e.target.value })} />
          </div>
        </div>
      )}

      {activeTab === 'cards' && (
        <div className="about-studio-panel">
          {data.cards.map((card, idx) => (
            <div
              key={idx}
              className={`nht-repeat-item${selectedCardIdx === idx ? ' is-selected-card' : ''}`}
              onClick={() => setSelectedCardIdx(idx)}
            >
              <div className="nht-repeat-item-head">
                <span>Item Card #{idx + 1}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveCard(idx, -1);
                    }}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === data.cards.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveCard(idx, 1);
                    }}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.cards.length <= 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      update({ cards: data.cards.filter((_, i) => i !== idx) });
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Medication / Item Title</label>
                  <input
                    value={card.title}
                    onChange={(e) => updateCard(idx, { title: e.target.value })}
                    placeholder="e.g. Ibuprofen"
                  />
                </div>
                <div className="form-field">
                  <label>Dosage / Tag Pill (Optional)</label>
                  <input
                    value={card.pillText}
                    onChange={(e) => updateCard(idx, { pillText: e.target.value })}
                    placeholder="e.g. 200mg / 400mg (leave blank to hide)"
                  />
                </div>
                <div className="form-field">
                  <label>Pill Color Tone</label>
                  <select
                    value={card.pillTone}
                    onChange={(e) =>
                      updateCard(idx, { pillTone: e.target.value as MedicalKitPillTone })
                    }
                  >
                    {MEDKIT_PILL_TONE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Bottom Tip / Note Icon</label>
                  <select
                    value={card.noteIcon}
                    onChange={(e) =>
                      updateCard(idx, { noteIcon: e.target.value as MedicalKitNoteIconKey })
                    }
                  >
                    {MEDKIT_NOTE_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label>Usage &amp; Description</label>
                <RichTextarea
                  rows={2}
                  value={card.description}
                  onChange={(e) => updateCard(idx, { description: e.target.value })}
                />
              </div>

              <div className="cms-form-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Bottom Note Bold Prefix (Optional)</label>
                  <input
                    value={card.noteLabel}
                    onChange={(e) => updateCard(idx, { noteLabel: e.target.value })}
                    placeholder="e.g. Administration:, Wait Time:, Freeze Tip:"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Bottom Note Guidance Text (Optional)</label>
                  <input
                    value={card.noteText}
                    onChange={(e) => updateCard(idx, { noteText: e.target.value })}
                    placeholder="Leave blank to omit the bottom note box"
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const next = [
                ...data.cards,
                {
                  title: '',
                  pillText: '',
                  pillTone: 'emerald' as MedicalKitPillTone,
                  description: '',
                  noteLabel: '',
                  noteText: '',
                  noteIcon: 'info' as MedicalKitNoteIconKey,
                },
              ];
              update({ cards: next });
              setSelectedCardIdx(next.length - 1);
            }}
          >
            <Plus size={13} /> Add Item Card
          </button>
        </div>
      )}
    </div>
  );
}
