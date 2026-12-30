import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_TRAVEL_INSURANCE_COVERAGE_DATA,
  InsuranceCoverageItem,
  normalizeTravelInsuranceCoverageData,
  serializeTravelInsuranceCoverageContent,
  TravelInsuranceCoverageData,
} from '../../lib/travelInsurancePresets';
import type { TravelInsuranceSectionEditorBaseProps } from './TravelInsuranceSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type CoverageTab = 'header' | 'items';

export function TravelInsuranceCoverageSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelInsuranceSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<CoverageTab>('items');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeTravelInsuranceCoverageData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TravelInsuranceCoverageData) {
    onChange({
      heading: next.heading,
      subheading: next.lead || null,
      contentJson: serializeTravelInsuranceCoverageContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelInsuranceCoverageData>) {
    commit({ ...data, ...patch });
  }

  function updateItem(idx: number, patch: Partial<InsuranceCoverageItem>) {
    const items = data.items.map((it, i) => (i === idx ? { ...it, ...patch } : it));
    update({ items });
  }

  function addItem() {
    const items: InsuranceCoverageItem[] = [
      ...data.items,
      {
        title: 'New Policy Provision',
        description: 'Describe what this insurance clause must explicitly cover.',
        featured: false,
      },
    ];
    update({ items });
    setSelectedIdx(items.length - 1);
    setActiveTab('items');
  }

  function removeItem(idx: number) {
    if (data.items.length <= 1) return;
    const items = data.items.filter((_, i) => i !== idx);
    update({ items });
    setSelectedIdx(Math.max(0, Math.min(selectedIdx, items.length - 1)));
  }

  function moveItem(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.items.length) return;
    const items = [...data.items];
    const [moved] = items.splice(idx, 1);
    items.splice(target, 0, moved);
    update({ items });
    setSelectedIdx(target);
  }

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.items.length - 1));
  const activeItem = data.items[safeIdx];
  const featuredEntries = data.items
    .map((item, idx) => ({ item, idx }))
    .filter((entry) => entry.item.featured);
  const gridEntries = data.items
    .map((item, idx) => ({ item, idx }))
    .filter((entry) => !entry.item.featured);

  return (
    <div className="home-hero-studio ins-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · Mandatory Coverage Checklist (#{data.anchorId})</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#coverage</code> on <code>/travel-insurance</code> — full-width featured emerald highlight card (<code>.ins-checklist-featured</code>) followed by a 2-column grid of required policy provisions (<code>.ins-checklist-grid</code>). Click any card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_TRAVEL_INSURANCE_COVERAGE_DATA })}
          >
            <RotateCcw size={13} /> Reset Checklist Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Grid Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="ins-studio-canvas-surface">
        <div
          className="ins-studio-section-head"
          style={{ cursor: 'pointer' }}
          onClick={() => setActiveTab('header')}
        >
          <h3 className="ins-studio-section-title">{data.heading}</h3>
          {data.lead && <p className="ins-studio-section-lead">{data.lead}</p>}
        </div>

        {featuredEntries.map(({ item, idx }) => (
          <div
            key={`feat-${idx}`}
            role="button"
            tabIndex={0}
            className={`ins-studio-featured-card${activeTab === 'items' && safeIdx === idx ? ' is-selected' : ''}`}
            onClick={() => {
              setActiveTab('items');
              setSelectedIdx(idx);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setActiveTab('items');
                setSelectedIdx(idx);
              }
            }}
          >
            <div className="ins-studio-check-icon ins-studio-check-icon--featured">
              <Check size={17} strokeWidth={2.5} />
            </div>
            <div>
              <h4 className="ins-studio-check-title">
                {item.title}
                <span className="ins-studio-featured-pill">
                  <Star size={10} /> Featured Top Card
                </span>
              </h4>
              <p className="ins-studio-check-desc">{item.description}</p>
            </div>
          </div>
        ))}

        {gridEntries.length > 0 && (
          <div className="ins-studio-check-grid">
            {gridEntries.map(({ item, idx }) => (
              <div
                key={`grid-${idx}`}
                role="button"
                tabIndex={0}
                className={`ins-studio-check-card${activeTab === 'items' && safeIdx === idx ? ' is-selected' : ''}`}
                onClick={() => {
                  setActiveTab('items');
                  setSelectedIdx(idx);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setActiveTab('items');
                    setSelectedIdx(idx);
                  }
                }}
              >
                <div className="ins-studio-check-icon">
                  <Check size={16} strokeWidth={2.5} />
                </div>
                <div>
                  <h4 className="ins-studio-check-title">{item.title}</h4>
                  <p className="ins-studio-check-desc">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'items' ? ' active' : ''}`}
          onClick={() => setActiveTab('items')}
        >
          Coverage Provisions ({data.items.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Heading &amp; Anchor
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Section Heading</label>
              <input
                value={data.heading}
                onChange={(e) => update({ heading: e.target.value })}
                placeholder="Checklist: What Your Policy Must Include"
              />
            </div>
            <div className="form-field">
              <label>HTML Anchor ID</label>
              <input
                value={data.anchorId}
                onChange={(e) =>
                  update({ anchorId: e.target.value.replace(/^#/, '') })
                }
                placeholder="coverage"
              />
            </div>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Lead Intro Paragraph</label>
            <RichTextarea
              rows={2}
              value={data.lead}
              onChange={(e) => update({ lead: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'items' && (
        <div className="about-studio-panel">
          <div className="eq-studio-items-editor-split">
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <strong style={{ fontSize: '0.82rem', color: '#334155' }}>
                  Provisions ({data.items.length})
                </strong>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={addItem}
                >
                  <Plus size={13} /> Add Item
                </button>
              </div>
              <div className="eq-studio-items-rail">
                {data.items.map((item, idx) => (
                  <button
                    key={`${item.title}-${idx}`}
                    type="button"
                    className={`eq-studio-rail-btn${safeIdx === idx ? ' active' : ''}`}
                    onClick={() => setSelectedIdx(idx)}
                  >
                    <span className="eq-studio-rail-num">{idx + 1}</span>
                    <span style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          color: '#0f172a',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.title || 'Untitled provision'}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: item.featured ? '#059669' : '#64748b' }}>
                        {item.featured ? 'Featured full-width card' : '2-column grid card'}
                      </div>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {activeItem && (
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: 14,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  <strong style={{ fontSize: '0.86rem', color: '#0f172a' }}>
                    Editing Provision #{safeIdx + 1}
                  </strong>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={safeIdx === 0}
                      onClick={() => moveItem(safeIdx, -1)}
                      title="Move up"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={safeIdx === data.items.length - 1}
                      onClick={() => moveItem(safeIdx, 1)}
                      title="Move down"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={data.items.length <= 1}
                      onClick={() => removeItem(safeIdx)}
                      title="Delete provision"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="form-field">
                  <label>Provision Title</label>
                  <input
                    value={activeItem.title}
                    onChange={(e) => updateItem(safeIdx, { title: e.target.value })}
                    placeholder="Emergency Helicopter Evacuation up to 6,000m"
                  />
                </div>

                <div className="form-field">
                  <label>Provision Details</label>
                  <RichTextarea
                    rows={3}
                    value={activeItem.description}
                    onChange={(e) =>
                      updateItem(safeIdx, { description: e.target.value })
                    }
                  />
                </div>

                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: '0.83rem',
                    fontWeight: 600,
                    color: '#065f46',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={activeItem.featured}
                    onChange={(e) =>
                      updateItem(safeIdx, { featured: e.target.checked })
                    }
                  />
                  <span>
                    Render as full-width emerald featured card (<code>.ins-checklist-featured</code>)
                  </span>
                </label>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
