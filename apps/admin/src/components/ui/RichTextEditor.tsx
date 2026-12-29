import { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Code2,
  Columns2,
  Heading2,
  Heading3,
  Heading4,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Maximize2,
  Quote,
  RemoveFormatting,
  Table,
  Trash2,
  Underline,
  X,
} from 'lucide-react';
import { convertPlainTextToHtml, sanitizePastedHtml } from '../../lib/pasteSanitizer';

export interface ExternalImageInsertPayload {
  url: string;
  alt: string;
  nonce: number;
}

export interface ExternalImagePairInsertPayload {
  images: Array<{ url: string; alt: string }>;
  nonce: number;
}

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
  onInsertImageRequest?: () => void;
  onInsertImagePairRequest?: () => void;
  externalImageInsert?: ExternalImageInsertPayload | null;
  externalImagePairInsert?: ExternalImagePairInsertPayload | null;
}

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

function buildFigureHtml(url: string, alt: string): string {
  return `<figure class="bp-figure"><img src="${escapeAttr(url)}" alt="${escapeAttr(alt || 'Article photo')}" loading="lazy" decoding="async" /></figure>`;
}

function buildFigurePairHtml(images: Array<{ url: string; alt: string }>): string {
  const figures = images.map((img) => buildFigureHtml(img.url, img.alt)).join('');
  return `<div class="bp-figure-pair">${figures}</div>`;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Start writing your story here…',
  minHeight = 260,
  onInsertImageRequest,
  onInsertImagePairRequest,
  externalImageInsert,
  externalImagePairInsert,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const [showSource, setShowSource] = useState(false);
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

  // Sync external value changes (e.g., opening a different article or clearing form)
  useEffect(() => {
    if (showSource) return;
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== value) {
      el.innerHTML = value || '';
    }
  }, [value, showSource]);

  function saveSelection() {
    const el = editorRef.current;
    if (!el) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (el.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
    }
  }

  function insertBlockHtmlSafely(blockHtml: string, autoPairWithPrevFigure = false) {
    const el = editorRef.current;
    if (!el || !blockHtml) return;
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

    // Determine exact top-level insertion anchor inside the editor (NEVER nest <figure> inside <p> or <h1-h6>)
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

    // Place the new figure/pair cleanly at the top level of .nht-rte-surface
    let placedNode: HTMLElement = insertedNode;
    if (replaceTarget && replaceTarget.parentNode === el) {
      el.replaceChild(insertedNode, replaceTarget);
    } else if (insertBeforeNode && insertBeforeNode.parentNode === el) {
      el.insertBefore(insertedNode, insertBeforeNode);
    } else {
      el.appendChild(insertedNode);
    }

    // Auto-pair: if inserting a single .bp-figure right after another standalone .bp-figure,
    // immediately group them into a 2-column .bp-figure-pair!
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

    // Ensure a clean editable paragraph exists immediately after the figure/pair and place caret there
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

    onChange(el.innerHTML);
  }

  // Insert a single photo chosen from Media Library as a clean .bp-figure (auto-pairs if placed next to another photo)
  useEffect(() => {
    if (!externalImageInsert || externalImageInsert.nonce === lastInsertedNonce.current) return;
    lastInsertedNonce.current = externalImageInsert.nonce;
    const snippet = buildFigureHtml(externalImageInsert.url, externalImageInsert.alt);
    if (showSource) {
      onChange(`${value}\n${snippet}`);
      return;
    }
    insertBlockHtmlSafely(snippet, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalImageInsert]);

  // Insert a 2-photo side-by-side grid (.bp-figure-pair) from Media Library
  useEffect(() => {
    if (!externalImagePairInsert || externalImagePairInsert.nonce === lastInsertedPairNonce.current) return;
    lastInsertedPairNonce.current = externalImagePairInsert.nonce;
    if (externalImagePairInsert.images.length === 0) return;
    const snippet =
      externalImagePairInsert.images.length >= 2
        ? buildFigurePairHtml(externalImagePairInsert.images)
        : buildFigureHtml(externalImagePairInsert.images[0].url, externalImagePairInsert.images[0].alt);
    if (showSource) {
      onChange(`${value}\n${snippet}`);
      return;
    }
    insertBlockHtmlSafely(snippet);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalImagePairInsert]);

  function exec(command: string, commandValue?: string) {
    const el = editorRef.current;
    if (!el || showSource) return;
    el.focus();
    document.execCommand(command, false, commandValue);
    onChange(el.innerHTML);
  }

  function handleLink() {
    const url = window.prompt('Enter the web link URL (starting with https:// or /):');
    if (!url) return;
    const trimmed = url.trim();
    if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith('/')) {
      window.alert('Please enter a valid web address starting with https:// or /');
      return;
    }
    exec('createLink', trimmed);
  }

  function insertHtmlAtSelection(htmlToInsert: string) {
    const el = editorRef.current;
    if (!el || !htmlToInsert) return;
    el.focus();

    let inserted = false;
    try {
      inserted = document.execCommand('insertHTML', false, htmlToInsert);
    } catch {
      inserted = false;
    }

    if (!inserted) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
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

    onChange(el.innerHTML);
  }

  function handleInsertTable() {
    const snippet =
      '<table><thead><tr><th>Column 1</th><th>Column 2</th><th>Column 3</th></tr></thead>' +
      '<tbody><tr><td>Row 1</td><td>Details</td><td>Notes</td></tr>' +
      '<tr><td>Row 2</td><td>Details</td><td>Notes</td></tr></tbody></table><p><br></p>';
    if (showSource) {
      onChange(`${value}\n${snippet}`);
      return;
    }
    insertHtmlAtSelection(snippet);
  }

  function handlePaste(e: React.ClipboardEvent<HTMLDivElement>) {
    e.preventDefault();
    const rawHtml = e.clipboardData.getData('text/html');
    const rawText = e.clipboardData.getData('text/plain');

    let cleaned = rawHtml ? sanitizePastedHtml(rawHtml) : '';
    if (!cleaned && rawText) {
      cleaned = convertPlainTextToHtml(rawText);
    }

    if (cleaned) {
      insertHtmlAtSelection(cleaned);
    } else if (rawText) {
      document.execCommand('insertText', false, rawText);
      if (editorRef.current) onChange(editorRef.current.innerHTML);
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
    // Clean legacy inline border-radius/width styles so CSS framing rules apply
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
    // Strip transient selection highlight class before saving HTML
    const highlighted = Array.from(el.querySelectorAll('img.nht-rte-img-selected'));
    for (const h of highlighted) h.classList.remove('nht-rte-img-selected');
    const html = el.innerHTML;
    if (keepImg && el.contains(keepImg)) {
      keepImg.classList.add('nht-rte-img-selected');
    }
    onChange(html);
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
      // Unwrap from .bp-figure-pair if currently paired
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

  const words = estimateWordCount(value);
  const readMin = Math.max(1, Math.ceil(words / 200));

  return (
    <div className="nht-rte">
      <div className="nht-rte-toolbar" role="toolbar" aria-label="Text formatting">
        <button type="button" className="nht-rte-btn" title="Section Heading (H2)" onClick={() => exec('formatBlock', '<h2>')}>
          <Heading2 size={16} />
        </button>
        <button type="button" className="nht-rte-btn" title="Subheading (H3)" onClick={() => exec('formatBlock', '<h3>')}>
          <Heading3 size={16} />
        </button>
        <button type="button" className="nht-rte-btn" title="Sub-subheading (H4)" onClick={() => exec('formatBlock', '<h4>')}>
          <Heading4 size={16} />
        </button>
        <span className="nht-rte-sep" />
        <button type="button" className="nht-rte-btn" title="Bold" onClick={() => exec('bold')}>
          <Bold size={16} />
        </button>
        <button type="button" className="nht-rte-btn" title="Italic" onClick={() => exec('italic')}>
          <Italic size={16} />
        </button>
        <button type="button" className="nht-rte-btn" title="Underline" onClick={() => exec('underline')}>
          <Underline size={16} />
        </button>
        <span className="nht-rte-sep" />
        <button type="button" className="nht-rte-btn" title="Bullet List" onClick={() => exec('insertUnorderedList')}>
          <List size={16} />
        </button>
        <button type="button" className="nht-rte-btn" title="Numbered List" onClick={() => exec('insertOrderedList')}>
          <ListOrdered size={16} />
        </button>
        <button type="button" className="nht-rte-btn" title="Quote" onClick={() => exec('formatBlock', '<blockquote>')}>
          <Quote size={16} />
        </button>
        <button type="button" className="nht-rte-btn" title="Add Link" onClick={handleLink}>
          <Link2 size={16} />
        </button>
        <button type="button" className="nht-rte-btn" title="Insert Table" onClick={handleInsertTable}>
          <Table size={16} />
        </button>
        {onInsertImageRequest && (
          <button
            type="button"
            className="nht-rte-btn"
            title="Insert Single Photo (16:9)"
            onMouseDown={saveSelection}
            onClick={onInsertImageRequest}
          >
            <ImagePlus size={16} />
          </button>
        )}
        {onInsertImagePairRequest && (
          <button
            type="button"
            className="nht-rte-btn"
            title="Insert 2 Side-by-Side Photos"
            onMouseDown={saveSelection}
            onClick={onInsertImagePairRequest}
          >
            <Columns2 size={16} />
          </button>
        )}
        <button type="button" className="nht-rte-btn" title="Clear Formatting" onClick={() => exec('removeFormat')}>
          <RemoveFormatting size={16} />
        </button>
        <div className="nht-rte-spacer" />
        <button
          type="button"
          className={`nht-rte-source-toggle${showSource ? ' active' : ''}`}
          title="Toggle HTML source (advanced)"
          onClick={() => {
            syncSelectedImageState(null);
            setShowSource((v) => !v);
          }}
        >
          <Code2 size={14} />
          <span>{showSource ? 'Visual Editor' : 'HTML (Advanced)'}</span>
        </button>
      </div>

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
          className="nht-rte-source"
          style={{ minHeight }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="<p>HTML source</p>"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          className="nht-rte-surface"
          style={{ minHeight }}
          data-placeholder={placeholder}
          onClick={handleSurfaceClick}
          onKeyUp={saveSelection}
          onBlur={saveSelection}
          onInput={(e) => {
            const el = e.currentTarget as HTMLDivElement;
            const highlighted = Array.from(el.querySelectorAll('img.nht-rte-img-selected'));
            for (const h of highlighted) h.classList.remove('nht-rte-img-selected');
            const html = el.innerHTML;
            for (const h of highlighted) h.classList.add('nht-rte-img-selected');
            onChange(html);
          }}
          onPaste={handlePaste}
        />
      )}

      <div className="nht-rte-footer">
        <span>{words} {words === 1 ? 'word' : 'words'}</span>
        <span>·</span>
        <span>~{readMin} min read</span>
        {!showSource && (
          <>
            <span>·</span>
            <span>Click any photo to change layout, crop, or caption</span>
          </>
        )}
      </div>
    </div>
  );
}
