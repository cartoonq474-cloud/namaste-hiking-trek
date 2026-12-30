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
  getTermsBulletDefaultForSection,
  normalizeTermsBulletCardData,
  serializeTermsBulletCardContent,
  TermsBulletCardData,
} from '../../lib/termsConditionsPresets';
import {
  TERMS_CALLOUT_TONE_OPTIONS,
  TERMS_ICON_OPTIONS,
  TermsIcon,
  type TermsSectionEditorBaseProps,
} from './TermsSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type BulletTab = 'header' | 'bullets' | 'highlight';

function renderIntroWithEmailLink(intro: string, email: string) {
  const cleanEmail = email.trim();
  if (!cleanEmail || !intro.includes(cleanEmail)) {
    return intro;
  }
  const idx = intro.indexOf(cleanEmail);
  const before = intro.slice(0, idx);
  const after = intro.slice(idx + cleanEmail.length);
  return (
    <>
      {before}
      <span className="terms-studio-inline-email">{cleanEmail}</span>
      {after}
    </>
  );
}

export function TermsBulletCardSectionEditor({
  sectionKey,
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TermsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<BulletTab>('bullets');
  const [selectedBulletIdx, setSelectedBulletIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeTermsBulletCardData(contentJson, heading, subheading, sectionKey),
    [contentJson, heading, subheading, sectionKey]
  );

  function commit(next: TermsBulletCardData) {
    onChange({
      heading: next.title,
      subheading: next.introParagraph || null,
      contentJson: serializeTermsBulletCardContent(contentJson, next),
    });
  }

  function update(patch: Partial<TermsBulletCardData>) {
    commit({ ...data, ...patch });
  }

  function moveBullet(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.bulletItems.length) return;
    const copy = [...data.bulletItems];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ bulletItems: copy });
    setSelectedBulletIdx(target);
  }

  return (
    <div className="home-hero-studio terms-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Structured Terms List Card · .terms-card</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors numbered policy cards with bold-labeled bullet clauses (Booking &amp; Deposit, Cancellation &amp; Refund, Weather Delays, and Porter Welfare). Click any heading, intro, or bullet item in the preview to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit(getTermsBulletDefaultForSection(sectionKey, heading))}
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
            className={`terms-studio-zone terms-studio-zone--light${activeTab === 'header' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('header')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
          >
            <div className="terms-studio-card-head">
              <div className="terms-studio-card-head-main">
                <span className="terms-studio-card-icon">
                  <TermsIcon name={data.icon} size={20} />
                </span>
                <h3 className="terms-studio-card-title">{data.title || 'Terms Section Title'}</h3>
              </div>
              {data.anchorId.trim() && (
                <span className="terms-studio-anchor-pill">#{data.anchorId.trim()}</span>
              )}
            </div>
            {data.introParagraph.trim() && (
              <p className="terms-studio-para" style={{ marginTop: 10 }}>
                {renderIntroWithEmailLink(data.introParagraph, data.inlineEmailAddress)}
              </p>
            )}
          </div>

          <ul className="terms-studio-bullet-list">
            {data.bulletItems.map((item, idx) => (
              <li
                key={idx}
                className={`terms-studio-bullet-item${activeTab === 'bullets' && selectedBulletIdx === idx ? ' is-selected' : ''}`}
                onClick={() => {
                  setSelectedBulletIdx(idx);
                  setActiveTab('bullets');
                }}
              >
                {item.label ? (
                  <>
                    <strong>{item.label.replace(/:$/, '')}:</strong> {item.description}
                  </>
                ) : (
                  item.description || 'Click to write clause item…'
                )}
              </li>
            ))}
          </ul>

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
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Heading, Intro &amp; Anchor
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'bullets' ? ' active' : ''}`}
          onClick={() => setActiveTab('bullets')}
        >
          Policy Clauses ({data.bulletItems.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'highlight' ? ' active' : ''}`}
          onClick={() => setActiveTab('highlight')}
        >
          Optional Callout Box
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
                placeholder="e.g. 2. Cancellation & Refund Policy"
              />
            </div>
            <div className="form-field">
              <label>HTML Anchor ID (for footer links like #cancellation)</label>
              <input
                value={data.anchorId}
                onChange={(e) =>
                  update({
                    anchorId: e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-_]/g, ''),
                  })
                }
                placeholder="e.g. cancellation"
              />
            </div>
          </div>

          <div className="form-field">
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

          <div className="form-field">
            <label>Introductory Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.introParagraph}
              onChange={(e) => update({ introParagraph: e.target.value })}
            />
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Inline Highlighted Email Link (Optional)</label>
            <input
              value={data.inlineEmailAddress}
              onChange={(e) => update({ inlineEmailAddress: e.target.value })}
              placeholder="e.g. info@namastehikingtrek.com (rendered as emerald mailto link when present in intro)"
            />
          </div>
        </div>
      )}

      {activeTab === 'bullets' && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data.bulletItems.map((item, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${selectedBulletIdx === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedBulletIdx(idx)}
              >
                <div className="nht-repeat-item-head">
                  <span>Clause Bullet #{idx + 1}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveBullet(idx, -1);
                      }}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === data.bulletItems.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveBullet(idx, 1);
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
                          bulletItems: data.bulletItems.filter((_, i) => i !== idx),
                        });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="form-field">
                  <label>Bold Lead Label (before colon)</label>
                  <input
                    value={item.label}
                    placeholder="e.g. More than 30 Days Prior to Departure"
                    onChange={(e) =>
                      update({
                        bulletItems: data.bulletItems.map((b, i) =>
                          i === idx ? { ...b, label: e.target.value } : b
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Clause Details</label>
                  <RichTextarea
                    rows={2}
                    value={item.description}
                    onChange={(e) =>
                      update({
                        bulletItems: data.bulletItems.map((b, i) =>
                          i === idx ? { ...b, description: e.target.value } : b
                        ),
                      })
                    }
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={() => {
              const next = [...data.bulletItems, { label: '', description: '' }];
              update({ bulletItems: next });
              setSelectedBulletIdx(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Policy Clause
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
            <span>Display bottom highlight callout box (<code>.terms-highlight-box</code>)</span>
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
                  placeholder="Important Note:"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Callout Body</label>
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
