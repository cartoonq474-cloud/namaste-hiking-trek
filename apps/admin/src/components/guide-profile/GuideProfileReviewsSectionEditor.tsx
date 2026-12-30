import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  GuideProfileReviewsData,
  GuideTravelerReviewItem,
  normalizeGuideProfileReviewsData,
  serializeGuideProfileReviewsContent,
} from '../../lib/guideProfilePresets';
import type { GuideProfileSectionEditorBaseProps } from './GuideProfileHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

export function GuideProfileReviewsSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: GuideProfileSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeGuideProfileReviewsData(contentJson, heading),
    [contentJson, heading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.reviews.length - 1));
  const activeReview = data.reviews[safeIdx];

  function commit(next: GuideProfileReviewsData) {
    onChange({
      heading: next.heading,
      contentJson: serializeGuideProfileReviewsContent(contentJson, next),
    });
  }

  function updateReview(idx: number, patch: Partial<GuideTravelerReviewItem>) {
    commit({
      ...data,
      reviews: data.reviews.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    });
  }

  function addReview() {
    const next = [
      ...data.reviews,
      {
        author: 'New Reviewer',
        country: 'United States',
        rating: 5,
        trip: 'Everest Base Camp Trek',
        date: 'Nov 2025',
        quote: '',
      },
    ];
    commit({ ...data, reviews: next });
    setSelectedIdx(next.length - 1);
  }

  function moveReview(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.reviews.length) return;
    const next = [...data.reviews];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    commit({ ...data, reviews: next });
    setSelectedIdx(target);
  }

  function removeReview(idx: number) {
    const next = data.reviews.filter((_, i) => i !== idx);
    commit({ ...data, reviews: next });
    setSelectedIdx(Math.max(0, idx - 1));
  }

  return (
    <div className="home-hero-studio team-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · Verified Traveler Reviews</span>
          </div>
          <p className="home-hero-studio-desc">
            Showcase authentic guest reviews specifically praising this leader or guide.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button type="button" className="btn btn-primary btn-sm" onClick={addReview}>
            <Plus size={13} /> Add Review
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Testimonials
            </button>
          )}
        </div>
      </div>

      <div className="team-studio-item-editor">
        <div className="form-field">
          <label>Section Heading</label>
          <input
            value={data.heading}
            onChange={(e) => commit({ ...data, heading: e.target.value })}
            placeholder="What Trekkers Say About Lal"
          />
        </div>

        {data.reviews.length === 0 ? (
          <div className="nht-empty-state" style={{ padding: 20 }}>
            No traveler reviews added yet. Click &ldquo;Add Review&rdquo; above.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
            {data.reviews.map((r, idx) => (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                className={`gp-review-card-preview${idx === safeIdx ? ' is-active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedIdx(idx)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <strong style={{ fontSize: '0.88rem', color: '#0f172a' }}>
                    {[r.author, r.country].filter(Boolean).join(' · ') || 'Anonymous'}
                  </strong>
                  <span style={{ color: '#f59e0b', fontSize: '0.8rem' }}>{'★'.repeat(r.rating)}</span>
                </div>
                <div style={{ fontSize: '0.76rem', color: '#059669', fontWeight: 600, marginBottom: 6 }}>
                  {[r.trip, r.date].filter(Boolean).join(' · ')}
                </div>
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#475569', fontStyle: 'italic' }}>
                  &ldquo;{r.quote}&rdquo;
                </p>
              </div>
            ))}
          </div>
        )}

        {activeReview && (
          <div className="team-studio-subpanel">
            <div className="team-studio-subpanel-head">
              <span>Editing Review #{safeIdx + 1}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safeIdx === 0}
                  onClick={() => moveReview(safeIdx, -1)}
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safeIdx === data.reviews.length - 1}
                  onClick={() => moveReview(safeIdx, 1)}
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => removeReview(safeIdx)}
                >
                  <Trash2 size={13} /> Remove
                </button>
              </div>
            </div>

            <div className="form-grid-3">
              <div className="form-field">
                <label>Reviewer Name</label>
                <input
                  value={activeReview.author}
                  onChange={(e) => updateReview(safeIdx, { author: e.target.value })}
                  placeholder="AmarSingh"
                />
              </div>
              <div className="form-field">
                <label>Country</label>
                <input
                  value={activeReview.country}
                  onChange={(e) => updateReview(safeIdx, { country: e.target.value })}
                  placeholder="United States"
                />
              </div>
              <div className="form-field">
                <label>Star Rating</label>
                <select
                  value={activeReview.rating}
                  onChange={(e) => updateReview(safeIdx, { rating: Number(e.target.value) })}
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label>Trek / Trip Taken</label>
                <input
                  value={activeReview.trip}
                  onChange={(e) => updateReview(safeIdx, { trip: e.target.value })}
                  placeholder="Annapurna Base Camp Trek"
                />
              </div>
              <div className="form-field">
                <label>Date / Season</label>
                <input
                  value={activeReview.date}
                  onChange={(e) => updateReview(safeIdx, { date: e.target.value })}
                  placeholder="Nov 2025"
                />
              </div>
            </div>

            <div className="form-field">
              <label>Review Quote</label>
              <RichTextarea
                rows={3}
                value={activeReview.quote}
                onChange={(e) => updateReview(safeIdx, { quote: e.target.value })}
                placeholder="Write the traveler's verified testimonial…"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
