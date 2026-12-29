/**
 * Cleanly converts pasted HTML from Google Docs, Microsoft Word, Notion,
 * Apple Pages, or web pages into semantic, editor-ready HTML while
 * preserving headings (H2-H6), tables, lists, blockquotes, links, inline
 * formatting, and CMS editorial blocks.
 */

const PRESERVED_EDITORIAL_CLASSES = new Set([
  'bp-cover',
  'bp-figure',
  'bp-figure-pair',
  'bp-figure--full',
  'bp-figure--natural',
  'bp-tldr',
  'bp-tldr-title',
  'bp-tldr-list',
  'bp-faq',
  'bp-faq-item',
  'bp-faq-q',
  'bp-faq-answer',
  'bp-tablewrap',
  'bp-table',
  'bp-table-note',
  'bp-verify',
  'bp-verify--warn',
  'bp-verify-head',
  'bp-framework',
  'bp-framework-title',
  'bp-checks',
  'bp-checks--no',
  'bp-steps',
]);

const DROP_ENTIRELY_TAGS = new Set([
  'script',
  'style',
  'meta',
  'link',
  'title',
  'head',
  'iframe',
  'object',
  'embed',
  'form',
  'input',
  'button',
  'select',
  'textarea',
  'svg',
  'math',
  'colgroup',
  'col',
  'noscript',
  'template',
]);

const BLOCK_TAGS = new Set([
  'p',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'caption',
  'blockquote',
  'pre',
  'hr',
  'figure',
  'figcaption',
  'div',
  'section',
  'article',
]);

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function unwrapGoogleRedirectUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  try {
    const parsed = new URL(trimmed);
    if (
      (parsed.hostname === 'www.google.com' || parsed.hostname === 'google.com') &&
      parsed.pathname === '/url'
    ) {
      const target = parsed.searchParams.get('q') || parsed.searchParams.get('url');
      if (target) return target.trim();
    }
  } catch {
    // Relative URL or non-URL string; leave as-is
  }
  return trimmed;
}

function sanitizeHref(rawHref: string | null): string | null {
  if (!rawHref) return null;
  const unwrapped = unwrapGoogleRedirectUrl(rawHref);
  if (!unwrapped) return null;
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(unwrapped)) {
    return unwrapped;
  }
  return null;
}

function sanitizeImgSrc(rawSrc: string | null): string | null {
  if (!rawSrc) return null;
  const trimmed = rawSrc.trim();
  if (!trimmed) return null;
  // Disallow javascript:, data:, blob:, file: (backend strips data: and local file:// fails)
  if (/^(https?:\/\/|\/|images\/)/i.test(trimmed)) {
    return trimmed;
  }
  return null;
}

function parseInlineStyle(styleAttr: string | null): Record<string, string> {
  const map: Record<string, string> = {};
  if (!styleAttr) return map;
  for (const part of styleAttr.split(';')) {
    const colon = part.indexOf(':');
    if (colon === -1) continue;
    const key = part.slice(0, colon).trim().toLowerCase();
    const val = part.slice(colon + 1).trim().toLowerCase();
    if (key && val) map[key] = val;
  }
  return map;
}

function isBoldWeight(weight: string | undefined): boolean {
  if (!weight) return false;
  if (weight === 'bold' || weight === 'bolder') return true;
  const num = Number.parseInt(weight, 10);
  return !Number.isNaN(num) && num >= 600;
}

function isNormalWeight(weight: string | undefined): boolean {
  if (!weight) return false;
  if (weight === 'normal') return true;
  const num = Number.parseInt(weight, 10);
  return !Number.isNaN(num) && num <= 400;
}

function hasVisibleBackground(bg: string | undefined): boolean {
  if (!bg) return false;
  const normalized = bg.replace(/\s+/g, '').toLowerCase();
  if (
    !normalized ||
    normalized === 'none' ||
    normalized === 'transparent' ||
    normalized === 'inherit' ||
    normalized === 'initial' ||
    normalized === '#fff' ||
    normalized === '#ffffff' ||
    normalized === 'white' ||
    normalized === 'rgb(255,255,255)' ||
    normalized === 'rgba(0,0,0,0)' ||
    normalized === 'rgba(255,255,255,0)' ||
    normalized === 'rgba(255,255,255,1)'
  ) {
    return false;
  }
  return true;
}

