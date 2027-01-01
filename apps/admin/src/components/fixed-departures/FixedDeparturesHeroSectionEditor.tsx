import { useMemo, useState } from 'react';
import { Calendar, Plus, RotateCcw, ShieldCheck, Sparkles, Star, Trash2, Users } from 'lucide-react';
import {
  DEFAULT_FIXED_DEPARTURES_HERO_DATA,
  FixedDeparturesHeroData,
  FixedDeparturesTrustIcon,
  normalizeFixedDeparturesHeroData,
  serializeFixedDeparturesHeroContent,
} from '../../lib/fixedDeparturesPresets';
import { RichTextarea } from '../ui/RichTextEditor';

export interface FixedDeparturesSectionEditorBaseProps {
  heading: string | null;
  subheading: string | null;
  contentJson: Record<string, unknown>;
  onChange: (patch: {
    heading?: string | null;
    subheading?: string | null;
    contentJson?: Record<string, unknown>;
  }) => void;
  allowModeSwitch?: boolean;
  onSwitchToStandard?: () => void;
}

type HeroTab = 'copy' | 'trust' | 'shortcuts';

function TrustIcon({ icon }: { icon: FixedDeparturesTrustIcon }) {
  if (icon === 'users') return <Users size={13} />;
  if (icon === 'calendar') return <Calendar size={13} />;
  if (icon === 'star') return <Star size={13} fill="currentColor" />;
  return <ShieldCheck size={13} />;
}

