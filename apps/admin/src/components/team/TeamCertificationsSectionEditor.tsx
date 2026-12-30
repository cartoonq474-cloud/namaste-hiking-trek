import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_TEAM_CERTIFICATIONS_DATA,
  normalizeTeamCertificationsData,
  serializeTeamCertificationsContent,
  TeamCertificationItem,
  TeamCertificationsData,
  TeamIconKey,
} from '../../lib/teamPresets';
import { TEAM_ICON_OPTIONS, TeamIcon, TeamSectionEditorBaseProps } from './TeamSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type EditorTab = 'certifications' | 'header';

export function TeamCertificationsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TeamSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('certifications');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeTeamCertificationsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.certifications.length - 1));
  const activeCert = data.certifications[safeIdx];

  function commit(next: TeamCertificationsData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeTeamCertificationsContent(contentJson, next),
    });
  }

  function update(patch: Partial<TeamCertificationsData>) {
    commit({ ...data, ...patch });
  }

  function updateCert(idx: number, patch: Partial<TeamCertificationItem>) {
    const next = data.certifications.map((c, i) => (i === idx ? { ...c, ...patch } : c));
    update({ certifications: next });
  }

  function addCert() {
    const next = [
      ...data.certifications,
      {
        icon: 'award' as TeamIconKey,
        code: 'CERT',
        title: 'New Safety Standard',
        description: 'Describe the training body and mountain safety standard.',
        footerLabel: 'Verified Credential',
      },
    ];
    update({ certifications: next });
    setSelectedIdx(next.length - 1);
    setActiveTab('certifications');
  }

  function moveCert(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.certifications.length) return;
    const next = [...data.certifications];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    update({ certifications: next });
    setSelectedIdx(target);
  }

  function removeCert(idx: number) {
    if (data.certifications.length <= 1) return;
    const next = data.certifications.filter((_, i) => i !== idx);
    update({ certifications: next });
    setSelectedIdx(Math.max(0, idx - 1));
  }

  return (
    <div className="home-hero-studio team-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 6 · Guide Certifications &amp; Safety Standards Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.cert-section</code> &amp; <code>.cert-grid</code> on{' '}
            <code>team.html</code> — gradient slate surface, 4-column certification cards with
            mint-emerald icon badge, bold credential code (NATHM, WFR, NMA, TAAN), navy title, and
            verified footer strip. Click any card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_TEAM_CERTIFICATIONS_DATA,
                certifications: DEFAULT_TEAM_CERTIFICATIONS_DATA.certifications.map((c) => ({
                  ...c,
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load Certifications Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Feature Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="team-studio-section-canvas team-studio-canvas--cert">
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
          {data.certifications.map((cert, idx) => {
            const isSelected = activeTab === 'certifications' && safeIdx === idx;
            return (
              <button
                key={`${cert.code}-${idx}`}
                type="button"
                className={`team-studio-cert-card${isSelected ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedIdx(idx);
                  setActiveTab('certifications');
                }}
              >
                <span className="team-studio-cert-icon">
                  <TeamIcon name={cert.icon} size={22} />
                </span>
                <div className="team-studio-cert-code">{cert.code || 'CODE'}</div>
                <div className="team-studio-cert-title">{cert.title || 'Certification'}</div>
                <p className="team-studio-cert-desc">{cert.description}</p>
                <div className="team-studio-cert-footer">
                  <CheckCircle2 size={13} />
                  <span>{cert.footerLabel || 'Verified Standard'}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'certifications' ? ' active' : ''}`}
          onClick={() => setActiveTab('certifications')}
        >
          Certification Cards ({data.certifications.length})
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

      {activeTab === 'certifications' && (
        <div className="about-studio-panel">
          <div className="team-studio-pill-bar">
            {data.certifications.map((c, idx) => (
              <button
                key={idx}
                type="button"
                className={`team-studio-pill-btn${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                #{idx + 1} {c.code || c.title || 'Cert'}
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addCert}>
              <Plus size={13} /> Add Certification
            </button>
          </div>

          {activeCert && (
            <div className="team-studio-item-editor">
              <div className="team-studio-item-editor-head">
                <strong>
                  Certification #{safeIdx + 1}: {activeCert.code} — {activeCert.title}
                </strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move left"
                    disabled={safeIdx === 0}
                    onClick={() => moveCert(safeIdx, -1)}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move right"
                    disabled={safeIdx === data.certifications.length - 1}
                    onClick={() => moveCert(safeIdx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Remove certification"
                    disabled={data.certifications.length <= 1}
                    onClick={() => removeCert(safeIdx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Acronym / Credential Code</label>
                  <input
                    value={activeCert.code}
                    onChange={(e) => updateCert(safeIdx, { code: e.target.value })}
                    placeholder="e.g. NATHM, WFR, NMA, TAAN"
                  />
                </div>
                <div className="form-field">
                  <label>Card Title</label>
                  <input
                    value={activeCert.title}
                    onChange={(e) => updateCert(safeIdx, { title: e.target.value })}
                    placeholder="e.g. Licensed Trekking Guide"
                  />
                </div>
                <div className="form-field">
                  <label>Verified Footer Badge Text</label>
                  <input
                    value={activeCert.footerLabel}
                    onChange={(e) => updateCert(safeIdx, { footerLabel: e.target.value })}
                    placeholder="e.g. Govt. of Nepal Certified"
                  />
                </div>
                <div className="form-field">
                  <label>Badge Icon</label>
                  <select
                    value={activeCert.icon}
                    onChange={(e) =>
                      updateCert(safeIdx, { icon: e.target.value as TeamIconKey })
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
                  value={activeCert.description}
                  onChange={(e) => updateCert(safeIdx, { description: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
