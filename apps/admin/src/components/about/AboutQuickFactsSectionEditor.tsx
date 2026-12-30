import { useMemo, useState } from 'react';
import { Mail, MessageCircle, Plus, RotateCcw, Sparkles, Star, Trash2 } from 'lucide-react';
import {
  AboutIconKey,
  AboutQuickFactsData,
  DEFAULT_ABOUT_QUICK_FACTS_DATA,
  normalizeAboutQuickFactsData,
  serializeAboutQuickFactsContent,
} from '../../lib/aboutUsPresets';
import {
  ABOUT_ICON_OPTIONS,
  AboutIcon,
  AboutSectionEditorBaseProps,
} from './AboutSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type QuickFactsTab = 'intro' | 'facts' | 'cta';

export function AboutQuickFactsSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: AboutSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<QuickFactsTab>('facts');
  const [selectedFactIdx, setSelectedFactIdx] = useState(0);

  const data = useMemo(
    () => normalizeAboutQuickFactsData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: AboutQuickFactsData) {
    onChange({
      heading: next.heading,
      subheading: null,
      contentJson: serializeAboutQuickFactsContent(contentJson, next),
    });
  }

  function update(patch: Partial<AboutQuickFactsData>) {
    commit({ ...data, ...patch });
  }

  const safeIdx = data.facts.length > 0 ? Math.min(selectedFactIdx, data.facts.length - 1) : -1;

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Who We Are &amp; Company Quick Facts Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#quick-facts</code> on <code>about-us.html</code> — centered company narrative, 4 emerald-icon quick-fact cards, and the direct Kathmandu planning CTA bar (WhatsApp + Email).
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_ABOUT_QUICK_FACTS_DATA,
                facts: DEFAULT_ABOUT_QUICK_FACTS_DATA.facts.map((f) => ({ ...f })),
              })
            }
          >
            <RotateCcw size={13} /> Load About Us Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Text Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="about-studio-surface">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head about-studio-zone${activeTab === 'intro' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('intro')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('intro')}
        >
          <h3>{data.heading}</h3>
          <p className="about-studio-lead-p">{data.leadParagraph}</p>
          {data.secondaryParagraph && (
            <p className="about-studio-muted-p">{data.secondaryParagraph}</p>
          )}
        </div>

        <div className="about-studio-4col">
          {data.facts.map((fact, idx) => (
            <button
              key={idx}
              type="button"
              className={`about-studio-fact-card${activeTab === 'facts' && safeIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedFactIdx(idx);
                setActiveTab('facts');
              }}
            >
              <span className="about-studio-fact-icon">
                <AboutIcon name={fact.icon} size={18} />
              </span>
              <span className="about-studio-fact-copy">
                <span className="about-studio-fact-lbl">{fact.label}</span>
                <span className="about-studio-fact-val">{fact.value}</span>
                <span className="about-studio-fact-det">{fact.detail}</span>
              </span>
            </button>
          ))}
        </div>

        <div
          role="button"
          tabIndex={0}
          className={`about-studio-cta-bar about-studio-zone${activeTab === 'cta' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('cta')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('cta')}
        >
          <div className="about-studio-cta-bar-text">
            <Star size={15} fill="#10b981" color="#10b981" />
            <span>
              <strong>{data.ctaPromptStrong}</strong> {data.ctaPromptBody}
            </span>
          </div>
          <div className="about-studio-cta-bar-btns">
            <span className="about-studio-pill-outline">
              <MessageCircle size={14} color="#25D366" /> {data.whatsappLabel}
            </span>
            <span className="about-studio-pill-primary">
              <Mail size={14} /> {data.emailLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        {([
          ['facts', `Fact Cards (${data.facts.length})`],
          ['intro', 'Heading & Intro Copy'],
          ['cta', 'Direct Planning CTA Bar'],
        ] as Array<[QuickFactsTab, string]>).map(([key, label]) => (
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

      {activeTab === 'intro' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Primary Introduction Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.leadParagraph}
              onChange={(e) => update({ leadParagraph: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Secondary Supporting Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.secondaryParagraph}
              onChange={(e) => update({ secondaryParagraph: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'facts' && (
        <div className="about-studio-panel">
          <div className="about-studio-repeat-grid">
            {data.facts.map((fact, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${safeIdx === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedFactIdx(idx)}
              >
                <div className="nht-repeat-item-head">
                  <span>Quick Fact #{idx + 1}</span>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() => update({ facts: data.facts.filter((_, i) => i !== idx) })}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Icon</label>
                    <select
                      value={fact.icon}
                      onChange={(e) => {
                        const next = data.facts.map((f, i) =>
                          i === idx ? { ...f, icon: e.target.value as AboutIconKey } : f
                        );
                        update({ facts: next });
                      }}
                    >
                      {ABOUT_ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Uppercase Label</label>
                    <input
                      value={fact.label}
                      onChange={(e) => {
                        const next = data.facts.map((f, i) =>
                          i === idx ? { ...f, label: e.target.value } : f
                        );
                        update({ facts: next });
                      }}
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Primary Value</label>
                    <input
                      value={fact.value}
                      onChange={(e) => {
                        const next = data.facts.map((f, i) =>
                          i === idx ? { ...f, value: e.target.value } : f
                        );
                        update({ facts: next });
                      }}
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Detail Line</label>
                    <input
                      value={fact.detail}
                      onChange={(e) => {
                        const next = data.facts.map((f, i) =>
                          i === idx ? { ...f, detail: e.target.value } : f
                        );
                        update({ facts: next });
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              update({
                facts: [
                  ...data.facts,
                  { icon: 'shield', label: 'New Fact', value: '', detail: '' },
                ],
              })
            }
          >
            <Plus size={14} /> Add Quick Fact Card
          </button>
        </div>
      )}

      {activeTab === 'cta' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>CTA Bold Lead</label>
              <input
                value={data.ctaPromptStrong}
                onChange={(e) => update({ ctaPromptStrong: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>CTA Message Body</label>
              <input
                value={data.ctaPromptBody}
                onChange={(e) => update({ ctaPromptBody: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>WhatsApp Button Label</label>
              <input
                value={data.whatsappLabel}
                onChange={(e) => update({ whatsappLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>WhatsApp URL</label>
              <input
                value={data.whatsappUrl}
                onChange={(e) => update({ whatsappUrl: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Email Button Label</label>
              <input
                value={data.emailLabel}
                onChange={(e) => update({ emailLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Email Link (mailto:)</label>
              <input
                value={data.emailUrl}
                onChange={(e) => update({ emailUrl: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
