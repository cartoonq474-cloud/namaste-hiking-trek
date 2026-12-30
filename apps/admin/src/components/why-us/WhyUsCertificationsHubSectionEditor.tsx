import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  ImagePlus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_WHY_US_CERTIFICATIONS_DATA,
  normalizeWhyUsCertificationsData,
  resolveWhyUsPreviewUrl,
  serializeWhyUsCertificationsContent,
  WhyUsCertificationsData,
} from '../../lib/whyUsPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { WhyUsSectionEditorBaseProps } from './WhyUsSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type CertTab = 'header' | 'authorities' | 'bonded';

export function WhyUsCertificationsHubSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: WhyUsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<CertTab>('authorities');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [pickerAuthIdx, setPickerAuthIdx] = useState<number | null>(null);

  const data = useMemo(
    () => normalizeWhyUsCertificationsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: WhyUsCertificationsData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeWhyUsCertificationsContent(contentJson, next),
    });
  }

  function update(patch: Partial<WhyUsCertificationsData>) {
    commit({ ...data, ...patch });
  }

  function moveAuthority(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.authorities.length) return;
    const copy = [...data.authorities];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ authorities: copy });
    setSelectedIdx(target);
  }

  return (
    <div className="home-hero-studio whyus-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 10 · Statutory Certifications &amp; Bonded Security Hub (#legal-bonded)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#legal-bonded</code> on <code>/why-us</code> — 6 official accreditation cards (DoT, NTB, TAAN, NMA, Nepal Rastra Bank, KEEP) plus the glacier-blue Bonded Financial Protection callout banner linking to <code>/legal-documents</code>.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_WHY_US_CERTIFICATIONS_DATA,
                authorities: DEFAULT_WHY_US_CERTIFICATIONS_DATA.authorities.map((a) => ({ ...a })),
              })
            }
          >
            <RotateCcw size={13} /> Load 6 Authorities Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Document Gallery
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="about-studio-surface">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head whyus-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3>{data.heading}</h3>
          <p className="about-studio-muted-p">{data.subheading}</p>
        </div>

        <div className="whyus-statutory-grid">
          {data.authorities.map((a, idx) => (
            <button
              key={idx}
              type="button"
              className={`whyus-statutory-card${activeTab === 'authorities' && selectedIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedIdx(idx);
                setActiveTab('authorities');
              }}
            >
              <div className="whyus-statutory-top">
                <span className="whyus-statutory-type">{a.typeLabel}</span>
                {a.logoUrl && (
                  <img
                    src={resolveWhyUsPreviewUrl(a.logoUrl)}
                    alt={a.logoAlt || a.title}
                    className="whyus-statutory-logo"
                  />
                )}
              </div>
              <h4 className="whyus-pillar-title" style={{ marginBottom: 0 }}>
                {a.title}
              </h4>
              <p className="whyus-safety-desc">{a.description}</p>
            </button>
          ))}
        </div>

        <div
          role="button"
          tabIndex={0}
          className={`whyus-bonded-banner${activeTab === 'bonded' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('bonded')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('bonded')}
        >
          <div className="whyus-bonded-icon">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h4 className="whyus-pillar-title" style={{ marginBottom: 4 }}>
              {data.bondedTitle}
            </h4>
            <p className="whyus-safety-desc">{data.bondedDescription}</p>
          </div>
          {data.bondedCtaLabel && (
            <span className="whyus-cta-pill-preview">
              <span>{data.bondedCtaLabel}</span>
              <ArrowUpRight size={14} />
            </span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Header
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'authorities' ? ' active' : ''}`}
          onClick={() => setActiveTab('authorities')}
        >
          Statutory Authorities ({data.authorities.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'bonded' ? ' active' : ''}`}
          onClick={() => setActiveTab('bonded')}
        >
          Bonded Financial Protection Banner
        </button>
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

      {activeTab === 'authorities' && (
        <div className="about-studio-panel">
          <div className="about-studio-repeat-grid">
            {data.authorities.map((a, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${selectedIdx === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <div className="nht-repeat-item-head">
                  <span>Authority #{idx + 1}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveAuthority(idx, -1);
                      }}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === data.authorities.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveAuthority(idx, 1);
                      }}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={data.authorities.length <= 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        update({ authorities: data.authorities.filter((_, i) => i !== idx) });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Category Tag</label>
                    <input
                      value={a.typeLabel}
                      onChange={(e) =>
                        update({
                          authorities: data.authorities.map((x, i) =>
                            i === idx ? { ...x, typeLabel: e.target.value } : x
                          ),
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Authority Name</label>
                    <input
                      value={a.title}
                      onChange={(e) =>
                        update({
                          authorities: data.authorities.map((x, i) =>
                            i === idx ? { ...x, title: e.target.value } : x
                          ),
                        })
                      }
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label>Official Seal / Logo</label>
                  <div className="nht-img-field-row">
                    {a.logoUrl && (
                      <img
                        src={resolveWhyUsPreviewUrl(a.logoUrl)}
                        alt={a.logoAlt}
                        className="nht-img-preview"
                        style={{ objectFit: 'contain', background: '#ffffff' }}
                      />
                    )}
                    <input
                      value={a.logoUrl}
                      style={{ flex: 1 }}
                      onChange={(e) =>
                        update({
                          authorities: data.authorities.map((x, i) =>
                            i === idx ? { ...x, logoUrl: e.target.value } : x
                          ),
                        })
                      }
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPickerAuthIdx(idx);
                      }}
                    >
                      <ImagePlus size={13} /> Logo
                    </button>
                  </div>
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Statutory Description</label>
                  <RichTextarea
                    rows={2}
                    value={a.description}
                    onChange={(e) =>
                      update({
                        authorities: data.authorities.map((x, i) =>
                          i === idx ? { ...x, description: e.target.value } : x
                        ),
                      })
                    }
                  />
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={() =>
              update({
                authorities: [
                  ...data.authorities,
                  {
                    typeLabel: 'Accreditation',
                    logoUrl: 'images/associations/logo-nepal-gov.svg',
                    logoAlt: 'Authority Seal',
                    title: 'New Statutory Body',
                    description: '',
                  },
                ],
              })
            }
          >
            <Plus size={14} /> Add Statutory Authority
          </button>
        </div>
      )}

      {activeTab === 'bonded' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Bonded Protection Heading</label>
            <input
              value={data.bondedTitle}
              onChange={(e) => update({ bondedTitle: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Bonded Protection Description</label>
            <RichTextarea
              rows={3}
              value={data.bondedDescription}
              onChange={(e) => update({ bondedDescription: e.target.value })}
            />
          </div>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>CTA Button Label</label>
              <input
                value={data.bondedCtaLabel}
                onChange={(e) => update({ bondedCtaLabel: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>CTA Target URL</label>
              <input
                value={data.bondedCtaUrl}
                onChange={(e) => update({ bondedCtaUrl: e.target.value })}
                placeholder="legal-documents"
              />
            </div>
          </div>
        </div>
      )}

      {pickerAuthIdx !== null && (
        <MediaPickerModal
          title="Select Statutory Authority Logo"
          onSelect={(item: PickableMedia) => {
            update({
              authorities: data.authorities.map((a, i) =>
                i === pickerAuthIdx
                  ? { ...a, logoUrl: item.secureUrl, logoAlt: item.altText || a.title }
                  : a
              ),
            });
            setPickerAuthIdx(null);
          }}
          onClose={() => setPickerAuthIdx(null)}
        />
      )}
    </div>
  );
}
