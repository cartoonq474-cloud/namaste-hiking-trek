import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_REVIEWS_PLATFORMS_DATA,
  normalizeReviewsPlatformsData,
  ReviewPlatformKey,
  ReviewsPlatformCardItem,
  ReviewsPlatformsData,
  serializeReviewsPlatformsContent,
} from '../../lib/reviewsPagePresets';
import {
  GoldStarRow,
  PLATFORM_OPTIONS,
  PlatformBrandIcon,
  ReviewsSectionEditorBaseProps,
} from './ReviewsSectionHelpers';

export function ReviewsPlatformsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: ReviewsSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeReviewsPlatformsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.platforms.length - 1));
  const activePlatform = data.platforms[safeIdx] || null;

  function commit(next: ReviewsPlatformsData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading || null,
      contentJson: serializeReviewsPlatformsContent(contentJson, next),
    });
  }

  function update(patch: Partial<ReviewsPlatformsData>) {
    commit({ ...data, ...patch });
  }

  function updatePlatform(idx: number, patch: Partial<ReviewsPlatformCardItem>) {
    update({
      platforms: data.platforms.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    });
  }

  function movePlatform(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.platforms.length) return;
    const copy = [...data.platforms];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ platforms: copy });
    setSelectedIdx(target);
  }

  function addPlatform() {
    const next: ReviewsPlatformCardItem = {
      platform: 'bookmundi',
      name: 'Bookmundi',
      ratingLabel: '5.0 / 5.0 Rating',
      ratingStars: 5,
      accentColor: '#0D9488',
      subtitle: 'Verified Nepal Operator Profile',
      linkLabel: 'Read Reviews on Bookmundi ↗',
      linkUrl: 'https://www.bookmundi.com/',
    };
    update({ platforms: [...data.platforms, next] });
    setSelectedIdx(data.platforms.length);
  }

  function removePlatform(idx: number) {
    if (data.platforms.length <= 1) return;
    const next = data.platforms.filter((_, i) => i !== idx);
    update({ platforms: next });
    setSelectedIdx(Math.max(0, idx - 1));
  }

  return (
    <div className="home-hero-studio reviews-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Verified Ratings Across Review Platforms</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.platform-badges-grid</code> on <code>reviews.html</code> — white section
            showcasing verified external review platform profiles (TripAdvisor, Google, Trustpilot,
            Facebook) with star badges, accolades, and outbound profile links. Click any card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_REVIEWS_PLATFORMS_DATA,
                platforms: DEFAULT_REVIEWS_PLATFORMS_DATA.platforms.map((p) => ({ ...p })),
              })
            }
          >
            <RotateCcw size={13} /> Load Reviews Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Grid Block
            </button>
          )}
        </div>
      </div>

      {/* Live 4-Column Platform Cards Preview */}
      <div className="about-studio-surface">
        <div className="about-studio-center-head">
          <h3>{data.heading}</h3>
          {data.subheading && <p className="about-studio-muted-p">{data.subheading}</p>}
        </div>

        <div className="reviews-studio-platforms-grid">
          {data.platforms.map((plat, idx) => (
            <button
              key={idx}
              type="button"
              className={`reviews-studio-platform-card${safeIdx === idx ? ' is-active' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <div className="reviews-studio-platform-icon">
                <PlatformBrandIcon platform={plat.platform} size={34} />
              </div>
              <h4 className="reviews-studio-platform-title">{plat.name}</h4>
              <GoldStarRow count={plat.ratingStars} size={13} />
              <strong
                className="reviews-studio-platform-score"
                style={{ color: plat.accentColor || '#059669' }}
              >
                {plat.ratingLabel}
              </strong>
              <span className="reviews-studio-platform-sub">{plat.subtitle}</span>
              <span className="reviews-studio-platform-link">{plat.linkLabel}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Section Header + Selected Platform Editor */}
      <div className="about-studio-panel">
        <div className="cms-form-grid">
          <div className="form-field">
            <label>Section Heading</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
              placeholder="Verified Ratings Across Review Platforms"
            />
          </div>
          <div className="form-field">
            <label>Optional Subheading</label>
            <input
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
              placeholder="Leave blank to match live reviews.html"
            />
          </div>
        </div>

        <div className="reviews-studio-pill-strip">
          {data.platforms.map((plat, idx) => (
            <button
              key={idx}
              type="button"
              className={`reviews-studio-item-pill${safeIdx === idx ? ' active' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <span>
                #{idx + 1} {plat.name}
              </span>
            </button>
          ))}
          <button type="button" className="btn btn-secondary btn-sm" onClick={addPlatform}>
            <Plus size={13} /> Add Platform
          </button>
        </div>

        {activePlatform && (
          <div className="nht-repeat-item" style={{ marginBottom: 0 }}>
            <div className="nht-repeat-item-head">
              <span>
                Platform Card #{safeIdx + 1}: {activePlatform.name}
              </span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={safeIdx === 0}
                  onClick={() => movePlatform(safeIdx, -1)}
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={safeIdx === data.platforms.length - 1}
                  onClick={() => movePlatform(safeIdx, 1)}
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={data.platforms.length <= 1}
                  onClick={() => removePlatform(safeIdx)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="cms-form-grid">
              <div className="form-field">
                <label>Brand Icon Preset</label>
                <select
                  value={activePlatform.platform}
                  onChange={(e) =>
                    updatePlatform(safeIdx, { platform: e.target.value as ReviewPlatformKey })
                  }
                >
                  {PLATFORM_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>Platform Display Title</label>
                <input
                  value={activePlatform.name}
                  onChange={(e) => updatePlatform(safeIdx, { name: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Rating Label</label>
                <input
                  value={activePlatform.ratingLabel}
                  onChange={(e) => updatePlatform(safeIdx, { ratingLabel: e.target.value })}
                  placeholder="5.0 / 5.0 Rating"
                />
              </div>
              <div className="form-field">
                <label>Score Accent Color</label>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    type="color"
                    value={activePlatform.accentColor || '#059669'}
                    onChange={(e) => updatePlatform(safeIdx, { accentColor: e.target.value })}
                    style={{ width: 42, height: 36, padding: 2, cursor: 'pointer' }}
                  />
                  <input
                    value={activePlatform.accentColor}
                    onChange={(e) => updatePlatform(safeIdx, { accentColor: e.target.value })}
                    placeholder="#00AA6C"
                  />
                </div>
              </div>
              <div className="form-field">
                <label>Badge / Accolade Subtitle</label>
                <input
                  value={activePlatform.subtitle}
                  onChange={(e) => updatePlatform(safeIdx, { subtitle: e.target.value })}
                  placeholder="Travelers' Choice Best of the Best 2025"
                />
              </div>
              <div className="form-field">
                <label>Star Count (1–5)</label>
                <select
                  value={activePlatform.ratingStars}
                  onChange={(e) =>
                    updatePlatform(safeIdx, { ratingStars: Number(e.target.value) })
                  }
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Link CTA Text</label>
                <input
                  value={activePlatform.linkLabel}
                  onChange={(e) => updatePlatform(safeIdx, { linkLabel: e.target.value })}
                  placeholder="Read Reviews on TripAdvisor ↗"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>External Profile URL</label>
                <input
                  value={activePlatform.linkUrl}
                  onChange={(e) => updatePlatform(safeIdx, { linkUrl: e.target.value })}
                  placeholder="https://..."
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
