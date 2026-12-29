import { useMemo, useState } from 'react';
import { Mail, MessageCircle, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  CustomPlanJourneyGuideData,
  DEFAULT_CUSTOM_PLAN_JOURNEY_GUIDE_DATA,
  normalizeCustomPlanJourneyGuideData,
  serializeCustomPlanJourneyGuideContent,
} from '../../lib/customPlanPresets';
import type { CustomPlanSectionEditorBaseProps } from './CustomPlanHeroSectionEditor';

type GuideTab = 'steps' | 'helper' | 'visuals';

export function CustomPlanJourneyGuideSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CustomPlanSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<GuideTab>('steps');

  const data = useMemo(
    () => normalizeCustomPlanJourneyGuideData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: CustomPlanJourneyGuideData) {
    onChange({
      heading: next.title,
      subheading: [next.helperLine1, next.helperLine2].filter(Boolean).join(' '),
      contentJson: serializeCustomPlanJourneyGuideContent(contentJson, next),
    });
  }

  function update(patch: Partial<CustomPlanJourneyGuideData>) {
    commit({ ...data, ...patch });
  }

  return (
    <div className="home-hero-studio cp-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · Right Column — &ldquo;Let&rsquo;s plan your journey&rdquo; Guide Card</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>aside.inquiry-guide-card</code> on <code>custom-plan.html</code> — soft
            ice-blue gradient card with teal underline, circular numbered planning steps, horizontal
            divider, centered helper prompt, and bottom misty mountain &amp; pine-forest silhouette
            artwork. Click any preview zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_CUSTOM_PLAN_JOURNEY_GUIDE_DATA,
                steps: DEFAULT_CUSTOM_PLAN_JOURNEY_GUIDE_DATA.steps.map((s) => ({ ...s })),
              })
            }
          >
            <RotateCcw size={13} /> Load Custom Plan Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Steps Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring aside.inquiry-guide-card */}
      <div className="cp-guide-stage">
        <aside className={`cp-guide-card${data.cardTheme === 'alpine_white' ? ' is-white' : ''}`}>
          <div
            role="button"
            tabIndex={0}
            className={`cp-studio-zone${activeTab === 'steps' ? ' is-active' : ''}`}
            style={{ padding: 8, margin: -8 }}
            onClick={() => setActiveTab('steps')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('steps')}
          >
            <h3 className="cp-guide-title">{data.title}</h3>
            {data.showAccentUnderline && <div className="cp-guide-underline" />}

            <ol className="cp-guide-steps">
              {data.steps.map((step, idx) => (
                <li key={idx} className="cp-guide-step">
                  <span className="cp-guide-badge">{step.marker || idx + 1}</span>
                  <span>{step.text}</span>
                </li>
              ))}
            </ol>
          </div>

          {data.showDivider && <div className="cp-guide-divider" />}

          <div
            role="button"
            tabIndex={0}
            className={`cp-guide-helper cp-studio-zone${activeTab === 'helper' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('helper')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('helper')}
          >
            <div>{data.helperLine1}</div>
            {data.helperLine2 && <div>{data.helperLine2}</div>}
            {data.showQuickContacts && (
              <div className="cp-guide-quick-links">
                {data.whatsappLabel && (
                  <span className="cp-guide-quick-pill">
                    <MessageCircle size={12} /> {data.whatsappLabel}
                  </span>
                )}
                {data.emailLabel && (
                  <span className="cp-guide-quick-pill">
                    <Mail size={12} /> {data.emailLabel}
                  </span>
                )}
              </div>
            )}
          </div>

          {data.showMountainArtwork && (
            <div className="cp-guide-artwork" aria-hidden="true">
              <svg viewBox="0 0 400 180" preserveAspectRatio="none" fill="none">
                <defs>
                  <linearGradient id="cpMtnBack" x1="200" y1="40" x2="200" y2="180" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#9EBBD1" stopOpacity="0.62" />
                    <stop offset="100%" stopColor="#C6DCEB" stopOpacity="0.18" />
                  </linearGradient>
                  <linearGradient id="cpMtnMid" x1="200" y1="75" x2="200" y2="180" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#89AAC4" stopOpacity="0.58" />
                    <stop offset="100%" stopColor="#BBD3E5" stopOpacity="0.28" />
                  </linearGradient>
                </defs>
                <path
                  d="M-10 142L45 92L92 126L154 58L208 110L272 44L334 102L380 68L410 98V180H-10V142Z"
                  fill="url(#cpMtnBack)"
                />
                <path
                  d="M154 58L182 104L154 92L134 106L154 58Z"
                  fill="#FFFFFF"
                  fillOpacity="0.55"
                />
                <path
                  d="M272 44L304 96L274 82L250 96L272 44Z"
                  fill="#FFFFFF"
                  fillOpacity="0.6"
                />
                <path
                  d="M-10 156L54 118L118 148L188 108L254 144L324 100L410 142V180H-10V156Z"
                  fill="url(#cpMtnMid)"
                />
                <path
                  d="M0 180V162L12 142L24 162L36 132L48 160L58 144L70 164L84 128L98 162L112 146L124 166L138 138L152 166L168 152L180 170L202 158L224 170L248 150L264 166L278 140L292 164L308 134L324 162L338 144L352 164L368 126L384 160L400 142V180H0Z"
                  fill="#7D9FB9"
                  fillOpacity="0.52"
                />
              </svg>
            </div>
          )}
        </aside>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['steps', `Heading & Steps (${data.steps.length})`],
            ['helper', 'Helper Callout & Quick Links'],
            ['visuals', 'Card Theme & Mountain Artwork'],
          ] as Array<[GuideTab, string]>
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

      {activeTab === 'steps' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Guide Card Heading</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Let’s plan your journey"
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.showAccentUnderline}
                onChange={(e) => update({ showAccentUnderline: e.target.checked })}
              />
              <span>Show alpine-teal short underline bar below title</span>
            </label>
          </div>

          <div className="about-studio-repeat-grid">
            {data.steps.map((step, idx) => (
              <div key={idx} className="nht-repeat-item">
                <div className="nht-repeat-item-head">
                  <span>Step #{idx + 1}</span>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() =>
                      update({ steps: data.steps.filter((_, i) => i !== idx) })
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Badge Number / Marker</label>
                    <input
                      value={step.marker}
                      onChange={(e) => {
                        const next = data.steps.map((s, i) =>
                          i === idx ? { ...s, marker: e.target.value } : s
                        );
                        update({ steps: next });
                      }}
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Step Text</label>
                    <input
                      value={step.text}
                      onChange={(e) => {
                        const next = data.steps.map((s, i) =>
                          i === idx ? { ...s, text: e.target.value } : s
                        );
                        update({ steps: next });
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
                steps: [
                  ...data.steps,
                  { marker: String(data.steps.length + 1), text: 'Confirm dates & permits' },
                ],
              })
            }
          >
            <Plus size={14} /> Add Journey Step
          </button>
        </div>
      )}

      {activeTab === 'helper' && (
        <div className="about-studio-panel">
          <div style={{ marginBottom: 12 }}>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.showDivider}
                onChange={(e) => update({ showDivider: e.target.checked })}
              />
              <span>Show subtle ice-blue divider above helper text</span>
            </label>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Helper Prompt — Line 1</label>
              <input
                value={data.helperLine1}
                onChange={(e) => update({ helperLine1: e.target.value })}
                placeholder="Need help choosing a trek?"
              />
            </div>
            <div className="form-field">
              <label>Helper Prompt — Line 2</label>
              <input
                value={data.helperLine2}
                onChange={(e) => update({ helperLine2: e.target.value })}
                placeholder="Our team can guide you."
              />
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.showQuickContacts}
                onChange={(e) => update({ showQuickContacts: e.target.checked })}
              />
              <span>Show optional quick WhatsApp &amp; Email contact pills below helper text</span>
            </label>
          </div>

          {data.showQuickContacts && (
            <div className="cms-form-grid">
              <div className="form-field">
                <label>WhatsApp Pill Label</label>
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
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Email Pill Label</label>
                <input
                  value={data.emailLabel}
                  onChange={(e) => update({ emailLabel: e.target.value })}
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Email URL</label>
                <input
                  value={data.emailUrl}
                  onChange={(e) => update({ emailUrl: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'visuals' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Card Surface Palette</label>
            <select
              value={data.cardTheme}
              onChange={(e) =>
                update({
                  cardTheme: e.target.value === 'alpine_white' ? 'alpine_white' : 'ice_blue',
                })
              }
            >
              <option value="ice_blue">Ice-Blue Alpine Gradient (Live custom-plan.html default)</option>
              <option value="alpine_white">Clean Alpine White</option>
            </select>
          </div>
          <label className="about-studio-check">
            <input
              type="checkbox"
              checked={data.showMountainArtwork}
              onChange={(e) => update({ showMountainArtwork: e.target.checked })}
            />
            <span>Render misty Himalayan peaks &amp; layered pine silhouette SVG at card bottom</span>
          </label>
        </div>
      )}
    </div>
  );
}
