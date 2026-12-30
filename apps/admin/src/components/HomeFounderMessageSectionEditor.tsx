import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  FileText,
  ImagePlus,
  MessageSquareQuote,
  MousePointerClick,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  cloneDefaultHomeFounderData,
  composeFounderHeading,
  DEFAULT_FOUNDER_HEADING,
  FOUNDER_FOCAL_PRESETS,
  FOUNDER_ROUTE_SUGGESTIONS,
  HomeFounderHighlightTone,
  HomeFounderMessageData,
  normalizeHomeFounderData,
  segmentHighlightedText,
  serializeHomeFounderContent,
} from '../lib/homeFounderMessagePresets';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { RichTextarea } from './ui/RichTextEditor';

type EditorTab = 'portrait' | 'letter' | 'promise' | 'actions';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

function resolvePreviewUrl(src: string): string {
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

export interface HomeFounderMessageSectionEditorProps {
  heading: string | null;
  subheading: string | null;
  contentJson: Record<string, unknown>;
  onChange: (patch: {
    heading?: string | null;
    subheading?: string | null;
    contentJson?: Record<string, unknown>;
  }) => void;
  allowModeSwitch?: boolean;
  onSwitchToStandard?: () => void;
}

export function HomeFounderMessageSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: HomeFounderMessageSectionEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('portrait');
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [newChipText, setNewChipText] = useState('');
  const [newHighlightText, setNewHighlightText] = useState('');
  const [newHighlightTone, setNewHighlightTone] = useState<HomeFounderHighlightTone>('green');

  const data = useMemo(
    () => normalizeHomeFounderData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(nextData: HomeFounderMessageData) {
    const nextHeading =
      composeFounderHeading(nextData.headingLead, nextData.headingHighlight) ||
      DEFAULT_FOUNDER_HEADING;
    onChange({
      heading: nextHeading,
      subheading: null,
      contentJson: serializeHomeFounderContent(contentJson, nextData),
    });
  }

  function updateData(patch: Partial<HomeFounderMessageData>) {
    commit({ ...data, ...patch });
  }

  function updatePortrait(patch: Partial<HomeFounderMessageData['portrait']>) {
    commit({ ...data, portrait: { ...data.portrait, ...patch } });
  }

  function updatePrimaryCta(patch: Partial<HomeFounderMessageData['primaryCta']>) {
    commit({ ...data, primaryCta: { ...data.primaryCta, ...patch } });
  }

  function updateSecondaryCta(patch: Partial<HomeFounderMessageData['secondaryCta']>) {
    commit({ ...data, secondaryCta: { ...data.secondaryCta, ...patch } });
  }

  function moveItem<T>(list: T[], idx: number, dir: -1 | 1): T[] {
    const target = idx + dir;
    if (target < 0 || target >= list.length) return list;
    const copy = list.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    return copy;
  }

  function handleAddChip() {
    const cleaned = newChipText.trim();
    if (!cleaned) return;
    if (!data.portrait.chips.includes(cleaned)) {
      updatePortrait({ chips: [...data.portrait.chips, cleaned] });
    }
    setNewChipText('');
  }

  function handleAddStoryHighlight() {
    const cleaned = newHighlightText.trim();
    if (!cleaned) return;
    updateData({
      storyHighlights: [...data.storyHighlights, { text: cleaned, tone: newHighlightTone }],
    });
    setNewHighlightText('');
  }

  function handleMediaPick(item: PickableMedia) {
    updatePortrait({
      imageUrl: item.secureUrl,
      imageAlt: item.altText || item.title || data.portrait.imageAlt,
    });
    setMediaPickerOpen(false);
  }

  function handleApplyDefaults() {
    commit(cloneDefaultHomeFounderData());
  }

  const portraitUrl = resolvePreviewUrl(data.portrait.imageUrl);
  const storySegments = useMemo(
    () => segmentHighlightedText(data.storyParagraph, data.storyHighlights),
    [data.storyParagraph, data.storyHighlights]
  );
  const promiseSegments = useMemo(
    () =>
      segmentHighlightedText(
        data.promiseParagraph,
        data.brandEmphasis.trim()
          ? [{ text: data.brandEmphasis.trim(), tone: 'brand' }]
          : []
      ),
    [data.promiseParagraph, data.brandEmphasis]
  );

  function renderSegment(
    seg: { text: string; tone?: HomeFounderHighlightTone },
    idx: number
  ) {
    if (seg.tone === 'green') {
      return (
        <span key={idx} className="home-founder-pill-green">
          {seg.text}
        </span>
      );
    }
    if (seg.tone === 'yellow') {
      return (
        <span key={idx} className="home-founder-pill-yellow">
          {seg.text}
        </span>
      );
    }
    if (seg.tone === 'brand') {
      return (
        <strong key={idx} className="home-founder-brand-emphasis">
          {seg.text}
        </strong>
      );
    }
    return <span key={idx}>{seg.text}</span>;
  }

  return (
    <div className="home-hero-studio">
      {/* Studio Intro Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Homepage Founder&apos;s Message Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#founder-message</code> on <code>index.html</code> — full-bleed split card with founder portrait &amp; credential chips on the left, and personal letter, inline highlights, mountain promise callout, and direct CTAs on the right. Click any zone in the preview to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyDefaults}
            title="Restore the exact Founder's Message section from index.html"
          >
            <RotateCcw size={13} /> Load Homepage Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
              title="Switch to the standard text block editor"
            >
              Switch to Standard Text Block
            </button>
          )}
        </div>
      </div>

      {/* Live Full-Bleed Split Card Preview (matching .founder-split-frame on index.html) */}
      <div className="home-founder-canvas">
        <div className="home-founder-canvas-topbar">
          <span className="home-founder-canvas-tag">
            Live Full-Bleed Split Card Preview (#founder-message)
          </span>
          <span className="home-founder-canvas-meta">
            {data.portrait.chips.length} Credential Chips · {data.storyHighlights.length} Inline
            Highlights
          </span>
        </div>

        <div className="home-founder-split-frame">
          {/* Left Column: Full-Bleed Portrait & Credentials Overlay */}
          <div
            role="button"
            tabIndex={0}
            className={`home-founder-portrait-col${activeTab === 'portrait' ? ' is-selected' : ''}`}
            onClick={() => setActiveTab('portrait')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setActiveTab('portrait');
              }
            }}
            title="Click to edit Founder Portrait, Badge, Name, Role & Credential Chips"
          >
            {portraitUrl ? (
              <img
                src={portraitUrl}
                alt={data.portrait.imageAlt || data.portrait.name}
                className="home-founder-portrait-img"
                style={{ objectPosition: data.portrait.objectPosition || '26% 22%' }}
              />
            ) : (
              <div className="home-founder-portrait-empty">
                <ImagePlus size={26} />
                <span>Click to choose founder portrait</span>
              </div>
            )}
            <div className="home-founder-portrait-scrim" aria-hidden="true" />

            {data.portrait.showBadge && data.portrait.badgeText.trim() && (
              <div className="home-founder-portrait-badge">{data.portrait.badgeText}</div>
            )}

            <div className="home-founder-portrait-overlay">
              <div className="home-founder-portrait-name">
                {data.portrait.name || 'Founder Name'}
              </div>
              <div className="home-founder-portrait-role">
                {data.portrait.role || 'Founder & Head of Trekking Operations'}
              </div>
              {data.portrait.chips.length > 0 && (
                <div className="home-founder-portrait-chips">
                  {data.portrait.chips.map((chip, idx) => (
                    <span key={`${chip}-${idx}`} className="home-founder-portrait-chip">
                      {chip}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Personal Letter & Actions */}
          <div className="home-founder-right-col">
            {/* Header & Letter Body Zone */}
            <div
              role="button"
              tabIndex={0}
              className={`home-founder-zone${activeTab === 'letter' ? ' is-selected' : ''}`}
              onClick={() => setActiveTab('letter')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveTab('letter');
                }
              }}
              title="Click to edit Eyebrow, Title, Greeting, Story & Inline Highlights"
            >
              <div className="home-founder-header-block">
                {data.eyebrow.trim() && (
                  <span className="home-founder-eyebrow">{data.eyebrow}</span>
                )}
                <h2 className="home-founder-section-title">
                  {data.headingLead.trim() && <span>{data.headingLead} </span>}
                  {data.headingHighlight.trim() && (
                    <span className="home-founder-emerald-badge">{data.headingHighlight}</span>
                  )}
                </h2>
              </div>

              {data.greeting.trim() && (
                <div className="home-founder-letter-greeting">{data.greeting}</div>
              )}

              {data.storyParagraph.trim() && (
                <p className="home-founder-letter-text">
                  {storySegments.map((seg, i) => renderSegment(seg, i))}
                </p>
              )}

              {data.promiseHeading.trim() && (
                <div className="home-founder-letter-heading">{data.promiseHeading}</div>
              )}

              {data.promiseParagraph.trim() && (
                <p className="home-founder-letter-text">
                  {promiseSegments.map((seg, i) => renderSegment(seg, i))}
                </p>
              )}
            </div>

            {/* Mountain Promise Callout & Closing Zone */}
            <div
              role="button"
              tabIndex={0}
              className={`home-founder-zone${activeTab === 'promise' ? ' is-selected' : ''}`}
              onClick={() => setActiveTab('promise')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveTab('promise');
                }
              }}
              title="Click to edit Mountain Promise Callout & Closing Sign-off"
            >
              {data.showPromiseCallout && data.promiseCallout.trim() && (
                <div className="home-founder-letter-promise">
                  <Check
                    size={16}
                    strokeWidth={2.5}
                    color="#059669"
                    className="home-founder-promise-icon"
                    aria-hidden="true"
                  />
                  <em>{data.promiseCallout}</em>
                </div>
              )}

              {data.closingLine.trim() && (
                <p className="home-founder-letter-closing">{data.closingLine}</p>
              )}
            </div>

            {/* Action Buttons Zone */}
            <div
              role="button"
              tabIndex={0}
              className={`home-founder-zone home-founder-actions-zone${activeTab === 'actions' ? ' is-selected' : ''}`}
              onClick={() => setActiveTab('actions')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveTab('actions');
                }
              }}
              title="Click to edit Action Buttons & Inquiry Trigger"
            >
              <div className="home-founder-actions">
                {data.primaryCta.label.trim() && (
                  <span className="home-founder-btn-primary">
                    <span>{data.primaryCta.label}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </span>
                )}
                {data.secondaryCta.visible && data.secondaryCta.label.trim() && (
                  <span className="home-founder-btn-secondary">
                    <span>{data.secondaryCta.label}</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Zone Tab Bar */}
      <div className="home-hero-tabs" role="tablist" aria-label="Founder message zones">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'portrait'}
          className={`home-hero-tab${activeTab === 'portrait' ? ' active' : ''}`}
          onClick={() => setActiveTab('portrait')}
        >
          <UserCheck size={14} />
          <span>1. Portrait &amp; Credentials</span>
          <span className="home-hero-tab-count">{data.portrait.chips.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'letter'}
          className={`home-hero-tab${activeTab === 'letter' ? ' active' : ''}`}
          onClick={() => setActiveTab('letter')}
        >
          <FileText size={14} />
          <span>2. Header &amp; Personal Letter</span>
          <span className="home-hero-tab-count">{data.storyHighlights.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'promise'}
          className={`home-hero-tab${activeTab === 'promise' ? ' active' : ''}`}
          onClick={() => setActiveTab('promise')}
        >
          <MessageSquareQuote size={14} />
          <span>3. Mountain Promise &amp; Closing</span>
          <span className="home-hero-tab-count">{data.showPromiseCallout ? 'On' : 'Off'}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'actions'}
          className={`home-hero-tab${activeTab === 'actions' ? ' active' : ''}`}
          onClick={() => setActiveTab('actions')}
        >
          <MousePointerClick size={14} />
          <span>4. Action Buttons</span>
          <span className="home-hero-tab-count">{data.secondaryCta.visible ? '2' : '1'}</span>
        </button>
      </div>

      {/* Panel 1: Portrait & Credentials */}
      {activeTab === 'portrait' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Left Column: Full-Bleed Portrait &amp; Identity Overlay</h3>
              <p className="home-hero-panel-sub">
                Controls the 380px full-bleed founder photo, focal crop point, frosted top badge, identity bar, and mountain credential chips.
              </p>
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Founder Portrait Photo</label>
              <div className="nht-img-field-row">
                {portraitUrl && (
                  <img
                    src={portraitUrl}
                    alt={data.portrait.name || 'Founder'}
                    className="nht-img-preview"
                    style={{ objectPosition: data.portrait.objectPosition || '26% 22%' }}
                  />
                )}
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setMediaPickerOpen(true)}
                >
                  <ImagePlus size={14} /> {data.portrait.imageUrl ? 'Change Photo' : 'Choose Photo'}
                </button>
              </div>
              <input
                style={{ marginTop: 8 }}
                value={data.portrait.imageUrl}
                onChange={(e) => updatePortrait({ imageUrl: e.target.value })}
                placeholder="images/team/lal-gurung-3.jpeg"
              />
            </div>

            <div className="form-field">
              <label>Photo Focal Point (object-position)</label>
              <select
                value={
                  FOUNDER_FOCAL_PRESETS.some((p) => p.value === data.portrait.objectPosition)
                    ? data.portrait.objectPosition
                    : '__custom__'
                }
                onChange={(e) => {
                  if (e.target.value !== '__custom__') {
                    updatePortrait({ objectPosition: e.target.value });
                  }
                }}
              >
                {FOUNDER_FOCAL_PRESETS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
                <option value="__custom__">Custom CSS position…</option>
              </select>
              <input
                style={{ marginTop: 8 }}
                value={data.portrait.objectPosition}
                onChange={(e) => updatePortrait({ objectPosition: e.target.value })}
                placeholder="e.g. 26% 22%"
              />
            </div>

            <div className="form-field" style={{ gridColumn: '1 / -1' }}>
              <label>Portrait Alt Text (SEO &amp; Accessibility)</label>
              <input
                value={data.portrait.imageAlt}
                onChange={(e) => updatePortrait({ imageAlt: e.target.value })}
                placeholder="Lal Gurung - Founder & Head of Trekking Operations on a Himalayan summit ridge"
              />
            </div>
          </div>

          <div className="home-founder-divider" />

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Founder Full Name</label>
              <input
                value={data.portrait.name}
                onChange={(e) => updatePortrait({ name: e.target.value })}
                placeholder="Lal Gurung"
              />
            </div>
            <div className="form-field">
              <label>Founder Role / Title</label>
              <input
                value={data.portrait.role}
                onChange={(e) => updatePortrait({ role: e.target.value })}
                placeholder="Founder & Head of Trekking Operations"
              />
            </div>
          </div>

          <div className="cms-form-grid" style={{ alignItems: 'end' }}>
            <div className="form-field">
              <label>Top-Left Floating Glass Badge</label>
              <input
                value={data.portrait.badgeText}
                onChange={(e) => updatePortrait({ badgeText: e.target.value })}
                placeholder="20+ Years Guiding · 5.0 ★ Rated"
                disabled={!data.portrait.showBadge}
              />
            </div>
            <div className="form-field">
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', paddingBottom: 8 }}>
                <input
                  type="checkbox"
                  checked={data.portrait.showBadge}
                  onChange={(e) => updatePortrait({ showBadge: e.target.checked })}
                />
                <span>Show floating glass badge on portrait</span>
              </label>
            </div>
          </div>

          {/* Credential Chips Manager */}
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Portrait Credential Chips ({data.portrait.chips.length})</label>
            <div className="home-founder-chip-list">
              {data.portrait.chips.map((chip, idx) => (
                <div key={`${chip}-${idx}`} className="home-founder-chip-editor-row">
                  <input
                    value={chip}
                    onChange={(e) => {
                      const next = data.portrait.chips.slice();
                      next[idx] = e.target.value;
                      updatePortrait({ chips: next });
                    }}
                    placeholder="e.g. Mera Peak 6,476m"
                  />
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move up"
                    disabled={idx === 0}
                    onClick={() =>
                      updatePortrait({ chips: moveItem(data.portrait.chips, idx, -1) })
                    }
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move down"
                    disabled={idx === data.portrait.chips.length - 1}
                    onClick={() =>
                      updatePortrait({ chips: moveItem(data.portrait.chips, idx, 1) })
                    }
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Remove chip"
                    onClick={() =>
                      updatePortrait({
                        chips: data.portrait.chips.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            <div className="home-founder-add-row">
              <input
                value={newChipText}
                onChange={(e) => setNewChipText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddChip();
                  }
                }}
                placeholder="Add credential chip (e.g. 400+ Treks Led)"
              />
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddChip}>
                <Plus size={14} /> Add Chip
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Panel 2: Header & Personal Letter */}
      {activeTab === 'letter' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Right Column: Header, Greeting &amp; Personal Letter</h3>
              <p className="home-hero-panel-sub">
                Edit the eyebrow pill, emerald-highlighted section heading, warm founder greeting, two-part story letter, and colored inline highlight pills.
              </p>
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Eyebrow Pill</label>
              <input
                value={data.eyebrow}
                onChange={(e) => updateData({ eyebrow: e.target.value })}
                placeholder="Founder's Note"
              />
            </div>
            <div className="form-field">
              <label>Greeting Line</label>
              <input
                value={data.greeting}
                onChange={(e) => updateData({ greeting: e.target.value })}
                placeholder="Namaste & Welcome to Our Mountain Family!"
              />
            </div>
            <div className="form-field">
              <label>Section Title — Lead Text</label>
              <input
                value={data.headingLead}
                onChange={(e) => updateData({ headingLead: e.target.value })}
                placeholder="Message from"
              />
            </div>
            <div className="form-field">
              <label>Section Title — Emerald Highlight Badge</label>
              <input
                value={data.headingHighlight}
                onChange={(e) => updateData({ headingHighlight: e.target.value })}
                placeholder="Our Founder"
              />
            </div>
          </div>

          <div className="form-field">
            <label>Opening Story Paragraph</label>
            <RichTextarea
              rows={4}
              value={data.storyParagraph}
              onChange={(e) => updateData({ storyParagraph: e.target.value })}
              placeholder="Share the founder's roots and why Namaste Hiking Trek was started…"
            />
          </div>

          {/* Inline Pill Highlights for Story Paragraph */}
          <div className="home-founder-hl-box">
            <div className="home-founder-hl-head">
              <div>
                <div className="home-founder-hl-title">
                  Inline Pill Highlights in Opening Paragraph ({data.storyHighlights.length})
                </div>
                <div className="home-founder-hl-sub">
                  Matching phrases inside the opening paragraph automatically render as emerald green or warm amber highlight pills.
                </div>
              </div>
            </div>

            {data.storyHighlights.length > 0 && (
              <div className="home-founder-hl-list">
                {data.storyHighlights.map((hl, idx) => {
                  const isMatched =
                    hl.text.trim().length > 0 &&
                    data.storyParagraph.toLowerCase().includes(hl.text.trim().toLowerCase());
                  return (
                    <div key={idx} className="home-founder-hl-row">
                      <input
                        value={hl.text}
                        onChange={(e) => {
                          const next = data.storyHighlights.slice();
                          next[idx] = { ...next[idx], text: e.target.value };
                          updateData({ storyHighlights: next });
                        }}
                        placeholder="Exact phrase from opening paragraph"
                      />
                      <select
                        aria-label="Highlight pill color"
                        value={hl.tone}
                        onChange={(e) => {
                          const next = data.storyHighlights.slice();
                          next[idx] = {
                            ...next[idx],
                            tone: e.target.value as HomeFounderHighlightTone,
                          };
                          updateData({ storyHighlights: next });
                        }}
                      >
                        <option value="green">Green Pill</option>
                        <option value="yellow">Amber Pill</option>
                        <option value="brand">Emerald Bold</option>
                      </select>
                      <span
                        className={`home-founder-match-pill${isMatched ? ' matched' : ' unmatched'}`}
                        title={
                          isMatched
                            ? 'Matched in opening paragraph'
                            : 'Phrase not currently found in opening paragraph'
                        }
                      >
                        {isMatched ? 'Matched' : 'Not found'}
                      </span>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        title="Remove highlight"
                        onClick={() =>
                          updateData({
                            storyHighlights: data.storyHighlights.filter((_, i) => i !== idx),
                          })
                        }
                      >
                        <X size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="home-founder-add-row">
              <input
                value={newHighlightText}
                onChange={(e) => setNewHighlightText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddStoryHighlight();
                  }
                }}
                placeholder="Phrase to highlight (e.g. hidden extra costs)"
              />
              <select
                aria-label="New highlight tone"
                value={newHighlightTone}
                onChange={(e) =>
                  setNewHighlightTone(e.target.value as HomeFounderHighlightTone)
                }
              >
                <option value="green">Green Pill</option>
                <option value="yellow">Amber Pill</option>
                <option value="brand">Emerald Bold</option>
              </select>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleAddStoryHighlight}
              >
                <Plus size={14} /> Add Highlight
              </button>
            </div>
          </div>

          <div className="home-founder-divider" />

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Sub-heading (Between Paragraphs)</label>
              <input
                value={data.promiseHeading}
                onChange={(e) => updateData({ promiseHeading: e.target.value })}
                placeholder="Our Lifelong Mountain Promise"
              />
            </div>
            <div className="form-field">
              <label>Emerald Brand Emphasis Phrase (Second Paragraph)</label>
              <input
                value={data.brandEmphasis}
                onChange={(e) => updateData({ brandEmphasis: e.target.value })}
                placeholder="Namaste Hiking Trek"
              />
            </div>
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Mission &amp; Safety Promise Paragraph</label>
            <RichTextarea
              rows={4}
              value={data.promiseParagraph}
              onChange={(e) => updateData({ promiseParagraph: e.target.value })}
              placeholder="Explain safety standards, daily pulse-oximetry checks, ethical porter welfare…"
            />
          </div>
        </div>
      )}

      {/* Panel 3: Mountain Promise Callout & Closing */}
      {activeTab === 'promise' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Mountain Promise Callout &amp; Personal Closing</h3>
              <p className="home-hero-panel-sub">
                The emerald-accented pullout box reinforces 20+ years of mountain safety before the founder&apos;s italicized sign-off.
              </p>
            </div>
          </div>

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.86rem',
              fontWeight: 600,
              marginBottom: 12,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={data.showPromiseCallout}
              onChange={(e) => updateData({ showPromiseCallout: e.target.checked })}
            />
            <span>Display Mountain Promise emerald callout box</span>
          </label>

          <div className="form-field">
            <label>Mountain Promise Callout Text (Italicized with Checkmark)</label>
            <RichTextarea
              rows={2}
              value={data.promiseCallout}
              onChange={(e) => updateData({ promiseCallout: e.target.value })}
              disabled={!data.showPromiseCallout}
              placeholder="Trek smart, trust 20+ years of authentic Himalayan experience, and put mountain safety first."
            />
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Personal Closing Sign-Off Line</label>
            <input
              value={data.closingLine}
              onChange={(e) => updateData({ closingLine: e.target.value })}
              placeholder="Let's walk these legendary trails together. See you in Kathmandu!"
            />
          </div>
        </div>
      )}

      {/* Panel 4: Action Buttons */}
      {activeTab === 'actions' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Founder Action Bar (Primary Profile &amp; Inquiry CTA)</h3>
              <p className="home-hero-panel-sub">
                Appears below the dashed divider at the bottom of the letter. The secondary CTA can open the live Inquiry Modal directly for Lal Gurung or link to a page.
              </p>
            </div>
          </div>

          <div className="home-founder-cta-card">
            <div className="home-founder-cta-card-head">Primary Action Button (Dark Navy Pill)</div>
            <div className="cms-form-grid">
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Button Label</label>
                <input
                  value={data.primaryCta.label}
                  onChange={(e) => updatePrimaryCta({ label: e.target.value })}
                  placeholder="View Full Profile"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Destination URL</label>
                <input
                  list="founder-route-suggestions"
                  value={data.primaryCta.url}
                  onChange={(e) => updatePrimaryCta({ url: e.target.value })}
                  placeholder="team/lal-gurung"
                />
              </div>
            </div>
          </div>

          <div className="home-founder-cta-card" style={{ marginTop: 12 }}>
            <div className="home-founder-cta-card-head" style={{ justifyContent: 'space-between' }}>
              <span>Secondary Action Button (Outline Pill)</span>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={data.secondaryCta.visible}
                  onChange={(e) => updateSecondaryCta({ visible: e.target.checked })}
                />
                <span>Visible</span>
              </label>
            </div>

            {data.secondaryCta.visible && (
              <>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Button Label</label>
                    <input
                      value={data.secondaryCta.label}
                      onChange={(e) => updateSecondaryCta({ label: e.target.value })}
                      placeholder="Ask Lal a Question"
                    />
                  </div>
                  <div className="form-field">
                    <label>Click Behavior</label>
                    <select
                      value={data.secondaryCta.opensInquiryModal ? 'modal' : 'link'}
                      onChange={(e) =>
                        updateSecondaryCta({ opensInquiryModal: e.target.value === 'modal' })
                      }
                    >
                      <option value="modal">Open Live Inquiry Modal (open-inquiry-btn)</option>
                      <option value="link">Navigate to Link URL</option>
                    </select>
                  </div>
                </div>

                {data.secondaryCta.opensInquiryModal ? (
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Inquiry Modal Context Title (data-trek-title)</label>
                    <input
                      value={data.secondaryCta.inquiryTitle}
                      onChange={(e) => updateSecondaryCta({ inquiryTitle: e.target.value })}
                      placeholder="Ask Lal Gurung (Founder)"
                    />
                  </div>
                ) : (
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Destination URL</label>
                    <input
                      list="founder-route-suggestions"
                      value={data.secondaryCta.url}
                      onChange={(e) => updateSecondaryCta({ url: e.target.value })}
                      placeholder="contact"
                    />
                  </div>
                )}
              </>
            )}
          </div>

          <datalist id="founder-route-suggestions">
            {FOUNDER_ROUTE_SUGGESTIONS.map((route) => (
              <option key={route} value={route} />
            ))}
          </datalist>
        </div>
      )}

      {mediaPickerOpen && (
        <MediaPickerModal
          title="Choose Founder Portrait Photo"
          onSelect={handleMediaPick}
          onClose={() => setMediaPickerOpen(false)}
        />
      )}
    </div>
  );
}
