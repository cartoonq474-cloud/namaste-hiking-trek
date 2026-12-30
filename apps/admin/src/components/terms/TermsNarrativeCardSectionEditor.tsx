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
  getTermsNarrativeDefaultForSection,
  normalizeTermsNarrativeCardData,
  serializeTermsNarrativeCardContent,
  TermsNarrativeCardData,
} from '../../lib/termsConditionsPresets';
import {
  TERMS_CALLOUT_TONE_OPTIONS,
  TERMS_ICON_OPTIONS,
  TermsIcon,
  type TermsSectionEditorBaseProps,
} from './TermsSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type NarrativeTab = 'header' | 'paragraphs' | 'highlight' | 'closing';

export function TermsNarrativeCardSectionEditor({
  sectionKey,
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TermsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<NarrativeTab>('paragraphs');
  const [selectedParaIdx, setSelectedParaIdx] = useState<number>(0);
  const [selectedClosingIdx, setSelectedClosingIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeTermsNarrativeCardData(contentJson, heading, subheading, sectionKey),
    [contentJson, heading, subheading, sectionKey]
  );

  function commit(next: TermsNarrativeCardData) {
    onChange({
      heading: next.title,
      subheading: next.paragraphs[0] || null,
      contentJson: serializeTermsNarrativeCardContent(contentJson, next),
    });
  }

  function update(patch: Partial<TermsNarrativeCardData>) {
    commit({ ...data, ...patch });
  }

  function movePara(listKey: 'paragraphs' | 'closingParagraphs', idx: number, dir: -1 | 1) {
    const list = data[listKey];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const copy = [...list];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ [listKey]: copy } as Partial<TermsNarrativeCardData>);
    if (listKey === 'paragraphs') setSelectedParaIdx(target);
    else setSelectedClosingIdx(target);
  }

  return (
    <div className="home-hero-studio terms-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Policy &amp; Alert Narrative Card · .terms-card</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors narrative cards on <code>/terms-and-conditions</code> — including <strong>3. Mandatory High-Altitude Insurance</strong> (lead statement → red <code>#ef4444</code> alert box → rescue coordination follow-up) and <strong>6. Passport, Visa &amp; Health Responsibilities</strong>.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit(getTermsNarrativeDefaultForSection(sectionKey, heading))}
          >
            <RotateCcw size={13} /> Load Section Defaults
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
              <h3 className="terms-studio-card-title">{data.title || 'Policy Card Heading'}</h3>
            </div>
            {data.anchorId.trim() && (
              <span className="terms-studio-anchor-pill">#{data.anchorId.trim()}</span>
            )}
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

          {data.showHighlightBox && (data.highlightTitle || data.highlightBody) && (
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

          {data.closingParagraphs.length > 0 && (
            <div className="terms-studio-para-stack">
              {data.closingParagraphs.map((p, idx) => (
                <div
                  key={idx}
                  role="button"
                  tabIndex={0}
                  className={`terms-studio-para-item${activeTab === 'closing' && selectedClosingIdx === idx ? ' is-selected' : ''}`}
                  onClick={() => {
                    setSelectedClosingIdx(idx);
                    setActiveTab('closing');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setSelectedClosingIdx(idx);
                      setActiveTab('closing');
                    }
                  }}
                >
                  <p className="terms-studio-para">{p || 'Click to write closing note…'}</p>
                </div>
              ))}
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
          Heading &amp; Icon
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'paragraphs' ? ' active' : ''}`}
          onClick={() => setActiveTab('paragraphs')}
        >
          Lead Paragraphs ({data.paragraphs.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'highlight' ? ' active' : ''}`}
          onClick={() => setActiveTab('highlight')}
        >
          Highlight Alert Box {data.showHighlightBox ? '• On' : ''}
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'closing' ? ' active' : ''}`}
          onClick={() => setActiveTab('closing')}
        >
          Post-Callout Notes ({data.closingParagraphs.length})
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Section Heading (H2)</label>
              <input
                value={data.title}
                onChange={(e) => update({ title: e.target.value })}
                placeholder="e.g. 3. Mandatory High-Altitude Insurance"
              />
            </div>
            <div className="form-field">
              <label>HTML Anchor ID</label>
              <input
                value={data.anchorId}
                onChange={(e) =>
                  update({
                    anchorId: e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-_]/g, ''),
                  })
                }
                placeholder="e.g. insurance"
              />
            </div>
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
                  <span>Lead Paragraph #{idx + 1}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        movePara('paragraphs', idx, -1);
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
                        movePara('paragraphs', idx, 1);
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
            <Plus size={14} /> Add Lead Paragraph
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
            <span>Display emphasized callout box (red alert for Mandatory Insurance, or emerald/blue/amber)</span>
          </label>

          {data.showHighlightBox && (
            <>
              <div className="form-field">
                <label>Callout Border Tone</label>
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
                <label>Bold Lead Title</label>
                <input
                  value={data.highlightTitle}
                  onChange={(e) => update({ highlightTitle: e.target.value })}
                  placeholder="Insurance Requirement:"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Alert / Callout Copy</label>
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

      {activeTab === 'closing' && (
        <div className="about-studio-panel">
          {data.closingParagraphs.length === 0 ? (
            <div style={{ fontSize: '0.84rem', color: 'var(--nht-muted)', marginBottom: 10 }}>
              No follow-up paragraphs after the callout box. Add one to match Section 3&apos;s emergency helicopter rescue coordination note.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {data.closingParagraphs.map((p, idx) => (
                <div
                  key={idx}
                  className={`nht-repeat-item${selectedClosingIdx === idx ? ' is-selected-card' : ''}`}
                  onClick={() => setSelectedClosingIdx(idx)}
                >
                  <div className="nht-repeat-item-head">
                    <span>Follow-Up Paragraph #{idx + 1}</span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        disabled={idx === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          movePara('closingParagraphs', idx, -1);
                        }}
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        disabled={idx === data.closingParagraphs.length - 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          movePara('closingParagraphs', idx, 1);
                        }}
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          update({
                            closingParagraphs: data.closingParagraphs.filter((_, i) => i !== idx),
                          });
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
                        closingParagraphs: data.closingParagraphs.map((val, i) =>
                          i === idx ? e.target.value : val
                        ),
                      })
                    }
                  />
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={() => {
              const next = [...data.closingParagraphs, ''];
              update({ closingParagraphs: next });
              setSelectedClosingIdx(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Follow-Up Paragraph
          </button>
        </div>
      )}
    </div>
  );
}
