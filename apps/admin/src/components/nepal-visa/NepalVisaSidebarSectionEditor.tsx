import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_NEPAL_VISA_SIDEBAR_DATA,
  NepalVisaIconKey,
  NepalVisaRelatedGuideLink,
  NepalVisaSidebarData,
  NepalVisaSidebarNavItem,
  normalizeNepalVisaSidebarData,
  serializeNepalVisaSidebarContent,
} from '../../lib/nepalVisaPresets';
import {
  NEPAL_VISA_ICON_OPTIONS,
  NepalVisaSectionEditorBaseProps,
  renderNepalVisaIcon,
} from './NepalVisaSectionIcons';

type SidebarTab = 'nav' | 'related';

export function NepalVisaSidebarSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: NepalVisaSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<SidebarTab>('nav');
  const [selectedNavIdx, setSelectedNavIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeNepalVisaSidebarData(contentJson, heading),
    [contentJson, heading]
  );

  const safeNavIdx = Math.min(selectedNavIdx, Math.max(0, data.navLinks.length - 1));
  const selectedNav = data.navLinks[safeNavIdx];

  function commit(next: NepalVisaSidebarData) {
    onChange({
      heading: next.title,
      subheading: 'Sticky quick-navigation links and related Nepal travel guides.',
      contentJson: serializeNepalVisaSidebarContent(contentJson, next),
    });
  }

  function update(patch: Partial<NepalVisaSidebarData>) {
    commit({ ...data, ...patch });
  }

  function updateNav(idx: number, patch: Partial<NepalVisaSidebarNavItem>) {
    update({
      navLinks: data.navLinks.map((n, i) => (i === idx ? { ...n, ...patch } : n)),
    });
  }

  function addNav() {
    const next: NepalVisaSidebarNavItem = {
      id: `nav-${Date.now()}`,
      label: 'New Section Link',
      href: '#section',
      icon: 'file_text',
    };
    const navLinks = [...data.navLinks, next];
    update({ navLinks });
    setSelectedNavIdx(navLinks.length - 1);
    setActiveTab('nav');
  }

  function moveNav(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.navLinks.length) return;
    const copy = [...data.navLinks];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ navLinks: copy });
    setSelectedNavIdx(target);
  }

  function removeNav(idx: number) {
    const navLinks = data.navLinks.filter((_, i) => i !== idx);
    update({ navLinks });
    setSelectedNavIdx(Math.max(0, Math.min(idx, navLinks.length - 1)));
  }

  function updateRelated(idx: number, patch: Partial<NepalVisaRelatedGuideLink>) {
    update({
      relatedLinks: data.relatedLinks.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    });
  }

  function addRelated() {
    update({
      relatedLinks: [
        ...data.relatedLinks,
        {
          id: `rel-${Date.now()}`,
          label: 'Recommended Medical Kit',
          href: 'recommended-medical-kit',
        },
      ],
    });
  }

  function removeRelated(idx: number) {
    update({
      relatedLinks: data.relatedLinks.filter((_, i) => i !== idx),
    });
  }

  return (
    <div className="home-hero-studio nv-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 8 · Sticky Visa Guide Sidebar (aside &gt; .guide-sidebar-nav)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the right-hand sticky quick-navigation card on <code>/nepal-visa</code> — Table of Contents anchor links for all 6 visa sections plus the <strong>Next Travel Guide</strong> cross-links block.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_NEPAL_VISA_SIDEBAR_DATA })}
          >
            <RotateCcw size={13} /> Load Sidebar Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Grid Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="nv-preview-surface nv-sidebar-preview-stage">
        <div className="nv-sidebar-preview-hint">
          <span className="nv-sidebar-hint-pill">Right Column · 340px Sticky Card</span>
          <p>
            Stays pinned alongside the main Visa Guide body on desktop (<code>.guide-layout-split</code>) so travelers can jump directly to Fees, KTM Steps, Documents, Eligibility, Extensions, or FAQs.
          </p>
        </div>

        <aside className="nv-sidebar-card">
          <h4 className="nv-sidebar-title">{data.title || 'Visa Guide Sections'}</h4>
          <ul className="nv-sidebar-list">
            {data.navLinks.map((item, idx) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`nv-sidebar-link${activeTab === 'nav' && safeNavIdx === idx ? ' is-active' : ''}`}
                  onClick={() => {
                    setSelectedNavIdx(idx);
                    setActiveTab('nav');
                  }}
                >
                  {renderNepalVisaIcon(item.icon, 15)}
                  <span>{item.label}</span>
                  <code>{item.href}</code>
                </button>
              </li>
            ))}
          </ul>

          <div
            role="button"
            tabIndex={0}
            className={`nv-sidebar-related nv-zone${activeTab === 'related' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('related')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('related')}
          >
            <h5>{data.relatedHeading || 'Next Travel Guide'}</h5>
            {data.relatedLinks.map((rel) => (
              <div key={rel.id} className="nv-sidebar-related-link">
                → {rel.label}
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['nav', `Section Anchor Links (${data.navLinks.length})`],
            ['related', `Next Travel Guides (${data.relatedLinks.length})`],
          ] as Array<[SidebarTab, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`about-studio-tab${activeTab === key ? ' active' : ''}`}
            onClick={() => setActiveTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'nav' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Sidebar Card Title</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Visa Guide Sections"
            />
          </div>

          <div className="nv-chip-bar">
            {data.navLinks.map((n, idx) => (
              <button
                key={n.id}
                type="button"
                className={`nv-chip${safeNavIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedNavIdx(idx)}
              >
                {renderNepalVisaIcon(n.icon, 13)}
                <span>{n.label || `Link ${idx + 1}`}</span>
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addNav}>
              <Plus size={13} /> Add Anchor Link
            </button>
          </div>

          {selectedNav && (
            <div className="nv-editor-box">
              <div className="nv-editor-box-head">
                <strong>Editing Sidebar Link {safeNavIdx + 1}</strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move up"
                    disabled={safeNavIdx === 0}
                    onClick={() => moveNav(safeNavIdx, -1)}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move down"
                    disabled={safeNavIdx === data.navLinks.length - 1}
                    onClick={() => moveNav(safeNavIdx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Remove link"
                    disabled={data.navLinks.length <= 1}
                    onClick={() => removeNav(safeNavIdx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Link Label</label>
                  <input
                    value={selectedNav.label}
                    onChange={(e) => updateNav(safeNavIdx, { label: e.target.value })}
                    placeholder="2026 Visa Fees Table"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Target Anchor / URL</label>
                  <input
                    value={selectedNav.href}
                    onChange={(e) => updateNav(safeNavIdx, { href: e.target.value })}
                    placeholder="#fees"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Icon</label>
                  <select
                    value={selectedNav.icon}
                    onChange={(e) =>
                      updateNav(safeNavIdx, { icon: e.target.value as NepalVisaIconKey })
                    }
                  >
                    {NEPAL_VISA_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'related' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Related Guides Block Heading</label>
            <input
              value={data.relatedHeading}
              onChange={(e) => update({ relatedHeading: e.target.value })}
              placeholder="Next Travel Guide"
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data.relatedLinks.map((rel, idx) => (
              <div key={rel.id} className="nv-related-row">
                <input
                  value={rel.label}
                  onChange={(e) => updateRelated(idx, { label: e.target.value })}
                  placeholder="Equipment Packing Checklist"
                />
                <input
                  value={rel.href}
                  onChange={(e) => updateRelated(idx, { href: e.target.value })}
                  placeholder="equipment-checklist"
                />
                <button
                  type="button"
                  className="nht-icon-btn"
                  title="Remove related guide"
                  onClick={() => removeRelated(idx)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 12 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addRelated}>
              <Plus size={13} /> Add Next Travel Guide Link
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
