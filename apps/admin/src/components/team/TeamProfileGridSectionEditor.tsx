import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_TEAM_GUIDES_DATA,
  DEFAULT_TEAM_LEADERSHIP_DATA,
  normalizeTeamProfileGridData,
  resolveTeamPreviewUrl,
  serializeTeamProfileGridContent,
  TeamIconKey,
  TeamProfileCardItem,
  TeamProfileDetailRow,
  TeamProfileGridData,
} from '../../lib/teamPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import { TEAM_ICON_OPTIONS, TeamIcon, TeamSectionEditorBaseProps } from './TeamSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

interface TeamProfileGridSectionEditorProps extends TeamSectionEditorBaseProps {
  variant: 'team_leadership_grid' | 'team_guides_grid';
}

type EditorTab = 'header' | 'members';

const OBJECT_POSITION_PRESETS = [
  { value: 'center 15%', label: 'Top-Center (15% — ideal for portraits)' },
  { value: 'center 20%', label: 'Upper-Center (20%)' },
  { value: 'center 25%', label: 'Slightly Above Center (25%)' },
  { value: 'center center', label: 'Center (50%)' },
  { value: 'center top', label: 'Top Edge (0%)' },
];

export function TeamProfileGridSectionEditor({
  variant,
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TeamProfileGridSectionEditorProps) {
  const isLeadership = variant === 'team_leadership_grid';
  const defaults = isLeadership ? DEFAULT_TEAM_LEADERSHIP_DATA : DEFAULT_TEAM_GUIDES_DATA;

  const [activeTab, setActiveTab] = useState<EditorTab>('members');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeTeamProfileGridData(variant, contentJson, heading, subheading),
    [variant, contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.members.length - 1));
  const activeMember = data.members[safeIdx];

  function commit(next: TeamProfileGridData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeTeamProfileGridContent(contentJson, next),
    });
  }

  function update(patch: Partial<TeamProfileGridData>) {
    commit({ ...data, ...patch });
  }

  function updateMember(idx: number, patch: Partial<TeamProfileCardItem>) {
    const next = data.members.map((m, i) => (i === idx ? { ...m, ...patch } : m));
    update({ members: next });
  }

  function updateDetail(
    memberIdx: number,
    detailIdx: number,
    patch: Partial<TeamProfileDetailRow>
  ) {
    const target = data.members[memberIdx];
    if (!target) return;
    const nextDetails = target.details.map((d, i) =>
      i === detailIdx ? { ...d, ...patch } : d
    );
    updateMember(memberIdx, { details: nextDetails });
  }

  function addDetail(memberIdx: number) {
    const target = data.members[memberIdx];
    if (!target) return;
    updateMember(memberIdx, {
      details: [
        ...target.details,
        { icon: 'shield_check', label: 'Certifications', value: '' },
      ],
    });
  }

  function removeDetail(memberIdx: number, detailIdx: number) {
    const target = data.members[memberIdx];
    if (!target || target.details.length <= 1) return;
    updateMember(memberIdx, {
      details: target.details.filter((_, i) => i !== detailIdx),
    });
  }

  function addMember() {
    const nextMember: TeamProfileCardItem = {
      name: isLeadership ? 'New Expedition Leader' : 'New Mountain Guide',
      role: isLeadership ? 'Senior Expedition Leader' : 'Licensed Mountain Guide',
      photoUrl: 'images/team/lal-gurung.avif',
      photoPosition: 'center 20%',
      badgeLabel: 'Dhading Native',
      badgeIcon: 'map_pin',
      details: [
        { icon: 'mountain', label: 'Experience', value: '10+ Years (Everest, Annapurna)' },
        { icon: 'shield_check', label: 'Certifications', value: 'NATHM Licensed, Wilderness First Aid' },
        { icon: 'compass', label: 'Specialties', value: 'High Passes, Safe Acclimatization' },
        { icon: 'globe', label: 'Languages', value: 'English, Nepali, Hindi' },
      ],
      quote: 'Every trek begins with safety, patience, and deep respect for the Himalayas.',
      profileLabel: 'View Profile →',
      profileUrl: 'team/',
      bookLabel: 'Book Guide →',
      bookOpensInquiry: true,
      bookUrl: '/custom-plan',
    };
    const next = [...data.members, nextMember];
    update({ members: next });
    setSelectedIdx(next.length - 1);
    setActiveTab('members');
  }

  function moveMember(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.members.length) return;
    const next = [...data.members];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    update({ members: next });
    setSelectedIdx(target);
  }

  function removeMember(idx: number) {
    if (data.members.length <= 1) return;
    const next = data.members.filter((_, i) => i !== idx);
    update({ members: next });
    setSelectedIdx(Math.max(0, idx - 1));
  }

  function handleMediaPick(item: PickableMedia) {
    if (!activeMember) return;
    updateMember(safeIdx, { photoUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  return (
    <div className="home-hero-studio team-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>
              {isLeadership
                ? 'Section 2 · Expedition Leadership Studio (4-Column Grid)'
                : 'Section 3 · Senior Licensed Mountain Guides Studio (3-Column Grid)'}
            </span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors{' '}
            <code>{isLeadership ? '#leadership-section .leadership-card-grid' : '#guides-section .guide-card-grid'}</code>{' '}
            on <code>team.html</code> — portrait crop &amp; region tag pill, emerald role badge,
            icon credential rows, copper-accent quote, and dual Profile / Book actions. Click any
            card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...defaults,
                members: defaults.members.map((m) => ({
                  ...m,
                  details: m.details.map((d) => ({ ...d })),
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load {isLeadership ? 'Leadership' : 'Guides'} Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Team Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div
        className={`team-studio-section-canvas ${
          data.surface === 'slate' ? 'team-studio-canvas--slate' : 'team-studio-canvas--white'
        }`}
      >
        <div
          role="button"
          tabIndex={0}
          className={`team-studio-section-head team-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3 className="team-studio-section-title">{data.heading}</h3>
          {data.subheading && <p className="team-studio-section-sub">{data.subheading}</p>}
        </div>

        <div className={`team-studio-profile-grid team-studio-profile-grid--cols-${data.columns}`}>
          {data.members.map((member, idx) => {
            const imgSrc = resolveTeamPreviewUrl(member.photoUrl);
            const isSelected = activeTab === 'members' && safeIdx === idx;
            return (
              <div
                key={`${member.name}-${idx}`}
                role="button"
                tabIndex={0}
                className={`team-studio-profile-card${isSelected ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedIdx(idx);
                  setActiveTab('members');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setSelectedIdx(idx);
                    setActiveTab('members');
                  }
                }}
              >
                <div className="team-studio-profile-img-box">
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={member.name}
                      style={{ objectPosition: member.photoPosition || 'center 20%' }}
                    />
                  ) : (
                    <div className="team-studio-profile-img-placeholder">No Photo</div>
                  )}
                  {member.badgeLabel && (
                    <span className="team-studio-region-tag">
                      <TeamIcon name={member.badgeIcon} size={11} />
                      <span>{member.badgeLabel}</span>
                    </span>
                  )}
                </div>

                <div className="team-studio-profile-body">
                  <div>
                    <div className="team-studio-profile-name">{member.name || 'Unnamed'}</div>
                    <div className="team-studio-profile-role">{member.role || 'Role'}</div>
                    <div className="team-studio-profile-info-list">
                      {member.details.map((row, dIdx) => (
                        <div key={dIdx} className="team-studio-profile-info-item">
                          <span className="team-studio-profile-info-icon">
                            <TeamIcon name={row.icon} size={13} />
                          </span>
                          <span>
                            {row.label ? <strong>{row.label}: </strong> : null}
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    {member.quote && (
                      <div className="team-studio-profile-quote">
                        &ldquo;{member.quote.replace(/^[“"]+|[”"]+$/g, '')}&rdquo;
                      </div>
                    )}
                    <div className="team-studio-profile-actions">
                      <span className="team-studio-btn-outline">
                        {member.profileLabel || 'View Profile →'}
                      </span>
                      <span className="team-studio-btn-primary">
                        {member.bookLabel || 'Book Guide →'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'members' ? ' active' : ''}`}
          onClick={() => setActiveTab('members')}
        >
          {isLeadership ? 'Leaders' : 'Guides'} ({data.members.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Header &amp; Grid Layout
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Title (H2)</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Section Subtitle</label>
            <RichTextarea
              rows={2}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Desktop Grid Columns</label>
              <select
                value={data.columns}
                onChange={(e) =>
                  update({ columns: Number(e.target.value) as 2 | 3 | 4 })
                }
              >
                <option value={4}>4 Columns (Leadership Default)</option>
                <option value={3}>3 Columns (Senior Guides Default)</option>
                <option value={2}>2 Columns (Wide Cards)</option>
              </select>
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Section Background Surface</label>
              <select
                value={data.surface}
                onChange={(e) =>
                  update({ surface: e.target.value as 'slate' | 'white' })
                }
              >
                <option value="slate">Soft Slate (#f8fafc)</option>
                <option value="white">Crisp White (#ffffff)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'members' && (
        <div className="about-studio-panel">
          <div className="team-studio-pill-bar">
            {data.members.map((m, idx) => (
              <button
                key={idx}
                type="button"
                className={`team-studio-pill-btn${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                #{idx + 1} {m.name || 'Member'}
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addMember}>
              <Plus size={13} /> Add {isLeadership ? 'Leader' : 'Guide'}
            </button>
          </div>

          {activeMember && (
            <div className="team-studio-item-editor">
              <div className="team-studio-item-editor-head">
                <strong>
                  Card #{safeIdx + 1}: {activeMember.name || 'Untitled'}
                </strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move earlier"
                    disabled={safeIdx === 0}
                    onClick={() => moveMember(safeIdx, -1)}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move later"
                    disabled={safeIdx === data.members.length - 1}
                    onClick={() => moveMember(safeIdx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Remove card"
                    disabled={data.members.length <= 1}
                    onClick={() => removeMember(safeIdx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Full Name</label>
                  <input
                    value={activeMember.name}
                    onChange={(e) => updateMember(safeIdx, { name: e.target.value })}
                    placeholder="e.g. Lal Gurung"
                  />
                </div>
                <div className="form-field">
                  <label>Role / Title (Uppercase Emerald)</label>
                  <input
                    value={activeMember.role}
                    onChange={(e) => updateMember(safeIdx, { role: e.target.value })}
                    placeholder="e.g. Founder & Head of Trekking Operations"
                  />
                </div>
                <div className="form-field">
                  <label>Top-Right Tag Pill Text</label>
                  <input
                    value={activeMember.badgeLabel}
                    onChange={(e) => updateMember(safeIdx, { badgeLabel: e.target.value })}
                    placeholder="e.g. Dhading Native, 22+ Yrs Veteran"
                  />
                </div>
                <div className="form-field">
                  <label>Top-Right Tag Icon</label>
                  <select
                    value={activeMember.badgeIcon}
                    onChange={(e) =>
                      updateMember(safeIdx, { badgeIcon: e.target.value as TeamIconKey })
                    }
                  >
                    {TEAM_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Portrait Photo URL</label>
                  <div className="nht-img-field-row">
                    {activeMember.photoUrl && (
                      <img
                        src={resolveTeamPreviewUrl(activeMember.photoUrl)}
                        alt=""
                        className="nht-img-preview"
                      />
                    )}
                    <input
                      value={activeMember.photoUrl}
                      onChange={(e) => updateMember(safeIdx, { photoUrl: e.target.value })}
                      placeholder="images/team/lal-gurung.avif"
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setShowMediaPicker(true)}
                    >
                      <ImagePlus size={14} /> Media
                    </button>
                  </div>
                </div>
                <div className="form-field">
                  <label>Portrait Focal Crop (object-position)</label>
                  <select
                    value={
                      OBJECT_POSITION_PRESETS.some((p) => p.value === activeMember.photoPosition)
                        ? activeMember.photoPosition
                        : 'center 20%'
                    }
                    onChange={(e) => updateMember(safeIdx, { photoPosition: e.target.value })}
                  >
                    {OBJECT_POSITION_PRESETS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Structured Info Rows */}
              <div className="team-studio-subpanel">
                <div className="team-studio-subpanel-head">
                  <span>Credential &amp; Info Rows ({activeMember.details.length})</span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => addDetail(safeIdx)}
                  >
                    <Plus size={12} /> Add Row
                  </button>
                </div>
                <div className="team-studio-detail-rows">
                  {activeMember.details.map((row, dIdx) => (
                    <div key={dIdx} className="team-studio-detail-row-edit">
                      <select
                        value={row.icon}
                        onChange={(e) =>
                          updateDetail(safeIdx, dIdx, {
                            icon: e.target.value as TeamIconKey,
                          })
                        }
                        aria-label="Row icon"
                      >
                        {TEAM_ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <input
                        value={row.label}
                        onChange={(e) => updateDetail(safeIdx, dIdx, { label: e.target.value })}
                        placeholder="Label (e.g. Experience)"
                      />
                      <input
                        value={row.value}
                        onChange={(e) => updateDetail(safeIdx, dIdx, { value: e.target.value })}
                        placeholder="Value (e.g. 20+ Years...)"
                      />
                      <button
                        type="button"
                        className="nht-icon-btn"
                        title="Remove row"
                        disabled={activeMember.details.length <= 1}
                        onClick={() => removeDetail(safeIdx, dIdx)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-field" style={{ marginTop: 12 }}>
                <label>Personal Quote (Copper-Orange Left Border Callout)</label>
                <RichTextarea
                  rows={2}
                  value={activeMember.quote}
                  onChange={(e) => updateMember(safeIdx, { quote: e.target.value })}
                  placeholder="Quote shown in italics above the card buttons..."
                />
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Profile Button Label</label>
                  <input
                    value={activeMember.profileLabel}
                    onChange={(e) => updateMember(safeIdx, { profileLabel: e.target.value })}
                    placeholder="View Profile →"
                  />
                </div>
                <div className="form-field">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <label>Profile Page URL</label>
                    {activeMember.profileUrl && /^\/?team\/[a-z0-9-]+$/i.test(activeMember.profileUrl.trim()) && (
                      <Link
                        to={`/guides?open=${encodeURIComponent(activeMember.profileUrl.trim().replace(/^\/+/, ''))}`}
                        style={{ fontSize: '0.75rem', fontWeight: 600, color: '#059669', textDecoration: 'none' }}
                      >
                        Edit Profile Page →
                      </Link>
                    )}
                  </div>
                  <input
                    value={activeMember.profileUrl}
                    onChange={(e) => updateMember(safeIdx, { profileUrl: e.target.value })}
                    placeholder="team/lal-gurung"
                  />
                </div>
                <div className="form-field">
                  <label>Book CTA Button Label</label>
                  <input
                    value={activeMember.bookLabel}
                    onChange={(e) => updateMember(safeIdx, { bookLabel: e.target.value })}
                    placeholder="Book Lal →"
                  />
                </div>
                <div className="form-field">
                  <label>Fallback Book URL (if modal disabled)</label>
                  <input
                    value={activeMember.bookUrl}
                    onChange={(e) => updateMember(safeIdx, { bookUrl: e.target.value })}
                    placeholder="/custom-plan"
                  />
                </div>
              </div>

              <label className="about-studio-check">
                <input
                  type="checkbox"
                  checked={activeMember.bookOpensInquiry}
                  onChange={(e) =>
                    updateMember(safeIdx, { bookOpensInquiry: e.target.checked })
                  }
                />
                <span>
                  Book button triggers the Custom Trip Inquiry Modal (<code>.open-inquiry-btn</code>)
                </span>
              </label>
            </div>
          )}
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title={`Select Portrait Photo for ${activeMember?.name || 'Team Member'}`}
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
