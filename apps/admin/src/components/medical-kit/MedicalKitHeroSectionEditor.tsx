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
  DEFAULT_MEDKIT_HERO_DATA,
  MedicalKitHeroData,
  MedicalKitHeroIconKey,
  normalizeMedkitHeroData,
  resolveMedicalKitPreviewUrl,
  serializeMedkitHeroContent,
} from '../../lib/medicalKitPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import {
  MEDKIT_HERO_ICON_OPTIONS,
  MedicalKitHeroIcon,
  MedicalKitSectionEditorBaseProps,
} from './MedicalKitSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'cards' | 'backdrop';

export function MedicalKitHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: MedicalKitSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [selectedCardIdx, setSelectedCardIdx] = useState(0);
  const [showPicker, setShowPicker] = useState(false);

  const data = useMemo(
    () => normalizeMedkitHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: MedicalKitHeroData) {
    onChange({
      heading: next.title,
      subheading: next.description,
      contentJson: serializeMedkitHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<MedicalKitHeroData>) {
    commit({ ...data, ...patch });
  }

  function updateCard(idx: number, patch: Partial<MedicalKitHeroData['quickCards'][number]>) {
    const nextCards = data.quickCards.map((c, i) => (i === idx ? { ...c, ...patch } : c));
    update({ quickCards: nextCards });
  }

  function moveCard(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.quickCards.length) return;
    const copy = [...data.quickCards];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ quickCards: copy });
    setSelectedCardIdx(target);
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowPicker(false);
  }

  const bgUrl = resolveMedicalKitPreviewUrl(data.backgroundImageUrl);

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Medical Kit Hero &amp; Quick Directory Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.medkit-hero</code> on <code>recommended-medical-kit.html</code> — full-screen Himalayan navy hero with emerald radial glow, centered H1 &amp; lead, and 4 glassmorphic quick-jump directory cards. Click any card or zone below to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_MEDKIT_HERO_DATA,
                quickCards: DEFAULT_MEDKIT_HERO_DATA.quickCards.map((c) => ({ ...c })),
              })
            }
          >
            <RotateCcw size={13} /> Load Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Hero Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div
        className="medkit-studio-hero"
        style={{
          backgroundImage: bgUrl
            ? `linear-gradient(135deg, rgba(7, 29, 54, 0.88) 0%, rgba(12, 43, 78, 0.92) 55%, rgba(7, 29, 54, 0.95) 100%), url("${bgUrl}")`
            : 'linear-gradient(135deg, #071D36 0%, #0C2B4E 55%, #071D36 100%)',
        }}
      >
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-zone about-studio-zone--dark medkit-studio-hero-copy${activeTab === 'copy' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('copy')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
        >
          <h3 className="medkit-studio-hero-title">{data.title || 'Recommended Nepal Trekking Medical Kit'}</h3>
          <p className="medkit-studio-hero-desc">{data.description}</p>
        </div>

        <div className="medkit-studio-hero-grid">
          {data.quickCards.map((card, idx) => (
            <button
              key={idx}
              type="button"
              className={`medkit-studio-hero-card${activeTab === 'cards' && selectedCardIdx === idx ? ' is-selected' : ''}`}
              onClick={() => {
                setActiveTab('cards');
                setSelectedCardIdx(idx);
              }}
            >
              <div className="medkit-studio-hero-card-head">
                <span className="medkit-studio-hero-card-title">{card.title || `Card #${idx + 1}`}</span>
                <span className="medkit-studio-hero-card-icon">
                  <MedicalKitHeroIcon name={card.icon} size={15} />
                </span>
              </div>
              <div className="medkit-studio-hero-card-sub">{card.subtitle}</div>
              <div className="medkit-studio-hero-card-href">{card.href || '#section'}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        {([
          ['copy', 'Headline & Intro Copy'],
          ['cards', `Quick Directory Cards (${data.quickCards.length})`],
          ['backdrop', 'Hero Background Photo'],
        ] as Array<[HeroTab, string]>).map(([key, label]) => (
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

      {activeTab === 'copy' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Hero H1 Title</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Recommended Nepal Trekking Medical Kit"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Hero Lead Description</label>
            <RichTextarea
              rows={3}
              value={data.description}
              onChange={(e) => update({ description: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'cards' && (
        <div className="about-studio-panel">
          {data.quickCards.map((card, idx) => (
            <div
              key={idx}
              className={`nht-repeat-item${selectedCardIdx === idx ? ' is-selected-card' : ''}`}
              onClick={() => setSelectedCardIdx(idx)}
            >
              <div className="nht-repeat-item-head">
                <span>Quick Directory Card #{idx + 1}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveCard(idx, -1);
                    }}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === data.quickCards.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveCard(idx, 1);
                    }}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.quickCards.length <= 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      update({ quickCards: data.quickCards.filter((_, i) => i !== idx) });
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Card Title</label>
                  <input
                    value={card.title}
                    onChange={(e) => updateCard(idx, { title: e.target.value })}
                    placeholder="Altitude & Diamox"
                  />
                </div>
                <div className="form-field">
                  <label>Anchor / Target Link</label>
                  <input
                    value={card.href}
                    onChange={(e) => updateCard(idx, { href: e.target.value })}
                    placeholder="#altitude-meds"
                  />
                </div>
                <div className="form-field">
                  <label>Card Icon</label>
                  <select
                    value={card.icon}
                    onChange={(e) =>
                      updateCard(idx, { icon: e.target.value as MedicalKitHeroIconKey })
                    }
                  >
                    {MEDKIT_HERO_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Card Subtitle</label>
                  <input
                    value={card.subtitle}
                    onChange={(e) => updateCard(idx, { subtitle: e.target.value })}
                    placeholder="Preventive dosing above 2,800m & guide emergency drugs"
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const next = [
                ...data.quickCards,
                {
                  title: 'New Section Shortcut',
                  subtitle: 'Quick summary of what trekkers will find in this band',
                  href: '#overview',
                  icon: 'shield_plus' as MedicalKitHeroIconKey,
                },
              ];
              update({ quickCards: next });
              setSelectedCardIdx(next.length - 1);
            }}
          >
            <Plus size={13} /> Add Quick Directory Card
          </button>
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Hero Backdrop Image</label>
            <div className="nht-img-field-row">
              {bgUrl && <img src={bgUrl} alt="Medical Kit Hero backdrop" className="nht-img-preview" />}
              <input
                value={data.backgroundImageUrl}
                onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                placeholder="images/hero-himalayas.jpg"
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowPicker(true)}
              >
                <ImagePlus size={14} /> Choose Photo
              </button>
            </div>
          </div>
        </div>
      )}

      {showPicker && (
        <MediaPickerModal
          title="Choose Medical Kit Hero Backdrop"
          onClose={() => setShowPicker(false)}
          onSelect={handleMediaPick}
        />
      )}
    </div>
  );
}