export function FixedDeparturesHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: FixedDeparturesSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');

  const data = useMemo(
    () => normalizeFixedDeparturesHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: FixedDeparturesHeroData) {
    onChange({
      heading: next.title,
      subheading: next.subtitle || null,
      contentJson: serializeFixedDeparturesHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<FixedDeparturesHeroData>) {
    commit({ ...data, ...patch });
  }

  function updateTrust(idx: number, patch: Partial<{ icon: FixedDeparturesTrustIcon; label: string }>) {
    update({
      trustItems: data.trustItems.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    });
  }

  function addTrust() {
    update({
      trustItems: [...data.trustItems, { icon: 'shield', label: 'Licensed Local Guides' }],
    });
  }

  function removeTrust(idx: number) {
    update({
      trustItems: data.trustItems.filter((_, i) => i !== idx),
    });
  }

  return (
    <div className="home-hero-studio blogs-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Fixed Departures Hero Banner</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section.fd-hero</code> on <code>fixed-departures.html</code> — dark alpine gradient header, live schedule badge, H1 headline, trust highlights, and quick trek filter pills.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_FIXED_DEPARTURES_HERO_DATA,
                trustItems: DEFAULT_FIXED_DEPARTURES_HERO_DATA.trustItems.map((t) => ({ ...t })),
              })
            }
          >
            <RotateCcw size={13} /> Load Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Hero Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div
        className="blogs-studio-hero-canvas"
        style={{
          background: 'linear-gradient(135deg, #071d36 0%, #0c2b4e 55%, #064e3b 100%)',
          textAlign: 'left',
          padding: '28px 32px',
        }}
      >
        <div style={{ maxWidth: 820 }}>
          <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginBottom: 10 }}>
            {data.breadcrumbHomeLabel} › <strong style={{ color: '#e2e8f0' }}>{data.breadcrumbCurrent}</strong>
          </div>
          {data.eyebrow && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '4px 12px',
                borderRadius: 999,
                background: 'rgba(16, 185, 129, 0.16)',
                border: '1px solid rgba(110, 231, 183, 0.35)',
                color: '#6ee7b7',
                fontSize: '0.76rem',
                fontWeight: 700,
                marginBottom: 12,
              }}
            >
              ● {data.eyebrow}
            </span>
          )}
          <div
            role="button"
            tabIndex={0}
            className={`about-studio-zone about-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
            style={{ padding: 6, marginBottom: 10 }}
            onClick={() => setActiveTab('copy')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
          >
            <h3 style={{ margin: '0 0 8px', fontSize: '1.65rem', fontWeight: 800, color: '#fff' }}>
              {data.title}
            </h3>
            <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.9rem', lineHeight: 1.55 }}>
              {data.subtitle}
            </p>
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`about-studio-zone about-studio-zone--dark${activeTab === 'trust' ? ' is-active' : ''}`}
            style={{ display: 'flex', flexWrap: 'wrap', gap: 14, padding: 6, marginBottom: data.showPopularBar ? 12 : 0 }}
            onClick={() => setActiveTab('trust')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('trust')}
          >
            {data.trustItems.map((it, idx) => (
              <span
                key={idx}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: '#e2e8f0',
                }}
              >
                <span style={{ color: '#34d399', display: 'inline-flex' }}>
                  <TrustIcon icon={it.icon} />
                </span>
                {it.label}
              </span>
            ))}
          </div>

          {data.showPopularBar && (
            <div
              role="button"
              tabIndex={0}
              className={`about-studio-zone about-studio-zone--dark${activeTab === 'shortcuts' ? ' is-active' : ''}`}
              style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: '10px 6px 4px', borderTop: '1px solid rgba(255,255,255,0.12)' }}
              onClick={() => setActiveTab('shortcuts')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('shortcuts')}
            >
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8' }}>{data.popularLabel}</span>
              {['All Departures', 'Everest Base Camp', 'Annapurna Base Camp', 'Manaslu Circuit'].map((pill) => (
                <span
                  key={pill}
                  style={{
                    fontSize: '0.72rem',
                    padding: '4px 10px',
                    borderRadius: 999,
                    background: pill === 'All Departures' ? '#059669' : 'rgba(255,255,255,0.1)',
                    color: '#fff',
                  }}
                >
                  {pill}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['copy', 'Headline & Eyebrow'],
            ['trust', `Trust Row (${data.trustItems.length})`],
            ['shortcuts', 'Breadcrumb & Popular Bar'],
          ] as Array<[HeroTab, string]>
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

      {activeTab === 'copy' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Schedule Eyebrow Pill</label>
              <input
                type="text"
                value={data.eyebrow}
                onChange={(e) => update({ eyebrow: e.target.value })}
                placeholder="Live 2027–2028 Group Schedule"
              />
            </div>
            <div className="form-field">
              <label>Page H1 Title</label>
              <input
                type="text"
                value={data.title}
                onChange={(e) => update({ title: e.target.value })}
                placeholder="Fixed Departure Treks in Nepal"
              />
            </div>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Hero Subtitle</label>
            <RichTextarea
              value={data.subtitle}
              onChange={(e) => update({ subtitle: e.target.value })}
              rows={3}
              placeholder="Explain guaranteed dates, seat availability, and 24-hour free holds..."
            />
          </div>
        </div>
      )}

      {activeTab === 'trust' && (
        <div className="about-studio-panel">
          <div style={{ display: 'grid', gap: 12 }}>
            {data.trustItems.map((item, idx) => (
              <div key={idx} className="nht-repeat-item">
                <div className="nht-repeat-item-head">
                  <span>Trust Badge #{idx + 1}</span>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Remove trust item"
                    onClick={() => removeTrust(idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Icon</label>
                    <select
                      value={item.icon}
                      onChange={(e) => updateTrust(idx, { icon: e.target.value as FixedDeparturesTrustIcon })}
                    >
                      <option value="shield">Shield Check (Guaranteed)</option>
                      <option value="users">Users (Small Groups)</option>
                      <option value="calendar">Calendar (24h Hold / Dates)</option>
                      <option value="star">Star (Rating)</option>
                    </select>
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Trust Label</label>
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => updateTrust(idx, { label: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addTrust}>
              <Plus size={14} /> Add Trust Item
            </button>
          </div>
        </div>
      )}

      {activeTab === 'shortcuts' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Breadcrumb Current Label</label>
              <input
                type="text"
                value={data.breadcrumbCurrent}
                onChange={(e) => update({ breadcrumbCurrent: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Popular Shortcuts Prefix Label</label>
              <input
                type="text"
                value={data.popularLabel}
                onChange={(e) => update({ popularLabel: e.target.value })}
              />
            </div>
          </div>
          <label className="about-studio-check">
            <input
              type="checkbox"
              checked={data.showPopularBar}
              onChange={(e) => update({ showPopularBar: e.target.checked })}
            />
            <span>Show Popular Trek Quick Filter Pills in Hero</span>
          </label>
        </div>
      )}
    </div>
  );
}
