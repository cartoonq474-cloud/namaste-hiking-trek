import { useMemo, useState } from 'react';
import { ImagePlus, Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  GUIDE_TEAM_GROUP_LABELS,
  GuideFastFactItem,
  GuideProfileHeroData,
  GuideTeamGroup,
  normalizeGuideProfileHeroData,
  resolveGuideProfilePreviewUrl,
  serializeGuideProfileHeroContent,
} from '../../lib/guideProfilePresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import { RichTextarea } from '../ui/RichTextEditor';

export interface GuideProfileSectionEditorBaseProps {
  heading: string | null;
  subheading: string | null;
  contentJson: Record<string, unknown>;
  onChange: (patch: {
    heading?: string | null;
    subheading?: string | null;
    contentJson?: Record<string, unknown>;
  }) => void;
  allowModeSwitch?: boolean;
  onSwitchToStandard?: () => void;
}

const OBJECT_POSITIONS = [
  { value: 'center 15%', label: 'Top-Center (15%)' },
  { value: 'center 20%', label: 'Upper-Center (20%)' },
  { value: 'center 25%', label: 'Slightly Above Center (25%)' },
  { value: 'center center', label: 'Center (50%)' },
];

export function GuideProfileHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: GuideProfileSectionEditorBaseProps) {
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeGuideProfileHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: GuideProfileHeroData) {
    onChange({
      heading: next.name,
      subheading: next.summaryLine,
      contentJson: serializeGuideProfileHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<GuideProfileHeroData>) {
    commit({ ...data, ...patch });
  }

  function updateFact(idx: number, patch: Partial<GuideFastFactItem>) {
    update({
      fastFacts: data.fastFacts.map((f, i) => (i === idx ? { ...f, ...patch } : f)),
    });
  }

  function addFact() {
    update({ fastFacts: [...data.fastFacts, { value: '100%', label: 'Verified' }] });
  }

  function removeFact(idx: number) {
    if (data.fastFacts.length <= 1) return;
    update({ fastFacts: data.fastFacts.filter((_, i) => i !== idx) });
  }

  function handleMediaPick(item: PickableMedia) {
    update({ photoUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  const previewImg = resolveGuideProfilePreviewUrl(data.photoUrl);

  return (
    <div className="home-hero-studio team-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Guide Profile Hero &amp; Fast Facts</span>
          </div>
          <p className="home-hero-studio-desc">
            Controls the portrait photo, licensed badge, role headline, quote callout, inquiry/WhatsApp CTAs, and 4 fast-fact cards at the top of the profile page.
          </p>
        </div>
        {allowModeSwitch && onSwitchToStandard && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
            Standard Hero Block
          </button>
        )}
      </div>

      {/* Live Preview */}
      <div className="gp-hero-preview">
        <div className="gp-hero-preview-grid">
          <div className="gp-hero-photo-box">
            {previewImg ? (
              <img
                src={previewImg}
                alt={data.name}
                style={{ objectPosition: data.photoPosition || 'center 20%' }}
              />
            ) : null}
            {data.badgeLabel && (
              <div className="gp-hero-badge-bar">
                <span className="gp-hero-tag-pill">{data.badgeLabel}</span>
              </div>
            )}
          </div>
          <div>
            <div className="gp-hero-role">{data.role}</div>
            <h3 className="gp-hero-name">{data.name}</h3>
            {data.summaryLine && <p className="gp-hero-summary">{data.summaryLine}</p>}
            {data.quote && <div className="gp-hero-quote">&ldquo;{data.quote}&rdquo;</div>}
            <div className="gp-facts-row">
              {data.fastFacts.map((f, idx) => (
                <div key={idx} className="gp-fact-card">
                  <div className="gp-fact-val">{f.value}</div>
                  <div className="gp-fact-lbl">{f.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Editor Fields */}
      <div className="team-studio-item-editor">
        <div className="form-grid-2">
          <div className="form-field">
            <label>Full Name</label>
            <input
              value={data.name}
              onChange={(e) => update({ name: e.target.value })}
              placeholder="e.g. Lal Gurung"
            />
          </div>
          <div className="form-field">
            <label>Role / Title</label>
            <input
              value={data.role}
              onChange={(e) => update({ role: e.target.value })}
              placeholder="e.g. Founder & Head of Trekking Operations"
            />
          </div>
        </div>

        <div className="form-grid-3">
          <div className="form-field">
            <label>Team Category</label>
            <select
              value={data.teamGroup}
              onChange={(e) => update({ teamGroup: e.target.value as GuideTeamGroup })}
            >
              {(Object.keys(GUIDE_TEAM_GROUP_LABELS) as GuideTeamGroup[]).map((g) => (
                <option key={g} value={g}>
                  {GUIDE_TEAM_GROUP_LABELS[g]}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label>Photo Badge Pill</label>
            <input
              value={data.badgeLabel}
              onChange={(e) => update({ badgeLabel: e.target.value })}
              placeholder="Govt. Licensed Guide"
            />
          </div>
          <div className="form-field">
            <label>Portrait Focal Crop</label>
            <select
              value={data.photoPosition}
              onChange={(e) => update({ photoPosition: e.target.value })}
            >
              {OBJECT_POSITIONS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-field">
          <label>Portrait Photo URL</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              value={data.photoUrl}
              onChange={(e) => update({ photoUrl: e.target.value })}
              placeholder="images/team/lal-gurung.avif"
              style={{ flex: 1 }}
            />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowMediaPicker(true)}
            >
              <ImagePlus size={14} /> Media Library
            </button>
          </div>
        </div>

        <div className="form-field">
          <label>Experience &amp; Region Summary Line</label>
          <input
            value={data.summaryLine}
            onChange={(e) => update({ summaryLine: e.target.value })}
            placeholder="Dhading, Nepal · 20 Years Experience · 100+ Everest · 80+ Annapurna"
          />
        </div>

        <div className="form-field">
          <label>Featured Quote</label>
          <RichTextarea
            rows={2}
            value={data.quote}
            onChange={(e) => update({ quote: e.target.value })}
            placeholder="Personal philosophy or guiding motto…"
          />
        </div>

        <div className="form-grid-2">
          <div className="form-field">
            <label>Primary Request CTA Label</label>
            <input
              value={data.primaryCtaLabel}
              onChange={(e) => update({ primaryCtaLabel: e.target.value })}
              placeholder="Request Lal for Your Trek"
            />
          </div>
          <div className="form-field">
            <label>Secondary WhatsApp Button</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 8 }}>
              <input
                value={data.secondaryCtaLabel}
                onChange={(e) => update({ secondaryCtaLabel: e.target.value })}
                placeholder="WhatsApp Us"
              />
              <input
                value={data.secondaryCtaUrl}
                onChange={(e) => update({ secondaryCtaUrl: e.target.value })}
                placeholder="https://wa.me/9779849009919"
              />
            </div>
          </div>
        </div>

        {/* Fast Facts */}
        <div className="team-studio-subpanel">
          <div className="team-studio-subpanel-head">
            <span>Fast Facts Row ({data.fastFacts.length})</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addFact}>
              <Plus size={13} /> Add Stat
            </button>
          </div>
          <div className="team-studio-detail-rows">
            {data.fastFacts.map((fact, idx) => (
              <div
                key={idx}
                style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, alignItems: 'center' }}
              >
                <input
                  value={fact.value}
                  onChange={(e) => updateFact(idx, { value: e.target.value })}
                  placeholder="20 Years"
                />
                <input
                  value={fact.label}
                  onChange={(e) => updateFact(idx, { label: e.target.value })}
                  placeholder="Experience"
                />
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={data.fastFacts.length <= 1}
                  onClick={() => removeFact(idx)}
                  aria-label="Remove stat"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showMediaPicker && (
        <MediaPickerModal
          title="Select Guide Portrait"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
