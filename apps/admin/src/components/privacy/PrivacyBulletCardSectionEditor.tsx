import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  getDefaultPrivacyBulletPreset,
  normalizePrivacyBulletCardData,
  PrivacyBulletCardData,
  serializePrivacyBulletCardContent,
} from '../../lib/privacyPolicyPresets';
import {
  PRIVACY_CALLOUT_TONE_OPTIONS,
  PRIVACY_ICON_OPTIONS,
  PrivacyIcon,
  type PrivacySectionEditorBaseProps,
} from './PrivacySectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type BulletTab = 'header' | 'bullets' | 'callout';

export function PrivacyBulletCardSectionEditor({
  sectionKey,
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: PrivacySectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<BulletTab>('bullets');
  const [selectedItemIdx, setSelectedItemIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizePrivacyBulletCardData(contentJson, heading, subheading, sectionKey),
    [contentJson, heading, subheading, sectionKey]
  );

  function commit(next: PrivacyBulletCardData) {
    onChange({
      heading: next.title,
      subheading: next.introParagraph || null,
      contentJson: serializePrivacyBulletCardContent(contentJson, next),
    });
  }

  function update(patch: Partial<PrivacyBulletCardData>) {
    commit({ ...data, ...patch });
  }

  function moveBullet(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.bulletItems.length) return;
    const copy = [...data.bulletItems];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ bulletItems: copy });
    setSelectedItemIdx(target);
  }

  return (
    <div className="home-hero-studio privacy-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Structured Policy List Card · {data.title}</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors a bulleted <code>.privacy-card</code> on <code>/privacy-policy</code> — emerald SVG icon header, introductory context paragraph, and structured bold-lead bullet rows. Click any row in the preview to edit it.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit(getDefaultPrivacyBulletPreset(sectionKey, heading))}
          >
            <RotateCcw size={13} /> Load Live Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Text Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring .privacy-card with <ul><li><strong> */}
      <div className="privacy-studio-canvas-shell">
        <div className="privacy-studio-card">
          <div
            role="button"
            tabIndex={0}
            className={`privacy-studio-card-head privacy-studio-zone privacy-studio-zone--light${activeTab === 'header' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('header')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
          >
            <span className="privacy-studio-card-icon">
              <PrivacyIcon name={data.icon} size={20} />
            </span>
            <h3 className="privacy-studio-card-title">{data.title}</h3>
          </div>

          {data.introParagraph && (
            <div
              role="button"
              tabIndex={0}
              className={`privacy-studio-zone privacy-studio-zone--light${activeTab === 'header' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('header')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
            >
              <p className="privacy-studio-para">{data.introParagraph}</p>
            </div>
          )}

          <ul className="privacy-studio-bullet-list">
            {data.bulletItems.map((item, idx) => (
              <li
                key={idx}
                className={`privacy-studio-bullet-item${activeTab === 'bullets' && selectedItemIdx === idx ? ' is-selected' : ''}`}
                onClick={() => {
                  setSelectedItemIdx(idx);
                  setActiveTab('bullets');
                }}
              >
                {item.label ? <strong>{item.label}: </strong> : null}
                <span>{item.description || 'Add item description…'}</span>
              </li>
            ))}
          </ul>

          {data.showHighlightBox && (data.highlightTitle || data.highlightBody) && (
            <div
              role="button"
              tabIndex={0}
              className={`privacy-studio-highlight-box tone-${data.highlightTone}${activeTab === 'callout' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('callout')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('callout')}
            >
              <p>
                {data.highlightTitle && <strong>{data.highlightTitle} </strong>}
                {data.highlightBody}
              </p>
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
          Header, Icon &amp; Intro
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'bullets' ? ' active' : ''}`}
          onClick={() => setActiveTab('bullets')}
        >
          Structured Bullet Items ({data.bulletItems.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'callout' ? ' active' : ''}`}
          onClick={() => setActiveTab('callout')}
        >
          Optional Callout Box
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Card H2 Heading</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="1. Information We Collect"
            />
          </div>
          <div className="form-field">
            <label>Introductory Paragraph</label>
            <RichTextarea
              rows={2}
              value={data.introParagraph}
              onChange={(e) => update({ introParagraph: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Emerald Leading Icon</label>
            <div className="privacy-studio-icon-grid">
              {PRIVACY_ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`privacy-studio-icon-chip${data.icon === opt.value ? ' active' : ''}`}
                  onClick={() => update({ icon: opt.value })}
                >
                  <PrivacyIcon name={opt.value} size={14} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'bullets' && (
        <div className="about-studio-panel">
          {data.bulletItems.map((item, idx) => (
            <div
              key={idx}
              className={`nht-repeat-item${selectedItemIdx === idx ? ' is-selected-card' : ''}`}
              onClick={() => setSelectedItemIdx(idx)}
            >
              <div className="nht-repeat-item-head">
                <span>{item.label.trim() || `Item #${idx + 1}`}</span>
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
                      update({ bulletItems: data.bulletItems.filter((_, i) => i !== idx) });
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="form-field">
                <label>Bold Category / Lead Label</label>
                <input
                  value={item.label}
                  placeholder="e.g. Personal Identification Data"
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
                <label>Description</label>
                <RichTextarea
                  rows={2}
                  value={item.description}
                  placeholder="Full legal name, date of birth, nationality..."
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
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const next = [...data.bulletItems, { label: '', description: '' }];
              update({ bulletItems: next });
              setSelectedItemIdx(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Bullet Item
          </button>
        </div>
      )}

      {activeTab === 'callout' && (
        <div className="about-studio-panel">
          <label className="about-studio-check" style={{ marginBottom: 14 }}>
            <input
              type="checkbox"
              checked={data.showHighlightBox}
              onChange={(e) => update({ showHighlightBox: e.target.checked })}
            />
            <span>Include optional <code>.privacy-highlight-box</code> callout below this list</span>
          </label>
          {data.showHighlightBox && (
            <>
              <div className="form-field">
                <label>Accent Border Tone</label>
                <div className="privacy-studio-tone-row">
                  {PRIVACY_CALLOUT_TONE_OPTIONS.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      className={`privacy-studio-tone-pill${data.highlightTone === t.value ? ' active' : ''}`}
                      onClick={() => update({ highlightTone: t.value })}
                    >
                      <span
                        className="privacy-studio-tone-dot"
                        style={{ backgroundColor: t.hex }}
                      />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-field">
                <label>Bold Lead Prefix</label>
                <input
                  value={data.highlightTitle}
                  onChange={(e) => update({ highlightTitle: e.target.value })}
                  placeholder="Note:"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Callout Body</label>
                <RichTextarea
                  rows={2}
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
