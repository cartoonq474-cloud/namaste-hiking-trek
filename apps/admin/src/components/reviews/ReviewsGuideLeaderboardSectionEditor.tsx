import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_REVIEWS_GUIDE_LEADERBOARD_DATA,
  normalizeReviewsGuideLeaderboardData,
  resolveReviewsPreviewUrl,
  ReviewsGuideLeaderboardData,
  ReviewsGuideLeaderItem,
  serializeReviewsGuideLeaderboardContent,
} from '../../lib/reviewsPagePresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { ReviewsSectionEditorBaseProps } from './ReviewsSectionHelpers';
import { RichTextarea } from '../ui/RichTextEditor';

export function ReviewsGuideLeaderboardSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: ReviewsSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);

  const data = useMemo(
    () => normalizeReviewsGuideLeaderboardData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.guides.length - 1));
  const activeGuide = data.guides[safeIdx] || null;

  function commit(next: ReviewsGuideLeaderboardData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading || null,
      contentJson: serializeReviewsGuideLeaderboardContent(contentJson, next),
    });
  }

  function update(patch: Partial<ReviewsGuideLeaderboardData>) {
    commit({ ...data, ...patch });
  }

  function updateGuide(idx: number, patch: Partial<ReviewsGuideLeaderItem>) {
    update({
      guides: data.guides.map((g, i) => (i === idx ? { ...g, ...patch } : g)),
    });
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

  function addGuide() {
    const next: ReviewsGuideLeaderItem = {
      name: 'Kamal Gurung',
      role: 'Senior Trekking Guide',
      statsHighlight: '12+ Yrs • Everest, Annapurna & Pikey Peak',
      quote:
        'Steady pacing, clear explanations of local mountain culture, and warm care on every trail day.',
      photoUrl: 'images/team/kamal-gurung.avif',
      profileLabel: "View Kamal's Profile →",
      profileUrl: 'team/kamal-gurung',
    };
    update({ guides: [...data.guides, next] });
    setSelectedIdx(data.guides.length);
  }

  function removeGuide(idx: number) {
    if (data.guides.length <= 1) return;
    update({ guides: data.guides.filter((_, i) => i !== idx) });
    setSelectedIdx(Math.max(0, idx - 1));
  }

  function handlePhotoPick(item: PickableMedia) {
    updateGuide(safeIdx, { photoUrl: item.secureUrl });
    setShowPhotoPicker(false);
  }

  return (
    <div className="home-hero-studio reviews-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 5 · Featured Guide Leaders Spotlight</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.guide-leaderboard-grid</code> on <code>reviews.html</code> — slate-50
            spotlight band highlighting top-reviewed NATHM &amp; NMA mountain leaders with circular
            emerald-framed portraits, summit credentials, pull-quotes, and direct profile links.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_REVIEWS_GUIDE_LEADERBOARD_DATA,
                guides: DEFAULT_REVIEWS_GUIDE_LEADERBOARD_DATA.guides.map((g) => ({ ...g })),
              })
            }
          >
            <RotateCcw size={13} /> Load Reviews Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Team Block
            </button>
          )}
        </div>
      </div>

      {/* Live 4-Column Guide Leaderboard Preview */}
      <div className="about-studio-surface about-studio-surface--muted">
        <div className="about-studio-center-head">
          <h3>{data.heading}</h3>
          {data.subheading && <p className="about-studio-muted-p">{data.subheading}</p>}
        </div>

        <div className="reviews-studio-guides-grid">
          {data.guides.map((guide, idx) => (
            <button
              key={idx}
              type="button"
              className={`reviews-studio-guide-card${safeIdx === idx ? ' is-active' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <div>
                {guide.photoUrl && (
                  <img
                    src={resolveReviewsPreviewUrl(guide.photoUrl)}
                    alt={guide.name}
                    className="reviews-studio-guide-avatar"
                  />
                )}
                <h4 className="reviews-studio-guide-name">{guide.name}</h4>
                <span className="reviews-studio-guide-role">{guide.role}</span>
                <div className="reviews-studio-guide-stats">{guide.statsHighlight}</div>
                <p className="reviews-studio-guide-quote">&ldquo;{guide.quote}&rdquo;</p>
              </div>
              <div>
                <span className="reviews-studio-guide-cta">{guide.profileLabel}</span>
              </div>
            </button>
          ))}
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
              placeholder="Meet Our Featured Guide Leaders"
            />
          </div>
          <div className="form-field">
            <label>Section Subheading</label>
            <input
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        </div>

        <div className="reviews-studio-pill-strip">
          {data.guides.map((guide, idx) => (
            <button
              key={idx}
              type="button"
              className={`reviews-studio-item-pill${safeIdx === idx ? ' active' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <span>
                #{idx + 1} {guide.name}
              </span>
            </button>
          ))}
          <button type="button" className="btn btn-secondary btn-sm" onClick={addGuide}>
            <Plus size={13} /> Add Featured Guide
          </button>
        </div>

        {activeGuide && (
          <div className="nht-repeat-item" style={{ marginBottom: 0 }}>
            <div className="nht-repeat-item-head">
              <span>
                Guide Card #{safeIdx + 1}: {activeGuide.name}
              </span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={safeIdx === 0}
                  onClick={() => moveGuide(safeIdx, -1)}
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={safeIdx === data.guides.length - 1}
                  onClick={() => moveGuide(safeIdx, 1)}
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={data.guides.length <= 1}
                  onClick={() => removeGuide(safeIdx)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="cms-form-grid">
              <div className="form-field">
                <label>Guide Full Name</label>
                <input
                  value={activeGuide.name}
                  onChange={(e) => updateGuide(safeIdx, { name: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Role / Title</label>
                <input
                  value={activeGuide.role}
                  onChange={(e) => updateGuide(safeIdx, { role: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Amber Credentials &amp; Expedition Count</label>
                <input
                  value={activeGuide.statsHighlight}
                  onChange={(e) => updateGuide(safeIdx, { statsHighlight: e.target.value })}
                  placeholder="20+ Yrs • 100+ EBC, 80+ ABC & Mera Peak"
                />
              </div>
              <div className="form-field">
                <label>Profile Button Label</label>
                <input
                  value={activeGuide.profileLabel}
                  onChange={(e) => updateGuide(safeIdx, { profileLabel: e.target.value })}
                  placeholder="View Lal's Profile →"
                />
              </div>
            </div>

            <div className="form-field">
              <label>Trekker Pull-Quote</label>
              <RichTextarea
                rows={2}
                value={activeGuide.quote}
                onChange={(e) => updateGuide(safeIdx, { quote: e.target.value })}
              />
            </div>

            <div className="cms-form-grid">
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Portrait Photo URL</label>
                <div className="nht-img-field-row">
                  {activeGuide.photoUrl && (
                    <img
                      src={resolveReviewsPreviewUrl(activeGuide.photoUrl)}
                      alt=""
                      className="nht-img-preview"
                      style={{ borderRadius: '50%', width: 36, height: 36 }}
                    />
                  )}
                  <input
                    value={activeGuide.photoUrl}
                    onChange={(e) => updateGuide(safeIdx, { photoUrl: e.target.value })}
                    placeholder="images/team/lal-gurung.avif"
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setShowPhotoPicker(true)}
                  >
                    <ImagePlus size={14} />
                  </button>
                </div>
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Team Profile Page URL</label>
                <input
                  value={activeGuide.profileUrl}
                  onChange={(e) => updateGuide(safeIdx, { profileUrl: e.target.value })}
                  placeholder="team/lal-gurung"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {showPhotoPicker && (
        <MediaPickerModal
          title="Choose Guide Portrait Photo"
          onSelect={handlePhotoPick}
          onClose={() => setShowPhotoPicker(false)}
        />
      )}
    </div>
  );
}
