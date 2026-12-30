import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_EQUIPMENT_CATEGORIES,
  EquipmentAllCategoriesData,
  EquipmentBadgeType,
  EquipmentCategoryData,
  EquipmentGearItem,
  EquipmentIconKey,
  getDefaultBadgeLabel,
  normalizeEquipmentAllCategoriesData,
  normalizeEquipmentCategoryData,
  serializeEquipmentAllCategoriesContent,
  serializeEquipmentCategoryContent,
} from '../../lib/equipmentChecklistPresets';
import {
  EQUIPMENT_BADGE_OPTIONS,
  EQUIPMENT_ICON_OPTIONS,
  EquipmentIcon,
  EquipmentSectionEditorBaseProps,
} from './EquipmentSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

interface CategoryStudioCoreProps {
  data: EquipmentCategoryData;
  onUpdate: (next: EquipmentCategoryData) => void;
}

function CategoryStudioCore({ data, onUpdate }: CategoryStudioCoreProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [checkedPreview, setCheckedPreview] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<'items' | 'header'>('items');

  function update(patch: Partial<EquipmentCategoryData>) {
    onUpdate({ ...data, ...patch });
  }

  function updateItem(idx: number, patch: Partial<EquipmentGearItem>) {
    const next = data.items.map((it, i) => (i === idx ? { ...it, ...patch } : it));
    update({ items: next });
  }

  function moveItem(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.items.length) return;
    const copy = [...data.items];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ items: copy });
    setSelectedIdx(target);
  }

  function addItem() {
    const nextNum = data.items.length + 1;
    const newItem: EquipmentGearItem = {
      id: `${data.anchorId || 'gear'}-${nextNum}`,
      title: 'New Packing Item',
      badgeType: 'essential',
      badgeLabel: 'Essential',
      description: 'Brief trail-tested guidance on weight, rating, or usage.',
    };
    const next = [...data.items, newItem];
    update({ items: next });
    setSelectedIdx(next.length - 1);
    setActiveTab('items');
  }

  function removeItem(idx: number) {
    const next = data.items.filter((_, i) => i !== idx);
    update({ items: next });
    if (selectedIdx >= next.length) setSelectedIdx(Math.max(0, next.length - 1));
  }

  const badgeCounts = useMemo(() => {
    const counts = { essential: 0, recommended: 0, optional: 0, included: 0 };
    for (const item of data.items) {
      counts[item.badgeType] = (counts[item.badgeType] || 0) + 1;
    }
    return counts;
  }, [data.items]);

  const safeSelectedIdx = Math.min(selectedIdx, Math.max(0, data.items.length - 1));
  const selectedItem = data.items[safeSelectedIdx];

  return (
    <>
      {/* Live Visual Card Preview matching .checklist-group */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div className="eq-studio-category-card">
          <div
            role="button"
            tabIndex={0}
            className={`eq-studio-category-header about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('header')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
          >
            <h4 className="eq-studio-category-title">
              <span className="eq-studio-category-icon">
                <EquipmentIcon name={data.icon} size={18} />
              </span>
              <span>{data.title}</span>
              <code className="eq-studio-anchor-chip">#{data.anchorId}</code>
            </h4>
            <span className={`eq-badge eq-badge--${data.categoryBadgeType}`}>
              {data.categoryBadgeLabel || getDefaultBadgeLabel(data.categoryBadgeType)}
            </span>
          </div>

          {data.intro.trim() && (
            <p className="eq-studio-category-intro">{data.intro}</p>
          )}

          <div className="eq-studio-items-list">
            {data.items.map((item, idx) => {
              const isChecked = Boolean(checkedPreview[item.id || String(idx)]);
              const isSelected = activeTab === 'items' && safeSelectedIdx === idx;
              return (
                <div
                  key={`${item.id}-${idx}`}
                  className={`eq-studio-item-row${isChecked ? ' is-checked' : ''}${isSelected ? ' is-selected' : ''}`}
                  onClick={() => {
                    setActiveTab('items');
                    setSelectedIdx(idx);
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) =>
                      setCheckedPreview((prev) => ({
                        ...prev,
                        [item.id || String(idx)]: e.target.checked,
                      }))
                    }
                    aria-label={`Preview check ${item.title}`}
                  />
                  <div className="eq-studio-item-content">
                    <div className="eq-studio-item-title-row">
                      <span className="eq-studio-item-title">{item.title}</span>
                      <span className={`eq-badge eq-badge--${item.badgeType}`}>
                        {item.badgeLabel || getDefaultBadgeLabel(item.badgeType)}
                      </span>
                    </div>
                    {(item.highlightPrefix || item.description) && (
                      <p className="eq-studio-item-desc">
                        {item.highlightPrefix ? (
                          <>
                            <strong>{item.highlightPrefix}</strong>{' '}
                          </>
                        ) : null}
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="eq-studio-category-footer-meta">
            <span>
              <strong>{data.items.length}</strong> items total
            </span>
            {badgeCounts.essential > 0 && (
              <span className="eq-badge eq-badge--essential">
                {badgeCounts.essential} Essential
              </span>
            )}
            {badgeCounts.recommended > 0 && (
              <span className="eq-badge eq-badge--recommended">
                {badgeCounts.recommended} Recommended
              </span>
            )}
            {badgeCounts.optional > 0 && (
              <span className="eq-badge eq-badge--optional">
                {badgeCounts.optional} Optional
              </span>
            )}
            {badgeCounts.included > 0 && (
              <span className="eq-badge eq-badge--included">
                {badgeCounts.included} Provided
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Editor Mode Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'items' ? ' active' : ''}`}
          onClick={() => setActiveTab('items')}
        >
          Gear Items ({data.items.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Category Header, Icon &amp; Anchor
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Category Heading</label>
              <input
                value={data.title}
                onChange={(e) => update({ title: e.target.value })}
                placeholder="1. Clothing & 4-Layer System"
              />
            </div>
            <div className="form-field">
              <label>Section Anchor ID (used by Sidebar Jump Links)</label>
              <input
                value={data.anchorId}
                onChange={(e) =>
                  update({
                    anchorId: e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-_]/g, ''),
                  })
                }
                placeholder="layering"
              />
            </div>
            <div className="form-field">
              <label>Emerald Header Icon</label>
              <select
                value={data.icon}
                onChange={(e) => update({ icon: e.target.value as EquipmentIconKey })}
              >
                {EQUIPMENT_ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Category Header Priority Badge</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <select
                  value={data.categoryBadgeType}
                  onChange={(e) => {
                    const nextType = e.target.value as EquipmentBadgeType;
                    update({
                      categoryBadgeType: nextType,
                      categoryBadgeLabel: getDefaultBadgeLabel(nextType),
                    });
                  }}
                >
                  {EQUIPMENT_BADGE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <input
                  value={data.categoryBadgeLabel}
                  onChange={(e) => update({ categoryBadgeLabel: e.target.value })}
                  placeholder="Essential"
                />
              </div>
            </div>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Category Intro Note (Optional — shown below header)</label>
            <RichTextarea
              rows={2}
              value={data.intro}
              onChange={(e) => update({ intro: e.target.value })}
              placeholder="e.g. In the Himalayas, temperature swings from +20°C down to -15°C above 4,000m..."
            />
          </div>
        </div>
      )}

      {activeTab === 'items' && (
        <div className="about-studio-panel">
          <div className="eq-studio-items-editor-split">
            {/* Compact Item Selector Rail */}
            <div className="eq-studio-items-rail">
              {data.items.map((item, idx) => (
                <button
                  key={`${item.id}-${idx}`}
                  type="button"
                  className={`eq-studio-rail-btn${safeSelectedIdx === idx ? ' active' : ''}`}
                  onClick={() => setSelectedIdx(idx)}
                >
                  <span className="eq-studio-rail-num">{idx + 1}</span>
                  <span className="eq-studio-rail-copy">
                    <span className="eq-studio-rail-title">
                      {item.title || `Item #${idx + 1}`}
                    </span>
                    <span className={`eq-badge eq-badge--${item.badgeType} eq-badge--xs`}>
                      {item.badgeLabel || getDefaultBadgeLabel(item.badgeType)}
                    </span>
                  </span>
                </button>
              ))}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ width: '100%', justifyContent: 'center', marginTop: 6 }}
                onClick={addItem}
              >
                <Plus size={14} /> Add Gear Item
              </button>
            </div>

            {/* Focused Selected Item Editor */}
            {selectedItem ? (
              <div className="eq-studio-item-form">
                <div className="nht-repeat-item-head" style={{ marginBottom: 12 }}>
                  <span>
                    Editing Item #{safeSelectedIdx + 1} (<code>{selectedItem.id}</code>)
                  </span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Move item up"
                      disabled={safeSelectedIdx === 0}
                      onClick={() => moveItem(safeSelectedIdx, -1)}
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Move item down"
                      disabled={safeSelectedIdx === data.items.length - 1}
                      onClick={() => moveItem(safeSelectedIdx, 1)}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Remove item"
                      onClick={() => removeItem(safeSelectedIdx)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Gear Item Name</label>
                    <input
                      value={selectedItem.title}
                      onChange={(e) =>
                        updateItem(safeSelectedIdx, { title: e.target.value })
                      }
                      placeholder="e.g. Heavy Down Jacket (-15°C to -20°C rating)"
                    />
                  </div>
                  <div className="form-field">
                    <label>Storage Key ID (<code>data-id</code>)</label>
                    <input
                      value={selectedItem.id}
                      onChange={(e) =>
                        updateItem(safeSelectedIdx, {
                          id: e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''),
                        })
                      }
                      placeholder="gear-1"
                    />
                  </div>
                  <div className="form-field">
                    <label>Priority Badge Style</label>
                    <select
                      value={selectedItem.badgeType}
                      onChange={(e) => {
                        const nextType = e.target.value as EquipmentBadgeType;
                        updateItem(safeSelectedIdx, {
                          badgeType: nextType,
                          badgeLabel: getDefaultBadgeLabel(nextType),
                        });
                      }}
                    >
                      {EQUIPMENT_BADGE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Badge Text</label>
                    <input
                      value={selectedItem.badgeLabel}
                      onChange={(e) =>
                        updateItem(safeSelectedIdx, { badgeLabel: e.target.value })
                      }
                      placeholder="Essential / Recommended / Optional / Provided by Us!"
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label>Bold Lead Highlight (Optional — e.g. complimentary gear callout)</label>
                  <input
                    value={selectedItem.highlightPrefix || ''}
                    onChange={(e) =>
                      updateItem(safeSelectedIdx, {
                        highlightPrefix: e.target.value || undefined,
                      })
                    }
                    placeholder="e.g. Namaste Hiking Trek provides a complimentary heavy-duty waterproof expedition duffle bag"
                  />
                </div>

                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Item Guidance / Trail Tip</label>
                  <RichTextarea
                    rows={3}
                    value={selectedItem.description}
                    onChange={(e) =>
                      updateItem(safeSelectedIdx, { description: e.target.value })
                    }
                  />
                </div>
              </div>
            ) : (
              <div className="eq-studio-item-form" style={{ textAlign: 'center', color: 'var(--nht-muted)' }}>
                No gear items in this category yet. Click &ldquo;Add Gear Item&rdquo; to begin.
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export function EquipmentCategorySectionEditor({
  sectionKey,
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: EquipmentSectionEditorBaseProps) {
  const data = useMemo(
    () => normalizeEquipmentCategoryData(contentJson, heading, subheading, sectionKey),
    [contentJson, heading, subheading, sectionKey]
  );

  function commit(next: EquipmentCategoryData) {
    onChange({
      heading: next.title,
      subheading: next.intro.trim() || null,
      contentJson: serializeEquipmentCategoryContent(contentJson, next),
    });
  }

  function handleResetDefaults() {
    const key = (data.anchorId || sectionKey || 'layering').toLowerCase();
    const preset =
      DEFAULT_EQUIPMENT_CATEGORIES[key] || DEFAULT_EQUIPMENT_CATEGORIES.layering;
    commit({
      ...preset,
      items: preset.items.map((it) => ({ ...it })),
    });
  }

  return (
    <div className="home-hero-studio eq-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Gear Category Card Studio · #{data.anchorId}</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.checklist-group</code> on <code>/equipment-checklist</code> — emerald icon badge, priority pill, interactive checkboxes (tick them in preview to test strikethrough), and per-item Essential / Recommended / Optional / Provided by Us! badges.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleResetDefaults}
          >
            <RotateCcw size={13} /> Load Category Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Checklist Block
            </button>
          )}
        </div>
      </div>

      <CategoryStudioCore data={data} onUpdate={commit} />
    </div>
  );
}

/**
 * Multi-category fallback studio for legacy pages where all 5 categories
 * are stored inside a single `checklist_categories` section.
 */
export function EquipmentAllCategoriesSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: EquipmentSectionEditorBaseProps) {
  const [activeCatIdx, setActiveCatIdx] = useState(0);

  const data = useMemo(
    () => normalizeEquipmentAllCategoriesData(contentJson),
    [contentJson]
  );

  function commit(next: EquipmentAllCategoriesData) {
    onChange({
      heading: heading || 'Categorized Packing Checklist',
      subheading,
      contentJson: serializeEquipmentAllCategoriesContent(contentJson, next),
    });
  }

  const safeIdx = Math.min(activeCatIdx, Math.max(0, data.categories.length - 1));
  const activeCat = data.categories[safeIdx];

  return (
    <div className="home-hero-studio eq-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Categorized Gear Checklist Studio ({data.categories.length} Categories)</span>
          </div>
          <p className="home-hero-studio-desc">
            Switch between all {data.categories.length} gear categories below to inspect live card previews, edit badges, descriptions, and item order.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                layoutStyle: 'equipment_checklist_all',
                categories: Object.values(DEFAULT_EQUIPMENT_CATEGORIES).map((c) => ({
                  ...c,
                  items: c.items.map((i) => ({ ...i })),
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load All 5 Default Categories
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Checklist Block
            </button>
          )}
        </div>
      </div>

      {/* Category Switcher Tabs */}
      <div className="about-studio-tabs">
        {data.categories.map((cat, idx) => (
          <button
            key={`${cat.anchorId}-${idx}`}
            type="button"
            className={`about-studio-tab${safeIdx === idx ? ' active' : ''}`}
            onClick={() => setActiveCatIdx(idx)}
          >
            {cat.title} ({cat.items.length})
          </button>
        ))}
        <button
          type="button"
          className="about-studio-tab"
          onClick={() => {
            const num = data.categories.length + 1;
            const nextCat: EquipmentCategoryData = {
              layoutStyle: 'equipment_checklist_category',
              anchorId: `category-${num}`,
              icon: 'backpack',
              title: `${num}. Additional Gear`,
              categoryBadgeType: 'recommended',
              categoryBadgeLabel: 'Recommended',
              intro: '',
              items: [],
            };
            commit({
              layoutStyle: 'equipment_checklist_all',
              categories: [...data.categories, nextCat],
            });
            setActiveCatIdx(data.categories.length);
          }}
        >
          + Add Category
        </button>
      </div>

      {activeCat && (
        <CategoryStudioCore
          data={activeCat}
          onUpdate={(updatedCat) =>
            commit({
              layoutStyle: 'equipment_checklist_all',
              categories: data.categories.map((c, i) =>
                i === safeIdx ? updatedCat : c
              ),
            })
          }
        />
      )}
    </div>
  );
}
