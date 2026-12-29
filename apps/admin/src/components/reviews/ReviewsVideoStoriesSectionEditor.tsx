import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ImagePlus,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import {
  DEFAULT_REVIEWS_VIDEO_STORIES_DATA,
  normalizeReviewsVideoStoriesData,
  resolveReviewsPreviewUrl,
  ReviewsVideoStoriesData,
  ReviewsVideoStoryItem,
  serializeReviewsVideoStoriesContent,
} from '../../lib/reviewsPagePresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { ReviewsSectionEditorBaseProps } from './ReviewsSectionHelpers';

export function ReviewsVideoStoriesSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: ReviewsSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showPosterPicker, setShowPosterPicker] = useState(false);

  const data = useMemo(
    () => normalizeReviewsVideoStoriesData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.stories.length - 1));
  const activeStory = data.stories[safeIdx] || null;

  function commit(next: ReviewsVideoStoriesData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading || null,
      contentJson: serializeReviewsVideoStoriesContent(contentJson, next),
    });
  }

  function update(patch: Partial<ReviewsVideoStoriesData>) {
    commit({ ...data, ...patch });
  }

  function updateStory(idx: number, patch: Partial<ReviewsVideoStoryItem>) {
    update({
      stories: data.stories.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    });
  }

  function moveStory(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.stories.length) return;
    const copy = [...data.stories];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ stories: copy });
    setSelectedIdx(target);
  }

  function addStory() {
    const next: ReviewsVideoStoryItem = {
      author: 'New Trekker Group',
      quote: 'Unforgettable sunrise and local guiding on the Himalayan trail',
      guideName: 'Lal Gurung',
      posterUrl: 'images/treks/everest-base-camp/everest-base-camp-ama-dablam-view-pangboche-33.jpg',
      posterAlt: 'Trekkers on a Himalayan trail',
      videoSrc: '',
      modalTitle: 'Everest Base Camp Trek',
      modalSubtitle: 'Guided by Lal Gurung',
      trekUrl: 'treks/everest-base-camp-trek',
    };
    update({ stories: [...data.stories, next] });
    setSelectedIdx(data.stories.length);
  }

  function removeStory(idx: number) {
    if (data.stories.length <= 1) return;
    update({ stories: data.stories.filter((_, i) => i !== idx) });
    setSelectedIdx(Math.max(0, idx - 1));
  }

  function handlePosterPick(item: PickableMedia) {
    updateStory(safeIdx, {
      posterUrl: item.secureUrl,
      posterAlt: item.altText || item.title || activeStory?.posterAlt || '',
    });
    setShowPosterPicker(false);
  }

  return (
    <div className="home-hero-studio reviews-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · Video Stories From the Trail</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.video-stories-section</code> &amp; <code>#review-video-modal</code> on{' '}
            <code>reviews.html</code> — 3-column cinematic portrait cards with emerald play buttons.
            Cards with a <code>.mp4</code> or YouTube/Vimeo embed URL automatically show &ldquo;Watch&rdquo;;
            blank video sources display the clean &ldquo;Preview / Coming Soon&rdquo; fallback modal.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_REVIEWS_VIDEO_STORIES_DATA,
                stories: DEFAULT_REVIEWS_VIDEO_STORIES_DATA.stories.map((s) => ({ ...s })),
              })
            }
          >
            <RotateCcw size={13} /> Load Reviews Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Gallery Block
            </button>
          )}
        </div>
      </div>

      {/* Live 3-Column Video Stories Preview */}
      <div className="about-studio-surface about-studio-surface--muted">
        <div className="about-studio-center-head">
          <h3>{data.heading}</h3>
          {data.subheading && <p className="about-studio-muted-p">{data.subheading}</p>}
        </div>

        <div className="reviews-studio-video-grid">
          {data.stories.map((story, idx) => {
            const poster = resolveReviewsPreviewUrl(story.posterUrl);
            const hasVideo = story.videoSrc.trim().length > 0;
            return (
              <button
                key={idx}
                type="button"
                className={`reviews-studio-video-card${safeIdx === idx ? ' is-active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                {poster && (
                  <img
                    src={poster}
                    alt={story.posterAlt || story.author}
                    className="reviews-studio-video-img"
                  />
                )}
                <div className="reviews-studio-video-overlay">
                  <span
                    className={`reviews-studio-video-status ${hasVideo ? 'is-ready' : 'is-preview'}`}
                  >
                    {hasVideo ? 'Video Attached' : 'Preview Fallback'}
                  </span>

                  <span className="reviews-studio-play-circle" aria-hidden="true">
                    <Play size={20} fill="#FFFFFF" color="#FFFFFF" style={{ marginLeft: 2 }} />
                  </span>

                  <div>
                    <strong className="reviews-studio-video-author">{story.author}</strong>
                    <p className="reviews-studio-video-quote">&ldquo;{story.quote}&rdquo;</p>
                    <div className="reviews-studio-video-meta">
                      <span className="reviews-studio-video-guide">
                        <User size={12} color="#6EE7B7" />
                        <span>{story.guideName}</span>
                      </span>
                      <span className="reviews-studio-video-action">
                        <span>{hasVideo ? 'Watch' : 'Preview'}</span>
                        <ArrowRight size={12} />
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Editor Panel */}
      <div className="about-studio-panel">
        <div className="cms-form-grid">
          <div className="form-field">
            <label>Section Heading</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
              placeholder="Video Stories From the Trail"
            />
          </div>
          <div className="form-field">
            <label>Section Subtitle</label>
            <input
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
              placeholder="Real moments from summits, glacial lakes, and high passes..."
            />
          </div>
        </div>

        <div className="reviews-studio-pill-strip">
          {data.stories.map((story, idx) => (
            <button
              key={idx}
              type="button"
              className={`reviews-studio-item-pill${safeIdx === idx ? ' active' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <span>
                #{idx + 1} {story.author || 'Video Story'}
              </span>
            </button>
          ))}
          <button type="button" className="btn btn-secondary btn-sm" onClick={addStory}>
            <Plus size={13} /> Add Video Story
          </button>
        </div>

        {activeStory && (
          <div className="nht-repeat-item" style={{ marginBottom: 0 }}>
            <div className="nht-repeat-item-head">
              <span>
                Video Story #{safeIdx + 1}: {activeStory.author}
              </span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={safeIdx === 0}
                  onClick={() => moveStory(safeIdx, -1)}
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={safeIdx === data.stories.length - 1}
                  onClick={() => moveStory(safeIdx, 1)}
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={data.stories.length <= 1}
                  onClick={() => removeStory(safeIdx)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="cms-form-grid">
              <div className="form-field">
                <label>Trekker / Group Name</label>
                <input
                  value={activeStory.author}
                  onChange={(e) => updateStory(safeIdx, { author: e.target.value })}
                  placeholder="Lyn K. & Climbing Team"
                />
              </div>
              <div className="form-field">
                <label>Lead Guide Name</label>
                <input
                  value={activeStory.guideName}
                  onChange={(e) => updateStory(safeIdx, { guideName: e.target.value })}
                  placeholder="Lal Gurung"
                />
              </div>
              <div className="form-field">
                <label>Modal Title</label>
                <input
                  value={activeStory.modalTitle}
                  onChange={(e) => updateStory(safeIdx, { modalTitle: e.target.value })}
                  placeholder="Mera Peak Summit (6,476m)"
                />
              </div>
              <div className="form-field">
                <label>Modal Subtitle</label>
                <input
                  value={activeStory.modalSubtitle}
                  onChange={(e) => updateStory(safeIdx, { modalSubtitle: e.target.value })}
                  placeholder="Led by Lal Gurung and our high-altitude climbing crew"
                />
              </div>
            </div>

            <div className="form-field">
              <label>Card Trail Quote</label>
              <input
                value={activeStory.quote}
                onChange={(e) => updateStory(safeIdx, { quote: e.target.value })}
                placeholder="Reaching Mera Peak summit (6,476m) with Lal Gurung"
              />
            </div>

            <div className="cms-form-grid">
              <div className="form-field">
                <label>Video Clip URL (.mp4 / YouTube Embed — optional)</label>
                <input
                  value={activeStory.videoSrc}
                  onChange={(e) => updateStory(safeIdx, { videoSrc: e.target.value })}
                  placeholder="video/mera-peak-summit.mp4 or https://www.youtube.com/embed/..."
                />
              </div>
              <div className="form-field">
                <label>Related Trek Page URL (fallback CTA)</label>
                <input
                  value={activeStory.trekUrl}
                  onChange={(e) => updateStory(safeIdx, { trekUrl: e.target.value })}
                  placeholder="treks/mera-peak-climbing"
                />
              </div>
            </div>

            <div className="form-field">
              <label>Poster Cover Photo</label>
              <div className="nht-img-field-row">
                {activeStory.posterUrl && (
                  <img
                    src={resolveReviewsPreviewUrl(activeStory.posterUrl)}
                    alt=""
                    className="nht-img-preview"
                  />
                )}
                <input
                  value={activeStory.posterUrl}
                  onChange={(e) => updateStory(safeIdx, { posterUrl: e.target.value })}
                  placeholder="images/treks/mera-peak/..."
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowPosterPicker(true)}
                >
                  <ImagePlus size={14} /> Media Library
                </button>
              </div>
            </div>

            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Poster Image Alt Text</label>
              <input
                value={activeStory.posterAlt}
                onChange={(e) => updateStory(safeIdx, { posterAlt: e.target.value })}
                placeholder="Trekkers celebrating on Mera Peak summit"
              />
            </div>
          </div>
        )}
      </div>

      {showPosterPicker && (
        <MediaPickerModal
          title="Choose Video Story Poster Image"
          onSelect={handlePosterPick}
          onClose={() => setShowPosterPicker(false)}
        />
      )}
    </div>
  );
}
