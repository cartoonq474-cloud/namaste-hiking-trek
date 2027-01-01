import { FormEvent, ReactNode, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Columns2,
  ExternalLink,
  FileText,
  HelpCircle,
  ImagePlus,
  Link2,
  ListChecks,
  Plus,
  Save,
  Search,
  Send,
  Star,
  Tag,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import {ExternalImagePairInsertPayload, RichTextEditor, RichTextarea } from './ui/RichTextEditor';
import { slugifyText } from '../lib/errorFormat';
import {
  BlogEditorialDocument,
  BlogRelatedGuideCard,
  BlogSeoData,
  compileEditorialSectionsToHtml,
  countEditorialWordMetrics,
  formatIsoDateOnly,
  formatReadableDate,
  normalizeBlogEditorialDoc,
  STATIC_RELATED_GUIDE_PRESETS,
  TEAM_AUTHOR_PRESETS,
} from '../lib/blogPresets';

export interface BlogCategoryOption {
  id: string;
  name: string;
  slug: string;
}

export interface BlogTagOption {
  id: string;
  name: string;
  slug: string;
}

export interface BlogListItemSummary {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  category?: { id: string; name: string } | null;
  featuredImage?: { id: string; secureUrl: string; altText?: string | null } | null;
}

export interface BlogStudioDetail {
  id?: string;
  title: string;
  slug: string;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
  categoryId?: string | null;
  excerpt?: string | null;
  contentJson?: unknown;
  contentHtmlSanitized?: string | null;
  readingTimeMin?: number;
  isFeatured?: boolean;
  publishedAt?: string | null;
  scheduledAt?: string | null;
  updatedAt?: string | null;
  author?: { id: string; fullName: string; avatarUrl?: string | null } | null;
  featuredImageId?: string | null;
  featuredImage?: { id: string; secureUrl: string; title?: string | null; altText?: string | null } | null;
  postTags?: Array<{ blogTag: { id: string; name: string; slug: string } }>;
  seo?: BlogSeoData | null;
}

type StudioTabKey = 'hero' | 'sections' | 'author' | 'sidebar' | 'seo';

type MediaTarget =
  | { kind: 'cover' }
  | { kind: 'inline-richtext' }
  | { kind: 'inline-pair-1' }
  | { kind: 'inline-pair-2'; first: { url: string; alt: string } }
  | { kind: 'author-avatar' }
  | { kind: 'related'; index: number }
  | null;

interface BlogGuideStudioProps {
  mode: 'create' | 'edit';
  postType?: 'blog' | 'news';
  post: BlogStudioDetail;
  categories: BlogCategoryOption[];
  tags: BlogTagOption[];
  otherPosts: BlogListItemSummary[];
  canPublish: boolean;
  saving: boolean;
  onCancel: () => void;
  onSave: (payload: Record<string, unknown>, publishImmediately: boolean) => Promise<void>;
  onCreateCategory: (name: string) => Promise<BlogCategoryOption | null>;
  onCreateTag: (name: string) => Promise<BlogTagOption | null>;
  onRenderHtml?: () => void;
  onDelete?: () => void;
}

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

function resolvePreviewImage(src?: string | null, fallback?: string | null): string {
  const candidate = (src || '').trim() || (fallback || '').trim();
  if (!candidate) return '';
  if (/^(https?:)?\/\//i.test(candidate) || candidate.startsWith('data:')) return candidate;
  const cleaned = candidate.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
  return `${SITE_BASE_URL}/${cleaned}`;
}

function escapeHtmlAttr(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildCoverFigureHtml(src: string, alt: string): string {
  const resolved = resolvePreviewImage(src);
  if (!resolved) return '';
  return `<figure class="bp-cover"><img src="${escapeHtmlAttr(resolved)}" alt="${escapeHtmlAttr(alt)}" loading="eager" decoding="async" /></figure>`;
}

function buildTldrSectionHtml(heading: string, items: string[]): string {
  const cleanItems = items.map((x) => x.trim()).filter(Boolean);
  const safeItems =
    cleanItems.length > 0
      ? cleanItems
      : [
          '<strong>Key takeaway 1:</strong> Summarize the primary insight for readers.',
          '<strong>Key takeaway 2:</strong> Highlight altitude, duration, or seasonal guidance.',
          '<strong>Key takeaway 3:</strong> Add practical budget or preparation advice.',
        ];
  const safeHeading = escapeHtmlAttr(heading.trim() || 'Key Takeaways');
  return `<section class="bp-tldr" id="key-takeaways" aria-labelledby="key-takeaways-heading"><h2 class="bp-tldr-title" id="key-takeaways-heading">${safeHeading}</h2><ul class="bp-tldr-list">${safeItems
    .map((it) => `<li>${it}</li>`)
    .join('')}</ul></section>`;
}

const BP_COVER_FIGURE_RE =
  /<figure\b[^>]*class\s*=\s*(?:"[^"]*\bbp-cover\b[^"]*"|'[^']*\bbp-cover\b[^']*')[^>]*>[\s\S]*?<\/figure>/i;
const BP_TLDR_SECTION_RE =
  /class\s*=\s*(?:"[^"]*\bbp-tldr\b[^"]*"|'[^']*\bbp-tldr\b[^']*')/i;

function upsertCoverInHtml(html: string, src: string, alt: string): string {
  const coverSnippet = buildCoverFigureHtml(src, alt);
  if (!coverSnippet) return html;
  if (BP_COVER_FIGURE_RE.test(html)) {
    return html.replace(BP_COVER_FIGURE_RE, coverSnippet);
  }
  return [coverSnippet, html.trim()].filter(Boolean).join('\n');
}

function removeCoverFromHtml(html: string): string {
  return html.replace(BP_COVER_FIGURE_RE, '').replace(/^\s+/, '');
}

function extractCoverFromHtml(html: string): { src: string; alt: string } | null {
  const figMatch = html.match(BP_COVER_FIGURE_RE);
  if (!figMatch) return null;
  const imgMatch = figMatch[0].match(/<img\b([^>]*)>/i);
  if (!imgMatch) return null;
  const attrs = imgMatch[1] || '';
  const srcMatch = attrs.match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
  const altMatch = attrs.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const src = (srcMatch?.[1] || srcMatch?.[2] || '').trim();
  const alt = (altMatch?.[1] || altMatch?.[2] || '').trim();
  return src ? { src, alt } : null;
}

function normalizeBodyImageMarkup(html: string): string {
  if (!html) return html;
  // 1. Hoist any images/figures accidentally nested inside headings & trim trailing <br> in headings
  let out = html.replace(
    /<(h[1-6])(\b[^>]*)>([\s\S]*?)<\/\1>/gi,
    (fullMatch, tag: string, attrs: string, inner: string) => {
      const hasImg = /<img\b/i.test(inner);
      const hasTrailingBr = /(?:<br\s*\/?>\s*)+$/i.test(inner);
      if (!hasImg && !hasTrailingBr) return fullMatch;
      const hoisted: string[] = [];
      let cleanedInner = inner.replace(
        /<figure\b[^>]*>[\s\S]*?<\/figure>|<p\b[^>]*>\s*<img\b[^>]*\/?>\s*<\/p>|<img\b[^>]*\/?>/gi,
        (imgBlock) => {
          hoisted.push(imgBlock);
          return '';
        }
      );
      cleanedInner = cleanedInner.replace(/(?:<br\s*\/?>|\s)+$/gi, '').trim();
      const headingHtml = cleanedInner ? `<${tag}${attrs}>${cleanedInner}</${tag}>` : '';
      return `${headingHtml}${hoisted.join('\n')}`;
    }
  );
  // 2. Unwrap any <p> wrapping a <figure>...</figure> (handles invalid <p><figure>...</figure><p><br></p><br></p>)
  out = out.replace(
    /<p\b[^>]*>(?:\s|<br\s*\/?>)*(<figure\b[^>]*>[\s\S]*?<\/figure>)(?:\s|<p>\s*(?:<br\s*\/?>)?\s*<\/p>|<br\s*\/?>)*<\/p>/gi,
    '$1'
  );
  // 3. Wrap bare standalone <p><img ...></p> into semantic <figure class="bp-figure">
  out = out.replace(/<p\b[^>]*>\s*(<img\b[^>]*\/?>)\s*<\/p>/gi, (_m, imgTag: string) => {
    const cleanImg = imgTag.replace(/\s+style\s*=\s*(?:"([^"]*)"|'([^']*)')/gi, (_s, dq: string, sq: string) => {
      const raw = (dq || sq || '').trim();
      const posMatch = raw.match(/object-position\s*:\s*[^;]+/i);
      return posMatch ? ` style="${posMatch[0].trim()}"` : '';
    });
    return `<figure class="bp-figure">${cleanImg}</figure>`;
  });
  // 4. Auto-pair consecutive standalone <figure class="bp-figure"> blocks into .bp-figure-pair
  const pairTokens: string[] = [];
  out = out.replace(
    /<div\b[^>]*class\s*=\s*(?:"[^"]*\bbp-figure-pair\b[^"]*"|'[^']*\bbp-figure-pair\b[^']*')[^>]*>[\s\S]*?<\/div>/gi,
    (match) => {
      const idx = pairTokens.length;
      pairTokens.push(match);
      return `<!--BP_PAIR_KEEP_${idx}-->`;
    }
  );
  const singleFigRe =
    /(<figure\b[^>]*class\s*=\s*(?:"[^"]*\bbp-figure\b[^"]*"|'[^']*\bbp-figure\b[^']*')[^>]*>[\s\S]*?<\/figure>)(?:\s|<p>\s*(?:<br\s*\/?>|\s)*<\/p>|<br\s*\/?>)*(<figure\b[^>]*class\s*=\s*(?:"[^"]*\bbp-figure\b[^"]*"|'[^']*\bbp-figure\b[^']*')[^>]*>[\s\S]*?<\/figure>)/gi;
  out = out.replace(singleFigRe, (fullMatch, fig1: string, fig2: string) => {
    const skip = (f: string) => /\b(bp-cover|bp-figure--full|bp-figure--natural)\b/i.test(f);
    if (skip(fig1) || skip(fig2)) return fullMatch;
    return `<div class="bp-figure-pair">${fig1}${fig2}</div>`;
  });
  out = out.replace(/<!--BP_PAIR_KEEP_(\d+)-->/g, (_m, idxStr: string) => pairTokens[Number(idxStr)] || '');
  return out;
}

const FAQ_HEADING_RE =
  /\b(?:frequently\s+asked\s+questions?|faqs?|common\s+questions?|questions?\s*(?:&|and)\s*answers?)\b/i;
const BP_FAQ_CONTAINER_RE =
  /class\s*=\s*(?:"[^"]*\bbp-faq\b[^"]*"|'[^']*\bbp-faq\b[^']*')/i;

function convertFaqSectionBodyToEditableCards(sectionBody: string): string | null {
  if (!sectionBody || BP_FAQ_CONTAINER_RE.test(sectionBody)) return null;
  const h3Matches = Array.from(sectionBody.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi));
  if (h3Matches.length === 0) return null;

  const introBefore = sectionBody.slice(0, h3Matches[0].index ?? 0).trim();
  const items: string[] = [];

  for (let i = 0; i < h3Matches.length; i += 1) {
    const m = h3Matches[i];
    const startAfterH3 = (m.index ?? 0) + m[0].length;
    const endIdx = i + 1 < h3Matches.length ? (h3Matches[i + 1].index ?? sectionBody.length) : sectionBody.length;
    const questionHtml = (m[1] || '').trim();
    const answerRaw = sectionBody.slice(startAfterH3, endIdx).trim();
    if (!questionHtml.replace(/<[^>]+>/g, '').trim()) continue;
    const answerHtml = answerRaw
      ? /^<(?:p|ul|ol|div|blockquote)\b/i.test(answerRaw)
        ? answerRaw
        : `<p>${answerRaw}</p>`
      : '<p>Write your concise, practical answer here.</p>';
    items.push(
      `<div class="bp-faq-item"><h3 class="bp-faq-q">${questionHtml}</h3><div class="bp-faq-answer">${answerHtml}</div></div>`
    );
  }

  if (items.length === 0) return null;
  return `${introBefore ? `${introBefore}\n` : ''}<div class="bp-faq">${items.join('')}</div>`;
}

