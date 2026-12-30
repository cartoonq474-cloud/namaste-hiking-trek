import { useMemo, useState } from 'react';
import { ArrowRight, Plus, RotateCcw, Sparkles, Star, Trash2, TrendingUp, Users } from 'lucide-react';
import {
  AboutAccentTone,
  AboutIconKey,
  AboutRoutesExplorerData,
  DEFAULT_ABOUT_ROUTES_DATA,
  normalizeAboutRoutesData,
  serializeAboutRoutesContent,
} from '../../lib/aboutUsPresets';
import {
  ABOUT_ICON_OPTIONS,
  ABOUT_TONE_STYLES,
  AboutIcon,
  AboutSectionEditorBaseProps,
} from './AboutSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type RoutesTab = 'tiers' | 'regions' | 'header';

export function AboutRoutesExplorerSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: AboutSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<RoutesTab>('tiers');
  const [selectedTierIdx, setSelectedTierIdx] = useState(0);

  const data = useMemo(
    () => normalizeAboutRoutesData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: AboutRoutesExplorerData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeAboutRoutesContent(contentJson, next),
    });
  }

  function update(patch: Partial<AboutRoutesExplorerData>) {
    commit({ ...data, ...patch });
  }

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 6 · Journey Suitability Tiers &amp; 6 Regions Explorer Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#routes</code> on <code>about-us.html</code> — 3 trek difficulty tier cards (with Most Popular highlight &amp; elevation range) plus the 6-Region Explorer panel and group planning note.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_ABOUT_ROUTES_DATA,
                tiers: DEFAULT_ABOUT_ROUTES_DATA.tiers.map((t) => ({
                  ...t,
                  bullets: [...t.bullets],
                })),
                regions: DEFAULT_ABOUT_ROUTES_DATA.regions.map((r) => ({ ...r })),
              })
            }
          >
            <RotateCcw size={13} /> Load About Us Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Feature Grid
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="about-studio-surface">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3>{data.heading}</h3>
          <p className="about-studio-muted-p">{data.subheading}</p>
        </div>

        <div className="about-studio-3col">
          {data.tiers.map((tier, idx) => {
            const tone = ABOUT_TONE_STYLES[tier.tone] || ABOUT_TONE_STYLES.emerald;
            return (
              <button
                key={idx}
                type="button"
                className={`about-studio-tier-card${tier.featured ? ' is-featured' : ''}${activeTab === 'tiers' && selectedTierIdx === idx ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedTierIdx(idx);
                  setActiveTab('tiers');
                }}
              >
                {tier.featured && tier.featuredBadge && (
                  <span className="about-studio-tier-pop">
                    <Star size={10} fill="currentColor" /> {tier.featuredBadge}
                  </span>
                )}
                <span
                  className="about-studio-pillar-icon"
                  style={{ background: tone.bg, color: tone.color }}
                >
                  <AboutIcon name={tier.icon} size={18} />
                </span>
                <div className="about-studio-tier-badge" style={{ color: tone.color }}>
                  {tier.tierBadge}
                </div>
                <h4>{tier.title}</h4>
                <div className="about-studio-tier-elev">
                  <TrendingUp size={13} color={tone.color} /> {tier.elevation}
                </div>
                <p>{tier.description}</p>
                <ul className="about-studio-mini-list">
                  {tier.bullets.map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ul>
                <span className="about-studio-pill-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  {tier.ctaLabel} <ArrowRight size={13} />
                </span>
              </button>
            );
          })}
        </div>

        {/* Regions Panel Preview */}
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-regions-box about-studio-zone${activeTab === 'regions' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('regions')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('regions')}
        >
          <h4 className="about-studio-regions-title">{data.regionsHeading}</h4>
          <div className="about-studio-3col">
            {data.regions.map((r, idx) => {
              const tone = ABOUT_TONE_STYLES[r.tone] || ABOUT_TONE_STYLES.emerald;
              return (
                <div key={idx} className="about-studio-region-row">
                  <span
                    className="about-studio-region-icon"
                    style={{ background: tone.bg, color: tone.color }}
                  >
                    <AboutIcon name={r.icon} size={16} />
                  </span>
                  <div>
                    <strong>{r.name}:</strong>
                    <div className="about-studio-region-sum">{r.summary}</div>
                  </div>
                </div>
              );
            })}
          </div>
          {data.groupNote && (
            <div className="about-studio-group-note">
              <Users size={14} color="#059669" /> <em>{data.groupNote}</em>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        {([
          ['tiers', `Suitability Tiers (${data.tiers.length})`],
          ['regions', `Regions Explorer (${data.regions.length})`],
          ['header', 'Header & Intro'],
        ] as Array<[RoutesTab, string]>).map(([key, label]) => (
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

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Lead Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'tiers' && (
        <div className="about-studio-panel">
          {data.tiers.map((tier, idx) => (
            <div
              key={idx}
              className={`nht-repeat-item${selectedTierIdx === idx ? ' is-selected-card' : ''}`}
              onClick={() => setSelectedTierIdx(idx)}
            >
              <div className="nht-repeat-item-head">
                <span>
                  Tier #{idx + 1} · {tier.title}
                </span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() => update({ tiers: data.tiers.filter((_, i) => i !== idx) })}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Tier Badge</label>
                  <input
                    value={tier.tierBadge}
                    onChange={(e) =>
                      update({
                        tiers: data.tiers.map((t, i) =>
                          i === idx ? { ...t, tierBadge: e.target.value } : t
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Tier Title</label>
                  <input
                    value={tier.title}
                    onChange={(e) =>
                      update({
                        tiers: data.tiers.map((t, i) =>
                          i === idx ? { ...t, title: e.target.value } : t
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Elevation Range</label>
                  <input
                    value={tier.elevation}
                    onChange={(e) =>
                      update({
                        tiers: data.tiers.map((t, i) =>
                          i === idx ? { ...t, elevation: e.target.value } : t
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Icon &amp; Accent Tone</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <select
                      value={tier.icon}
                      onChange={(e) =>
                        update({
                          tiers: data.tiers.map((t, i) =>
                            i === idx ? { ...t, icon: e.target.value as AboutIconKey } : t
                          ),
                        })
                      }
                    >
                      {ABOUT_ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <select
                      value={tier.tone}
                      onChange={(e) =>
                        update({
                          tiers: data.tiers.map((t, i) =>
                            i === idx ? { ...t, tone: e.target.value as AboutAccentTone } : t
                          ),
                        })
                      }
                    >
                      <option value="emerald">Emerald</option>
                      <option value="amber">Amber</option>
                      <option value="alpine">Alpine Blue</option>
                      <option value="navy">Navy</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="form-field">
                <label>Summary</label>
                <RichTextarea
                  rows={2}
                  value={tier.description}
                  onChange={(e) =>
                    update({
                      tiers: data.tiers.map((t, i) =>
                        i === idx ? { ...t, description: e.target.value } : t
                      ),
                    })
                  }
                />
              </div>
              <div className="form-field">
                <label>Feature Bullets (one per line)</label>
                <textarea
                  rows={3}
                  value={tier.bullets.join('\n')}
                  onChange={(e) =>
                    update({
                      tiers: data.tiers.map((t, i) =>
                        i === idx
                          ? {
                              ...t,
                              bullets: e.target.value
                                .split('\n')
                                .map((l) => l.trim())
                                .filter(Boolean),
                            }
                          : t
                      ),
                    })
                  }
                />
              </div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>CTA Button Text</label>
                  <input
                    value={tier.ctaLabel}
                    onChange={(e) =>
                      update({
                        tiers: data.tiers.map((t, i) =>
                          i === idx ? { ...t, ctaLabel: e.target.value } : t
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>CTA Link URL</label>
                  <input
                    value={tier.ctaUrl}
                    onChange={(e) =>
                      update({
                        tiers: data.tiers.map((t, i) =>
                          i === idx ? { ...t, ctaUrl: e.target.value } : t
                        ),
                      })
                    }
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <label className="about-studio-check">
                  <input
                    type="checkbox"
                    checked={tier.featured}
                    onChange={(e) =>
                      update({
                        tiers: data.tiers.map((t, i) =>
                          i === idx
                            ? {
                                ...t,
                                featured: e.target.checked,
                                featuredBadge:
                                  e.target.checked && !t.featuredBadge
                                    ? 'Most Popular'
                                    : t.featuredBadge,
                              }
                            : t
                        ),
                      })
                    }
                  />
                  <span>Highlight card with emerald border &amp; badge</span>
                </label>
                {tier.featured && (
                  <input
                    style={{ maxWidth: 180 }}
                    value={tier.featuredBadge}
                    onChange={(e) =>
                      update({
                        tiers: data.tiers.map((t, i) =>
                          i === idx ? { ...t, featuredBadge: e.target.value } : t
                        ),
                      })
                    }
                    placeholder="Most Popular"
                  />
                )}
              </div>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              update({
                tiers: [
                  ...data.tiers,
                  {
                    icon: 'mountain',
                    tone: 'emerald',
                    tierBadge: 'Tier 4',
                    title: 'Custom Expedition',
                    elevation: 'Custom Elevation',
                    description: '',
                    bullets: ['Tailored itinerary'],
                    ctaLabel: 'Explore Route',
                    ctaUrl: 'custom-plan',
                    featured: false,
                    featuredBadge: '',
                  },
                ],
              })
            }
          >
            <Plus size={14} /> Add Suitability Tier
          </button>
        </div>
      )}

      {activeTab === 'regions' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Regions Panel Heading</label>
            <input
              value={data.regionsHeading}
              onChange={(e) => update({ regionsHeading: e.target.value })}
            />
          </div>
          <div className="about-studio-repeat-grid">
            {data.regions.map((reg, idx) => (
              <div key={idx} className="nht-repeat-item">
                <div className="nht-repeat-item-head">
                  <span>Region #{idx + 1}</span>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() => update({ regions: data.regions.filter((_, i) => i !== idx) })}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Region Name</label>
                    <input
                      value={reg.name}
                      onChange={(e) =>
                        update({
                          regions: data.regions.map((r, i) =>
                            i === idx ? { ...r, name: e.target.value } : r
                          ),
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Icon &amp; Tone</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <select
                        value={reg.icon}
                        onChange={(e) =>
                          update({
                            regions: data.regions.map((r, i) =>
                              i === idx ? { ...r, icon: e.target.value as AboutIconKey } : r
                            ),
                          })
                        }
                      >
                        {ABOUT_ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <select
                        value={reg.tone}
                        onChange={(e) =>
                          update({
                            regions: data.regions.map((r, i) =>
                              i === idx ? { ...r, tone: e.target.value as AboutAccentTone } : r
                            ),
                          })
                        }
                      >
                        <option value="alpine">Alpine</option>
                        <option value="emerald">Emerald</option>
                        <option value="amber">Amber</option>
                        <option value="navy">Navy</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Routes Summary</label>
                  <input
                    value={reg.summary}
                    onChange={(e) =>
                      update({
                        regions: data.regions.map((r, i) =>
                          i === idx ? { ...r, summary: e.target.value } : r
                        ),
                      })
                    }
                  />
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                update({
                  regions: [
                    ...data.regions,
                    { icon: 'map', tone: 'emerald', name: 'New Region', summary: '' },
                  ],
                })
              }
            >
              <Plus size={14} /> Add Region
            </button>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Footer Group-Planning Note (Italic)</label>
            <RichTextarea
              rows={2}
              value={data.groupNote}
              onChange={(e) => update({ groupNote: e.target.value })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
