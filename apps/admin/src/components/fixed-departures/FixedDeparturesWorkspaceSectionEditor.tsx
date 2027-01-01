import { useMemo, useState } from 'react';
import { CalendarDays, RotateCcw, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  DEFAULT_FIXED_DEPARTURES_WORKSPACE_DATA,
  FixedDeparturesWorkspaceData,
  normalizeFixedDeparturesWorkspaceData,
  serializeFixedDeparturesWorkspaceContent,
} from '../../lib/fixedDeparturesPresets';
import type { FixedDeparturesSectionEditorBaseProps } from './FixedDeparturesHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

type WorkspaceTab = 'labels' | 'private_banner';

export function FixedDeparturesWorkspaceSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: FixedDeparturesSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('private_banner');

  const data = useMemo(
    () => normalizeFixedDeparturesWorkspaceData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: FixedDeparturesWorkspaceData) {
    onChange({
      heading: next.resultsTitle,
      subheading: next.resultsSub || null,
      contentJson: serializeFixedDeparturesWorkspaceContent(contentJson, next),
    });
  }

  function update(patch: Partial<FixedDeparturesWorkspaceData>) {
    commit({ ...data, ...patch });
  }

  function updateBanner(patch: Partial<FixedDeparturesWorkspaceData['privateBanner']>) {
    commit({
      ...data,
      privateBanner: { ...data.privateBanner, ...patch },
    });
  }

  return (
    <div className="home-hero-studio blogs-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Interactive Departures Schedule &amp; Private Banner</span>
          </div>
          <p className="home-hero-studio-desc">
            Controls the sticky facet filter sidebar labels, season legend, results header, and the Private Departure fallback banner on <code>fixed-departures.html</code>. Live trek departure dates sync automatically from the Departures manager.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <Link
            to="/departures"
            className="btn btn-primary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
          >
            <CalendarDays size={13} /> Manage Live Dates
          </Link>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_FIXED_DEPARTURES_WORKSPACE_DATA,
                privateBanner: { ...DEFAULT_FIXED_DEPARTURES_WORKSPACE_DATA.privateBanner },
              })
            }
          >
            <RotateCcw size={13} /> Load Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Grid Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Callout */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 220px) 1fr', gap: 16 }}>
          <div
            role="button"
            tabIndex={0}
            className={`about-studio-zone${activeTab === 'labels' ? ' is-active' : ''}`}
            style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14 }}
            onClick={() => setActiveTab('labels')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('labels')}
          >
            <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 8 }}>{data.sidebarTitle}</div>
            <div
              style={{
                fontSize: '0.76rem',
                color: '#64748b',
                border: '1px solid #cbd5e1',
                borderRadius: 8,
                padding: '6px 10px',
                marginBottom: 10,
              }}
            >
              {data.searchPlaceholder}
            </div>
            <div style={{ fontSize: '0.74rem', color: '#475569', display: 'grid', gap: 6 }}>
              <span>☑ Trekking Packages</span>
              <span>☑ Trekking Region</span>
              <span>☑ Availability &amp; Offers</span>
              <span>▸ Duration · Difficulty · Price</span>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 12 }}>
            <div
              role="button"
              tabIndex={0}
              className={`about-studio-zone${activeTab === 'labels' ? ' is-active' : ''}`}
              style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14 }}
              onClick={() => setActiveTab('labels')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('labels')}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <div style={{ fontWeight: 800, color: '#0c2b4e' }}>{data.resultsTitle}</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{data.seasonLegend}</div>
                </div>
                <span style={{ fontSize: '0.74rem', padding: '4px 10px', borderRadius: 999, background: '#ecfdf5', color: '#047857', fontWeight: 700 }}>
                  Live CMS Sync Active
                </span>
              </div>
            </div>

            {data.privateBanner.enabled && (
              <div
                role="button"
                tabIndex={0}
                className={`about-studio-zone about-studio-zone--dark${activeTab === 'private_banner' ? ' is-active' : ''}`}
                style={{
                  background: 'linear-gradient(135deg, #071d36 0%, #0c2b4e 100%)',
                  color: '#fff',
                  borderRadius: 12,
                  padding: '16px 18px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 14,
                  flexWrap: 'wrap',
                }}
                onClick={() => setActiveTab('private_banner')}
                onKeyDown={(e) => e.key === 'Enter' && setActiveTab('private_banner')}
              >
                <div style={{ maxWidth: 420 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 4 }}>{data.privateBanner.heading}</div>
                  <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>{data.privateBanner.description}</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <span style={{ padding: '7px 14px', borderRadius: 8, background: '#059669', fontSize: '0.78rem', fontWeight: 700 }}>
                    {data.privateBanner.primaryCtaLabel}
                  </span>
                  {data.privateBanner.whatsappLabel && (
                    <span style={{ padding: '7px 14px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.35)', fontSize: '0.78rem', fontWeight: 600 }}>
                      {data.privateBanner.whatsappLabel}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'private_banner' ? ' active' : ''}`}
          onClick={() => setActiveTab('private_banner')}
        >
          Private Departure Banner
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'labels' ? ' active' : ''}`}
          onClick={() => setActiveTab('labels')}
        >
          Sidebar &amp; Results Labels
        </button>
      </div>

      {activeTab === 'private_banner' && (
        <div className="about-studio-panel">
          <div style={{ marginBottom: 14 }}>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.privateBanner.enabled}
                onChange={(e) => updateBanner({ enabled: e.target.checked })}
              />
              <span>Show Private Departure Fallback Banner below departures feed</span>
            </label>
          </div>
          <div className="form-field">
            <label>Banner Heading</label>
            <input
              type="text"
              value={data.privateBanner.heading}
              onChange={(e) => updateBanner({ heading: e.target.value })}
              placeholder="Don't see your ideal departure date?"
            />
          </div>
          <div className="form-field">
            <label>Banner Description</label>
            <RichTextarea
              value={data.privateBanner.description}
              onChange={(e) => updateBanner({ description: e.target.value })}
              rows={2}
              placeholder="Start any of our 39 Nepal treks privately on the exact day you land..."
            />
          </div>
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Primary Inquiry Button Label</label>
              <input
                type="text"
                value={data.privateBanner.primaryCtaLabel}
                onChange={(e) => updateBanner({ primaryCtaLabel: e.target.value })}
                placeholder="Request Private Date"
              />
            </div>
            <div className="form-field">
              <label>Inquiry Modal Trip Title</label>
              <input
                type="text"
                value={data.privateBanner.inquiryTitle}
                onChange={(e) => updateBanner({ inquiryTitle: e.target.value })}
                placeholder="Custom Private Departure"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>WhatsApp Button Label</label>
              <input
                type="text"
                value={data.privateBanner.whatsappLabel}
                onChange={(e) => updateBanner({ whatsappLabel: e.target.value })}
                placeholder="Chat on WhatsApp"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>WhatsApp URL</label>
              <input
                type="text"
                value={data.privateBanner.whatsappUrl}
                onChange={(e) => updateBanner({ whatsappUrl: e.target.value })}
                placeholder="https://wa.me/9779849009919"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'labels' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Sidebar Heading</label>
              <input
                type="text"
                value={data.sidebarTitle}
                onChange={(e) => update({ sidebarTitle: e.target.value })}
                placeholder="Filter Departures"
              />
            </div>
            <div className="form-field">
              <label>Search Input Placeholder</label>
              <input
                type="text"
                value={data.searchPlaceholder}
                onChange={(e) => update({ searchPlaceholder: e.target.value })}
                placeholder="Search trek packages…"
              />
            </div>
            <div className="form-field">
              <label>Results Feed Title</label>
              <input
                type="text"
                value={data.resultsTitle}
                onChange={(e) => update({ resultsTitle: e.target.value })}
                placeholder="Upcoming Fixed Departures"
              />
            </div>
            <div className="form-field">
              <label>Peak Season Legend</label>
              <input
                type="text"
                value={data.seasonLegend}
                onChange={(e) => update({ seasonLegend: e.target.value })}
                placeholder="Peak Nepal Trekking Season (Mar–May & Sep–Nov)"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Show All Packages Button</label>
              <input
                type="text"
                value={data.showAllTreksLabel}
                onChange={(e) => update({ showAllTreksLabel: e.target.value })}
                placeholder="Show all 39 packages"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Load More Button Label</label>
              <input
                type="text"
                value={data.loadMoreLabel}
                onChange={(e) => update({ loadMoreLabel: e.target.value })}
                placeholder="Show More Departures"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
