import { useMemo, useState } from 'react';
import { Lightbulb, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA,
  normalizeTravelGuideCurrencyData,
  serializeTravelGuideCurrencyContent,
  TravelGuideCurrencyData,
  TravelGuideExpenseRow,
} from '../../lib/travelGuidePresets';
import type { TravelGuideSectionEditorBaseProps } from './TravelGuideSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type CurrencyTab = 'header' | 'table' | 'atm';

export function TravelGuideCurrencySectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelGuideSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<CurrencyTab>('table');
  const [selectedRow, setSelectedRow] = useState<number>(0);

  const data = useMemo(
    () => normalizeTravelGuideCurrencyData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TravelGuideCurrencyData) {
    onChange({
      heading: next.heading,
      subheading: next.intro || null,
      contentJson: serializeTravelGuideCurrencyContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelGuideCurrencyData>) {
    commit({ ...data, ...patch });
  }

  function updateCol(idx: 0 | 1 | 2 | 3, val: string) {
    const columns: [string, string, string, string] = [...data.columns] as [
      string,
      string,
      string,
      string,
    ];
    columns[idx] = val;
    update({ columns });
  }

  function updateRow(idx: number, patch: Partial<TravelGuideExpenseRow>) {
    update({
      expenses: data.expenses.map((row, i) => (i === idx ? { ...row, ...patch } : row)),
    });
  }

  return (
    <div className="home-hero-studio tg-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 5 · Currency, ATMs &amp; Trail Expenses Studio (#currency)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#currency</code> on <code>nepal-travel-guide.html</code> — NPR currency overview, 4-column responsive expense table (<code>.guide-data-table</code>), and the lightbulb ATM Reality cash withdrawal advisory below.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA,
                columns: [...DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA.columns] as [
                  string,
                  string,
                  string,
                  string,
                ],
                expenses: DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA.expenses.map((e) => ({ ...e })),
              })
            }
          >
            <RotateCcw size={13} /> Load Currency Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Table Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring #currency */}
      <div className="about-studio-surface">
        <div
          role="button"
          tabIndex={0}
          className={`tg-studio-article-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3 className="about-studio-left-h3">{data.heading}</h3>
          <p className="about-studio-body-p">{data.intro}</p>
        </div>

        <div
          role="button"
          tabIndex={0}
          className={`tg-studio-table-wrap about-studio-zone${activeTab === 'table' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('table')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('table')}
        >
          <table className="tg-studio-data-table">
            <thead>
              <tr>
                {data.columns.map((col, idx) => (
                  <th key={idx}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.expenses.map((row, idx) => (
                <tr
                  key={idx}
                  className={activeTab === 'table' && selectedRow === idx ? 'is-selected' : ''}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveTab('table');
                    setSelectedRow(idx);
                  }}
                >
                  <td><strong>{row.item}</strong></td>
                  <td>{row.costNpr}</td>
                  <td>{row.costUsd}</td>
                  <td>{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div
          role="button"
          tabIndex={0}
          className={`tg-studio-atm-tip about-studio-zone${activeTab === 'atm' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('atm')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('atm')}
        >
          <Lightbulb size={18} className="tg-studio-atm-tip-icon" />
          <p>
            <strong>{data.atmTipTitle}</strong> {data.atmTipBody}{' '}
            {data.atmTipEmphasis && <em>{data.atmTipEmphasis}</em>}
          </p>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Heading &amp; Intro
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'table' ? ' active' : ''}`}
          onClick={() => setActiveTab('table')}
        >
          Expense Table ({data.expenses.length} rows)
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'atm' ? ' active' : ''}`}
          onClick={() => setActiveTab('atm')}
        >
          ATM Reality Tip
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section H2 Heading</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Currency Overview Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.intro}
              onChange={(e) => update({ intro: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'table' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid" style={{ marginBottom: 14 }}>
            {([0, 1, 2, 3] as const).map((colIdx) => (
              <div key={colIdx} className="form-field" style={{ marginBottom: 0 }}>
                <label>Column {colIdx + 1} Header</label>
                <input
                  value={data.columns[colIdx]}
                  onChange={(e) => updateCol(colIdx, e.target.value)}
                />
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
            {data.expenses.map((row, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${selectedRow === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedRow(idx)}
              >
                <div className="nht-repeat-head">
                  <strong>Row {idx + 1}: {row.item || 'Expense Item'}</strong>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.expenses.length <= 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      const next = data.expenses.filter((_, i) => i !== idx);
                      update({ expenses: next });
                      setSelectedRow(Math.max(0, Math.min(selectedRow, next.length - 1)));
                    }}
                    title="Remove row"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>{data.columns[0]}</label>
                    <input
                      value={row.item}
                      onChange={(e) => updateRow(idx, { item: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>{data.columns[1]}</label>
                    <input
                      value={row.costNpr}
                      onChange={(e) => updateRow(idx, { costNpr: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>{data.columns[2]}</label>
                    <input
                      value={row.costUsd}
                      onChange={(e) => updateRow(idx, { costUsd: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>{data.columns[3]}</label>
                    <input
                      value={row.notes}
                      onChange={(e) => updateRow(idx, { notes: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const next = [
                ...data.expenses,
                { item: 'Extra Expense', costNpr: 'NPR 500', costUsd: '$4', notes: '' },
              ];
              update({ expenses: next });
              setSelectedRow(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Expense Row
          </button>
        </div>
      )}

      {activeTab === 'atm' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Tip Lead Label</label>
            <input
              value={data.atmTipTitle}
              onChange={(e) => update({ atmTipTitle: e.target.value })}
              placeholder="ATM Reality:"
            />
          </div>
          <div className="form-field">
            <label>ATM Guidance Body</label>
            <RichTextarea
              rows={3}
              value={data.atmTipBody}
              onChange={(e) => update({ atmTipBody: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Italicized Cash Withdrawal Recommendation</label>
            <input
              value={data.atmTipEmphasis}
              onChange={(e) => update({ atmTipEmphasis: e.target.value })}
              placeholder="Always withdraw NPR 25,000 to 35,000 per person in Kathmandu before embarking on your trek."
            />
          </div>
        </div>
      )}
    </div>
  );
}
