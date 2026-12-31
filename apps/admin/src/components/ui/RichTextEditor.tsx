import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Box,
  ChevronDown,
  Code2,
  Columns2,
  FileText,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Minus,
  PaintBucket,
  Palette,
  PlaySquare,
  Quote,
  Redo2,
  RemoveFormatting,
  Scissors,
  Search,
  Strikethrough,
  Table,
  Trash2,
  Underline,
  Undo2,
  X,
} from 'lucide-react';
import { convertPlainTextToHtml, sanitizePastedHtml } from '../../lib/pasteSanitizer';
import { MediaPickerModal, PickableMedia } from './MediaPickerModal';

export interface ExternalImageInsertPayload {
  url: string;
  alt: string;
  nonce: number;
}

export interface ExternalImagePairInsertPayload {
  images: Array<{ url: string; alt: string }>;
  nonce: number;
}

export interface RichTextEditorProps {
  id?: string;
  value: string;
  onChange: (html: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  minHeight?: number;
  compact?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
  ariaLabel?: string;
  onInsertImageRequest?: () => void;
  onInsertImagePairRequest?: () => void;
  externalImageInsert?: ExternalImageInsertPayload | null;
  externalImagePairInsert?: ExternalImagePairInsertPayload | null;
}

export interface RichTextareaProps {
  id?: string;
  name?: string;
  value?: string | number | readonly string[];
  defaultValue?: string | number | readonly string[];
  onChange?: (e: { target: { value: string; name?: string }; currentTarget: { value: string; name?: string } }) => void;
  onBlur?: () => void;
  placeholder?: string;
  rows?: number;
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  maxLength?: number;
  minLength?: number;
  spellCheck?: boolean;
  'aria-label'?: string;
}

const TEXT_COLORS = [
  '#0f172a', '#334155', '#64748b', '#94a3b8', '#ffffff',
  '#047857', '#059669', '#0d9488', '#0284c7', '#1d4ed8',
  '#7c3aed', '#db2777', '#dc2626', '#ea580c', '#d97706',
  '#ca8a04', '#65a30d', '#111827',
];

const HIGHLIGHT_COLORS = [
  'transparent', '#fef08a', '#fde68a', '#fed7aa', '#fecaca', '#fbcfe8',
  '#ddd6fe', '#bfdbfe', '#bae6fd', '#a7f3d0', '#bbf7d0', '#e2e8f0',
];

const TABLE_PRESETS: Array<{ label: string; rows: number; cols: number }> = [
  { label: '2 × 2 Table', rows: 2, cols: 2 },
  { label: '3 × 3 Table', rows: 3, cols: 3 },
  { label: '4 × 3 Table', rows: 4, cols: 3 },
  { label: '4 × 4 Table', rows: 4, cols: 4 },
  { label: '5 × 4 Table', rows: 5, cols: 4 },
];

function estimateWordCount(html: string): number {
  const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!plain) return 0;
  return plain.split(' ').length;
}

function escapeAttr(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function valueToEditorHtml(val: string): string {
  if (!val) return '';
  if (/<[a-z][a-z0-9]*(?:\s[^>]*)?>/i.test(val)) return val;
  return val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>');
}

function normalizeEditorOutput(rawHtml: string): string {
  const trimmed = rawHtml.trim();
  if (!trimmed || trimmed === '<br>' || trimmed === '<p><br></p>' || trimmed === '<div><br></div>') {
    return '';
  }
  return rawHtml;
}

function buildFigureHtml(url: string, alt: string): string {
  return `<figure class="bp-figure"><img src="${escapeAttr(url)}" alt="${escapeAttr(alt || 'Article photo')}" loading="lazy" decoding="async" /></figure>`;
}

function buildFigurePairHtml(images: Array<{ url: string; alt: string }>): string {
  const figures = images.map((img) => buildFigureHtml(img.url, img.alt)).join('');
  return `<div class="bp-figure-pair">${figures}</div>`;
}

function buildVideoEmbedHtml(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const ytMatch =
    trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,})/) ||
    null;
  if (ytMatch) {
    const id = ytMatch[1];
    return `<div class="nht-video-embed" style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:10px;margin:12px 0;"><iframe src="https://www.youtube-nocookie.com/embed/${escapeAttr(id)}" title="Embedded video" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div><p><br></p>`;
  }

  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    const id = vimeoMatch[1];
    return `<div class="nht-video-embed" style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:10px;margin:12px 0;"><iframe src="https://player.vimeo.com/video/${escapeAttr(id)}" title="Embedded video" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allowfullscreen></iframe></div><p><br></p>`;
  }

  if (/^(https?:\/\/|\/).+\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
    return `<p><video src="${escapeAttr(trimmed)}" controls style="max-width:100%;border-radius:10px;"></video></p><p><br></p>`;
  }

  return null;
}

function buildTableHtml(rows: number, cols: number): string {
  const headerCells = Array.from({ length: cols }, (_, i) => `<th>Column ${i + 1}</th>`).join('');
  const bodyRows = Array.from({ length: Math.max(1, rows - 1) }, (_, r) => {
    const cells = Array.from({ length: cols }, (_, c) => `<td>${c === 0 ? `Row ${r + 1}` : 'Details'}</td>`).join('');
    return `<tr>${cells}</tr>`;
  }).join('');
  return `<table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table><p><br></p>`;
}

