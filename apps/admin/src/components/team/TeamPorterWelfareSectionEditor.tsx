import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_TEAM_PORTER_WELFARE_DATA,
  normalizeTeamPorterWelfareData,
  serializeTeamPorterWelfareContent,
  TeamIconKey,
  TeamPorterStandardItem,
  TeamPorterWelfareData,
} from '../../lib/teamPresets';
import { TEAM_ICON_OPTIONS, TeamIcon, TeamSectionEditorBaseProps } from './TeamSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type EditorTab = 'header' | 'standards';

export function TeamPorterWelfareSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TeamSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('standards');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeTeamPorterWelfareData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.standards.length - 1));
  const activeItem = data.standards[safeIdx];

  function commit(next: TeamPorterWelfareData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeTeamPorterWelfareContent(contentJson, next),
    });
  }

  function update(patch: Partial<TeamPorterWelfareData>) {
    commit({ ...data, ...patch });
  }

  function updateStandard(idx: number, patch: Partial<TeamPorterStandardItem>) {
    const next = data.standards.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    update({ standards: next });
  }

  function addStandard() {
    const next = [
      ...data.standards,
      {
        icon: 'shield_check' as TeamIconKey,
        title: 'New Porter Welfare Standard',
        description: 'Describe how we protect and support our field crew.',
      },
    ];
    update({ standards: next });
    setSelectedIdx(next.length - 1);
    setActiveTab('standards');
  }

  function moveStandard(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.standards.length) return;
    const next = [...data.standards];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    update({ standards: next });
    setSelectedIdx(target);
  }

  function removeStandard(idx: number) {
    if (data.standards.length <= 1) return;
    const next = data.standards.filter((_, i) => i !== idx);
    update({ standards: next });
    setSelectedIdx(Math.max(0, idx - 1));
  }

  return (
    <div className="home-hero-studio team-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · Ethical Porter Welfare Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the 4-column Ethical Porter Welfare grid on <code>team.html</code> — soft
            slate band, centered mint-emerald icon badges (<code>#ecfdf5</code>), and clear
            welfare commitments. Click any card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_TEAM_PORTER_WELFARE_DATA,
                standards: DEFAULT_TEAM_PORTER_WELFARE_DATA.standards.map((s) => ({ ...s })),
              })
            }
          >
            <RotateCcw size={13} /> Load Porter Welfare Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Feature Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="team-studio-section-canvas team-studio-canvas--slate">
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

        <div className="team-studio-four-grid">
          {data.standards.map((item, idx) => {
            const isSelected = activeTab === 'standards' && safeIdx === idx;
            return (
              <button
                key={`${item.title}-${idx}`}
                type="button"
                className={`team-studio-icon-card${isSelected ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedIdx(idx);
                  setActiveTab('standards');
                }}
              >
                <span className="team-studio-mint-icon">
                  <TeamIcon name={item.icon} size={22} />
                </span>
                <h4>{item.title || 'Standard Title'}</h4>
                <p>{item.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'standards' ? ' active' : ''}`}
          onClick={() => setActiveTab('standards')}
        >
          Welfare Cards ({data.standards.length})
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

      {activeTab === 'standards' && (
        <div className="about-studio-panel">
          <div className="team-studio-pill-bar">
            {data.standards.map((s, idx) => (
              <button
                key={idx}
                type="button"
                className={`team-studio-pill-btn${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                #{idx + 1} {s.title || 'Card'}
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addStandard}>
              <Plus size={13} /> Add Welfare Card
            </button>
          </div>

          {activeItem && (
            <div className="team-studio-item-editor">
              <div className="team-studio-item-editor-head">
                <strong>
                  Standard #{safeIdx + 1}: {activeItem.title || 'Untitled'}
                </strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move left"
                    disabled={safeIdx === 0}
                    onClick={() => moveStandard(safeIdx, -1)}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move right"
                    disabled={safeIdx === data.standards.length - 1}
                    onClick={() => moveStandard(safeIdx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Remove card"
                    disabled={data.standards.length <= 1}
                    onClick={() => removeStandard(safeIdx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Card Title</label>
                  <input
                    value={activeItem.title}
                    onChange={(e) => updateStandard(safeIdx, { title: e.target.value })}
                    placeholder="e.g. 20–25 kg Load Cap"
                  />
                </div>
                <div className="form-field">
                  <label>Mint Badge Icon</label>
                  <select
                    value={activeItem.icon}
                    onChange={(e) =>
                      updateStandard(safeIdx, { icon: e.target.value as TeamIconKey })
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
                  value={activeItem.description}
                  onChange={(e) => updateStandard(safeIdx, { description: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