function normalizeBodyFaqMarkup(html: string): string {
  if (!html) return html;

  // 1. Convert any interactive <details class="bp-faq-item"> into editable <div class="bp-faq-item"> inside editor
  let out = html.replace(
    /<details\b([^>]*class\s*=\s*(?:"[^"]*\bbp-faq-item\b[^"]*"|'[^']*\bbp-faq-item\b[^']*')[^>]*)>([\s\S]*?)<\/details>/gi,
    (_m, _attrs: string, inner: string) => {
      const cleanedInner = inner.replace(/<summary\b[^>]*>([\s\S]*?)<\/summary>/gi, '$1');
      return `<div class="bp-faq-item">${cleanedInner}</div>`;
    }
  );

  // 2. Upgrade plain <h2>Frequently asked questions</h2> + <h3>/<p> pairs into .bp-faq cards
  const h2Matches = Array.from(out.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi));
  if (h2Matches.length === 0) return out;

  const chunks: string[] = [];
  let cursor = 0;

  for (let i = 0; i < h2Matches.length; i += 1) {
    const m = h2Matches[i];
    const h2Start = m.index ?? 0;
    const h2End = h2Start + m[0].length;
    const nextH2Start = i + 1 < h2Matches.length ? (h2Matches[i + 1].index ?? out.length) : out.length;
    const headingText = (m[1] || '').replace(/<[^>]+>/g, '').trim();

    if (FAQ_HEADING_RE.test(headingText)) {
      const bodyBetween = out.slice(h2End, nextH2Start);
      const converted = convertFaqSectionBodyToEditableCards(bodyBetween);
      if (converted) {
        chunks.push(out.slice(cursor, h2End));
        chunks.push(converted);
        cursor = nextH2Start;
      }
    }
  }

  if (cursor === 0) return out;
  chunks.push(out.slice(cursor));
  return chunks.join('');
}

function hasUnformattedFaqSection(html: string): boolean {
  if (!html) return false;
  const h2Matches = Array.from(html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi));
  for (let i = 0; i < h2Matches.length; i += 1) {
    const m = h2Matches[i];
    const h2End = (m.index ?? 0) + m[0].length;
    const nextH2Start = i + 1 < h2Matches.length ? (h2Matches[i + 1].index ?? html.length) : html.length;
    const headingText = (m[1] || '').replace(/<[^>]+>/g, '').trim();
    if (FAQ_HEADING_RE.test(headingText)) {
      const bodyBetween = html.slice(h2End, nextH2Start);
      if (!BP_FAQ_CONTAINER_RE.test(bodyBetween) && /<h3\b/i.test(bodyBetween)) {
        return true;
      }
    }
  }
  return false;
}

function countBodyFaqs(html: string): number {
  if (!html) return 0;
  const cardMatches = html.match(/class\s*=\s*(?:"[^"]*\bbp-faq-item\b[^"]*"|'[^']*\bbp-faq-item\b[^']*')/gi);
  if (cardMatches && cardMatches.length > 0) return cardMatches.length;
  const h2Matches = Array.from(html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi));
  let total = 0;
  for (let i = 0; i < h2Matches.length; i += 1) {
    const m = h2Matches[i];
    const h2End = (m.index ?? 0) + m[0].length;
    const nextH2Start = i + 1 < h2Matches.length ? (h2Matches[i + 1].index ?? html.length) : html.length;
    const headingText = (m[1] || '').replace(/<[^>]+>/g, '').trim();
    if (FAQ_HEADING_RE.test(headingText)) {
      const h3s = html.slice(h2End, nextH2Start).match(/<h3\b/gi);
      if (h3s) total += h3s.length;
    }
  }
  return total;
}

function buildStarterFaqSectionHtml(): string {
  return (
    '<h2>Frequently asked questions</h2>' +
    '<div class="bp-faq">' +
    '<div class="bp-faq-item">' +
    '<h3 class="bp-faq-q">What is the best time of year for this trek?</h3>' +
    '<div class="bp-faq-answer"><p>Spring (March–May) and Autumn (September–November) offer the clearest mountain views and most reliable trail conditions.</p></div>' +
    '</div>' +
    '<div class="bp-faq-item">' +
    '<h3 class="bp-faq-q">Do I need a licensed guide and permits?</h3>' +
    '<div class="bp-faq-answer"><p>Yes. Required national park or conservation permits and a licensed local guide ensure full compliance and safer acclimatization on the trail.</p></div>' +
    '</div>' +
    '</div><p><br></p>'
  );
}

function appendFaqItemToHtml(html: string): string {
  const newItem =
    '<div class="bp-faq-item">' +
    '<h3 class="bp-faq-q">Add your next frequently asked question?</h3>' +
    '<div class="bp-faq-answer"><p>Write a concise, practical answer for trekkers here.</p></div>' +
    '</div>';
  const faqOpenMatch = html.match(/<div\b[^>]*class\s*=\s*(?:"[^"]*\bbp-faq\b[^"]*"|'[^']*\bbp-faq\b[^']*')[^>]*>/i);
  if (!faqOpenMatch || faqOpenMatch.index === undefined) {
    return [html.trim(), buildStarterFaqSectionHtml()].filter(Boolean).join('\n');
  }
  // Find the matching closing </div> for this .bp-faq container
  let depth = 0;
  const tagRe = /<\/?div\b[^>]*>/gi;
  tagRe.lastIndex = faqOpenMatch.index;
  let match: RegExpExecArray | null;
  while ((match = tagRe.exec(html)) !== null) {
    if (match[0].startsWith('</')) {
      depth -= 1;
      if (depth === 0) {
        return `${html.slice(0, match.index)}${newItem}${html.slice(match.index)}`;
      }
    } else {
      depth += 1;
    }
  }
  return [html.trim(), buildStarterFaqSectionHtml()].filter(Boolean).join('\n');
}

