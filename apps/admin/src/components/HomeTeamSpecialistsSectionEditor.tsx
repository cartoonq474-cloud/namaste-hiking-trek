import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Headphones,
  ImagePlus,
  Link2,
  MessageCircle,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Type,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  ADDITIONAL_GUIDE_PRESETS,
  cloneDefaultHomeTeamSpecialistsData,
  composeTeamSpecialistsHeading,
  createBlankSpecialistCard,
  DEFAULT_TEAM_SPECIALISTS_HEADING,
  DEFAULT_TEAM_SPECIALISTS_SUBHEADING,
  HomeTeamDirectoryCta,
  HomeTeamSpecialistCard,
  HomeTeamSpecialistsData,
  HomeTeamSupportBanner,
  normalizeHomeTeamSpecialistsData,
  serializeHomeTeamSpecialistsContent,
  TEAM_PHOTO_POSITION_OPTIONS,
  TEAM_PROFILE_ROUTE_SUGGESTIONS,
} from '../lib/homeTeamSpecialistsPresets';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { RichTextarea } from './ui/RichTextEditor';

type EditorTab = 'inspector' | 'roster' | 'support' | 'header';
type MediaTarget = { kind: 'member'; index: number } | { kind: 'supportAvatar' } | null;

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

function resolvePreviewUrl(src: string): string {
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

export interface HomeTeamSpecialistsSectionEditorProps {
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

export function HomeTeamSpecialistsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: HomeTeamSpecialistsSectionEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('inspector');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [peekBios, setPeekBios] = useState<boolean>(false);
  const [showPresetGuides, setShowPresetGuides] = useState<boolean>(false);
  const [mediaTarget, setMediaTarget] = useState<MediaTarget>(null);

  const data = useMemo(
    () => normalizeHomeTeamSpecialistsData(contentJson, heading),
    [contentJson, heading]
  );

  const sectionSubheading =
    subheading !== null && subheading !== undefined
      ? subheading
      : DEFAULT_TEAM_SPECIALISTS_SUBHEADING;

  const safeSelectedIdx =
    data.members.length > 0 ? Math.min(selectedIdx, data.members.length - 1) : -1;
  const selectedMember: HomeTeamSpecialistCard | null =
    safeSelectedIdx >= 0 ? data.members[safeSelectedIdx] : null;

  function commit(nextData: HomeTeamSpecialistsData, subheadingOverride?: string) {
    const nextHeading =
      composeTeamSpecialistsHeading(
        nextData.headingLead,
        nextData.headingHighlight,
        nextData.headingSuffix
      ) || DEFAULT_TEAM_SPECIALISTS_HEADING;
    onChange({
      heading: nextHeading,
      ...(subheadingOverride !== undefined ? { subheading: subheadingOverride } : {}),
      contentJson: serializeHomeTeamSpecialistsContent(contentJson, nextData),
    });
  }

  function updateMembers(nextMembers: HomeTeamSpecialistCard[]) {
    commit({ ...data, members: nextMembers });
  }

  function updateMember(idx: number, patch: Partial<HomeTeamSpecialistCard>) {
    updateMembers(data.members.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
  }

  function selectMember(idx: number, switchToInspector = true) {
    setSelectedIdx(idx);
    if (switchToInspector) setActiveTab('inspector');
  }

  function addBlankMember() {
    const created = createBlankSpecialistCard(data.members.length + 1);
    const next = [...data.members, created];
    updateMembers(next);
    setSelectedIdx(next.length - 1);
    setActiveTab('inspector');
  }

  function addPresetGuide(preset: Omit<HomeTeamSpecialistCard, 'id'>) {
    const created: HomeTeamSpecialistCard = {
      ...preset,
      id: `${preset.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
    };
    const next = [...data.members, created];
    updateMembers(next);
    setSelectedIdx(next.length - 1);
    setActiveTab('inspector');
  }

  function duplicateMember(idx: number) {
    const orig = data.members[idx];
    if (!orig) return;
    const copy: HomeTeamSpecialistCard = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      name: `${orig.name} (Copy)`,
    };
    const next = [...data.members.slice(0, idx + 1), copy, ...data.members.slice(idx + 1)];
    updateMembers(next);
    setSelectedIdx(idx + 1);
    setActiveTab('inspector');
  }

  function moveMember(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.members.length) return;
    const copy = data.members.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    updateMembers(copy);
    if (safeSelectedIdx === idx) setSelectedIdx(target);
    else if (safeSelectedIdx === target) setSelectedIdx(idx);
  }

  function removeMember(idx: number) {
    const next = data.members.filter((_, i) => i !== idx);
    updateMembers(next);
    if (next.length === 0) {
      setSelectedIdx(0);
    } else if (safeSelectedIdx >= next.length) {
      setSelectedIdx(next.length - 1);
    } else if (safeSelectedIdx > idx) {
      setSelectedIdx(safeSelectedIdx - 1);
    }
  }

  function updateDirectoryCta(patch: Partial<HomeTeamDirectoryCta>) {
    commit({ ...data, directoryCta: { ...data.directoryCta, ...patch } });
  }

  function updateSupportBanner(patch: Partial<HomeTeamSupportBanner>) {
    commit({ ...data, supportBanner: { ...data.supportBanner, ...patch } });
  }

  function handleApplyDefaults() {
    commit(cloneDefaultHomeTeamSpecialistsData(), DEFAULT_TEAM_SPECIALISTS_SUBHEADING);
    setSelectedIdx(0);
  }

  function handleMediaPick(item: PickableMedia) {
    if (!mediaTarget) return;
    if (mediaTarget.kind === 'member') {
      updateMember(mediaTarget.index, { photoUrl: item.secureUrl });
    } else if (mediaTarget.kind === 'supportAvatar') {
      updateSupportBanner({
        avatarUrl: item.secureUrl,
        avatarAlt: item.altText || item.title || data.supportBanner.avatarAlt,
      });
    }
    setMediaTarget(null);
  }

  const supportAvatarPreview = resolvePreviewUrl(data.supportBanner.avatarUrl);
  const existingNamesSet = useMemo(
    () => new Set(data.members.map((m) => m.name.trim().toLowerCase())),
    [data.members]
  );

  return (
    <div className="home-hero-studio">
      {/* Studio Intro Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Homepage Team Specialists Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>index.html#team-specialists</code> — 5-column portrait cards with emerald accent pill &amp; hover-reveal bios, directory CTA pill, and the 24/7 Kathmandu logistics support banner. Click any card or zone below to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className={`btn btn-sm ${peekBios ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setPeekBios((v) => !v)}
            title="Reveal hover bios and profile arrows across all specialist cards"
          >
            {peekBios ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{peekBios ? 'Hide Hover Bios' : 'Peek Hover Bios'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyDefaults}
            title="Restore the exact 5 specialists, CTA, and support banner from index.html"
          >
            <RotateCcw size={13} /> Load Homepage Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
              title="Switch to the compact standard team list editor"
            >
              Switch to Standard List
            </button>
          )}
        </div>
      </div>

      {/* Live Visual Preview Canvas (matching #team-specialists.team-specialists-section) */}
      <div className="home-team-canvas">
        <div className="home-team-canvas-bar">
          <span className="home-team-canvas-tag">
            Live Layout Preview · {data.members.length}{' '}
            {data.members.length === 1 ? 'Specialist' : 'Specialists'}
          </span>
          <span className="home-team-canvas-hint">
            Hover a portrait card to preview bio reveal · Click any element to inspect
          </span>
        </div>

        {/* Centered Section Header */}
        <div
          role="button"
          tabIndex={0}
          className={`home-team-header-zone${activeTab === 'header' ? ' is-selected' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setActiveTab('header');
            }
          }}
          title="Click to edit section headline & subtitle"
        >
          <h3 className="home-team-preview-title">
            {data.headingLead}{' '}
            {data.headingHighlight && (
              <span className="home-team-highlight-emerald">{data.headingHighlight}</span>
            )}
            {data.headingSuffix ? ` ${data.headingSuffix}` : ''}
          </h3>
          {sectionSubheading && <p className="home-team-preview-sub">{sectionSubheading}</p>}
        </div>

        {/* 5-Column Portrait Cards Grid */}
        {data.members.length === 0 ? (
          <div className="home-team-empty-grid">
            <p>No team specialist cards yet.</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={addBlankMember}>
              <Plus size={14} /> Add First Specialist
            </button>
          </div>
        ) : (
          <div className="home-team-grid">
            {data.members.map((member, idx) => {
              const isSelected = safeSelectedIdx === idx && activeTab === 'inspector';
              const bgUrl = resolvePreviewUrl(member.photoUrl);
              return (
                <div
                  key={`${member.id}-${idx}`}
                  role="button"
                  tabIndex={0}
                  className={`home-team-card${isSelected ? ' is-selected' : ''}${peekBios ? ' is-peeking' : ''}`}
                  style={
                    bgUrl
                      ? {
                          backgroundImage: `url("${bgUrl}")`,
                          backgroundPosition: member.photoPosition || 'center 20%',
                        }
                      : undefined
                  }
                  onClick={() => selectMember(idx, true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectMember(idx, true);
                    }
                  }}
                  title={`Click to edit ${member.name || `Specialist #${idx + 1}`}`}
                >
                  {!bgUrl && <div className="home-team-card-no-photo">No Photo</div>}
                  <div className="home-team-card-overlay">
                    <div className="home-team-card-top">
                      <span className="home-team-card-index">#{idx + 1}</span>
                      {isSelected && <span className="home-team-editing-pill">Editing</span>}
                    </div>

                    <div className="home-team-card-bio">
                      {member.bio || 'Add specialist bio (reveals on hover)…'}
                    </div>

                    <div className="home-team-card-footer">
                      <div className="home-team-info-row">
                        <div className="home-team-green-pill" aria-hidden="true" />
                        <div className="home-team-name-role">
                          <h4>{member.name || 'Unnamed Specialist'}</h4>
                          <span>{member.role || 'Mountain Guide'}</span>
                        </div>
                      </div>
                      <div className="home-team-social-links">
                        <span
                          className="home-team-social-icon"
                          title={member.profileLinkTitle || 'View Full Profile'}
                        >
                          →
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Centered Directory Outline CTA Pill */}
        <div className="home-team-cta-wrap">
          <button
            type="button"
            className={`home-team-outline-pill${!data.directoryCta.visible ? ' is-hidden-preview' : ''}${activeTab === 'support' ? ' is-zone-active' : ''}`}
            onClick={() => setActiveTab('support')}
            title="Click to edit the All-Team Directory CTA button"
          >
            <span>
              {data.directoryCta.visible
                ? data.directoryCta.label || 'Meet All Team Members'
                : 'All-Team Directory CTA (Hidden — click to enable)'}
            </span>
            {data.directoryCta.visible && <span className="home-team-outline-arrow">→</span>}
          </button>
        </div>

        {/* Floating 24/7 Support Pill Card */}
        <div className="home-team-support-wrap">
          <div
            role="button"
            tabIndex={0}
            className={`home-team-support-pill${!data.supportBanner.visible ? ' is-hidden-preview' : ''}${activeTab === 'support' ? ' is-zone-active' : ''}`}
            onClick={() => setActiveTab('support')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setActiveTab('support');
              }
            }}
            title="Click to edit the 24/7 Kathmandu Support Banner"
          >
            {data.supportBanner.visible ? (
              <>
                <div className="home-team-support-left">
                  <div className="home-team-support-avatar-wrap">
                    {supportAvatarPreview ? (
                      <img
                        src={supportAvatarPreview}
                        alt={data.supportBanner.avatarAlt || 'Support specialist'}
                        className="home-team-support-avatar"
                        style={{
                          objectPosition: data.supportBanner.avatarPosition || 'center 20%',
                        }}
                      />
                    ) : (
                      <div className="home-team-support-avatar home-team-support-avatar--empty">
                        <Headphones size={16} />
                      </div>
                    )}
                    {data.supportBanner.showOnlineBadge && (
                      <span className="home-team-support-online" aria-hidden="true" />
                    )}
                  </div>
                  <span className="home-team-support-msg">
                    {data.supportBanner.message ||
                      '24/7 available support from Kathmandu logistics desk'}
                  </span>
                </div>
                <span className="home-team-support-btn">
                  <span>{data.supportBanner.ctaLabel || 'Chat on WhatsApp'}</span>
                  <span>↗</span>
                </span>
              </>
            ) : (
              <span className="home-team-support-hidden-label">
                24/7 Kathmandu Support Banner (Hidden — click to configure)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="home-hero-tabs" role="tablist" aria-label="Team Specialists Studio Tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'inspector'}
          className={`home-hero-tab${activeTab === 'inspector' ? ' active' : ''}`}
          onClick={() => setActiveTab('inspector')}
        >
          <UserCheck size={14} />
          <span>Selected Specialist</span>
          {selectedMember && (
            <span className="home-hero-tab-count">#{safeSelectedIdx + 1}</span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'roster'}
          className={`home-hero-tab${activeTab === 'roster' ? ' active' : ''}`}
          onClick={() => setActiveTab('roster')}
        >
          <Users size={14} />
          <span>All Specialists</span>
          <span className="home-hero-tab-count">{data.members.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'support'}
          className={`home-hero-tab${activeTab === 'support' ? ' active' : ''}`}
          onClick={() => setActiveTab('support')}
        >
          <MessageCircle size={14} />
          <span>Directory CTA &amp; 24/7 Support</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'header'}
          className={`home-hero-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          <Type size={14} />
          <span>Header &amp; Copy</span>
        </button>
      </div>

      {/* TAB 1: Selected Specialist Inspector */}
      {activeTab === 'inspector' && (
        <div className="home-hero-panel">
          {!selectedMember || safeSelectedIdx < 0 ? (
            <div className="nht-empty-state" style={{ padding: '24px 16px' }}>
              <p style={{ marginBottom: 10 }}>
                No specialist selected. Add a mountain guide card to get started.
              </p>
              <button type="button" className="btn btn-primary btn-sm" onClick={addBlankMember}>
                <Plus size={14} /> Add Specialist
              </button>
            </div>
          ) : (
            <>
              <div className="home-hero-panel-head">
                <div>
                  <h3 className="home-hero-panel-title">
                    Editing Card #{safeSelectedIdx + 1}: {selectedMember.name || 'Unnamed Specialist'}
                  </h3>
                  <p className="home-hero-panel-sub">
                    Customize portrait framing, role badge, hover bio, profile page link, and inquiry modal behavior.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeSelectedIdx <= 0}
                    onClick={() => selectMember(safeSelectedIdx - 1, false)}
                    title="Select previous specialist"
                  >
                    <ArrowLeft size={13} /> Prev
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeSelectedIdx >= data.members.length - 1}
                    onClick={() => selectMember(safeSelectedIdx + 1, false)}
                    title="Select next specialist"
                  >
                    Next <ArrowRight size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move card left"
                    disabled={safeSelectedIdx <= 0}
                    onClick={() => moveMember(safeSelectedIdx, -1)}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move card right"
                    disabled={safeSelectedIdx >= data.members.length - 1}
                    onClick={() => moveMember(safeSelectedIdx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Duplicate specialist card"
                    onClick={() => duplicateMember(safeSelectedIdx)}
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Remove specialist card"
                    onClick={() => removeMember(safeSelectedIdx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Specialist Quick Selector Chips */}
              <div className="home-team-selector-strip">
                {data.members.map((m, idx) => (
                  <button
                    key={`${m.id}-chip-${idx}`}
                    type="button"
                    className={`home-team-selector-chip${idx === safeSelectedIdx ? ' active' : ''}`}
                    onClick={() => setSelectedIdx(idx)}
                  >
                    <span className="home-team-selector-num">{idx + 1}</span>
                    <span>{m.name || `Card #${idx + 1}`}</span>
                  </button>
                ))}
                <button
                  type="button"
                  className="home-team-selector-chip home-team-selector-chip--add"
                  onClick={addBlankMember}
                >
                  <Plus size={12} /> Add Card
                </button>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Specialist Full Name *</label>
                  <input
                    value={selectedMember.name}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      const syncInquiry =
                        !selectedMember.guideInquiryName ||
                        selectedMember.guideInquiryName === selectedMember.name;
                      updateMember(safeSelectedIdx, {
                        name: nextName,
                        ...(syncInquiry ? { guideInquiryName: nextName } : {}),
                      });
                    }}
                    placeholder="e.g. Kamal Gurung"
                  />
                </div>

                <div className="form-field">
                  <label>Role / Title (Below Name)</label>
                  <input
                    value={selectedMember.role}
                    onChange={(e) => updateMember(safeSelectedIdx, { role: e.target.value })}
                    placeholder="e.g. Managing Director & Lead Guide"
                  />
                </div>

                <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                  <label>
                    Hover-Reveal Bio ({selectedMember.bio.length} chars — ideal 110–180 chars)
                  </label>
                  <RichTextarea
                    rows={3}
                    value={selectedMember.bio}
                    onChange={(e) => updateMember(safeSelectedIdx, { bio: e.target.value })}
                    placeholder="12+ years of field guidance, company administration, and guest consultation..."
                  />
                </div>

                <div className="form-field">
                  <label>Portrait Photo URL</label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      value={selectedMember.photoUrl}
                      onChange={(e) => updateMember(safeSelectedIdx, { photoUrl: e.target.value })}
                      placeholder="images/team/kamal-gurung.avif"
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setMediaTarget({ kind: 'member', index: safeSelectedIdx })}
                    >
                      <ImagePlus size={14} /> Library
                    </button>
                  </div>
                </div>

                <div className="form-field">
                  <label>Portrait Focal Position (Face Framing)</label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <select
                      value={
                        TEAM_PHOTO_POSITION_OPTIONS.some(
                          (o) => o.value === selectedMember.photoPosition
                        )
                          ? selectedMember.photoPosition
                          : '__custom__'
                      }
                      onChange={(e) => {
                        if (e.target.value !== '__custom__') {
                          updateMember(safeSelectedIdx, { photoPosition: e.target.value });
                        }
                      }}
                      style={{ flex: 1 }}
                    >
                      {TEAM_PHOTO_POSITION_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                      {!TEAM_PHOTO_POSITION_OPTIONS.some(
                        (o) => o.value === selectedMember.photoPosition
                      ) && (
                        <option value="__custom__">
                          Custom ({selectedMember.photoPosition})
                        </option>
                      )}
                    </select>
                    <input
                      value={selectedMember.photoPosition}
                      onChange={(e) =>
                        updateMember(safeSelectedIdx, { photoPosition: e.target.value })
                      }
                      placeholder="center 20%"
                      style={{ width: 118 }}
                      aria-label="Custom CSS background-position"
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label>Full Profile Page URL (Arrow Link)</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      list="home-team-profile-routes"
                      value={selectedMember.profileUrl}
                      onChange={(e) => updateMember(safeSelectedIdx, { profileUrl: e.target.value })}
                      placeholder="team/kamal-gurung"
                    />
                    <datalist id="home-team-profile-routes">
                      {TEAM_PROFILE_ROUTE_SUGGESTIONS.map((route) => (
                        <option key={route} value={route} />
                      ))}
                    </datalist>
                  </div>
                </div>

                <div className="form-field">
                  <label>Profile Arrow Tooltip Title</label>
                  <input
                    value={selectedMember.profileLinkTitle}
                    onChange={(e) =>
                      updateMember(safeSelectedIdx, { profileLinkTitle: e.target.value })
                    }
                    placeholder="View Full Profile"
                  />
                </div>

                <div className="form-field" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                  <label className="home-hero-toggle-label">
                    <input
                      type="checkbox"
                      checked={selectedMember.opensInquiryModal}
                      onChange={(e) =>
                        updateMember(safeSelectedIdx, { opensInquiryModal: e.target.checked })
                      }
                    />
                    <span>
                      Clicking the card opens the Quick Inquiry Modal pre-tagged with guide name (
                      <code>.open-inquiry-btn</code> / <code>data-guide-name</code>)
                    </span>
                  </label>
                  {selectedMember.opensInquiryModal && (
                    <div style={{ marginTop: 8, maxWidth: 340 }}>
                      <input
                        value={selectedMember.guideInquiryName}
                        onChange={(e) =>
                          updateMember(safeSelectedIdx, { guideInquiryName: e.target.value })
                        }
                        placeholder={selectedMember.name || 'Guide name for inquiry modal'}
                        aria-label="Guide name passed to inquiry modal"
                      />
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: All Specialists Roster Manager */}
      {activeTab === 'roster' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                Featured Specialists Grid ({data.members.length})
              </h3>
              <p className="home-hero-panel-sub">
                Desktop displays 5 cards across (<code>repeat(5, 1fr)</code>). Reorder, duplicate, or add licensed team leaders below.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowPresetGuides((v) => !v)}
              >
                <Sparkles size={13} />{' '}
                {showPresetGuides ? 'Hide Guide Presets' : 'Quick-Add Existing Guide'}
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={addBlankMember}>
                <Plus size={14} /> Add Specialist
              </button>
            </div>
          </div>

          {showPresetGuides && (
            <div className="home-team-presets-box">
              <div className="home-team-presets-head">
                <strong>Quick-Add Namaste Hiking Trek Team Guides</strong>
                <span style={{ fontSize: '0.76rem', color: 'var(--nht-muted)' }}>
                  Pre-filled with verified portrait &amp; profile routes
                </span>
              </div>
              <div className="home-team-presets-grid">
                {ADDITIONAL_GUIDE_PRESETS.map((preset) => {
                  const alreadyIn = existingNamesSet.has(preset.name.toLowerCase());
                  return (
                    <div key={preset.name} className="home-team-preset-item">
                      <img
                        src={resolvePreviewUrl(preset.photoUrl)}
                        alt={preset.name}
                        className="home-team-manage-thumb"
                        style={{ objectPosition: preset.photoPosition }}
                      />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.84rem', color: '#0f172a' }}>
                          {preset.name}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{preset.role}</div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={alreadyIn}
                        onClick={() => addPresetGuide(preset)}
                      >
                        {alreadyIn ? 'Added' : '+ Add'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {data.members.length === 0 ? (
            <div className="nht-empty-state" style={{ padding: '20px 14px' }}>
              No specialist cards configured yet.
            </div>
          ) : (
            <div className="home-team-manage-list">
              {data.members.map((member, idx) => (
                <div
                  key={`${member.id}-row-${idx}`}
                  className={`home-team-manage-row${idx === safeSelectedIdx ? ' is-selected' : ''}`}
                >
                  {member.photoUrl ? (
                    <img
                      src={resolvePreviewUrl(member.photoUrl)}
                      alt={member.name}
                      className="home-team-manage-thumb"
                      style={{ objectPosition: member.photoPosition || 'center 20%' }}
                    />
                  ) : (
                    <span className="home-team-manage-thumb home-team-manage-thumb--empty">
                      #{idx + 1}
                    </span>
                  )}

                  <div className="home-team-manage-info">
                    <div className="home-team-manage-title">
                      <span>{member.name || 'Unnamed Specialist'}</span>
                      {member.role && <span className="home-team-role-badge">{member.role}</span>}
                    </div>
                    <div className="home-team-manage-sub">
                      Framing: <code>{member.photoPosition || 'center 20%'}</code> · Profile:{' '}
                      <code>/{member.profileUrl || '—'}</code>
                      {member.opensInquiryModal ? ' · Opens Inquiry Modal' : ''}
                    </div>
                  </div>

                  <div className="home-team-manage-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => selectMember(idx, true)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Move up"
                      disabled={idx === 0}
                      onClick={() => moveMember(idx, -1)}
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Move down"
                      disabled={idx === data.members.length - 1}
                      onClick={() => moveMember(idx, 1)}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Duplicate specialist"
                      onClick={() => duplicateMember(idx)}
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Remove specialist"
                      onClick={() => removeMember(idx)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Directory CTA & 24/7 Support Banner */}
      {activeTab === 'support' && (
        <div className="home-hero-panel" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* All-Team Directory CTA Pill */}
          <div className="home-team-subpanel">
            <div className="home-hero-panel-head" style={{ marginBottom: 12 }}>
              <div>
                <h3 className="home-hero-panel-title">
                  <Link2 size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                  Meet All Team Members Outline Pill CTA
                </h3>
                <p className="home-hero-panel-sub">
                  Centered rounded outline button below the 5-card grid linking to the full team directory page.
                </p>
              </div>
              <label className="home-hero-toggle-label">
                <input
                  type="checkbox"
                  checked={data.directoryCta.visible}
                  onChange={(e) => updateDirectoryCta({ visible: e.target.checked })}
                />
                <span>Show Directory CTA</span>
              </label>
            </div>

            {data.directoryCta.visible && (
              <div className="cms-form-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Button Label</label>
                  <input
                    value={data.directoryCta.label}
                    onChange={(e) => updateDirectoryCta({ label: e.target.value })}
                    placeholder="Meet All 13 Mountain Team Leaders & Guides"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Destination URL</label>
                  <input
                    value={data.directoryCta.url}
                    onChange={(e) => updateDirectoryCta({ url: e.target.value })}
                    placeholder="team"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Floating 24/7 Support Pill Card */}
          <div className="home-team-subpanel">
            <div className="home-hero-panel-head" style={{ marginBottom: 12 }}>
              <div>
                <h3 className="home-hero-panel-title">
                  <Headphones size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                  Floating 24/7 Kathmandu Support Pill Banner
                </h3>
                <p className="home-hero-panel-sub">
                  White pill card below the directory button featuring founder avatar, live emerald online badge, status text, and WhatsApp CTA.
                </p>
              </div>
              <label className="home-hero-toggle-label">
                <input
                  type="checkbox"
                  checked={data.supportBanner.visible}
                  onChange={(e) => updateSupportBanner({ visible: e.target.checked })}
                />
                <span>Show Support Banner</span>
              </label>
            </div>

            {data.supportBanner.visible && (
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Support Avatar Photo</label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    {supportAvatarPreview && (
                      <img
                        src={supportAvatarPreview}
                        alt={data.supportBanner.avatarAlt}
                        className="home-team-support-avatar"
                        style={{
                          width: 36,
                          height: 36,
                          objectPosition: data.supportBanner.avatarPosition || 'center 20%',
                        }}
                      />
                    )}
                    <input
                      value={data.supportBanner.avatarUrl}
                      onChange={(e) => updateSupportBanner({ avatarUrl: e.target.value })}
                      placeholder="images/team/lal-gurung.avif"
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setMediaTarget({ kind: 'supportAvatar' })}
                    >
                      <ImagePlus size={14} /> Library
                    </button>
                  </div>
                </div>

                <div className="form-field">
                  <label>Avatar Focal Position</label>
                  <select
                    value={
                      TEAM_PHOTO_POSITION_OPTIONS.some(
                        (o) => o.value === data.supportBanner.avatarPosition
                      )
                        ? data.supportBanner.avatarPosition
                        : 'center 20%'
                    }
                    onChange={(e) => updateSupportBanner({ avatarPosition: e.target.value })}
                  >
                    {TEAM_PHOTO_POSITION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label>Avatar Alt Text</label>
                  <input
                    value={data.supportBanner.avatarAlt}
                    onChange={(e) => updateSupportBanner({ avatarAlt: e.target.value })}
                    placeholder="Lal Gurung - Founder & Head of Trekking Operations"
                  />
                </div>

                <div className="form-field">
                  <label>Support Desk Status Message</label>
                  <input
                    value={data.supportBanner.message}
                    onChange={(e) => updateSupportBanner({ message: e.target.value })}
                    placeholder="24/7 available support from Kathmandu logistics desk"
                  />
                </div>

                <div className="form-field">
                  <label>Emerald Action Button Label</label>
                  <input
                    value={data.supportBanner.ctaLabel}
                    onChange={(e) => updateSupportBanner({ ctaLabel: e.target.value })}
                    placeholder="Chat on WhatsApp"
                  />
                </div>

                <div className="form-field">
                  <label>Action Button Link (WhatsApp / Contact)</label>
                  <input
                    value={data.supportBanner.ctaUrl}
                    onChange={(e) => updateSupportBanner({ ctaUrl: e.target.value })}
                    placeholder="https://wa.me/9779849009919"
                  />
                </div>

                <div
                  className="form-field"
                  style={{
                    gridColumn: '1 / -1',
                    display: 'flex',
                    gap: 20,
                    flexWrap: 'wrap',
                    marginBottom: 0,
                  }}
                >
                  <label className="home-hero-toggle-label">
                    <input
                      type="checkbox"
                      checked={data.supportBanner.showOnlineBadge}
                      onChange={(e) => updateSupportBanner({ showOnlineBadge: e.target.checked })}
                    />
                    <span>Show live emerald online dot on avatar</span>
                  </label>
                  <label className="home-hero-toggle-label">
                    <input
                      type="checkbox"
                      checked={data.supportBanner.openInNewTab}
                      onChange={(e) => updateSupportBanner({ openInNewTab: e.target.checked })}
                    />
                    <span>Open support link in a new tab</span>
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: Header & Subtitle Copy */}
      {activeTab === 'header' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Section Headline &amp; Subtitle</h3>
              <p className="home-hero-panel-sub">
                Splits the H2 heading so the highlighted word renders in Namaste Emerald (<code>#047857</code>), matching <code>.team-title-main .highlight-emerald</code>.
              </p>
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Headline Lead Text (Navy)</label>
              <input
                value={data.headingLead}
                onChange={(e) => commit({ ...data, headingLead: e.target.value })}
                placeholder="Best Himalayan Expedition and Trekking"
              />
            </div>

            <div className="form-field">
              <label>Emerald Highlight Word(s)</label>
              <input
                value={data.headingHighlight}
                onChange={(e) => commit({ ...data, headingHighlight: e.target.value })}
                placeholder="Specialists"
              />
            </div>

            <div className="form-field" style={{ gridColumn: '1 / -1' }}>
              <label>Optional Trailing Text (After Highlight)</label>
              <input
                value={data.headingSuffix}
                onChange={(e) => commit({ ...data, headingSuffix: e.target.value })}
                placeholder="Leave blank to end on the emerald highlight"
              />
            </div>

            <div className="form-field" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
              <label>Section Subtitle</label>
              <RichTextarea
                rows={3}
                value={sectionSubheading}
                onChange={(e) => commit(data, e.target.value)}
                placeholder={DEFAULT_TEAM_SPECIALISTS_SUBHEADING}
              />
            </div>
          </div>
        </div>
      )}

      {mediaTarget && (
        <MediaPickerModal
          title={
            mediaTarget.kind === 'supportAvatar'
              ? 'Choose Support Desk Avatar'
              : 'Choose Specialist Portrait Photo'
          }
          onSelect={handleMediaPick}
          onClose={() => setMediaTarget(null)}
        />
      )}
    </div>
  );
}
