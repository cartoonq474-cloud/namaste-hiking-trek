import { useMemo, useState } from 'react';
import {
  Check,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CsrPorterCharterData,
  DEFAULT_CSR_PORTER_CHARTER_DATA,
  normalizeCsrPorterCharterData,
  serializeCsrPorterCharterContent,
} from '../../lib/csrPresets';
import type { CsrSectionEditorBaseProps } from './CsrSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type PorterTab = 'scale' | 'gear' | 'protections' | 'header';

export function CsrPorterCharterSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CsrSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<PorterTab>('scale');

  const data = useMemo(
    () => normalizeCsrPorterCharterData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: CsrPorterCharterData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeCsrPorterCharterContent(contentJson, next),
    });
  }

  function update(patch: Partial<CsrPorterCharterData>) {
    commit({ ...data, ...patch });
  }

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 9 · Ethical Porter &amp; Trail Dignity Standard Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#porter-charter</code> (<code>.porter-charter-box</code>) on <code>csr.html</code> — white charter frame containing the 22 kg Digital Scale Verification &amp; Mandatory Gear Issued split box above 4 concrete Porter Protection cards.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_CSR_PORTER_CHARTER_DATA,
                scaleBullets: DEFAULT_CSR_PORTER_CHARTER_DATA.scaleBullets.map((b) => ({ ...b })),
                gearItems: [...DEFAULT_CSR_PORTER_CHARTER_DATA.gearItems],
                protections: DEFAULT_CSR_PORTER_CHARTER_DATA.protections.map((p) => ({ ...p })),
              })
            }
          >
            <RotateCcw size={13} /> Load CSR Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Feature Grid
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div className="csr-studio-porter-box">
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

          {/* 2-Column Weight & Gear Panel */}
          <div className="csr-studio-porter-split">
            <div
              role="button"
              tabIndex={0}
              className={`about-studio-zone${activeTab === 'scale' ? ' is-active' : ''}`}
              style={{ padding: 10 }}
              onClick={() => setActiveTab('scale')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('scale')}
            >
              <div className="csr-studio-aid-title">{data.scaleEyebrow}</div>
              <h4 className="csr-studio-porter-subh">{data.scaleHeading}</h4>
              <p className="about-studio-body-p">{data.scaleDescription}</p>
              <ul className="csr-studio-aid-list">
                {data.scaleBullets.map((b, idx) => (
                  <li key={idx}>
                    <Check size={13} className="csr-studio-check-icon" />
                    <span>
                      <strong>{b.lead}</strong> {b.detail}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              role="button"
              tabIndex={0}
              className={`csr-studio-gear-box about-studio-zone${activeTab === 'gear' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('gear')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('gear')}
            >
              <div className="csr-studio-gear-heading">{data.gearBoxHeading}</div>
              <div className="csr-studio-gear-grid">
                {data.gearItems.map((g, idx) => (
                  <div key={idx} className="csr-studio-gear-item">
                    <Check size={13} className="csr-studio-check-icon" />
                    <span>{g}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4 Porter Protection Cards */}
          <div
            role="button"
            tabIndex={0}
            className={`about-studio-4col about-studio-zone${activeTab === 'protections' ? ' is-active' : ''}`}
            style={{ padding: 6 }}
            onClick={() => setActiveTab('protections')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('protections')}
          >
            {data.protections.map((prot, idx) => (
              <div key={idx} className="csr-studio-protection-card">
                <h5>{prot.title}</h5>
                <p>{prot.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        {([
          ['scale', '22 kg Load Standard'],
          ['gear', `Mandatory Gear (${data.gearItems.length})`],
          ['protections', `Porter Protections (${data.protections.length})`],
          ['header', 'Section Header'],
        ] as Array<[PorterTab, string]>).map(([key, label]) => (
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
            <label>Charter Heading</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Charter Description</label>
            <RichTextarea
              rows={2}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'scale' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Uppercase Eyebrow</label>
              <input
                value={data.scaleEyebrow}
                onChange={(e) => update({ scaleEyebrow: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Load Standard Heading</label>
              <input
                value={data.scaleHeading}
                onChange={(e) => update({ scaleHeading: e.target.value })}
              />
            </div>
          </div>
          <div className="form-field">
            <label>Load Policy Explanation</label>
            <RichTextarea
              rows={3}
              value={data.scaleDescription}
              onChange={(e) => update({ scaleDescription: e.target.value })}
            />
          </div>
          {data.scaleBullets.map((b, idx) => (
            <div key={idx} className="nht-repeat-item">
              <div className="nht-repeat-item-head">
                <span>Verification Rule #{idx + 1}</span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() =>
                    update({ scaleBullets: data.scaleBullets.filter((_, i) => i !== idx) })
                  }
                >
                  <Trash2 size={13} />
                </button>
              </div>
              <div className="cms-form-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Bold Lead</label>
                  <input
                    value={b.lead}
                    onChange={(e) => {
                      const next = [...data.scaleBullets];
                      next[idx] = { ...next[idx], lead: e.target.value };
                      update({ scaleBullets: next });
                    }}
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Detail</label>
                  <input
                    value={b.detail}
                    onChange={(e) => {
                      const next = [...data.scaleBullets];
                      next[idx] = { ...next[idx], detail: e.target.value };
                      update({ scaleBullets: next });
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              update({ scaleBullets: [...data.scaleBullets, { lead: '', detail: '' }] })
            }
          >
            <Plus size={13} /> Add Verification Rule
          </button>
        </div>
      )}

      {activeTab === 'gear' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Gear Box Heading</label>
            <input
              value={data.gearBoxHeading}
              onChange={(e) => update({ gearBoxHeading: e.target.value })}
            />
          </div>
          <div className="about-studio-repeat-grid">
            {data.gearItems.map((gear, idx) => (
              <div key={idx} className="nht-repeat-item" style={{ marginBottom: 0 }}>
                <div className="nht-repeat-item-head">
                  <span>Gear Item #{idx + 1}</span>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() =>
                      update({ gearItems: data.gearItems.filter((_, i) => i !== idx) })
                    }
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                <input
                  value={gear}
                  onChange={(e) => {
                    const next = [...data.gearItems];
                    next[idx] = e.target.value;
                    update({ gearItems: next });
                  }}
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => update({ gearItems: [...data.gearItems, ''] })}
          >
            <Plus size={13} /> Add Issued Gear Item
          </button>
        </div>
      )}

      {activeTab === 'protections' && (
        <div className="about-studio-panel">
          <div className="about-studio-repeat-grid">
            {data.protections.map((prot, idx) => (
              <div key={idx} className="nht-repeat-item" style={{ marginBottom: 0 }}>
                <div className="nht-repeat-item-head">
                  <span>Protection Card #{idx + 1}</span>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() =>
                      update({ protections: data.protections.filter((_, i) => i !== idx) })
                    }
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                <div className="form-field">
                  <label>Title</label>
                  <input
                    value={prot.title}
                    onChange={(e) => {
                      const next = [...data.protections];
                      next[idx] = { ...next[idx], title: e.target.value };
                      update({ protections: next });
                    }}
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Description</label>
                  <RichTextarea
                    rows={2}
                    value={prot.description}
                    onChange={(e) => {
                      const next = [...data.protections];
                      next[idx] = { ...next[idx], description: e.target.value };
                      update({ protections: next });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              update({ protections: [...data.protections, { title: '', description: '' }] })
            }
          >
            <Plus size={13} /> Add Protection Card
          </button>
        </div>
      )}
    </div>
  );
}
