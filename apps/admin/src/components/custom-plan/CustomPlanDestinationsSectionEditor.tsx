import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Search, Sparkles, Trash2 } from 'lucide-react';
import {
  CustomPlanDestinationCategory,
  CustomPlanDestinationItem,
  CustomPlanDestinationsData,
  DEFAULT_CUSTOM_PLAN_DEST_TABS,
  DEFAULT_CUSTOM_PLAN_DESTINATIONS,
  DEFAULT_CUSTOM_PLAN_DESTINATIONS_DATA,
  normalizeCustomPlanDestinationsData,
  serializeCustomPlanDestinationsContent,
} from '../../lib/customPlanPresets';
import type { CustomPlanSectionEditorBaseProps } from './CustomPlanHeroSectionEditor';

type DestTab = 'catalog' | 'tabs_copy';

export function CustomPlanDestinationsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CustomPlanSectionEditorBaseProps) {
  const [editorTab, setEditorTab] = useState<DestTab>('catalog');
  const [previewCat, setPreviewCat] = useState<CustomPlanDestinationCategory>('all');
  const [previewQuery, setPreviewQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const data = useMemo(
    () => normalizeCustomPlanDestinationsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: CustomPlanDestinationsData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeCustomPlanDestinationsContent(contentJson, next),
    });
  }

  function update(patch: Partial<CustomPlanDestinationsData>) {
    commit({ ...data, ...patch });
  }

  function updateDest(idx: number, patch: Partial<CustomPlanDestinationItem>) {
    const next = data.destinations.map((d, i) => (i === idx ? { ...d, ...patch } : d));
    update({ destinations: next });
  }

  function addDest() {
    const fallbackGroup =
      previewCat === 'tour'
        ? 'Nepal Tour Packages'
        : previewCat === 'peak'
          ? 'Peak Climbing Expeditions'
          : 'Everest Region Treks';
    const nextItem: CustomPlanDestinationItem = {
      group: fallbackGroup,
      cat: previewCat === 'all' ? 'trek' : previewCat,
      name: 'New Himalayan Package',
      days: '12 Days',
    };
    const next = [...data.destinations, nextItem];
    update({ destinations: next });
    setSelectedIndex(next.length - 1);
  }

  function removeDest(idx: number) {
    const next = data.destinations.filter((_, i) => i !== idx);
    update({ destinations: next });
    if (selectedIndex >= next.length) {
      setSelectedIndex(Math.max(0, next.length - 1));
    }
  }

  const countsByCat = useMemo(() => {
    const counts: Record<CustomPlanDestinationCategory, number> = {
      all: data.destinations.length,
      trek: 0,
      tour: 0,
      peak: 0,
    };
    for (const d of data.destinations) {
      if (d.cat === 'trek') counts.trek += 1;
      else if (d.cat === 'tour') counts.tour += 1;
      else if (d.cat === 'peak') counts.peak += 1;
    }
    return counts;
  }, [data.destinations]);

  const filteredWithIndices = useMemo(() => {
    const q = previewQuery.trim().toLowerCase();
    return data.destinations
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => {
        if (previewCat !== 'all' && item.cat !== previewCat) return false;
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q) ||
          item.days.toLowerCase().includes(q)
        );
      });
  }, [data.destinations, previewCat, previewQuery]);

  const selectedItem = data.destinations[selectedIndex] || null;

  return (
    <div className="home-hero-studio cp-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · Searchable Destination / Trip Picker Catalog</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#cust-dest-menu</code> (<code>DESTINATIONS</code>) on{' '}
            <code>custom-plan.html</code> — searchable package dropdown with 4 category tabs (All,
            Treks, Tours, Peak Climbing), alpine-teal group headers, and duration pills. Click any
            package below to edit its group, category, name, or duration pill.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              commit({
                ...DEFAULT_CUSTOM_PLAN_DESTINATIONS_DATA,
                tabs: DEFAULT_CUSTOM_PLAN_DEST_TABS.map((t) => ({ ...t })),
                destinations: DEFAULT_CUSTOM_PLAN_DESTINATIONS.map((d) => ({ ...d })),
              });
              setSelectedIndex(0);
            }}
          >
            <RotateCcw size={13} /> Load All 52 Live Packages
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Grid Block
            </button>
          )}
        </div>
      </div>

      {/* Live Interactive Dropdown Preview */}
      <div className="cp-dest-preview-shell">
        <div className="cp-dest-dropdown">
          <div className="cp-dest-search-bar">
            <Search size={15} color="#64748b" />
            <input
              type="search"
              value={previewQuery}
              onChange={(e) => setPreviewQuery(e.target.value)}
              placeholder={data.searchPlaceholder}
            />
          </div>
          <div className="cp-dest-tabs" role="tablist" aria-label="Preview destination categories">
            {data.tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={previewCat === tab.key}
                className={`cp-dest-tab${previewCat === tab.key ? ' is-active' : ''}`}
                onClick={() => setPreviewCat(tab.key)}
              >
                <span>{tab.label}</span>
                <span className="cp-dest-tab-count">({countsByCat[tab.key]})</span>
              </button>
            ))}
          </div>

          <div className="cp-dest-list">
            {filteredWithIndices.length === 0 ? (
              <div style={{ padding: 18, textAlign: 'center', fontSize: '0.84rem', color: '#64748b' }}>
                {data.emptyStateText}
              </div>
            ) : (
              filteredWithIndices.map(({ item, idx }, renderPos) => {
                const prevGroup =
                  renderPos > 0 ? filteredWithIndices[renderPos - 1].item.group : '';
                const showGroup = item.group !== prevGroup;
                return (
                  <div key={`${item.name}-${idx}`}>
                    {showGroup && <div className="cp-dest-group-head">{item.group}</div>}
                    <button
                      type="button"
                      className={`cp-dest-row${selectedIndex === idx ? ' is-selected' : ''}`}
                      onClick={() => {
                        setSelectedIndex(idx);
                        setEditorTab('catalog');
                      }}
                    >
                      <span>{item.name}</span>
                      {item.days && <span className="cp-dest-days">{item.days}</span>}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${editorTab === 'catalog' ? ' active' : ''}`}
          onClick={() => setEditorTab('catalog')}
        >
          Selected Package &amp; Catalog ({data.destinations.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${editorTab === 'tabs_copy' ? ' active' : ''}`}
          onClick={() => setEditorTab('tabs_copy')}
        >
          Category Tabs &amp; Search Copy
        </button>
      </div>

      {editorTab === 'catalog' && (
        <div className="about-studio-panel">
          {selectedItem ? (
            <div className="nht-repeat-item is-selected-card" style={{ marginBottom: 14 }}>
              <div className="nht-repeat-item-head">
                <span>
                  Editing Package #{selectedIndex + 1}: <strong>{selectedItem.name}</strong>
                </span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  title="Remove package from destination picker"
                  onClick={() => removeDest(selectedIndex)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Package / Trip Name</label>
                  <input
                    value={selectedItem.name}
                    onChange={(e) => updateDest(selectedIndex, { name: e.target.value })}
                    placeholder="Everest Base Camp Trek"
                  />
                </div>
                <div className="form-field">
                  <label>Region / Group Header</label>
                  <input
                    value={selectedItem.group}
                    onChange={(e) => updateDest(selectedIndex, { group: e.target.value })}
                    placeholder="Everest Region Treks"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Category Tab</label>
                  <select
                    value={selectedItem.cat}
                    onChange={(e) =>
                      updateDest(selectedIndex, {
                        cat: e.target.value as CustomPlanDestinationCategory,
                      })
                    }
                  >
                    <option value="trek">Treks</option>
                    <option value="tour">Tours</option>
                    <option value="peak">Peak Climbing</option>
                    <option value="all">All / Custom Trip</option>
                  </select>
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Duration Pill Badge</label>
                  <input
                    value={selectedItem.days}
                    onChange={(e) => updateDest(selectedIndex, { days: e.target.value })}
                    placeholder="14 Days"
                  />
                </div>
              </div>
            </div>
          ) : (
            <p style={{ fontSize: '0.84rem', color: 'var(--nht-muted)' }}>
              No packages in the picker yet. Click below to add one.
            </p>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addDest}>
              <Plus size={14} /> Add Destination / Package
            </button>
            <span style={{ fontSize: '0.78rem', color: 'var(--nht-muted)' }}>
              Tip: Click any row in the live dropdown preview above to jump straight to editing it.
            </span>
          </div>
        </div>
      )}

      {editorTab === 'tabs_copy' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Search Box Placeholder</label>
              <input
                value={data.searchPlaceholder}
                onChange={(e) => update({ searchPlaceholder: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>No-Match Empty State Text</label>
              <input
                value={data.emptyStateText}
                onChange={(e) => update({ emptyStateText: e.target.value })}
              />
            </div>
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#0e2944', marginBottom: 8 }}>
            Category Filter Tab Labels
          </div>
          <div className="about-studio-repeat-grid">
            {data.tabs.map((tab, idx) => (
              <div key={tab.key} className="nht-repeat-item">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>
                    Tab <code>{tab.key}</code> Label
                  </label>
                  <input
                    value={tab.label}
                    onChange={(e) => {
                      const nextTabs = data.tabs.map((t, i) =>
                        i === idx ? { ...t, label: e.target.value } : t
                      );
                      update({ tabs: nextTabs });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
