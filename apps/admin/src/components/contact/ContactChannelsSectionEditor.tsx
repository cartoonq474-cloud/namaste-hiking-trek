import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Clock,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Plus,
  RotateCcw,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ContactChannelCardItem,
  ContactChannelIconKey,
  ContactChannelsData,
  ContactIconTone,
  ContactMobileBarAction,
  DEFAULT_CONTACT_CHANNELS_DATA,
  normalizeContactChannelsData,
  serializeContactChannelsContent,
} from '../../lib/contactPresets';
import type { ContactSectionEditorBaseProps } from './ContactHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

type ChannelsTab = 'cards' | 'mobile_bar';

const CHANNEL_ICON_OPTIONS: Array<{ value: ContactChannelIconKey; label: string }> = [
  { value: 'whatsapp', label: 'WhatsApp Bubble' },
  { value: 'phone', label: 'Phone / Emergency' },
  { value: 'mail', label: 'Email Envelope' },
  { value: 'map_pin', label: 'Location Pin' },
  { value: 'clock', label: 'Office Hours Clock' },
  { value: 'message', label: 'Direct Message' },
];

function ChannelIcon({ name, size = 18 }: { name: ContactChannelIconKey; size?: number }) {
  switch (name) {
    case 'whatsapp':
      return <MessageCircle size={size} />;
    case 'phone':
      return <Phone size={size} />;
    case 'mail':
      return <Mail size={size} />;
    case 'map_pin':
      return <MapPin size={size} />;
    case 'clock':
      return <Clock size={size} />;
    case 'message':
    default:
      return <MessageSquare size={size} />;
  }
}

