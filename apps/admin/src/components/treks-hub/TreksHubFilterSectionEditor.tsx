import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Filter,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_TREKS_HUB_FILTER_DATA,
  DEFAULT_TREKS_HUB_QUICK_LINKS,
  normalizeTreksHubFilterData,
  serializeTreksHubFilterContent,
  TreksHubFilterData,
  TreksHubFilterOption,
  TreksHubQuickLink,
} from '../../lib/treksHubPresets';
import type { TreksHubSectionEditorBaseProps } from './TreksHubIcons';

type FilterEditorTab = 'quick_links' | 'filter_bar' | 'filter_options';
type FilterGroupKey = 'region' | 'duration' | 'difficulty' | 'season';

export function TreksHubFilterSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TreksHubSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<FilterEditorTab>('quick_links');
  const [selectedLinkIdx, setSelectedLinkIdx] = useState(0);
  const [activeOptionGroup, setActiveOptionGroup] = useState<FilterGroupKey>('region');

  const data = useMemo(
    () => normalizeTreksHubFilterData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: TreksHubFilterData) {
    onChange({
      heading: next.filterTitle || 'Filter Trekking Packages',
      subheading: next.quickLinksTitle || null,
      contentJson: serializeTreksHubFilterContent(contentJson, next),
    });
  }

  function update(patch: Partial<TreksHubFilterData>) {
    commit({ ...data, ...patch });
  }

  function updateQuickLink(idx: number, patch: Partial<TreksHubQuickLink>) {
    update({
      quickLinks: data.quickLinks.map((ql, i) => (i === idx ? { ...ql, ...patch } : ql)),
    });
  }

  function moveQuickLink(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.quickLinks.length) return;
    const copy = [...data.quickLinks];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ quickLinks: copy });
    setSelectedLinkIdx(target);
  }

  function addQuickLink() {
    const next = [
      ...data.quickLinks,
      { id: `ql-${Date.now()}`, label: 'New Region Hub', href: 'nepal-trekking-packages' },
    ];
    update({ quickLinks: next });
    setSelectedLinkIdx(next.length - 1);
  }

  function removeQuickLink(idx: number) {
    const next = data.quickLinks.filter((_, i) => i !== idx);
    update({ quickLinks: next });
    setSelectedLinkIdx((prev) => Math.max(0, Math.min(prev, next.length - 1)));
  }

  function getGroupOptions(group: FilterGroupKey): TreksHubFilterOption[] {
    switch (group) {
      case 'region':
        return data.regionOptions;
      case 'duration':
        return data.durationOptions;
      case 'difficulty':
        return data.difficultyOptions;
      case 'season':
        return data.seasonOptions;
    }
  }

  function setGroupOptions(group: FilterGroupKey, options: TreksHubFilterOption[]) {
    switch (group) {
      case 'region':
        update({ regionOptions: options });
        break;
      case 'duration':
        update({ durationOptions: options });
        break;
      case 'difficulty':
        update({ difficultyOptions: options });
        break;
      case 'season':
        update({ seasonOptions: options });
        break;
    }
  }

  const safeLinkIdx =
    data.quickLinks.length > 0 ? Math.min(selectedLinkIdx, data.quickLinks.length - 1) : -1;
  const activeLink = safeLinkIdx >= 0 ? data.quickLinks[safeLinkIdx] : null;
  const currentOptions = getGroupOptions(activeOptionGroup);

  return (
    <div className="home-hero-studio thub-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Regional Hub Quick Links &amp; Filter Bar Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the soft neutral band directly under the hero on <code>nepal-trekking-packages.html</code> — white card with 12 regional &amp; topical hub guide pills above the dark navy <code>.trek-finder-box</code> filter widget (Region, Duration, Difficulty, Best Season + Reset).
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              commit({
                ...DEFAULT_TREKS_HUB_FILTER_DATA,
                quickLinks: DEFAULT_TREKS_HUB_QUICK_LINKS.map((q) => ({ ...q })),
              });
              setSelectedLinkIdx(0);
            }}
          >
            <RotateCcw size={13} /> Load Page Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Card Grid
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="about-studio-surface about-studio-surface--tint thub-filter-preview-band">
        {data.showQuickLinks && (
          <div
            role="button"
            tabIndex={0}
            className={`thub-quick-links-card about-studio-zone${activeTab === 'quick_links' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('quick_links')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('quick_links')}
          >
            <div className="thub-quick-links-title">
              {data.quickLinksTitle || 'Explore Regional & Topical Hub Guides:'}
            </div>
            <div className="thub-quick-links-pills">
              {data.quickLinks.map((ql, idx) => (
                <button
                  key={ql.id || idx}
                  type="button"
                  className={`thub-quick-link-pill${activeTab === 'quick_links' && safeLinkIdx === idx ? ' is-selected' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveTab('quick_links');
                    setSelectedLinkIdx(idx);
                  }}
                >
                  {ql.label || 'Untitled Hub'}
                </button>
              ))}
            </div>
          </div>
        )}

        {data.showFilterBar && (
          <div
            role="button"
            tabIndex={0}
            className={`thub-finder-box about-studio-zone about-studio-zone--dark${activeTab !== 'quick_links' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('filter_bar')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('filter_bar')}
          >
            <div className="thub-finder-title">
              {data.filterTitle || 'Filter Trekking Packages'}
            </div>
            <div className="thub-finder-grid">
              <div className="thub-finder-field">
                <span>{data.regionLabel}</span>
                <div className="thub-finder-select-mock">
                  {data.regionOptions[0]?.label || 'All Regions'}
                </div>
              </div>
              <div className="thub-finder-field">
                <span>{data.durationLabel}</span>
                <div className="thub-finder-select-mock">
                  {data.durationOptions[0]?.label || 'All Durations'}
                </div>
              </div>
              <div className="thub-finder-field">
                <span>{data.difficultyLabel}</span>
                <div className="thub-finder-select-mock">
                  {data.difficultyOptions[0]?.label || 'All Levels'}
                </div>
              </div>
              <div className="thub-finder-field">
                <span>{data.seasonLabel}</span>
                <div className="thub-finder-select-mock">
                  {data.seasonOptions[0]?.label || 'All Seasons'}
                </div>
              </div>
              <div className="thub-finder-reset-mock">
                {data.resetButtonLabel || 'Reset Filters'}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'quick_links' ? ' active' : ''}`}
          onClick={() => setActiveTab('quick_links')}
        >
          Hub Quick Links ({data.quickLinks.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'filter_bar' ? ' active' : ''}`}
          onClick={() => setActiveTab('filter_bar')}
        >
          <Filter size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />
          Filter Bar Labels
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'filter_options' ? ' active' : ''}`}
          onClick={() => setActiveTab('filter_options')}
        >
          <SlidersHorizontal size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />
          Dropdown Options
        </button>
      </div>

      {activeTab === 'quick_links' && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.showQuickLinks}
                onChange={(e) => update({ showQuickLinks: e.target.checked })}
              />
              <span>Show Regional &amp; Topical Hub Quick Links bar</span>
            </label>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addQuickLink}>
              <Plus size={14} /> Add Hub Pill
            </button>
          </div>

          <div className="form-field">
            <label>Quick Links Heading Label</label>
            <input
              value={data.quickLinksTitle}
              onChange={(e) => update({ quickLinksTitle: e.target.value })}
              placeholder="Explore Regional & Topical Hub Guides:"
            />
          </div>

          {activeLink && safeLinkIdx >= 0 && (
            <div className="thub-selected-editor">
              <div className="thub-selected-editor-head">
                <strong>
                  Editing Pill #{safeLinkIdx + 1}: {activeLink.label || 'Untitled'}
                </strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeLinkIdx === 0}
                    onClick={() => moveQuickLink(safeLinkIdx, -1)}
                    title="Move left"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeLinkIdx === data.quickLinks.length - 1}
                    onClick={() => moveQuickLink(safeLinkIdx, 1)}
                    title="Move right"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeQuickLink(safeLinkIdx)}
                    title="Remove pill"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Pill Label</label>
                  <input
                    value={activeLink.label}
                    onChange={(e) => updateQuickLink(safeLinkIdx, { label: e.target.value })}
                    placeholder="Everest Hub"
                  />
                </div>
                <div className="form-field">
                  <label>Destination URL / Path</label>
                  <input
                    value={activeLink.href}
                    onChange={(e) => updateQuickLink(safeLinkIdx, { href: e.target.value })}
                    placeholder="everest-region-treks"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'filter_bar' && (
        <div className="about-studio-panel">
          <label className="about-studio-check" style={{ marginBottom: 14 }}>
            <input
              type="checkbox"
              checked={data.showFilterBar}
              onChange={(e) => update({ showFilterBar: e.target.checked })}
            />
            <span>Show dark navy interactive Trek Finder bar (<code>.trek-finder-box</code>)</span>
          </label>
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Filter Box Heading</label>
              <input
                value={data.filterTitle}
                onChange={(e) => update({ filterTitle: e.target.value })}
                placeholder="Filter Trekking Packages"
              />
            </div>
            <div className="form-field">
              <label>Reset Button Label</label>
              <input
                value={data.resetButtonLabel}
                onChange={(e) => update({ resetButtonLabel: e.target.value })}
                placeholder="Reset Filters"
              />
            </div>
            <div className="form-field">
              <label>Region Dropdown Label</label>
              <input
                value={data.regionLabel}
                onChange={(e) => update({ regionLabel: e.target.value })}
                placeholder="Region"
              />
            </div>
            <div className="form-field">
              <label>Duration Dropdown Label</label>
              <input
                value={data.durationLabel}
                onChange={(e) => update({ durationLabel: e.target.value })}
                placeholder="Duration"
              />
            </div>
            <div className="form-field">
              <label>Difficulty Dropdown Label</label>
              <input
                value={data.difficultyLabel}
                onChange={(e) => update({ difficultyLabel: e.target.value })}
                placeholder="Difficulty"
              />
            </div>
            <div className="form-field">
              <label>Best Season Dropdown Label</label>
              <input
                value={data.seasonLabel}
                onChange={(e) => update({ seasonLabel: e.target.value })}
                placeholder="Best Season"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'filter_options' && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
            {(
              [
                ['region', `Region (${data.regionOptions.length})`],
                ['duration', `Duration (${data.durationOptions.length})`],
                ['difficulty', `Difficulty (${data.difficultyOptions.length})`],
                ['season', `Season (${data.seasonOptions.length})`],
              ] as Array<[FilterGroupKey, string]>
            ).map(([gKey, gLabel]) => (
              <button
                key={gKey}
                type="button"
                className={`btn btn-sm ${activeOptionGroup === gKey ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveOptionGroup(gKey)}
              >
                {gLabel}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {currentOptions.map((opt, idx) => (
              <div key={`${activeOptionGroup}-${idx}`} className="thub-option-row">
                <input
                  value={opt.value}
                  onChange={(e) => {
                    const next = currentOptions.map((o, i) =>
                      i === idx ? { ...o, value: e.target.value } : o
                    );
                    setGroupOptions(activeOptionGroup, next);
                  }}
                  placeholder="value (e.g. everest)"
                  style={{ maxWidth: 180, fontFamily: 'monospace' }}
                />
                <input
                  value={opt.label}
                  onChange={(e) => {
                    const next = currentOptions.map((o, i) =>
                      i === idx ? { ...o, label: e.target.value } : o
                    );
                    setGroupOptions(activeOptionGroup, next);
                  }}
                  placeholder="Display label (e.g. Everest Region)"
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={currentOptions.length <= 1}
                  onClick={() =>
                    setGroupOptions(
                      activeOptionGroup,
                      currentOptions.filter((_, i) => i !== idx)
                    )
                  }
                  title="Remove option"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={() =>
              setGroupOptions(activeOptionGroup, [
                ...currentOptions,
                { value: 'custom', label: 'New Filter Option' },
              ])
            }
          >
            <Plus size={14} /> Add Option
          </button>
        </div>
      )}
    </div>
  );
}