function getImplicitHeadingLevel(el: Element): number | null {
  if ((el.getAttribute('role') || '').trim().toLowerCase() === 'heading') {
    const ariaLevel = Number.parseInt(el.getAttribute('aria-level') || '', 10);
    if (ariaLevel >= 1 && ariaLevel <= 6) return ariaLevel;
    return 2;
  }
  const cls = el.getAttribute('class') || '';
  const classMatch = cls.match(/\b(?:Mso)?Heading([1-6])\b/i);
  if (classMatch) {
    return Number.parseInt(classMatch[1], 10);
  }
  const styles = parseInlineStyle(el.getAttribute('style'));
  const outline = styles['mso-outline-level'];
  if (outline) {
    const level = Number.parseInt(outline, 10);
    if (level >= 1 && level <= 6) return level;
  }
  return null;
}

function getWordListInfo(el: Element): { ordered: boolean; level: number } | null {
  const cls = el.getAttribute('class') || '';
  const styles = parseInlineStyle(el.getAttribute('style'));
  const msoList = styles['mso-list'];
  const isWordList = /\bMsoListParagraph/i.test(cls) || Boolean(msoList);
  if (!isWordList) return null;

  let level = 1;
  if (msoList) {
    const lvlMatch = msoList.match(/level(\d+)/i);
    if (lvlMatch) level = Math.max(1, Number.parseInt(lvlMatch[1], 10));
  }

  // Inspect the Word mso-list:Ignore marker span (or leading text) to determine ul vs ol
  let markerText = '';
  const ignoreSpans = el.querySelectorAll('[style*="mso-list"]');
  for (const sp of Array.from(ignoreSpans)) {
    const spStyle = (sp.getAttribute('style') || '').toLowerCase();
    if (spStyle.includes('ignore')) {
      markerText = (sp.textContent || '').trim();
      break;
    }
  }
  if (!markerText) {
    markerText = (el.textContent || '').trim().slice(0, 10);
  }
  const ordered = /^(?:\d+|[a-z]|[ivxlcdm]+)[.)]\s*/i.test(markerText);
  return { ordered, level };
}

function stripWordListMarker(el: Element): void {
  const ignoreSpans = el.querySelectorAll('[style*="mso-list"]');
  let removedSpan = false;
  for (const sp of Array.from(ignoreSpans)) {
    const spStyle = (sp.getAttribute('style') || '').toLowerCase();
    if (spStyle.includes('ignore')) {
      sp.remove();
      removedSpan = true;
    }
  }
  if (removedSpan) return;

  // Fallback: strip leading bullet or numeric marker from the first text node
  const walker = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const firstText = walker.nextNode() as Text | null;
  if (firstText && firstText.nodeValue) {
    firstText.nodeValue = firstText.nodeValue.replace(
      /^\s*(?:[·•◦▪▫–—\-*§\uF0B7\uF0A7\u2022]|\d+[.)]|[a-zA-Z][.)])\s+/,
      ''
    );
  }
}

function isCellStyledAsHeader(cell: Element): boolean {
  if (cell.tagName.toLowerCase() === 'th') return true;
  const text = (cell.textContent || '').replace(/\u00A0/g, ' ').trim();
  if (!text) return true; // Ignore empty cells when checking whole-row header styling

  const cellStyle = parseInlineStyle(cell.getAttribute('style'));
  if (
    hasVisibleBackground(cellStyle['background-color'] || cellStyle['background']) ||
    Boolean(cell.getAttribute('bgcolor'))
  ) {
    return true;
  }
  if (isBoldWeight(cellStyle['font-weight'])) return true;

  // Check if all non-empty text inside the cell is bold (typical Google Docs / Word header row)
  const boldElements = cell.querySelectorAll('strong, b, [style*="font-weight"]');
  let boldText = '';
  for (const b of Array.from(boldElements)) {
    const tag = b.tagName.toLowerCase();
    const st = parseInlineStyle(b.getAttribute('style'));
    if (tag === 'strong' || tag === 'b') {
      if (!isNormalWeight(st['font-weight'])) {
        boldText += (b.textContent || '').replace(/\u00A0/g, ' ').trim();
      }
    } else if (isBoldWeight(st['font-weight'])) {
      boldText += (b.textContent || '').replace(/\u00A0/g, ' ').trim();
    }
  }
  const normalizedCell = text.replace(/\s+/g, '');
  const normalizedBold = boldText.replace(/\s+/g, '');
  return normalizedBold.length >= normalizedCell.length && normalizedCell.length > 0;
}

