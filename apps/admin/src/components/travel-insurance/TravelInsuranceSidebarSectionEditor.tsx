import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  MessageCircle,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA,
  InsuranceSidebarNavLink,
  InsuranceSidebarRelatedGuide,
  normalizeTravelInsuranceSidebarData,
  serializeTravelInsuranceSidebarContent,
  TravelInsuranceIconKey,
  TravelInsuranceSidebarData,
} from '../../lib/travelInsurancePresets';
import {
  renderTravelInsuranceIcon,
  TRAVEL_INSURANCE_ICON_OPTIONS,
  TravelInsuranceSectionEditorBaseProps,
} from './TravelInsuranceSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type SidebarTab = 'nav' | 'related' | 'verify';

export function TravelInsuranceSidebarSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelInsuranceSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<SidebarTab>('nav');

  const data = useMemo(
    () => normalizeTravelInsuranceSidebarData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: TravelInsuranceSidebarData) {
    onChange({
      heading: next.title,
      subheading: `${next.navLinks.length} anchor links • ${next.relatedGuides.length} related guides${next.verifyCardVisible ? ' • Verify CTA' : ''}`,
      contentJson: serializeTravelInsuranceSidebarContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelInsuranceSidebarData>) {
    commit({ ...data, ...patch });
  }

  function updateNavLink(idx: number, patch: Partial<InsuranceSidebarNavLink>) {
    const navLinks = data.navLinks.map((l, i) =>
      i === idx ? { ...l, ...patch } : l
    );
    update({ navLinks });
  }

  function addNavLink() {
    update({
      navLinks: [
        ...data.navLinks,
        { label: 'New Section Link', href: '#section', icon: 'shield_check' },
      ],
    });
  }

  function removeNavLink(idx: number) {
    if (data.navLinks.length <= 1) return;
    update({ navLinks: data.navLinks.filter((_, i) => i !== idx) });
  }

  function moveNavLink(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.navLinks.length) return;
    const navLinks = [...data.navLinks];
    const [moved] = navLinks.splice(idx, 1);
    navLinks.splice(target, 0, moved);
    update({ navLinks });
  }

  function updateRelated(
    idx: number,
    patch: Partial<InsuranceSidebarRelatedGuide>
  ) {
    const relatedGuides = data.relatedGuides.map((g, i) =>
      i === idx ? { ...g, ...patch } : g
    );
    update({ relatedGuides });
  }

  function addRelated() {
    update({
      relatedGuides: [
        ...data.relatedGuides,
        { label: 'Nepal Travel Guide', href: 'nepal-travel-guide' },
      ],
    });
  }

  function removeRelated(idx: number) {
    update({ relatedGuides: data.relatedGuides.filter((_, i) => i !== idx) });
  }

  return (
    <div className="home-hero-studio ins-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 8 · Sticky Sidebar, Related Guides &amp; Verify Policy CTA</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the right sticky column (<code>aside &gt; .guide-sidebar-nav</code>) on <code>/travel-insurance</code> — quick anchor links, Explore More Guides list, and the dark navy policy verification card with Inquiry + WhatsApp CTAs. Click any block in the preview to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA })}
          >
            <RotateCcw size={13} /> Reset Sidebar Defaults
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
        <div className="ins-studio-sidebar-shell">
          <div
            role="button"
            tabIndex={0}
            style={{
              cursor: 'pointer',
              borderRadius: 10,
              padding: 4,
              outline: activeTab === 'nav' ? '2px solid rgba(16,185,129,0.45)' : 'none',
            }}
            onClick={() => setActiveTab('nav')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('nav')}
          >
            <h4 className="ins-studio-sidebar-title">{data.title}</h4>
            <ul className="ins-studio-sidebar-links">
              {data.navLinks.map((link, idx) => (
                <li key={`${link.href}-${idx}`} className="ins-studio-sidebar-link">
                  {renderTravelInsuranceIcon(link.icon, 14)}
                  <span>{link.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            role="button"
            tabIndex={0}
            className="ins-studio-sidebar-related"
            style={{
              cursor: 'pointer',
              borderRadius: 10,
              outline: activeTab === 'related' ? '2px solid rgba(16,185,129,0.45)' : 'none',
              padding: 4,
            }}
            onClick={() => setActiveTab('related')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('related')}
          >
            <h4>{data.relatedTitle}</h4>
            {data.relatedGuides.map((guide, idx) => (
              <div key={`${guide.href}-${idx}`} className="ins-studio-sidebar-guide-link">
                <ArrowRight size={13} />
                <span>{guide.label}</span>
              </div>
            ))}
          </div>

          {data.verifyCardVisible && (
            <div
              role="button"
              tabIndex={0}
              className="ins-studio-verify-card"
              style={{
                cursor: 'pointer',
                outline: activeTab === 'verify' ? '2px solid #34d399' : 'none',
              }}
              onClick={() => setActiveTab('verify')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('verify')}
            >
              <h4 className="ins-studio-verify-title">{data.verifyTitle}</h4>
              <p className="ins-studio-verify-desc">{data.verifyDescription}</p>
              <div className="ins-studio-verify-actions">
                <div className="ins-studio-verify-btn-primary">
                  {data.verifyPrimaryLabel}
                </div>
                {data.verifyWhatsappLabel.trim() && (
                  <div className="ins-studio-verify-btn-wa">
                    <MessageCircle size={14} style={{ color: '#25d366' }} />
                    <span>{data.verifyWhatsappLabel}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'nav' ? ' active' : ''}`}
          onClick={() => setActiveTab('nav')}
        >
          Section Jump Links ({data.navLinks.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'related' ? ' active' : ''}`}
          onClick={() => setActiveTab('related')}
        >
          Explore More Guides ({data.relatedGuides.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'verify' ? ' active' : ''}`}
          onClick={() => setActiveTab('verify')}
        >
          Verify Policy CTA Card
        </button>
      </div>

      {activeTab === 'nav' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Sidebar Top Heading</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Insurance Guide"
            />
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
            }}
          >
            <strong style={{ fontSize: '0.82rem', color: '#334155' }}>
              In-Page Anchor Links
            </strong>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={addNavLink}
            >
              <Plus size={13} /> Add Link
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {data.navLinks.map((link, idx) => (
              <div
                key={`nav-${idx}`}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.2fr 0.9fr 1fr auto',
                  gap: 8,
                  alignItems: 'center',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 10,
                  padding: 8,
                }}
              >
                <input
                  value={link.label}
                  onChange={(e) => updateNavLink(idx, { label: e.target.value })}
                  placeholder="Label"
                />
                <input
                  value={link.href}
                  onChange={(e) => updateNavLink(idx, { href: e.target.value })}
                  placeholder="#coverage"
                />
                <select
                  value={link.icon}
                  onChange={(e) =>
                    updateNavLink(idx, {
                      icon: e.target.value as TravelInsuranceIconKey,
                    })
                  }
                >
                  {TRAVEL_INSURANCE_ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === 0}
                    onClick={() => moveNavLink(idx, -1)}
                    title="Move up"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === data.navLinks.length - 1}
                    onClick={() => moveNavLink(idx, 1)}
                    title="Move down"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.navLinks.length <= 1}
                    onClick={() => removeNavLink(idx)}
                    title="Remove link"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'related' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Related Guides Block Heading</label>
            <input
              value={data.relatedTitle}
              onChange={(e) => update({ relatedTitle: e.target.value })}
              placeholder="Explore More Guides"
            />
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
            }}
          >
            <strong style={{ fontSize: '0.82rem', color: '#334155' }}>
              Cross-Links
            </strong>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={addRelated}
            >
              <Plus size={13} /> Add Guide Link
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {data.relatedGuides.map((guide, idx) => (
              <div
                key={`rel-${idx}`}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr auto',
                  gap: 8,
                  alignItems: 'center',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 10,
                  padding: 8,
                }}
              >
                <input
                  value={guide.label}
                  onChange={(e) => updateRelated(idx, { label: e.target.value })}
                  placeholder="Recommended Medical Kit"
                />
                <input
                  value={guide.href}
                  onChange={(e) => updateRelated(idx, { href: e.target.value })}
                  placeholder="recommended-medical-kit"
                />
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() => removeRelated(idx)}
                  title="Remove guide link"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'verify' && (
        <div className="about-studio-panel">
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.84rem',
              fontWeight: 700,
              color: '#0f172a',
              marginBottom: 14,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={data.verifyCardVisible}
              onChange={(e) => update({ verifyCardVisible: e.target.checked })}
            />
            <span>Show dark "Verify Policy" CTA card in sidebar</span>
          </label>

          {data.verifyCardVisible && (
            <>
              <div className="form-field">
                <label>Card Title</label>
                <input
                  value={data.verifyTitle}
                  onChange={(e) => update({ verifyTitle: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Card Description</label>
                <RichTextarea
                  rows={2}
                  value={data.verifyDescription}
                  onChange={(e) =>
                    update({ verifyDescription: e.target.value })
                  }
                />
              </div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Primary Button Label</label>
                  <input
                    value={data.verifyPrimaryLabel}
                    onChange={(e) =>
                      update({ verifyPrimaryLabel: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Primary Button Action</label>
                  <select
                    value={data.verifyPrimaryAction}
                    onChange={(e) =>
                      update({
                        verifyPrimaryAction:
                          e.target.value === 'link' ? 'link' : 'inquiry',
                      })
                    }
                  >
                    <option value="inquiry">Open Inquiry Modal</option>
                    <option value="link">Navigate to URL</option>
                  </select>
                </div>
                {data.verifyPrimaryAction === 'link' && (
                  <div className="form-field">
                    <label>Primary Button URL</label>
                    <input
                      value={data.verifyPrimaryUrl}
                      onChange={(e) =>
                        update({ verifyPrimaryUrl: e.target.value })
                      }
                    />
                  </div>
                )}
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>WhatsApp Button Label</label>
                  <input
                    value={data.verifyWhatsappLabel}
                    onChange={(e) =>
                      update({ verifyWhatsappLabel: e.target.value })
                    }
                    placeholder="Chat on WhatsApp"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>WhatsApp URL</label>
                  <input
                    value={data.verifyWhatsappUrl}
                    onChange={(e) =>
                      update({ verifyWhatsappUrl: e.target.value })
                    }
                    placeholder="https://wa.me/9779849009919"
                  />
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