export function ContactChannelsSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: ContactSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<ChannelsTab>('cards');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeContactChannelsData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: ContactChannelsData) {
    onChange({
      heading: next.sectionLabel || 'Direct Contact Channels',
      subheading: null,
      contentJson: serializeContactChannelsContent(contentJson, next),
    });
  }

  function update(patch: Partial<ContactChannelsData>) {
    commit({ ...data, ...patch });
  }

  function updateChannel(idx: number, patch: Partial<ContactChannelCardItem>) {
    update({
      channels: data.channels.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    });
  }

  function moveChannel(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.channels.length) return;
    const copy = [...data.channels];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ channels: copy });
    setSelectedIdx(target);
  }

  function updateMobileAction(idx: number, patch: Partial<ContactMobileBarAction>) {
    update({
      mobileBarActions: data.mobileBarActions.map((a, i) =>
        i === idx ? { ...a, ...patch } : a
      ),
    });
  }

  return (
    <div className="home-hero-studio about-studio-wrap contact-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Quick Direct Contact Channels Strip (+ Mobile Sticky Bar)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.contact-channels-section</code> &amp; <code>.contact-mobile-bar</code> on <code>contact.html</code> — 4-column floating card strip overlapping the hero (WhatsApp, 24/7 Phone, Email with one-click Copy, and Kathmandu Office), plus the mobile sticky bottom bar.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_CONTACT_CHANNELS_DATA,
                channels: DEFAULT_CONTACT_CHANNELS_DATA.channels.map((c) => ({ ...c })),
                mobileBarActions: DEFAULT_CONTACT_CHANNELS_DATA.mobileBarActions.map((a) => ({
                  ...a,
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load Contact Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Feature Grid
            </button>
          )}
        </div>
      </div>

      {/* Live Preview: 4-column Floating Channel Strip */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div className="contact-studio-channels-grid">
          {data.channels.map((ch, idx) => (
            <div
              key={idx}
              role="button"
              tabIndex={0}
              className={`contact-studio-channel-card about-studio-zone${ch.featured ? ' is-featured' : ''}${activeTab === 'cards' && selectedIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setActiveTab('cards');
                setSelectedIdx(idx);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setActiveTab('cards');
                  setSelectedIdx(idx);
                }
              }}
            >
              <div>
                <div className="contact-studio-channel-top">
                  <span
                    className={`contact-studio-channel-icon${ch.iconTone === 'navy' ? ' is-navy' : ''}`}
                  >
                    <ChannelIcon name={ch.icon} size={17} />
                  </span>
                  {ch.badge && <span className="contact-studio-channel-badge">{ch.badge}</span>}
                </div>
                <div className="contact-studio-channel-title">{ch.title || 'Channel title'}</div>
                <p className="contact-studio-channel-desc">{ch.description}</p>
              </div>

              <div className="contact-studio-channel-footer">
                <span className="contact-studio-channel-link">{ch.linkLabel || ch.linkUrl}</span>
                {ch.copyValue && (
                  <span className="contact-studio-copy-pill">
                    <Copy size={10} /> Copy
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Live Mobile Bar Mini Preview */}
        {data.mobileBarEnabled && (
          <div
            role="button"
            tabIndex={0}
            className={`contact-studio-mobilebar-preview about-studio-zone${activeTab === 'mobile_bar' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('mobile_bar')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('mobile_bar')}
          >
            <div className="contact-studio-mobilebar-label">
              <Smartphone size={13} />
              <span>Mobile Sticky Quick-Contact Bar (&le; 768px)</span>
            </div>
            <div className="contact-studio-mobilebar-grid">
              {data.mobileBarActions.map((act, i) => (
                <span
                  key={i}
                  className={`contact-studio-mobile-pill${act.highlight ? ' is-wa' : ''}`}
                >
                  <ChannelIcon name={act.icon} size={13} />
                  <span>{act.label}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'cards' ? ' active' : ''}`}
          onClick={() => setActiveTab('cards')}
        >
          4-Column Channel Cards ({data.channels.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'mobile_bar' ? ' active' : ''}`}
          onClick={() => setActiveTab('mobile_bar')}
        >
          Mobile Sticky Quick Bar ({data.mobileBarEnabled ? 'On' : 'Off'})
        </button>
      </div>

      {activeTab === 'cards' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Accessible Section Label (<code>aria-label</code>)</label>
            <input
              value={data.sectionLabel}
              onChange={(e) => update({ sectionLabel: e.target.value })}
              placeholder="Direct contact channels"
            />
          </div>

          <div className="about-studio-repeat-grid">
            {data.channels.map((ch, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${selectedIdx === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <div className="nht-repeat-item-head">
                  <span>
                    Channel #{idx + 1} {ch.title ? `· ${ch.title}` : ''}
                  </span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveChannel(idx, -1);
                      }}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === data.channels.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveChannel(idx, 1);
                      }}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        update({ channels: data.channels.filter((_, i) => i !== idx) });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Card Title</label>
                    <input
                      value={ch.title}
                      onChange={(e) => updateChannel(idx, { title: e.target.value })}
                      placeholder="WhatsApp Chat"
                    />
                  </div>
                  <div className="form-field">
                    <label>Top-Right Pill Badge (Optional)</label>
                    <input
                      value={ch.badge}
                      onChange={(e) => updateChannel(idx, { badge: e.target.value })}
                      placeholder="Fastest Reply / 24/7 Line"
                    />
                  </div>
                  <div className="form-field">
                    <label>Icon</label>
                    <select
                      value={ch.icon}
                      onChange={(e) =>
                        updateChannel(idx, { icon: e.target.value as ContactChannelIconKey })
                      }
                    >
                      {CHANNEL_ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Icon Color Theme</label>
                    <select
                      value={ch.iconTone}
                      onChange={(e) =>
                        updateChannel(idx, { iconTone: e.target.value as ContactIconTone })
                      }
                    >
                      <option value="emerald">Emerald Soft (#ECFDF5)</option>
                      <option value="navy">Navy Soft (#EFF6FF)</option>
                    </select>
                  </div>
                </div>

                <div className="form-field">
                  <label>Short Description</label>
                  <RichTextarea
                    rows={2}
                    value={ch.description}
                    onChange={(e) => updateChannel(idx, { description: e.target.value })}
                  />
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Footer Link Label</label>
                    <input
                      value={ch.linkLabel}
                      onChange={(e) => updateChannel(idx, { linkLabel: e.target.value })}
                      placeholder="+977 984-9009919 ↗"
                    />
                  </div>
                  <div className="form-field">
                    <label>Footer Link URL</label>
                    <input
                      value={ch.linkUrl}
                      onChange={(e) => updateChannel(idx, { linkUrl: e.target.value })}
                      placeholder="tel:+9779849009919"
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>One-Click Copy Value (Leave blank to hide)</label>
                    <input
                      value={ch.copyValue}
                      onChange={(e) => updateChannel(idx, { copyValue: e.target.value })}
                      placeholder="+9779849009919"
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Copy Button Aria Label</label>
                    <input
                      value={ch.copyAriaLabel}
                      onChange={(e) => updateChannel(idx, { copyAriaLabel: e.target.value })}
                      placeholder="Copy phone number"
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 10 }}>
                  <label className="about-studio-check">
                    <input
                      type="checkbox"
                      checked={ch.featured}
                      onChange={(e) => updateChannel(idx, { featured: e.target.checked })}
                    />
                    <span>Featured Emerald Tint Card</span>
                  </label>
                  <label className="about-studio-check">
                    <input
                      type="checkbox"
                      checked={ch.external}
                      onChange={(e) => updateChannel(idx, { external: e.target.checked })}
                    />
                    <span>Open link in new tab</span>
                  </label>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const next: ContactChannelCardItem[] = [
                ...data.channels,
                {
                  icon: 'message',
                  iconTone: 'emerald',
                  featured: false,
                  badge: '',
                  title: '',
                  description: '',
                  linkLabel: '',
                  linkUrl: '',
                  external: false,
                  copyValue: '',
                  copyAriaLabel: '',
                },
              ];
              update({ channels: next });
              setSelectedIdx(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Channel Card
          </button>
        </div>
      )}

      {activeTab === 'mobile_bar' && (
        <div className="about-studio-panel">
          <div style={{ marginBottom: 14 }}>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.mobileBarEnabled}
                onChange={(e) => update({ mobileBarEnabled: e.target.checked })}
              />
              <span>Show fixed mobile sticky bottom contact bar on screens &le; 768px</span>
            </label>
          </div>

          <div className="about-studio-3col">
            {data.mobileBarActions.map((act, idx) => (
              <div key={idx} className="nht-repeat-item" style={{ marginBottom: 0 }}>
                <div className="nht-repeat-item-head">
                  <span>Mobile Action #{idx + 1}</span>
                </div>
                <div className="form-field">
                  <label>Button Label</label>
                  <input
                    value={act.label}
                    onChange={(e) => updateMobileAction(idx, { label: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Icon</label>
                  <select
                    value={act.icon}
                    onChange={(e) =>
                      updateMobileAction(idx, {
                        icon: e.target.value as 'whatsapp' | 'phone' | 'mail',
                      })
                    }
                  >
                    <option value="whatsapp">WhatsApp</option>
                    <option value="phone">Phone</option>
                    <option value="mail">Message / Envelope</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Target URL / Anchor</label>
                  <input
                    value={act.url}
                    onChange={(e) => updateMobileAction(idx, { url: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label className="about-studio-check">
                    <input
                      type="checkbox"
                      checked={act.highlight}
                      onChange={(e) => updateMobileAction(idx, { highlight: e.target.checked })}
                    />
                    <span>Emerald Highlight Button</span>
                  </label>
                  <label className="about-studio-check">
                    <input
                      type="checkbox"
                      checked={act.external}
                      onChange={(e) => updateMobileAction(idx, { external: e.target.checked })}
                    />
                    <span>Open in new tab</span>
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