function filterEditorialClasses(el: Element): string {
  const raw = el.getAttribute('class') || '';
  if (!raw.trim()) return '';
  return raw
    .split(/\s+/)
    .filter((c) => PRESERVED_EDITORIAL_CLASSES.has(c))
    .join(' ');
}

function hasBlockChild(el: Element): boolean {
  for (const child of Array.from(el.children)) {
    const tag = child.tagName.toLowerCase();
    if (BLOCK_TAGS.has(tag)) return true;
  }
  return false;
}

interface SanitizeContext {
  inHeading: boolean;
  inLink: boolean;
  inPre: boolean;
  inTableHeader: boolean;
}

function preprocessWordLists(root: Element, doc: Document): void {
  // Recursively process containers that may hold consecutive Word list paragraphs
  const children = Array.from(root.children);
  for (const child of children) {
    const tag = child.tagName.toLowerCase();
    if (tag === 'div' || tag === 'section' || tag === 'article' || tag === 'td' || tag === 'th' || tag === 'blockquote') {
      preprocessWordLists(child, doc);
    }
  }

  let node = root.firstElementChild;
  while (node) {
    const tag = node.tagName.toLowerCase();
    const info = tag === 'p' ? getWordListInfo(node) : null;
    if (!info) {
      node = node.nextElementSibling;
      continue;
    }

    const listEl = doc.createElement(info.ordered ? 'ol' : 'ul');
    root.insertBefore(listEl, node);

    let curr: Element | null = node;
    while (curr && curr.tagName.toLowerCase() === 'p') {
      const currInfo = getWordListInfo(curr);
      if (!currInfo || currInfo.ordered !== info.ordered) break;
      const nextEl: Element | null = curr.nextElementSibling;
      stripWordListMarker(curr);
      const li = doc.createElement('li');
      while (curr.firstChild) {
        li.appendChild(curr.firstChild);
      }
      listEl.appendChild(li);
      curr.remove();
      curr = nextEl;
    }

    node = curr;
  }
}

function markGoogleDocsTableHeaders(root: Element): void {
  const tables = Array.from(root.querySelectorAll('table'));
  for (const table of tables) {
    if (table.querySelector('thead') || table.querySelector('th')) continue;
    const rows = Array.from(table.querySelectorAll('tr')).filter((tr) => tr.closest('table') === table);
    if (rows.length < 2) continue;

    const firstRow = rows[0];
    const cells = Array.from(firstRow.children).filter((c) => {
      const t = c.tagName.toLowerCase();
      return t === 'td' || t === 'th';
    });
    if (cells.length === 0) continue;

    const hasAnyText = cells.some((c) => (c.textContent || '').replace(/\u00A0/g, ' ').trim().length > 0);
    if (hasAnyText && cells.every((c) => isCellStyledAsHeader(c))) {
      firstRow.setAttribute('data-nht-promote-header', '1');
    }
  }
}

