import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_MEDKIT_ALTITUDE_DATA,
  MedicalKitAltitudeMedsData,
  normalizeMedkitAltitudeData,
  serializeMedkitAltitudeContent,
} from '../../lib/medicalKitPresets';
import type { MedicalKitSectionEditorBaseProps } from './MedicalKitSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type AltitudeTab = 'header' | 'diamox' | 'alert' | 'emergency';

export function MedicalKitAltitudeMedsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: MedicalKitSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<AltitudeTab>('diamox');
  const [selectedTileIdx, setSelectedTileIdx] = useState(0);
  const [selectedDrugIdx, setSelectedDrugIdx] = useState(0);

  const data = useMemo(
    () => normalizeMedkitAltitudeData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: MedicalKitAltitudeMedsData) {
    onChange({
      heading: next.heading,
      subheading: next.lead,
      contentJson: serializeMedkitAltitudeContent(contentJson, next),
    });
  }

  function update(patch: Partial<MedicalKitAltitudeMedsData>) {
    commit({ ...data, ...patch });
  }

  function moveTile(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.detailTiles.length) return;
    const copy = [...data.detailTiles];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ detailTiles: copy });
    setSelectedTileIdx(target);
  }

  function moveEmergencyDrug(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.emergencyDrugs.length) return;
    const copy = [...data.emergencyDrugs];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ emergencyDrugs: copy });
    setSelectedDrugIdx(target);
  }

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 (Band 1) · High-Altitude Medications &amp; Diamox Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#altitude-meds</code> (<code>.medkit-altitude-split</code>) on <code>recommended-medical-kit.html</code> — asymmetric split with the white Acetazolamide (Diamox) dosing/side-effect card &amp; red sulfa allergy alert on the left, paired with the dark navy guide-carried emergency altitude drugs panel on the right.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_MEDKIT_ALTITUDE_DATA,
                detailTiles: DEFAULT_MEDKIT_ALTITUDE_DATA.detailTiles.map((t) => ({ ...t })),
                emergencyDrugs: DEFAULT_MEDKIT_ALTITUDE_DATA.emergencyDrugs.map((d) => ({ ...d })),
              })
            }
          >
            <RotateCcw size={13} /> Load Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Grid Block
            </button>
          )}
        </div>
      </div>

      {/* Live Soft-Band Split Preview */}
      <div className="medkit-studio-band medkit-studio-band--soft">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-zone medkit-studio-band-head${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3 className="medkit-studio-band-title">{data.heading}</h3>
          <p className="medkit-studio-band-lead">{data.lead}</p>
        </div>

        <div className="medkit-studio-altitude-split">
          {/* Left: Acetazolamide Feature Card */}
          <div className="medkit-studio-feature-card">
            <div>
              <div
                role="button"
                tabIndex={0}
                className={`about-studio-zone medkit-studio-feature-header${activeTab === 'diamox' ? ' is-active' : ''}`}
                onClick={() => setActiveTab('diamox')}
                onKeyDown={(e) => e.key === 'Enter' && setActiveTab('diamox')}
              >
                <h4 className="medkit-studio-feature-title">{data.primaryDrugTitle}</h4>
              </div>

              <div className="medkit-studio-detail-grid">
                {data.detailTiles.map((tile, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`medkit-studio-detail-tile${tile.fullSpan ? ' full-span' : ''}${activeTab === 'diamox' && selectedTileIdx === idx ? ' is-selected' : ''}`}
                    onClick={() => {
                      setActiveTab('diamox');
                      setSelectedTileIdx(idx);
                    }}
                  >
                    <h5 className="medkit-studio-detail-title">{tile.title || `Tile #${idx + 1}`}</h5>
                    <p className="medkit-studio-detail-text">{tile.text}</p>
                  </button>
                ))}
              </div>
            </div>

            <div
              role="button"
              tabIndex={0}
              className={`about-studio-zone medkit-studio-alert-box${activeTab === 'alert' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('alert')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('alert')}
            >
              <AlertTriangle size={18} />
              <div>
                <strong>{data.allergyAlertLabel}</strong> {data.allergyAlertText}
              </div>
            </div>
          </div>

          {/* Right: Dark Navy Guide Emergency Panel */}
          <aside className="medkit-studio-guide-panel">
            <div>
              <div
                role="button"
                tabIndex={0}
                className={`about-studio-zone about-studio-zone--dark medkit-studio-guide-panel-head${activeTab === 'emergency' ? ' is-active' : ''}`}
                onClick={() => setActiveTab('emergency')}
                onKeyDown={(e) => e.key === 'Enter' && setActiveTab('emergency')}
              >
                <h4 className="medkit-studio-guide-panel-title">{data.emergencyPanelTitle}</h4>
              </div>

              <div className="medkit-studio-guide-drug-list">
                {data.emergencyDrugs.map((drug, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`medkit-studio-guide-drug${activeTab === 'emergency' && selectedDrugIdx === idx ? ' is-selected' : ''}`}
                    onClick={() => {
                      setActiveTab('emergency');
                      setSelectedDrugIdx(idx);
                    }}
                  >
                    <h4>{drug.name || `Emergency Drug #${idx + 1}`}</h4>
                    <p>{drug.description}</p>
                  </button>
                ))}
              </div>
            </div>

            <div
              role="button"
              tabIndex={0}
              className={`about-studio-zone about-studio-zone--dark medkit-studio-guide-foot${activeTab === 'emergency' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('emergency')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('emergency')}
            >
              <CheckCircle2 size={16} />
              <span>{data.guideFooterNote}</span>
            </div>
          </aside>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        {([
          ['header', 'Section Header'],
          ['diamox', `Diamox Detail Tiles (${data.detailTiles.length})`],
          ['alert', 'Sulfa Allergy Warning'],
          ['emergency', `Guide Emergency Drugs (${data.emergencyDrugs.length})`],
        ] as Array<[AltitudeTab, string]>).map(([key, label]) => (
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
            <label>Band Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Band Lead Subtitle</label>
            <RichTextarea rows={2} value={data.lead} onChange={(e) => update({ lead: e.target.value })} />
          </div>
        </div>
      )}

      {activeTab === 'diamox' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Left Feature Card Drug Title</label>
            <input
              value={data.primaryDrugTitle}
              onChange={(e) => update({ primaryDrugTitle: e.target.value })}
              placeholder="Acetazolamide (Diamox)"
            />
          </div>

          {data.detailTiles.map((tile, idx) => (
            <div
              key={idx}
              className={`nht-repeat-item${selectedTileIdx === idx ? ' is-selected-card' : ''}`}
              onClick={() => setSelectedTileIdx(idx)}
            >
              <div className="nht-repeat-item-head">
                <span>Detail Tile #{idx + 1}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveTile(idx, -1);
                    }}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === data.detailTiles.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveTile(idx, 1);
                    }}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.detailTiles.length <= 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      update({ detailTiles: data.detailTiles.filter((_, i) => i !== idx) });
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Tile Title</label>
                  <input
                    value={tile.title}
                    onChange={(e) => {
                      const next = [...data.detailTiles];
                      next[idx] = { ...next[idx], title: e.target.value };
                      update({ detailTiles: next });
                    }}
                  />
                </div>
                <div className="form-field" style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      marginBottom: 8,
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={tile.fullSpan}
                      onChange={(e) => {
                        const next = [...data.detailTiles];
                        next[idx] = { ...next[idx], fullSpan: e.target.checked };
                        update({ detailTiles: next });
                      }}
                    />
                    Span full width (2 columns)
                  </label>
                </div>
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Tile Content</label>
                <RichTextarea
                  rows={3}
                  value={tile.text}
                  onChange={(e) => {
                    const next = [...data.detailTiles];
                    next[idx] = { ...next[idx], text: e.target.value };
                    update({ detailTiles: next });
                  }}
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const next = [...data.detailTiles, { title: '', text: '', fullSpan: false }];
              update({ detailTiles: next });
              setSelectedTileIdx(next.length - 1);
            }}
          >
            <Plus size={13} /> Add Detail Tile
          </button>
        </div>
      )}

      {activeTab === 'alert' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Red Alert Bold Prefix</label>
            <input
              value={data.allergyAlertLabel}
              onChange={(e) => update({ allergyAlertLabel: e.target.value })}
              placeholder="Sulfa Allergy Warning:"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Alert Message</label>
            <RichTextarea
              rows={3}
              value={data.allergyAlertText}
              onChange={(e) => update({ allergyAlertText: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'emergency' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Dark Navy Panel Heading</label>
            <input
              value={data.emergencyPanelTitle}
              onChange={(e) => update({ emergencyPanelTitle: e.target.value })}
              placeholder="Emergency Altitude Drugs"
            />
          </div>

          {data.emergencyDrugs.map((drug, idx) => (
            <div
              key={idx}
              className={`nht-repeat-item${selectedDrugIdx === idx ? ' is-selected-card' : ''}`}
              onClick={() => setSelectedDrugIdx(idx)}
            >
              <div className="nht-repeat-item-head">
                <span>Guide Emergency Drug #{idx + 1}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveEmergencyDrug(idx, -1);
                    }}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === data.emergencyDrugs.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveEmergencyDrug(idx, 1);
                    }}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.emergencyDrugs.length <= 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      update({ emergencyDrugs: data.emergencyDrugs.filter((_, i) => i !== idx) });
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <div className="form-field">
                <label>Drug Name &amp; Dosage</label>
                <input
                  value={drug.name}
                  onChange={(e) => {
                    const next = [...data.emergencyDrugs];
                    next[idx] = { ...next[idx], name: e.target.value };
                    update({ emergencyDrugs: next });
                  }}
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Emergency Usage Description</label>
                <RichTextarea
                  rows={2}
                  value={drug.description}
                  onChange={(e) => {
                    const next = [...data.emergencyDrugs];
                    next[idx] = { ...next[idx], description: e.target.value };
                    update({ emergencyDrugs: next });
                  }}
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginBottom: 14 }}
            onClick={() => {
              const next = [...data.emergencyDrugs, { name: '', description: '' }];
              update({ emergencyDrugs: next });
              setSelectedDrugIdx(next.length - 1);
            }}
          >
            <Plus size={13} /> Add Emergency Drug
          </button>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Emerald Guide Monitoring Footer Note (Pulse Oximeter &amp; Satellite Comms)</label>
            <RichTextarea
              rows={2}
              value={data.guideFooterNote}
              onChange={(e) => update({ guideFooterNote: e.target.value })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
