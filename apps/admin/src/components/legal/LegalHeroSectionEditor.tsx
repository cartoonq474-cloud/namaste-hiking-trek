import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_LEGAL_HERO_DATA,
  LegalHeroData,
  normalizeLegalHeroData,
  serializeLegalHeroContent,
} from '../../lib/legalDocumentsPresets';
import type { LegalSectionEditorBaseProps } from './LegalSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'trust';

export function LegalHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: LegalSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [selectedCardIdx, setSelectedCardIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeLegalHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: LegalHeroData) {
    onChange({
      heading: next.title,
      subheading: next.description,
      contentJson: serializeLegalHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<LegalHeroData>) {
    commit({ ...data, ...patch });
  }

  function moveCard(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.trustCards.length) return;
    const copy = [...data.trustCards];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ trustCards: copy });
    setSelectedCardIdx(target);
  }

  return (
    <div className="home-hero-studio legal-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Legal Hero &amp; 4-Card Glassmorphic Trust Strip</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.legal-hero-section</code> on <code>/legal-documents</code> — radial midnight-navy backdrop with emerald dot grid, centered display H1, statutory overview lead, and 4 frosted glass trust metric cards. Click any preview zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_LEGAL_HERO_DATA,
                trustCards: DEFAULT_LEGAL_HERO_DATA.trustCards.map((c) => ({ ...c })),
              })
            }
          >
            <RotateCcw size={13} /> Load Legal Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Hero Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="legal-studio-hero-canvas">
        <div
          role="button"
          tabIndex={0}
          className={`legal-studio-hero-head legal-studio-zone legal-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('copy')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
        >
          {data.showEyebrowPill && data.eyebrowPill.trim() && (
            <div className="legal-studio-hero-pill">
              <ShieldCheck size={13} />
              <span>{data.eyebrowPill}</span>
            </div>
          )}
          <h3 className="legal-studio-hero-title">{data.title}</h3>
          <p className="legal-studio-hero-desc">{data.description}</p>
        </div>

        <div className="legal-studio-trust-strip">
          {data.trustCards.map((card, idx) => (
            <button
              key={idx}
              type="button"
              className={`legal-studio-trust-card${activeTab === 'trust' && selectedCardIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedCardIdx(idx);
                setActiveTab('trust');
              }}
            >
              <span className="legal-studio-trust-number">{card.value || 'Metric'}</span>
              <span className="legal-studio-trust-label">{card.label || 'Subtitle'}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'copy' ? ' active' : ''}`}
          onClick={() => setActiveTab('copy')}
        >
          Headline &amp; Statutory Overview
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'trust' ? ' active' : ''}`}
          onClick={() => setActiveTab('trust')}
        >
          Trust Metric Strip ({data.trustCards.length})
        </button>
      </div>

      {activeTab === 'copy' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Hero H1 Title</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Official Legal Documents & Accreditations"
            />
          </div>
          <div className="form-field">
            <label>Hero Lead Description</label>
            <RichTextarea
              rows={3}
              value={data.description}
              onChange={(e) => update({ description: e.target.value })}
            />
          </div>
          <div className="cms-form-grid" style={{ alignItems: 'center' }}>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.showEyebrowPill}
                onChange={(e) => update({ showEyebrowPill: e.target.checked })}
              />
              <span>Show optional emerald eyebrow pill above H1 (<code>.legal-hero-pill</code>)</span>
            </label>
            {data.showEyebrowPill && (
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Eyebrow Pill Text</label>
                <input
                  value={data.eyebrowPill}
                  onChange={(e) => update({ eyebrowPill: e.target.value })}
                  placeholder="Government Authorized · Nepal"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'trust' && (
        <div className="about-studio-panel">
          <div className="about-studio-repeat-grid">
            {data.trustCards.map((card, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${selectedCardIdx === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedCardIdx(idx)}
              >
                <div className="nht-repeat-item-head">
                  <span>Trust Card #{idx + 1}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveCard(idx, -1);
                      }}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === data.trustCards.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveCard(idx, 1);
                      }}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        update({ trustCards: data.trustCards.filter((_, i) => i !== idx) });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="form-field">
                  <label>Emerald Highlight Title</label>
                  <input
                    value={card.value}
                    placeholder="e.g. DoT Licensed"
                    onChange={(e) =>
                      update({
                        trustCards: data.trustCards.map((c, i) =>
                          i === idx ? { ...c, value: e.target.value } : c
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Uppercase Authority Subtitle</label>
                  <input
                    value={card.label}
                    placeholder="e.g. Ministry of Tourism Operating License"
                    onChange={(e) =>
                      update({
                        trustCards: data.trustCards.map((c, i) =>
                          i === idx ? { ...c, label: e.target.value } : c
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
            onClick={() => {
              const next = [...data.trustCards, { value: 'Verified', label: 'New Statutory Authority' }];
              update({ trustCards: next });
              setSelectedCardIdx(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Trust Card
          </button>
        </div>
      )}
    </div>
  );
}