function sanitizeNode(node: Node, outDoc: Document, ctx: SanitizeContext): Node[] {
  if (node.nodeType === Node.TEXT_NODE) {
    const raw = node.nodeValue || '';
    if (!ctx.inPre) {
      // Collapse pure whitespace/newline indentation between block tags if empty
      if (/^[\r\n\t]+$/.test(raw)) return [];
    }
    return [outDoc.createTextNode(raw.replace(/\u00A0/g, ' '))];
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return [];
  }

  const el = node as Element;
  const rawTag = el.tagName.toLowerCase();

  // Strip Office XML namespace tags like o:p, w:sdt, v:shape
  if (rawTag.includes(':')) {
    const plain = (el.textContent || '').replace(/\u00A0/g, ' ').trim();
    if (!plain) return [];
    return sanitizeChildren(el, outDoc, ctx);
  }

  if (DROP_ENTIRELY_TAGS.has(rawTag)) {
    return [];
  }

  const styleMap = parseInlineStyle(el.getAttribute('style'));

  // Google Docs root wrapper: <b style="font-weight:normal" id="docs-internal-guid-...">
  if (
    (rawTag === 'b' || rawTag === 'strong') &&
    (isNormalWeight(styleMap['font-weight']) || (el.getAttribute('id') || '').startsWith('docs-internal-guid-'))
  ) {
    return sanitizeChildren(el, outDoc, ctx);
  }

  // Handle <span> and <font> by converting semantic inline styles into clean tags
  if (rawTag === 'span' || rawTag === 'font') {
    let nodes = sanitizeChildren(el, outDoc, ctx);
    if (nodes.length === 0) return [];

    const wantsBold = !ctx.inHeading && !ctx.inTableHeader && isBoldWeight(styleMap['font-weight']);
    const wantsItalic =
      styleMap['font-style'] === 'italic' || styleMap['font-style'] === 'oblique';
    const textDeco = styleMap['text-decoration'] || styleMap['text-decoration-line'] || '';
    const wantsStrike = textDeco.includes('line-through');
    const wantsUnderline = !ctx.inLink && textDeco.includes('underline');
    const vAlign = styleMap['vertical-align'] || '';
    const wantsSup = vAlign === 'super';
    const wantsSub = vAlign === 'sub';

    const wrap = (tagName: string) => {
      const wrapper = outDoc.createElement(tagName);
      for (const n of nodes) wrapper.appendChild(n);
      nodes = [wrapper];
    };

    if (wantsSub) wrap('sub');
    if (wantsSup) wrap('sup');
    if (wantsStrike) wrap('s');
    if (wantsUnderline) wrap('u');
    if (wantsItalic) wrap('em');
    if (wantsBold) wrap('strong');

    return nodes;
  }

  // Word / Word Online / ARIA heading paragraphs or divs (<p class="MsoHeading2">, role="heading" aria-level="2", mso-outline-level)
  if (rawTag === 'p' || rawTag === 'div') {
    const implicitHeadingLevel = getImplicitHeadingLevel(el);
    if (implicitHeadingLevel !== null) {
      const targetTag = `h${Math.max(2, Math.min(6, implicitHeadingLevel))}`;
      const hEl = outDoc.createElement(targetTag);
      for (const n of sanitizeChildren(el, outDoc, { ...ctx, inHeading: true })) {
        hEl.appendChild(n);
      }
      if (!hEl.textContent?.trim()) return [];
      return [hEl];
    }
  }

  // Headings: H1 -> H2 (hero owns H1, H2 builds TOC); H2-H6 preserved
  if (/^h[1-6]$/.test(rawTag)) {
    const targetTag = rawTag === 'h1' ? 'h2' : rawTag;
    const hEl = outDoc.createElement(targetTag);
    const preservedClass = filterEditorialClasses(el);
    if (preservedClass) hEl.setAttribute('class', preservedClass);
    for (const n of sanitizeChildren(el, outDoc, { ...ctx, inHeading: true })) {
      hEl.appendChild(n);
    }
    if (!hEl.textContent?.trim()) return [];
    return [hEl];
  }

  // Paragraphs
  if (rawTag === 'p') {
    const pEl = outDoc.createElement('p');
    for (const n of sanitizeChildren(el, outDoc, ctx)) {
      pEl.appendChild(n);
    }
    const hasMedia = Boolean(pEl.querySelector('img, br'));
    if (!hasMedia && !pEl.textContent?.trim()) return [];
    // Skip empty <p><br></p> spacer paragraphs often inserted by Google Docs
    if (
      !pEl.textContent?.trim() &&
      !pEl.querySelector('img') &&
      pEl.childNodes.length <= 1
    ) {
      return [];
    }
    return [pEl];
  }

  // Line breaks & horizontal rules
  if (rawTag === 'br') {
    return [outDoc.createElement('br')];
  }
  if (rawTag === 'hr') {
    return [outDoc.createElement('hr')];
  }

  // Inline semantic tags
  if (rawTag === 'strong' || rawTag === 'b') {
    const children = sanitizeChildren(el, outDoc, ctx);
    if (children.length === 0) return [];
    if (ctx.inHeading || ctx.inTableHeader) return children;
    const strong = outDoc.createElement('strong');
    for (const n of children) strong.appendChild(n);
    return strong.textContent?.trim() || strong.querySelector('img') ? [strong] : [];
  }

  if (rawTag === 'em' || rawTag === 'i') {
    const children = sanitizeChildren(el, outDoc, ctx);
    if (children.length === 0) return [];
    const em = outDoc.createElement('em');
    for (const n of children) em.appendChild(n);
    return em.textContent?.trim() || em.querySelector('img') ? [em] : [];
  }

  if (rawTag === 'u' || rawTag === 's' || rawTag === 'del' || rawTag === 'strike' || rawTag === 'mark' || rawTag === 'sup' || rawTag === 'sub' || rawTag === 'code') {
    const mappedTag = rawTag === 'strike' || rawTag === 'del' ? 's' : rawTag;
    const children = sanitizeChildren(el, outDoc, ctx);
    if (children.length === 0) return [];
    if (mappedTag === 'u' && ctx.inLink) return children;
    const tagEl = outDoc.createElement(mappedTag);
    for (const n of children) tagEl.appendChild(n);
    return tagEl.textContent?.trim() ? [tagEl] : [];
  }

  // Links
  if (rawTag === 'a') {
    const safeHref = sanitizeHref(el.getAttribute('href'));
    const children = sanitizeChildren(el, outDoc, { ...ctx, inLink: true });
    if (children.length === 0) return [];
    if (!safeHref) return children;
    const aEl = outDoc.createElement('a');
    aEl.setAttribute('href', safeHref);
    if (/^https?:\/\//i.test(safeHref)) {
      aEl.setAttribute('target', '_blank');
      aEl.setAttribute('rel', 'noopener noreferrer');
    }
    for (const n of children) aEl.appendChild(n);
    return [aEl];
  }

  // Images
  if (rawTag === 'img') {
    const safeSrc = sanitizeImgSrc(el.getAttribute('src'));
    if (!safeSrc) return [];
    const imgEl = outDoc.createElement('img');
    imgEl.setAttribute('src', safeSrc);
    const alt = (el.getAttribute('alt') || '').trim();
    imgEl.setAttribute('alt', alt);
    return [imgEl];
  }

  // Figures
  if (rawTag === 'figure' || rawTag === 'figcaption') {
    const fEl = outDoc.createElement(rawTag);
    const preservedClass = filterEditorialClasses(el);
    if (preservedClass) fEl.setAttribute('class', preservedClass);
    for (const n of sanitizeChildren(el, outDoc, ctx)) {
      fEl.appendChild(n);
    }
    if (!fEl.textContent?.trim() && !fEl.querySelector('img')) return [];
    return [fEl];
  }

  // Blockquotes & Preformatted code blocks
  if (rawTag === 'blockquote' || rawTag === 'pre') {
    const bEl = outDoc.createElement(rawTag);
    for (const n of sanitizeChildren(el, outDoc, { ...ctx, inPre: rawTag === 'pre' ? true : ctx.inPre })) {
      bEl.appendChild(n);
    }
    if (!bEl.textContent?.trim()) return [];
    return [bEl];
  }

  // Lists (handle Google Docs sibling nested <ul>/<ol> quirk cleanly)
  if (rawTag === 'ul' || rawTag === 'ol') {
    const listEl = outDoc.createElement(rawTag);
    const preservedClass = filterEditorialClasses(el);
    if (preservedClass) listEl.setAttribute('class', preservedClass);

    for (const child of Array.from(el.childNodes)) {
      const cleaned = sanitizeNode(child, outDoc, ctx);
      for (const c of cleaned) {
        if (c.nodeType === Node.ELEMENT_NODE) {
          const cTag = (c as Element).tagName.toLowerCase();
          if (cTag === 'li') {
            listEl.appendChild(c);
          } else if ((cTag === 'ul' || cTag === 'ol') && listEl.lastElementChild?.tagName.toLowerCase() === 'li') {
            // Attach nested list inside preceding <li> (fixes Google Docs sibling nested lists)
            listEl.lastElementChild.appendChild(c);
          } else if (cTag === 'ul' || cTag === 'ol') {
            const wrapperLi = outDoc.createElement('li');
            wrapperLi.appendChild(c);
            listEl.appendChild(wrapperLi);
          }
        }
      }
    }
    return listEl.children.length > 0 ? [listEl] : [];
  }

  if (rawTag === 'li') {
    const liEl = outDoc.createElement('li');
    for (const n of sanitizeChildren(el, outDoc, ctx)) {
      liEl.appendChild(n);
    }
    // Google Docs wraps every <li> content in <p>; unwrap single <p> (or <p> followed only by nested list)
    const elementChildren = Array.from(liEl.children);
    const firstChild = elementChildren[0];
    if (
      firstChild &&
      firstChild.tagName.toLowerCase() === 'p' &&
      elementChildren.slice(1).every((c) => {
        const t = c.tagName.toLowerCase();
        return t === 'ul' || t === 'ol';
      })
    ) {
      while (firstChild.firstChild) {
        liEl.insertBefore(firstChild.firstChild, firstChild);
      }
      firstChild.remove();
    }
    if (!liEl.textContent?.trim() && !liEl.querySelector('img')) return [];
    return [liEl];
  }

  // Tables
  if (rawTag === 'table') {
    return buildCleanTable(el, outDoc, ctx);
  }

  if (rawTag === 'caption') {
    const capEl = outDoc.createElement('caption');
    for (const n of sanitizeChildren(el, outDoc, ctx)) capEl.appendChild(n);
    return capEl.textContent?.trim() ? [capEl] : [];
  }

  // Generic containers (<div>, <section>, <article>, etc.)
  const preservedClass = filterEditorialClasses(el);
  if (preservedClass) {
    const containerTag = rawTag === 'section' || rawTag === 'div' ? rawTag : 'div';
    const cEl = outDoc.createElement(containerTag);
    cEl.setAttribute('class', preservedClass);
    const id = el.getAttribute('id');
    if (id && /^key-takeaways$/i.test(id)) cEl.setAttribute('id', id);
    for (const n of sanitizeChildren(el, outDoc, ctx)) {
      cEl.appendChild(n);
    }
    return cEl.childNodes.length > 0 ? [cEl] : [];
  }

  if (rawTag === 'div' && !hasBlockChild(el)) {
    const children = sanitizeChildren(el, outDoc, ctx);
    if (children.length === 0) return [];
    const pEl = outDoc.createElement('p');
    for (const n of children) pEl.appendChild(n);
    if (!pEl.textContent?.trim() && !pEl.querySelector('img')) return [];
    return [pEl];
  }

  // Default: unwrap container and preserve its sanitized children
  return sanitizeChildren(el, outDoc, ctx);
}

