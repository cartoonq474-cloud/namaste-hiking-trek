import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Banknote,
  Copy,
  MapPin,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CareersJobPosition,
  CareersOpenPositionsData,
  DEFAULT_CAREERS_OPEN_POSITIONS_DATA,
  normalizeCareersOpenPositionsData,
  serializeCareersOpenPositionsContent,
} from '../../lib/careersPresets';
import type { CareersSectionEditorBaseProps } from './CareersSectionIcons';

export function CareersOpenPositionsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CareersSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [deptFilter, setDeptFilter] = useState('ALL');

  const data = useMemo(
    () => normalizeCareersOpenPositionsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: CareersOpenPositionsData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeCareersOpenPositionsContent(contentJson, next),
    });
  }

  function update(patch: Partial<CareersOpenPositionsData>) {
    commit({ ...data, ...patch });
  }

  function updatePosition(idx: number, patch: Partial<CareersJobPosition>) {
    update({
      positions: data.positions.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    });
  }

  function movePosition(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.positions.length) return;
    const copy = [...data.positions];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ positions: copy });
    setSelectedIdx(target);
  }

  function duplicatePosition(idx: number) {
    const orig = data.positions[idx];
    const copy: CareersJobPosition = { ...orig, title: `${orig.title} (Copy)` };
    const next = [
      ...data.positions.slice(0, idx + 1),
      copy,
      ...data.positions.slice(idx + 1),
    ];
    update({ positions: next });
    setSelectedIdx(idx + 1);
  }

  const departments = useMemo(() => {
    const set = new Set<string>();
    data.positions.forEach((p) => {
      if (p.department.trim()) set.add(p.department.trim());
    });
    return ['ALL', ...Array.from(set)];
  }, [data.positions]);

  const filteredIndexed = data.positions
    .map((pos, idx) => ({ pos, idx }))
    .filter(({ pos }) => deptFilter === 'ALL' || pos.department.trim() === deptFilter);

  const safeIdx = data.positions.length > 0 ? Math.min(selectedIdx, data.positions.length - 1) : -1;
  const activeJob = safeIdx >= 0 ? data.positions[safeIdx] : null;
  const activeCount = data.positions.filter((p) => p.isActive !== false).length;

  return (
    <div className="home-hero-studio careers-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · Explore Open Positions Board</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#open-positions</code> &amp; <code>.job-card</code> on <code>careers.html</code> — department &amp; type badges, role title, 3 icon-prefixed metadata pills (location, qualification, compensation), and Apply Now trigger. Click any role card to edit it below.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <span className="about-studio-schema-pill">
            {activeCount} of {data.positions.length} Roles Open
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              commit({
                ...DEFAULT_CAREERS_OPEN_POSITIONS_DATA,
                positions: DEFAULT_CAREERS_OPEN_POSITIONS_DATA.positions.map((p) => ({ ...p })),
              });
              setDeptFilter('ALL');
              setSelectedIdx(0);
            }}
          >
            <RotateCcw size={13} /> Load Careers Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Job Listings
            </button>
          )}
        </div>
      </div>

      {/* Live Preview matching #open-positions */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div className="about-studio-center-head">
          <h3>{data.heading}</h3>
          {data.subheading && <p className="about-studio-muted-p">{data.subheading}</p>}
        </div>

        {departments.length > 2 && (
          <div className="about-studio-filter-pills">
            {departments.map((dept) => (
              <button
                key={dept}
                type="button"
                className={`about-studio-filter-pill${deptFilter === dept ? ' active' : ''}`}
                onClick={() => setDeptFilter(dept)}
              >
                {dept === 'ALL' ? `All Departments (${data.positions.length})` : dept}
              </button>
            ))}
          </div>
        )}

        <div className="careers-studio-jobs-list">
          {filteredIndexed.map(({ pos, idx }) => (
            <div
              key={idx}
              role="button"
              tabIndex={0}
              className={`careers-studio-job-card${safeIdx === idx ? ' is-active' : ''}${pos.isActive === false ? ' is-paused' : ''}`}
              onClick={() => setSelectedIdx(idx)}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedIdx(idx)}
            >
              <div className="careers-studio-job-main">
                <div className="careers-studio-job-tags">
                  <span className="careers-studio-dept-badge">{pos.department || 'Department'}</span>
                  <span className="careers-studio-type-badge">{pos.type || 'Full-Time'}</span>
                  {pos.isActive === false && (
                    <span className="careers-studio-paused-badge">Paused / Hidden</span>
                  )}
                </div>
                <h4 className="careers-studio-job-title">{pos.title || 'Untitled Role…'}</h4>
                <div className="careers-studio-job-meta">
                  {pos.location && (
                    <span>
                      <MapPin size={14} /> {pos.location}
                    </span>
                  )}
                  {pos.qualification && (
                    <span>
                      <Award size={14} /> {pos.qualification}
                    </span>
                  )}
                  {pos.compensation && (
                    <span>
                      <Banknote size={14} /> {pos.compensation}
                    </span>
                  )}
                </div>
              </div>
              <div className="careers-studio-job-action">
                <span className="careers-studio-btn-primary">
                  {pos.applyButtonLabel || 'Apply Now →'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section Header + Active Position Editor */}
      <div className="about-studio-panel">
        <div className="cms-form-grid">
          <div className="form-field">
            <label>Section Heading</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Section Subheading</label>
            <input
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        </div>

        <div className="careers-studio-role-tabs">
          {data.positions.map((p, idx) => (
            <button
              key={idx}
              type="button"
              className={`careers-studio-role-pill${safeIdx === idx ? ' active' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <span>#{idx + 1}</span>
              <span>{p.title || 'Untitled Role'}</span>
            </button>
          ))}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const next: CareersJobPosition[] = [
                ...data.positions,
                {
                  title: 'New Open Position',
                  department: 'Field Guiding',
                  type: 'Full-Time',
                  location: 'Kathmandu / Himalayan Regions',
                  qualification: 'Relevant Experience & Certifications',
                  compensation: 'Competitive Salary + Perks',
                  applyButtonLabel: 'Apply Now →',
                  isActive: true,
                },
              ];
              update({ positions: next });
              setDeptFilter('ALL');
              setSelectedIdx(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Role
          </button>
        </div>

        {activeJob && safeIdx >= 0 && (
          <div className="nht-repeat-item is-selected-card" style={{ marginBottom: 0 }}>
            <div className="nht-repeat-item-head">
              <span>
                Editing Role #{safeIdx + 1}: <strong>{activeJob.title || 'Untitled'}</strong>
              </span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  type="button"
                  className="nht-icon-btn"
                  title="Duplicate role"
                  onClick={() => duplicatePosition(safeIdx)}
                >
                  <Copy size={13} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  title="Move up"
                  disabled={safeIdx === 0}
                  onClick={() => movePosition(safeIdx, -1)}
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  title="Move down"
                  disabled={safeIdx === data.positions.length - 1}
                  onClick={() => movePosition(safeIdx, 1)}
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  title="Delete role"
                  onClick={() => {
                    const next = data.positions.filter((_, i) => i !== safeIdx);
                    update({ positions: next });
                    setSelectedIdx(Math.max(0, safeIdx - 1));
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="cms-form-grid">
              <div className="form-field">
                <label>Job Title *</label>
                <input
                  value={activeJob.title}
                  onChange={(e) => updatePosition(safeIdx, { title: e.target.value })}
                  placeholder="Lead High-Altitude Trekking Guide"
                />
              </div>
              <div className="form-field">
                <label>Department Badge</label>
                <input
                  value={activeJob.department}
                  onChange={(e) => updatePosition(safeIdx, { department: e.target.value })}
                  placeholder="Field Guiding, Operations, Marketing, Logistics"
                />
              </div>
              <div className="form-field">
                <label>Employment Type Badge</label>
                <input
                  value={activeJob.type}
                  onChange={(e) => updatePosition(safeIdx, { type: e.target.value })}
                  placeholder="Full-Time / Seasonal"
                />
              </div>
              <div className="form-field">
                <label>Location (Map Pin Meta)</label>
                <input
                  value={activeJob.location}
                  onChange={(e) => updatePosition(safeIdx, { location: e.target.value })}
                  placeholder="Everest, Annapurna & Manaslu Regions"
                />
              </div>
              <div className="form-field">
                <label>Qualification / License (Award Meta)</label>
                <input
                  value={activeJob.qualification}
                  onChange={(e) => updatePosition(safeIdx, { qualification: e.target.value })}
                  placeholder="Valid NMA / TAAN License Required"
                />
              </div>
              <div className="form-field">
                <label>Compensation / Perks (Salary Meta)</label>
                <input
                  value={activeJob.compensation}
                  onChange={(e) => updatePosition(safeIdx, { compensation: e.target.value })}
                  placeholder="Competitive Pay + Summit Bonuses"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Apply Button Label</label>
                <input
                  value={activeJob.applyButtonLabel}
                  onChange={(e) => updatePosition(safeIdx, { applyButtonLabel: e.target.value })}
                  placeholder="Apply Now →"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0, display: 'flex', alignItems: 'flex-end' }}>
                <label className="about-studio-check" style={{ paddingBottom: 8 }}>
                  <input
                    type="checkbox"
                    checked={activeJob.isActive !== false}
                    onChange={(e) => updatePosition(safeIdx, { isActive: e.target.checked })}
                  />
                  <span>Actively hiring (show on live Careers page)</span>
                </label>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
