import { useMemo } from 'react';
import { Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  GuideProfileBioDetailsData,
  GuideProfileSidebarDetails,
  normalizeGuideProfileBioDetailsData,
  serializeGuideProfileBioDetailsContent,
} from '../../lib/guideProfilePresets';
import type { GuideProfileSectionEditorBaseProps } from './GuideProfileHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

export function GuideProfileBioDetailsSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: GuideProfileSectionEditorBaseProps) {
  const data = useMemo(
    () => normalizeGuideProfileBioDetailsData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: GuideProfileBioDetailsData) {
    onChange({
      heading: next.heading,
      subheading: next.sidebar.role || null,
      contentJson: serializeGuideProfileBioDetailsContent(contentJson, next),
    });
  }

  function updateSidebar(patch: Partial<GuideProfileSidebarDetails>) {
    commit({ ...data, sidebar: { ...data.sidebar, ...patch } });
  }

  function updateParagraph(idx: number, val: string) {
    commit({
      ...data,
      paragraphs: data.paragraphs.map((p, i) => (i === idx ? val : p)),
    });
  }

  function addParagraph() {
    commit({ ...data, paragraphs: [...data.paragraphs, ''] });
  }

  function removeParagraph(idx: number) {
    if (data.paragraphs.length <= 1) return;
    commit({ ...data, paragraphs: data.paragraphs.filter((_, i) => i !== idx) });
  }

  return (
    <div className="home-hero-studio team-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Biography &amp; Sticky Sidebar Details</span>
          </div>
          <p className="home-hero-studio-desc">
            Edits the left-column mountain journey story alongside the sticky right-column <strong>Guide Profile Details</strong> card (also populates Person JSON-LD languages &amp; role).
          </p>
        </div>
        {allowModeSwitch && onSwitchToStandard && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
            Standard Text Block
          </button>
        )}
      </div>

      {/* Side-by-side Live Preview */}
      <div className="gp-bio-preview-grid">
        <div>
          <h4 style={{ margin: '0 0 10px', fontSize: '1.05rem', color: '#0f172a', borderBottom: '2px solid #f1f5f9', paddingBottom: 6 }}>
            {data.heading}
          </h4>
          {data.paragraphs.map((p, i) => (
            <p key={i} style={{ margin: '0 0 8px', fontSize: '0.82rem', color: '#475569', lineHeight: 1.6 }}>
              {p || <em style={{ color: '#94a3b8' }}>Empty paragraph…</em>}
            </p>
          ))}
        </div>
        <div className="gp-sidebar-preview">
          <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#0f172a', marginBottom: 10 }}>
            {data.sidebar.title}
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong style={{ display: 'block', color: '#0f172a' }}>Role &amp; Title:</strong>
            <span style={{ color: '#64748b' }}>{data.sidebar.role || '—'}</span>
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong style={{ display: 'block', color: '#0f172a' }}>Home District:</strong>
            <span style={{ color: '#64748b' }}>{data.sidebar.homeDistrict || '—'}</span>
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong style={{ display: 'block', color: '#0f172a' }}>Spoken Languages:</strong>
            <span style={{ color: '#64748b' }}>{data.sidebar.languages || '—'}</span>
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong style={{ display: 'block', color: '#0f172a' }}>Verified Qualifications:</strong>
            <span style={{ color: '#64748b' }}>{data.sidebar.qualifications || '—'}</span>
          </div>
          <div>
            <strong style={{ display: 'block', color: '#0f172a' }}>Operating Longevity:</strong>
            <span style={{ color: '#64748b' }}>{data.sidebar.longevity || '—'}</span>
          </div>
        </div>
      </div>

      {/* Biography Editor */}
      <div className="team-studio-item-editor">
        <div className="form-field">
          <label>Biography Section Heading</label>
          <input
            value={data.heading}
            onChange={(e) => commit({ ...data, heading: e.target.value })}
            placeholder="About & Mountain Journey"
          />
        </div>

        <div className="team-studio-subpanel">
          <div className="team-studio-subpanel-head">
            <span>Biography Paragraphs ({data.paragraphs.length})</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addParagraph}>
              <Plus size={13} /> Add Paragraph
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data.paragraphs.map((para, idx) => (
              <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <RichTextarea
                  rows={3}
                  value={para}
                  onChange={(e) => updateParagraph(idx, e.target.value)}
                  placeholder={`Paragraph ${idx + 1}…`}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={data.paragraphs.length <= 1}
                  onClick={() => removeParagraph(idx)}
                  aria-label="Remove paragraph"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sidebar Details Editor */}
      <div className="team-studio-item-editor">
        <div className="team-studio-item-editor-head">
          <strong>Sticky Sidebar — Guide Profile Details</strong>
        </div>

        <div className="form-grid-2">
          <div className="form-field">
            <label>Card Title</label>
            <input
              value={data.sidebar.title}
              onChange={(e) => updateSidebar({ title: e.target.value })}
              placeholder="Guide Profile Details"
            />
          </div>
          <div className="form-field">
            <label>Role &amp; Title</label>
            <input
              value={data.sidebar.role}
              onChange={(e) => updateSidebar({ role: e.target.value })}
              placeholder="Founder & Head of Trekking Operations"
            />
          </div>
        </div>

        <div className="form-grid-2">
          <div className="form-field">
            <label>Home District</label>
            <input
              value={data.sidebar.homeDistrict}
              onChange={(e) => updateSidebar({ homeDistrict: e.target.value })}
              placeholder="Dhading, Nepal"
            />
          </div>
          <div className="form-field">
            <label>Spoken Languages (comma-separated)</label>
            <input
              value={data.sidebar.languages}
              onChange={(e) => updateSidebar({ languages: e.target.value })}
              placeholder="English, Nepali, Hindi, Gurung"
            />
          </div>
        </div>

        <div className="form-field">
          <label>Verified Qualifications</label>
          <RichTextarea
            rows={2}
            value={data.sidebar.qualifications}
            onChange={(e) => updateSidebar({ qualifications: e.target.value })}
            placeholder="NATHM Guide License, NMA Alpine Climbing, Wilderness First Aid"
          />
        </div>

        <div className="form-grid-3">
          <div className="form-field">
            <label>Operating Longevity</label>
            <input
              value={data.sidebar.longevity}
              onChange={(e) => updateSidebar({ longevity: e.target.value })}
              placeholder="20 Years active mountain guiding"
            />
          </div>
          <div className="form-field">
            <label>Sidebar Request Button Label</label>
            <input
              value={data.sidebar.requestCtaLabel}
              onChange={(e) => updateSidebar({ requestCtaLabel: e.target.value })}
              placeholder="Request Lal"
            />
          </div>
          <div className="form-field">
            <label>All Team Button Label</label>
            <input
              value={data.sidebar.allTeamLabel}
              onChange={(e) => updateSidebar({ allTeamLabel: e.target.value })}
              placeholder="View All 13 Team Members"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