function buildCleanTable(tableEl: Element, outDoc: Document, ctx: SanitizeContext): Node[] {
  const outTable = outDoc.createElement('table');
  const preservedClass = filterEditorialClasses(tableEl);
  if (preservedClass) outTable.setAttribute('class', preservedClass);

  // Caption
  const caption = Array.from(tableEl.children).find((c) => c.tagName.toLowerCase() === 'caption');
  if (caption) {
    for (const n of sanitizeNode(caption, outDoc, ctx)) outTable.appendChild(n);
  }

  const headRows: Element[] = [];
  const bodyRows: Element[] = [];
  const footRows: Element[] = [];

  const directChildren = Array.from(tableEl.children);
  for (const child of directChildren) {
    const tag = child.tagName.toLowerCase();
    if (tag === 'thead') {
      for (const tr of Array.from(child.children)) {
        if (tr.tagName.toLowerCase() === 'tr') headRows.push(tr);
      }
    } else if (tag === 'tbody') {
      for (const tr of Array.from(child.children)) {
        if (tr.tagName.toLowerCase() === 'tr') bodyRows.push(tr);
      }
    } else if (tag === 'tfoot') {
      for (const tr of Array.from(child.children)) {
        if (tr.tagName.toLowerCase() === 'tr') footRows.push(tr);
      }
    } else if (tag === 'tr') {
      bodyRows.push(child);
    }
  }

  // Promote header rows if table had no <thead>
  if (headRows.length === 0 && bodyRows.length > 0) {
    // 1. Leading rows made entirely of <th>
    while (bodyRows.length > 0) {
      const cells = Array.from(bodyRows[0].children).filter((c) => {
        const t = c.tagName.toLowerCase();
        return t === 'td' || t === 'th';
      });
      if (cells.length > 0 && cells.every((c) => c.tagName.toLowerCase() === 'th')) {
        headRows.push(bodyRows.shift()!);
      } else {
        break;
      }
    }
    // 2. Or row 0 marked as header from Google Docs / Word bold/shaded detection
    if (headRows.length === 0 && bodyRows.length >= 2 && bodyRows[0].getAttribute('data-nht-promote-header') === '1') {
      headRows.push(bodyRows.shift()!);
    }
  }

  const buildRow = (tr: Element, forceHeaderCells: boolean): HTMLTableRowElement | null => {
    const outTr = outDoc.createElement('tr');
    const cells = Array.from(tr.children).filter((c) => {
      const t = c.tagName.toLowerCase();
      return t === 'td' || t === 'th';
    });
    if (cells.length === 0) return null;

    for (const cell of cells) {
      const isHeader = forceHeaderCells || cell.tagName.toLowerCase() === 'th';
      const outCell = outDoc.createElement(isHeader ? 'th' : 'td');

      const colspan = Number.parseInt(cell.getAttribute('colspan') || '', 10);
      if (!Number.isNaN(colspan) && colspan > 1) outCell.setAttribute('colspan', String(colspan));
      const rowspan = Number.parseInt(cell.getAttribute('rowspan') || '', 10);
      if (!Number.isNaN(rowspan) && rowspan > 1) outCell.setAttribute('rowspan', String(rowspan));

      for (const n of sanitizeChildren(cell, outDoc, { ...ctx, inTableHeader: isHeader })) {
        outCell.appendChild(n);
      }

      // Unwrap single <p> inside <td>/<th> (Google Docs wraps every cell in <p>)
      const nonEmptyNodes = Array.from(outCell.childNodes).filter(
        (n) => n.nodeType !== Node.TEXT_NODE || Boolean((n.nodeValue || '').trim())
      );
      if (
        nonEmptyNodes.length === 1 &&
        nonEmptyNodes[0].nodeType === Node.ELEMENT_NODE &&
        (nonEmptyNodes[0] as Element).tagName.toLowerCase() === 'p'
      ) {
        const onlyP = nonEmptyNodes[0] as Element;
        while (onlyP.firstChild) {
          outCell.insertBefore(onlyP.firstChild, onlyP);
        }
        onlyP.remove();
      }

      outTr.appendChild(outCell);
    }

    return outTr;
  };

  if (headRows.length > 0) {
    const thead = outDoc.createElement('thead');
    for (const tr of headRows) {
      const built = buildRow(tr, true);
      if (built) thead.appendChild(built);
    }
    if (thead.children.length > 0) outTable.appendChild(thead);
  }

  if (bodyRows.length > 0) {
    const tbody = outDoc.createElement('tbody');
    for (const tr of bodyRows) {
      const built = buildRow(tr, false);
      if (built) tbody.appendChild(built);
    }
    if (tbody.children.length > 0) outTable.appendChild(tbody);
  }

  if (footRows.length > 0) {
    const tfoot = outDoc.createElement('tfoot');
    for (const tr of footRows) {
      const built = buildRow(tr, false);
      if (built) tfoot.appendChild(built);
    }
    if (tfoot.children.length > 0) outTable.appendChild(tfoot);
  }

  return outTable.querySelector('tr') ? [outTable] : [];
}