function insertTldrInHtml(html: string, tldrHtml: string): string {
  if (!tldrHtml) return html;
  const trimmed = html.trim();
  if (!trimmed) return tldrHtml;
  // Insert right before the first non-TLDR <h2> so it sits after Cover + Intro
  const h2Re = /<h2(\b[^>]*)>/gi;
  let match: RegExpExecArray | null;
  while ((match = h2Re.exec(trimmed)) !== null) {
    const attrs = match[1] || '';
    if (!/\bbp-tldr-title\b/i.test(attrs) && !/\bid\s*=\s*(?:"key-takeaways-heading"|'key-takeaways-heading')/i.test(attrs)) {
      const before = trimmed.slice(0, match.index).trimEnd();
      const after = trimmed.slice(match.index).trimStart();
      return [before, tldrHtml, after].filter(Boolean).join('\n');
    }
  }
  return [trimmed, tldrHtml].filter(Boolean).join('\n');
}

function moveItem<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const copy = arr.slice();
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

function toDatetimeLocalValue(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function BlogGuideStudio({
  mode,
  postType,
  post,
  categories,
  tags,
  otherPosts,
  canPublish,
  saving,
  onCancel,
  onSave,
  onCreateCategory,
  onCreateTag,
  onRenderHtml,
  onDelete,
}: BlogGuideStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioTabKey>('hero');
  const [mediaTarget, setMediaTarget] = useState<MediaTarget>(null);
  const [inlineInsert, setInlineInsert] = useState<{ url: string; alt: string; nonce: number } | null>(null);
  const [inlinePairInsert, setInlinePairInsert] = useState<ExternalImagePairInsertPayload | null>(null);

  // Inline category & tag quick-add
  const [newCatName, setNewCatName] = useState('');
  const [addingCat, setAddingCat] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [addingTag, setAddingTag] = useState(false);

  // Core DB fields
  const [title, setTitle] = useState(post.title || '');
  const [slug, setSlug] = useState(post.slug || '');
  const [showSlugEdit, setShowSlugEdit] = useState(false);
  const [categoryId, setCategoryId] = useState(post.categoryId || '');
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(
    () => (post.postTags || []).map((pt) => pt.blogTag.id)
  );
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED'>(post.status || 'DRAFT');
  const [scheduledLocal, setScheduledLocal] = useState(() => toDatetimeLocalValue(post.scheduledAt));
  const [isFeatured, setIsFeatured] = useState(Boolean(post.isFeatured));
  const [excerpt, setExcerpt] = useState(post.excerpt || '');
  const [featuredImage, setFeaturedImage] = useState<PickableMedia | null>(
    post.featuredImage
      ? {
          id: post.featuredImage.id,
          secureUrl: post.featuredImage.secureUrl,
          title: post.featuredImage.title ?? null,
          altText: post.featuredImage.altText ?? null,
        }
      : null
  );

  // Initial normalized document (migrates legacy structured sections into Rich Text automatically)
  const initialNormalized = useMemo(
    () =>
      normalizeBlogEditorialDoc(post.contentJson, {
        excerpt: post.excerpt,
        contentHtml: post.contentHtmlSanitized,
        coverImageUrl: post.featuredImage?.secureUrl,
        coverAlt: post.featuredImage?.altText,
        authorName: post.author?.fullName,
        updatedAt: post.updatedAt,
      }),
    [post]
  );

  const effectivePostType: 'blog' | 'news' =
    postType || (initialNormalized.postType === 'news' ? 'news' : 'blog');
  const isNews = effectivePostType === 'news';
  const urlPrefix = isNews ? 'news' : 'blog';

  // Rich Text article body (merges Cover + Intro + Key Takeaways + Sections into Main Article Body)
  const [richHtml, setRichHtml] = useState(() => {
    const initialCoverSrc = post.featuredImage?.secureUrl || initialNormalized.coverImageUrl || '';
    const initialCoverAlt = initialNormalized.coverAlt || post.featuredImage?.altText || post.title || '';
    const coverHtmlPrefix = buildCoverFigureHtml(initialCoverSrc, initialCoverAlt);

    const introParagraphs = initialNormalized.intro
      .map((p) => p.trim())
      .filter(Boolean);
    const introHtmlPrefix = introParagraphs.map((p) => `<p>${p}</p>`).join('\n');

    const tldrItems = initialNormalized.keyTakeaways.enabled
      ? initialNormalized.keyTakeaways.items.map((x) => x.trim()).filter(Boolean)
      : [];
    const tldrHtmlPrefix =
      tldrItems.length > 0
        ? buildTldrSectionHtml(initialNormalized.keyTakeaways.title || 'Key Takeaways', tldrItems)
        : '';

    if (initialNormalized.editorMode === 'editorial' && initialNormalized.sections.length > 0) {
      const sectionsBody = compileEditorialSectionsToHtml(initialNormalized.sections, SITE_BASE_URL);
      return [coverHtmlPrefix, introHtmlPrefix, tldrHtmlPrefix, sectionsBody].filter(Boolean).join('\n');
    }

    let merged = normalizeBodyFaqMarkup(
      normalizeBodyImageMarkup((post.contentHtmlSanitized || '').trim())
    );

    if (tldrHtmlPrefix && !BP_TLDR_SECTION_RE.test(merged)) {
      merged = insertTldrInHtml(merged, tldrHtmlPrefix);
    }

    if (introParagraphs.length > 0) {
      const existingPlain = merged.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const missingIntro = introParagraphs.filter((p) => {
        const plain = p.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        return plain.length > 0 && !existingPlain.includes(plain);
      });
      if (missingIntro.length > 0) {
        const missingHtml = missingIntro.map((p) => `<p>${p}</p>`).join('\n');
        merged = [missingHtml, merged].filter(Boolean).join('\n');
      }
    }

    if (coverHtmlPrefix && !BP_COVER_FIGURE_RE.test(merged)) {
      merged = [coverHtmlPrefix, merged].filter(Boolean).join('\n');
    }

    return merged;
  });

  // Editorial metadata document (stored in BlogPost.contentJson)
  const [doc, setDoc] = useState<BlogEditorialDocument>(() => ({
    ...initialNormalized,
    editorMode: 'richtext',
    intro: [],
    keyTakeaways: {
      enabled: false,
      title: initialNormalized.keyTakeaways.title || 'Key Takeaways',
      items: [],
    },
    sections: [],
  }));

  // SEO fields
  const [metaTitle, setMetaTitle] = useState(post.seo?.metaTitle || '');
  const [metaDescription, setMetaDescription] = useState(post.seo?.metaDescription || '');
  const [canonicalUrl, setCanonicalUrl] = useState(post.seo?.canonicalUrl || '');
  const [robotsDirective, setRobotsDirective] = useState(post.seo?.robotsDirective || 'index, follow');
  const [ogTitle, setOgTitle] = useState(post.seo?.ogTitle || '');
  const [ogDescription, setOgDescription] = useState(post.seo?.ogDescription || '');
  const [includeInSitemap, setIncludeInSitemap] = useState(post.seo?.includeInSitemap ?? true);

  const previewSlug = slug.trim() || slugifyText(title) || 'your-article';
  const bodyCoverMeta = useMemo(() => extractCoverFromHtml(richHtml), [richHtml]);
  const coverPreviewUrl = resolvePreviewImage(
    featuredImage?.secureUrl,
    doc.coverImageUrl || bodyCoverMeta?.src
  );
  const bodyHasTldr = useMemo(() => BP_TLDR_SECTION_RE.test(richHtml), [richHtml]);
  const bodyHasFaq = useMemo(() => BP_FAQ_CONTAINER_RE.test(richHtml), [richHtml]);
  const bodyHasUnformattedFaq = useMemo(() => hasUnformattedFaqSection(richHtml), [richHtml]);
  const bodyFaqCount = useMemo(() => countBodyFaqs(richHtml), [richHtml]);
  const metrics = useMemo(() => countEditorialWordMetrics(doc, richHtml), [doc, richHtml]);

  const tocPreview = useMemo(() => {
    const matches = Array.from(richHtml.matchAll(/<h2(\b[^>]*)>([\s\S]*?)<\/h2>/gi));
    const items: Array<{ num: string; label: string; id: string }> = [];
    for (const m of matches) {
      const attrs = m[1] || '';
      if (
        /\bbp-tldr-title\b/i.test(attrs) ||
        /\bid\s*=\s*(?:"key-takeaways-heading"|'key-takeaways-heading')/i.test(attrs)
      ) {
        continue;
      }
      const label = (m[2] || '').replace(/<[^>]+>/g, '').trim();
      if (!label) continue;
      items.push({
        num: String(items.length + 1).padStart(2, '0'),
        label,
        id: `h2-${items.length + 1}`,
      });
    }
    return items;
  }, [richHtml]);

  const readinessChecks = useMemo(
    () => [
      { label: 'Headline & Lead', ok: title.trim().length >= 5 && (doc.lead.trim().length >= 20 || excerpt.trim().length >= 20) },
      { label: 'Cover photo + Alt text', ok: Boolean(coverPreviewUrl) && Boolean(doc.coverAlt.trim() || featuredImage?.altText || bodyCoverMeta?.alt) },
      { label: 'Key Takeaways (TL;DR) in body', ok: bodyHasTldr },
      { label: 'Article content (2+ H2 or 200+ words)', ok: tocPreview.length >= 2 || metrics.words >= 200 },
      { label: 'Author profile & bio', ok: Boolean(doc.author.name.trim() && doc.author.bio.trim()) },
      { label: 'SEO title & description', ok: Boolean((metaTitle || title).trim() && (metaDescription || excerpt).trim()) },
    ],
    [title, doc, excerpt, coverPreviewUrl, featuredImage, bodyCoverMeta, bodyHasTldr, tocPreview.length, metrics.words, metaTitle, metaDescription]
  );
  const readinessScore = Math.round(
    (readinessChecks.filter((c) => c.ok).length / readinessChecks.length) * 100
  );

  const navItems = useMemo(
    (): Array<{ key: StudioTabKey; label: string; count: string; icon: ReactNode }> => [
      {
        key: 'hero',
        label: 'Hero & Basics',
        count: title.trim() ? '✓' : '—',
        icon: <BookOpen size={15} />,
      },
      {
        key: 'sections',
        label: 'Main Article Body',
        count: tocPreview.length > 0 ? String(tocPreview.length) : coverPreviewUrl || bodyHasTldr ? '✓' : '—',
        icon: <FileText size={15} />,
      },
      {
        key: 'author',
        label: 'Author & Bio',
        count: doc.author.name.trim() ? '✓' : '—',
        icon: <UserCheck size={15} />,
      },
      {
        key: 'sidebar',
        label: 'Sidebar & Related',
        count: String(doc.relatedGuides.length),
        icon: <Link2 size={15} />,
      },
      {
        key: 'seo',
        label: 'SEO & Schema',
        count: metaTitle.trim() ? '✓' : '—',
        icon: <Search size={15} />,
      },
    ],
    [coverPreviewUrl, bodyHasTldr, title, doc, tocPreview.length, metaTitle]
  );

  function patchDoc(patch: Partial<BlogEditorialDocument>) {
    setDoc((prev) => ({ ...prev, ...patch }));
  }

  function handleInsertTldrIntoBody() {
    if (BP_TLDR_SECTION_RE.test(richHtml)) return;
    const starterTldr = buildTldrSectionHtml('Key Takeaways', []);
    setRichHtml((prev) => insertTldrInHtml(prev, starterTldr));
  }

  function handleFaqQuickAction() {
    if (bodyHasUnformattedFaq) {
      setRichHtml((prev) => normalizeBodyFaqMarkup(prev));
      return;
    }
    if (bodyHasFaq) {
      setRichHtml((prev) => appendFaqItemToHtml(prev));
      return;
    }
    setRichHtml((prev) => [prev.trim(), buildStarterFaqSectionHtml()].filter(Boolean).join('\n'));
  }

  function handleMediaSelected(item: PickableMedia) {
    if (!mediaTarget) return;
    if (mediaTarget.kind === 'cover') {
      const nextAlt = doc.coverAlt || item.altText || item.title || title;
      setFeaturedImage(item);
      patchDoc({
        coverImageUrl: item.secureUrl,
        coverAlt: nextAlt,
      });
      setRichHtml((prev) => upsertCoverInHtml(prev, item.secureUrl, nextAlt));
    } else if (mediaTarget.kind === 'inline-richtext') {
      setInlineInsert({ url: item.secureUrl, alt: item.altText || item.title || 'Travel photo', nonce: Date.now() });
    } else if (mediaTarget.kind === 'inline-pair-1') {
      setMediaTarget({
        kind: 'inline-pair-2',
        first: { url: item.secureUrl, alt: item.altText || item.title || 'Travel photo' },
      });
      return;
    } else if (mediaTarget.kind === 'inline-pair-2') {
      setInlinePairInsert({
        images: [
          mediaTarget.first,
          { url: item.secureUrl, alt: item.altText || item.title || 'Travel photo' },
        ],
        nonce: Date.now(),
      });
    } else if (mediaTarget.kind === 'author-avatar') {
      patchDoc({ author: { ...doc.author, avatar: item.secureUrl } });
    } else if (mediaTarget.kind === 'related') {
      const idx = mediaTarget.index;
      setDoc((prev) => ({
        ...prev,
        relatedGuides: prev.relatedGuides.map((g, i) =>
          i === idx
            ? { ...g, image: item.secureUrl, alt: g.alt || item.altText || g.title }
            : g
        ),
      }));
    }
    setMediaTarget(null);
  }

  async function handleQuickAddCategory() {
    const trimmed = newCatName.trim();
    if (trimmed.length < 2) return;
    setAddingCat(true);
    try {
      const created = await onCreateCategory(trimmed);
      if (created) {
        setCategoryId(created.id);
        setNewCatName('');
      }
    } finally {
      setAddingCat(false);
    }
  }

  async function handleQuickAddTag() {
    const trimmed = newTagName.trim();
    if (trimmed.length < 2) return;
    setAddingTag(true);
    try {
      const created = await onCreateTag(trimmed);
      if (created) {
        setSelectedTagIds((prev) => (prev.includes(created.id) ? prev : [...prev, created.id]));
        setNewTagName('');
      }
    } finally {
      setAddingTag(false);
    }
  }

  async function submitForm(publishImmediately: boolean) {
    const finalSlug = (slug.trim() || slugifyText(title)) || undefined;
    const cleanedRichHtml = normalizeBodyFaqMarkup(normalizeBodyImageMarkup(richHtml));
    if (cleanedRichHtml !== richHtml) {
      setRichHtml(cleanedRichHtml);
    }
    const extractedCover = extractCoverFromHtml(cleanedRichHtml);
    const normalizedDoc: BlogEditorialDocument = {
      ...doc,
      schemaVersion: 2,
      postType: effectivePostType,
      editorMode: 'richtext',
      intro: [],
      coverImageUrl: featuredImage?.secureUrl || doc.coverImageUrl || extractedCover?.src || '',
      coverAlt: doc.coverAlt || extractedCover?.alt || featuredImage?.altText || '',
      keyTakeaways: {
        enabled: false,
        title: doc.keyTakeaways.title || 'Key Takeaways',
        items: [],
      },
      isoDate: doc.isoDate || formatIsoDateOnly(new Date()),
      updatedDate: doc.updatedDate || formatReadableDate(doc.isoDate || new Date()),
      sections: [],
    };

    const targetStatus = publishImmediately ? 'PUBLISHED' : status;
    const scheduledAtIso =
      targetStatus === 'SCHEDULED' && scheduledLocal ? new Date(scheduledLocal).toISOString() : null;

    const payload: Record<string, unknown> = {
      title: title.trim(),
      slug: finalSlug,
      categoryId: categoryId || null,
      excerpt: excerpt.trim() || normalizedDoc.lead.replace(/<[^>]+>/g, '').slice(0, 260) || null,
      contentJson: normalizedDoc,
      contentHtml: cleanedRichHtml,
      featuredImageId: featuredImage?.id || null,
      tagIds: selectedTagIds,
      isFeatured,
      status: targetStatus,
      scheduledAt: scheduledAtIso,
      seo: {
        metaTitle: metaTitle.trim() || null,
        metaDescription: metaDescription.trim() || null,
        canonicalUrl: canonicalUrl.trim() || null,
        robotsDirective: robotsDirective.trim() || null,
        ogTitle: ogTitle.trim() || null,
        ogDescription: ogDescription.trim() || null,
        includeInSitemap,
      },
    };

    await onSave(payload, publishImmediately);
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    void submitForm(false);
  }

  const authorAvatarPreview = resolvePreviewImage(doc.author.avatar, 'images/team/lal-gurung.avif');

  const statusTone =
    status === 'PUBLISHED'
      ? { color: '#6ee7b7', borderColor: 'rgba(110, 231, 183, 0.3)', background: 'rgba(16, 185, 129, 0.16)' }
      : status === 'SCHEDULED'
        ? { color: '#7dd3fc', borderColor: 'rgba(125, 211, 252, 0.35)', background: 'rgba(14, 165, 233, 0.18)' }
        : status === 'ARCHIVED'
          ? { color: '#cbd5e1', borderColor: 'rgba(203, 213, 225, 0.28)', background: 'rgba(148, 163, 184, 0.16)' }
          : { color: '#fcd34d', borderColor: 'rgba(252, 211, 77, 0.35)', background: 'rgba(245, 158, 11, 0.16)' };

  return (
    <form className="blog-studio" onSubmit={handleFormSubmit}>
      {/* Sticky Top Action Bar */}
      <div className="trek-studio-topbar blog-studio-topbar">
        <div className="blog-studio-topbar-heading">
          <button
            type="button"
            className="blog-studio-topbar-back"
            onClick={onCancel}
            title={isNews ? 'Back to News Dispatches' : 'Back to Blog Articles'}
          >
            <ArrowLeft size={14} />
            <span>Back</span>
          </button>
          <h1
            className="trek-studio-topbar-title"
            title={
              title.trim() ||
              (mode === 'create'
                ? isNews
                  ? 'New News Dispatch'
                  : 'New Blog Guide'
                : isNews
                  ? 'Edit News Dispatch'
                  : 'Edit Blog Guide')
            }
          >
            {title.trim() ||
              (mode === 'create'
                ? isNews
                  ? 'New News Dispatch'
                  : 'New Blog Guide'
                : isNews
                  ? 'Edit News Dispatch'
                  : 'Edit Blog Guide')}
          </h1>
          <span className="trek-studio-topbar-badge" style={statusTone}>
            {status}
          </span>
          <span
            className={`blog-studio-topbar-readiness${
              readinessScore >= 80 ? ' blog-studio-topbar-readiness--ready' : ''
            }`}
          >
            {readinessScore}% Ready · {metrics.words.toLocaleString()} words · {metrics.readTimeMin} min
          </span>
          <code className="blog-studio-topbar-slug" title={`/${urlPrefix}/${previewSlug}`}>
            /{urlPrefix}/{previewSlug}
          </code>
        </div>

        <div className="blog-studio-topbar-primary">
          {onRenderHtml && mode === 'edit' && (
            <button
              type="button"
              className="blog-studio-ghost-btn"
              onClick={onRenderHtml}
              title="Preview, copy, download, or write static blog HTML"
            >
              <Code2 size={13} />
              <span>HTML</span>
            </button>
          )}
          {mode === 'edit' && (
            <a
              href={`${SITE_BASE_URL}/${urlPrefix}/${previewSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="blog-studio-ghost-btn"
              title="Open live article"
            >
              <ExternalLink size={13} />
              <span>Live</span>
            </a>
          )}
          {onDelete && mode === 'edit' && (
            <button
              type="button"
              className="blog-studio-ghost-btn blog-studio-ghost-btn--danger"
              onClick={onDelete}
              disabled={saving}
              title="Delete article"
              aria-label="Delete article"
            >
              <Trash2 size={13} />
            </button>
          )}
          {mode === 'edit' && (onRenderHtml || onDelete) && (
            <span className="blog-studio-topbar-sep" aria-hidden="true" />
          )}
          <button type="submit" className="btn btn-secondary btn-sm" disabled={saving}>
            <Save size={13} />
            <span>{saving ? 'Saving…' : mode === 'create' ? 'Save Draft' : 'Save Changes'}</span>
          </button>
          {canPublish && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={saving}
              onClick={() => void submitForm(true)}
            >
              <Send size={13} />
              <span>{saving ? 'Publishing…' : 'Save & Publish'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Studio Body */}
      <div className="trek-studio-layout">
        {/* Left Section Navigator + Live TOC & Readiness */}
        <nav className="trek-studio-nav" aria-label="Blog studio sections">
          <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--nht-muted)', padding: '2px 8px 6px' }}>
            Article Structure
          </div>
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`trek-studio-nav-btn${activeTab === item.key ? ' active' : ''}`}
              onClick={() => setActiveTab(item.key)}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                {item.icon}
                <span>{item.label}</span>
              </span>
              <span className="trek-studio-nav-count">{item.count}</span>
            </button>
          ))}

          {/* Live Sticky TOC Preview */}
          <div className="blog-studio-nav-box">
            <div className="blog-studio-nav-box-title">On This Page (TOC)</div>
            {tocPreview.length === 0 ? (
              <div style={{ fontSize: '0.75rem', color: 'var(--nht-muted)' }}>
                Add Heading 2 (H2) sections in Article Content to populate the sticky Table of Contents.
              </div>
            ) : (
              <ol className="blog-studio-toc-mini">
                {tocPreview.map((t) => (
                  <li key={t.id}>
                    <span className="blog-studio-toc-num">{t.num}</span>
                    <span>{t.label}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          {/* Editorial Readiness Checklist */}
          <div className="blog-studio-nav-box">
            <div className="blog-studio-nav-box-title">Editorial Readiness ({readinessScore}%)</div>
            <ul className="blog-studio-readiness-list">
              {readinessChecks.map((c) => (
                <li key={c.label} className={c.ok ? 'is-ok' : ''}>
                  {c.ok ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
                  <span>{c.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* Active Section Editor */}
        <div className="blog-studio-main">
          {/* ================================================================
              1. HERO & BASICS
             ================================================================ */}
          {activeTab === 'hero' && (
            <section className="trek-studio-section">
              <div className="trek-studio-section-head">
                <div>
                  <h2 className="trek-studio-section-title">1. Editorial Hero &amp; Classification</h2>
                  <div className="trek-studio-accent-bar" />
                  <p className="trek-studio-section-sub">
                    Matches the light glacier-to-snow editorial hero band (<code>.bp-hero</code>) and featured card on <code>/blogs</code>. Manage Cover Photo, Intro, and Key Takeaways (TL;DR) inside <strong>Main Article Body</strong>.
                  </p>
                </div>
              </div>

              {/* Live Editorial Hero Preview */}
              <div className="blog-studio-hero-preview">
                <div className="blog-studio-hero-crumb">Home / Blog</div>
                <h3 className="blog-studio-hero-h1">
                  {title.trim() || 'Everest Base Camp vs. Annapurna Circuit: Which Trek Should You Choose?'}
                </h3>
                <p className="blog-studio-hero-lead">
                  {(doc.lead || excerpt || 'Your opening lead paragraph appears directly beneath the headline to hook readers and frame the decision.').replace(/<[^>]+>/g, '')}
                </p>
                <div className="blog-studio-hero-meta">
                  <div className="blog-studio-hero-byline">
                    {authorAvatarPreview && (
                      <img src={authorAvatarPreview} alt={doc.author.name} width={38} height={38} />
                    )}
                    <div>
                      <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b', fontWeight: 700 }}>Written by</div>
                      <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#071d36' }}>{doc.author.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{doc.author.role}</div>
                    </div>
                  </div>
                  <div className="blog-studio-hero-pills">
                    <span className="blog-studio-signal">Last updated: {doc.updatedDate || formatReadableDate()}</span>
                    <span className="blog-studio-signal blog-studio-signal--time">
                      {doc.readTimeOverride.trim() || `${metrics.readTimeMin} min read`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="bs-title">Article Headline (H1) *</label>
                  <input
                    id="bs-title"
                    required
                    minLength={3}
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (mode === 'create' && !showSlugEdit) {
                        setSlug(slugifyText(e.target.value));
                      }
                    }}
                    placeholder="Everest Base Camp vs. Annapurna Circuit: Which Trek Should You Choose?"
                  />
                  <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)', marginTop: 4 }}>
                    URL: <code>/{urlPrefix}/{previewSlug}</code>{' '}
                    <button
                      type="button"
                      style={{ background: 'none', border: 'none', color: '#059669', cursor: 'pointer', padding: 0, fontWeight: 600 }}
                      onClick={() => setShowSlugEdit((v) => !v)}
                    >
                      {showSlugEdit ? 'Hide' : 'Edit link'}
                    </button>
                  </div>
                </div>

                {showSlugEdit && (
                  <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="bs-slug">Custom URL Slug</label>
                    <input
                      id="bs-slug"
                      value={slug}
                      onChange={(e) => setSlug(slugifyText(e.target.value))}
                      placeholder="everest-base-camp-vs-annapurna-circuit"
                    />
                  </div>
                )}

                <div className="form-field">
                  <label htmlFor="bs-status">Publication Status</label>
                  <select
                    id="bs-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED')}
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>

                {status === 'SCHEDULED' && (
                  <div className="form-field">
                    <label htmlFor="bs-scheduled">Publish Date &amp; Time *</label>
                    <input
                      id="bs-scheduled"
                      type="datetime-local"
                      required
                      value={scheduledLocal}
                      onChange={(e) => setScheduledLocal(e.target.value)}
                    />
                  </div>
                )}

                <div className="form-field">
                  <label htmlFor="bs-updated-date">Display "Last Updated" Label</label>
                  <input
                    id="bs-updated-date"
                    value={doc.updatedDate}
                    onChange={(e) => patchDoc({ updatedDate: e.target.value })}
                    placeholder="24 December 2026"
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="bs-iso-date">Schema Publish/Modified Date (ISO)</label>
                  <input
                    id="bs-iso-date"
                    type="date"
                    value={doc.isoDate}
                    onChange={(e) =>
                      patchDoc({
                        isoDate: e.target.value,
                        updatedDate: formatReadableDate(e.target.value) || doc.updatedDate,
                      })
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="bs-readtime">Read Time Label (optional override)</label>
                  <input
                    id="bs-readtime"
                    value={doc.readTimeOverride}
                    onChange={(e) => patchDoc({ readTimeOverride: e.target.value })}
                    placeholder={`Auto: ${metrics.readTimeMin} min read`}
                  />
                </div>

                <div className="form-field" style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <label className="blog-studio-featured-toggle">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                    />
                    <Star size={15} fill={isFeatured ? '#f59e0b' : 'none'} color={isFeatured ? '#d97706' : '#64748b'} />
                    <span>Feature in Top Guide Banner on /blogs</span>
                  </label>
                </div>
              </div>

              {/* Category + Inline Quick Add */}
              <div className="cms-form-grid" style={{ marginTop: 6 }}>
                <div className="form-field">
                  <label htmlFor="bs-cat">Category</label>
                  <select id="bs-cat" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                    <option value="">Uncategorized</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="bs-new-cat">Or Add New Category</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      id="bs-new-cat"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="e.g. Route Comparison"
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={addingCat || newCatName.trim().length < 2}
                      onClick={() => void handleQuickAddCategory()}
                    >
                      <Plus size={14} /> Add
                    </button>
                  </div>
                </div>
              </div>

              {/* Tags Picker + Quick Add */}
              <div className="form-field">
                <label>Article Tags</label>
                <div className="blog-studio-tag-row">
                  {tags.map((t) => {
                    const active = selectedTagIds.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        className={`blog-studio-tag-chip${active ? ' is-active' : ''}`}
                        onClick={() =>
                          setSelectedTagIds((prev) =>
                            prev.includes(t.id) ? prev.filter((id) => id !== t.id) : [...prev, t.id]
                          )
                        }
                      >
                        <Tag size={12} />
                        <span>{t.name}</span>
                        {active && <Check size={12} />}
                      </button>
                    );
                  })}
                  <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                    <input
                      value={newTagName}
                      onChange={(e) => setNewTagName(e.target.value)}
                      placeholder="New tag…"
                      style={{ width: 130, padding: '5px 9px', fontSize: '0.8rem' }}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={addingTag || newTagName.trim().length < 2}
                      onClick={() => void handleQuickAddTag()}
                    >
                      <Plus size={13} /> Tag
                    </button>
                  </div>
                </div>
              </div>

              {/* Hero Lead + Card Summary */}
              <div className="form-field">
                <label htmlFor="bs-lead">Hero Lead Paragraph (shown in the top hero band)</label>
                <RichTextarea
                  id="bs-lead"
                  rows={3}
                  value={doc.lead}
                  onChange={(e) => patchDoc({ lead: e.target.value })}
                  placeholder="Direct, authoritative opening paragraph framing who this guide is for and what decision it helps solve..."
                />
              </div>

              <div className="form-field">
                <label htmlFor="bs-excerpt">Card Short Summary (shown on /blogs listing cards)</label>
                <input
                  id="bs-excerpt"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="One or two concise sentences summarizing the guide for the /blogs grid..."
                />
              </div>
            </section>
          )}

          {/* ================================================================
              2. MAIN ARTICLE BODY (INTRO + COVER + TL;DR + RICH TEXT)
             ================================================================ */}
          {activeTab === 'sections' && (
            <section className="trek-studio-section">
              <div className="trek-studio-section-head">
                <div>
                  <h2 className="trek-studio-section-title">2. Main Article Body (Intro, Cover, TL;DR &amp; Content)</h2>
                  <div className="trek-studio-accent-bar" />
                  <p className="trek-studio-section-sub">
                    Manage your <strong>Cover Photo</strong>, <strong>Intro</strong>, <strong>Key Takeaways (TL;DR)</strong>, and article sections together in one place. Every <strong>Heading 2 (H2)</strong> section automatically populates the sticky left <strong>On This Page</strong> Table of Contents.
                  </p>
                </div>
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Main Article Body (Rich Text)</label>

                {/* Quick Intro + Cover + TL;DR Controls */}
                <div className="blog-studio-body-blocks-bar">
                  <div className="blog-studio-body-blocks-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setMediaTarget({ kind: 'cover' })}
                    >
                      <ImagePlus size={14} /> {coverPreviewUrl ? 'Change Cover Photo' : 'Add Cover Photo'}
                    </button>
                    {coverPreviewUrl && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setFeaturedImage(null);
                          patchDoc({ coverImageUrl: '' });
                          setRichHtml((prev) => removeCoverFromHtml(prev));
                        }}
                      >
                        Remove Cover
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={bodyHasTldr}
                      onClick={handleInsertTldrIntoBody}
                      title={bodyHasTldr ? 'Key Takeaways box is already in Main Article Body' : 'Insert Key Takeaways (TL;DR) box into Main Article Body'}
                    >
                      <ListChecks size={14} /> {bodyHasTldr ? 'Key Takeaways (TL;DR) in Body ✓' : 'Insert Key Takeaways (TL;DR)'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setMediaTarget({ kind: 'inline-pair-1' })}
                      title="Pick 2 photos to insert in a clean side-by-side comparison grid"
                    >
                      <Columns2 size={14} /> Insert 2-Photo Grid
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={handleFaqQuickAction}
                      title={
                        bodyHasUnformattedFaq
                          ? 'Convert your FAQ heading and questions into the styled accordion design'
                          : bodyHasFaq
                            ? 'Append a new question & answer card to the FAQ accordion'
                            : 'Insert a styled FAQ accordion section (generates FAQPage SEO schema)'
                      }
                    >
                      <HelpCircle size={14} />{' '}
                      {bodyHasUnformattedFaq
                        ? 'Format FAQs as Accordion'
                        : bodyHasFaq
                          ? `+ Add FAQ Question (${bodyFaqCount})`
                          : 'Insert FAQ Accordion'}
                    </button>
                  </div>
                  <div className="blog-studio-body-cover-alt">
                    <input
                      style={{ flex: '1 1 240px' }}
                      value={doc.coverImageUrl}
                      onChange={(e) => {
                        const val = e.target.value;
                        patchDoc({ coverImageUrl: val });
                        if (val.trim()) {
                          setRichHtml((prev) => upsertCoverInHtml(prev, val, doc.coverAlt || title));
                        }
                      }}
                      placeholder="Cover image URL or static path (e.g. images/treks/everest-base-camp/...)"
                    />
                    <input
                      style={{ flex: '1 1 240px' }}
                      value={doc.coverAlt}
                      onChange={(e) => {
                        const nextAlt = e.target.value;
                        patchDoc({ coverAlt: nextAlt });
                        if (coverPreviewUrl) {
                          setRichHtml((prev) => upsertCoverInHtml(prev, coverPreviewUrl, nextAlt));
                        }
                      }}
                      placeholder="Cover photo alt text (for SEO & /blogs card)"
                    />
                  </div>
                </div>

                <div className="region-studio-linked-strip" style={{ background: '#eff6ff', borderColor: '#bfdbfe', color: '#1e40af' }}>
                  <span>
                    <strong>Tip:</strong> Cover photo (<code>.bp-cover</code>), opening intro paragraph(s), and Key Takeaways (<code>.bp-tldr</code>) all live directly inside Main Article Body. Use <strong>Heading 2 (H2)</strong> for main sections (auto-builds the left Table of Contents) and <strong>Heading 3 (H3)</strong> for subheadings.
                  </span>
                </div>

                <RichTextEditor
                  value={richHtml}
                  onChange={setRichHtml}
                  minHeight={480}
                  placeholder="Add your cover photo, opening intro paragraph(s), Key Takeaways (TL;DR), and full Himalayan travel guide here…"
                  onInsertImageRequest={() => setMediaTarget({ kind: 'inline-richtext' })}
                  onInsertImagePairRequest={() => setMediaTarget({ kind: 'inline-pair-1' })}
                  externalImageInsert={inlineInsert}
                  externalImagePairInsert={inlinePairInsert}
                />
              </div>
            </section>
          )}

          {/* ================================================================
              3. AUTHOR & CREDIBILITY CARD
             ================================================================ */}
          {activeTab === 'author' && (
            <section className="trek-studio-section">
              <div className="trek-studio-section-head">
                <div>
                  <h2 className="trek-studio-section-title">3. Verified Local Guide Byline &amp; Author Bio Card</h2>
                  <div className="trek-studio-accent-bar" />
                  <p className="trek-studio-section-sub">
                    Powers the hero byline, end-of-article E-E-A-T Author Bio Card (<code>.bp-author-card</code>), and <code>Person</code> JSON-LD author schema.
                  </p>
                </div>
              </div>

              {/* 1-Click Team Author Presets */}
              <div className="form-field">
                <label>Quick-Load Team Author Preset</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {TEAM_AUTHOR_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className={`btn btn-sm ${doc.author.name === preset.profile.name ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() =>
                        patchDoc({
                          author: {
                            ...preset.profile,
                            credentials: [...preset.profile.credentials],
                          },
                        })
                      }
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Author Bio Card Preview */}
              <div className="blog-studio-author-preview">
                <div className="blog-studio-author-avatar-wrap">
                  {authorAvatarPreview && (
                    <img src={authorAvatarPreview} alt={doc.author.name} width={72} height={72} />
                  )}
                  <span className="blog-studio-author-dot"><Check size={12} /></span>
                </div>
                <div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#047857' }}>Written by</span>
                    {doc.author.badge && (
                      <span className="nht-sec-type-badge">{doc.author.badge}</span>
                    )}
                  </div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#071d36', marginTop: 2 }}>{doc.author.name}</div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b', marginBottom: 8 }}>{doc.author.role}</div>
                  {doc.author.credentials.filter((c) => c.trim()).length > 0 && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                      {doc.author.credentials
                        .filter((c) => c.trim())
                        .map((cred, idx) => (
                          <span key={idx} className="blog-studio-cred-pill">{cred}</span>
                        ))}
                    </div>
                  )}
                  <p style={{ margin: 0, fontSize: '0.86rem', color: '#334155', lineHeight: 1.55 }}>{doc.author.bio}</p>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Full Name *</label>
                  <input
                    value={doc.author.name}
                    onChange={(e) => patchDoc({ author: { ...doc.author, name: e.target.value } })}
                  />
                </div>
                <div className="form-field">
                  <label>Short Name (for "Read X's full profile →")</label>
                  <input
                    value={doc.author.shortName}
                    onChange={(e) => patchDoc({ author: { ...doc.author, shortName: e.target.value } })}
                  />
                </div>
                <div className="form-field">
                  <label>Role / Title</label>
                  <input
                    value={doc.author.role}
                    onChange={(e) => patchDoc({ author: { ...doc.author, role: e.target.value } })}
                  />
                </div>
                <div className="form-field">
                  <label>Verified License Badge</label>
                  <input
                    value={doc.author.badge}
                    onChange={(e) => patchDoc({ author: { ...doc.author, badge: e.target.value } })}
                    placeholder="NATHM Licensed Guide"
                  />
                </div>
                <div className="form-field">
                  <label>Team Profile Link</label>
                  <input
                    value={doc.author.profileUrl}
                    onChange={(e) => patchDoc({ author: { ...doc.author, profileUrl: e.target.value } })}
                    placeholder="../team/lal-gurung"
                  />
                </div>
                <div className="form-field">
                  <label>Author Avatar Photo</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      style={{ flex: 1 }}
                      value={doc.author.avatar}
                      onChange={(e) => patchDoc({ author: { ...doc.author, avatar: e.target.value } })}
                      placeholder="images/team/lal-gurung.avif"
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setMediaTarget({ kind: 'author-avatar' })}
                    >
                      <ImagePlus size={14} /> Pick
                    </button>
                  </div>
                </div>
              </div>

              <div className="form-field">
                <label>Credential Pills</label>
                {doc.author.credentials.map((cred, idx) => (
                  <div key={idx} className="region-studio-list-row">
                    <input
                      value={cred}
                      onChange={(e) =>
                        patchDoc({
                          author: {
                            ...doc.author,
                            credentials: doc.author.credentials.map((c, i) => (i === idx ? e.target.value : c)),
                          },
                        })
                      }
                      placeholder="e.g. 20+ Years Experience"
                    />
                    <button
                      type="button"
                      className="region-studio-icon-btn region-studio-icon-btn--danger"
                      onClick={() =>
                        patchDoc({
                          author: {
                            ...doc.author,
                            credentials: doc.author.credentials.filter((_, i) => i !== idx),
                          },
                        })
                      }
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    patchDoc({ author: { ...doc.author, credentials: [...doc.author.credentials, ''] } })
                  }
                >
                  <Plus size={13} /> Add Credential Pill
                </button>
              </div>

              <div className="form-field">
                <label>Author Bio</label>
                <RichTextarea
                  rows={3}
                  value={doc.author.bio}
                  onChange={(e) => patchDoc({ author: { ...doc.author, bio: e.target.value } })}
                />
              </div>
            </section>
          )}

          {/* ================================================================
              4. STICKY RIGHT SIDEBAR CTA & RELATED GUIDES STRIP
             ================================================================ */}
          {activeTab === 'sidebar' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <section className="trek-studio-section">
                <div className="trek-studio-section-head">
                  <div>
                    <h2 className="trek-studio-section-title">4A. Sticky Right Conversion Sidebar</h2>
                    <div className="trek-studio-accent-bar" />
                    <p className="trek-studio-section-sub">
                      Dark navy sticky advisor card (<code>.bp-audit-cta</code>) that follows readers down the right column on desktop.
                    </p>
                  </div>
                  <label className={`region-studio-visibility-toggle${!doc.sidebarCta.enabled ? ' is-hidden' : ''}`}>
                    <input
                      type="checkbox"
                      checked={doc.sidebarCta.enabled}
                      onChange={(e) =>
                        patchDoc({ sidebarCta: { ...doc.sidebarCta, enabled: e.target.checked } })
                      }
                    />
                    <span>{doc.sidebarCta.enabled ? 'Visible' : 'Hidden'}</span>
                  </label>
                </div>

                {doc.sidebarCta.enabled && (
                  <div className="blog-studio-sidebar-split">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div className="cms-form-grid">
                        <div className="form-field" style={{ marginBottom: 4 }}>
                          <label>Eyebrow Badge</label>
                          <input
                            value={doc.sidebarCta.badge}
                            onChange={(e) => patchDoc({ sidebarCta: { ...doc.sidebarCta, badge: e.target.value } })}
                          />
                        </div>
                        <div className="form-field" style={{ marginBottom: 4 }}>
                          <label>Trust Footnote</label>
                          <input
                            value={doc.sidebarCta.trustNote}
                            onChange={(e) => patchDoc({ sidebarCta: { ...doc.sidebarCta, trustNote: e.target.value } })}
                          />
                        </div>
                      </div>
                      <div className="form-field" style={{ marginBottom: 4 }}>
                        <label>Sidebar Heading</label>
                        <input
                          value={doc.sidebarCta.heading}
                          onChange={(e) => patchDoc({ sidebarCta: { ...doc.sidebarCta, heading: e.target.value } })}
                        />
                      </div>
                      <div className="form-field" style={{ marginBottom: 4 }}>
                        <label>Description</label>
                        <RichTextarea
                          rows={2}
                          value={doc.sidebarCta.description}
                          onChange={(e) =>
                            patchDoc({ sidebarCta: { ...doc.sidebarCta, description: e.target.value } })
                          }
                        />
                      </div>
                      <div className="cms-form-grid">
                        <div className="form-field" style={{ marginBottom: 4 }}>
                          <label>CTA Button Label</label>
                          <input
                            value={doc.sidebarCta.buttonLabel}
                            onChange={(e) =>
                              patchDoc({ sidebarCta: { ...doc.sidebarCta, buttonLabel: e.target.value } })
                            }
                          />
                        </div>
                        <div className="form-field" style={{ marginBottom: 4 }}>
                          <label>CTA Link</label>
                          <input
                            value={doc.sidebarCta.buttonHref}
                            onChange={(e) =>
                              patchDoc({ sidebarCta: { ...doc.sidebarCta, buttonHref: e.target.value } })
                            }
                          />
                        </div>
                      </div>
                      <div className="form-field" style={{ marginBottom: 0 }}>
                        <label>Value Bullets</label>
                        {doc.sidebarCta.bullets.map((b, idx) => (
                          <div key={idx} className="region-studio-list-row">
                            <input
                              value={b}
                              onChange={(e) =>
                                patchDoc({
                                  sidebarCta: {
                                    ...doc.sidebarCta,
                                    bullets: doc.sidebarCta.bullets.map((x, i) => (i === idx ? e.target.value : x)),
                                  },
                                })
                              }
                            />
                            <button
                              type="button"
                              className="region-studio-icon-btn region-studio-icon-btn--danger"
                              onClick={() =>
                                patchDoc({
                                  sidebarCta: {
                                    ...doc.sidebarCta,
                                    bullets: doc.sidebarCta.bullets.filter((_, i) => i !== idx),
                                  },
                                })
                              }
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() =>
                            patchDoc({
                              sidebarCta: { ...doc.sidebarCta, bullets: [...doc.sidebarCta.bullets, ''] },
                            })
                          }
                        >
                          <Plus size={12} /> Add Bullet
                        </button>
                      </div>
                    </div>

                    {/* Live Sidebar CTA Preview */}
                    <div className="blog-studio-cta-preview">
                      <span className="blog-studio-cta-badge">{doc.sidebarCta.badge || 'Ask a Local Guide'}</span>
                      <h4>{doc.sidebarCta.heading || 'Need Help Planning Your Nepal Trek?'}</h4>
                      <p>{doc.sidebarCta.description}</p>
                      <ul>
                        {doc.sidebarCta.bullets.filter((b) => b.trim()).map((b, idx) => (
                          <li key={idx}>✓ {b}</li>
                        ))}
                      </ul>
                      <div className="blog-studio-cta-btn">{doc.sidebarCta.buttonLabel || 'Get Free Trek Advice →'}</div>
                      <div className="blog-studio-cta-trust">{doc.sidebarCta.trustNote}</div>
                    </div>
                  </div>
                )}
              </section>

              {/* 4B. Related Guides Strip */}
              <section className="trek-studio-section">
                <div className="trek-studio-section-head">
                  <div>
                    <h2 className="trek-studio-section-title">4B. Related Himalayan Guides Strip</h2>
                    <div className="trek-studio-accent-bar" />
                    <p className="trek-studio-section-sub">
                      3-column "Keep Reading" strip (<code>.bp-related-section</code>) at the bottom of the guide. Mix static travel resources and CMS blog posts.
                    </p>
                  </div>
                </div>

                {/* Quick-add from Site Guides or CMS Posts */}
                <div className="nht-add-sec-bar" style={{ marginBottom: 14 }}>
                  <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--nht-navy)' }}>
                    Quick-add guide:
                  </span>
                  {STATIC_RELATED_GUIDE_PRESETS.map((preset) => (
                    <button
                      key={preset.href}
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        patchDoc({ relatedGuides: [...doc.relatedGuides, { ...preset }] })
                      }
                    >
                      + {preset.category}
                    </button>
                  ))}
                  {otherPosts.length > 0 && (
                    <select
                      value=""
                      style={{ width: 220, padding: '5px 8px', fontSize: '0.8rem' }}
                      onChange={(e) => {
                        const found = otherPosts.find((p) => p.id === e.target.value);
                        if (!found) return;
                        const card: BlogRelatedGuideCard = {
                          category: found.category?.name || 'Travel Guide',
                          title: found.title,
                          description: found.excerpt || '',
                          image: found.featuredImage?.secureUrl || 'images/himalayan-bg.jpg',
                          alt: found.featuredImage?.altText || found.title,
                          href: `../${urlPrefix}/${found.slug}`,
                        };
                        patchDoc({ relatedGuides: [...doc.relatedGuides, card] });
                      }}
                    >
                      <option value="">+ Link a CMS blog post…</option>
                      {otherPosts.map((p) => (
                        <option key={p.id} value={p.id}>{p.title}</option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="region-studio-cards-grid">
                  {doc.relatedGuides.map((card, idx) => {
                    const thumb = resolvePreviewImage(card.image);
                    return (
                      <div key={idx} className="region-studio-card-item">
                        <div className="region-studio-card-thumb" style={{ height: 120 }}>
                          {thumb && <img src={thumb} alt={card.alt || card.title} />}
                          <span className="region-studio-card-thumb-pill">{card.category || 'Guide'}</span>
                        </div>
                        <div className="region-studio-card-body">
                          <input
                            value={card.category}
                            onChange={(e) =>
                              patchDoc({
                                relatedGuides: doc.relatedGuides.map((g, i) =>
                                  i === idx ? { ...g, category: e.target.value } : g
                                ),
                              })
                            }
                            placeholder="Category (e.g. Gear & Packing)"
                          />
                          <input
                            value={card.title}
                            onChange={(e) =>
                              patchDoc({
                                relatedGuides: doc.relatedGuides.map((g, i) =>
                                  i === idx ? { ...g, title: e.target.value } : g
                                ),
                              })
                            }
                            placeholder="Guide title"
                          />
                          <RichTextarea
                            rows={2}
                            value={card.description}
                            onChange={(e) =>
                              patchDoc({
                                relatedGuides: doc.relatedGuides.map((g, i) =>
                                  i === idx ? { ...g, description: e.target.value } : g
                                ),
                              })
                            }
                            placeholder="Short card description…"
                          />
                          <input
                            value={card.href}
                            onChange={(e) =>
                              patchDoc({
                                relatedGuides: doc.relatedGuides.map((g, i) =>
                                  i === idx ? { ...g, href: e.target.value } : g
                                ),
                              })
                            }
                            placeholder="../equipment-checklist or ../blog/slug"
                          />
                          <div style={{ display: 'flex', gap: 6 }}>
                            <input
                              style={{ flex: 1 }}
                              value={card.image}
                              onChange={(e) =>
                                patchDoc({
                                  relatedGuides: doc.relatedGuides.map((g, i) =>
                                    i === idx ? { ...g, image: e.target.value } : g
                                  ),
                                })
                              }
                              placeholder="Image URL or path"
                            />
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setMediaTarget({ kind: 'related', index: idx })}
                            >
                              <ImagePlus size={13} />
                            </button>
                          </div>
                          <div className="region-studio-card-actions">
                            <div style={{ display: 'flex', gap: 4 }}>
                              <button
                                type="button"
                                className="region-studio-icon-btn"
                                disabled={idx === 0}
                                onClick={() =>
                                  patchDoc({ relatedGuides: moveItem(doc.relatedGuides, idx, idx - 1) })
                                }
                              >
                                <ArrowUp size={12} />
                              </button>
                              <button
                                type="button"
                                className="region-studio-icon-btn"
                                disabled={idx === doc.relatedGuides.length - 1}
                                onClick={() =>
                                  patchDoc({ relatedGuides: moveItem(doc.relatedGuides, idx, idx + 1) })
                                }
                              >
                                <ArrowDown size={12} />
                              </button>
                            </div>
                            <button
                              type="button"
                              className="region-studio-icon-btn region-studio-icon-btn--danger"
                              onClick={() =>
                                patchDoc({
                                  relatedGuides: doc.relatedGuides.filter((_, i) => i !== idx),
                                })
                              }
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ marginTop: 12 }}
                  onClick={() =>
                    patchDoc({
                      relatedGuides: [
                        ...doc.relatedGuides,
                        {
                          category: 'Travel Guide',
                          title: '',
                          description: '',
                          image: '',
                          alt: '',
                          href: '../blogs',
                        },
                      ],
                    })
                  }
                >
                  <Plus size={14} /> Add Custom Related Card
                </button>
              </section>
            </div>
          )}

          {/* ================================================================
              5. SEO, SOCIAL SHARING & STRUCTURED DATA
             ================================================================ */}
          {activeTab === 'seo' && (
            <section className="trek-studio-section">
              <div className="trek-studio-section-head">
                <div>
                  <h2 className="trek-studio-section-title">5. SEO, Open Graph &amp; Structured Data (JSON-LD)</h2>
                  <div className="trek-studio-accent-bar" />
                  <p className="trek-studio-section-sub">
                    Control Google SERP appearance, social share metadata, and automatic <code>BlogPosting</code> + <code>BreadcrumbList</code> schema.
                  </p>
                </div>
              </div>

              {/* Schema Status Badges */}
              <div className="blog-studio-schema-bar">
                <span className="blog-studio-schema-pill is-active">✓ BlogPosting JSON-LD</span>
                <span className="blog-studio-schema-pill is-active">✓ BreadcrumbList JSON-LD</span>
                <span className={`blog-studio-schema-pill${bodyFaqCount > 0 ? ' is-active' : ''}`}>
                  {bodyFaqCount > 0 ? `✓ FAQPage JSON-LD (${bodyFaqCount} FAQs)` : '○ FAQPage JSON-LD (add FAQs)'}
                </span>
              </div>

              {/* Live Google SERP Preview */}
              <div className="nht-google-preview" style={{ marginBottom: 18 }}>
                <div className="nht-google-url">
                  {canonicalUrl || `${SITE_BASE_URL}/${urlPrefix}/${previewSlug}`}
                </div>
                <div className="nht-google-title">
                  {metaTitle || (title ? `${title} — Namaste Hiking Trek` : 'Article Headline — Namaste Hiking Trek')}
                </div>
                <div className="nht-google-desc">
                  {metaDescription || excerpt || doc.lead.replace(/<[^>]+>/g, '').slice(0, 160) || 'Your meta description will appear here in Google search results.'}
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label htmlFor="bs-meta-title">
                    Google Title
                    <span className={`nht-char-meter${metaTitle.length > 60 ? ' warn' : ''}`}>
                      {metaTitle.length}/60
                    </span>
                  </label>
                  <input
                    id="bs-meta-title"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    placeholder={title ? `${title} — Namaste Hiking Trek` : 'Defaults to article headline'}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="bs-meta-desc">
                    Google Description
                    <span className={`nht-char-meter${metaDescription.length > 160 ? ' warn' : ''}`}>
                      {metaDescription.length}/160
                    </span>
                  </label>
                  <input
                    id="bs-meta-desc"
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    placeholder={excerpt || 'Concise 140–160 char search snippet'}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="bs-canonical">Canonical URL (optional)</label>
                  <input
                    id="bs-canonical"
                    value={canonicalUrl}
                    onChange={(e) => setCanonicalUrl(e.target.value)}
                    placeholder={`${SITE_BASE_URL}/${urlPrefix}/${previewSlug}`}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="bs-robots">Robots Directive</label>
                  <select
                    id="bs-robots"
                    value={robotsDirective}
                    onChange={(e) => setRobotsDirective(e.target.value)}
                  >
                    <option value="index, follow">index, follow (Recommended for live guides)</option>
                    <option value="noindex, follow">noindex, follow</option>
                    <option value="noindex, nofollow">noindex, nofollow</option>
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="bs-og-title">Social Share Title (OG / X)</label>
                  <input
                    id="bs-og-title"
                    value={ogTitle}
                    onChange={(e) => setOgTitle(e.target.value)}
                    placeholder={title || 'Defaults to article headline'}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="bs-og-desc">Social Share Description</label>
                  <input
                    id="bs-og-desc"
                    value={ogDescription}
                    onChange={(e) => setOgDescription(e.target.value)}
                    placeholder={metaDescription || excerpt || 'Defaults to Google description'}
                  />
                </div>
              </div>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.88rem', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={includeInSitemap}
                  onChange={(e) => setIncludeInSitemap(e.target.checked)}
                  style={{ width: 'auto' }}
                />
                Include this guide in XML sitemap
              </label>
            </section>
          )}
        </div>
      </div>

      {mediaTarget && (
        <MediaPickerModal
          title={
            mediaTarget.kind === 'cover'
              ? 'Choose Cover Photo'
              : mediaTarget.kind === 'inline-pair-1'
                ? 'Choose Photo 1 of 2 (Left)'
                : mediaTarget.kind === 'inline-pair-2'
                  ? 'Choose Photo 2 of 2 (Right)'
                  : mediaTarget.kind === 'author-avatar'
                    ? 'Choose Author Avatar'
                    : 'Choose Photo'
          }
          selectedId={mediaTarget.kind === 'cover' ? featuredImage?.id : null}
          onSelect={handleMediaSelected}
          onClose={() => setMediaTarget(null)}
        />
      )}
    </form>
  );
}
