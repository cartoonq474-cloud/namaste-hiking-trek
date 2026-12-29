import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_TRAVEL_GUIDE_SIDEBAR_DATA,
  normalizeTravelGuideSidebarData,
  serializeTravelGuideSidebarContent,
  TravelGuideIconKey,
  TravelGuideSidebarData,
  TravelGuideSubGuideLink,
  TravelGuideTocLink,
} from '../../lib/travelGuidePresets';
import {
  TRAVEL_GUIDE_ICON_OPTIONS,
  TravelGuideIcon,
  TravelGuideSectionEditorBaseProps,
} from './TravelGuideSectionIcons';

type SidebarTab = 'toc' | 'dedicated' | 'expert';

export function TravelGuideSidebarSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelGuideSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<SidebarTab>('toc');

  const data = useMemo(
    () => normalizeTravelGuideSidebarData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: TravelGuideSidebarData) {
    onChange({
      heading: next.tocTitle,
      subheading: next.expertBoxDesc || null,
      contentJson: serializeTravelGuideSidebarContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelGuideSidebarData>) {
    commit({ ...data, ...patch });
  }

  function updateTocLink(idx: number, patch: Partial<TravelGuideTocLink>) {
    update({
      tocLinks: data.tocLinks.map((l, i) => (i === idx ? { ...l, ...patch } : l)),
    });
  }

  function updateDedicatedLink(idx: number, patch: Partial<TravelGuideSubGuideLink>) {
    update({
      dedicatedLinks: data.dedicatedLinks.map((l, i) => (i === idx ? { ...l, ...patch } : l)),
    });
  }

  return (
    <div className="home-hero-studio tg-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 9 · Sticky Guide Sidebar Navigation (&lt;aside&gt; .guide-sidebar-nav)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the right-hand sticky <code>.guide-sidebar-nav</code> inside <code>.guide-layout-split</code> on <code>nepal-travel-guide.html</code> — Table of Contents jump links, Dedicated Sub-Guides links, and the mint "Ask an Expert" inquiry box.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_TRAVEL_GUIDE_SIDEBAR_DATA,
                tocLinks: DEFAULT_TRAVEL_GUIDE_SIDEBAR_DATA.tocLinks.map((l) => ({ ...l })),
                dedicatedLinks: DEFAULT_TRAVEL_GUIDE_SIDEBAR_DATA.dedicatedLinks.map((l) => ({
                  ...l,
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load Sidebar Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring sticky .guide-sidebar-nav inside split context */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div className="tg-studio-sidebar-preview-layout">
          <div className="tg-studio-sidebar-context-hint">
            <div className="tg-studio-context-pill">Left Column (.guide-body-content)</div>
            <p>
              Sections <strong>#seasons</strong>, <strong>#ams</strong>, <strong>#currency</strong>,{' '}
              <strong>#etiquette</strong>, <strong>#flights</strong>, and <strong>#faqs</strong>{' '}
              automatically pair alongside this sticky sidebar on desktop screens.
            </p>
          </div>

          <aside className="tg-studio-sidebar-card">
            <div
              role="button"
              tabIndex={0}
              className={`tg-studio-sidebar-block about-studio-zone${activeTab === 'toc' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('toc')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('toc')}
            >
              <div className="tg-studio-sidebar-title">{data.tocTitle}</div>
              <ul className="tg-studio-toc-list">
                {data.tocLinks.map((lnk, idx) => (
                  <li key={idx}>
                    <span className="tg-studio-toc-item">
                      <TravelGuideIcon name={lnk.icon} size={15} />
                      <span>{lnk.label}</span>
                      <code>{lnk.anchor}</code>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              role="button"
              tabIndex={0}
              className={`tg-studio-sidebar-block tg-studio-sidebar-divider about-studio-zone${activeTab === 'dedicated' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('dedicated')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('dedicated')}
            >
              <div className="tg-studio-sidebar-subhead">{data.dedicatedTitle}</div>
              <div className="tg-studio-dedicated-links">
                {data.dedicatedLinks.map((lnk, idx) => (
                  <span key={idx} className="tg-studio-dedicated-link">
                    → {lnk.label}
                  </span>
                ))}
              </div>
            </div>

            <div
              role="button"
              tabIndex={0}
              className={`tg-studio-expert-box about-studio-zone${activeTab === 'expert' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('expert')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('expert')}
            >
              <div className="tg-studio-expert-title">{data.expertBoxTitle}</div>
              <p className="tg-studio-expert-desc">{data.expertBoxDesc}</p>
              <span className="tg-studio-expert-btn">{data.expertButtonLabel}</span>
            </div>
          </aside>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'toc' ? ' active' : ''}`}
          onClick={() => setActiveTab('toc')}
        >
          Table of Contents ({data.tocLinks.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'dedicated' ? ' active' : ''}`}
          onClick={() => setActiveTab('dedicated')}
        >
          Dedicated Guides ({data.dedicatedLinks.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'expert' ? ' active' : ''}`}
          onClick={() => setActiveTab('expert')}
        >
          Ask an Expert Card
        </button>
      </div>

      {activeTab === 'toc' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Table of Contents Heading</label>
            <input
              value={data.tocTitle}
              onChange={(e) => update({ tocTitle: e.target.value })}
              placeholder="Guide Table of Contents"
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
            {data.tocLinks.map((lnk, idx) => (
              <div
                key={idx}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '170px 1fr 140px auto',
                  gap: 8,
                  alignItems: 'center',
                }}
              >
                <select
                  value={lnk.icon}
                  onChange={(e) =>
                    updateTocLink(idx, { icon: e.target.value as TravelGuideIconKey })
                  }
                >
                  {TRAVEL_GUIDE_ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <input
                  value={lnk.label}
                  onChange={(e) => updateTocLink(idx, { label: e.target.value })}
                  placeholder="Section link label"
                />
                <input
                  value={lnk.anchor}
                  onChange={(e) => updateTocLink(idx, { anchor: e.target.value })}
                  placeholder="#seasons"
                />
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={data.tocLinks.length <= 1}
                  onClick={() =>
                    update({ tocLinks: data.tocLinks.filter((_, i) => i !== idx) })
                  }
                  title="Remove TOC link"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              update({
                tocLinks: [
                  ...data.tocLinks,
                  { icon: 'compass', label: 'New Section Link', anchor: '#section' },
                ],
              })
            }
          >
            <Plus size={14} /> Add TOC Link
          </button>
        </div>
      )}

      {activeTab === 'dedicated' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Sub-Guides Block Title</label>
            <input
              value={data.dedicatedTitle}
              onChange={(e) => update({ dedicatedTitle: e.target.value })}
              placeholder="Explore Dedicated Guides"
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
            {data.dedicatedLinks.map((lnk, idx) => (
              <div
                key={idx}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr auto',
                  gap: 8,
                  alignItems: 'center',
                }}
              >
                <input
                  value={lnk.label}
                  onChange={(e) => updateDedicatedLink(idx, { label: e.target.value })}
                  placeholder="Nepal Tourist Visa Guide"
                />
                <input
                  value={lnk.url}
                  onChange={(e) => updateDedicatedLink(idx, { url: e.target.value })}
                  placeholder="nepal-visa"
                />
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={data.dedicatedLinks.length <= 1}
                  onClick={() =>
                    update({
                      dedicatedLinks: data.dedicatedLinks.filter((_, i) => i !== idx),
                    })
                  }
                  title="Remove sub-guide link"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              update({
                dedicatedLinks: [
                  ...data.dedicatedLinks,
                  { label: 'New Dedicated Guide', url: 'nepal-travel-guide' },
                ],
              })
            }
          >
            <Plus size={14} /> Add Sub-Guide Link
          </button>
        </div>
      )}

      {activeTab === 'expert' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Mint Box Title</label>
              <input
                value={data.expertBoxTitle}
                onChange={(e) => update({ expertBoxTitle: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>CTA Button Label</label>
              <input
                value={data.expertButtonLabel}
                onChange={(e) => update({ expertButtonLabel: e.target.value })}
              />
            </div>
          </div>
          <div className="form-field">
            <label>Short Supporting Copy</label>
            <input
              value={data.expertBoxDesc}
              onChange={(e) => update({ expertBoxDesc: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Fallback Button URL (if not opening inquiry modal)</label>
            <input
              value={data.expertButtonUrl}
              onChange={(e) => update({ expertButtonUrl: e.target.value })}
              placeholder="/contact"
            />
          </div>
          <label className="about-studio-check">
            <input
              type="checkbox"
              checked={data.expertButtonOpensInquiry}
              onChange={(e) => update({ expertButtonOpensInquiry: e.target.checked })}
            />
            <span>
              Button triggers the interactive Inquiry Modal (<code>.open-inquiry-btn</code>)
            </span>
          </label>
        </div>
      )}
    </div>
  );
}
