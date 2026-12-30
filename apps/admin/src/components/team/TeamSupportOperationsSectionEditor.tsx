import { useMemo, useState } from 'react';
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
  DEFAULT_TEAM_SUPPORT_OPERATIONS_DATA,
  normalizeTeamSupportOperationsData,
  resolveTeamPreviewUrl,
  serializeTeamSupportOperationsContent,
  TeamIconKey,
  TeamOpsHubItem,
  TeamSupportOperationsData,
  TeamSupportSpecialistItem,
} from '../../lib/teamPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import { TEAM_ICON_OPTIONS, TeamIcon, TeamSectionEditorBaseProps } from './TeamSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type EditorTab = 'specialists' | 'operations' | 'header';

export function TeamSupportOperationsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TeamSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('specialists');
  const [selectedSpecIdx, setSelectedSpecIdx] = useState(0);
  const [selectedOpsIdx, setSelectedOpsIdx] = useState(0);
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeTeamSupportOperationsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeSpecIdx = Math.min(selectedSpecIdx, Math.max(0, data.specialists.length - 1));
  const activeSpecialist = data.specialists[safeSpecIdx];

  const safeOpsIdx = Math.min(selectedOpsIdx, Math.max(0, data.operationsHub.length - 1));
  const activeOps = data.operationsHub[safeOpsIdx];

  function commit(next: TeamSupportOperationsData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeTeamSupportOperationsContent(contentJson, next),
    });
  }

  function update(patch: Partial<TeamSupportOperationsData>) {
    commit({ ...data, ...patch });
  }

  function updateSpecialist(idx: number, patch: Partial<TeamSupportSpecialistItem>) {
    const next = data.specialists.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    update({ specialists: next });
  }

  function addSpecialist() {
    const next = [
      ...data.specialists,
      {
        name: 'New Operations Specialist',
        role: 'Field Logistics Specialist',
        photoUrl: 'images/team/jiban-gurung.avif',
        bio: 'Coordinates trail permits, logistics, and teahouse reservations.',
        statsLine: 'Kathmandu Operations Team',
        profileLabel: 'View Full Profile →',
        profileUrl: 'team/',
      },
    ];
    update({ specialists: next });
    setSelectedSpecIdx(next.length - 1);
    setActiveTab('specialists');
  }

  function moveSpecialist(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.specialists.length) return;
    const next = [...data.specialists];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    update({ specialists: next });
    setSelectedSpecIdx(target);
  }

  function removeSpecialist(idx: number) {
    if (data.specialists.length <= 1) return;
    const next = data.specialists.filter((_, i) => i !== idx);
    update({ specialists: next });
    setSelectedSpecIdx(Math.max(0, idx - 1));
  }

  function updateOps(idx: number, patch: Partial<TeamOpsHubItem>) {
    const next = data.operationsHub.map((o, i) => (i === idx ? { ...o, ...patch } : o));
    update({ operationsHub: next });
  }

  function addOps() {
    const next = [
      ...data.operationsHub,
      {
        icon: 'clipboard_check' as TeamIconKey,
        title: 'New Operations Desk',
        description: 'Describe this Kathmandu support capability.',
      },
    ];
    update({ operationsHub: next });
    setSelectedOpsIdx(next.length - 1);
    setActiveTab('operations');
  }

  function moveOps(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.operationsHub.length) return;
    const next = [...data.operationsHub];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    update({ operationsHub: next });
    setSelectedOpsIdx(target);
  }

  function removeOps(idx: number) {
    if (data.operationsHub.length <= 1) return;
    const next = data.operationsHub.filter((_, i) => i !== idx);
    update({ operationsHub: next });
    setSelectedOpsIdx(Math.max(0, idx - 1));
  }

  function handleMediaPick(item: PickableMedia) {
    if (!activeSpecialist) return;
    updateSpecialist(safeSpecIdx, { photoUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  return (
    <div className="home-hero-studio team-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 5 · Logistics, Culture &amp; Kathmandu Operations Hub Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#support-section</code> on <code>team.html</code> — 3-column horizontal
            specialist cards with circular copper-bordered portraits plus the 4-column Kathmandu
            Operations Hub strip below. Click any specialist or desk card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_TEAM_SUPPORT_OPERATIONS_DATA,
                specialists: DEFAULT_TEAM_SUPPORT_OPERATIONS_DATA.specialists.map((s) => ({
                  ...s,
                })),
                operationsHub: DEFAULT_TEAM_SUPPORT_OPERATIONS_DATA.operationsHub.map((o) => ({
                  ...o,
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load Support &amp; Hub Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Team Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="team-studio-section-canvas team-studio-canvas--white">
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

        {/* Band A: 3-Column Horizontal Support Specialists */}
        <div className="team-studio-support-grid">
          {data.specialists.map((spec, idx) => {
            const imgSrc = resolveTeamPreviewUrl(spec.photoUrl);
            const isSelected = activeTab === 'specialists' && safeSpecIdx === idx;
            return (
              <div
                key={`${spec.name}-${idx}`}
                role="button"
                tabIndex={0}
                className={`team-studio-support-card${isSelected ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedSpecIdx(idx);
                  setActiveTab('specialists');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setSelectedSpecIdx(idx);
                    setActiveTab('specialists');
                  }
                }}
              >
                {imgSrc ? (
                  <img src={imgSrc} alt={spec.name} className="team-studio-support-avatar" />
                ) : (
                  <div className="team-studio-support-avatar team-studio-support-avatar--empty">
                    {(spec.name || 'NH').slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="team-studio-support-copy">
                  <h4>{spec.name || 'Specialist'}</h4>
                  <div className="team-studio-support-role">{spec.role || 'Role'}</div>
                  <p>{spec.bio}</p>
                  {spec.statsLine && (
                    <div className="team-studio-support-stats">{spec.statsLine}</div>
                  )}
                  <span className="team-studio-support-link">
                    {spec.profileLabel || 'View Full Profile →'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Band B: 4-Column Kathmandu Operations Hub */}
        <div className="team-studio-four-grid" style={{ marginTop: 18 }}>
          {data.operationsHub.map((ops, idx) => {
            const isSelected = activeTab === 'operations' && safeOpsIdx === idx;
            return (
              <button
                key={`${ops.title}-${idx}`}
                type="button"
                className={`team-studio-icon-card team-studio-icon-card--slate${isSelected ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedOpsIdx(idx);
                  setActiveTab('operations');
                }}
              >
                <span className="team-studio-mint-icon">
                  <TeamIcon name={ops.icon} size={22} />
                </span>
                <h4>{ops.title || 'Operations Desk'}</h4>
                <p>{ops.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'specialists' ? ' active' : ''}`}
          onClick={() => setActiveTab('specialists')}
        >
          Support Specialists ({data.specialists.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'operations' ? ' active' : ''}`}
          onClick={() => setActiveTab('operations')}
        >
          Kathmandu Operations Hub ({data.operationsHub.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Header
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading (H2)</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Section Subtitle</label>
            <RichTextarea
              rows={2}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'specialists' && (
        <div className="about-studio-panel">
          <div className="team-studio-pill-bar">
            {data.specialists.map((s, idx) => (
              <button
                key={idx}
                type="button"
                className={`team-studio-pill-btn${safeSpecIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedSpecIdx(idx)}
              >
                #{idx + 1} {s.name || 'Specialist'}
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addSpecialist}>
              <Plus size={13} /> Add Specialist
            </button>
          </div>

          {activeSpecialist && (
            <div className="team-studio-item-editor">
              <div className="team-studio-item-editor-head">
                <strong>
                  Specialist #{safeSpecIdx + 1}: {activeSpecialist.name || 'Untitled'}
                </strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move left"
                    disabled={safeSpecIdx === 0}
                    onClick={() => moveSpecialist(safeSpecIdx, -1)}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move right"
                    disabled={safeSpecIdx === data.specialists.length - 1}
                    onClick={() => moveSpecialist(safeSpecIdx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Remove specialist"
                    disabled={data.specialists.length <= 1}
                    onClick={() => removeSpecialist(safeSpecIdx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Full Name</label>
                  <input
                    value={activeSpecialist.name}
                    onChange={(e) => updateSpecialist(safeSpecIdx, { name: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Role Title</label>
                  <input
                    value={activeSpecialist.role}
                    onChange={(e) => updateSpecialist(safeSpecIdx, { role: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Circular Avatar Photo URL</label>
                <div className="nht-img-field-row">
                  {activeSpecialist.photoUrl && (
                    <img
                      src={resolveTeamPreviewUrl(activeSpecialist.photoUrl)}
                      alt=""
                      className="nht-img-preview"
                    />
                  )}
                  <input
                    value={activeSpecialist.photoUrl}
                    onChange={(e) =>
                      updateSpecialist(safeSpecIdx, { photoUrl: e.target.value })
                    }
                    placeholder="images/team/jiban-gurung.avif"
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
                <label>Short Bio Paragraph</label>
                <RichTextarea
                  rows={2}
                  value={activeSpecialist.bio}
                  onChange={(e) => updateSpecialist(safeSpecIdx, { bio: e.target.value })}
                />
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Expedition Stats / Meta Line</label>
                  <input
                    value={activeSpecialist.statsLine}
                    onChange={(e) =>
                      updateSpecialist(safeSpecIdx, { statsLine: e.target.value })
                    }
                    placeholder="40+ EBC · 30+ ABC · 20+ Mustang"
                  />
                </div>
                <div className="form-field">
                  <label>Profile Link Label</label>
                  <input
                    value={activeSpecialist.profileLabel}
                    onChange={(e) =>
                      updateSpecialist(safeSpecIdx, { profileLabel: e.target.value })
                    }
                    placeholder="View Full Profile →"
                  />
                </div>
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Profile URL</label>
                <input
                  value={activeSpecialist.profileUrl}
                  onChange={(e) =>
                    updateSpecialist(safeSpecIdx, { profileUrl: e.target.value })
                  }
                  placeholder="team/jiban-gurung"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'operations' && (
        <div className="about-studio-panel">
          <div className="team-studio-pill-bar">
            {data.operationsHub.map((o, idx) => (
              <button
                key={idx}
                type="button"
                className={`team-studio-pill-btn${safeOpsIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedOpsIdx(idx)}
              >
                #{idx + 1} {o.title || 'Desk'}
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addOps}>
              <Plus size={13} /> Add Operations Desk
            </button>
          </div>

          {activeOps && (
            <div className="team-studio-item-editor">
              <div className="team-studio-item-editor-head">
                <strong>
                  Operations Desk #{safeOpsIdx + 1}: {activeOps.title || 'Untitled'}
                </strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move left"
                    disabled={safeOpsIdx === 0}
                    onClick={() => moveOps(safeOpsIdx, -1)}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move right"
                    disabled={safeOpsIdx === data.operationsHub.length - 1}
                    onClick={() => moveOps(safeOpsIdx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Remove desk"
                    disabled={data.operationsHub.length <= 1}
                    onClick={() => removeOps(safeOpsIdx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Desk Title</label>
                  <input
                    value={activeOps.title}
                    onChange={(e) => updateOps(safeOpsIdx, { title: e.target.value })}
                    placeholder="e.g. Permit & TIMS Desk"
                  />
                </div>
                <div className="form-field">
                  <label>Icon</label>
                  <select
                    value={activeOps.icon}
                    onChange={(e) =>
                      updateOps(safeOpsIdx, { icon: e.target.value as TeamIconKey })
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
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Description</label>
                <RichTextarea
                  rows={2}
                  value={activeOps.description}
                  onChange={(e) => updateOps(safeOpsIdx, { description: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title={`Select Photo for ${activeSpecialist?.name || 'Support Specialist'}`}
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
