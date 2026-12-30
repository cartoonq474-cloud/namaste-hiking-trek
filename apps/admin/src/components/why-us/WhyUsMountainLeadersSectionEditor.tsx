import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ImagePlus,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_WHY_US_LEADERS_DATA,
  normalizeWhyUsLeadersData,
  resolveWhyUsPreviewUrl,
  serializeWhyUsLeadersContent,
  WhyUsIconKey,
  WhyUsMountainLeadersData,
} from '../../lib/whyUsPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import { WHY_US_ICON_OPTIONS, WhyUsIcon, WhyUsSectionEditorBaseProps } from './WhyUsSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type LeadersTab = 'header' | 'guides';

export function WhyUsMountainLeadersSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: WhyUsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<LeadersTab>('guides');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [pickerGuideIdx, setPickerGuideIdx] = useState<number | null>(null);

  const data = useMemo(
    () => normalizeWhyUsLeadersData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: WhyUsMountainLeadersData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeWhyUsLeadersContent(contentJson, next),
    });
  }

  function update(patch: Partial<WhyUsMountainLeadersData>) {
    commit({ ...data, ...patch });
  }

  function moveGuide(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.guides.length) return;
    const copy = [...data.guides];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ guides: copy });
    setSelectedIdx(target);
  }

  return (
    <div className="home-hero-studio whyus-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 8 · Meet Your Mountain Leaders Spotlight (#our-guides)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#our-guides</code> (<code>.guides-grid</code>) on <code>/why-us</code> — 4-column portrait cards with alpine role badges, trail credentials, specialties footer, and bottom pill CTA linking to <code>/team</code>.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_WHY_US_LEADERS_DATA,
                guides: DEFAULT_WHY_US_LEADERS_DATA.guides.map((g) => ({ ...g })),
              })
            }
          >
            <RotateCcw size={13} /> Load 4 Senior Guides
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Team List
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="about-studio-surface">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head whyus-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3>{data.heading}</h3>
          <p className="about-studio-muted-p">{data.subheading}</p>
        </div>

        <div className="whyus-guides-grid">
          {data.guides.map((g, idx) => (
            <button
              key={idx}
              type="button"
              className={`whyus-guide-card${activeTab === 'guides' && selectedIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedIdx(idx);
                setActiveTab('guides');
              }}
            >
              <div className="whyus-guide-photo">
                {g.photoUrl && (
                  <img src={resolveWhyUsPreviewUrl(g.photoUrl)} alt={g.photoAlt || g.name} />
                )}
              </div>
              <div className="whyus-guide-body">
                <span className="whyus-guide-role">
                  <WhyUsIcon name={g.roleIcon} size={12} />
                  <span>{g.role}</span>
                </span>
                <h4 className="whyus-guide-name">{g.name}</h4>
                <p className="whyus-guide-bio">{g.bio}</p>
                <div className="whyus-guide-spec">
                  <WhyUsIcon name={g.specialtyIcon} size={12} />
                  <span>
                    <strong>Specialties:</strong> {g.specialties}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {data.ctaLabel && (
          <div style={{ textAlign: 'center', marginTop: 18 }}>
            <span
              role="button"
              tabIndex={0}
              className="whyus-cta-pill-preview"
              style={{ cursor: 'pointer' }}
              onClick={() => setActiveTab('header')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
            >
              <span>{data.ctaLabel}</span>
              <ArrowRight size={14} />
            </span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Header &amp; Team CTA Button
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'guides' ? ' active' : ''}`}
          onClick={() => setActiveTab('guides')}
        >
          Featured Mountain Leaders ({data.guides.length})
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Section Subheading</label>
            <RichTextarea
              rows={2}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Bottom CTA Button Label</label>
              <input
                value={data.ctaLabel}
                onChange={(e) => update({ ctaLabel: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Bottom CTA Target URL</label>
              <input
                value={data.ctaUrl}
                onChange={(e) => update({ ctaUrl: e.target.value })}
                placeholder="team"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'guides' && (
        <div className="about-studio-panel">
          <div className="about-studio-repeat-grid">
            {data.guides.map((g, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${selectedIdx === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <div className="nht-repeat-item-head">
                  <span>Leader #{idx + 1}: {g.name || 'Guide'}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveGuide(idx, -1);
                      }}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === data.guides.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveGuide(idx, 1);
                      }}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={data.guides.length <= 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        update({ guides: data.guides.filter((_, i) => i !== idx) });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Full Name</label>
                    <input
                      value={g.name}
                      onChange={(e) =>
                        update({
                          guides: data.guides.map((x, i) =>
                            i === idx ? { ...x, name: e.target.value } : x
                          ),
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Role Title</label>
                    <input
                      value={g.role}
                      onChange={(e) =>
                        update({
                          guides: data.guides.map((x, i) =>
                            i === idx ? { ...x, role: e.target.value } : x
                          ),
                        })
                      }
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label>Guide Portrait Photo</label>
                  <div className="nht-img-field-row">
                    {g.photoUrl && (
                      <img
                        src={resolveWhyUsPreviewUrl(g.photoUrl)}
                        alt={g.name}
                        className="nht-img-preview"
                      />
                    )}
                    <input
                      value={g.photoUrl}
                      style={{ flex: 1 }}
                      onChange={(e) =>
                        update({
                          guides: data.guides.map((x, i) =>
                            i === idx ? { ...x, photoUrl: e.target.value } : x
                          ),
                        })
                      }
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPickerGuideIdx(idx);
                      }}
                    >
                      <ImagePlus size={13} /> Photo
                    </button>
                  </div>
                </div>
                <div className="form-field">
                  <label>Trail Credentials &amp; Bio</label>
                  <RichTextarea
                    rows={2}
                    value={g.bio}
                    onChange={(e) =>
                      update({
                        guides: data.guides.map((x, i) =>
                          i === idx ? { ...x, bio: e.target.value } : x
                        ),
                      })
                    }
                  />
                </div>
                <div className="cms-form-grid">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Specialties</label>
                    <input
                      value={g.specialties}
                      onChange={(e) =>
                        update({
                          guides: data.guides.map((x, i) =>
                            i === idx ? { ...x, specialties: e.target.value } : x
                          ),
                        })
                      }
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Role &amp; Specialty Icons</label>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <select
                        value={g.roleIcon}
                        style={{ flex: 1 }}
                        onChange={(e) =>
                          update({
                            guides: data.guides.map((x, i) =>
                              i === idx ? { ...x, roleIcon: e.target.value as WhyUsIconKey } : x
                            ),
                          })
                        }
                      >
                        {WHY_US_ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <select
                        value={g.specialtyIcon}
                        style={{ flex: 1 }}
                        onChange={(e) =>
                          update({
                            guides: data.guides.map((x, i) =>
                              i === idx
                                ? { ...x, specialtyIcon: e.target.value as WhyUsIconKey }
                                : x
                            ),
                          })
                        }
                      >
                        {WHY_US_ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={() =>
              update({
                guides: [
                  ...data.guides,
                  {
                    name: 'New Mountain Leader',
                    role: 'Licensed Trekking Guide',
                    roleIcon: 'mountain',
                    photoUrl: 'team images/lal-gurunng.avif',
                    photoAlt: 'Mountain Guide',
                    bio: '',
                    specialtyIcon: 'shield_check',
                    specialties: '',
                  },
                ],
              })
            }
          >
            <Plus size={14} /> Add Mountain Leader
          </button>
        </div>
      )}

      {pickerGuideIdx !== null && (
        <MediaPickerModal
          title="Select Guide Portrait Photo"
          onSelect={(item: PickableMedia) => {
            update({
              guides: data.guides.map((g, i) =>
                i === pickerGuideIdx
                  ? { ...g, photoUrl: item.secureUrl, photoAlt: item.altText || g.name }
                  : g
              ),
            });
            setPickerGuideIdx(null);
          }}
          onClose={() => setPickerGuideIdx(null)}
        />
      )}
    </div>
  );
}