function sanitizeChildren(el: Element, outDoc: Document, ctx: SanitizeContext): Node[] {
  const results: Node[] = [];
  for (const child of Array.from(el.childNodes)) {
    results.push(...sanitizeNode(child, outDoc, ctx));
  }
  return results;
}

/**
 * Sanitizes HTML from the clipboard (Google Docs, Word, Notion, Web) into
 * clean semantic HTML preserving headings, tables, lists, links, and formatting.
 */
export function sanitizePastedHtml(rawHtml: string): string {
  if (!rawHtml || !rawHtml.trim()) return '';

  // Strip Word conditional comments & HTML comments before parsing
  const preCleaned = rawHtml
    .replace(/<!--\[if[\s\S]*?<!\[endif\]-->/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  const parser = new DOMParser();
  const parsedDoc = parser.parseFromString(preCleaned, 'text/html');
  const body = parsedDoc.body;
  if (!body) return '';

  // 1. Detect Google Docs / Word table header rows before styles are stripped
  markGoogleDocsTableHeaders(body);
  // 2. Convert Microsoft Word MsoListParagraph blocks into semantic <ul>/<ol>
  preprocessWordLists(body, parsedDoc);

  // 3. Walk DOM and build clean semantic fragment
  const outDoc = document.implementation.createHTMLDocument('');
  const outContainer = outDoc.createElement('div');
  const nodes = sanitizeChildren(body, outDoc, {
    inHeading: false,
    inLink: false,
    inPre: false,
    inTableHeader: false,
  });

  // Wrap stray top-level inline nodes into <p> when mixed with block elements
  const hasAnyBlock = nodes.some(
    (n) => n.nodeType === Node.ELEMENT_NODE && BLOCK_TAGS.has((n as Element).tagName.toLowerCase())
  );

  if (hasAnyBlock) {
    let inlineBuffer: Node[] = [];
    const flushInline = () => {
      const meaningful = inlineBuffer.some(
        (n) =>
          (n.nodeType === Node.TEXT_NODE && Boolean((n.nodeValue || '').trim())) ||
          n.nodeType === Node.ELEMENT_NODE
      );
      if (meaningful) {
        const p = outDoc.createElement('p');
        for (const n of inlineBuffer) p.appendChild(n);
        outContainer.appendChild(p);
      }
      inlineBuffer = [];
    };

    for (const n of nodes) {
      if (n.nodeType === Node.ELEMENT_NODE && BLOCK_TAGS.has((n as Element).tagName.toLowerCase())) {
        flushInline();
        outContainer.appendChild(n);
      } else {
        inlineBuffer.push(n);
      }
    }
    flushInline();
  } else {
    for (const n of nodes) outContainer.appendChild(n);
  }

  return outContainer.innerHTML.trim();
}

function formatInlineMarkdown(line: string): string {
  let out = escapeHtml(line);
  // Inline links [label](url)
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  // Inline code `code`
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Bold **text**
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic *text*
  out = out.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
  return out;
}

function parsePipeRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((cell) => cell.trim());
}

function isPipeSeparator(line: string): boolean {
  const cells = parsePipeRow(line);
  return cells.length >= 2 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}

/**
 * Converts plain text (or Markdown-formatted plain text) into clean HTML
 * when the clipboard does not include text/html.
 */
export function convertPlainTextToHtml(rawText: string): string {
  const normalized = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (!normalized.trim()) return '';

  const lines = normalized.split('\n');
  const blocks: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push('<hr />');
      i += 1;
      continue;
    }

    // Markdown headings (# .. ######)
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const level = Math.max(2, Math.min(6, headingMatch[1].length));
      blocks.push(`<h${level}>${formatInlineMarkdown(headingMatch[2].trim())}</h${level}>`);
      i += 1;
      continue;
    }

    // Markdown pipe table
    if (trimmed.includes('|') && i + 1 < lines.length && isPipeSeparator(lines[i + 1])) {
      const headerCells = parsePipeRow(trimmed);
      i += 2;
      const bodyRows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|')) {
        bodyRows.push(parsePipeRow(lines[i]));
        i += 1;
      }
      const theadHtml = `<thead><tr>${headerCells
        .map((c) => `<th>${formatInlineMarkdown(c)}</th>`)
        .join('')}</tr></thead>`;
      const tbodyHtml =
        bodyRows.length > 0
          ? `<tbody>${bodyRows
              .map((r) => `<tr>${r.map((c) => `<td>${formatInlineMarkdown(c)}</td>`).join('')}</tr>`)
              .join('')}</tbody>`
          : '';
      blocks.push(`<table>${theadHtml}${tbodyHtml}</table>`);
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(formatInlineMarkdown(lines[i].trim().replace(/^>\s?/, '')));
        i += 1;
      }
      blocks.push(`<blockquote><p>${quoteLines.join('<br />')}</p></blockquote>`);
      continue;
    }

    // Unordered list
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(`<li>${formatInlineMarkdown(lines[i].trim().replace(/^[-*•]\s+/, ''))}</li>`);
        i += 1;
      }
      blocks.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        items.push(`<li>${formatInlineMarkdown(lines[i].trim().replace(/^\d+[.)]\s+/, ''))}</li>`);
        i += 1;
      }
      blocks.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    // Regular paragraph (group consecutive non-empty plain lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i].trim();
      if (
        !cur ||
        /^#{1,6}\s+/.test(cur) ||
        /^[-*•]\s+/.test(cur) ||
        /^\d+[.)]\s+/.test(cur) ||
        cur.startsWith('> ') ||
        /^(?:-{3,}|\*{3,}|_{3,})$/.test(cur) ||
        (cur.includes('|') && i + 1 < lines.length && isPipeSeparator(lines[i + 1]))
      ) {
        break;
      }
      paraLines.push(formatInlineMarkdown(cur));
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push(`<p>${paraLines.join('<br />')}</p>`);
    }
  }

  return blocks.join('\n');
}
