import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Clock,
  Globe,
  ImagePlus,
  Mountain,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  AboutOurTeamData,
  AboutTeamCategory,
  AboutTeamMemberCard,
  DEFAULT_ABOUT_OUR_TEAM_DATA,
  normalizeAboutOurTeamData,
  resolveAboutPreviewUrl,
  serializeAboutOurTeamContent,
} from '../../lib/aboutUsPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { AboutSectionEditorBaseProps } from './AboutSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type TeamTab = 'founder' | 'roster' | 'training' | 'header';
type MediaTarget = { kind: 'founder' } | { kind: 'member'; index: number } | null;

const CATEGORY_LABELS: Record<'all' | AboutTeamCategory, string> = {
  all: 'All Team',
  leadership: 'Expedition Leadership',
  guide: 'Certified Mountain Guides',
  logistics: 'Logistics & Cultural Specialists',
};

export function AboutOurTeamSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: AboutSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<TeamTab>('roster');
  const [filterCat, setFilterCat] = useState<'all' | AboutTeamCategory>('all');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [mediaTarget, setMediaTarget] = useState<MediaTarget>(null);

  const data = useMemo(
    () => normalizeAboutOurTeamData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: AboutOurTeamData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeAboutOurTeamContent(contentJson, next),
    });
  }

  function update(patch: Partial<AboutOurTeamData>) {
    commit({ ...data, ...patch });
  }

  function updateFounder(patch: Partial<AboutOurTeamData['founder']>) {
    commit({ ...data, founder: { ...data.founder, ...patch } });
  }

  function updateMember(idx: number, patch: Partial<AboutTeamMemberCard>) {
    commit({
      ...data,
      members: data.members.map((m, i) => (i === idx ? { ...m, ...patch } : m)),
    });
  }

  const counts = useMemo(() => {
    const c = { all: data.members.length, leadership: 0, guide: 0, logistics: 0 };
    for (const m of data.members) c[m.category] += 1;
    return c;
  }, [data.members]);

  const visibleMembers = data.members
    .map((member, index) => ({ member, index }))
    .filter(({ member }) => filterCat === 'all' || member.category === filterCat);

  const safeIdx = data.members.length > 0 ? Math.min(selectedIdx, data.members.length - 1) : -1;
  const activeMember = safeIdx >= 0 ? data.members[safeIdx] : null;
  const founderImg = resolveAboutPreviewUrl(data.founder.photoUrl);

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 5 · Meet Our Team &amp; Founder Spotlight Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#our-team</code> on <code>about-us.html</code> — Founder Spotlight split card, interactive category filter pills, 3-column guide roster cards with specialty/language tags, and the NATHM/TAAN/NMA Training Banner.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_ABOUT_OUR_TEAM_DATA,
                founder: { ...DEFAULT_ABOUT_OUR_TEAM_DATA.founder },
                members: DEFAULT_ABOUT_OUR_TEAM_DATA.members.map((m) => ({ ...m })),
              })
            }
          >
            <RotateCcw size={13} /> Load About Us Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Team List
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3>{data.heading}</h3>
          <p className="about-studio-muted-p">{data.subheading}</p>
        </div>

        {/* Founder Spotlight Preview */}
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-founder-card about-studio-zone${activeTab === 'founder' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('founder')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('founder')}
        >
          <div className="about-studio-founder-img">
            {founderImg ? (
              <img src={founderImg} alt={data.founder.photoAlt} />
            ) : (
              <div className="about-studio-img-empty">Founder photo</div>
            )}
          </div>
          <div className="about-studio-founder-body">
            <div className="about-studio-founder-id">
              <strong>{data.founder.name}</strong>
              <span className="about-studio-pill-emerald">{data.founder.badge}</span>
            </div>
            <h4>{data.founder.quoteHeading}</h4>
            <p>{data.founder.bioParagraph1}</p>
            <div className="about-studio-founder-meta">
              <span>
                <ShieldCheck size={13} color="#059669" /> <strong>Qualifications:</strong>{' '}
                {data.founder.qualifications}
              </span>
              <span>
                <Globe size={13} color="#2c82c9" /> <strong>Languages:</strong>{' '}
                {data.founder.languages}
              </span>
            </div>
            <span className="about-studio-pill-outline">
              {data.founder.profileLabel} <ArrowRight size={13} />
            </span>
          </div>
        </div>

        {/* Interactive Filter Pills Preview */}
        <div className="about-studio-filter-pills">
          {(['all', 'leadership', 'guide', 'logistics'] as Array<'all' | AboutTeamCategory>).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                className={`about-studio-filter-pill${filterCat === cat ? ' active' : ''}`}
                onClick={() => setFilterCat(cat)}
              >
                {CATEGORY_LABELS[cat]} ({counts[cat]})
              </button>
            )
          )}
        </div>

        {/* Team Cards Preview */}
        <div className="about-studio-3col">
          {visibleMembers.map(({ member, index }) => {
            const avatar = resolveAboutPreviewUrl(member.photoUrl);
            return (
              <button
                key={`${member.name}-${index}`}
                type="button"
                className={`about-studio-team-card${activeTab === 'roster' && safeIdx === index ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedIdx(index);
                  setActiveTab('roster');
                }}
              >
                <div className="about-studio-team-head">
                  {avatar ? (
                    <img src={avatar} alt={member.name} className="about-studio-team-avatar" />
                  ) : (
                    <span className="about-studio-team-avatar-fallback">
                      {member.name.slice(0, 1)}
                    </span>
                  )}
                  <div className="about-studio-team-id">
                    <div className="about-studio-team-name">{member.name}</div>
                    <div className="about-studio-team-role">{member.role}</div>
                    <div className="about-studio-team-exp">
                      <Clock size={11} /> {member.experience}
                    </div>
                  </div>
                </div>
                <div className="about-studio-team-spec">
                  <Mountain size={12} color="#059669" /> {member.specialty}
                </div>
                <p className="about-studio-team-bio">{member.bio}</p>
                <div className="about-studio-team-foot">
                  <span>
                    <Globe size={11} /> {member.languages}
                  </span>
                  <span className="about-studio-link-green">View Profile →</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Training Banner Preview */}
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-training-banner about-studio-zone${activeTab === 'training' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('training')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('training')}
        >
          <span className="about-studio-fact-icon">
            <Award size={20} />
          </span>
          <div>
            <h4>{data.trainingTitle}</h4>
            <p>{data.trainingBody}</p>
            <div className="about-studio-training-note">{data.trainingNote}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        {([
          ['roster', `Team Roster (${data.members.length})`],
          ['founder', 'Founder Spotlight'],
          ['training', 'Training Banner'],
          ['header', 'Section Header'],
        ] as Array<[TeamTab, string]>).map(([key, label]) => (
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

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Section Subheading</label>
            <RichTextarea
              rows={2}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'founder' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Founder Name</label>
              <input
                value={data.founder.name}
                onChange={(e) => updateFounder({ name: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Emerald Role Pill Badge</label>
              <input
                value={data.founder.badge}
                onChange={(e) => updateFounder({ badge: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Founder Portrait Photo</label>
              <div className="nht-img-field-row">
                {founderImg && <img src={founderImg} alt="" className="nht-img-preview" />}
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setMediaTarget({ kind: 'founder' })}
                >
                  <ImagePlus size={14} /> Choose Portrait
                </button>
              </div>
            </div>
            <div className="form-field">
              <label>Profile Button &amp; Link</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input
                  value={data.founder.profileLabel}
                  onChange={(e) => updateFounder({ profileLabel: e.target.value })}
                  placeholder="View Lal's Full Profile"
                />
                <input
                  value={data.founder.profileUrl}
                  onChange={(e) => updateFounder({ profileUrl: e.target.value })}
                  placeholder="team/lal-gurung"
                />
              </div>
            </div>
          </div>
          <div className="form-field">
            <label>Pull-Quote Heading</label>
            <input
              value={data.founder.quoteHeading}
              onChange={(e) => updateFounder({ quoteHeading: e.target.value })}
            />
          </div>
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Bio Paragraph 1</label>
              <RichTextarea
                rows={3}
                value={data.founder.bioParagraph1}
                onChange={(e) => updateFounder({ bioParagraph1: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Bio Paragraph 2</label>
              <RichTextarea
                rows={3}
                value={data.founder.bioParagraph2}
                onChange={(e) => updateFounder({ bioParagraph2: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Qualifications</label>
              <input
                value={data.founder.qualifications}
                onChange={(e) => updateFounder({ qualifications: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Languages</label>
              <input
                value={data.founder.languages}
                onChange={(e) => updateFounder({ languages: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'roster' && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 10, flexWrap: 'wrap' }}>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0C2B4E' }}>
              {activeMember
                ? `Editing Team Member #${safeIdx + 1}: ${activeMember.name}`
                : 'Select or add a team member'}
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const next = [
                  ...data.members,
                  {
                    name: 'New Mountain Guide',
                    role: 'Adventure Mountain Guide',
                    category: 'guide' as AboutTeamCategory,
                    experience: '5+ Years Experience',
                    specialty: 'Everest · Annapurna',
                    bio: '',
                    languages: 'English, Nepali',
                    photoUrl: '',
                    profileUrl: '',
                  },
                ];
                commit({ ...data, members: next });
                setSelectedIdx(next.length - 1);
              }}
            >
              <Plus size={14} /> Add Team Member
            </button>
          </div>

          {activeMember && (
            <div className="nht-repeat-item is-selected-card">
              <div className="nht-repeat-item-head">
                <span>
                  #{safeIdx + 1} · {activeMember.name}
                </span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  title="Remove member"
                  onClick={() => {
                    const next = data.members.filter((_, i) => i !== safeIdx);
                    commit({ ...data, members: next });
                    setSelectedIdx(Math.max(0, safeIdx - 1));
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Full Name</label>
                  <input
                    value={activeMember.name}
                    onChange={(e) => updateMember(safeIdx, { name: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Role Title</label>
                  <input
                    value={activeMember.role}
                    onChange={(e) => updateMember(safeIdx, { role: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Filter Category</label>
                  <select
                    value={activeMember.category}
                    onChange={(e) =>
                      updateMember(safeIdx, { category: e.target.value as AboutTeamCategory })
                    }
                  >
                    <option value="leadership">Expedition Leadership</option>
                    <option value="guide">Certified Mountain Guides</option>
                    <option value="logistics">Logistics &amp; Cultural Specialists</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Experience &amp; Origin Meta</label>
                  <input
                    value={activeMember.experience}
                    onChange={(e) => updateMember(safeIdx, { experience: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Specialty Highlight Row</label>
                  <input
                    value={activeMember.specialty}
                    onChange={(e) => updateMember(safeIdx, { specialty: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Languages</label>
                  <input
                    value={activeMember.languages}
                    onChange={(e) => updateMember(safeIdx, { languages: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Portrait Photo</label>
                  <div className="nht-img-field-row">
                    {activeMember.photoUrl && (
                      <img
                        src={resolveAboutPreviewUrl(activeMember.photoUrl)}
                        alt=""
                        className="nht-img-preview"
                      />
                    )}
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setMediaTarget({ kind: 'member', index: safeIdx })}
                    >
                      <ImagePlus size={14} /> Photo
                    </button>
                  </div>
                </div>
                <div className="form-field">
                  <label>Profile Link URL</label>
                  <input
                    value={activeMember.profileUrl}
                    onChange={(e) => updateMember(safeIdx, { profileUrl: e.target.value })}
                    placeholder="team/kamal-gurung"
                  />
                </div>
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Short Bio</label>
                <RichTextarea
                  rows={3}
                  value={activeMember.bio}
                  onChange={(e) => updateMember(safeIdx, { bio: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'training' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Training Banner Title</label>
            <input
              value={data.trainingTitle}
              onChange={(e) => update({ trainingTitle: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Primary Training Paragraph (NATHM, TAAN, NMA)</label>
            <RichTextarea
              rows={3}
              value={data.trainingBody}
              onChange={(e) => update({ trainingBody: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Secondary Operational Note</label>
            <RichTextarea
              rows={2}
              value={data.trainingNote}
              onChange={(e) => update({ trainingNote: e.target.value })}
            />
          </div>
        </div>
      )}

      {mediaTarget && (
        <MediaPickerModal
          title="Choose Team Member Photo"
          onSelect={(item: PickableMedia) => {
            if (mediaTarget.kind === 'founder') {
              updateFounder({
                photoUrl: item.secureUrl,
                photoAlt: item.altText || item.title || data.founder.photoAlt,
              });
            } else {
              updateMember(mediaTarget.index, { photoUrl: item.secureUrl });
            }
            setMediaTarget(null);
          }}
          onClose={() => setMediaTarget(null)}
        />
      )}
    </div>
  );
}
