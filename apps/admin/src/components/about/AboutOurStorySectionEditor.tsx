import { useMemo, useState } from 'react';
import { ImagePlus, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  AboutOurStoryData,
  DEFAULT_ABOUT_OUR_STORY_DATA,
  normalizeAboutOurStoryData,
  resolveAboutPreviewUrl,
  serializeAboutOurStoryContent,
} from '../../lib/aboutUsPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { AboutSectionEditorBaseProps } from './AboutSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type StoryTab = 'narrative' | 'photo' | 'timeline';

export function AboutOurStorySectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: AboutSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<StoryTab>('narrative');
  const [showPicker, setShowPicker] = useState(false);

  const data = useMemo(
    () => normalizeAboutOurStoryData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: AboutOurStoryData) {
    onChange({
      heading: next.heading,
      subheading: null,
      contentJson: serializeAboutOurStoryContent(contentJson, next),
    });
  }

  function update(patch: Partial<AboutOurStoryData>) {
    commit({ ...data, ...patch });
  }

  const photoUrl = resolveAboutPreviewUrl(data.photoUrl);

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · Our Story &amp; Milestones Timeline Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#our-story</code> on <code>about-us.html</code> — 50/50 narrative split with emerald mission quote and founder trail photo, followed by the 2016–2025 Company Milestones vertical timeline card.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_ABOUT_OUR_STORY_DATA,
                paragraphs: [...DEFAULT_ABOUT_OUR_STORY_DATA.paragraphs],
                milestones: DEFAULT_ABOUT_OUR_STORY_DATA.milestones.map((m) => ({ ...m })),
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
        <div className="about-studio-split">
          <div
            role="button"
            tabIndex={0}
            className={`about-studio-zone${activeTab === 'narrative' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('narrative')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('narrative')}
          >
            <h3 className="about-studio-left-h3">{data.heading}</h3>
            {data.paragraphs.slice(0, 3).map((p, idx) => (
              <p key={idx} className="about-studio-body-p">
                {p}
              </p>
            ))}
            {data.paragraphs.length > 3 && (
              <div className="about-studio-more-pill">
                +{data.paragraphs.length - 3} more paragraph(s)
              </div>
            )}
            {data.missionQuote && (
              <blockquote className="about-studio-quote">{data.missionQuote}</blockquote>
            )}
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`about-studio-story-photo about-studio-zone${activeTab === 'photo' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('photo')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('photo')}
          >
            {photoUrl ? (
              <img src={photoUrl} alt={data.photoAlt} />
            ) : (
              <div className="about-studio-img-empty">Choose trail story photo</div>
            )}
          </div>
        </div>

        {/* Milestones Card Preview */}
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-timeline-card about-studio-zone${activeTab === 'timeline' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('timeline')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('timeline')}
        >
          <div className="about-studio-center-head" style={{ marginBottom: 16 }}>
            <h4 style={{ margin: '0 0 4px', color: '#0C2B4E', fontSize: '1.05rem' }}>
              {data.timelineHeading}
            </h4>
            <p className="about-studio-muted-p" style={{ margin: 0 }}>
              {data.timelineSubheading}
            </p>
          </div>
          <div className="about-studio-timeline-list">
            {data.milestones.map((m, idx) => (
              <div key={idx} className="about-studio-timeline-row">
                <span
                  className={`about-studio-timeline-bullet${m.highlighted ? ' is-highlight' : ''}`}
                >
                  {m.year}
                </span>
                <div>
                  <div className="about-studio-timeline-title">{m.title}</div>
                  <div className="about-studio-timeline-desc">{m.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        {([
          ['narrative', `Story Narrative (${data.paragraphs.length} paras)`],
          ['photo', 'Trail Photo'],
          ['timeline', `Milestones Timeline (${data.milestones.length})`],
        ] as Array<[StoryTab, string]>).map(([key, label]) => (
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

      {activeTab === 'narrative' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Story Heading</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Story Paragraphs (separate paragraphs with a blank line)</label>
            <textarea
              rows={8}
              value={data.paragraphs.join('\n\n')}
              onChange={(e) =>
                update({
                  paragraphs: e.target.value
                    .split(/\n\n+/)
                    .map((p) => p.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Emerald Left-Border Mission Quote</label>
            <RichTextarea
              rows={3}
              value={data.missionQuote}
              onChange={(e) => update({ missionQuote: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'photo' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Founder Trail Photo</label>
              <div className="nht-img-field-row">
                {photoUrl && <img src={photoUrl} alt="" className="nht-img-preview" />}
                <input
                  value={data.photoUrl}
                  onChange={(e) => update({ photoUrl: e.target.value })}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowPicker(true)}
                >
                  <ImagePlus size={14} /> Media
                </button>
              </div>
            </div>
            <div className="form-field">
              <label>Photo Alt Text</label>
              <input
                value={data.photoAlt}
                onChange={(e) => update({ photoAlt: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'timeline' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Timeline Card Heading</label>
              <input
                value={data.timelineHeading}
                onChange={(e) => update({ timelineHeading: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Timeline Subheading</label>
              <input
                value={data.timelineSubheading}
                onChange={(e) => update({ timelineSubheading: e.target.value })}
              />
            </div>
          </div>
          {data.milestones.map((m, idx) => (
            <div key={idx} className="nht-repeat-item">
              <div className="nht-repeat-item-head">
                <span>Milestone #{idx + 1} ({m.year || 'Year'})</span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() =>
                    update({ milestones: data.milestones.filter((_, i) => i !== idx) })
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Year Marker</label>
                  <input
                    value={m.year}
                    onChange={(e) =>
                      update({
                        milestones: data.milestones.map((it, i) =>
                          i === idx ? { ...it, year: e.target.value } : it
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Milestone Title</label>
                  <input
                    value={m.title}
                    onChange={(e) =>
                      update({
                        milestones: data.milestones.map((it, i) =>
                          i === idx ? { ...it, title: e.target.value } : it
                        ),
                      })
                    }
                  />
                </div>
              </div>
              <div className="form-field">
                <label>Description</label>
                <RichTextarea
                  rows={2}
                  value={m.description}
                  onChange={(e) =>
                    update({
                      milestones: data.milestones.map((it, i) =>
                        i === idx ? { ...it, description: e.target.value } : it
                      ),
                    })
                  }
                />
              </div>
              <label className="about-studio-check">
                <input
                  type="checkbox"
                  checked={Boolean(m.highlighted)}
                  onChange={(e) =>
                    update({
                      milestones: data.milestones.map((it, i) =>
                        i === idx ? { ...it, highlighted: e.target.checked } : it
                      ),
                    })
                  }
                />
                <span>Solid emerald highlight badge (latest achievement)</span>
              </label>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              update({
                milestones: [
                  ...data.milestones,
                  { year: '2026', title: 'New Milestone', description: '', highlighted: true },
                ],
              })
            }
          >
            <Plus size={14} /> Add Milestone
          </button>
        </div>
      )}

      {showPicker && (
        <MediaPickerModal
          title="Choose Trail Story Photo"
          onSelect={(item: PickableMedia) => {
            update({ photoUrl: item.secureUrl, photoAlt: item.altText || item.title || data.photoAlt });
            setShowPicker(false);
          }}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}
