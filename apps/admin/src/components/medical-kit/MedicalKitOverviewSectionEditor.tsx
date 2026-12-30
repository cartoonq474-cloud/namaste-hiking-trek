import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Info,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_MEDKIT_OVERVIEW_DATA,
  MedicalKitOverviewData,
  normalizeMedkitOverviewData,
  serializeMedkitOverviewContent,
} from '../../lib/medicalKitPresets';
import type { MedicalKitSectionEditorBaseProps } from './MedicalKitSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type OverviewTab = 'header' | 'disclaimer' | 'pillars';

export function MedicalKitOverviewSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: MedicalKitSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<OverviewTab>('disclaimer');
  const [selectedPillarIdx, setSelectedPillarIdx] = useState(0);

  const data = useMemo(
    () => normalizeMedkitOverviewData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: MedicalKitOverviewData) {
    onChange({
      heading: next.heading,
      subheading: next.lead,
      contentJson: serializeMedkitOverviewContent(contentJson, next),
    });
  }

  function update(patch: Partial<MedicalKitOverviewData>) {
    commit({ ...data, ...patch });
  }

  function movePillar(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.pillars.length) return;
    const copy = [...data.pillars];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ pillars: copy });
    setSelectedPillarIdx(target);
  }

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 (Band 0) · Medical Disclaimer &amp; Kit Architecture Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#overview</code> (<code>.medkit-band-white</code>) on <code>recommended-medical-kit.html</code> — centered section header, full-width amber medical disclaimer callout, and 4-column personal &amp; guide kit preparation pillars.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_MEDKIT_OVERVIEW_DATA,
                pillars: DEFAULT_MEDKIT_OVERVIEW_DATA.pillars.map((p) => ({ ...p })),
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

      {/* Live White Band Preview */}
      <div className="medkit-studio-band medkit-studio-band--white">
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

        <div
          role="button"
          tabIndex={0}
          className={`about-studio-zone medkit-studio-warning-box${activeTab === 'disclaimer' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('disclaimer')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('disclaimer')}
        >
          <span className="medkit-studio-warning-icon">
            <Info size={20} />
          </span>
          <div>
            <h4 className="medkit-studio-warning-title">{data.disclaimerTitle}</h4>
            <p className="medkit-studio-warning-body">{data.disclaimerBody}</p>
          </div>
        </div>

        <div className="medkit-studio-overview-grid">
          {data.pillars.map((pillar, idx) => (
            <button
              key={idx}
              type="button"
              className={`medkit-studio-overview-card${activeTab === 'pillars' && selectedPillarIdx === idx ? ' is-selected' : ''}`}
              onClick={() => {
                setActiveTab('pillars');
                setSelectedPillarIdx(idx);
              }}
            >
              <h4>{pillar.title || `Pillar #${idx + 1}`}</h4>
              <p>{pillar.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        {([
          ['header', 'Section Header'],
          ['disclaimer', 'Medical Disclaimer Box'],
          ['pillars', `Kit Architecture Pillars (${data.pillars.length})`],
        ] as Array<[OverviewTab, string]>).map(([key, label]) => (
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

      {activeTab === 'disclaimer' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Disclaimer Heading</label>
            <input
              value={data.disclaimerTitle}
              onChange={(e) => update({ disclaimerTitle: e.target.value })}
              placeholder="Important Medical Disclaimer"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Disclaimer Statement</label>
            <RichTextarea
              rows={4}
              value={data.disclaimerBody}
              onChange={(e) => update({ disclaimerBody: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'pillars' && (
        <div className="about-studio-panel">
          {data.pillars.map((pillar, idx) => (
            <div
              key={idx}
              className={`nht-repeat-item${selectedPillarIdx === idx ? ' is-selected-card' : ''}`}
              onClick={() => setSelectedPillarIdx(idx)}
            >
              <div className="nht-repeat-item-head">
                <span>Kit Architecture Card #{idx + 1}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      movePillar(idx, -1);
                    }}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === data.pillars.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      movePillar(idx, 1);
                    }}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.pillars.length <= 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      update({ pillars: data.pillars.filter((_, i) => i !== idx) });
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <div className="form-field">
                <label>Card Title</label>
                <input
                  value={pillar.title}
                  onChange={(e) => {
                    const next = [...data.pillars];
                    next[idx] = { ...next[idx], title: e.target.value };
                    update({ pillars: next });
                  }}
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Card Description</label>
                <RichTextarea
                  rows={2}
                  value={pillar.description}
                  onChange={(e) => {
                    const next = [...data.pillars];
                    next[idx] = { ...next[idx], description: e.target.value };
                    update({ pillars: next });
                  }}
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const next = [...data.pillars, { title: '', description: '' }];
              update({ pillars: next });
              setSelectedPillarIdx(next.length - 1);
            }}
          >
            <Plus size={13} /> Add Architecture Card
          </button>
        </div>
      )}
    </div>
  );
}