export function RichTextEditor({
  id,
  value,
  onChange,
  onBlur,
  placeholder = 'Start writing here…',
  minHeight = 260,
  compact = false,
  disabled = false,
  readOnly = false,
  className = '',
  ariaLabel,
  onInsertImageRequest,
  onInsertImagePairRequest,
  externalImageInsert,
  externalImagePairInsert,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const lastEmittedRef = useRef<string | null>(null);
  const [showSource, setShowSource] = useState(false);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [blockFormat, setBlockFormat] = useState('p');
  const [openMenu, setOpenMenu] = useState<'color' | 'highlight' | 'table' | null>(null);
  const [showFindBar, setShowFindBar] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');
  const [findStatus, setFindStatus] = useState('');
  const lastInsertedNonce = useRef<number>(0);
  const lastInsertedPairNonce = useRef<number>(0);

  // Selected image inspector state (for layout, framing & caption controls)
  const selectedImgRef = useRef<HTMLImageElement | null>(null);
  const [selectedImgState, setSelectedImgState] = useState<{
    layout: 'full' | 'pair' | 'natural' | 'cover';
    position: 'top' | 'center' | 'bottom';
    caption: string;
    canPairWithSibling: boolean;
  } | null>(null);

  const isEditable = !disabled && !readOnly;

  // Sync external value changes without disrupting cursor while typing
  useEffect(() => {
    if (showSource) return;
    const el = editorRef.current;
    if (!el) return;
    const safeVal = value ?? '';
    if (lastEmittedRef.current === safeVal) {
      return;
    }
    const nextHtml = valueToEditorHtml(safeVal);
    if (el.innerHTML !== nextHtml) {
      el.innerHTML = nextHtml;
    }
    lastEmittedRef.current = safeVal;
  }, [value, showSource]);

  // Close popovers on outside click and Escape exits fullscreen
  useEffect(() => {
    if (!openMenu && !isFullscreen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (openMenu) setOpenMenu(null);
        else if (isFullscreen) setIsFullscreen(false);
      }
    };
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (openMenu && target && !target.closest('.nht-rte-popover-wrap')) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClick);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClick);
    };
  }, [openMenu, isFullscreen]);

  function emitChange(nextHtml: string) {
    const normalized = normalizeEditorOutput(nextHtml);
    lastEmittedRef.current = normalized;
    onChange(normalized);
  }

  function detectBlockFormat() {
    const el = editorRef.current;
    if (!el) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    let node: Node | null = sel.anchorNode;
    while (node && node !== el) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const tag = (node as HTMLElement).tagName.toLowerCase();
        if (['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'pre'].includes(tag)) {
          setBlockFormat(tag);
          return;
        }
      }
      node = node.parentNode;
    }
    setBlockFormat('p');
  }

  function saveSelection() {
    const el = editorRef.current;
    if (!el) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (el.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
      detectBlockFormat();
    }
  }

  function restoreSelection() {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (sel && savedRangeRef.current && el.contains(savedRangeRef.current.commonAncestorContainer)) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  }

  function insertBlockHtmlSafely(blockHtml: string, autoPairWithPrevFigure = false) {
    const el = editorRef.current;
    if (!el || !blockHtml || !isEditable) return;
    el.focus();

    const sel = window.getSelection();
    let range: Range | null = null;
    if (savedRangeRef.current && el.contains(savedRangeRef.current.commonAncestorContainer)) {
      range = savedRangeRef.current.cloneRange();
    } else if (sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).commonAncestorContainer)) {
      range = sel.getRangeAt(0).cloneRange();
    }

    const temp = document.createElement('div');
    temp.innerHTML = blockHtml;
    const insertedNode = temp.firstElementChild as HTMLElement | null;
    if (!insertedNode) return;

    const isEmptySpacer = (node: Element | null): boolean => {
      if (!node) return false;
      const t = node.tagName.toLowerCase();
      if (t !== 'p' && t !== 'div') return false;
      if (node.querySelector('img, figure, table, ul, ol, blockquote')) return false;
      return !(node.textContent || '').replace(/\u00A0/g, '').trim();
    };

    const isPairableFigure = (node: Element | null): boolean => {
      if (!node) return false;
      return (
        node.tagName.toLowerCase() === 'figure' &&
        node.classList.contains('bp-figure') &&
        !node.classList.contains('bp-cover') &&
        !node.classList.contains('bp-figure--full') &&
        !node.classList.contains('bp-figure--natural')
      );
    };

    let insertBeforeNode: Node | null = null;
    let replaceTarget: HTMLElement | null = null;

    if (range) {
      let node: Node | null = range.endContainer;
      let directBlock: HTMLElement | null = null;
      while (node && node !== el) {
        if (node.parentNode === el && node.nodeType === Node.ELEMENT_NODE) {
          directBlock = node as HTMLElement;
          break;
        }
        node = node.parentNode;
      }

      if (directBlock) {
        if (isEmptySpacer(directBlock)) {
          replaceTarget = directBlock;
        } else {
          insertBeforeNode = directBlock.nextSibling;
        }
      }
    }

    let placedNode: HTMLElement = insertedNode;
    if (replaceTarget && replaceTarget.parentNode === el) {
      el.replaceChild(insertedNode, replaceTarget);
    } else if (insertBeforeNode && insertBeforeNode.parentNode === el) {
      el.insertBefore(insertedNode, insertBeforeNode);
    } else {
      el.appendChild(insertedNode);
    }

    if (autoPairWithPrevFigure && isPairableFigure(placedNode)) {
      const skippedSpacers: Element[] = [];
      let prev = placedNode.previousElementSibling;
      while (prev && isEmptySpacer(prev)) {
        skippedSpacers.push(prev);
        prev = prev.previousElementSibling;
      }
      if (isPairableFigure(prev) && prev) {
        for (const sp of skippedSpacers) sp.remove();
        const pairDiv = document.createElement('div');
        pairDiv.className = 'bp-figure-pair';
        prev.replaceWith(pairDiv);
        pairDiv.appendChild(prev);
        pairDiv.appendChild(placedNode);
        placedNode = pairDiv;
      }
    }

    let trailingP = placedNode.nextElementSibling as HTMLElement | null;
    if (!trailingP || trailingP.tagName.toLowerCase() !== 'p') {
      trailingP = document.createElement('p');
      trailingP.innerHTML = '<br>';
      placedNode.insertAdjacentElement('afterend', trailingP);
    }

    if (sel) {
      const nextRange = document.createRange();
      nextRange.setStart(trailingP, 0);
      nextRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(nextRange);
      savedRangeRef.current = nextRange.cloneRange();
    }

    emitChange(el.innerHTML);
  }

  useEffect(() => {
    if (!externalImageInsert || externalImageInsert.nonce === lastInsertedNonce.current) return;
    lastInsertedNonce.current = externalImageInsert.nonce;
    const snippet = buildFigureHtml(externalImageInsert.url, externalImageInsert.alt);
    if (showSource) {
      emitChange(`${value}\n${snippet}`);
      return;
    }
    insertBlockHtmlSafely(snippet, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalImageInsert]);

  useEffect(() => {
    if (!externalImagePairInsert || externalImagePairInsert.nonce === lastInsertedPairNonce.current) return;
    lastInsertedPairNonce.current = externalImagePairInsert.nonce;
    if (externalImagePairInsert.images.length === 0) return;
    const snippet =
      externalImagePairInsert.images.length >= 2
        ? buildFigurePairHtml(externalImagePairInsert.images)
        : buildFigureHtml(externalImagePairInsert.images[0].url, externalImagePairInsert.images[0].alt);
    if (showSource) {
      emitChange(`${value}\n${snippet}`);
      return;
    }
    insertBlockHtmlSafely(snippet);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalImagePairInsert]);

  function exec(command: string, commandValue?: string) {
    const el = editorRef.current;
    if (!el || showSource || !isEditable) return;
    restoreSelection();
    document.execCommand(command, false, commandValue);
    saveSelection();
    emitChange(el.innerHTML);
  }

  function handleBlockFormatChange(nextTag: string) {
    setBlockFormat(nextTag);
    exec('formatBlock', `<${nextTag}>`);
  }

  function handleLink() {
    if (!isEditable) return;
    saveSelection();
    const url = window.prompt('Enter the web link URL (https://, /, mailto:, tel:, or #):');
    if (!url) return;
    const trimmed = url.trim();
    if (!/^(https?:\/\/|\/|mailto:|tel:|#)/i.test(trimmed)) {
      window.alert('Please enter a valid URL starting with https://, /, mailto:, tel:, or #');
      return;
    }
    exec('createLink', trimmed);
  }

  function handleDirectImageInsert() {
    if (!isEditable) return;
    if (onInsertImageRequest) {
      onInsertImageRequest();
      return;
    }
    saveSelection();
    setShowMediaPicker(true);
  }

  function handleBuiltInMediaPicked(item: PickableMedia) {
    setShowMediaPicker(false);
    const url = (item.secureUrl || '').trim();
    if (!url) return;
    const alt = (item.altText || item.title || '').trim();
    const snippet = buildFigureHtml(url, alt);
    if (showSource) {
      emitChange(`${value}\n${snippet}`);
      return;
    }
    insertBlockHtmlSafely(snippet, true);
  }

  function handleInsertVideo() {
    if (!isEditable) return;
    saveSelection();
    const url = window.prompt('Enter YouTube, Vimeo, or MP4 video URL:');
    if (!url || !url.trim()) return;
    const snippet = buildVideoEmbedHtml(url);
    if (!snippet) {
      window.alert('Please enter a valid YouTube, Vimeo, or .mp4/.webm video URL.');
      return;
    }
    if (showSource) {
      emitChange(`${value}\n${snippet}`);
      return;
    }
    insertHtmlAtSelection(snippet);
  }

  function handleInsertCallout() {
    if (!isEditable) return;
    const snippet =
      '<div class="nht-callout-box" style="background:#f8fafc;border-left:4px solid #059669;padding:12px 16px;border-radius:8px;margin:10px 0;"><strong>Note:</strong> Write your highlighted note here.</div><p><br></p>';
    if (showSource) {
      emitChange(`${value}\n${snippet}`);
      return;
    }
    insertHtmlAtSelection(snippet);
  }

  function handleInsertCodeOrEmbed() {
    if (!isEditable) return;
    saveSelection();
    const content = window.prompt('Enter code snippet or text for highlighted block:', '');
    if (content === null) return;
    const safeText = escapeAttr(content || 'Code or snippet here');
    const snippet = `<pre><code>${safeText}</code></pre><p><br></p>`;
    if (showSource) {
      emitChange(`${value}\n${snippet}`);
      return;
    }
    insertHtmlAtSelection(snippet);
  }

  function handleCut() {
    if (!isEditable || showSource) return;
    restoreSelection();
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) {
      const selectedText = sel.toString();
      if (navigator.clipboard && selectedText) {
        navigator.clipboard.writeText(selectedText).catch(() => {});
      }
      document.execCommand('delete');
      if (editorRef.current) emitChange(editorRef.current.innerHTML);
    } else {
      exec('insertHorizontalRule');
    }
  }

  function insertHtmlAtSelection(htmlToInsert: string) {
    const el = editorRef.current;
    if (!el || !htmlToInsert || !isEditable) return;
    restoreSelection();

    let inserted = false;
    try {
      inserted = document.execCommand('insertHTML', false, htmlToInsert);
    } catch {
      inserted = false;
    }

    if (!inserted) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).commonAncestorContainer)) {
        const range = sel.getRangeAt(0);
        range.deleteContents();
        const frag = range.createContextualFragment(htmlToInsert);
        const lastNode = frag.lastChild;
        range.insertNode(frag);
        if (lastNode) {
          range.setStartAfter(lastNode);
          range.collapse(true);
          sel.removeAllRanges();
          sel.addRange(range);
        }
      } else {
        el.innerHTML += htmlToInsert;
      }
    }

    saveSelection();
    emitChange(el.innerHTML);
  }

  function handleInsertTable(rows = 3, cols = 3) {
    setOpenMenu(null);
    const snippet = buildTableHtml(rows, cols);
    if (showSource) {
      emitChange(`${value}\n${snippet}`);
      return;
    }
    insertHtmlAtSelection(snippet);
  }

  function handleReplaceAll(singleOnly = false) {
    if (!findQuery) {
      setFindStatus('Enter text to find.');
      return;
    }
    if (showSource) {
      const current = value || '';
      if (!current.includes(findQuery)) {
        setFindStatus('No matches found.');
        return;
      }
      const next = singleOnly
        ? current.replace(findQuery, replaceQuery)
        : current.split(findQuery).join(replaceQuery);
      emitChange(next);
      setFindStatus(singleOnly ? 'Replaced 1 match.' : 'Replaced all matches.');
      return;
    }
    const el = editorRef.current;
    if (!el) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let count = 0;
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const text = node.nodeValue || '';
      if (text.includes(findQuery)) {
        if (singleOnly) {
          node.nodeValue = text.replace(findQuery, replaceQuery);
          count += 1;
          break;
        } else {
          const parts = text.split(findQuery);
          count += parts.length - 1;
          node.nodeValue = parts.join(replaceQuery);
        }
      }
    }
    if (count > 0) {
      emitChange(el.innerHTML);
      setFindStatus(`Replaced ${count} ${count === 1 ? 'match' : 'matches'}.`);
    } else {
      setFindStatus('No matches found.');
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLDivElement>) {
    if (!isEditable) return;
    e.preventDefault();
    const rawHtml = e.clipboardData.getData('text/html');
    const rawText = e.clipboardData.getData('text/plain');

    let cleaned = rawHtml ? sanitizePastedHtml(rawHtml) : '';
    if (!cleaned && rawText) {
      cleaned = compact ? rawText.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>') : convertPlainTextToHtml(rawText);
    }

    if (cleaned) {
      insertHtmlAtSelection(cleaned);
    } else if (rawText) {
      document.execCommand('insertText', false, rawText);
      if (editorRef.current) emitChange(editorRef.current.innerHTML);
    }
  }

  // --- Image Inspector Helpers ---
  function getStandaloneImageBlock(img: HTMLImageElement): HTMLElement | null {
    const figure = img.closest('figure');
    if (figure) return figure;
    const p = img.closest('p');
    if (p && p.querySelectorAll('img').length === 1 && !(p.textContent || '').trim()) {
      return p;
    }
    return img;
  }

  function isStandaloneImageContainer(el: Element | null): boolean {
    if (!el) return false;
    const tag = el.tagName.toLowerCase();
    if (tag === 'figure' && !el.classList.contains('bp-cover')) return Boolean(el.querySelector('img'));
    if (tag === 'p' && el.querySelectorAll('img').length === 1 && !(el.textContent || '').trim()) return true;
    return false;
  }

  function findAdjacentImageSibling(block: HTMLElement): HTMLElement | null {
    const next = block.nextElementSibling;
    if (isStandaloneImageContainer(next)) return next as HTMLElement;
    const prev = block.previousElementSibling;
    if (isStandaloneImageContainer(prev)) return prev as HTMLElement;
    return null;
  }

  function syncSelectedImageState(img: HTMLImageElement | null) {
    const surface = editorRef.current;
    if (surface) {
      for (const prev of Array.from(surface.querySelectorAll('img.nht-rte-img-selected'))) {
        prev.classList.remove('nht-rte-img-selected');
      }
    }
    if (!img || !surface || !surface.contains(img)) {
      selectedImgRef.current = null;
      setSelectedImgState(null);
      return;
    }
    img.classList.add('nht-rte-img-selected');
    selectedImgRef.current = img;

    const figure = img.closest('figure');
    const pair = img.closest('.bp-figure-pair');
    const isCover = Boolean(figure?.classList.contains('bp-cover'));
    const layout: 'full' | 'pair' | 'natural' | 'cover' = isCover
      ? 'cover'
      : pair
        ? 'pair'
        : figure?.classList.contains('bp-figure--natural')
          ? 'natural'
          : 'full';

    const objPos = (img.style.objectPosition || '').toLowerCase();
    const position: 'top' | 'center' | 'bottom' =
      objPos.includes('15%') || objPos.includes('top')
        ? 'top'
        : objPos.includes('85%') || objPos.includes('bottom')
          ? 'bottom'
          : 'center';

    const caption = figure?.querySelector('figcaption')?.textContent || '';
    const block = getStandaloneImageBlock(img);
    const canPairWithSibling = !isCover && !pair && Boolean(block && findAdjacentImageSibling(block));

    setSelectedImgState({ layout, position, caption, canPairWithSibling });
  }

  function ensureWrappedInFigure(img: HTMLImageElement): HTMLElement {
    const existing = img.closest('figure');
    if (existing) {
      if (!existing.classList.contains('bp-cover') && !existing.classList.contains('bp-figure')) {
        existing.classList.add('bp-figure');
      }
      return existing;
    }
    const fig = document.createElement('figure');
    fig.className = 'bp-figure';
    const p = img.closest('p');
    img.style.removeProperty('border-radius');
    img.style.removeProperty('max-width');
    img.style.removeProperty('height');
    if (p && p.querySelectorAll('img').length === 1 && !(p.textContent || '').trim()) {
      p.replaceWith(fig);
    } else {
      img.replaceWith(fig);
    }
    fig.appendChild(img);
    return fig;
  }

  function commitEditorChange(keepImg?: HTMLImageElement | null) {
    const el = editorRef.current;
    if (!el) return;
    const highlighted = Array.from(el.querySelectorAll('img.nht-rte-img-selected'));
    for (const h of highlighted) h.classList.remove('nht-rte-img-selected');
    const html = el.innerHTML;
    if (keepImg && el.contains(keepImg)) {
      keepImg.classList.add('nht-rte-img-selected');
    }
    emitChange(html);
  }

  function applyImageLayout(nextLayout: 'full' | 'pair' | 'natural') {
    const img = selectedImgRef.current;
    const el = editorRef.current;
    if (!img || !el || !el.contains(img)) return;

    const fig = ensureWrappedInFigure(img);
    if (fig.classList.contains('bp-cover')) return;

    const currentPair = fig.closest('.bp-figure-pair');

    if (nextLayout === 'pair') {
      fig.classList.remove('bp-figure--full', 'bp-figure--natural');
      if (!currentPair) {
        const sibling = findAdjacentImageSibling(fig);
        if (sibling) {
          const sibImg = sibling.querySelector('img');
          const sibFig = sibImg ? ensureWrappedInFigure(sibImg) : sibling;
          sibFig.classList.remove('bp-figure--full', 'bp-figure--natural');

          const pairDiv = document.createElement('div');
          pairDiv.className = 'bp-figure-pair';
          const isSibBefore = fig.previousElementSibling === sibFig;
          if (isSibBefore) {
            sibFig.replaceWith(pairDiv);
            pairDiv.appendChild(sibFig);
            pairDiv.appendChild(fig);
          } else {
            fig.replaceWith(pairDiv);
            pairDiv.appendChild(fig);
            pairDiv.appendChild(sibFig);
          }
        }
      }
    } else {
      if (currentPair) {
        const parent = currentPair.parentNode;
        if (parent) {
          while (currentPair.firstChild) {
            parent.insertBefore(currentPair.firstChild, currentPair);
          }
          currentPair.remove();
        }
      }
      if (nextLayout === 'natural') {
        fig.classList.add('bp-figure--natural');
        fig.classList.remove('bp-figure--full');
      } else {
        fig.classList.add('bp-figure--full');
        fig.classList.remove('bp-figure--natural');
      }
    }

    commitEditorChange(img);
    syncSelectedImageState(img);
  }

  function applyImagePosition(pos: 'top' | 'center' | 'bottom') {
    const img = selectedImgRef.current;
    if (!img) return;
    if (pos === 'top') img.style.objectPosition = 'center 15%';
    else if (pos === 'bottom') img.style.objectPosition = 'center 85%';
    else img.style.removeProperty('object-position');
    commitEditorChange(img);
    syncSelectedImageState(img);
  }

  function applyImageCaption(captionText: string) {
    const img = selectedImgRef.current;
    if (!img) return;
    const fig = ensureWrappedInFigure(img);
    let cap = fig.querySelector('figcaption');
    if (captionText.trim()) {
      if (!cap) {
        cap = document.createElement('figcaption');
        fig.appendChild(cap);
      }
      cap.textContent = captionText;
    } else if (cap) {
      cap.remove();
    }
    commitEditorChange(img);
    setSelectedImgState((prev) => (prev ? { ...prev, caption: captionText } : null));
  }

  function removeSelectedImage() {
    const img = selectedImgRef.current;
    if (!img) return;
    const fig = img.closest('figure');
    const pair = fig?.closest('.bp-figure-pair');
    const block = getStandaloneImageBlock(img);
    block?.remove();
    if (pair) {
      const remaining = Array.from(pair.children);
      if (remaining.length === 0) {
        pair.remove();
      } else if (remaining.length === 1 && pair.parentNode) {
        pair.parentNode.insertBefore(remaining[0], pair);
        pair.remove();
      }
    }
    syncSelectedImageState(null);
    commitEditorChange(null);
  }

  function handleSurfaceClick(e: React.MouseEvent<HTMLDivElement>) {
    saveSelection();
    const target = e.target as HTMLElement | null;
    if (target && target.tagName.toLowerCase() === 'img') {
      syncSelectedImageState(target as HTMLImageElement);
    } else if (selectedImgState) {
      syncSelectedImageState(null);
    }
  }

  const words = estimateWordCount(value || '');
  const readMin = Math.max(1, Math.ceil(words / 200));

  return (
    <div
      className={`nht-rte${compact ? ' nht-rte--compact' : ''}${isFullscreen ? ' nht-rte--fullscreen' : ''}${disabled ? ' nht-rte--disabled' : ''}${className ? ` ${className}` : ''}`}
    >
      <div className="nht-rte-toolbar-stack" role="toolbar" aria-label="Text formatting">
        {/* Row 1: History, Block Style, Inline Formatting, Colors, Alignment, Lists */}
        <div className="nht-rte-toolbar-row">
          <button
            type="button"
            className="nht-rte-btn"
            title="Undo (Ctrl+Z)"
            disabled={!isEditable || showSource}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('undo')}
          >
            <Undo2 size={15} />
          </button>
          <button
            type="button"
            className="nht-rte-btn"
            title="Redo (Ctrl+Y)"
            disabled={!isEditable || showSource}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('redo')}
          >
            <Redo2 size={15} />
          </button>

          <span className="nht-rte-sep" />

          <div className="nht-rte-select-wrap">
            <select
              className="nht-rte-block-select"
              aria-label="Text style"
              value={blockFormat}
              disabled={!isEditable || showSource}
              onMouseDown={saveSelection}
              onChange={(e) => handleBlockFormatChange(e.target.value)}
            >
              <option value="p">Paragraph</option>
              <option value="h1">Heading 1</option>
              <option value="h2">Heading 2</option>
              <option value="h3">Heading 3</option>
              <option value="h4">Heading 4</option>
              <option value="h5">Heading 5</option>
              <option value="h6">Heading 6</option>
              <option value="pre">Preformatted</option>
            </select>
            <ChevronDown size={13} className="nht-rte-select-caret" aria-hidden="true" />
          </div>

          <span className="nht-rte-sep" />

          <button
            type="button"
            className="nht-rte-btn"
            title="Bold (Ctrl+B)"
            disabled={!isEditable || showSource}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('bold')}
          >
            <Bold size={15} />
          </button>
          <button
            type="button"
            className="nht-rte-btn"
            title="Italic (Ctrl+I)"
            disabled={!isEditable || showSource}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('italic')}
          >
            <Italic size={15} />
          </button>
          <button
            type="button"
            className="nht-rte-btn"
            title="Underline (Ctrl+U)"
            disabled={!isEditable || showSource}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('underline')}
          >
            <Underline size={15} />
          </button>
          <button
            type="button"
            className="nht-rte-btn"
            title="Strikethrough"
            disabled={!isEditable || showSource}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('strikeThrough')}
          >
            <Strikethrough size={15} />
          </button>
          <button
            type="button"
            className="nht-rte-btn"
            title="Clear Formatting"
            disabled={!isEditable || showSource}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('removeFormat')}
          >
            <RemoveFormatting size={15} />
          </button>

          <span className="nht-rte-sep" />

          {/* Text Color Picker */}
          <div className="nht-rte-popover-wrap">
            <button
              type="button"
              className={`nht-rte-btn${openMenu === 'color' ? ' active' : ''}`}
              title="Text Color"
              disabled={!isEditable || showSource}
              onMouseDown={(e) => {
                e.preventDefault();
                saveSelection();
              }}
              onClick={() => setOpenMenu((m) => (m === 'color' ? null : 'color'))}
            >
              <Palette size={15} />
            </button>
            {openMenu === 'color' && (
              <div className="nht-rte-popover nht-rte-color-popover">
                <div className="nht-rte-popover-title">Text Color</div>
                <div className="nht-rte-swatches">
                  {TEXT_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      className="nht-rte-swatch"
                      style={{ backgroundColor: hex }}
                      title={hex}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setOpenMenu(null);
                        exec('foreColor', hex);
                      }}
                    />
                  ))}
                </div>
                <label className="nht-rte-custom-color">
                  <span>Custom:</span>
                  <input
                    type="color"
                    defaultValue="#047857"
                    onChange={(e) => exec('foreColor', e.target.value)}
                  />
                </label>
              </div>
            )}
          </div>

          {/* Highlight / Background Color Picker */}
          <div className="nht-rte-popover-wrap">
            <button
              type="button"
              className={`nht-rte-btn${openMenu === 'highlight' ? ' active' : ''}`}
              title="Highlight / Background Color"
              disabled={!isEditable || showSource}
              onMouseDown={(e) => {
                e.preventDefault();
                saveSelection();
              }}
              onClick={() => setOpenMenu((m) => (m === 'highlight' ? null : 'highlight'))}
            >
              <PaintBucket size={15} />
            </button>
            {openMenu === 'highlight' && (
              <div className="nht-rte-popover nht-rte-color-popover">
                <div className="nht-rte-popover-title">Background Highlight</div>
                <div className="nht-rte-swatches">
                  {HIGHLIGHT_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      className={`nht-rte-swatch${hex === 'transparent' ? ' nht-rte-swatch--none' : ''}`}
                      style={hex === 'transparent' ? undefined : { backgroundColor: hex }}
                      title={hex === 'transparent' ? 'No highlight' : hex}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setOpenMenu(null);
                        exec('hiliteColor', hex);
                      }}
                    />
                  ))}
                </div>
                <label className="nht-rte-custom-color">
                  <span>Custom:</span>
                  <input
                    type="color"
                    defaultValue="#fef08a"
                    onChange={(e) => exec('hiliteColor', e.target.value)}
                  />
                </label>
              </div>
            )}
          </div>

          <span className="nht-rte-sep" />

          <button
            type="button"
            className="nht-rte-btn"
            title="Align Left"
            disabled={!isEditable || showSource}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('justifyLeft')}
          >
            <AlignLeft size={15} />
          </button>
          <button
            type="button"
            className="nht-rte-btn"
            title="Align Center"
            disabled={!isEditable || showSource}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('justifyCenter')}
          >
            <AlignCenter size={15} />
          </button>
          <button
            type="button"
            className="nht-rte-btn"
            title="Align Right"
            disabled={!isEditable || showSource}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('justifyRight')}
          >
            <AlignRight size={15} />
          </button>
          <button
            type="button"
            className="nht-rte-btn"
            title="Justify"
            disabled={!isEditable || showSource}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('justifyFull')}
          >
            <AlignJustify size={15} />
          </button>

          <span className="nht-rte-sep" />

          <button
            type="button"
            className="nht-rte-btn"
            title="Bulleted List"
            disabled={!isEditable || showSource}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('insertUnorderedList')}
          >
            <List size={15} />
          </button>
          <button
            type="button"
            className="nht-rte-btn"
            title="Numbered List"
            disabled={!isEditable || showSource}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('insertOrderedList')}
          >
            <ListOrdered size={15} />
          </button>
        </div>

        {/* Row 2: Quote, Callout, Link, Media, Embed, Table, HR, Cut | Find, Source, Fullscreen */}
        <div className="nht-rte-toolbar-row">
          <button
            type="button"
            className="nht-rte-btn"
            title="Blockquote"
            disabled={!isEditable || showSource}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('formatBlock', '<blockquote>')}
          >
            <Quote size={15} />
          </button>
          <button
            type="button"
            className="nht-rte-btn"
            title="Insert Note / Callout Box"
            disabled={!isEditable}
            onMouseDown={(e) => {
              e.preventDefault();
              saveSelection();
            }}
            onClick={handleInsertCallout}
          >
            <FileText size={15} />
          </button>

          <span className="nht-rte-sep" />

          <button
            type="button"
            className="nht-rte-btn"
            title="Insert Link"
            disabled={!isEditable || showSource}
            onMouseDown={(e) => {
              e.preventDefault();
              saveSelection();
            }}
            onClick={handleLink}
          >
            <Link2 size={15} />
          </button>
          <button
            type="button"
            className="nht-rte-btn"
            title="Insert Photo from Media Library"
            disabled={!isEditable}
            onMouseDown={(e) => {
              e.preventDefault();
              saveSelection();
            }}
            onClick={handleDirectImageInsert}
          >
            <ImageIcon size={15} />
          </button>
          {onInsertImagePairRequest && (
            <button
              type="button"
              className="nht-rte-btn"
              title="Insert 2 Side-by-Side Photos"
              disabled={!isEditable}
              onMouseDown={(e) => {
                e.preventDefault();
                saveSelection();
              }}
              onClick={onInsertImagePairRequest}
            >
              <Columns2 size={15} />
            </button>
          )}
          <button
            type="button"
            className="nht-rte-btn"
            title="Insert Video (YouTube, Vimeo, or MP4)"
            disabled={!isEditable}
            onMouseDown={(e) => {
              e.preventDefault();
              saveSelection();
            }}
            onClick={handleInsertVideo}
          >
            <PlaySquare size={15} />
          </button>
          <button
            type="button"
            className="nht-rte-btn"
            title="Insert Code / Snippet Block"
            disabled={!isEditable}
            onMouseDown={(e) => {
              e.preventDefault();
              saveSelection();
            }}
            onClick={handleInsertCodeOrEmbed}
          >
            <Box size={15} />
          </button>

          {/* Table dropdown */}
          <div className="nht-rte-popover-wrap">
            <button
              type="button"
              className={`nht-rte-btn nht-rte-btn--dropdown${openMenu === 'table' ? ' active' : ''}`}
              title="Insert Table"
              disabled={!isEditable}
              onMouseDown={(e) => {
                e.preventDefault();
                saveSelection();
              }}
              onClick={() => setOpenMenu((m) => (m === 'table' ? null : 'table'))}
            >
              <Table size={15} />
              <ChevronDown size={11} />
            </button>
            {openMenu === 'table' && (
              <div className="nht-rte-popover nht-rte-table-popover">
                <div className="nht-rte-popover-title">Insert Table</div>
                {TABLE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    className="nht-rte-menu-item"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleInsertTable(preset.rows, preset.cols)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            className="nht-rte-btn"
            title="Insert Horizontal Divider"
            disabled={!isEditable || showSource}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('insertHorizontalRule')}
          >
            <Minus size={15} />
          </button>
          <button
            type="button"
            className="nht-rte-btn"
            title="Cut Selection"
            disabled={!isEditable || showSource}
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleCut}
          >
            <Scissors size={15} />
          </button>

          <div className="nht-rte-spacer" />

          <button
            type="button"
            className={`nht-rte-btn${showFindBar ? ' active' : ''}`}
            title="Find & Replace"
            onClick={() => {
              setShowFindBar((v) => !v);
              setFindStatus('');
            }}
          >
            <Search size={15} />
          </button>
          <button
            type="button"
            className={`nht-rte-btn nht-rte-btn--code${showSource ? ' active' : ''}`}
            title={showSource ? 'Back to Visual Editor' : 'View / Edit HTML Source'}
            onClick={() => {
              syncSelectedImageState(null);
              setOpenMenu(null);
              setShowSource((v) => !v);
            }}
          >
            <Code2 size={15} />
          </button>
          <button
            type="button"
            className={`nht-rte-btn${isFullscreen ? ' active' : ''}`}
            title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'Fullscreen Editor'}
            onClick={() => setIsFullscreen((v) => !v)}
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
        </div>
      </div>

      {/* Find & Replace inline bar */}
      {showFindBar && (
        <div className="nht-rte-find-bar">
          <input
            type="text"
            className="nht-rte-find-input"
            value={findQuery}
            onChange={(e) => setFindQuery(e.target.value)}
            placeholder="Find text…"
          />
          <input
            type="text"
            className="nht-rte-find-input"
            value={replaceQuery}
            onChange={(e) => setReplaceQuery(e.target.value)}
            placeholder="Replace with…"
          />
          <button type="button" className="nht-rte-img-pill" onClick={() => handleReplaceAll(true)}>
            Replace
          </button>
          <button type="button" className="nht-rte-img-pill" onClick={() => handleReplaceAll(false)}>
            Replace All
          </button>
          {findStatus && <span className="nht-rte-find-status">{findStatus}</span>}
          <button
            type="button"
            className="nht-rte-img-close"
            onClick={() => setShowFindBar(false)}
            aria-label="Close find bar"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {!showSource && selectedImgState && (
        <div className="nht-rte-img-bar" role="region" aria-label="Selected photo layout controls">
          <span className="nht-rte-img-bar-label">Photo Layout:</span>
          {selectedImgState.layout !== 'cover' && (
            <>
              <button
                type="button"
                className={`nht-rte-img-pill${selectedImgState.layout === 'full' ? ' active' : ''}`}
                onClick={() => applyImageLayout('full')}
                title="Display full width (16:9)"
              >
                <Maximize2 size={12} /> Full Width (16:9)
              </button>
              {(selectedImgState.layout === 'pair' || selectedImgState.canPairWithSibling) && (
                <button
                  type="button"
                  className={`nht-rte-img-pill${selectedImgState.layout === 'pair' ? ' active' : ''}`}
                  onClick={() => applyImageLayout('pair')}
                  title="Display 2 adjacent photos side-by-side"
                >
                  <Columns2 size={12} /> 2-Column Side-by-Side
                </button>
              )}
              <button
                type="button"
                className={`nht-rte-img-pill${selectedImgState.layout === 'natural' ? ' active' : ''}`}
                onClick={() => applyImageLayout('natural')}
                title="Show entire image without cropping"
              >
                Uncropped
              </button>
              <span className="nht-rte-sep" />
            </>
          )}
          <span className="nht-rte-img-bar-label">Crop:</span>
          <button
            type="button"
            className={`nht-rte-img-pill${selectedImgState.position === 'top' ? ' active' : ''}`}
            onClick={() => applyImagePosition('top')}
          >
            Top
          </button>
          <button
            type="button"
            className={`nht-rte-img-pill${selectedImgState.position === 'center' ? ' active' : ''}`}
            onClick={() => applyImagePosition('center')}
          >
            Center
          </button>
          <button
            type="button"
            className={`nht-rte-img-pill${selectedImgState.position === 'bottom' ? ' active' : ''}`}
            onClick={() => applyImagePosition('bottom')}
          >
            Bottom
          </button>
          {selectedImgState.layout !== 'cover' && (
            <input
              type="text"
              className="nht-rte-img-caption-input"
              value={selectedImgState.caption}
              onChange={(e) => applyImageCaption(e.target.value)}
              placeholder="Optional caption…"
            />
          )}
          <button
            type="button"
            className="nht-rte-img-pill nht-rte-img-pill--danger"
            onClick={removeSelectedImage}
            title="Remove photo"
          >
            <Trash2 size={12} /> Remove
          </button>
          <button
            type="button"
            className="nht-rte-img-close"
            onClick={() => syncSelectedImageState(null)}
            title="Close photo controls"
            aria-label="Close photo controls"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {showSource ? (
        <textarea
          id={id}
          className="nht-rte-source"
          style={{ minHeight: isFullscreen ? 'calc(100vh - 180px)' : minHeight }}
          value={value || ''}
          disabled={disabled}
          readOnly={readOnly}
          aria-label={ariaLabel}
          onChange={(e) => emitChange(e.target.value)}
          onBlur={onBlur}
          placeholder="<p>HTML source</p>"
        />
      ) : (
        <div
          id={id}
          ref={editorRef}
          contentEditable={isEditable}
          suppressContentEditableWarning
          className="nht-rte-surface"
          style={{ minHeight: isFullscreen ? 'calc(100vh - 180px)' : minHeight }}
          data-placeholder={placeholder}
          aria-label={ariaLabel}
          onClick={handleSurfaceClick}
          onKeyUp={saveSelection}
          onBlur={() => {
            saveSelection();
            onBlur?.();
          }}
          onInput={(e) => {
            const el = e.currentTarget as HTMLDivElement;
            const highlighted = Array.from(el.querySelectorAll('img.nht-rte-img-selected'));
            for (const h of highlighted) h.classList.remove('nht-rte-img-selected');
            const html = el.innerHTML;
            for (const h of highlighted) h.classList.add('nht-rte-img-selected');
            emitChange(html);
          }}
          onPaste={handlePaste}
        />
      )}

      {!compact && (
        <div className="nht-rte-footer">
          <span>
            {words} {words === 1 ? 'word' : 'words'}
          </span>
          <span>·</span>
          <span>~{readMin} min read</span>
          {!showSource && (
            <>
              <span>·</span>
              <span>Click any photo to change layout, crop, or caption</span>
            </>
          )}
        </div>
      )}
      {showMediaPicker &&
        createPortal(
          <div className="nht-rte-media-portal">
            <MediaPickerModal
              title="Insert Photo from Media Library"
              allowUrlInput
              onSelect={handleBuiltInMediaPicked}
              onClose={() => setShowMediaPicker(false)}
            />
          </div>,
          document.body
        )}
    </div>
  );
}

/**
 * Drop-in rich-text replacement for paragraph <textarea> fields across Admin CMS.
 * Exposes the standard textarea value/onChange contract while providing the full
 * 2-row formatting toolbar.
 */
export function RichTextarea({
  id,
  name,
  value,
  defaultValue,
  onChange,
  onBlur,
  placeholder,
  rows = 3,
  className,
  disabled,
  readOnly,
  'aria-label': ariaLabel,
}: RichTextareaProps) {
  const stringValue =
    value !== undefined
      ? Array.isArray(value)
        ? value.join('\n')
        : String(value ?? '')
      : defaultValue !== undefined
        ? Array.isArray(defaultValue)
          ? defaultValue.join('\n')
          : String(defaultValue ?? '')
        : '';

  const minHeight = Math.max(76, Math.min(320, rows * 26));

  return (
    <RichTextEditor
      id={id}
      value={stringValue}
      onChange={(nextHtml) => {
        if (!onChange) return;
        const synthetic = {
          target: { value: nextHtml, name },
          currentTarget: { value: nextHtml, name },
        };
        onChange(synthetic);
      }}
      onBlur={onBlur}
      placeholder={placeholder}
      minHeight={minHeight}
      compact
      disabled={disabled}
      readOnly={readOnly}
      className={className}
      ariaLabel={ariaLabel}
    />
  );
}
