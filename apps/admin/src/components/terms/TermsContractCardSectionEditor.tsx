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
  DEFAULT_TERMS_CONTRACT_DATA,
  normalizeTermsContractData,
  serializeTermsContractContent,
  TermsContractCardData,
} from '../../lib/termsConditionsPresets';
import {
  TERMS_CALLOUT_TONE_OPTIONS,
  TERMS_ICON_OPTIONS,
  TermsIcon,
  type TermsSectionEditorBaseProps,
} from './TermsSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type ContractTab = 'header' | 'paragraphs' | 'highlight';

export function TermsContractCardSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TermsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<ContractTab>('paragraphs');
  const [selectedParaIdx, setSelectedParaIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeTermsContractData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TermsContractCardData) {
    onChange({
      heading: next.title,
      subheading: next.paragraphs[0] || null,
      contentJson: serializeTermsContractContent(contentJson, next),
    });
  }

  function update(patch: Partial<TermsContractCardData>) {
    commit({ ...data, ...patch });
  }

  function movePara(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.paragraphs.length) return;
    const copy = [...data.paragraphs];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ paragraphs: copy });
    setSelectedParaIdx(target);
  }

  return (
    <div className="home-hero-studio terms-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Contract Agreement &amp; Operational License Card</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the opening <code>.terms-card</code> on <code>/terms-and-conditions</code> — inline emerald document icon + H2, company registration &amp; acceptance paragraphs, and the emerald <code>.terms-highlight-box</code> licensing banner.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_TERMS_CONTRACT_DATA,
                paragraphs: [...DEFAULT_TERMS_CONTRACT_DATA.paragraphs],
              })
            }
          >
            <RotateCcw size={13} /> Load Contract Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Text Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="terms-studio-canvas-shell">
        <div className="terms-studio-card">
          <div
            role="button"
            tabIndex={0}
            className={`terms-studio-card-head terms-studio-zone terms-studio-zone--light${activeTab === 'header' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('header')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
          >
            <div className="terms-studio-card-head-main">
              <span className="terms-studio-card-icon">
                <TermsIcon name={data.icon} size={20} />
              </span>
              <h3 className="terms-studio-card-title">{data.title || 'Contract Agreement'}</h3>
            </div>
          </div>

          <div className="terms-studio-para-stack">
            {data.paragraphs.map((p, idx) => (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                className={`terms-studio-para-item${activeTab === 'paragraphs' && selectedParaIdx === idx ? ' is-selected' : ''}`}
                onClick={() => {
                  setSelectedParaIdx(idx);
                  setActiveTab('paragraphs');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setSelectedParaIdx(idx);
                    setActiveTab('paragraphs');
                  }
                }}
              >
                <p className="terms-studio-para">{p || 'Click to write paragraph…'}</p>
              </div>
            ))}
          </div>

          {data.showHighlightBox && (
            <div
              role="button"
              tabIndex={0}
              className={`terms-studio-highlight-box tone-${data.highlightTone}${activeTab === 'highlight' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('highlight')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('highlight')}
            >
              {data.highlightTitle && <strong>{data.highlightTitle} </strong>}
              {data.highlightBody}
            </div>
          )}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Card Heading &amp; Icon
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'paragraphs' ? ' active' : ''}`}
          onClick={() => setActiveTab('paragraphs')}
        >
          Agreement Paragraphs ({data.paragraphs.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'highlight' ? ' active' : ''}`}
          onClick={() => setActiveTab('highlight')}
        >
          Operational License Callout
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Card Heading (H2)</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Contract Agreement"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Leading Emerald Icon</label>
            <div className="terms-studio-icon-grid">
              {TERMS_ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`terms-studio-icon-btn${data.icon === opt.value ? ' active' : ''}`}
                  onClick={() => update({ icon: opt.value })}
                >
                  <TermsIcon name={opt.value} size={15} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'paragraphs' && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data.paragraphs.map((p, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${selectedParaIdx === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedParaIdx(idx)}
              >
                <div className="nht-repeat-item-head">
                  <span>Paragraph #{idx + 1}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        movePara(idx, -1);
                      }}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === data.paragraphs.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        movePara(idx, 1);
                      }}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={data.paragraphs.length <= 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        update({ paragraphs: data.paragraphs.filter((_, i) => i !== idx) });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <RichTextarea
                  rows={3}
                  value={p}
                  onChange={(e) =>
                    update({
                      paragraphs: data.paragraphs.map((val, i) =>
                        i === idx ? e.target.value : val
                      ),
                    })
                  }
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={() => {
              const next = [...data.paragraphs, ''];
              update({ paragraphs: next });
              setSelectedParaIdx(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Paragraph
          </button>
        </div>
      )}

      {activeTab === 'highlight' && (
        <div className="about-studio-panel">
          <label className="about-studio-check" style={{ marginBottom: 12 }}>
            <input
              type="checkbox"
              checked={data.showHighlightBox}
              onChange={(e) => update({ showHighlightBox: e.target.checked })}
            />
            <span>Show highlighted callout box (<code>.terms-highlight-box</code>)</span>
          </label>

          {data.showHighlightBox && (
            <>
              <div className="form-field">
                <label>Accent Border Tone</label>
                <div className="terms-studio-tone-row">
                  {TERMS_CALLOUT_TONE_OPTIONS.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      className={`terms-studio-tone-btn${data.highlightTone === t.value ? ' active' : ''}`}
                      onClick={() => update({ highlightTone: t.value })}
                    >
                      <span
                        className="terms-studio-tone-swatch"
                        style={{ backgroundColor: t.swatch }}
                      />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-field">
                <label>Bold Lead Label</label>
                <input
                  value={data.highlightTitle}
                  onChange={(e) => update({ highlightTitle: e.target.value })}
                  placeholder="Operational License:"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Callout Statement</label>
                <RichTextarea
                  rows={3}
                  value={data.highlightBody}
                  onChange={(e) => update({ highlightBody: e.target.value })}
                />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
