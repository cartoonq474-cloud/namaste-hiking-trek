import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Mail,
  MapPin,
  MessageCircle,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_TERMS_GOVERNING_LAW_DATA,
  normalizeTermsGoverningLawData,
  serializeTermsGoverningLawContent,
  TermsGoverningLawContactData,
} from '../../lib/termsConditionsPresets';
import {
  TERMS_CALLOUT_TONE_OPTIONS,
  TERMS_ICON_OPTIONS,
  TermsIcon,
  type TermsSectionEditorBaseProps,
} from './TermsSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type GoverningTab = 'header' | 'jurisdiction' | 'operations';

export function TermsGoverningLawContactSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TermsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<GoverningTab>('operations');
  const [selectedParaIdx, setSelectedParaIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeTermsGoverningLawData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TermsGoverningLawContactData) {
    onChange({
      heading: next.title,
      subheading: next.paragraphs[0] || null,
      contentJson: serializeTermsGoverningLawContent(contentJson, next),
    });
  }

  function update(patch: Partial<TermsGoverningLawContactData>) {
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
            <span>Section 9 · 7. Governing Law &amp; Operations Contact Card</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the closing <code>.terms-card</code> on <code>/terms-and-conditions</code> — Courthouse icon + H2, Nepal district court jurisdiction clause, and the blue-accented <code>Contact Operations Team</code> callout box with Email, WhatsApp/Phone, and Kathmandu Head Office.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_TERMS_GOVERNING_LAW_DATA,
                paragraphs: [...DEFAULT_TERMS_GOVERNING_LAW_DATA.paragraphs],
              })
            }
          >
            <RotateCcw size={13} /> Load Governing Law Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Contact Block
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
              <h3 className="terms-studio-card-title">
                {data.title || '7. Governing Law & Dispute Resolution'}
              </h3>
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
                className={`terms-studio-para-item${activeTab === 'jurisdiction' && selectedParaIdx === idx ? ' is-selected' : ''}`}
                onClick={() => {
                  setSelectedParaIdx(idx);
                  setActiveTab('jurisdiction');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setSelectedParaIdx(idx);
                    setActiveTab('jurisdiction');
                  }
                }}
              >
                <p className="terms-studio-para">{p}</p>
              </div>
            ))}
          </div>

          {/* Blue Operations Team Contact Box */}
          <div
            role="button"
            tabIndex={0}
            className={`terms-studio-highlight-box tone-${data.contactBoxTone}${activeTab === 'operations' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('operations')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('operations')}
          >
            <strong>{data.contactBoxTitle || 'Contact Operations Team:'}</strong>
            <div className="terms-studio-contact-lines">
              <div className="terms-studio-contact-line">
                <Mail size={14} style={{ color: '#3b82f6', flexShrink: 0 }} />
                <span>{data.emailLabel}</span>
                <span className="terms-studio-contact-email">{data.emailAddress}</span>
              </div>
              <div className="terms-studio-contact-line">
                <MessageCircle size={14} style={{ color: '#10b981', flexShrink: 0 }} />
                <span>{data.phoneLabel}</span>
                <span className="terms-studio-contact-whatsapp">{data.phoneDisplay}</span>
              </div>
              <div className="terms-studio-contact-line">
                <MapPin size={14} style={{ color: '#64748b', flexShrink: 0 }} />
                <span>{data.officeLabel}</span>
                <span>{data.officeAddress}</span>
              </div>
            </div>
          </div>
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
          className={`about-studio-tab${activeTab === 'jurisdiction' ? ' active' : ''}`}
          onClick={() => setActiveTab('jurisdiction')}
        >
          Jurisdiction Clauses ({data.paragraphs.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'operations' ? ' active' : ''}`}
          onClick={() => setActiveTab('operations')}
        >
          Operations Team Contact Box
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
                placeholder="7. Governing Law & Dispute Resolution"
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
                placeholder="governing-law"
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

      {activeTab === 'jurisdiction' && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data.paragraphs.map((p, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${selectedParaIdx === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedParaIdx(idx)}
              >
                <div className="nht-repeat-item-head">
                  <span>Jurisdiction Paragraph #{idx + 1}</span>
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
            <Plus size={14} /> Add Jurisdiction Paragraph
          </button>
        </div>
      )}

      {activeTab === 'operations' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Contact Box Accent Tone</label>
            <div className="terms-studio-tone-row">
              {TERMS_CALLOUT_TONE_OPTIONS.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  className={`terms-studio-tone-btn${data.contactBoxTone === t.value ? ' active' : ''}`}
                  onClick={() => update({ contactBoxTone: t.value })}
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
            <label>Box Heading</label>
            <input
              value={data.contactBoxTitle}
              onChange={(e) => update({ contactBoxTitle: e.target.value })}
              placeholder="Contact Operations Team:"
            />
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Email Label</label>
              <input
                value={data.emailLabel}
                onChange={(e) => update({ emailLabel: e.target.value })}
                placeholder="Email:"
              />
            </div>
            <div className="form-field">
              <label>Operations Email Address</label>
              <input
                type="email"
                value={data.emailAddress}
                onChange={(e) => update({ emailAddress: e.target.value })}
                placeholder="info@namastehikingtrek.com"
              />
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Phone / WhatsApp Label</label>
              <input
                value={data.phoneLabel}
                onChange={(e) => update({ phoneLabel: e.target.value })}
                placeholder="WhatsApp / Phone:"
              />
            </div>
            <div className="form-field">
              <label>Display Phone Number</label>
              <input
                value={data.phoneDisplay}
                onChange={(e) => update({ phoneDisplay: e.target.value })}
                placeholder="+977 984-9009919"
              />
            </div>
          </div>

          <div className="form-field">
            <label>WhatsApp / Call Action URL</label>
            <input
              value={data.phoneUrl}
              onChange={(e) => update({ phoneUrl: e.target.value })}
              placeholder="https://wa.me/9779849009919"
            />
          </div>

          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Head Office Label</label>
              <input
                value={data.officeLabel}
                onChange={(e) => update({ officeLabel: e.target.value })}
                placeholder="Head Office:"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Kathmandu Office Address</label>
              <input
                value={data.officeAddress}
                onChange={(e) => update({ officeAddress: e.target.value })}
                placeholder="Ekata Basti Marg, Nayabazar (KMC-16), Kathmandu, Nepal"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
