import { useMemo, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import {
  DEFAULT_EQUIPMENT_PROGRESS_DATA,
  EquipmentIconKey,
  EquipmentProgressTrackerData,
  normalizeEquipmentProgressData,
  serializeEquipmentProgressContent,
} from '../../lib/equipmentChecklistPresets';
import {
  EQUIPMENT_ICON_OPTIONS,
  EquipmentIcon,
  EquipmentSectionEditorBaseProps,
} from './EquipmentSectionIcons';

export function EquipmentProgressTrackerSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: EquipmentSectionEditorBaseProps) {
  const [simPacked, setSimPacked] = useState(11);
  const simTotal = 30;

  const data = useMemo(
    () => normalizeEquipmentProgressData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: EquipmentProgressTrackerData) {
    onChange({
      heading: next.title,
      subheading: null,
      contentJson: serializeEquipmentProgressContent(contentJson, next),
    });
  }

  function update(patch: Partial<EquipmentProgressTrackerData>) {
    commit({ ...data, ...patch });
  }

  const pct = Math.round((simPacked / simTotal) * 100);
  const formattedCounter = data.counterTemplate
    .replace(/\{checked\}/g, String(simPacked))
    .replace(/\{total\}/g, String(simTotal))
    .replace(/\{pct\}/g, String(pct));

  return (
    <div className="home-hero-studio eq-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Interactive Packing Progress Tracker Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.checklist-progress-container</code> on <code>/equipment-checklist</code> — emerald check-square icon badge, live packed counter synced to browser <code>localStorage</code>, emerald gradient progress bar, and Reset All confirmation button.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_EQUIPMENT_PROGRESS_DATA })}
          >
            <RotateCcw size={13} /> Load Tracker Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Stats Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Surface */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div className="eq-studio-progress-card">
          <div className="eq-studio-progress-header">
            <div className="eq-studio-progress-icon">
              <EquipmentIcon name={data.icon} size={22} />
            </div>
            <div>
              <h4 className="eq-studio-progress-title">{data.title}</h4>
              <p className="eq-studio-progress-counter">{formattedCounter}</p>
            </div>
          </div>

          <div className="eq-studio-bar-track">
            <div className="eq-studio-bar-fill" style={{ width: `${pct}%` }} />
          </div>

          <button
            type="button"
            className="eq-studio-reset-btn"
            onClick={() => setSimPacked(0)}
          >
            {data.resetButtonLabel || 'Reset All'}
          </button>
        </div>

        {/* Interactive preview slider */}
        <div className="eq-studio-sim-bar">
          <span>Preview progress simulation ({simPacked}/{simTotal} items):</span>
          <input
            type="range"
            min={0}
            max={simTotal}
            value={simPacked}
            onChange={(e) => setSimPacked(Number(e.target.value))}
          />
          <span className="eq-studio-sim-pct">{pct}%</span>
        </div>
      </div>

      {/* Editor Panel */}
      <div className="about-studio-panel">
        <div className="cms-form-grid">
          <div className="form-field">
            <label>Tracker Title</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Your Packing Progress"
            />
          </div>
          <div className="form-field">
            <label>Icon Badge</label>
            <select
              value={data.icon}
              onChange={(e) => update({ icon: e.target.value as EquipmentIconKey })}
            >
              {EQUIPMENT_ICON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label>Live Counter Format Template</label>
            <input
              value={data.counterTemplate}
              onChange={(e) => update({ counterTemplate: e.target.value })}
              placeholder="{checked} of {total} items packed ({pct}%)"
            />
            <div style={{ fontSize: '0.74rem', color: 'var(--nht-muted)', marginTop: 4 }}>
              Supports placeholders: <code>{'{checked}'}</code>, <code>{'{total}'}</code>,{' '}
              <code>{'{pct}'}</code>
            </div>
          </div>
          <div className="form-field">
            <label>Reset Button Label</label>
            <input
              value={data.resetButtonLabel}
              onChange={(e) => update({ resetButtonLabel: e.target.value })}
              placeholder="Reset All"
            />
          </div>
          <div className="form-field">
            <label>Reset Confirmation Prompt</label>
            <input
              value={data.resetConfirmMessage}
              onChange={(e) => update({ resetConfirmMessage: e.target.value })}
              placeholder="Reset your packing checklist?"
            />
          </div>
          <div className="form-field">
            <label>Browser localStorage Key Prefix</label>
            <input
              value={data.storageKeyPrefix}
              onChange={(e) => update({ storageKeyPrefix: e.target.value })}
              placeholder="nht_gear_"
            />
          </div>
        </div>

        <label className="about-studio-check">
          <input
            type="checkbox"
            checked={data.enablePersistence}
            onChange={(e) => update({ enablePersistence: e.target.checked })}
          />
          <span>
            Persist checked items across page reloads in visitor browser{' '}
            <code>localStorage</code>
          </span>
        </label>
      </div>
    </div>
  );
}
