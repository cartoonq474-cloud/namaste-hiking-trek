import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_EQUIPMENT_SIDEBAR_DATA,
  EquipmentIconKey,
  EquipmentRelatedGuideLink,
  EquipmentSidebarNavData,
  EquipmentSidebarNavLink,
  normalizeEquipmentSidebarData,
  serializeEquipmentSidebarContent,
} from '../../lib/equipmentChecklistPresets';
import {
  EQUIPMENT_ICON_OPTIONS,
  EquipmentIcon,
  EquipmentSectionEditorBaseProps,
} from './EquipmentSectionIcons';

type SidebarTab = 'nav' | 'related';

export function EquipmentSidebarNavSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: EquipmentSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<SidebarTab>('nav');

  const data = useMemo(
    () => normalizeEquipmentSidebarData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: EquipmentSidebarNavData) {
    onChange({
      heading: next.title,
      subheading: `${next.navLinks.length} anchor links • ${next.relatedGuides.length} related guides`,
      contentJson: serializeEquipmentSidebarContent(contentJson, next),
    });
  }

  function update(patch: Partial<EquipmentSidebarNavData>) {
    commit({ ...data, ...patch });
  }

  function updateNavLink(idx: number, patch: Partial<EquipmentSidebarNavLink>) {
    update({
      navLinks: data.navLinks.map((l, i) => (i === idx ? { ...l, ...patch } : l)),
    });
  }

  function moveNavLink(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.navLinks.length) return;
    const copy = [...data.navLinks];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ navLinks: copy });
  }

  function updateRelated(idx: number, patch: Partial<EquipmentRelatedGuideLink>) {
    update({
      relatedGuides: data.relatedGuides.map((g, i) =>
        i === idx ? { ...g, ...patch } : g
      ),
    });
  }

  return (
    <div className="home-hero-studio eq-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Sticky Quick Navigation &amp; Related Guides Sidebar Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>aside &gt; .guide-sidebar-nav</code> in the 2-column <code>.guide-layout-split</code> on <code>/equipment-checklist</code> — sticky 340px card with icon-prefixed section jump links and Related Guides cross-links.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_EQUIPMENT_SIDEBAR_DATA,
                navLinks: DEFAULT_EQUIPMENT_SIDEBAR_DATA.navLinks.map((l) => ({ ...l })),
                relatedGuides: DEFAULT_EQUIPMENT_SIDEBAR_DATA.relatedGuides.map((g) => ({
                  ...g,
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load Sidebar Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Feature Block
            </button>
          )}
        </div>
      </div>

      {/* Live Split-Context Preview */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div className="eq-studio-sidebar-preview-layout">
          {/* Left muted layout context placeholder */}
          <div className="eq-studio-sidebar-context-skeleton" aria-hidden="true">
            <div className="eq-skel-bar eq-skel-bar--progress" />
            <div className="eq-skel-card">
              <div className="eq-skel-line eq-skel-line--title" />
              <div className="eq-skel-line" />
              <div className="eq-skel-line eq-skel-line--short" />
            </div>
            <div className="eq-skel-card">
              <div className="eq-skel-line eq-skel-line--title" />
              <div className="eq-skel-line" />
            </div>
            <div className="eq-skel-caption">
              Main Checklist Column (left) · Sticky Sidebar sits on the right (340px)
            </div>
          </div>

          {/* Right Live Sticky Sidebar Card */}
          <div className="eq-studio-sidebar-card">
            <div
              role="button"
              tabIndex={0}
              className={`about-studio-zone${activeTab === 'nav' ? ' is-active' : ''}`}
              style={{ padding: 6 }}
              onClick={() => setActiveTab('nav')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('nav')}
            >
              <h4 className="eq-studio-sidebar-title">{data.title}</h4>
              <ul className="eq-studio-sidebar-links">
                {data.navLinks.map((link, idx) => (
                  <li key={idx}>
                    <span className="eq-studio-sidebar-link-item">
                      <EquipmentIcon name={link.icon} size={15} />
                      <span>{link.label}</span>
                      <code className="eq-studio-sidebar-href">{link.href}</code>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              role="button"
              tabIndex={0}
              className={`eq-studio-sidebar-related about-studio-zone${activeTab === 'related' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('related')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('related')}
            >
              <h5>{data.relatedTitle}</h5>
              {data.relatedGuides.map((g, idx) => (
                <div key={idx} className="eq-studio-sidebar-related-link">
                  <span>→ {g.label}</span>
                  <code className="eq-studio-sidebar-href">/{g.href.replace(/^\/+/, '')}</code>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'nav' ? ' active' : ''}`}
          onClick={() => setActiveTab('nav')}
        >
          Category Jump Links ({data.navLinks.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'related' ? ' active' : ''}`}
          onClick={() => setActiveTab('related')}
        >
          Related Guides ({data.relatedGuides.length})
        </button>
      </div>

      {activeTab === 'nav' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Sidebar Heading</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Checklist Categories"
            />
          </div>

          <div className="about-studio-repeat-grid">
            {data.navLinks.map((link, idx) => (
              <div key={idx} className="nht-repeat-item">
                <div className="nht-repeat-item-head">
                  <span>Anchor Link #{idx + 1}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === 0}
                      onClick={() => moveNavLink(idx, -1)}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === data.navLinks.length - 1}
                      onClick={() => moveNavLink(idx, 1)}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      onClick={() =>
                        update({
                          navLinks: data.navLinks.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div className="form-field">
                  <label>Link Label</label>
                  <input
                    value={link.label}
                    onChange={(e) => updateNavLink(idx, { label: e.target.value })}
                    placeholder="1. Layering System"
                  />
                </div>
                <div className="cms-form-grid">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Target Anchor / URL</label>
                    <input
                      value={link.href}
                      onChange={(e) => updateNavLink(idx, { href: e.target.value })}
                      placeholder="#layering"
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Icon</label>
                    <select
                      value={link.icon}
                      onChange={(e) =>
                        updateNavLink(idx, { icon: e.target.value as EquipmentIconKey })
                      }
                    >
                      {EQUIPMENT_ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              update({
                navLinks: [
                  ...data.navLinks,
                  { label: 'New Section Link', href: '#section', icon: 'layers' },
                ],
              })
            }
          >
            <Plus size={14} /> Add Category Jump Link
          </button>
        </div>
      )}

      {activeTab === 'related' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Related Guides Heading</label>
            <input
              value={data.relatedTitle}
              onChange={(e) => update({ relatedTitle: e.target.value })}
              placeholder="Related Guides"
            />
          </div>

          <div className="about-studio-repeat-grid">
            {data.relatedGuides.map((guide, idx) => (
              <div key={idx} className="nht-repeat-item">
                <div className="nht-repeat-item-head">
                  <span>Related Guide #{idx + 1}</span>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() =>
                      update({
                        relatedGuides: data.relatedGuides.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="form-field">
                  <label>Guide Label</label>
                  <input
                    value={guide.label}
                    onChange={(e) => updateRelated(idx, { label: e.target.value })}
                    placeholder="Recommended Medical Kit"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Page Slug / URL</label>
                  <input
                    value={guide.href}
                    onChange={(e) => updateRelated(idx, { href: e.target.value })}
                    placeholder="recommended-medical-kit"
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              update({
                relatedGuides: [
                  ...data.relatedGuides,
                  { label: 'Nepal Visa Guide', href: 'nepal-visa' },
                ],
              })
            }
          >
            <Plus size={14} /> Add Related Guide Link
          </button>
        </div>
      )}
    </div>
  );
}
