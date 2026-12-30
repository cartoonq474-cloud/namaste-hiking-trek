import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Info, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_EQUIPMENT_RENTAL_DATA,
  EquipmentCalloutTone,
  EquipmentIconKey,
  EquipmentRecommendationKind,
  EquipmentRentalGuideData,
  EquipmentRentalRow,
  EquipmentRentalTone,
  normalizeEquipmentRentalData,
  serializeEquipmentRentalContent,
} from '../../lib/equipmentChecklistPresets';
import {
  EQUIPMENT_CALLOUT_TONE_STYLES,
  EQUIPMENT_ICON_OPTIONS,
  EQUIPMENT_RENTAL_TONE_STYLES,
  EquipmentIcon,
  EquipmentRecommendationIcon,
  EquipmentSectionEditorBaseProps,
} from './EquipmentSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type RentalTab = 'rows' | 'header' | 'callout';

export function EquipmentRentalGuideSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: EquipmentSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<RentalTab>('rows');
  const [selectedRowIdx, setSelectedRowIdx] = useState(0);

  const data = useMemo(
    () => normalizeEquipmentRentalData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: EquipmentRentalGuideData) {
    onChange({
      heading: next.heading,
      subheading: next.intro.trim() || null,
      contentJson: serializeEquipmentRentalContent(contentJson, next),
    });
  }

  function update(patch: Partial<EquipmentRentalGuideData>) {
    commit({ ...data, ...patch });
  }

  function updateRow(idx: number, patch: Partial<EquipmentRentalRow>) {
    update({
      rows: data.rows.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    });
  }

  function moveRow(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.rows.length) return;
    const copy = [...data.rows];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ rows: copy });
    setSelectedRowIdx(target);
  }

  function addRow() {
    const next: EquipmentRentalRow[] = [
      ...data.rows,
      {
        gearName: 'New Trekking Gear Item',
        icon: 'backpack',
        tone: 'emerald',
        recommendationKind: 'rent',
        recommendationLabel: 'Rent',
        rentalRatePrimary: 'NPR 150',
        rentalRateSecondary: '($1.15)',
        purchasePricePrimary: 'NPR 4,500',
        purchasePriceSecondary: '($34)',
      },
    ];
    update({ rows: next });
    setSelectedRowIdx(next.length - 1);
    setActiveTab('rows');
  }

  function removeRow(idx: number) {
    const next = data.rows.filter((_, i) => i !== idx);
    update({ rows: next });
    if (selectedRowIdx >= next.length) {
      setSelectedRowIdx(Math.max(0, next.length - 1));
    }
  }

  const calloutStyle =
    EQUIPMENT_CALLOUT_TONE_STYLES[data.calloutTone] ||
    EQUIPMENT_CALLOUT_TONE_STYLES.info;
  const safeRowIdx = Math.min(selectedRowIdx, Math.max(0, data.rows.length - 1));
  const selectedRow = data.rows[safeRowIdx];

  return (
    <div className="home-hero-studio eq-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Thamel Buying vs Renting Guide Studio · #{data.anchorId}</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#rental-guide.checklist-rental-card</code> on <code>/equipment-checklist</code> — emerald tag heading, intro paragraph, color-coded 4-column gear table (NPR + USD prices &amp; Rent / Buy pills), and the bottom Local Guide Gear Inspection info callout.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_EQUIPMENT_RENTAL_DATA,
                columnHeaders: [...DEFAULT_EQUIPMENT_RENTAL_DATA.columnHeaders],
                rows: DEFAULT_EQUIPMENT_RENTAL_DATA.rows.map((r) => ({ ...r })),
              })
            }
          >
            <RotateCcw size={13} /> Load Thamel Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Table Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div className="eq-studio-rental-card">
          <div
            role="button"
            tabIndex={0}
            className={`about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
            style={{ padding: 6 }}
            onClick={() => setActiveTab('header')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
          >
            <h4 className="eq-studio-category-title" style={{ fontSize: '1.15rem', marginBottom: 8 }}>
              <span className="eq-studio-category-icon">
                <EquipmentIcon name={data.icon} size={18} />
              </span>
              <span>{data.heading}</span>
            </h4>
            {data.intro.trim() && (
              <p className="eq-studio-rental-intro">{data.intro}</p>
            )}
          </div>

          <div className="eq-studio-table-wrap">
            <table className="eq-studio-table">
              <thead>
                <tr>
                  {data.columnHeaders.map((col, idx) => (
                    <th key={idx}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row, idx) => {
                  const tone =
                    EQUIPMENT_RENTAL_TONE_STYLES[row.tone] ||
                    EQUIPMENT_RENTAL_TONE_STYLES.emerald;
                  const isSelected = activeTab === 'rows' && safeRowIdx === idx;
                  return (
                    <tr
                      key={idx}
                      className={isSelected ? 'is-selected' : ''}
                      onClick={() => {
                        setActiveTab('rows');
                        setSelectedRowIdx(idx);
                      }}
                    >
                      <td>
                        <div className="eq-studio-gear-cell">
                          <span
                            className="eq-studio-gear-icon"
                            style={{
                              background: tone.bg,
                              borderColor: tone.border,
                              color: tone.color,
                            }}
                          >
                            <EquipmentIcon name={row.icon} size={16} />
                          </span>
                          <strong>{row.gearName}</strong>
                        </div>
                      </td>
                      <td>
                        <span
                          className="eq-studio-rec-pill"
                          style={{
                            background: tone.bg,
                            borderColor: tone.border,
                            color: tone.color,
                          }}
                        >
                          <EquipmentRecommendationIcon kind={row.recommendationKind} size={13} />
                          <span>{row.recommendationLabel}</span>
                        </span>
                      </td>
                      <td>
                        <span>{row.rentalRatePrimary}</span>
                        {row.rentalRateSecondary && (
                          <span className="eq-studio-usd-muted"> {row.rentalRateSecondary}</span>
                        )}
                      </td>
                      <td>
                        <span>{row.purchasePricePrimary}</span>
                        {row.purchasePriceSecondary && (
                          <span className="eq-studio-usd-muted"> {row.purchasePriceSecondary}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {(data.calloutStrong.trim() || data.calloutBody.trim()) && (
            <div
              role="button"
              tabIndex={0}
              className={`eq-studio-callout about-studio-zone${activeTab === 'callout' ? ' is-active' : ''}`}
              style={{
                background: calloutStyle.bg,
                borderColor: calloutStyle.border,
                color: calloutStyle.textColor,
              }}
              onClick={() => setActiveTab('callout')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('callout')}
            >
              <span
                className="eq-studio-callout-icon"
                style={{ color: calloutStyle.iconColor }}
              >
                <Info size={18} />
              </span>
              <p className="eq-studio-callout-text">
                {data.calloutStrong && <strong>{data.calloutStrong} </strong>}
                {data.calloutBody}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['rows', `Gear Pricing Rows (${data.rows.length})`],
            ['header', 'Heading, Intro & Columns'],
            ['callout', 'Guide Inspection Callout'],
          ] as Array<[RentalTab, string]>
        ).map(([key, label]) => (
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
              <label>Section Heading</label>
              <input
                value={data.heading}
                onChange={(e) => update({ heading: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Anchor ID &amp; Header Icon</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input
                  value={data.anchorId}
                  onChange={(e) =>
                    update({
                      anchorId: e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, ''),
                    })
                  }
                  placeholder="rental-guide"
                />
                <select
                  value={data.icon}
                  onChange={(e) => update({ icon: e.target.value as EquipmentIconKey })}
                >
                  {EQUIPMENT_ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="form-field">
            <label>Intro Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.intro}
              onChange={(e) => update({ intro: e.target.value })}
            />
          </div>

          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 8 }}>
            4 Table Column Headers
          </label>
          <div className="cms-form-grid">
            {data.columnHeaders.map((col, idx) => (
              <div key={idx} className="form-field" style={{ marginBottom: 0 }}>
                <label>Column #{idx + 1}</label>
                <input
                  value={col}
                  onChange={(e) => {
                    const next = [...data.columnHeaders] as [string, string, string, string];
                    next[idx] = e.target.value;
                    update({ columnHeaders: next });
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'rows' && (
        <div className="about-studio-panel">
          <div className="eq-studio-items-editor-split">
            <div className="eq-studio-items-rail">
              {data.rows.map((row, idx) => {
                const tone =
                  EQUIPMENT_RENTAL_TONE_STYLES[row.tone] ||
                  EQUIPMENT_RENTAL_TONE_STYLES.emerald;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`eq-studio-rail-btn${safeRowIdx === idx ? ' active' : ''}`}
                    onClick={() => setSelectedRowIdx(idx)}
                  >
                    <span
                      className="eq-studio-rail-icon"
                      style={{
                        background: tone.bg,
                        borderColor: tone.border,
                        color: tone.color,
                      }}
                    >
                      <EquipmentIcon name={row.icon} size={14} />
                    </span>
                    <span className="eq-studio-rail-copy">
                      <span className="eq-studio-rail-title">
                        {row.gearName || `Row #${idx + 1}`}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: tone.color, fontWeight: 700 }}>
                        {row.recommendationLabel}
                      </span>
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ width: '100%', justifyContent: 'center', marginTop: 6 }}
                onClick={addRow}
              >
                <Plus size={14} /> Add Gear Row
              </button>
            </div>

            {selectedRow ? (
              <div className="eq-studio-item-form">
                <div className="nht-repeat-item-head" style={{ marginBottom: 12 }}>
                  <span>Editing Gear Row #{safeRowIdx + 1}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={safeRowIdx === 0}
                      onClick={() => moveRow(safeRowIdx, -1)}
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={safeRowIdx === data.rows.length - 1}
                      onClick={() => moveRow(safeRowIdx, 1)}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      onClick={() => removeRow(safeRowIdx)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Gear Item Name</label>
                    <input
                      value={selectedRow.gearName}
                      onChange={(e) =>
                        updateRow(safeRowIdx, { gearName: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Icon &amp; Accent Tone</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <select
                        value={selectedRow.icon}
                        onChange={(e) =>
                          updateRow(safeRowIdx, {
                            icon: e.target.value as EquipmentIconKey,
                          })
                        }
                      >
                        {EQUIPMENT_ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <select
                        value={selectedRow.tone}
                        onChange={(e) =>
                          updateRow(safeRowIdx, {
                            tone: e.target.value as EquipmentRentalTone,
                          })
                        }
                      >
                        <option value="emerald">Emerald (Rent)</option>
                        <option value="blue">Blue (Buy or Rent)</option>
                        <option value="red">Red (Buy at Home)</option>
                        <option value="amber">Amber (Caution)</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-field">
                    <label>Recommendation Pill Icon</label>
                    <select
                      value={selectedRow.recommendationKind}
                      onChange={(e) => {
                        const kind = e.target.value as EquipmentRecommendationKind;
                        const presets: Record<
                          EquipmentRecommendationKind,
                          { label: string; tone: EquipmentRentalTone }
                        > = {
                          rent: { label: 'Rent', tone: 'emerald' },
                          buy_or_rent: { label: 'Buy or Rent', tone: 'blue' },
                          buy_at_home: { label: 'Buy at Home', tone: 'red' },
                          provided: { label: 'Provided by Us', tone: 'emerald' },
                        };
                        updateRow(safeRowIdx, {
                          recommendationKind: kind,
                          recommendationLabel: presets[kind].label,
                          tone: presets[kind].tone,
                        });
                      }}
                    >
                      <option value="rent">Rent (Swap Icon)</option>
                      <option value="buy_or_rent">Buy or Rent (Bag Icon)</option>
                      <option value="buy_at_home">Buy at Home (Home Icon)</option>
                      <option value="provided">Provided by Us (Shield Icon)</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Recommendation Pill Text</label>
                    <input
                      value={selectedRow.recommendationLabel}
                      onChange={(e) =>
                        updateRow(safeRowIdx, { recommendationLabel: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Rental Rate — Primary (NPR or Text)</label>
                    <input
                      value={selectedRow.rentalRatePrimary}
                      onChange={(e) =>
                        updateRow(safeRowIdx, { rentalRatePrimary: e.target.value })
                      }
                      placeholder="NPR 150 – 250"
                    />
                  </div>
                  <div className="form-field">
                    <label>Rental Rate — USD Equivalent (Muted)</label>
                    <input
                      value={selectedRow.rentalRateSecondary}
                      onChange={(e) =>
                        updateRow(safeRowIdx, { rentalRateSecondary: e.target.value })
                      }
                      placeholder="($1.50 – $2.00)"
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Purchase Price — Primary (NPR or Tip)</label>
                    <input
                      value={selectedRow.purchasePricePrimary}
                      onChange={(e) =>
                        updateRow(safeRowIdx, { purchasePricePrimary: e.target.value })
                      }
                      placeholder="NPR 12,000 – 25,000"
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Purchase Price — USD Equivalent (Muted)</label>
                    <input
                      value={selectedRow.purchasePriceSecondary}
                      onChange={(e) =>
                        updateRow(safeRowIdx, { purchasePriceSecondary: e.target.value })
                      }
                      placeholder="($90 – $190)"
                    />
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {activeTab === 'callout' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Callout Bold Title</label>
              <input
                value={data.calloutStrong}
                onChange={(e) => update({ calloutStrong: e.target.value })}
                placeholder="Local Guide Gear Inspection:"
              />
            </div>
            <div className="form-field">
              <label>Callout Style Tone</label>
              <select
                value={data.calloutTone}
                onChange={(e) =>
                  update({ calloutTone: e.target.value as EquipmentCalloutTone })
                }
              >
                {(
                  Object.entries(EQUIPMENT_CALLOUT_TONE_STYLES) as Array<
                    [EquipmentCalloutTone, { label: string }]
                  >
                ).map(([val, meta]) => (
                  <option key={val} value={val}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Callout Description</label>
            <RichTextarea
              rows={3}
              value={data.calloutBody}
              onChange={(e) => update({ calloutBody: e.target.value })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
