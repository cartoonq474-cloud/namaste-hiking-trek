import { Fragment, ReactNode, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  BedDouble,
  Briefcase,
  Bus,
  CalendarCheck,
  Check,
  ChevronDown,
  Clock,
  Coins,
  Compass,
  Copy,
  FileText,
  FastForward,
  Info,
  Leaf,
  Map as MapIcon,
  Mountain,
  Search,
  Shield,
  Sun,
  UserPlus,
  Users,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import {
  buildStandardGuideTopics,
  DEFAULT_DETAILS_SUPPORT_NOTE,
  GUIDE_ICON_OPTIONS,
  GuideTopicIconKey,
  GuideTopicItem,
  inferGuideTopicIcon,
  slugifyGuideTopicId,
} from '../lib/guideTopicPresets';
import { RichTextarea } from './ui/RichTextEditor';

interface DetailsSectionEditorProps {
  trekTitle: string;
  durationDays: number;
  whatsappNumber: string;
  isTour?: boolean;
  detailsHeading: string;
  onDetailsHeadingChange: (val: string) => void;
  detailsIntro: string;
  onDetailsIntroChange: (val: string) => void;
  detailsSupportNote: string;
  onDetailsSupportNoteChange: (val: string) => void;
  topics: GuideTopicItem[];
  onTopicsChange: (next: GuideTopicItem[]) => void;
}

const PROGRESS_RING_RADIUS = 18;
const PROGRESS_RING_CIRCUMFERENCE = 2 * Math.PI * PROGRESS_RING_RADIUS;

function renderTopicIcon(iconKey: string | undefined, title: string, id?: string): ReactNode {
  const resolved = (iconKey || inferGuideTopicIcon(title, id)) as GuideTopicIconKey;
  const props = { size: 20, strokeWidth: 2 };
  switch (resolved) {
    case 'bed':
      return <BedDouble {...props} />;
    case 'utensils':
      return <Utensils {...props} />;
    case 'sun':
      return <Sun {...props} />;
    case 'clock':
      return <Clock {...props} />;
    case 'file-text':
      return <FileText {...props} />;
    case 'shield':
      return <Shield {...props} />;
    case 'activity':
      return <Activity {...props} />;
    case 'compass':
      return <Compass {...props} />;
    case 'map':
      return <MapIcon {...props} />;
    case 'bus':
      return <Bus {...props} />;
    case 'users':
      return <Users {...props} />;
    case 'fast-forward':
      return <FastForward {...props} />;
    case 'briefcase':
      return <Briefcase {...props} />;
    case 'mountain':
      return <Mountain {...props} />;
    case 'leaf':
      return <Leaf {...props} />;
    case 'user-plus':
      return <UserPlus {...props} />;
    case 'alert-circle':
      return <AlertCircle {...props} />;
    case 'wallet':
      return <Wallet {...props} />;
    case 'calendar':
      return <CalendarCheck {...props} />;
    case 'coins':
      return <Coins {...props} />;
    default:
      return <Info {...props} />;
  }
}

function renderInlineFormatted(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const tokenRegex = /<(strong|em)>(.*?)<\/\1>/gi;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const tag = match[1].toLowerCase();
    const inner = match[2];
    nodes.push(
      tag === 'strong' ? (
        <strong key={keyIdx++}>{inner}</strong>
      ) : (
        <em key={keyIdx++}>{inner}</em>
      )
    );
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function renderGuidePreviewBlocks(raw: string): ReactNode {
  const blocks = raw
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  if (blocks.length === 0) {
    return (
      <p className="trek-details-preview-empty">
        No content entered yet. Switch to Edit mode to write detailed practical guidance.
      </p>
    );
  }

  return blocks.map((block, idx) => {
    const h5Match = /^<h5>([\s\S]*?)<\/h5>$/i.exec(block);
    if (h5Match) {
      return (
        <h5 key={idx} className="trek-details-preview-h5">
          {renderInlineFormatted(h5Match[1].trim())}
        </h5>
      );
    }

    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    return (
      <p key={idx} className="trek-details-preview-p">
        {lines.map((line, lineIdx) => (
          <Fragment key={lineIdx}>
            {lineIdx > 0 && <br />}
            {renderInlineFormatted(line)}
          </Fragment>
        ))}
      </p>
    );
  });
}

function getProgressStatusLabel(readCount: number, totalCount: number, isTour = false): string {
  if (readCount === 0) return 'Nice start — keep going';
  if (readCount <= Math.floor(totalCount / 3)) return 'Doing great — learning more';
  if (readCount < totalCount) return 'Almost there — well prepared!';
  return isTour ? 'All read — you are ready to travel!' : 'All read — you are ready to trek!';
}

export function DetailsSectionEditor({
  trekTitle,
  durationDays,
  whatsappNumber,
  isTour = false,
  detailsHeading,
  onDetailsHeadingChange,
  detailsIntro,
  onDetailsIntroChange,
  detailsSupportNote,
  onDetailsSupportNoteChange,
  topics,
  onTopicsChange,
}: DetailsSectionEditorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCards, setExpandedCards] = useState<Record<number, boolean>>({ 0: true });
  const [previewCards, setPreviewCards] = useState<Record<number, boolean>>({});
  const [readPreviewIds, setReadPreviewIds] = useState<Record<string, boolean>>({});

  const standardPreset = useMemo(
    () => buildStandardGuideTopics(trekTitle, durationDays),
    [trekTitle, durationDays]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const indexedTopics = useMemo(
    () =>
      topics.map((topic, idx) => {
        const resolvedId = (topic.id || '').trim() || slugifyGuideTopicId(topic.title) || `topic-${idx + 1}`;
        const resolvedIcon = (topic.icon || '').trim() || inferGuideTopicIcon(topic.title, resolvedId);
        return { topic, idx, resolvedId, resolvedIcon };
      }),
    [topics]
  );

  const visibleTopics = useMemo(() => {
    if (!normalizedQuery) return indexedTopics;
    return indexedTopics.filter(({ topic, resolvedId }) => {
      const hay = `${topic.title} ${topic.content} ${resolvedId}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [indexedTopics, normalizedQuery]);

  const totalCount = topics.length;
  const readCount = indexedTopics.filter(({ resolvedId }) => Boolean(readPreviewIds[resolvedId])).length;
  const progressPercent = totalCount > 0 ? (readCount / totalCount) * 100 : 0;
  const strokeOffset =
    PROGRESS_RING_CIRCUMFERENCE - (progressPercent / 100) * PROGRESS_RING_CIRCUMFERENCE;

  const allVisibleExpanded =
    visibleTopics.length > 0 && visibleTopics.every(({ idx }) => Boolean(expandedCards[idx]));

  const defaultHeading = `Read before you book: ${trekTitle.trim() || (isTour ? 'Kathmandu Lumbini Tour' : 'Langtang Valley Trek')}`;

  function toggleCardExpanded(idx: number) {
    setExpandedCards((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }

  function toggleAllVisible() {
    const nextState = !allVisibleExpanded;
    setExpandedCards((prev) => {
      const next = { ...prev };
      visibleTopics.forEach(({ idx }) => {
        next[idx] = nextState;
      });
      return next;
    });
  }

  function toggleReadPreview(resolvedId: string) {
    setReadPreviewIds((prev) => ({ ...prev, [resolvedId]: !prev[resolvedId] }));
  }

  function updateTopic(idx: number, patch: Partial<GuideTopicItem>) {
    onTopicsChange(topics.map((t, i) => (i === idx ? { ...t, ...patch } : t)));
  }

  function addBlankTopic() {
    const nextIdx = topics.length;
    onTopicsChange([...topics, { id: '', icon: 'info', title: '', content: '' }]);
    setExpandedCards((prev) => ({ ...prev, [nextIdx]: true }));
    setSearchQuery('');
  }

  function addTemplateTopic(templateId: string) {
    if (!templateId) return;
    const match = standardPreset.find((item) => item.id === templateId);
    if (!match) return;
    const nextIdx = topics.length;
    onTopicsChange([...topics, { ...match }]);
    setExpandedCards((prev) => ({ ...prev, [nextIdx]: true }));
    setSearchQuery('');
  }

  function loadStandardPreset() {
    if (topics.length === 0) {
      onTopicsChange(standardPreset);
      setExpandedCards({ 0: true });
      if (!detailsHeading.trim()) onDetailsHeadingChange(defaultHeading);
      if (!detailsSupportNote.trim()) onDetailsSupportNoteChange(DEFAULT_DETAILS_SUPPORT_NOTE);
      return;
    }

    const existingIds = new Set(
      indexedTopics.map((item) => item.resolvedId.toLowerCase())
    );
    const missing = standardPreset.filter(
      (preset) => !existingIds.has((preset.id || '').toLowerCase())
    );
    if (missing.length > 0) {
      onTopicsChange([...topics, ...missing]);
    }
  }

  function moveTopic(idx: number, delta: -1 | 1) {
    const target = idx + delta;
    if (target < 0 || target >= topics.length) return;
    const next = [...topics];
    [next[idx], next[target]] = [next[target], next[idx]];
    onTopicsChange(next);
    setExpandedCards((prev) => ({
      ...prev,
      [idx]: Boolean(prev[target]),
      [target]: Boolean(prev[idx]),
    }));
    setPreviewCards((prev) => ({
      ...prev,
      [idx]: Boolean(prev[target]),
      [target]: Boolean(prev[idx]),
    }));
  }

  function duplicateTopic(idx: number) {
    const src = topics[idx];
    if (!src) return;
    const copy: GuideTopicItem = {
      ...src,
      id: src.id ? `${src.id}-copy` : '',
      title: src.title ? `${src.title} (Copy)` : '',
    };
    const next = [...topics];
    next.splice(idx + 1, 0, copy);
    onTopicsChange(next);
    setExpandedCards((prev) => ({ ...prev, [idx + 1]: true }));
  }

  function removeTopic(idx: number) {
    onTopicsChange(topics.filter((_, i) => i !== idx));
    setExpandedCards((prev) => {
      const next: Record<number, boolean> = {};
      Object.entries(prev).forEach(([k, v]) => {
        const n = Number(k);
        if (n < idx) next[n] = v;
        else if (n > idx) next[n - 1] = v;
      });
      return next;
    });
  }

  function appendSnippet(idx: number, snippet: string) {
    const current = topics[idx]?.content || '';
    const separator = current.trim() ? '\n\n' : '';
    updateTopic(idx, { content: `${current.trimEnd()}${separator}${snippet}` });
  }

  const missingPresetCount = standardPreset.filter(
    (preset) => !indexedTopics.some((t) => t.resolvedId === preset.id)
  ).length;

  return (
    <section className="trek-studio-section">
      <div className="trek-studio-section-head">
        <div>
          <h2 className="trek-studio-section-title">
            9. Read Before You Book — Detailed {isTour ? 'Tour' : 'Trek'} Guides ({topics.length}{' '}
            {topics.length === 1 ? 'Topic' : 'Topics'})
          </h2>
          <div className="trek-studio-accent-bar" />
          <p className="trek-studio-section-sub">
            Mirrors <code>#section-details</code> on{' '}
            <code>{isTour ? '/tour/kathmandu-pokhara-chitwan-tour/' : '/treks/langtang-valley-trek/'}</code>: copper-underlined header, circular read-progress badge, search &amp; expand-all bar, and green-icon guide accordions.
          </p>
        </div>
        <div className="cms-actions-row">
          {missingPresetCount > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={loadStandardPreset}
            >
              {topics.length === 0
                ? 'Load 21-Topic Standard Guide'
                : `+ Fill ${missingPresetCount} Missing Standard Topics`}
            </button>
          )}
          <button type="button" className="btn btn-primary btn-sm" onClick={addBlankTopic}>
            + Add Guide Topic
          </button>
        </div>
      </div>

      {/* Live #section-details Header + Read-Progress Tracker Mirror */}
      <div className="trek-details-header-canvas">
        <div className="trek-details-header-top">
          <div className="trek-details-title-col">
            <div className="trek-details-heading-meta">
              <span className="trek-vis-anchor-tag">#section-details</span>
              <button
                type="button"
                className="trek-vis-autofill-link"
                onClick={() => onDetailsHeadingChange(defaultHeading)}
              >
                Auto-fill from trek title
              </button>
            </div>
            <input
              id="st-det-heading"
              aria-label="Read Before You Book Heading"
              className="trek-details-heading-input"
              value={detailsHeading}
              onChange={(e) => onDetailsHeadingChange(e.target.value)}
              placeholder={defaultHeading}
            />
            <div className="trek-vis-copper-bar" />
          </div>

          <div
            className="trek-details-progress-badge"
            title="Interactive preview of the frontend read-progress badge — click topic icons below to test"
          >
            <div className="trek-details-ring-box">
              <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
                <circle
                  className="trek-details-ring-bg"
                  r={PROGRESS_RING_RADIUS}
                  cx="22"
                  cy="22"
                />
                <circle
                  className="trek-details-ring-bar"
                  r={PROGRESS_RING_RADIUS}
                  cx="22"
                  cy="22"
                  style={{
                    strokeDasharray: PROGRESS_RING_CIRCUMFERENCE,
                    strokeDashoffset: strokeOffset,
                  }}
                />
              </svg>
            </div>
            <div className="trek-details-progress-text">
              <span className="trek-details-progress-count">
                {readCount}/{totalCount} read
              </span>
              <span className="trek-details-progress-status">
                {getProgressStatusLabel(readCount, Math.max(1, totalCount), isTour)}
              </span>
            </div>
            {readCount > 0 && (
              <button
                type="button"
                className="trek-details-ring-reset"
                onClick={() => setReadPreviewIds({})}
                title="Reset read-tracker preview"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="trek-details-subtitles-grid">
          <div className="trek-details-subtitle-field">
            <div className="trek-seo-label-row">
              <label htmlFor="st-det-intro" className="trek-pack-intro-label">
                Guide Section Intro (Paragraph 1)
              </label>
              <span className="trek-details-char-hint">{detailsIntro.length}/1200</span>
            </div>
            <RichTextarea
              id="st-det-intro"
              rows={2}
              maxLength={1200}
              className="trek-pack-intro-textarea"
              value={detailsIntro}
              onChange={(e) => onDetailsIntroChange(e.target.value)}
              placeholder={`To help you decide if the ${durationDays || 11}-day ${trekTitle.trim() || 'Langtang Valley Trek'} is the right adventure for you, we have prepared detailed guidelines on transport, elevation, teahouses, permits, and seasonal trail conditions.`}
            />
          </div>

          <div className="trek-details-subtitle-field">
            <div className="trek-seo-label-row">
              <label htmlFor="st-det-support" className="trek-pack-intro-label">
                WhatsApp / Lead Team Support Note (Paragraph 2)
              </label>
              <span className="trek-details-char-hint">
                WhatsApp: <code>{whatsappNumber || '+9779849009919'}</code>
              </span>
            </div>
            <RichTextarea
              id="st-det-support"
              rows={2}
              maxLength={1200}
              className="trek-pack-intro-textarea"
              value={detailsSupportNote}
              onChange={(e) => onDetailsSupportNoteChange(e.target.value)}
              placeholder={DEFAULT_DETAILS_SUPPORT_NOTE}
            />
          </div>
        </div>
      </div>

      {/* Search + Quick Template + Expand All Bar mirroring .guides-controls-card */}
      {topics.length > 0 && (
        <div className="trek-details-controls-card">
          <div className="trek-details-search-wrap">
            <Search size={16} className="trek-details-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="trek-details-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isTour
                  ? `Search ${trekTitle.trim() || 'tour'} guides (e.g. hotels, permits, flights, visa)...`
                  : `Search ${trekTitle.trim() || 'trek'} guides (e.g. altitude, permits, teahouses, food)...`
              }
              aria-label="Search guide topics"
            />
            {searchQuery && (
              <button
                type="button"
                className="trek-details-search-clear"
                aria-label="Clear guide search"
                onClick={() => setSearchQuery('')}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="trek-details-controls-right">
            <select
              aria-label="Quick add standard guide topic"
              className="trek-details-template-select"
              value=""
              onChange={(e) => addTemplateTopic(e.target.value)}
            >
              <option value="">+ Quick-add topic template…</option>
              {standardPreset.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              className={`trek-details-bulk-toggle-btn ${allVisibleExpanded ? 'expanded' : ''}`}
              onClick={toggleAllVisible}
            >
              <ChevronDown size={15} strokeWidth={2.5} aria-hidden="true" />
              <span>{allVisibleExpanded ? 'Collapse All' : 'Expand All'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Accordion Topic List mirroring #detailsAccordionWrapper */}
      {topics.length === 0 ? (
        <div className="trek-pack-empty">
          <div className="trek-pack-empty-title">No Detailed Guide Topics Added Yet</div>
          <p>
            Mirror <code>/treks/langtang-valley-trek/#section-details</code> with searchable, read-tracked guide accordions (Accommodation, Food, Best Time, Permits, Acclimatization, Difficulty, Money, Emergency, etc.).
          </p>
          <div className="cms-actions-row" style={{ justifyContent: 'center' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={loadStandardPreset}
            >
              Load Standard 21-Topic Trek Guide
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={addBlankTopic}
            >
              + Add 1st Custom Topic
            </button>
          </div>
        </div>
      ) : visibleTopics.length === 0 ? (
        <div className="trek-details-no-results">
          <p className="trek-details-no-results-title">No guides found</p>
          <p className="trek-details-no-results-sub">
            No topics match “{searchQuery}”. Try another keyword or clear your filter.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSearchQuery('')}
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="trek-details-accordion-list">
          {visibleTopics.map(({ topic, idx, resolvedId, resolvedIcon }) => {
            const isExpanded = Boolean(expandedCards[idx]);
            const isRead = Boolean(readPreviewIds[resolvedId]);
            const isPreview = Boolean(previewCards[idx]);
            const hasIncompleteTitle = !topic.title.trim() && Boolean(topic.content.trim());
            const hasIncompleteContent = Boolean(topic.title.trim()) && !topic.content.trim();

            return (
              <div
                key={idx}
                className={`trek-details-card ${isExpanded ? 'is-active' : ''} ${isRead ? 'is-read' : ''}`}
              >
                <div
                  className="trek-details-card-header"
                  onClick={(e) => {
                    const target = e.target as HTMLElement;
                    if (target.closest('input, button, select')) return;
                    toggleCardExpanded(idx);
                  }}
                >
                  <div className="trek-details-card-left">
                    <button
                      type="button"
                      className="trek-details-icon-box"
                      onClick={() => toggleReadPreview(resolvedId)}
                      title={
                        isRead
                          ? 'Preview state: Read (click to mark unread)'
                          : 'Preview state: Unread (click to mark read)'
                      }
                      aria-label={`Toggle read preview for ${topic.title || `Guide #${idx + 1}`}`}
                    >
                      {renderTopicIcon(resolvedIcon, topic.title, resolvedId)}
                      <span className="trek-details-check-bubble" aria-hidden="true">
                        <Check size={9} strokeWidth={3} />
                      </span>
                    </button>

                    <div className="trek-details-title-wrap">
                      <div className="trek-details-title-row">
                        <span className="trek-details-index-pill">#{idx + 1}</span>
                        <input
                          aria-label={`Guide #${idx + 1} title`}
                          className="trek-details-title-input"
                          placeholder="Topic Title (e.g. Permits for Langtang Valley Trek)"
                          value={topic.title}
                          maxLength={200}
                          onChange={(e) => updateTopic(idx, { title: e.target.value })}
                        />
                      </div>
                      <div className="trek-details-meta-pills">
                        <span className="trek-details-id-tag">#{resolvedId}</span>
                        <span className="trek-details-length-tag">
                          {topic.content.trim().length} chars
                        </span>
                        {hasIncompleteTitle && (
                          <span className="trek-details-warn-tag">Missing title</span>
                        )}
                        {hasIncompleteContent && (
                          <span className="trek-details-warn-tag">Missing content</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="trek-details-card-actions">
                    <button
                      type="button"
                      className="trek-pack-mini-btn"
                      disabled={idx === 0}
                      title="Move topic up"
                      aria-label={`Move guide #${idx + 1} up`}
                      onClick={() => moveTopic(idx, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="trek-pack-mini-btn"
                      disabled={idx === topics.length - 1}
                      title="Move topic down"
                      aria-label={`Move guide #${idx + 1} down`}
                      onClick={() => moveTopic(idx, 1)}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="trek-pack-mini-btn"
                      title="Duplicate topic"
                      aria-label={`Duplicate guide #${idx + 1}`}
                      onClick={() => duplicateTopic(idx)}
                    >
                      <Copy size={12} />
                    </button>
                    <button
                      type="button"
                      className="trek-pack-mini-btn danger"
                      title="Remove topic"
                      aria-label={`Remove guide #${idx + 1}`}
                      onClick={() => removeTopic(idx)}
                    >
                      ✕
                    </button>
                    <button
                      type="button"
                      className="trek-details-chevron"
                      aria-expanded={isExpanded}
                      aria-label={isExpanded ? 'Collapse topic' : 'Expand topic'}
                      onClick={() => toggleCardExpanded(idx)}
                    >
                      <ChevronDown size={14} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="trek-details-card-body">
                    <div className="trek-details-body-toolbar">
                      <div className="trek-details-body-meta-inputs">
                        <label className="trek-details-inline-field">
                          <span>Icon</span>
                          <select
                            aria-label={`Guide #${idx + 1} icon`}
                            value={resolvedIcon}
                            onChange={(e) => updateTopic(idx, { icon: e.target.value })}
                          >
                            {GUIDE_ICON_OPTIONS.map((opt) => (
                              <option key={opt.key} value={opt.key}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="trek-details-inline-field">
                          <span>Anchor ID</span>
                          <input
                            aria-label={`Guide #${idx + 1} anchor ID`}
                            value={topic.id ?? ''}
                            placeholder={slugifyGuideTopicId(topic.title) || 'auto-id'}
                            maxLength={80}
                            onChange={(e) =>
                              updateTopic(idx, { id: slugifyGuideTopicId(e.target.value) })
                            }
                          />
                        </label>
                      </div>

                      <div className="trek-details-mode-tabs" role="tablist">
                        <button
                          type="button"
                          role="tab"
                          aria-selected={!isPreview}
                          className={`trek-details-mode-btn ${!isPreview ? 'active' : ''}`}
                          onClick={() =>
                            setPreviewCards((prev) => ({ ...prev, [idx]: false }))
                          }
                        >
                          Edit Copy
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={isPreview}
                          className={`trek-details-mode-btn ${isPreview ? 'active' : ''}`}
                          onClick={() =>
                            setPreviewCards((prev) => ({ ...prev, [idx]: true }))
                          }
                        >
                          Frontend Preview
                        </button>
                      </div>
                    </div>

                    {isPreview ? (
                      <div className="trek-details-preview-pane">
                        {renderGuidePreviewBlocks(topic.content)}
                      </div>
                    ) : (
                      <div>
                        <div className="trek-details-format-bar">
                          <span className="trek-details-format-hint">
                            Separate paragraphs with a blank line. Supports <code>&lt;h5&gt;</code>,{' '}
                            <code>&lt;strong&gt;</code>, and <code>&lt;em&gt;</code>.
                          </span>
                          <div className="trek-details-format-btns">
                            <button
                              type="button"
                              className="trek-details-snippet-btn"
                              onClick={() =>
                                appendSnippet(idx, '<h5>Subheading Title</h5>\n\nDetails for this sub-section.')
                              }
                            >
                              + Subheading
                            </button>
                            <button
                              type="button"
                              className="trek-details-snippet-btn"
                              onClick={() =>
                                appendSnippet(idx, '<strong>Key Point:</strong> Practical details here.')
                              }
                            >
                              + Bold Lead-in
                            </button>
                          </div>
                        </div>
                        <RichTextarea
                          rows={6}
                          maxLength={8000}
                          className="trek-details-content-textarea"
                          placeholder={isTour ? 'Detailed practical advice for travelers…' : 'Detailed practical advice for trekkers…'}
                          value={topic.content}
                          onChange={(e) => updateTopic(idx, { content: e.target.value })}
                        />
                        <div className="trek-details-textarea-footer">
                          <span>
                            {topic.content.length}/8000 characters
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
