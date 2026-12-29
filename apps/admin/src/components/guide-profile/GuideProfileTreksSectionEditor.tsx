import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  GuideFeaturedTrekItem,
  GuideProfileTreksData,
  normalizeGuideProfileTreksData,
  serializeGuideProfileTreksContent,
} from '../../lib/guideProfilePresets';
import type { GuideProfileSectionEditorBaseProps } from './GuideProfileHeroSectionEditor';

export function GuideProfileTreksSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: GuideProfileSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeGuideProfileTreksData(contentJson, heading),
    [contentJson, heading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.treks.length - 1));
  const activeTrek = data.treks[safeIdx];

  function commit(next: GuideProfileTreksData) {
    onChange({
      heading: next.heading,
      contentJson: serializeGuideProfileTreksContent(contentJson, next),
    });
  }

  function updateTrek(idx: number, patch: Partial<GuideFeaturedTrekItem>) {
    commit({
      ...data,
      treks: data.treks.map((t, i) => (i === idx ? { ...t, ...patch } : t)),
    });
  }

  function addTrek() {
    const next = [
      ...data.treks,
      {
        title: 'Everest Base Camp Trek',
        meta: '14 Days · 20+ Expeditions Led',
        url: '../treks/everest-base-camp-trek',
        ctaLabel: 'View Trek →',
      },
    ];
    commit({ ...data, treks: next });
    setSelectedIdx(next.length - 1);
  }

  function moveTrek(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.treks.length) return;
    const next = [...data.treks];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    commit({ ...data, treks: next });
    setSelectedIdx(target);
  }

  function removeTrek(idx: number) {
    const next = data.treks.filter((_, i) => i !== idx);
    commit({ ...data, treks: next });
    setSelectedIdx(Math.max(0, idx - 1));
  }

  return (
    <div className="home-hero-studio team-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · Featured Treks &amp; Expeditions Led</span>
          </div>
          <p className="home-hero-studio-desc">
            List the signature Himalayan treks, passes, or tours led by this guide with expedition counts and direct package links.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button type="button" className="btn btn-primary btn-sm" onClick={addTrek}>
            <Plus size={13} /> Add Trek Led
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Grid Block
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
            placeholder="Featured Treks & Expeditions Led"
          />
        </div>

        {/* Clickable Preview List */}
        {data.treks.length === 0 ? (
          <div className="nht-empty-state" style={{ padding: 20 }}>
            No featured treks listed yet. Click &ldquo;Add Trek Led&rdquo; above to add one.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
            {data.treks.map((t, idx) => (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                className={`gp-trek-row-preview${idx === safeIdx ? ' is-active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedIdx(idx)}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>{t.title || 'Untitled Trek'}</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{t.meta}</div>
                </div>
                <span style={{ fontSize: '0.76rem', fontWeight: 600, color: '#047857' }}>{t.ctaLabel}</span>
              </div>
            ))}
          </div>
        )}

        {activeTrek && (
          <div className="team-studio-subpanel">
            <div className="team-studio-subpanel-head">
              <span>Editing Trek #{safeIdx + 1}: {activeTrek.title || 'Untitled'}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safeIdx === 0}
                  onClick={() => moveTrek(safeIdx, -1)}
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safeIdx === data.treks.length - 1}
                  onClick={() => moveTrek(safeIdx, 1)}
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => removeTrek(safeIdx)}
                >
                  <Trash2 size={13} /> Remove
                </button>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label>Trek / Expedition Title</label>
                <input
                  value={activeTrek.title}
                  onChange={(e) => updateTrek(safeIdx, { title: e.target.value })}
                  placeholder="Everest Base Camp Trek"
                />
              </div>
              <div className="form-field">
                <label>Duration &amp; Expedition Count</label>
                <input
                  value={activeTrek.meta}
                  onChange={(e) => updateTrek(safeIdx, { meta: e.target.value })}
                  placeholder="14 Days · 100+ Expeditions Led"
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label>Package URL</label>
                <input
                  value={activeTrek.url}
                  onChange={(e) => updateTrek(safeIdx, { url: e.target.value })}
                  placeholder="../treks/everest-base-camp-trek"
                />
              </div>
              <div className="form-field">
                <label>Button Label</label>
                <input
                  value={activeTrek.ctaLabel}
                  onChange={(e) => updateTrek(safeIdx, { ctaLabel: e.target.value })}
                  placeholder="View Trek →"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
