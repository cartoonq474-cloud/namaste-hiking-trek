import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  getDefaultPrivacyNarrativePreset,
  normalizePrivacyNarrativeCardData,
  PrivacyNarrativeCardData,
  serializePrivacyNarrativeCardContent,
} from '../../lib/privacyPolicyPresets';
import {
  PRIVACY_CALLOUT_TONE_OPTIONS,
  PRIVACY_ICON_OPTIONS,
  PrivacyIcon,
  type PrivacySectionEditorBaseProps,
} from './PrivacySectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type NarrativeTab = 'header' | 'paragraphs' | 'callout';

export function PrivacyNarrativeCardSectionEditor({
  sectionKey,
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: PrivacySectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<NarrativeTab>('paragraphs');
  const [selectedParaIdx, setSelectedParaIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizePrivacyNarrativeCardData(contentJson, heading, subheading, sectionKey),
    [contentJson, heading, subheading, sectionKey]
  );

  function commit(next: PrivacyNarrativeCardData) {
    onChange({
      heading: next.title,
      subheading: next.paragraphs[0] || null,
      contentJson: serializePrivacyNarrativeCardContent(contentJson, next),
    });
  }

  function update(patch: Partial<PrivacyNarrativeCardData>) {
    commit({ ...data, ...patch });
  }

  function moveParagraph(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.paragraphs.length) return;
    const copy = [...data.paragraphs];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ paragraphs: copy });
    setSelectedParaIdx(target);
  }

  return (
    <div className="home-hero-studio privacy-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Narrative Policy Card · {data.title}</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors a narrative <code>.privacy-card</code> on <code>/privacy-policy</code> — emerald SVG icon header and crisp policy paragraphs (Medical Safety, Payment Security, or Expedition Photography). Click any paragraph to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit(getDefaultPrivacyNarrativePreset(sectionKey, heading))}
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

      {/* Live Preview Canvas */}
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

          <div className="privacy-studio-para-stack">
            {data.paragraphs.map((para, idx) => (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                className={`privacy-studio-para-item${activeTab === 'paragraphs' && selectedParaIdx === idx ? ' is-selected' : ''}`}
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
                <p className="privacy-studio-para">{para || 'Empty paragraph…'}</p>
              </div>
            ))}
          </div>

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
          Card Heading &amp; Icon
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'paragraphs' ? ' active' : ''}`}
          onClick={() => setActiveTab('paragraphs')}
        >
          Policy Paragraphs ({data.paragraphs.length})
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
              placeholder="3. Medical Safety & Emergency Evacuation Data"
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

      {activeTab === 'paragraphs' && (
        <div className="about-studio-panel">
          {data.paragraphs.map((para, idx) => (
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
                      moveParagraph(idx, -1);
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
                      moveParagraph(idx, 1);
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
              <div className="form-field" style={{ marginBottom: 0 }}>
                <RichTextarea
                  rows={3}
                  value={para}
                  onChange={(e) =>
                    update({
                      paragraphs: data.paragraphs.map((p, i) => (i === idx ? e.target.value : p)),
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
              const next = [...data.paragraphs, ''];
              update({ paragraphs: next });
              setSelectedParaIdx(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Paragraph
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
            <span>Include optional <code>.privacy-highlight-box</code> callout below paragraphs</span>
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
                  placeholder="Security Note:"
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
