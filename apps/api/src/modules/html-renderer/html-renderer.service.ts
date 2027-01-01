import fs from 'node:fs';
import path from 'node:path';
import { PublicationStatus, SeoEntityType } from '@prisma/client';
import { env } from '../../config/env';
import { prisma } from '../../config/prisma';
import { recordActivityLog } from '../../utils/audit';
import { BadRequestError, NotFoundError } from '../../utils/httpError';
import { sanitizeRichHtml } from '../../utils/sanitize';
import { getAdminBlogById } from '../blogs/blogs.service';
import { getAdminRegionById } from '../destinations/destinations.service';
import { getAdminTrekById } from '../packages/packages.service';
import { getAdminTourById } from '../tours/tours.service';
import { renderContactStructuredSection } from './contact.renderer';
import { BUNDLED_PARTIALS } from './bundled-partials';
import { BUNDLED_PAGE_ASSETS } from './bundled-page-assets';
import { renderNepalTourPackagesStructuredSection } from './nepal-tour-packages.renderer';
import { renderAboutUsStructuredSection } from './about-us.renderer';
import { renderBlogsPageStructuredSection } from './blogs-page.renderer';
import { renderFixedDeparturesStructuredSection } from './fixed-departures.renderer';
import { renderNewsPageStructuredSection } from './news-page.renderer';
import { renderCareersStructuredSection } from './careers.renderer';
import { renderCsrStructuredSection } from './csr.renderer';
import {
  renderCustomPlanPageComposition,
  renderCustomPlanStructuredSection,
} from './custom-plan.renderer';
import {
  renderEquipmentChecklistPageComposition,
  renderEquipmentChecklistStructuredSection,
} from './equipment-checklist.renderer';
import { renderLegalDocumentsStructuredSection } from './legal-documents.renderer';
import { renderTrekkingRegionsStructuredSection } from './trekking-regions.renderer';
import {
  renderTravelGuidePageComposition,
  renderTravelGuideStructuredSection,
} from './nepal-travel-guide.renderer';
import {
  TREKS_HUB_FILTER_INLINE_SCRIPT,
  type TreksHubTrekItem,
  renderTreksHubStructuredSection,
} from './treks-hub.renderer';
import { renderPrivacyPolicyStructuredSection } from './privacy-policy.renderer';
import { renderTermsConditionsStructuredSection } from './terms-and-conditions.renderer';
import {
  renderNepalVisaPageComposition,
  renderNepalVisaStructuredSection,
} from './nepal-visa.renderer';
import { renderMedicalKitStructuredSection } from './medical-kit.renderer';
import {
  renderTravelInsurancePageComposition,
  renderTravelInsuranceStructuredSection,
} from './travel-insurance.renderer';
import {
  TEAM_PAGE_INLINE_STYLE,
  renderTeamStructuredSection,
} from './team.renderer';
import {
  buildGuideProfilePersonJsonLd,
  renderGuideProfilePageComposition,
} from './guide-profile.renderer';
import { renderReviewsPageStructuredSection } from './reviews.renderer';
import {
  PEAK_CLIMBING_INLINE_STYLE,
  renderPeakClimbingStructuredSection,
} from './peak-climbing.renderer';
import { renderWhyUsStructuredSection } from './why-us.renderer';
import {
  RESTRICTED_AREA_INLINE_STYLE,
  renderRestrictedAreaStructuredSection,
} from './restricted-area.renderer';

export type RenderEntityType = 'trek' | 'tour' | 'blog' | 'page' | 'region';

export interface RenderHtmlResult {
  entityType: RenderEntityType;
  entityId: string;
  slug: string;
  title: string;
  status: string;
  relativePath: string;
  filename: string;
  html: string;
  byteSize: number;
  canWriteToDisk: boolean;
  writtenToDisk: boolean;
  writtenAbsolutePath: string | null;
  warnings: string[];
}

interface RenderActor {
  actorId: string;
  ipAddress?: string;
  userAgent?: string;
}

const SITE_ORIGIN = 'https://namastehikingtrek.com';

const TREK_REGION_HUB_MAP: Record<string, { slug: string; name: string }> = {
  'everest-region-treks': { slug: 'everest-region-treks/', name: 'Everest Region' },
  'annapurna-region-treks': { slug: 'annapurna-region-treks/', name: 'Annapurna Region' },
  'langtang-region-treks': { slug: 'langtang-region-treks/', name: 'Langtang Region' },
  'manaslu-region-treks': { slug: 'manaslu-region-treks/', name: 'Manaslu Region' },
  'mustang-region-treks': { slug: 'mustang-region-treks/', name: 'Mustang Region' },
  'dolpo-region-treks': { slug: 'dolpo-region-treks/', name: 'Dolpo Region' },
  'kanchenjunga-region-treks': { slug: 'kanchenjunga-region-treks/', name: 'Kanchenjunga Region' },
  'makalu-region-treks': { slug: 'makalu-region-treks/', name: 'Makalu Region' },
  'rolwaling-region-treks': { slug: 'rolwaling-region-treks/', name: 'Rolwaling Region' },
  'ganesh-himal-region-treks': { slug: 'ganesh-himal-region-treks/', name: 'Ganesh Himal Region' },
  'dhaulagiri-far-west-treks': { slug: 'trekking-regions-nepal/', name: 'Nepal Trekking Regions' },
};

export function resolveRepoRoot(): string | null {
  if (process.env.VERCEL) {
    return null;
  }
  const candidates = [
    process.cwd(),
    path.resolve(process.cwd(), '..'),
    path.resolve(process.cwd(), '../..'),
    path.resolve(__dirname, '../../../..'),
    path.resolve(__dirname, '../../../../..'),
  ];

  for (const dir of candidates) {
    const partialsHeader = path.join(dir, 'partials', 'header.html');
    const indexCss = path.join(dir, 'index.css');
    if (fs.existsSync(partialsHeader) && fs.existsSync(indexCss)) {
      return dir;
    }
  }
  return null;
}

function readRepoFile(repoRoot: string | null, relPath: string): string | null {
  if (repoRoot) {
    const full = path.join(repoRoot, relPath);
    if (fs.existsSync(full)) {
      return fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
    }
  }
  const normalized = relPath.replace(/\\/g, '/').replace(/^\/+/, '');
  return BUNDLED_PARTIALS[normalized] ?? null;
}

function escapePlainHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const RICH_HTML_ALLOWED_TAGS = new Set([
  'p', 'br', 'b', 'strong', 'i', 'em', 'u', 's', 'strike', 'del', 'ins',
  'sub', 'sup', 'span', 'font', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'hr', 'a', 'img',
  'figure', 'figcaption', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td',
  'colgroup', 'col', 'video', 'source', 'iframe',
]);

const RICH_HTML_VOID_TAGS = new Set(['br', 'hr', 'img', 'col', 'source']);

const SAFE_CSS_PROPS = new Set([
  'color', 'background-color', 'background', 'text-align', 'font-weight',
  'font-style', 'text-decoration', 'font-size', 'line-height',
  'margin', 'margin-top', 'margin-bottom', 'margin-left', 'margin-right',
  'padding', 'padding-top', 'padding-bottom', 'padding-left', 'padding-right',
  'border', 'border-left', 'border-top', 'border-right', 'border-bottom',
  'border-radius', 'width', 'max-width', 'height', 'position', 'top', 'left',
  'overflow', 'object-position', 'display',
]);

function sanitizeRichCssStyle(rawStyle: string): string {
  const safeDecls: string[] = [];
  for (const part of rawStyle.split(';')) {
    const colon = part.indexOf(':');
    if (colon === -1) continue;
    const prop = part.slice(0, colon).trim().toLowerCase();
    const val = part.slice(colon + 1).trim();
    if (!SAFE_CSS_PROPS.has(prop) || !val) continue;
    if (/expression\s*\(|javascript:|vbscript:|url\s*\(|@import|behavior:/i.test(val)) continue;
    safeDecls.push(`${prop}:${val}`);
  }
  return safeDecls.join(';');
}

function isSafeRichUrl(rawUrl: string, kind: 'href' | 'src' | 'iframe'): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (/^(?:javascript|vbscript|data):/i.test(trimmed)) return false;
  if (kind === 'iframe') {
    return /^https:\/\/(?:www\.youtube(?:-nocookie)?\.com\/embed\/|player\.vimeo\.com\/video\/)/i.test(trimmed);
  }
  if (kind === 'href') {
    return /^(?:https?:\/\/|\/|mailto:|tel:|#)/i.test(trimmed);
  }
  return /^(?:https?:\/\/|\/|[a-zA-Z0-9_./-]+)/.test(trimmed);
}

function sanitizeParagraphRichHtml(raw: string): string {
  let html = raw
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|object|applet|form|textarea|select|input|button|meta|link|base)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|object|embed|applet|form|input|button|meta|link|base)\b[^>]*\/?>/gi, '');

  html = html.replace(/<(\/?)([a-z][a-z0-9]*)([^>]*)>/gi, (_full, slash: string, rawTag: string, rawAttrs: string) => {
    const tag = rawTag.toLowerCase();
    if (!RICH_HTML_ALLOWED_TAGS.has(tag)) return '';
    if (slash) {
      return RICH_HTML_VOID_TAGS.has(tag) ? '' : `</${tag}>`;
    }

    const attrsOut: string[] = [];
    let hasBlankTarget = false;
    let hasRel = false;
    let hasValidIframeSrc = false;

    const attrRe = /([a-z][a-z0-9-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/gi;
    let m: RegExpExecArray | null;
    while ((m = attrRe.exec(rawAttrs)) !== null) {
      const name = m[1].toLowerCase();
      const val = m[2] ?? m[3] ?? m[4] ?? '';
      if (name.startsWith('on')) continue;

      if (name === 'href' && tag === 'a') {
        if (isSafeRichUrl(val, 'href')) attrsOut.push(`href="${escapePlainHtml(val.trim())}"`);
      } else if (name === 'src' && (tag === 'img' || tag === 'video' || tag === 'source' || tag === 'iframe')) {
        const kind = tag === 'iframe' ? 'iframe' : 'src';
        if (isSafeRichUrl(val, kind)) {
          attrsOut.push(`src="${escapePlainHtml(val.trim())}"`);
          if (tag === 'iframe') hasValidIframeSrc = true;
        }
      } else if (name === 'style') {
        const cleanStyle = sanitizeRichCssStyle(val);
        if (cleanStyle) attrsOut.push(`style="${escapePlainHtml(cleanStyle)}"`);
      } else if (name === 'target' && tag === 'a') {
        if (val === '_blank' || val === '_self') {
          attrsOut.push(`target="${val}"`);
          if (val === '_blank') hasBlankTarget = true;
        }
      } else if (name === 'rel' && tag === 'a') {
        attrsOut.push(`rel="${escapePlainHtml(val)}"`);
        hasRel = true;
      } else if (
        ['class', 'alt', 'title', 'align', 'color', 'colspan', 'rowspan', 'width', 'height', 'loading', 'decoding', 'allow'].includes(name)
      ) {
        attrsOut.push(`${name}="${escapePlainHtml(val)}"`);
      } else if (name === 'controls' && tag === 'video') {
        attrsOut.push('controls');
      } else if (name === 'allowfullscreen' && tag === 'iframe') {
        attrsOut.push('allowfullscreen');
      }
    }

    if (tag === 'iframe' && !hasValidIframeSrc) return '';
    if (hasBlankTarget && !hasRel) attrsOut.push('rel="noopener noreferrer"');

    const attrStr = attrsOut.length ? ` ${attrsOut.join(' ')}` : '';
    return `<${tag}${attrStr}>`;
  });

  // Unwrap a single redundant plain <p>...</p> so inline <p class="...">${escapeHtml(...)}</p> stays valid HTML
  const trimmed = html.trim();
  const singleP = trimmed.match(/^<p>([\s\S]*)<\/p>$/i);
  if (singleP && !/<\/?p\b/i.test(singleP[1]) && !/<(?:div|ul|ol|table|blockquote|pre|h[1-6]|figure|hr)\b/i.test(singleP[1])) {
    return singleP[1];
  }
  return html;
}

function escapeHtml(raw: unknown): string {
  const str = String(raw ?? '');
  if (!str) return '';
  if (/<[a-z!/]/i.test(str)) {
    return sanitizeParagraphRichHtml(str);
  }
  return escapePlainHtml(str);
}

function escapeAttr(raw: unknown): string {
  return escapePlainHtml(raw);
}

function formatInlineGuideText(raw: string): string {
  const escaped = escapeHtml(raw);
  return escaped
    .replace(/&lt;strong&gt;([\s\S]*?)&lt;\/strong&gt;/gi, '<strong>$1</strong>')
    .replace(/&lt;em&gt;([\s\S]*?)&lt;\/em&gt;/gi, '<em>$1</em>');
}

function safeJsonLdScript(obj: unknown): string {
  const json = JSON.stringify(obj, null, 2).replace(/<\//g, '<\\/');
  return `<script type="application/ld+json">\n${json}\n</script>`;
}

function resolveAssetUrl(src: string | null | undefined, rootPrefix: string, fallback: string): string {
  const val = String(src || '').trim();
  if (!val) return `${rootPrefix}${fallback}`;
  if (/^https?:\/\//i.test(val) || val.startsWith('/')) return val;
  const cleaned = val.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
  return `${rootPrefix}${cleaned}`;
}

function resolveAbsoluteAssetUrl(src: string | null | undefined, fallbackRel: string): string {
  const val = String(src || '').trim();
  if (!val) return `${SITE_ORIGIN}/${fallbackRel}`;
  if (/^https?:\/\//i.test(val)) return val;
  const cleaned = val.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
  return `${SITE_ORIGIN}/${cleaned}`;
}

function formatPrice(currency: string | undefined, amount: unknown): string {
  const code = (currency || 'USD').toUpperCase();
  const num = Number(amount);
  const symbol = code === 'USD' ? '$' : `${code} `;
  if (!Number.isFinite(num)) return `${symbol}0`;
  return Number.isInteger(num)
    ? `${symbol}${num.toLocaleString('en-US')}`
    : `${symbol}${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDifficulty(raw: string | undefined): string {
  const s = String(raw || 'MODERATE').toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ');
}

function splitParagraphs(text: string): string[] {
  return String(text || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function renderSiteShell(repoRoot: string | null, rootPrefix: string): { headerHtml: string; footerHtml: string } {
  const rawHeader = readRepoFile(repoRoot, 'partials/header.html');
  const rawFooter = readRepoFile(repoRoot, 'partials/footer.html');

  const headerHtml = rawHeader
    ? rawHeader.replaceAll('{{ROOT}}', rootPrefix).trimEnd()
    : `  <header class="main-header">
    <div class="container flex-between">
      <a href="${rootPrefix}index.html" class="logo-brand" aria-label="Namaste Hiking Trek">
        <img src="${rootPrefix}images/logo.png" alt="Namaste Hiking Trek Logo" width="52" height="52">
        <div class="logo-text-group">
          <span class="brand-title">NAMASTE</span>
          <span class="brand-subtitle">HIKING TREK</span>
        </div>
      </a>
      <nav aria-label="Primary Navigation">
        <ul class="nav-menu">
          <li><a href="${rootPrefix}nepal-trekking-packages/" class="nav-link">All Treks</a></li>
          <li><a href="${rootPrefix}nepal-tour-packages/" class="nav-link">Tours</a></li>
          <li><a href="${rootPrefix}blogs.html" class="nav-link">Blog</a></li>
          <li><a href="${rootPrefix}contact.html" class="nav-link">Contact</a></li>
        </ul>
      </nav>
    </div>
  </header>`;

  const footerHtml = rawFooter
    ? rawFooter.replaceAll('{{ROOT}}', rootPrefix).trimEnd()
    : `  <footer class="site-luxury-footer">
    <div class="container" style="padding: 32px 0; text-align: center; color: #94a3b8;">
      <p>&copy; ${new Date().getFullYear()} Namaste Hiking Trek. All rights reserved.</p>
    </div>
  </footer>`;

  return {
    headerHtml: `<!-- SITE_HEADER_START -->\n${headerHtml}\n  <!-- SITE_HEADER_END -->`,
    footerHtml: `<!-- SITE_FOOTER_START -->\n${footerHtml}\n  <!-- SITE_FOOTER_END -->`,
  };
}

function buildFaqCategoryLabel(catKey: string): string {
  const map: Record<string, string> = {
    general: 'General Information',
    permits: 'Permits and Logistic',
    accommodation: 'Accommodation and Food',
    health: 'Health and Safety',
    payments: 'Payments &amp; Extra Costs',
    packing: 'Gear &amp; Packing',
    flights: 'Flights &amp; Transport',
  };
  return map[catKey.toLowerCase()] || escapeHtml(catKey.charAt(0).toUpperCase() + catKey.slice(1));
}

function getFaqCategoryIconSvg(catKey: string): string {
  switch (catKey.toLowerCase()) {
    case 'permits':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>';
    case 'health':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>';
    case 'payments':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>';
    case 'accommodation':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><path d="M3 13h18"></path></svg>';
    case 'packing':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line></svg>';
    case 'flights':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.2-1.1.7l-1.2 2.6L9 13l-3 3-3-.5L1 17l4.5 1.5L7 23l1.5-2-.5-3 3-3 3.5 6.5 2.6-1.2c.5-.2.8-.6.7-1.1z"></path></svg>';
    default:
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>';
  }
}

function formatPackingEssentialNotice(rawNotice: string, isTour: boolean): string {
  const defaultNotice = isTour
    ? 'Comfort-first Nepal touring essentials — Light Soft Bag Recommended'
    : "Don’t have it? Rent it with us — USD 1/day per item";
  const text = String(rawNotice || '').trim() || defaultNotice;
  const dashIdx = text.lastIndexOf(' — ');
  if (dashIdx > 0) {
    const lead = escapeHtml(text.slice(0, dashIdx).trim());
    const highlight = escapeHtml(text.slice(dashIdx + 3).trim());
    return `${lead} — <strong>${highlight}</strong>`;
  }
  return escapeHtml(text);
}

function renderPackingItemContentHtml(rawItem: string, isTour: boolean): {
  ariaLabel: string;
  labelHtml: string;
  descHtml: string;
} {
  const item = String(rawItem || '').trim();
  if (!item) {
    return { ariaLabel: '', labelHtml: '', descHtml: '' };
  }

  const lastEmDashIdx = item.lastIndexOf(' — ');
  const lastEnDashIdx = item.lastIndexOf(' – ');
  const dashSplitIdx = Math.max(lastEmDashIdx, lastEnDashIdx);

  if (dashSplitIdx > 0) {
    const name = item.slice(0, dashSplitIdx).trim();
    const rest = item.slice(dashSplitIdx + 3).trim();
    const bulletIdx = rest.lastIndexOf(' • ');
    const note = bulletIdx >= 0 ? rest.slice(0, bulletIdx).trim() : rest;
    const qty = bulletIdx >= 0 ? rest.slice(bulletIdx + 3).trim() : '';

    if (isTour) {
      const ariaParts = [name, note].filter(Boolean).join(': ');
      const ariaLabel = qty ? `${ariaParts} (${qty})` : ariaParts;
      const labelHtml = note
        ? `<strong>${escapeHtml(name)}:</strong> ${escapeHtml(note)}`
        : `<strong>${escapeHtml(name)}</strong>`;
      const descHtml = qty ? `\n                  <span class="gear-item-desc"><strong>${escapeHtml(qty)}</strong></span>` : '';
      return { ariaLabel, labelHtml, descHtml };
    }

    const descParts: string[] = [];
    if (note) descParts.push(escapeHtml(note));
    if (qty) descParts.push(`<strong>${escapeHtml(qty)}</strong>`);
    return {
      ariaLabel: name || item,
      labelHtml: escapeHtml(name || item),
      descHtml: descParts.length
        ? `\n                  <span class="gear-item-desc">${descParts.join(' • ')}</span>`
        : '',
    };
  }

  const bulletIdx = item.lastIndexOf(' • ');
  if (bulletIdx > 0) {
    const name = item.slice(0, bulletIdx).trim();
    const qty = item.slice(bulletIdx + 3).trim();
    return {
      ariaLabel: name || item,
      labelHtml: escapeHtml(name || item),
      descHtml: qty
        ? `\n                  <span class="gear-item-desc"><strong>${escapeHtml(qty)}</strong></span>`
        : '',
    };
  }

  const colonIdx = item.indexOf(': ');
  if (colonIdx > 0 && colonIdx <= 100 && !/^https?$/i.test(item.slice(0, colonIdx))) {
    const name = item.slice(0, colonIdx).trim();
    const desc = item.slice(colonIdx + 2).trim();
    return {
      ariaLabel: item,
      labelHtml: `<strong>${escapeHtml(name)}:</strong> ${escapeHtml(desc)}`,
      descHtml: '',
    };
  }

  return {
    ariaLabel: item,
    labelHtml: escapeHtml(item),
    descHtml: '',
  };
}

const DATES_MONTH_CODES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DATES_MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parseIsoOrTextDate(raw: string, fallbackYear?: number): {
  year: number;
  monthIndex: number;
  day: number;
  iso: string;
} | null {
  const s = String(raw || '').trim();
  if (!s) return null;

  const isoMatch = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const monthIndex = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    if (monthIndex >= 0 && monthIndex < 12 && day >= 1 && day <= 31) {
      return {
        year,
        monthIndex,
        day,
        iso: `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      };
    }
  }

  const yearMatch = s.match(/\b(20\d{2})\b/);
  const resolvedYear = yearMatch ? Number(yearMatch[1]) : fallbackYear || new Date().getFullYear();

  const monthFirst = s.match(/\b([A-Za-z]{3,9})\s+(\d{1,2})\b/);
  if (monthFirst) {
    const token = monthFirst[1].toLowerCase();
    const monthIndex = DATES_MONTH_CODES.findIndex((m) => token.startsWith(m.toLowerCase()));
    const day = Number(monthFirst[2]);
    if (monthIndex >= 0 && day >= 1 && day <= 31) {
      return {
        year: resolvedYear,
        monthIndex,
        day,
        iso: `${resolvedYear}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      };
    }
  }

  const dayFirst = s.match(/\b(\d{1,2})\s+([A-Za-z]{3,9})\b/);
  if (dayFirst) {
    const day = Number(dayFirst[1]);
    const token = dayFirst[2].toLowerCase();
    const monthIndex = DATES_MONTH_CODES.findIndex((m) => token.startsWith(m.toLowerCase()));
    if (monthIndex >= 0 && day >= 1 && day <= 31) {
      return {
        year: resolvedYear,
        monthIndex,
        day,
        iso: `${resolvedYear}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      };
    }
  }

  return null;
}

function getDeparturePillMeta(statusRaw?: string): { text: string; tone: string; className: string } {
  const text = String(statusRaw || 'AVAILABLE').trim().toUpperCase() || 'AVAILABLE';
  if (text.includes('SOLD') || text.includes('FULL') || text.includes('CLOSED')) {
    return { text, tone: 'soldout', className: 'departure-status-pill departure-status-pill--soldout' };
  }
  if (text.includes('LIMIT') || text.includes('FAST') || text.includes('FEW') || text.includes('LAST')) {
    return { text, tone: 'limited', className: 'departure-status-pill departure-status-pill--limited' };
  }
  if (text.includes('GUARANTEED')) {
    return { text, tone: 'guaranteed', className: 'departure-status-pill departure-status-pill--guaranteed' };
  }
  return { text, tone: 'available', className: 'departure-status-pill' };
}

function renderDatesSectionHtml(params: {
  title: string;
  slug?: string;
  durationDays: number;
  defaultPriceText: string;
  isTour: boolean;
  bookingDates?: {
    heading?: string;
    intro?: string;
    privateDatesEnabled?: boolean;
    privateNote?: string;
    departures?: Array<{
      startDate?: string;
      endDate?: string;
      spotsLeft?: string;
      status?: string;
      price?: string;
    }>;
  } | null;
}): string {
  const { title, slug, defaultPriceText, isTour, bookingDates } = params;
  const durationDays = Math.max(1, Number(params.durationDays) || 1);
  const daysWord = durationDays === 1 ? 'Day' : 'Days';
  const heading = String(bookingDates?.heading || '').trim() || `Booking Dates & Availability for ${title}`;
  const intro = String(bookingDates?.intro || '').trim();
  const privateDatesEnabled = bookingDates?.privateDatesEnabled !== false;
  const privateNote = String(bookingDates?.privateNote || '').trim();
  const rawDepartures = Array.isArray(bookingDates?.departures) ? bookingDates!.departures : [];
  const entityLabel = isTour ? 'Tour' : 'Trek';
  const initialVisible = 4;

  const shiftYearTokens = (text: string, deltaYears: number): string =>
    deltaYears ? text.replace(/\b(20\d{2})\b/g, (_, yr) => String(Number(yr) + deltaYears)) : text;

  const rawParsedDepartures = rawDepartures
    .filter((d) => String(d?.startDate || '').trim() || String(d?.endDate || '').trim())
    .map((d) => {
      const startRaw = String(d.startDate || '').trim();
      const endRaw = String(d.endDate || '').trim();
      const startHasExplicitYear = /\b20\d{2}\b/.test(startRaw);
      const endYearMatch = endRaw.match(/\b(20\d{2})\b/);
      const fallbackYear = endYearMatch ? Number(endYearMatch[1]) : undefined;
      let startParsed = parseIsoOrTextDate(startRaw, fallbackYear);
      const endParsed = parseIsoOrTextDate(endRaw, startParsed?.year || fallbackYear);

      // Handle cross-year ranges like "Dec 25" -> "Jan 7, 2027" where startDate omits the year
      if (!startHasExplicitYear && startParsed && endParsed && startParsed.year === endParsed.year && startParsed.monthIndex > endParsed.monthIndex) {
        const adjustedYear = endParsed.year - 1;
        startParsed = {
          ...startParsed,
          year: adjustedYear,
          iso: `${adjustedYear}-${String(startParsed.monthIndex + 1).padStart(2, '0')}-${String(startParsed.day).padStart(2, '0')}`,
        };
      }

      let rangeLabel = '';
      if (startParsed && endParsed) {
        rangeLabel =
          startParsed.year === endParsed.year
            ? `${DATES_MONTH_SHORT[startParsed.monthIndex]} ${startParsed.day} – ${DATES_MONTH_SHORT[endParsed.monthIndex]} ${endParsed.day}, ${endParsed.year}`
            : `${DATES_MONTH_SHORT[startParsed.monthIndex]} ${startParsed.day}, ${startParsed.year} – ${DATES_MONTH_SHORT[endParsed.monthIndex]} ${endParsed.day}, ${endParsed.year}`;
      } else if (startRaw && endRaw) {
        rangeLabel = `${startRaw} – ${endRaw}`;
      } else {
        rangeLabel = startRaw || endRaw;
      }

      const pill = getDeparturePillMeta(d.status);
      const year = startParsed ? String(startParsed.year) : '';
      const monthIndex = startParsed ? startParsed.monthIndex : 99;
      const monthAbbr = startParsed ? DATES_MONTH_CODES[startParsed.monthIndex] : 'TBD';
      const dayValue = startParsed ? startParsed.day : 99;
      const dayNum = startParsed ? String(startParsed.day).padStart(2, '0') : '--';
      const priceVal = String(d.price || '').trim() || defaultPriceText;
      const spotsLeft = String(d.spotsLeft || '').trim();
      const inquiryRange = rangeLabel.replace('–', '-');

      return {
        year,
        monthIndex,
        monthAbbr,
        dayValue,
        dayNum,
        isoStart: startParsed?.iso || '',
        displayTitle: `${rangeLabel} (${durationDays} ${daysWord})`,
        inquiryTitle: `${title} (${inquiryRange})`,
        pill,
        spotsLeft,
        priceVal,
      };
    });

  const now = new Date();
  const todayMidnightTime = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  // Keep a 1-day buffer on the server so visitors in western timezones still see today's departure
  const serverCutoffTime = todayMidnightTime - 86_400_000;

  const upcomingServerDepartures = rawParsedDepartures.filter((dep) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dep.isoStart)) return true;
    const [y, m, d] = dep.isoStart.split('-').map(Number);
    return new Date(y, m - 1, d).getTime() >= serverCutoffTime;
  });

  // If every configured departure in CMS has already passed, roll them forward to the next
  // upcoming year so SSR HTML and live pages continue showing bookable group departures.
  const effectiveServerDepartures =
    upcomingServerDepartures.length > 0
      ? upcomingServerDepartures
      : rawParsedDepartures.map((dep) => {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(dep.isoStart)) return dep;
          const [origYear, monthNum, origDay] = dep.isoStart.split('-').map(Number);
          let shiftYears = 0;
          let targetYear = origYear;
          let clampedDay = origDay;
          let candidate = new Date(targetYear, monthNum - 1, clampedDay);

          while (candidate.getTime() < todayMidnightTime && shiftYears < 10) {
            shiftYears += 1;
            targetYear = origYear + shiftYears;
            const maxDayInMonth = new Date(targetYear, monthNum, 0).getDate();
            clampedDay = Math.min(origDay, maxDayInMonth);
            candidate = new Date(targetYear, monthNum - 1, clampedDay);
          }

          if (shiftYears === 0) return dep;

          const nextIso = `${targetYear}-${String(monthNum).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
          return {
            ...dep,
            year: String(targetYear),
            dayValue: clampedDay,
            dayNum: String(clampedDay).padStart(2, '0'),
            isoStart: nextIso,
            displayTitle: shiftYearTokens(dep.displayTitle, shiftYears),
            inquiryTitle: shiftYearTokens(dep.inquiryTitle, shiftYears),
          };
        });

  const parsedDepartures = effectiveServerDepartures.sort((a, b) => {
    const yA = a.year ? Number(a.year) : 9999;
    const yB = b.year ? Number(b.year) : 9999;
    if (yA !== yB) return yA - yB;
    if (a.monthIndex !== b.monthIndex) return a.monthIndex - b.monthIndex;
    return a.dayValue - b.dayValue;
  });

  const hasCmsDepartures = parsedDepartures.length > 0;

  const yearsMap = new Map<string, Map<string, number>>();
  for (const dep of parsedDepartures) {
    const yKey = dep.year || 'OPEN';
    if (!yearsMap.has(yKey)) yearsMap.set(yKey, new Map());
    const mMap = yearsMap.get(yKey)!;
    mMap.set(dep.monthAbbr, (mMap.get(dep.monthAbbr) || 0) + 1);
  }

  const yearsList = Array.from(yearsMap.keys());
  const activeYear = yearsList[0] || '';
  const activeMonthsMap = activeYear ? yearsMap.get(activeYear)! : new Map<string, number>();
  const activeMonthsList = Array.from(activeMonthsMap.keys());
  const activeMonth = activeMonthsList[0] || '';
  const activeMonthCount = activeMonth ? activeMonthsMap.get(activeMonth) || 0 : 0;

  const yearTabsHtml =
    hasCmsDepartures && yearsList.some((y) => y !== 'OPEN')
      ? `<div class="dates-year-tabs" role="tablist" aria-label="Select departure year">\n${yearsList
          .filter((y) => y !== 'OPEN')
          .map((y, idx) => {
            const isActive = idx === 0;
            return `                  <button type="button" class="dates-year-btn${isActive ? ' active' : ''}" role="tab" aria-selected="${isActive}" aria-pressed="${isActive}" data-year="${escapeAttr(y)}">${escapeHtml(y)}</button>`;
          })
          .join('\n')}\n                </div>`
      : '';

  const monthTabsHtml = hasCmsDepartures
    ? activeMonthsList
        .map((mCode, idx) => {
          const isActive = idx === 0;
          return `                    <button type="button" class="dates-month-tab${isActive ? ' active' : ''}" data-month="${escapeAttr(mCode)}">${escapeHtml(mCode)}</button>`;
        })
        .join('\n')
    : '';

  const activeMonthShort = (() => {
    const idx = DATES_MONTH_CODES.indexOf(activeMonth);
    return idx >= 0 ? DATES_MONTH_SHORT[idx] : activeMonth;
  })();

  const summaryText = hasCmsDepartures
    ? activeYear && activeYear !== 'OPEN'
      ? `${activeMonthCount} upcoming ${activeMonthCount === 1 ? 'departure' : 'departures'} · ${activeMonthShort} ${activeYear}`
      : `${activeMonthCount} upcoming ${activeMonthCount === 1 ? 'departure' : 'departures'}`
    : '';

  const perMonthIndex = new Map<string, number>();
  const departureRowsHtml = hasCmsDepartures
    ? parsedDepartures
        .map((dep) => {
          const yKey = dep.year || 'OPEN';
          const bucketKey = `${yKey}-${dep.monthAbbr}`;
          const posInBucket = perMonthIndex.get(bucketKey) || 0;
          perMonthIndex.set(bucketKey, posInBucket + 1);

          const isActiveBucket = yKey === activeYear && dep.monthAbbr === activeMonth;
          const isExtra = posInBucket >= initialVisible;
          const hideAttr = !isActiveBucket || isExtra ? ' style="display: none;"' : '';
          const spotsAttr = dep.spotsLeft ? ` data-spots-left="${escapeAttr(dep.spotsLeft)}"` : '';
          const startAttr = dep.isoStart ? ` data-start-date="${escapeAttr(dep.isoStart)}"` : '';
          const toneAttr = dep.pill.tone !== 'available' ? ` data-status-tone="${escapeAttr(dep.pill.tone)}"` : '';
          const spotsHtml = dep.spotsLeft
            ? `\n                      <span class="departure-spots-meta">${escapeHtml(dep.spotsLeft)}</span>`
            : '';

          return `                  <div class="departure-item-row${isExtra ? ' extra-date' : ''}" data-year="${escapeAttr(yKey)}" data-month="${escapeAttr(dep.monthAbbr)}"${startAttr}${toneAttr}${spotsAttr}${hideAttr}>
                    <div class="departure-date-badge">
                      <div class="calendar-ring-dots"><span></span><span></span><span></span></div>
                      <div class="calendar-day-num">${escapeHtml(dep.dayNum)}</div>
                      <div class="calendar-month-txt">${escapeHtml(dep.monthAbbr)}</div>
                    </div>
                    <div class="departure-info">
                      <div class="departure-title">${escapeHtml(dep.displayTitle)}</div>
                      <span class="${escapeAttr(dep.pill.className)}">${escapeHtml(dep.pill.text)}</span>${spotsHtml}
                    </div>
                    <div class="departure-action">
                      <div class="departure-price"><span class="price-val">${escapeHtml(dep.priceVal)}</span> <span class="price-unit">pp</span></div>
                      <button type="button" class="btn-book-now open-inquiry-btn" data-trek-title="${escapeAttr(dep.inquiryTitle)}">Book Now</button>
                    </div>
                  </div>`;
        })
        .join('\n\n')
    : `                  <div style="text-align: center; padding: 28px 16px; color: var(--color-neutral-500);">Flexible daily &amp; custom group departures available year-round. Click <strong>Make an Enquiry</strong> to pick your preferred dates.</div>`;

  const hiddenInActive = Math.max(0, activeMonthCount - initialVisible);
  const loadMoreWrapperStyle = hiddenInActive > 0 ? '' : ' style="display: none;"';
  const loadMoreLabel = hiddenInActive > 0 ? `Load more dates (${hiddenInActive} more)` : 'Load more dates';

  const modeToggleHtml = privateDatesEnabled
    ? `
              <div class="dates-mode-toggle">
                <button type="button" class="dates-mode-btn active" data-mode="group">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                  Group Joining
                </button>
                <button type="button" class="dates-mode-btn" data-mode="private">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                  Private Date
                </button>
              </div>`
    : '';

  const introHtml = intro ? `\n            <p class="dates-section-intro">${escapeHtml(intro)}</p>` : '';
  const privateDesc = `Plan your ${title}: Select your preferred departure date for this ${durationDays} ${durationDays === 1 ? 'day' : 'days'} journey, and our Kathmandu team will arrange your private departure.${privateNote ? ` ${privateNote}` : ''}`;

  const entityAttr = ` data-entity-type="${isTour ? 'tour' : 'trek'}"`;
  const slugAttr = slug ? ` data-package-slug="${escapeAttr(slug)}"` : '';

  return `<div class="dates-section-header">
              <h2 class="trek-section-title" style="margin-bottom: 0;">${escapeHtml(heading)}</h2>${modeToggleHtml}
            </div>${introHtml}

            <div class="dates-card-container">
              <div id="dates-group-view" class="dates-view-pane active" data-cms-departures="true"${entityAttr}${slugAttr}>
                ${yearTabsHtml}
                <div class="dates-group-topbar">
                  <div class="dates-month-tabs">
${monthTabsHtml}
                  </div>
                  <span class="dates-upcoming-summary">${escapeHtml(summaryText)}</span>
                </div>

                <div class="dates-departure-list">
${departureRowsHtml}
                </div>

                <div class="dates-load-more-wrapper"${loadMoreWrapperStyle}>
                  <button type="button" id="btn-load-more-dates" class="btn-load-more-dates">${escapeHtml(loadMoreLabel)}</button>
                </div>
              </div>

              <div id="dates-private-view" class="dates-view-pane" style="display: none;"${privateDatesEnabled ? '' : ' data-disabled="true"'}>
                <div class="private-dates-header">
                  <div class="private-dates-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                  </div>
                  <div>
                    <h3 class="private-dates-title">Choose Your Departure Date</h3>
                    <p class="private-dates-desc">
                      ${escapeHtml(privateDesc)}
                    </p>
                  </div>
                </div>

                <div class="dual-calendar-card">
                  <div id="dual-calendar-mount" class="dual-calendar-mount" data-duration="${durationDays}"></div>
                  <div class="calendar-footer-meta">
                    <div class="legend-item">
                      <span class="sold-out-dot"></span> Sold out dates
                    </div>
                    <div class="discount-note">
                      Group-size discounts will be applied in the next step.
                    </div>
                  </div>
                </div>

                <div class="private-dates-action-bar">
                  <span id="private-selected-date-text" class="private-selected-prompt">Select a start date from the calendar.</span>
                  <button type="button" id="btn-select-private-date" class="btn-select-dates open-inquiry-btn" data-base-title="${escapeAttr(`${title} Private ${entityLabel}`)}" data-trek-title="${escapeAttr(`${title} Private ${entityLabel}`)}" disabled>Select dates ↗</button>
                </div>
              </div>
            </div>`;
}

function renderPackingSectionHtml(params: {
  title: string;
  isTour: boolean;
  packingList?: any;
}): string {
  const { title, isTour, packingList } = params;
  const rawCats = Array.isArray(packingList?.categories) ? packingList.categories : [];
  const categories = rawCats
    .map((cat: any) => ({
      category: String(cat?.category || '').trim(),
      items: (Array.isArray(cat?.items) ? cat.items : [])
        .map((it: any) => String(it || '').trim())
        .filter(Boolean),
    }))
    .filter((cat: any) => cat.category && cat.items.length > 0);

  const totalGear = categories.reduce((acc: number, c: any) => acc + c.items.length, 0);
  const heading =
    String(packingList?.heading || '').trim() ||
    (isTour ? `Packing List for ${title}` : `Packing List for ${title}`);
  const essentialNoticeHtml = formatPackingEssentialNotice(packingList?.rentalNotice, isTour);
  const intro =
    String(packingList?.intro || '').trim() ||
    (isTour
      ? 'Check off items as you pack them. Your packing state is saved automatically in your browser! Light seasonal extras are also easily sourced around Thamel or Lakeside before departure.'
      : 'Check off items as you pack them. Your packing state is saved automatically in your browser!');
  const bottomNote = String(packingList?.bottomNote || '').trim();

  if (categories.length === 0) {
    return `<div class="gear-checklist-container">
            <h2 class="trek-section-title" style="margin-bottom: 12px;">${escapeHtml(heading)}</h2>
            <p style="color: var(--color-neutral-600); font-size: 0.95rem; line-height: 1.6;">${escapeHtml(
              intro ||
                (isTour
                  ? 'Comfortable walking shoes, sun protection, light layers, camera, and personal travel documents.'
                  : 'Contact our team for a detailed seasonal packing checklist.')
            )}</p>
          </div>`;
  }

  let tourItemCounter = 0;
  const categoriesHtml = categories
    .map((cat: any, cIdx: number) => {
      const count = cat.items.length;
      const itemsHtml = cat.items
        .map((rawItem: string, iIdx: number) => {
          tourItemCounter += 1;
          const inputId = isTour ? `tour-gear-${tourItemCounter}` : `gear-${cIdx}-${iIdx}`;
          const { ariaLabel, labelHtml, descHtml } = renderPackingItemContentHtml(rawItem, isTour);
          return `                <div class="gear-item-row" onclick="if(!event.target.closest('label'))this.querySelector('input').click(); event.stopPropagation();">
                  <input type="checkbox" id="${escapeAttr(inputId)}" class="gear-item-checkbox" aria-label="${escapeAttr(ariaLabel)}" onclick="event.stopPropagation();">
                  <label for="${escapeAttr(inputId)}" class="gear-item-label">${labelHtml}</label>${descHtml}
                </div>`;
        })
        .join('\n');

      return `            <div class="gear-section">
              <h3 class="gear-section-title">${escapeHtml(cat.category)} <span style="font-size: 0.85rem; font-weight: normal; color: var(--color-neutral-500); margin-left: 6px;">(${count} ${count === 1 ? 'item' : 'items'})</span></h3>
              <div class="gear-grid">
${itemsHtml}
              </div>
            </div>`;
    })
    .join('\n');

  const bottomCalloutHtml = bottomNote
    ? isTour
      ? `\n            <div style="margin-top: 24px; padding: 16px 20px; background: #FFF7ED; border-left: 4px solid var(--color-copper-orange); border-radius: var(--radius-md); font-size: 0.9rem; color: var(--color-neutral-800); line-height: 1.6;">
              <strong>Luggage &amp; Comfort Note:</strong> ${escapeHtml(bottomNote)}
            </div>`
      : `\n            <p style="font-size: 0.95rem; color: var(--color-neutral-600); line-height: 1.6; margin-top: 30px; padding: 16px; background: #e6f7f0; border-left: 4px solid var(--color-copper-orange); border-radius: 0 12px 12px 0;">
              ${escapeHtml(bottomNote)}
            </p>`
    : '';

  return `<div class="gear-checklist-container">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; gap: 16px; flex-wrap: wrap;">
              <div style="flex: 1; min-width: 260px;">
                <h2 class="trek-section-title" style="margin-bottom: 8px;">${escapeHtml(heading)}</h2>
                <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
                  <span style="font-size: 0.95rem; color: var(--color-neutral-600); font-weight: 500;">
                    Essential Info: ${essentialNoticeHtml}
                  </span>
                  <a href="#" onclick="window.print(); return false;" style="font-size: 0.9rem; color: #047857; text-decoration: underline; font-weight: 600; display: inline-flex; align-items: center; gap: 4px;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                    Printable PDF
                  </a>
                </div>
              </div>
              <div class="itinerary-meta-pill" style="flex-shrink: 0; white-space: nowrap; font-size: 1rem; padding: 8px 18px; background: var(--color-glacier-bg); border-color: var(--color-alpine-blue); color: var(--color-primary-navy); border-radius: 12px; font-weight: 700; box-shadow: var(--shadow-sm);">
                Packed: <strong><span class="gear-checked-count">0</span> / <span class="gear-total-count">${totalGear}</span></strong>
              </div>
            </div>

            <p style="color: var(--color-neutral-600); font-size: 0.95rem; margin-bottom: 24px;">
              ${escapeHtml(intro)}
            </p>
${categoriesHtml}${bottomCalloutHtml}
          </div>`;
}

function inferGuideTopicIconKey(title: string, id = '', explicitIcon?: string): string {
  const cleanExplicit = String(explicitIcon || '').trim().toLowerCase();
  if (cleanExplicit && cleanExplicit !== 'info') return cleanExplicit;
  const hay = `${id} ${title}`.toLowerCase();
  if (/accommod|teahouse|hotel|lodge|sleep|resort/.test(hay)) return 'bed';
  if (/food|meal|eat|diet|dining/.test(hay)) return 'utensils';
  if (/best time|season|weather|climate|monsoon/.test(hay)) return 'sun';
  if (/typical day|daily|routine|schedule/.test(hay)) return 'clock';
  if (/permit|tims|visa|document|pass|fee/.test(hay)) return 'file-text';
  if (/acclimat|altitude|ams|oxygen|spo2/.test(hay)) return 'shield';
  if (/difficult|fitness|train|pace|physical/.test(hay)) return 'activity';
  if (/cultur|tamang|sherpa|buddhist|heritage|tradition|monastery|temple|stupa|etiquette/.test(hay)) return 'compass';
  if (/route|alternat|itinerary|circuit/.test(hay)) return 'map';
  if (/road|drive|transport|flight|jeep|bus/.test(hay)) return 'bus';
  if (/age|famil|solo|older|senior|children/.test(hay)) return 'users';
  if (/exten|combine|side trip/.test(hay)) return 'fast-forward';
  if (/porter|luggage|weight|duffle|bag/.test(hay)) return 'briefcase';
  if (/helicopter|heli|charter|upgrade/.test(hay)) return 'mountain';
  if (/responsib|conserv|eco|leave no trace|plastic/.test(hay)) return 'leaf';
  if (/independ|guided/.test(hay)) return 'user-plus';
  if (/emergen|evacuat|rescue|insurance/.test(hay)) return 'alert-circle';
  if (/money|atm|cash|currency|exchange/.test(hay)) return 'wallet';
  if (/cost|book|deposit|payment/.test(hay)) return 'calendar';
  if (/tip|tipping|gratuity/.test(hay)) return 'coins';
  return cleanExplicit || 'info';
}

function getGuideTopicIconSvg(iconKey: string): string {
  const open = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
  switch (iconKey) {
    case 'bed':
      return `${open}<path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg>`;
    case 'utensils':
      return `${open}<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`;
    case 'sun':
      return `${open}<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
    case 'clock':
      return `${open}<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
    case 'file-text':
      return `${open}<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>`;
    case 'shield':
      return `${open}<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
    case 'activity':
      return `${open}<path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`;
    case 'compass':
      return `${open}<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`;
    case 'map':
      return `${open}<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`;
    case 'bus':
      return `${open}<path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/></svg>`;
    case 'users':
      return `${open}<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
    case 'fast-forward':
      return `${open}<polygon points="13 19 22 12 13 5 13 19"/><polygon points="2 19 11 12 2 5 2 19"/></svg>`;
    case 'briefcase':
      return `${open}<rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`;
    case 'mountain':
      return `${open}<path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>`;
    case 'leaf':
      return `${open}<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
    case 'user-plus':
      return `${open}<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>`;
    case 'alert-circle':
      return `${open}<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
    case 'wallet':
      return `${open}<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>`;
    case 'calendar':
      return `${open}<rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>`;
    case 'coins':
      return `${open}<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/></svg>`;
    default:
      return `${open}<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
  }
}

function formatDetailsSupportNoteHtml(raw: string, whatsappNumber: string): string {
  const escaped = escapeHtml(String(raw || '').trim());
  if (!escaped) return '';
  const cleanWa = String(whatsappNumber || '').replace(/[^\d]/g, '') || '9779849009919';
  return escaped.replace(
    /\b(WhatsApp(?:\s+(?:our\s+(?:lead\s+)?team|us))?)\b/i,
    `<a href="https://wa.me/${escapeAttr(cleanWa)}" target="_blank" rel="noopener">$1</a>`
  );
}

function renderGuidesControlsCardHtml(title: string, isTour = false): string {
  const examples = isTour ? 'hotels, permits, flights, visa' : 'altitude, permits, packing, food';
  return `<div class="guides-controls-card" style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px 20px; margin-bottom: 24px; display: flex; flex-direction: column; gap: 12px;">
                <div class="guides-search-row" style="display: flex; gap: 12px; align-items: center; justify-content: space-between; flex-wrap: wrap;">
                  <div style="position: relative; flex: 1 1 320px; max-width: 520px;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="position: absolute; left: 14px; top: 50%; transform: translateY(-50%); pointer-events: none;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    <input type="text" id="guideSearchInput" placeholder="Search ${escapeAttr(title)} guides (e.g. ${examples})..." aria-label="Search trip detail guides" style="width: 100%; box-sizing: border-box; padding: 10px 36px 10px 40px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 0.95rem; color: #0f172a; background: #f8fafc; outline: none;">
                    <button type="button" id="guideSearchClearBtn" aria-label="Clear search" style="display: none; position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; font-size: 1rem; color: #94a3b8; cursor: pointer;">&#10005;</button>
                  </div>
                  <button type="button" id="guidesToggleAllBtn" class="guides-bulk-toggle-btn">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                    <span>Expand All</span>
                  </button>
                </div>
              </div>`;
}

function renderDetailsSectionHtml(params: {
  title: string;
  isTour: boolean;
  practicalDetails: any;
  whatsappNumber: string;
}): string {
  const { title, isTour, practicalDetails, whatsappNumber } = params;
  const topics = Array.isArray(practicalDetails?.topics) ? practicalDetails.topics : [];
  const defaultHeading = isTour ? `Read before you book: ${title}` : `Read before you book, ${title}`;
  const heading = String(practicalDetails?.heading || '').trim() || defaultHeading;
  const intro = String(practicalDetails?.intro || '').trim();
  const supportNote = String(practicalDetails?.supportNote || '').trim();

  if (topics.length === 0) {
    return `<div class="details-section-container">
              <div class="details-title-wrapper">
                <h2 class="details-main-title">${escapeHtml(heading)}</h2>
                <div style="width: 48px; height: 4px; background: var(--color-copper-orange); border-radius: 2px; margin-top: 8px;"></div>
              </div>
              <p class="details-subtitle-text">${escapeHtml(
                intro ||
                  (isTour
                    ? 'All tours include licensed local guides, private transfers, and 24/7 Kathmandu coordination.'
                    : 'Contact our Kathmandu team for detailed logistics, permits, and seasonal trail guidance.')
              )}</p>
            </div>`;
  }

  const introHtml = intro ? `\n              <p class="details-subtitle-text">${escapeHtml(intro)}</p>` : '';
  const supportNoteHtml = supportNote
    ? `\n              <p class="details-subtitle-text" style="margin-bottom: 24px;">${formatDetailsSupportNoteHtml(supportNote, whatsappNumber)}</p>`
    : '';

  const topicCardsHtml = topics
    .map((t: any, idx: number) => {
      const detailId = String(t.id || `guide-${idx + 1}`).trim() || `guide-${idx + 1}`;
      const iconKey = inferGuideTopicIconKey(String(t.title || ''), detailId, t.icon);
      const paras = splitParagraphs(String(t.content || ''))
        .map((block) => {
          const h5 = block.match(/^<h5>([\s\S]*?)<\/h5>$/i);
          if (h5) {
            return `<h5 style="font-size: 1rem; color: var(--color-primary-navy); margin: 16px 0 8px 0; font-weight: 700;">${formatInlineGuideText(h5[1])}</h5>`;
          }
          return `<p>${formatInlineGuideText(block)}</p>`;
        })
        .join('\n                      ');
      return `                <div class="detail-accordion-card" data-detail-id="${escapeAttr(detailId)}" id="${escapeAttr(detailId)}">
                  <div class="detail-accordion-header">
                    <div class="detail-accordion-header-left">
                      <div class="detail-icon-container">
                        ${getGuideTopicIconSvg(iconKey)}
                        <div class="detail-check-bubble">
                          <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        </div>
                      </div>
                      <h3 class="detail-accordion-title">${escapeHtml(t.title)}</h3>
                    </div>
                    <div class="detail-accordion-chevron">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                    </div>
                  </div>
                  <div class="detail-accordion-content">
                    <div class="detail-accordion-content-inner">
                      ${paras}
                    </div>
                  </div>
                </div>`;
    })
    .join('\n\n');

  return `<div class="details-section-container">
              <div class="details-title-wrapper">
                <h2 class="details-main-title">${escapeHtml(heading)}</h2>
                <div style="width: 48px; height: 4px; background: var(--color-copper-orange); border-radius: 2px; margin-top: 8px;"></div>
              </div>${introHtml}${supportNoteHtml}

              <div class="details-progress-wrapper">
                <div class="details-progress-badge">
                  <div class="details-progress-ring-box">
                    <svg width="44" height="44">
                      <circle class="details-progress-ring-bg" r="18" cx="22" cy="22"></circle>
                      <circle class="details-progress-ring-bar" r="18" cx="22" cy="22"></circle>
                    </svg>
                  </div>
                  <div class="details-progress-text-box">
                    <span class="details-progress-count">0/${topics.length} read</span>
                    <span class="details-progress-status">Nice start — keep going</span>
                  </div>
                </div>
              </div>

              ${renderGuidesControlsCardHtml(title, isTour)}

              <div class="detail-accordion-list" id="detailsAccordionWrapper">
${topicCardsHtml}
              </div>
            </div>`;
}

function renderFaqSectionHtml(
  faqs: Array<{ question: string; answer: string; category?: string | null; status?: string }>,
  title = '',
  heading = '',
  intro = ''
): string {
  const published = faqs.filter((f) => (!f.status || f.status === 'PUBLISHED') && f.question?.trim() && f.answer?.trim());
  const sectionHeading = heading || (title ? `FAQs for ${title}` : 'Frequently Asked Questions');
  const introHtml = intro
    ? `<p class="faq-intro-text">${escapeHtml(intro)}</p>`
    : `<p class="faq-intro-text">Key logistics, permits, seasonality, and safety answers${title ? ` for your ${escapeHtml(title)}` : ''}.</p>`;

  if (published.length === 0) {
    return `<h2 class="faq-section-accent-title"><span class="faq-accent-bar"></span>${escapeHtml(sectionHeading)}</h2>
            ${introHtml}
            <p style="color: var(--color-neutral-600);">Contact our Himalayan travel team for answers to trip-specific questions.</p>`;
  }

  const grouped = new Map<string, Array<{ question: string; answer: string }>>();
  for (const item of published) {
    const key = String(item.category || 'general').toLowerCase();
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push({ question: item.question, answer: item.answer });
  }

  const categories = Array.from(grouped.entries());
  const firstCat = categories[0][0];

  const sidebarButtons = categories
    .map(
      ([catKey], idx) => `<button type="button" class="faq-category-btn${idx === 0 ? ' active' : ''}" data-category="${escapeAttr(catKey)}">
                    <span class="faq-cat-icon">${getFaqCategoryIconSvg(catKey)}</span>
                    ${buildFaqCategoryLabel(catKey)}
                  </button>`
    )
    .join('\n                  ');

  const panelsHtml = categories
    .map(([catKey, items], idx) => {
      const itemsHtml = items
        .map(
          (f) => `                  <div class="faq-item">
                    <div class="faq-item-question">
                      <h3 class="faq-question-title">${escapeHtml(f.question)}</h3>
                      <span class="faq-toggle-circle">∨</span>
                    </div>
                    <div class="faq-item-answer">${escapeHtml(f.answer)}</div>
                  </div>`
        )
        .join('\n');
      return `                <div class="faq-category-content${idx === 0 ? ' active' : ''}" id="faq-cat-${escapeAttr(catKey)}"${idx === 0 ? '' : ' style="display: none;"'}>
${itemsHtml}
                </div>`;
    })
    .join('\n');

  return `<h2 class="faq-section-accent-title">
              <span class="faq-accent-bar"></span>
              ${escapeHtml(sectionHeading)}
            </h2>
            ${introHtml}
            <div class="faq-layout-container">
              <div class="faq-sidebar-card">
                <div class="faq-category-nav">
                  ${sidebarButtons}
                </div>
              </div>
              <div class="faq-main-panel">
                <div class="faq-panel-header">
                  <div class="faq-active-category-title" id="faq-current-category-title">${buildFaqCategoryLabel(firstCat)}</div>
                  <button type="button" class="faq-expand-all-btn" id="faq-expand-all-btn">Expand All</button>
                </div>
${panelsHtml}
              </div>
            </div>`;
}

function renderGalleryCollageHtml(
  gallery: Array<{ src: string; alt: string }>,
  badgeTitle: string,
  badgeSubtitle: string,
  rootPrefix = '../'
): string {
  const fallback = { src: `${rootPrefix}images/hero-himalayas.jpg`, alt: 'Himalayan mountain scenery' };
  const list = gallery.length > 0 ? gallery : [fallback];
  const at = (i: number) => list[i] || list[0];

  return `<div class="trek-gallery-collage">
        <div class="trek-gallery-main">
          <img src="${escapeAttr(at(0).src)}" alt="${escapeAttr(at(0).alt)}">
          <div class="trek-gallery-badge">
            <div class="trek-gallery-badge-icon" style="background: #00af87; display: flex; align-items: center; justify-content: center;">
              <svg class="icon-svg icon-sm icon-svg-fill" style="stroke: none; fill: white;" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
            </div>
            <div class="trek-gallery-badge-text">
              <span>${escapeHtml(badgeTitle)}</span>
              <span>${escapeHtml(badgeSubtitle)}</span>
            </div>
          </div>
        </div>
        <div class="trek-gallery-sub"><img src="${escapeAttr(at(1).src)}" alt="${escapeAttr(at(1).alt)}"></div>
        <div class="trek-gallery-sub trek-gallery-sub-top-right">
          <img src="${escapeAttr(at(2).src)}" alt="${escapeAttr(at(2).alt)}">
          <button type="button" class="trek-gallery-see-all-btn"><span>See all photos</span></button>
        </div>
        <div class="trek-gallery-sub"><img src="${escapeAttr(at(3).src)}" alt="${escapeAttr(at(3).alt)}"></div>
        <div class="trek-gallery-sub trek-gallery-sub-bottom-right"><img src="${escapeAttr(at(4).src)}" alt="${escapeAttr(at(4).alt)}"></div>
      </div>`;
}

function getTripFactIconSvg(label: string): string {
  const key = label.toLowerCase();
  if (key.includes('duration')) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
  }
  if (key.includes('difficulty') || key.includes('grade')) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>';
  }
  if (key.includes('altitude') || key.includes('elevation')) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22L12 2l8 20H4z"/><path d="M9 22l3-7 3 7H9z" fill="#008060"/></svg>';
  }
  if (key.includes('destination')) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';
  }
  if (key.includes('activity') || key.includes('category')) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>';
  }
  if (key.includes('region')) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
  }
  if (key.includes('accommodation') || key.includes('stay')) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>';
  }
  if (key.includes('transport')) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM3 10h18M7 15h.01M11 15h.01"/></svg>';
  }
  if (key.includes('meal') || key.includes('food')) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8zM6 1v3M10 1v3M14 1v3"/></svg>';
  }
  if (key.includes('season') || key.includes('time')) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>';
  }
  if (key.includes('group')) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
  }
  if (key.includes('end')) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>';
  }
  if (key.includes('start')) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1"/><polygon points="12 7 17 12 12 17 12 7"/></svg>';
  }
  return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
}

function renderTripFactsGridHtml(facts: Array<{ label: string; value: string }>): string {
  return facts
    .map(
      (f) => `          <div class="trip-fact-item">
            <div style="width: 42px; height: 42px; background: #e6f7f0; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              ${getTripFactIconSvg(f.label)}
            </div>
            <div style="display: flex; flex-direction: column;">
              <span style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--color-neutral-500); font-weight: 700;">${escapeHtml(f.label)}</span>
              <span style="font-size: 1.05rem; color: var(--color-neutral-800); font-weight: 600;">${escapeHtml(f.value)}</span>
            </div>
          </div>`
    )
    .join('\n');
}

function renderHighlightsAndWhyBookHtml(
  highlights: string[],
  highlightsTitle: string,
  highlightsIntro: string,
  whyBookTitle: string,
  whyBookIntro: string,
  whyBookCards: Array<{ title: string; description: string }>
): string {
  let out = '';

  if (highlights.length > 0) {
    const introHtml = splitParagraphs(highlightsIntro)
      .map((p) => `<p class="ebc-highlights-intro-p">${escapeHtml(p)}</p>`)
      .join('\n');
    const cardsHtml = highlights
      .map((raw) => {
        const colonIdx = raw.indexOf(':');
        const hasTitle = colonIdx > 0 && colonIdx <= 125;
        const cardTitle = hasTitle ? raw.slice(0, colonIdx).trim() : raw.trim();
        const body = hasTitle ? raw.slice(colonIdx + 1).trim() : '';
        return `<div class="ebc-highlight-card">
                  <div class="ebc-highlight-top">
                    <div class="ebc-highlight-icon-box">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <h3 class="ebc-highlight-card-title">${escapeHtml(cardTitle)}</h3>
                  </div>
                  ${body ? `<p class="ebc-highlight-body">${escapeHtml(body)}</p>` : ''}
                </div>`;
      })
      .join('\n');

    out += `<div class="ebc-highlights-section">
              <div class="ebc-highlights-header">
                <h2 class="ebc-highlights-title">${escapeHtml(highlightsTitle)}</h2>
              </div>
              ${introHtml}
              <div class="ebc-highlights-grid">
                ${cardsHtml}
              </div>
            </div>`;
  }

  if (whyBookCards.length > 0) {
    const wbIntroHtml = splitParagraphs(whyBookIntro)
      .map((p) => `<p style="color: var(--color-neutral-600); line-height: 1.7; margin-bottom: 14px;">${escapeHtml(p)}</p>`)
      .join('\n');
    const wbCardsHtml = whyBookCards
      .map(
        (c, idx) => `<div class="why-book-card">
                  <div class="why-book-icon-box">
                    ${
                      idx % 2 === 0
                        ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>'
                        : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><polyline points="9 12 11 14 15 10"></polyline></svg>'
                    }
                  </div>
                  <div class="why-book-card-content">
                    <h4 class="why-book-card-title">${escapeHtml(c.title)}</h4>
                    <p class="why-book-card-text">${escapeHtml(c.description)}</p>
                  </div>
                </div>`
      )
      .join('\n');

    out += `<div class="why-book-container">
              <div class="why-book-title-wrapper">
                <h2 class="why-book-title">${escapeHtml(whyBookTitle)}</h2>
              </div>
              ${wbIntroHtml}
              <div class="why-book-grid">
                ${wbCardsHtml}
              </div>
            </div>`;
  }

  return out;
}

function renderIncludesSectionHtml(
  title: string,
  inclusions: string[],
  exclusions: string[],
  includesHeading: string,
  includesLeadText: string,
  excludesHeading: string
): string {
  const renderCards = (items: string[], isExclude: boolean) =>
    items
      .map((item) => {
        const colonIdx = item.indexOf(':');
        const hasSplit = colonIdx > 0 && colonIdx <= 90;
        let cardTitle = hasSplit ? item.slice(0, colonIdx).trim() : item.trim();
        let cardDesc = hasSplit ? item.slice(colonIdx + 1).trim() : '';
        // Prevent duplicated "Title: Title..." wording
        if (cardDesc && cardDesc.toLowerCase().startsWith(cardTitle.toLowerCase())) {
          cardTitle = cardDesc;
          cardDesc = '';
        }
        return `<div class="inc-exc-card${isExclude ? ' exclude-card' : ''}">
                  <div class="inc-exc-icon-box">
                    ${
                      isExclude
                        ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'
                        : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-copper-orange)" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="16 10 11 15 8 12"/></svg>'
                    }
                  </div>
                  <div class="inc-exc-card-content">
                    <div class="inc-exc-card-title">${escapeHtml(cardTitle)}</div>
                    ${cardDesc ? `<p class="inc-exc-card-desc" style="margin: 4px 0 0; font-size: 0.9rem; color: var(--color-neutral-600); line-height: 1.55;">${escapeHtml(cardDesc)}</p>` : ''}
                  </div>
                </div>`;
      })
      .join('\n');

  return `<div class="inc-exc-container">
              <div class="inc-exc-section-title-wrapper">
                <h2 class="inc-exc-section-title">${escapeHtml(includesHeading || `What's Included in ${title}?`)}</h2>
                <div style="width: 48px; height: 4px; background: var(--color-copper-orange); border-radius: 2px; margin-top: 8px;"></div>
              </div>
              ${includesLeadText ? `<p class="inc-exc-lead-text" style="font-size: 1rem; color: var(--color-neutral-600); line-height: 1.6; margin: 0 0 24px 0;">${escapeHtml(includesLeadText)}</p>` : ''}
              <div class="inc-exc-grid">
                ${renderCards(inclusions, false)}
              </div>

              <div class="inc-exc-section-title-wrapper" style="margin-top: 10px;">
                <h2 class="inc-exc-section-title">${escapeHtml(excludesHeading || `What's Excluded from ${title}?`)}</h2>
                <div style="width: 48px; height: 4px; background: var(--color-copper-orange); border-radius: 2px; margin-top: 8px;"></div>
              </div>
              <div class="inc-exc-grid">
                ${renderCards(exclusions, true)}
              </div>
            </div>`;
}

function renderItineraryHtml(
  heading: string,
  intro: string,
  itineraries: Array<{
    dayNumber: number;
    title: string;
    description: string;
    maxAltitudeM?: number | null;
    walkingHours?: string | null;
    accommodation?: string | null;
    meals?: string | null;
  }>,
  dayExtras: Record<string, { overnight?: string; elevationChange?: string; routeHighlight?: string; photos?: Array<{ src: string; alt: string }> }>,
  rootPrefix = '../'
): string {
  const cards = itineraries
    .map((day, idx) => {
      const extra = dayExtras[String(day.dayNumber)] || {};
      const hasAltitude =
        day.maxAltitudeM !== null &&
        day.maxAltitudeM !== undefined &&
        Number.isFinite(Number(day.maxAltitudeM)) &&
        Number(day.maxAltitudeM) > 0;
      const altM = hasAltitude ? Math.round(Number(day.maxAltitudeM)) : null;
      const altMFormatted = altM !== null ? altM.toLocaleString('en-US') : '';
      const altFtFormatted = altM !== null ? Math.round(altM * 3.28084).toLocaleString('en-US') : '';

      const subtitleParts: string[] = [];
      if (extra.overnight?.trim()) {
        subtitleParts.push(escapeHtml(extra.overnight.trim()));
      }
      if (altM !== null) {
        subtitleParts.push(
          `<span data-altitude-m="${escapeAttr(altMFormatted)}">${escapeHtml(altMFormatted)} m</span> / ${escapeHtml(altFtFormatted)} ft`
        );
      }
      if (day.walkingHours?.trim()) {
        subtitleParts.push(escapeHtml(day.walkingHours.trim()));
      }

      const metricItems: string[] = [];
      if (day.walkingHours?.trim()) {
        metricItems.push(`<div class="itinerary-metric-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                        <span>Duration: ${escapeHtml(day.walkingHours.trim())}</span>
                      </div>`);
      }
      if (extra.elevationChange?.trim()) {
        metricItems.push(`<div class="itinerary-metric-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
                        <span>Elevation: ${escapeHtml(extra.elevationChange.trim())}</span>
                      </div>`);
      }
      if (day.accommodation?.trim()) {
        metricItems.push(`<div class="itinerary-metric-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
                        <span>Accommodation: ${escapeHtml(day.accommodation.trim())}</span>
                      </div>`);
      }
      if (extra.routeHighlight?.trim()) {
        metricItems.push(`<div class="itinerary-metric-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 22 22 22"></polygon></svg>
                        <span>Activity: ${escapeHtml(extra.routeHighlight.trim())}</span>
                      </div>`);
      }

      const metaBoxItems: string[] = [];
      if (day.meals?.trim()) {
        metaBoxItems.push(`<div class="itinerary-meta-box-item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path></svg>
                        <span>Meals: ${escapeHtml(day.meals.trim())}</span>
                      </div>`);
      }
      if (extra.overnight?.trim()) {
        const overnightLabel = altM !== null
          ? `${extra.overnight.trim()} (${altMFormatted} m)`
          : extra.overnight.trim();
        metaBoxItems.push(`<div class="itinerary-meta-box-item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"></path><circle cx="12" cy="9" r="2.5"></circle></svg>
                        <span>Overnight: ${escapeHtml(overnightLabel)}</span>
                      </div>`);
      } else if (altM !== null) {
        metaBoxItems.push(`<div class="itinerary-meta-box-item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"></path><circle cx="12" cy="9" r="2.5"></circle></svg>
                        <span>Max Altitude: ${escapeHtml(altMFormatted)} m</span>
                      </div>`);
      }

      const validPhotos = Array.isArray(extra.photos)
        ? extra.photos.filter((p) => p && String(p.src || '').trim()).slice(0, 4)
        : [];
      const photosHtml =
        validPhotos.length > 0
          ? `<div class="itinerary-photos-grid">
                      ${validPhotos
                        .map(
                          (p) => `<div class="itinerary-photo-wrapper">
                        <img loading="lazy" src="${escapeAttr(resolveAssetUrl(p.src, rootPrefix, 'images/hero-himalayas.jpg'))}" alt="${escapeAttr(p.alt || day.title)}">
                      </div>`
                        )
                        .join('\n                      ')}
                    </div>`
          : '';

      const parasHtml = splitParagraphs(day.description)
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join('\n                      ');

      return `              <div class="itinerary-card${idx === 0 ? ' active' : ''}">
                <div class="itinerary-header">
                  <div class="itinerary-header-left">
                    <h4 class="itinerary-day-title-new"><span class="day-label">Day ${day.dayNumber}:</span> ${escapeHtml(day.title)}</h4>
                    ${subtitleParts.length > 0 ? `<p class="itinerary-day-subtitle-new">${subtitleParts.join(' – ')}</p>` : ''}
                  </div>
                  <div class="itinerary-header-right">
                    <div class="itinerary-toggle-btn-new">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                    </div>
                  </div>
                </div>
                <div class="itinerary-content"${idx === 0 ? ' style="max-height: 1200px;"' : ''}>
                  <div class="itinerary-content-inner">
                    ${metricItems.length > 0 ? `<div class="itinerary-metrics-list">
                      ${metricItems.join('\n                      ')}
                    </div>` : ''}
                    ${metaBoxItems.length > 0 ? `<div class="itinerary-meta-box">
                      ${metaBoxItems.join('\n                      ')}
                    </div>` : ''}
                    ${parasHtml ? `<div class="itinerary-description">
                      ${parasHtml}
                    </div>` : ''}
                    ${photosHtml}
                  </div>
                </div>
              </div>`;
    })
    .join('\n');

  return `<div class="itinerary-section-header">
              <div class="itinerary-section-header-title">
                <h2 class="trek-section-title">${escapeHtml(heading)}</h2>
              </div>
              <div class="itinerary-section-header-actions">
                <button type="button" id="toggle-all-itinerary" class="guides-bulk-toggle-btn">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                  <span>Expand All</span>
                </button>
              </div>
            </div>
            ${intro ? `<p style="font-size: 1.05rem; color: var(--color-neutral-600); line-height: 1.6; margin-bottom: 24px; max-width: 800px;">${escapeHtml(intro)}</p>` : ''}
            <div class="itinerary-timeline">
${cards}
            </div>`;
}

function renderSidebarHtml(params: {
  title: string;
  priceText: string;
  durationLabel: string;
  ribbonText: string;
  discountTiers: Array<{ label: string; priceText: string; isBest?: boolean }>;
  bullets: string[];
  whatsappNumber: string;
}): string {
  const tiers = params.discountTiers.length
    ? params.discountTiers
    : [{ label: 'Standard Rate', priceText: `${params.priceText} / person`, isBest: true }];

  const tiersHtml = tiers
    .map(
      (t, i) => `                <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 4px 0;${i < tiers.length - 1 ? ' border-bottom: 1px solid #E2E8F0;' : ''}">
                  <span style="color: #64748B;">${escapeHtml(t.label)}</span>
                  <strong style="color: ${t.isBest || i === tiers.length - 1 ? '#047857' : '#0F172A'}; text-align: right; white-space: nowrap;">${escapeHtml(t.priceText)}</strong>
                </div>`
    )
    .join('\n');

  const bullets = params.bullets.length
    ? params.bullets
    : [
        'Trek Leading by well trained Team',
        'Hassle-Free & Instant Booking',
        '100% Customers Satisfaction',
        'Reasonable Price & Best Service',
        'No Hidden Cost & Secure Payment',
      ];

  const bulletsHtml = bullets
    .map(
      (b) => `                <li style="display: flex; align-items: center; gap: 10px; font-size: 0.9rem; font-weight: 600; color: #334155;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="#008060" style="flex-shrink: 0;"><path d="M12 2l2.4 7.2L21.6 12l-7.2 2.4L12 21.6l-2.4-7.2L2.4 12l7.2-2.4z"/></svg>
                  <span>${escapeHtml(b)}</span>
                </li>`
    )
    .join('\n');

  const cleanWa = params.whatsappNumber.replace(/[^\d]/g, '') || '9779849009919';
  const ribbonHtml = params.ribbonText.trim()
    ? `              <!-- Top Right Ribbon Badge -->
              <div style="position: absolute; top: 18px; right: 0; background: #B45309; color: #FFFFFF; font-size: 0.72rem; font-weight: 800; padding: 5px 14px; border-radius: 4px 0 0 4px; text-transform: uppercase; letter-spacing: 0.05em; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.25);">
                ${escapeHtml(params.ribbonText)}
              </div>

`
    : '';

  return `${ribbonHtml}              <!-- Pricing Header -->
              <span style="font-size: 0.75rem; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 4px;">FROM</span>
              <div style="display: flex; align-items: baseline; gap: 6px; margin-bottom: 16px; flex-wrap: wrap;">
                <span style="font-size: 2.5rem; font-weight: 800; color: #0F172A; line-height: 1;">${escapeHtml(params.priceText)}</span>
                <span style="font-size: 0.92rem; color: #64748B; font-weight: 500;">/ person</span>
                <a href="#section-itinerary" style="font-size: 0.92rem; color: #475569; font-weight: 600; text-decoration: underline; margin-left: 4px;">${escapeHtml(params.durationLabel)}</a>
              </div>

              <!-- Group Discount Accordion Toggle -->
              <div class="group-discount-toggle" onclick="const table = this.nextElementSibling; const arrow = this.querySelector('.gd-arrow'); if (table.style.display === 'none') { table.style.display = 'block'; arrow.style.transform = 'rotate(180deg)'; } else { table.style.display = 'none'; arrow.style.transform = 'rotate(0deg)'; }" style="border-top: 1px dashed #CBD5E1; border-bottom: 1px dashed #CBD5E1; padding: 10px 0; margin-bottom: 18px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; user-select: none;">
                <span style="font-size: 0.78rem; font-weight: 800; color: #0F172A; text-transform: uppercase; letter-spacing: 0.04em;">WE OFFER GROUP DISCOUNT</span>
                <span class="gd-arrow" style="font-size: 0.85rem; color: #0F172A; transition: transform 0.2s ease;">▼</span>
              </div>

              <!-- Group Discount Table (Hidden by default, expandable) -->
              <div class="group-discount-content" style="display: none; margin-bottom: 18px; background: #F8FAFC; border-radius: 10px; padding: 12px; font-size: 0.85rem; border: 1px solid #E2E8F0;">
${tiersHtml}
              </div>

              <!-- Action Buttons -->
              <button class="btn btn-primary open-inquiry-btn" data-trek-title="${escapeAttr(params.title)}" style="width: 100%; padding: 14px; border-radius: 50px; font-size: 1.05rem; font-weight: 800; margin-bottom: 12px;">
                Book Now
              </button>
              <button class="btn open-inquiry-btn" data-trek-title="${escapeAttr(params.title)}" style="width: 100%; padding: 12px; background: #FFFFFF; color: #0F172A; border: 1px solid #CBD5E1; border-radius: 50px; font-size: 0.98rem; font-weight: 700; cursor: pointer; margin-bottom: 22px;">
                Make an Enquiry
              </button>

              <!-- Bullet Features with Emerald Sparkles -->
              <ul style="list-style: none; padding: 0; margin: 0 0 20px 0; display: flex; flex-direction: column; gap: 11px;">
${bulletsHtml}
              </ul>

              <!-- Bottom Instant Help Footer Section -->
              <div style="border-top: 1px dashed #CBD5E1; padding-top: 18px; display: flex; align-items: center; justify-content: space-between; gap: 12px;">
                <div>
                  <span style="font-size: 0.72rem; font-weight: 800; color: #64748B; text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 2px;">INSTANT HELP</span>
                  <strong style="font-size: 1.05rem; font-weight: 800; color: #0F172A;">Call or WhatsApp</strong>
                </div>

                <div style="display: flex; align-items: center; gap: 10px; flex-shrink: 0;">
                  <a href="tel:+${escapeAttr(cleanWa)}" aria-label="Call Us" style="width: 44px; height: 44px; border-radius: 50%; border: 1px solid #CBD5E1; background: #FFFFFF; display: flex; align-items: center; justify-content: center; color: #0F172A; text-decoration: none; transition: all 0.2s;">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                    </svg>
                  </a>
                  <a href="https://wa.me/${escapeAttr(cleanWa)}" target="_blank" rel="noopener" aria-label="WhatsApp Us" style="width: 44px; height: 44px; border-radius: 50%; background: #25D366; display: flex; align-items: center; justify-content: center; color: #FFFFFF; text-decoration: none; transition: all 0.2s;">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984 0 1.76.459 3.474 1.333 4.988l-1.417 5.176 5.297-1.389c1.458.796 3.103 1.215 4.773 1.216h.004c5.505 0 9.988-4.478 9.989-9.985 0-2.669-1.039-5.176-2.926-7.063a9.923 9.923 0 0 0-7.063-2.927zm0 1.666c4.587 0 8.324 3.737 8.324 8.324 0 2.224-.866 4.314-2.441 5.889a8.272 8.272 0 0 1-5.888 2.438h-.003c-1.493 0-2.955-.399-4.232-1.156l-.304-.18-3.14.823.837-3.058-.198-.315a8.283 8.283 0 0 1-1.272-4.444c.001-4.587 3.739-8.324 8.326-8.324zm-3.626 4.321c-.227 0-.594.085-.905.424-.311.339-1.187 1.159-1.187 2.825 0 1.666 1.216 3.277 1.385 3.503.17.226 2.392 3.652 5.795 5.122.81.35 1.442.559 1.936.716.814.258 1.554.222 2.139.135.652-.097 2.007-.82 2.29-1.611.283-.791.283-1.469.198-1.611-.085-.141-.311-.226-.65-.396s-2.007-.99-2.318-1.103c-.311-.113-.538-.17-.764.17s-.877 1.103-1.075 1.329c-.198.226-.396.254-.735.085-.339-.17-1.433-.528-2.73-1.685-1.01-.901-1.691-2.013-1.89-2.352-.198-.339-.021-.522.148-.691.153-.153.339-.396.509-.594.17-.198.226-.339.339-.565.113-.226.057-.424-.028-.594-.085-.17-.764-1.838-1.047-2.516-.275-.661-.555-.572-.764-.582-.198-.01-.424-.012-.651-.012z"/>
                    </svg>
                  </a>
                </div>
              </div>`;
}

function sanitizeHrefUrl(raw: unknown): string {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (/^https?:\/\//i.test(val)) return val;
  if (val.startsWith('/') && !val.startsWith('//')) return val;
  return '';
}

function renderReviewsSectionHtml(params: {
  title: string;
  isTour: boolean;
  reviews: any;
  rootPrefix: string;
}): string {
  const { title, isTour, rootPrefix } = params;
  const reviews = params.reviews && typeof params.reviews === 'object' ? params.reviews : {};
  const noun = isTour ? 'tour' : 'trek';
  const defaultHeading = isTour
    ? 'Best Nepal Tour & Adventure Reviews'
    : 'Best Himalayan Trekking Reviews';
  const defaultSubheading = isTour
    ? 'Over 15,000 guests have explored Kathmandu heritage sites, Pokhara lakes, Chitwan wildlife safaris, and Nepal’s Himalayas with Namaste Hiking Trek.'
    : 'Over 15,000 adventure seekers have explored Everest, Annapurna, and Manaslu with Namaste Hiking Trek.';

  const heading = String(reviews.heading || defaultHeading).trim();
  const subheading = String(reviews.subheading || defaultSubheading).trim();
  const starSvgEmerald =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="#10b981" stroke="none" aria-hidden="true" style="display:inline-block; vertical-align:middle;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
  const verifiedTickSvg =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  const videoCheckSvg =
    '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
  const videoInlineCheckSvg =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block; vertical-align:middle;"><polyline points="20 6 9 17 4 12"/></svg>';
  const thumbsUpSvg =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>';

  const getInitials = (name: string): string =>
    String(name || 'NT')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join('') || 'NT';

  const renderReviewerAvatar = (rawAvatar: string, name: string, bgColor = '#e6f7f0', textColor = '#047857'): string => {
    const cleaned = String(rawAvatar || '').trim();
    if (cleaned) {
      return `<img src="${escapeAttr(resolveAssetUrl(cleaned, rootPrefix, ''))}" alt="${escapeAttr(name)}" class="reviewer-avatar">`;
    }
    return `<div class="reviewer-avatar" style="display: inline-flex; align-items: center; justify-content: center; background: ${escapeAttr(bgColor)}; color: ${escapeAttr(textColor)}; font-weight: 800; font-size: 0.95rem; flex-shrink: 0;">${escapeHtml(getInitials(name))}</div>`;
  };

  const renderGuideBadge = (guideNameRaw: string): string => {
    const guideName = String(guideNameRaw || '').trim();
    if (!guideName) {
      return `<div class="guided-by-tag">Verified <strong>Namaste Hiking Trek</strong> Guest</div>`;
    }
    const isSagar = /sagar/i.test(guideName);
    const guideAvatar = isSagar
      ? `<img src="${rootPrefix}images/avatar-sagar.png" alt="${escapeAttr(guideName)}" class="guide-avatar-sm">`
      : `<span class="guide-avatar-sm" style="display: inline-flex; align-items: center; justify-content: center; background: #e6f7f0; color: #047857; font-size: 0.65rem; font-weight: 800; flex-shrink: 0;">${escapeHtml(getInitials(guideName))}</span>`;
    return `<div class="guided-by-tag">
                      ${guideAvatar}
                      Guided by <strong>${escapeHtml(guideName)}</strong>
                    </div>`;
  };

  const renderReviewCard = (r: any, options: { extraClasses?: string; dataPlatform?: string; fallbackCountry?: string; fallbackAvatarBg?: string; fallbackAvatarText?: string; defaultVotes?: number }) => {
    const name = String(r.authorName || r.name || (isTour ? 'Verified Traveler' : 'Verified Trekker')).trim();
    const country = String(r.country || options.fallbackCountry || '').trim();
    const dateLabel = String(r.dateLabel || '').trim();
    const reviewTitle = String(r.title || '').trim();
    const content = String(r.content || r.quote || r.text || '').trim();
    const guideName = String(r.guideName || '').trim();
    const votes = Number.isFinite(Number(r.helpfulVotes)) ? Number(r.helpfulVotes) : (options.defaultVotes ?? 12);
    const rawAvatar = String(r.avatarUrl || '').trim();
    const photos = Array.isArray(r.photos)
      ? r.photos
          .map((p: any) =>
            typeof p === 'string'
              ? { src: p, alt: `${title} guest photo` }
              : { src: String(p?.src || '').trim(), alt: String(p?.alt || `${title} guest photo`).trim() }
          )
          .filter((p: { src: string }) => Boolean(p.src))
      : [];
    const reviewUrl = sanitizeHrefUrl(r.reviewUrl);
    const parsedRating = Number.parseFloat(String(r.rating || '5'));
    const starCount = Number.isFinite(parsedRating) ? Math.min(5, Math.max(1, Math.round(parsedRating))) : 5;
    const classes = ['customer-review-card', options.extraClasses || ''].filter(Boolean).join(' ');
    const styleAttr = options.dataPlatform && options.dataPlatform !== 'google' ? ' style="display: none;"' : '';
    const dataAttr = options.dataPlatform ? ` data-platform="${escapeAttr(options.dataPlatform)}"` : '';

    return `<div class="${classes}"${dataAttr}${styleAttr}>
                  <div class="customer-review-header">
                    <div class="reviewer-profile">
                      ${renderReviewerAvatar(rawAvatar, name, options.fallbackAvatarBg, options.fallbackAvatarText)}
                      <div class="reviewer-info">
                        <div class="reviewer-name-row">
                          <span class="reviewer-name">${escapeHtml(name)}</span>
                          ${country ? `<span class="reviewer-country">· ${escapeHtml(country.toUpperCase())}</span>` : ''}
                        </div>
                        ${dateLabel ? `<div class="review-date-txt">${escapeHtml(dateLabel)}</div>` : ''}
                      </div>
                    </div>
                    <div class="verified-badge">
                      ${verifiedTickSvg}
                      Verified Purchase
                    </div>
                  </div>

                  <div class="review-rating-row">
                    <span class="stars-gold" aria-label="${starCount} out of 5 stars">${starSvgEmerald.repeat(starCount)}</span>
                    ${reviewTitle ? `<h3 class="review-heading-title">${escapeHtml(reviewTitle)}</h3>` : ''}
                  </div>

                  <div class="review-meta-subline">
                    Review for ${escapeHtml(title)} · <a href="#section-dates" class="book-trek-link">Book this ${noun}</a>${reviewUrl ? ` · <a href="${escapeAttr(reviewUrl)}" target="_blank" rel="noopener noreferrer" class="book-trek-link">View original</a>` : ''}
                  </div>

                  <div class="review-body-text">
                    <p class="review-text-content">${escapeHtml(content)}</p>
                    ${content.length > 150 ? '<button type="button" class="review-see-more-btn">See more</button>' : ''}
                  </div>

                  ${
                    photos.length > 0
                      ? `<div class="review-photos-grid">
                    ${photos
                      .slice(0, 4)
                      .map(
                        (p: { src: string; alt: string }) =>
                          `<img src="${escapeAttr(resolveAssetUrl(p.src, rootPrefix, ''))}" alt="${escapeAttr(p.alt)}" class="review-photo-thumb">`
                      )
                      .join('\n                    ')}
                  </div>`
                      : ''
                  }

                  <div class="customer-review-footer">
                    ${renderGuideBadge(guideName)}
                    <button type="button" class="helpful-vote-btn" data-votes="${votes}">
                      ${thumbsUpSvg}
                      Helpful (<span class="vote-count">${votes}</span>)
                    </button>
                  </div>
                </div>`;
  };

  // Tab 1 data: Video Reviews
  const videoReviews = Array.isArray(reviews.videoReviews) ? reviews.videoReviews : [];
  const hasVideos = videoReviews.length > 0;
  const activeTab: 'video' | 'customer' = hasVideos ? 'video' : 'customer';

  const videoCardsHtml = videoReviews
    .map((vr: any) => {
      const trekker = String(vr.trekker || 'Verified Guest').trim();
      const trekLabel = String(vr.trekLabel || title).trim();
      const rating = String(vr.rating || '5.0').trim();
      const dateLabel = String(vr.dateLabel || '').trim();
      const thumbSrc = resolveAssetUrl(vr.thumbnailSrc, rootPrefix, 'images/video-thumb-david.png');
      const videoUrl = sanitizeHrefUrl(vr.videoUrl) || 'https://www.w3schools.com/html/mov_bbb.mp4';
      return `<div class="video-review-card" data-video-url="${escapeAttr(videoUrl)}" data-trekker="${escapeAttr(trekker)}" data-trek="${escapeAttr(trekLabel)}">
                  <img src="${escapeAttr(thumbSrc)}" alt="${escapeAttr(`${trekker} Video Review`)}" class="video-card-bg">
                  <div class="video-card-badge-top">
                    <span class="video-rating-pill">${starSvgEmerald} ${escapeHtml(rating)}</span>
                    ${dateLabel ? `<span class="video-date-pill">${escapeHtml(dateLabel)}</span>` : ''}
                  </div>
                  <button type="button" class="video-play-btn" aria-label="${escapeAttr(`Play ${trekker} video review`)}">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="#0C2B4E" stroke="none">
                      <polygon points="8 5 19 12 8 19 8 5"></polygon>
                    </svg>
                  </button>
                  <div class="video-card-user-info">
                    <div class="video-user-avatar">
                      <img src="${escapeAttr(thumbSrc)}" alt="${escapeAttr(`${trekker} Avatar`)}">
                      <span class="verified-check">${videoCheckSvg}</span>
                    </div>
                    <div class="video-user-meta">
                      <div class="video-user-name">${escapeHtml(trekker)} <span class="blue-check">${videoInlineCheckSvg}</span></div>
                      <div class="video-user-trek">${escapeHtml(trekLabel)}</div>
                    </div>
                  </div>
                </div>`;
    })
    .join('\n                ');

  const videoPaneHtml = hasVideos
    ? `<div id="reviews-video-pane" class="review-pane-content${activeTab === 'video' ? ' active' : ''}"${activeTab === 'video' ? '' : ' style="display: none;"'}>
              <div class="video-reviews-grid">
                ${videoCardsHtml}
              </div>
            </div>`
    : `<div id="reviews-video-pane" class="review-pane-content" style="display: none;">
              <p style="color: var(--color-neutral-600); padding: 16px 0;">Video stories for ${escapeHtml(title)} are being updated. Explore verified written reviews in the Customer Reviews and Platform Reviews tabs.</p>
            </div>`;

  // Tab 2 data: Customer Reviews
  const customerReviews = Array.isArray(reviews.customerReviews) ? reviews.customerReviews : [];
  const customerCardsHtml =
    customerReviews.length > 0
      ? customerReviews
          .map((r: any, idx: number) =>
            renderReviewCard(r, {
              defaultVotes: idx === 0 ? 15 : idx === 1 ? 22 : 12,
            })
          )
          .join('\n                ')
      : `<div class="customer-review-card"><p style="margin: 0; color: #475569;">Rated 5.0/5 by international guests traveling with Namaste Hiking Trek.</p></div>`;

  // Tab 3 data: Platform Reviews
  const platformDefs: Array<{
    key: 'google' | 'tripadvisor' | 'trustpilot' | 'sourceforge';
    label: string;
    defaultCount: string;
    defaultScore: string;
    badgeBg: string;
    iconSvg: string;
    defaultCards: Array<{
      authorName: string;
      rating: string;
      dateLabel: string;
      title: string;
      content: string;
      avatarUrl?: string;
    }>;
  }> = [
    {
      key: 'google',
      label: 'Google Reviews',
      defaultCount: '1,549 Verified Reviews',
      defaultScore: String(reviews.averageScore || '4.9'),
      badgeBg: '#4285F4',
      iconSvg:
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/></svg>',
      defaultCards:
        customerReviews.length > 0
          ? customerReviews.slice(0, 2)
          : [
              {
                authorName: 'Madeline Thomson',
                rating: '5.0',
                dateLabel: '16th June 2026',
                title: `Unforgettable ${title} experience`,
                content: `Our ${title} with Namaste Hiking Trek went beyond every expectation we had. Thoughtful pacing, warm local guiding, and seamless logistics from start to finish!`,
                avatarUrl: 'images/avatar-madeline.png',
              },
            ],
    },
    {
      key: 'tripadvisor',
      label: 'TripAdvisor',
      defaultCount: '380 Verified Reviews',
      defaultScore: '5.0',
      badgeBg: '#00AA6C',
      iconSvg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="#00AA6C" aria-hidden="true"><circle cx="12" cy="12" r="10"/></svg>',
      defaultCards: [
        {
          authorName: 'Sarah Jenkins',
          rating: '5.0',
          dateLabel: '14th May 2025',
          title: 'Top #1 Agency in Kathmandu',
          content: `Booking ${title} through Namaste Hiking Trek was seamless. Exceptional guides and flawless logistics from airport pickup to our final farewell dinner.`,
          avatarUrl: 'images/avatar-madeline.png',
        },
      ],
    },
    {
      key: 'trustpilot',
      label: 'Trustpilot',
      defaultCount: '250 Verified Reviews',
      defaultScore: '4.9',
      badgeBg: '#00B67A',
      iconSvg:
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="#00B67A" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
      defaultCards: [
        {
          authorName: 'Emily Taylor',
          rating: '5.0',
          dateLabel: '19th February 2025',
          title: 'Transparent & Reliable Company',
          content: 'No hidden costs, 100% transparent pricing, and instant communication. Best local operator in Nepal hands down!',
          avatarUrl: 'images/avatar-brenna.png',
        },
      ],
    },
    {
      key: 'sourceforge',
      label: 'SourceForge',
      defaultCount: '120 Verified Reviews',
      defaultScore: '4.9',
      badgeBg: '#EE5A24',
      iconSvg:
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="#EE5A24" aria-hidden="true"><polygon points="12 2 7 12 12 22 7 12 2"/><polygon points="2 17 12 22 22 17 12 12 2 17"/></svg>',
      defaultCards: [
        {
          authorName: 'Mark Roberts',
          rating: '5.0',
          dateLabel: '1st January 2025',
          title: 'Well-Organized Nepal Specialists',
          content: 'Detailed itinerary, punctual drivers, comfortable hotels, and a genuinely responsive Kathmandu support team. Highly recommended!',
          avatarUrl: 'images/avatar-madeline.png',
        },
      ],
    },
  ];

  const platformCounts = reviews.platformCounts && typeof reviews.platformCounts === 'object' ? reviews.platformCounts : {};
  const platformReviewsMap = reviews.platformReviews && typeof reviews.platformReviews === 'object' ? reviews.platformReviews : {};

  const platformTabsHtml = platformDefs
    .map((p, idx) => {
      const cfg = platformReviewsMap[p.key] || {};
      const countText = String(cfg.countLabel || platformCounts[p.key] || p.defaultCount).trim();
      const scoreText = String(cfg.score || p.defaultScore).trim();
      const leaveLabel = String(cfg.leaveReviewLabel || 'Leave a Review').trim();
      const leaveUrl = sanitizeHrefUrl(cfg.leaveReviewUrl);
      const formattedCount = countText.startsWith('(') ? countText : `(${countText})`;
      return `<button type="button" class="platform-sub-tab${idx === 0 ? ' active' : ''}" data-platform="${p.key}" data-score="${escapeAttr(scoreText)}" data-count="${escapeAttr(formattedCount)}" data-leave-label="${escapeAttr(leaveLabel)}" data-leave-url="${escapeAttr(leaveUrl)}">
                    ${p.iconSvg}
                    ${escapeHtml(p.label)}
                  </button>`;
    })
    .join('\n                  ');

  const googleCfg = platformReviewsMap.google || {};
  const googleScore = String(googleCfg.score || reviews.averageScore || '4.9').trim();
  const googleCountRaw = String(googleCfg.countLabel || platformCounts.google || reviews.statsSummary || '1,549 Verified Reviews').trim();
  const googleCount = googleCountRaw.startsWith('(') ? googleCountRaw : `(${googleCountRaw})`;
  const googleLeaveLabel = String(googleCfg.leaveReviewLabel || 'Leave a Review').trim();
  const googleLeaveUrl = sanitizeHrefUrl(googleCfg.leaveReviewUrl);
  const leaveReviewCtaHtml = googleLeaveUrl
    ? `<a href="${escapeAttr(googleLeaveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-leave-review" id="platform-leave-review-btn" style="text-decoration: none; display: inline-flex; align-items: center;">${escapeHtml(googleLeaveLabel)}</a>`
    : `<button type="button" class="btn-leave-review open-inquiry-btn" id="platform-leave-review-btn" data-trek-title="Leave a Review for Namaste Hiking Trek">${escapeHtml(googleLeaveLabel)}</button>`;

  const platformCardsHtml = platformDefs
    .map((p) => {
      const cfg = platformReviewsMap[p.key] || {};
      const cards = Array.isArray(cfg.cards) && cfg.cards.length > 0 ? cfg.cards : p.defaultCards;
      return cards
        .map((c: any, idx: number) =>
          renderReviewCard(c, {
            extraClasses: 'platform-review-item',
            dataPlatform: p.key,
            fallbackCountry: p.key === 'google' ? '' : p.label.toUpperCase(),
            fallbackAvatarBg: p.badgeBg,
            fallbackAvatarText: '#ffffff',
            defaultVotes: idx === 0 ? 15 : 18,
          })
        )
        .join('\n                ');
    })
    .join('\n                ');

  const modalPoster = hasVideos
    ? resolveAssetUrl(videoReviews[0]?.thumbnailSrc, rootPrefix, 'images/video-thumb-david.png')
    : `${rootPrefix}images/video-thumb-david.png`;

  return `<h2 class="trek-section-title" style="font-size: 2.2rem; margin-bottom: 8px; text-align: left;">${escapeHtml(heading)}</h2>
            ${subheading ? `<p style="color: var(--color-neutral-600); font-size: 1.05rem; margin-bottom: 28px; text-align: left; max-width: 100%; margin-left: 0; margin-right: 0;">${escapeHtml(subheading)}</p>` : ''}

            <!-- 3-Pill Tab Switcher Navigation -->
            <div class="review-tabs-container">
              <button type="button" class="review-tab-btn${activeTab === 'video' ? ' active' : ''}" data-target="reviews-video-pane">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M23 7l-7 5 7 5V7z"></path>
                  <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
                </svg>
                Video Reviews
              </button>
              <button type="button" class="review-tab-btn${activeTab === 'customer' ? ' active' : ''}" data-target="reviews-customer-pane">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
                Customer Reviews
              </button>
              <button type="button" class="review-tab-btn" data-target="reviews-platform-pane">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#EAB308" stroke="#EAB308" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                </svg>
                Platform Reviews
              </button>
            </div>

            <!-- Tab 1: Video Reviews Grid/Carousel -->
            ${videoPaneHtml}

            <!-- Tab 2: Customer Written Reviews -->
            <div id="reviews-customer-pane" class="review-pane-content${activeTab === 'customer' ? ' active' : ''}"${activeTab === 'customer' ? '' : ' style="display: none;"'}>
              <div class="customer-reviews-stack">
                ${customerCardsHtml}
              </div>
            </div>

            <!-- Tab 3: Platform Reviews -->
            <div id="reviews-platform-pane" class="review-pane-content" style="display: none;">
              <div class="platform-sub-tabs-wrapper">
                <div class="platform-sub-tabs">
                  ${platformTabsHtml}
                </div>
              </div>

              <div class="platform-summary-card">
                <div class="summary-left">
                  <span class="stars-gold" style="font-size: 1.25rem;" aria-label="5 out of 5 stars">${starSvgEmerald.repeat(5)}</span>
                  <span class="summary-score" id="platform-summary-score">${escapeHtml(googleScore)}</span>
                  <span class="summary-count" id="platform-summary-count">${escapeHtml(googleCount)}</span>
                </div>
                ${leaveReviewCtaHtml}
              </div>

              <div class="customer-reviews-stack" id="platform-cards-container">
                ${platformCardsHtml}
              </div>
            </div>

            <!-- Video Player Lightbox Modal -->
            <div id="video-review-modal" class="video-modal-overlay">
              <div class="video-modal-card">
                <button type="button" id="video-modal-close" class="video-modal-close-btn">&times;</button>
                <div class="video-modal-header">
                  <h3 id="video-modal-title" style="color: var(--color-primary-navy); margin-bottom: 4px;">Video Review</h3>
                  <span id="video-modal-sub" style="color: #047857; font-weight: 600; font-size: 0.9rem;">Namaste Hiking Trek Experience</span>
                </div>
                <div class="video-modal-player-wrapper">
                  <video id="video-modal-player" controls poster="${escapeAttr(modalPoster)}" style="width: 100%; height: 100%; border-radius: 12px; object-fit: cover;">
                    <source src="https://www.w3schools.com/html/mov_bbb.mp4" type="video/mp4">
                    Your browser does not support HTML5 video.
                  </video>
                </div>
              </div>
            </div>`;
}

function applyRobotsMeta(templateHtml: string, isPublished: boolean, customDirective?: string | null): string {
  const robots = isPublished
    ? customDirective?.trim() || 'index, follow'
    : 'noindex, nofollow, noarchive, nosnippet, noimageindex';
  return templateHtml
    .replace(
      /<meta\s+name=["']robots["']\s+content=["'][^"']*["']\s*\/?>/i,
      `<meta name="robots" content="${escapeAttr(robots)}">`
    )
    .replace(
      /<meta\s+name=["']googlebot["']\s+content=["'][^"']*["']\s*\/?>/i,
      `<meta name="googlebot" content="${escapeAttr(robots)}">`
    );
}

function buildFallbackPackageTemplate(isTour: boolean): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="robots" content="noindex, nofollow">
  <meta name="googlebot" content="noindex, nofollow">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{SEO_TITLE}}</title>
  <meta name="description" content="{{SEO_DESCRIPTION}}">
  <link rel="canonical" href="{{CANONICAL_URL}}" />
  <meta property="og:type" content="{{OG_TYPE}}">
  <meta property="og:url" content="{{OG_URL}}">
  <meta property="og:title" content="{{OG_TITLE}}">
  <meta property="og:description" content="{{OG_DESCRIPTION}}">
  <meta property="og:image" content="{{OG_IMAGE}}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{{TWITTER_TITLE}}">
  <meta name="twitter:description" content="{{TWITTER_DESCRIPTION}}">
  <meta name="twitter:image" content="{{TWITTER_IMAGE}}">
  {{JSON_LD}}
  <link rel="stylesheet" href="../index.css?v=74">
</head>
<body>
  {{SITE_HEADER}}
  <main>
    <article itemscope itemtype="https://schema.org/TouristTrip">
      <section style="padding: 30px 0 10px 0; background: var(--color-neutral-50);">
        <div class="container">
          {{REGION_BREADCRUMB_HTML}}
          <a href="../{{REGION_HUB_SLUG}}" class="pill pill-copper">{{HERO_REGION_PILL}}</a>
          <h1 class="trek-hero-title">{{HERO_TITLE}}</h1>
          <div class="trek-intro-text">{{HERO_INTRO_HTML}}</div>
        </div>
      </section>
      <div class="container" style="margin-bottom: 24px;">{{HERO_GALLERY_HTML}}</div>
      <div class="container" style="margin-bottom: 30px;"><div class="trek-facts-grid">{{TRIP_FACTS_HTML}}</div></div>
      <section class="section-padding" data-trek-details-wrapper data-trek-key="{{TREK_KEY}}">
        <div class="container trek-detail-layout" style="display: grid; grid-template-columns: 2.2fr 1fr; gap: 40px;">
          <div style="min-width: 0;">
            <section id="section-overview" class="trek-detail-section">{{OVERVIEW_SECTION_HTML}}</section>
            <section id="section-itinerary" class="trek-detail-section">{{ITINERARY_SECTION_HTML}}</section>
            {{CUSTOM_TRIP_CTA_HTML}}
            <section id="section-includes" class="trek-detail-section">{{INCLUDES_SECTION_HTML}}</section>
            <section id="section-dates" class="trek-detail-section">{{DATES_SECTION_HTML}}</section>
            <section id="section-packing" class="trek-detail-section">{{PACKING_SECTION_HTML}}</section>
            <section id="section-details" class="trek-detail-section">{{DETAILS_SECTION_HTML}}</section>
            <section id="section-altitude-profile" class="trek-detail-section">
              <h2 class="details-main-title">{{ALTITUDE_TITLE}}</h2>
              <div id="altitude-chart-wrapper" data-trek-key="{{ALTITUDE_KEY}}"></div>
              {{ALTITUDE_ROUTE_INFO_HTML}}
            </section>
            <section id="section-weather" class="trek-detail-section">
              <h2 class="details-main-title">{{WEATHER_TITLE}}</h2>
              <div id="weather-chart-wrapper" data-trek-key="{{WEATHER_KEY}}"></div>
            </section>
            <section id="section-map" class="trek-detail-section">
              <h2 class="details-main-title">{{MAP_TITLE}}</h2>
              <img src="{{MAP_IMAGE_SRC}}" alt="{{MAP_IMAGE_ALT}}" style="width:100%;height:auto;">
            </section>
            <section id="section-reviews" class="trek-detail-section">{{REVIEWS_SECTION_HTML}}</section>
            <section id="section-faqs" class="trek-detail-section">{{FAQS_SECTION_HTML}}</section>
          </div>
          <div>
            <div id="sidebar-booking-card" class="sidebar-booking-card">{{SIDEBAR_CARD_HTML}}</div>
          </div>
        </div>
      </section>
    </article>
  </main>
  <section class="you-might-like-section">{{YML_SECTION_HTML}}</section>
  {{SITE_FOOTER}}
  <a href="#sidebar-booking-card" class="mobile-book-cta" aria-label="{{MOBILE_CTA_ARIA}}">${isTour ? 'Book This Tour' : 'Book This Trek'} — From {{MOBILE_CTA_PRICE}}</a>
</body>
</html>`;
}

function extractAltitudeSpotLabel(
  day: { dayNumber: number; title?: string | null },
  extra?: { overnight?: string | null }
): string {
  const rawOvernight = String(extra?.overnight || '').trim();
  if (rawOvernight) {
    return rawOvernight
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/\s*[-–—]\s*.*$/, '')
      .trim()
      .slice(0, 28);
  }
  let cleaned = String(day.title || `Day ${day.dayNumber}`)
    .replace(/^(?:Day\s+\d+\s*:\s*)/i, '')
    .replace(/^(?:Arrival in|Arrive in|Fly or Drive from .+?\s+to|Fly from .+?\s+to|Drive from .+?\s+to|Return to|Trek from .+?\s+to|Drive to|Trek to|Descend to|Summit)\s+/i, '')
    .split('&')[0]
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+via\s+.*/i, '')
    .replace(/\s+(?:UNESCO\s+Sightseeing|Sightseeing|Tour|Transfer|Departure|Welcome|Exploration)$/i, '')
    .trim();

  if (!cleaned) cleaned = `Day ${day.dayNumber}`;
  if (cleaned.length <= 26) return cleaned;
  const wordCut = cleaned.slice(0, 26).replace(/\s+\S*$/, '').trim();
  return wordCut || cleaned.slice(0, 26).trim();
}

function buildCustomAltitudeAttr(
  title: string,
  itineraries: Array<{ dayNumber: number; title?: string | null; maxAltitudeM?: number | null }>,
  dayExtras: Record<string, { overnight?: string | null }>
): string {
  const points = (itineraries || [])
    .filter((d) => typeof d.maxAltitudeM === 'number' && Number.isFinite(d.maxAltitudeM) && d.maxAltitudeM > 0)
    .map((d) => {
      const m = Math.round(d.maxAltitudeM!);
      return {
        day: `Day ${d.dayNumber}`,
        spot: extractAltitudeSpotLabel(d, dayExtras?.[String(d.dayNumber)]),
        altitudeM: m,
        altitudeFt: Math.round(m * 3.28084),
      };
    });
  return points.length >= 2 ? JSON.stringify({ name: title, points }) : '';
}

async function renderTrekPackageHtml(id: string, repoRoot: string | null): Promise<Omit<RenderHtmlResult, 'writtenToDisk' | 'writtenAbsolutePath'>> {
  const trek = await getAdminTrekById(id);
  const warnings: string[] = [];
  const sections = (trek.sectionsData && typeof trek.sectionsData === 'object' ? trek.sectionsData : {}) as Record<string, any>;
  const rootPrefix = '../';
  const { headerHtml, footerHtml } = renderSiteShell(repoRoot, rootPrefix);

  const templateRaw = readRepoFile(repoRoot, 'partials/trek-template.html') || buildFallbackPackageTemplate(false);
  if (!repoRoot) {
    warnings.push('Static partials directory not mounted; rendered with embedded fallback template.');
  }

  const regionSlug = trek.region?.slug || 'trekking-regions-nepal';
  const regionMeta = TREK_REGION_HUB_MAP[regionSlug] || {
    slug: regionSlug.endsWith('/') ? regionSlug : `${regionSlug}/`,
    name: trek.region?.name || 'Nepal Trekking Regions',
  };

  const priceText = formatPrice(trek.currency, trek.priceAmount);
  const seoTitle = trek.seo?.metaTitle || `${trek.title} (${trek.durationDays} Days) — Namaste Hiking Trek`;
  const seoDescription = trek.seo?.metaDescription || trek.shortDescription || trek.title;
  const canonicalUrl = trek.seo?.canonicalUrl || `${SITE_ORIGIN}/treks/${trek.slug}/`;
  const firstGallery =
    sections.hero?.galleryUrls?.[0]?.src ||
    trek.galleryImages?.[0]?.mediaAsset?.secureUrl ||
    trek.featuredImage?.secureUrl;
  const ogImage = resolveAbsoluteAssetUrl(trek.seo?.ogImage?.secureUrl || firstGallery, 'images/hero-himalayas.jpg');

  const jsonLdHtml = trek.seo?.structuredDataJson
    ? safeJsonLdScript(trek.seo.structuredDataJson)
    : safeJsonLdScript({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'TouristTrip',
            '@id': `${canonicalUrl}#trip`,
            name: trek.title,
            description: seoDescription,
            offers: {
              '@type': 'Offer',
              price: String(trek.priceAmount),
              priceCurrency: trek.currency || 'USD',
              availability: 'https://schema.org/InStock',
              url: canonicalUrl,
            },
            provider: {
              '@type': 'TravelAgency',
              name: 'Namaste Hiking Trek',
              url: SITE_ORIGIN,
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
              { '@type': 'ListItem', position: 2, name: regionMeta.name, item: `${SITE_ORIGIN}/${regionMeta.slug}` },
              { '@type': 'ListItem', position: 3, name: trek.title, item: canonicalUrl },
            ],
          },
        ],
      });

  const galleryList: Array<{ src: string; alt: string }> = Array.isArray(sections.hero?.galleryUrls) && sections.hero.galleryUrls.length > 0
    ? sections.hero.galleryUrls.map((g: any) => ({
        src: resolveAssetUrl(g.src, rootPrefix, 'images/hero-himalayas.jpg'),
        alt: g.alt || trek.title,
      }))
    : (trek.galleryImages || []).map((gi) => ({
        src: resolveAssetUrl(gi.mediaAsset?.secureUrl, rootPrefix, 'images/hero-himalayas.jpg'),
        alt: gi.mediaAsset?.altText || gi.caption || trek.title,
      }));

  if (galleryList.length === 0 && trek.featuredImage?.secureUrl) {
    galleryList.push({
      src: resolveAssetUrl(trek.featuredImage.secureUrl, rootPrefix, 'images/hero-himalayas.jpg'),
      alt: trek.featuredImage.altText || trek.title,
    });
  }

  const introMore = String(sections.hero?.introMoreText || '').trim();
  const heroIntroHtml = introMore
    ? `${escapeHtml(trek.shortDescription)}
          <span data-intro-more style="display: none;"> ${escapeHtml(introMore)}</span>
          <button type="button" data-intro-toggle style="background: none; border: none; color: #047857; font-weight: 700; font-size: 1.05rem; cursor: pointer; padding: 0; margin-left: 6px;">Learn more →</button>`
    : escapeHtml(trek.shortDescription);

  const tripFactsHtml = renderTripFactsGridHtml([
    { label: 'Duration', value: `${trek.durationDays} days` },
    { label: 'Difficulty', value: formatDifficulty(trek.difficulty) },
    { label: 'Max Altitude', value: trek.maxAltitudeM ? `${trek.maxAltitudeM.toLocaleString('en-US')} m` : 'Varies' },
    { label: 'Destination', value: sections.tripFactsExtra?.destinationLabel || 'Nepal' },
    { label: 'Activity', value: sections.tripFactsExtra?.activityLabel || 'Trekking' },
    { label: 'Region', value: sections.tripFactsExtra?.trekRegion || trek.region?.name || 'Nepal Himalaya' },
    { label: 'Accommodation', value: trek.accommodation || 'Teahouses & Hotels' },
    { label: 'Transport', value: trek.transportation || 'Private Vehicle / Flight' },
    { label: 'Meals', value: trek.meals || 'Breakfast, Lunch & Dinner' },
    { label: 'Season', value: trek.bestSeason || 'Spring & Autumn' },
    { label: 'Trek Starts', value: trek.startPoint || 'Kathmandu' },
    { label: 'Trek Ends', value: trek.endPoint || 'Kathmandu' },
    { label: 'Group Size', value: trek.groupSize || '1–12 persons' },
    { label: 'Starts / Ends', value: `${sections.tripFactsExtra?.packageStartPoint || 'Kathmandu'} / ${sections.tripFactsExtra?.packageEndPoint || 'Kathmandu'}` },
  ]);

  const overviewHeading = sections.overview?.overviewHeading || 'Trek Overview';
  const overviewParas = splitParagraphs(trek.fullDescription)
    .map((p) => `<p style="color: var(--color-neutral-700); line-height: 1.75; margin-bottom: 14px;">${escapeHtml(p)}</p>`)
    .join('\n');
  const expertCtaHtml = `<div class="trek-expert-cta-card">
              <div class="expert-cta-left">
                <div class="expert-cta-badge-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#00a8b5" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                </div>
                <div class="expert-cta-text-group">
                  <h3 class="expert-cta-title trek-overview-subtitle">${escapeHtml(sections.overview?.expertCtaTitle || 'Want to know more about this trek?')}</h3>
                  <p class="expert-cta-subtitle">${escapeHtml(sections.overview?.expertCtaSubtitle || 'Chat with us — real trekking experts, not bots.')}</p>
                  <div class="expert-cta-status">
                    <span class="status-dot"></span>
                    <span>${escapeHtml(sections.overview?.expertCtaStatus || 'Replies within 6–7 hours')}</span>
                  </div>
                </div>
              </div>
              <a href="https://wa.me/${escapeAttr(String(sections.sidebar?.whatsappNumber || '+9779849009919').replace(/[^\d]/g, '') || '9779849009919')}" target="_blank" rel="noopener" class="expert-whatsapp-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#008060"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654z"/></svg>
                <span>Chat on WhatsApp</span>
              </a>
            </div>`;
  const highlightsAndWhy = renderHighlightsAndWhyBookHtml(
    (trek.highlights || []).map((h) => h.content),
    sections.overview?.highlightsTitle || `Highlights of ${trek.title}`,
    sections.overview?.highlightsIntro || '',
    sections.overview?.whyBookTitle || `Why Book ${trek.title} with Namaste Hiking Trek?`,
    sections.overview?.whyBookIntro || '',
    Array.isArray(sections.overview?.whyBookCards) ? sections.overview.whyBookCards : []
  );
  const overviewSectionHtml = `<h2 class="trek-section-title">${escapeHtml(overviewHeading)}</h2>\n${overviewParas}\n${expertCtaHtml}\n${highlightsAndWhy}`;

  const itinerarySectionHtml = renderItineraryHtml(
    sections.itinerary?.heading || `${trek.title} Itinerary: Day by Day Details`,
    sections.itinerary?.intro || '',
    trek.itineraries || [],
    sections.itinerary?.dayExtras || {},
    rootPrefix
  );

  const customTripCtaHtml = `<div class="custom-trip-cta-card">
            <div class="custom-trip-cta-left">
              <h3 class="custom-trip-cta-title">Not satisfied with this Itinerary?</h3>
              <p class="custom-trip-cta-subtitle">Are you interested in planning a custom ${escapeHtml(trek.title)} trip? It only takes 2 minutes.</p>
            </div>
            <div class="custom-trip-cta-right">
              <div class="cta-dotted-arc"></div>
              <a href="${rootPrefix}custom-plan" class="btn-plan-trip-cyan open-inquiry-modal-btn" data-inquiry-type="Tailor-Made Custom Trip">Plan Your Trip</a>
            </div>
          </div>`;

  const includesSectionHtml = renderIncludesSectionHtml(
    trek.title,
    (trek.inclusions || []).map((i) => i.content),
    (trek.exclusions || []).map((x) => x.content),
    sections.includesExcludes?.includesHeading || '',
    sections.includesExcludes?.includesLeadText || '',
    sections.includesExcludes?.excludesHeading || ''
  );

  const datesSectionHtml = renderDatesSectionHtml({
    title: trek.title,
    slug: trek.slug,
    durationDays: trek.durationDays,
    defaultPriceText: priceText,
    isTour: false,
    bookingDates: sections.bookingDates,
  });

  const packingSectionHtml = renderPackingSectionHtml({
    title: trek.title,
    isTour: false,
    packingList: sections.packingList,
  });

  const detailsSectionHtml = renderDetailsSectionHtml({
    title: trek.title,
    isTour: false,
    practicalDetails: sections.practicalDetails,
    whatsappNumber: sections.sidebar?.whatsappNumber || '+9779849009919',
  });

  const reviewsSectionHtml = renderReviewsSectionHtml({
    title: trek.title,
    isTour: false,
    reviews: sections.reviews,
    rootPrefix,
  });

  const faqsSectionHtml = renderFaqSectionHtml(trek.faqs || [], trek.title, sections.faqs?.heading || '', sections.faqs?.intro || '');
  const sidebarCardHtml = renderSidebarHtml({
    title: trek.title,
    priceText,
    durationLabel: sections.sidebar?.durationLabel || `${trek.durationDays} Days`,
    ribbonText: sections.sidebar?.ribbonText || 'BEST SELLER',
    discountTiers: Array.isArray(sections.sidebar?.discountTiers) ? sections.sidebar.discountTiers : [],
    bullets: Array.isArray(sections.sidebar?.bullets) ? sections.sidebar.bullets : [],
    whatsappNumber: sections.sidebar?.whatsappNumber || '+9779849009919',
  });

  const cleanRegionSlug = regionMeta.slug.replace(/\/+$/, '');
  const breadcrumbHtml = `<nav aria-label="Breadcrumb" class="breadcrumb-nav">
          <a href="${rootPrefix}">Home</a><span class="breadcrumb-sep">›</span>
          <a href="${rootPrefix}${escapeAttr(cleanRegionSlug)}">${escapeHtml(regionMeta.name)}</a><span class="breadcrumb-sep">›</span>
          <span class="breadcrumb-current">${escapeHtml(trek.title)}</span>
        </nav>`;

  const altInfo = String(sections.mapAndVisuals?.altitudeRouteInfo || '').trim();
  const altitudeRouteInfoHtml = altInfo
    ? `<p style="color: var(--color-neutral-700); line-height: 1.7;">${escapeHtml(altInfo)}</p>`
    : '';

  const mapSrc = resolveAssetUrl(sections.mapAndVisuals?.mapImageSrc, rootPrefix, 'images/hero-himalayas.jpg');

  const relatedTreks = Array.isArray(sections.reviews?.relatedTreks) ? sections.reviews.relatedTreks : [];
  const ymlSectionHtml =
    relatedTreks.length > 0
      ? `<div class="container">
      <div class="yml-header">
        <span class="yml-pill-tag">${escapeHtml(sections.reviews?.ymlEyebrow || 'MORE ADVENTURES')}</span>
        <div class="yml-title-row">
          <span class="yml-accent-bar"></span>
          <h2 class="yml-title">${escapeHtml(sections.reviews?.ymlHeading || 'You might also like')}</h2>
        </div>
        <p class="yml-subtitle">${escapeHtml(sections.reviews?.ymlSubtitle || 'Handpicked trips in the same region and style — a natural next step from this one.')}</p>
      </div>
      <div class="yml-cards-grid">
        ${relatedTreks
          .map((rt: any) => {
            const rtUrl = `${rootPrefix}treks/${escapeAttr(rt.slug || '')}`;
            const rtImg = escapeAttr(resolveAssetUrl(rt.imageSrc, rootPrefix, 'images/hero-himalayas.jpg'));
            const rtTitle = escapeHtml(rt.title || '');
            const rtDays = rt.durationDays ? `${rt.durationDays} Days` : rt.badge || 'Trek';
            const rtBadge = escapeHtml(rt.badge || regionMeta.name);
            const rtPrice = escapeHtml(rt.priceText || '');
            const rtRating = escapeHtml(rt.ratingText || '5.0 · Verified reviews');
            return `<article class="trip-card">
              <img class="trip-card-bg" src="${rtImg}" alt="${rtTitle}" loading="lazy">
              <div class="trip-card-scrim" aria-hidden="true"></div>
              <div class="trip-card-top">
                <span class="trip-card-pill-light"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg><span>${escapeHtml(rtDays)}</span></span>
              </div>
              <div class="trip-card-body">
                <div class="trip-card-subregion"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg><span>${rtBadge}</span></div>
                <h3 class="trip-card-title"><a href="${rtUrl}" class="card-link-title">${rtTitle}</a></h3>
                <div class="trip-card-rating"><span>${rtRating}</span></div>
                <div class="trip-card-footer">
                  <div class="trip-price-wrap">
                    <span class="trip-price-label">Starting from</span>
                    <span class="trip-price-value">${rtPrice}</span>
                  </div>
                  <a href="${rtUrl}" class="trip-card-cta">View Trip</a>
                </div>
              </div>
            </article>`;
          })
          .join('\n')}
      </div>
    </div>`
      : '';

  const customAltitudeAttr = buildCustomAltitudeAttr(
    trek.title,
    trek.itineraries || [],
    sections.itinerary?.dayExtras || {}
  );

  const replacements: Record<string, string> = {
    '{{SEO_TITLE}}': escapeAttr(seoTitle),
    '{{SEO_DESCRIPTION}}': escapeAttr(seoDescription),
    '{{CANONICAL_URL}}': escapeAttr(canonicalUrl),
    '{{OG_TYPE}}': escapeAttr(trek.seo?.ogType || 'article'),
    '{{OG_URL}}': escapeAttr(canonicalUrl),
    '{{OG_TITLE}}': escapeAttr(trek.seo?.ogTitle || seoTitle),
    '{{OG_DESCRIPTION}}': escapeAttr(trek.seo?.ogDescription || seoDescription),
    '{{OG_IMAGE}}': escapeAttr(ogImage),
    '{{TWITTER_TITLE}}': escapeAttr(trek.seo?.ogTitle || seoTitle),
    '{{TWITTER_DESCRIPTION}}': escapeAttr(trek.seo?.ogDescription || seoDescription),
    '{{TWITTER_IMAGE}}': escapeAttr(ogImage),
    '{{JSON_LD}}': jsonLdHtml,
    '{{SITE_HEADER}}': headerHtml,
    '{{REGION_BREADCRUMB_HTML}}': breadcrumbHtml,
    '{{REGION_HUB_SLUG}}': escapeAttr(regionMeta.slug),
    '{{REGION_HUB_NAME}}': escapeHtml(regionMeta.name),
    '{{HERO_REGION_PILL}}': escapeHtml(sections.hero?.regionPill || trek.region?.name || 'Nepal Himalaya'),
    '{{HERO_TITLE}}': escapeHtml(trek.title),
    '{{HERO_INTRO_HTML}}': heroIntroHtml,
    '{{HERO_GALLERY_HTML}}': renderGalleryCollageHtml(
      galleryList,
      sections.hero?.badgeTitle || "Travelers' Choice",
      sections.hero?.badgeSubtitle || 'Best of the Best 2026',
      rootPrefix
    ),
    '{{TRIP_FACTS_HTML}}': tripFactsHtml,
    '{{TREK_KEY}}': escapeAttr(trek.altitudeKey || trek.slug),
    '{{OVERVIEW_SECTION_HTML}}': overviewSectionHtml,
    '{{ITINERARY_SECTION_HTML}}': itinerarySectionHtml,
    '{{CUSTOM_TRIP_CTA_HTML}}': customTripCtaHtml,
    '{{INCLUDES_SECTION_HTML}}': includesSectionHtml,
    '{{DATES_SECTION_HTML}}': datesSectionHtml,
    '{{PACKING_SECTION_HTML}}': packingSectionHtml,
    '{{DETAILS_SECTION_HTML}}': detailsSectionHtml,
    '{{ALTITUDE_KEY}}': escapeAttr(trek.altitudeKey || trek.slug),
    '{{ALTITUDE_TITLE}}': escapeHtml(sections.mapAndVisuals?.altitudeTitle || 'Altitude Profile'),
    '{{ALTITUDE_ROUTE_INFO_HTML}}': altitudeRouteInfoHtml,
    '{{WEATHER_KEY}}': escapeAttr(trek.weatherKey || trek.slug),
    '{{WEATHER_TITLE}}': escapeHtml(sections.mapAndVisuals?.weatherTitle || 'Weather & Temperatures'),
    '{{MAP_TITLE}}': escapeHtml(sections.mapAndVisuals?.mapTitle || `${trek.title} Route Map`),
    '{{MAP_IMAGE_SRC}}': escapeAttr(mapSrc),
    '{{MAP_IMAGE_ALT}}': escapeAttr(sections.mapAndVisuals?.mapImageAlt || `${trek.title} Route Map`),
    '{{REVIEWS_SECTION_HTML}}': reviewsSectionHtml,
    '{{FAQS_SECTION_HTML}}': faqsSectionHtml,
    '{{SIDEBAR_CARD_HTML}}': sidebarCardHtml,
    '{{INQUIRY_TITLE}}': escapeHtml(trek.title),
    '{{YML_SECTION_HTML}}': ymlSectionHtml,
    '{{SITE_FOOTER}}': footerHtml,
    '{{MOBILE_CTA_ARIA}}': escapeAttr(`Book ${trek.title}`),
    '{{MOBILE_CTA_PRICE}}': escapeHtml(priceText),
  };

  let html = applyRobotsMeta(templateRaw, trek.status === PublicationStatus.PUBLISHED, trek.seo?.robotsDirective);
  for (const [token, value] of Object.entries(replacements)) {
    html = html.replaceAll(token, () => value);
  }
  if (customAltitudeAttr) {
    html = html.replace(
      'id="altitude-chart-wrapper"',
      `id="altitude-chart-wrapper" data-custom-altitude="${escapeAttr(customAltitudeAttr)}"`
    );
  }

  const relativePath = `treks/${trek.slug}.html`;
  return {
    entityType: 'trek',
    entityId: trek.id,
    slug: trek.slug,
    title: trek.title,
    status: trek.status,
    relativePath,
    filename: `${trek.slug}.html`,
    html,
    byteSize: Buffer.byteLength(html, 'utf8'),
    canWriteToDisk: Boolean(repoRoot),
    warnings,
  };
}

async function renderTourPackageHtml(id: string, repoRoot: string | null): Promise<Omit<RenderHtmlResult, 'writtenToDisk' | 'writtenAbsolutePath'>> {
  const tour = await getAdminTourById(id);
  const warnings: string[] = [];
  const sections = (tour.sectionsData && typeof tour.sectionsData === 'object' ? tour.sectionsData : {}) as Record<string, any>;
  const rootPrefix = '../';
  const { headerHtml, footerHtml } = renderSiteShell(repoRoot, rootPrefix);

  const templateRaw = readRepoFile(repoRoot, 'partials/tour-template.html') || buildFallbackPackageTemplate(true);
  if (!repoRoot) {
    warnings.push('Static partials directory not mounted; rendered with embedded fallback template.');
  }

  const faqs =
    Array.isArray((tour as any).faqs) && (tour as any).faqs.length > 0
      ? (tour as any).faqs
      : await prisma.faq.findMany({
          where: { tourPackageId: tour.id, deletedAt: null },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        });

  const priceText = formatPrice(tour.currency, tour.priceAmount);
  const durationDisplay = tour.durationLabel || sections.sidebar?.durationLabel || `${tour.durationDays} days`;
  const seoTitle = tour.seo?.metaTitle || `${tour.title} (${durationDisplay}) — Namaste Hiking Trek`;
  const seoDescription = tour.seo?.metaDescription || tour.shortDescription || tour.title;
  const canonicalUrl = tour.seo?.canonicalUrl || `${SITE_ORIGIN}/tour/${tour.slug}/`;
  const firstGallery =
    sections.hero?.galleryUrls?.[0]?.src ||
    tour.galleryImages?.[0]?.mediaAsset?.secureUrl ||
    tour.featuredImage?.secureUrl;
  const ogImage = resolveAbsoluteAssetUrl((tour.seo as any)?.ogImage?.secureUrl || firstGallery, 'images/hero-himalayas.jpg');

  const jsonLdHtml = tour.seo?.structuredDataJson
    ? safeJsonLdScript(tour.seo.structuredDataJson)
    : safeJsonLdScript({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'TouristTrip',
            '@id': `${canonicalUrl}#trip`,
            name: tour.title,
            description: seoDescription,
            offers: {
              '@type': 'Offer',
              price: String(tour.priceAmount),
              priceCurrency: tour.currency || 'USD',
              availability: 'https://schema.org/InStock',
              url: canonicalUrl,
            },
            provider: {
              '@type': 'TravelAgency',
              name: 'Namaste Hiking Trek',
              url: SITE_ORIGIN,
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
              { '@type': 'ListItem', position: 2, name: 'Nepal Tours', item: `${SITE_ORIGIN}/nepal-tour-packages/` },
              { '@type': 'ListItem', position: 3, name: tour.title, item: canonicalUrl },
            ],
          },
        ],
      });

  const galleryList: Array<{ src: string; alt: string }> =
    Array.isArray(sections.hero?.galleryUrls) && sections.hero.galleryUrls.length > 0
      ? sections.hero.galleryUrls.map((g: any) => ({
          src: resolveAssetUrl(g.src, rootPrefix, 'images/hero-himalayas.jpg'),
          alt: g.alt || tour.title,
        }))
      : (tour.galleryImages || []).map((gi) => ({
          src: resolveAssetUrl(gi.mediaAsset?.secureUrl, rootPrefix, 'images/hero-himalayas.jpg'),
          alt: gi.mediaAsset?.altText || gi.caption || tour.title,
        }));
  if (galleryList.length === 0 && tour.featuredImage?.secureUrl) {
    galleryList.push({
      src: resolveAssetUrl(tour.featuredImage.secureUrl, rootPrefix, 'images/hero-himalayas.jpg'),
      alt: tour.featuredImage.altText || tour.title,
    });
  }

  const introMore = String(sections.hero?.introMoreText || '').trim();
  const heroIntroHtml = introMore
    ? `${escapeHtml(tour.shortDescription)}
          <span data-intro-more style="display: none;"> ${escapeHtml(introMore)}</span>
          <button type="button" data-intro-toggle style="background: none; border: none; color: #047857; font-weight: 700; font-size: 1.05rem; cursor: pointer; padding: 0; margin-left: 6px;">Learn more →</button>`
    : escapeHtml(tour.shortDescription);

  const tripFactsHtml = renderTripFactsGridHtml([
    { label: 'Duration', value: durationDisplay },
    { label: 'Category', value: formatDifficulty(tour.category) },
    { label: 'Difficulty', value: formatDifficulty(tour.difficulty) },
    { label: 'Max Altitude', value: tour.maxAltitudeM ? `${tour.maxAltitudeM.toLocaleString('en-US')} m` : 'Valley / Subtropical' },
    { label: 'Destination', value: sections.tripFactsExtra?.destinationLabel || 'Nepal' },
    { label: 'Activity', value: sections.tripFactsExtra?.activityLabel || `${formatDifficulty(tour.category)} Tour` },
    { label: 'Region', value: sections.tripFactsExtra?.trekRegion || tour.region?.name || 'Nepal' },
    { label: 'Accommodation', value: tour.accommodation || '3-5 Star Boutique Hotels & Resorts' },
    { label: 'Transport', value: tour.transportation || 'Private AC Tourist Vehicle' },
    { label: 'Meals', value: tour.meals || 'Daily Breakfast' },
    { label: 'Season', value: tour.bestSeason || 'Year-Round' },
    { label: 'Tour Starts', value: tour.startPoint || sections.tripFactsExtra?.packageStartPoint || 'Kathmandu' },
    { label: 'Tour Ends', value: tour.endPoint || sections.tripFactsExtra?.packageEndPoint || 'Kathmandu' },
    { label: 'Group Size', value: tour.groupSize || 'Private & Small Group' },
  ]);

  const overviewHeading = sections.overview?.overviewHeading || 'Tour Overview';
  const overviewParas = splitParagraphs(tour.fullDescription)
    .map((p) => `<p style="color: var(--color-neutral-700); line-height: 1.75; margin-bottom: 14px;">${escapeHtml(p)}</p>`)
    .join('\n');
  const expertCtaHtml = `<div class="trek-expert-cta-card">
              <div>
                <h3 class="trek-expert-cta-title">${escapeHtml(sections.overview?.expertCtaTitle || 'Want to know more about this tour?')}</h3>
                <p class="trek-expert-cta-sub">${escapeHtml(sections.overview?.expertCtaSubtitle || 'Chat with us — real Nepal travel experts, not bots.')}</p>
              </div>
              <span class="trek-expert-status">${escapeHtml(sections.overview?.expertCtaStatus || 'Replies within 4 hours')}</span>
            </div>`;
  const highlightsAndWhy = renderHighlightsAndWhyBookHtml(
    (tour.highlights || []).map((h) => h.content),
    sections.overview?.highlightsTitle || `Highlights of ${tour.title}`,
    sections.overview?.highlightsIntro || '',
    sections.overview?.whyBookTitle || `Why Book ${tour.title} with Namaste Hiking Trek?`,
    sections.overview?.whyBookIntro || '',
    Array.isArray(sections.overview?.whyBookCards) ? sections.overview.whyBookCards : []
  );

  const itineraryHtml = renderItineraryHtml(
    sections.itinerary?.heading || `${tour.title} Itinerary: Day by Day Details`,
    sections.itinerary?.intro || '',
    (tour.itineraries || []).map((d: any) => ({
      dayNumber: d.dayNumber,
      title: d.title,
      description: d.description,
      maxAltitudeM: d.maxAltitudeM ?? null,
      walkingHours: d.walkingHours ?? null,
      accommodation: d.accommodation,
      meals: d.meals,
    })),
    sections.itinerary?.dayExtras || {}
  );

  const includesHtml = renderIncludesSectionHtml(
    tour.title,
    (tour.inclusions || []).map((i) => i.content),
    (tour.exclusions || []).map((x) => x.content),
    sections.includesExcludes?.includesHeading || `What's Included in ${tour.title}?`,
    sections.includesExcludes?.includesLeadText || 'Included services and arrangements for this tour package.',
    sections.includesExcludes?.excludesHeading || `What's Excluded from ${tour.title}?`
  );

  const datesSectionHtml = renderDatesSectionHtml({
    title: tour.title,
    slug: tour.slug,
    durationDays: tour.durationDays,
    defaultPriceText: priceText,
    isTour: true,
    bookingDates: sections.bookingDates,
  });

  const packingSectionHtml = renderPackingSectionHtml({
    title: tour.title,
    isTour: true,
    packingList: sections.packingList,
  });

  const detailsSectionHtml = renderDetailsSectionHtml({
    title: tour.title,
    isTour: true,
    practicalDetails: sections.practicalDetails,
    whatsappNumber: sections.sidebar?.whatsappNumber || '+9779849009919',
  });

  const reviewsSectionHtml = renderReviewsSectionHtml({
    title: tour.title,
    isTour: true,
    reviews: sections.reviews,
    rootPrefix,
  });

  const altInfo = String(sections.mapAndVisuals?.altitudeRouteInfo || '').trim();
  const altitudeRouteInfoHtml = altInfo
    ? `<p style="color: var(--color-neutral-700); line-height: 1.7;">${escapeHtml(altInfo)}</p>`
    : '';
  const mapSrc = resolveAssetUrl(sections.mapAndVisuals?.mapImageSrc, rootPrefix, 'images/hero-himalayas.jpg');

  const breadcrumbHtml = `<nav aria-label="Breadcrumb" class="breadcrumb-nav">
          <a href="${rootPrefix}">Home</a><span class="breadcrumb-sep">›</span>
          <a href="${rootPrefix}nepal-tour-packages/">Nepal Tours</a><span class="breadcrumb-sep">›</span>
          <span class="breadcrumb-current">${escapeHtml(tour.title)}</span>
        </nav>`;

  const defaultSidebarBullets = [
    'Licensed Local Cultural & Nature Guide',
    'Private AC Vehicle & Airport Transfers',
    '100% Flexible Departure Dates',
    'No Hidden Costs & Transparent Pricing',
  ];
  const sidebarBullets =
    Array.isArray(sections.sidebar?.bullets) && sections.sidebar.bullets.length > 0
      ? sections.sidebar.bullets
      : defaultSidebarBullets;

  const replacements: Record<string, string> = {
    '{{SEO_TITLE}}': escapeAttr(seoTitle),
    '{{SEO_DESCRIPTION}}': escapeAttr(seoDescription),
    '{{CANONICAL_URL}}': escapeAttr(canonicalUrl),
    '{{OG_TYPE}}': escapeAttr(tour.seo?.ogType || 'article'),
    '{{OG_URL}}': escapeAttr(canonicalUrl),
    '{{OG_TITLE}}': escapeAttr(tour.seo?.ogTitle || seoTitle),
    '{{OG_DESCRIPTION}}': escapeAttr(tour.seo?.ogDescription || seoDescription),
    '{{OG_IMAGE}}': escapeAttr(ogImage),
    '{{TWITTER_TITLE}}': escapeAttr(tour.seo?.ogTitle || seoTitle),
    '{{TWITTER_DESCRIPTION}}': escapeAttr(tour.seo?.ogDescription || seoDescription),
    '{{TWITTER_IMAGE}}': escapeAttr(ogImage),
    '{{JSON_LD}}': jsonLdHtml,
    '{{SITE_HEADER}}': headerHtml,
    '{{REGION_BREADCRUMB_HTML}}': breadcrumbHtml,
    '{{REGION_HUB_SLUG}}': 'nepal-tour-packages/',
    '{{REGION_HUB_NAME}}': 'Nepal Tours',
    '{{HERO_REGION_PILL}}': escapeHtml(sections.hero?.regionPill || `${formatDifficulty(tour.category)} Tour • Nepal`),
    '{{HERO_TITLE}}': escapeHtml(tour.title),
    '{{HERO_INTRO_HTML}}': heroIntroHtml,
    '{{HERO_GALLERY_HTML}}': renderGalleryCollageHtml(
      galleryList,
      sections.hero?.badgeTitle || "Travelers' Choice",
      sections.hero?.badgeSubtitle || 'Best of the Best 2026',
      rootPrefix
    ),
    '{{TRIP_FACTS_HTML}}': tripFactsHtml,
    '{{TREK_KEY}}': escapeAttr(tour.altitudeKey || tour.slug),
    '{{OVERVIEW_SECTION_HTML}}': `<h2 class="trek-section-title">${escapeHtml(overviewHeading)}</h2>\n${overviewParas}\n${expertCtaHtml}\n${highlightsAndWhy}`,
    '{{ITINERARY_SECTION_HTML}}': itineraryHtml,
    '{{CUSTOM_TRIP_CTA_HTML}}': `<div class="custom-trip-cta-card">
            <div class="custom-trip-cta-left">
              <h3 class="custom-trip-cta-title">Not satisfied with this Itinerary?</h3>
              <p class="custom-trip-cta-subtitle">Are you interested in planning a custom ${escapeHtml(tour.title)}? It only takes 2 minutes.</p>
            </div>
            <div class="custom-trip-cta-right">
              <div class="cta-dotted-arc"></div>
              <a href="${rootPrefix}custom-plan" class="btn-plan-trip-cyan open-inquiry-modal-btn" data-inquiry-type="Tailor-Made Custom Tour">Plan Your Trip</a>
            </div>
          </div>`,
    '{{INCLUDES_SECTION_HTML}}': includesHtml,
    '{{DATES_SECTION_HTML}}': datesSectionHtml,
    '{{PACKING_SECTION_HTML}}': packingSectionHtml,
    '{{DETAILS_SECTION_HTML}}': detailsSectionHtml,
    '{{ALTITUDE_KEY}}': escapeAttr(tour.altitudeKey || tour.slug),
    '{{ALTITUDE_TITLE}}': escapeHtml(sections.mapAndVisuals?.altitudeTitle || 'Elevation Overview'),
    '{{ALTITUDE_ROUTE_INFO_HTML}}': altitudeRouteInfoHtml,
    '{{WEATHER_KEY}}': escapeAttr(tour.weatherKey || tour.slug),
    '{{WEATHER_TITLE}}': escapeHtml(sections.mapAndVisuals?.weatherTitle || 'Seasonal Climate'),
    '{{MAP_TITLE}}': escapeHtml(sections.mapAndVisuals?.mapTitle || `${tour.title} Route Overview`),
    '{{MAP_IMAGE_SRC}}': escapeAttr(mapSrc),
    '{{MAP_IMAGE_ALT}}': escapeAttr(sections.mapAndVisuals?.mapImageAlt || `${tour.title} Route Map`),
    '{{REVIEWS_SECTION_HTML}}': reviewsSectionHtml,
    '{{FAQS_SECTION_HTML}}': renderFaqSectionHtml(faqs),
    '{{SIDEBAR_CARD_HTML}}': renderSidebarHtml({
      title: tour.title,
      priceText,
      durationLabel: durationDisplay,
      ribbonText: sections.sidebar?.ribbonText || formatDifficulty(tour.category).toUpperCase(),
      discountTiers: Array.isArray(sections.sidebar?.discountTiers) ? sections.sidebar.discountTiers : [],
      bullets: sidebarBullets,
      whatsappNumber: sections.sidebar?.whatsappNumber || '+9779849009919',
    }),
    '{{INQUIRY_TITLE}}': escapeHtml(tour.title),
    '{{YML_SECTION_HTML}}': '',
    '{{SITE_FOOTER}}': footerHtml,
    '{{MOBILE_CTA_ARIA}}': escapeAttr(`Book ${tour.title}`),
    '{{MOBILE_CTA_PRICE}}': escapeHtml(priceText),
  };

  const customAltitudeAttr = buildCustomAltitudeAttr(
    tour.title,
    tour.itineraries || [],
    sections.itinerary?.dayExtras || {}
  );

  let html = applyRobotsMeta(templateRaw, tour.status === PublicationStatus.PUBLISHED, tour.seo?.robotsDirective);
  for (const [token, value] of Object.entries(replacements)) {
    html = html.replaceAll(token, () => value);
  }
  if (customAltitudeAttr) {
    html = html.replace(
      'id="altitude-chart-wrapper"',
      `id="altitude-chart-wrapper" data-custom-altitude="${escapeAttr(customAltitudeAttr)}"`
    );
  }

  const relativePath = `tour/${tour.slug}.html`;
  return {
    entityType: 'tour',
    entityId: tour.id,
    slug: tour.slug,
    title: tour.title,
    status: tour.status,
    relativePath,
    filename: `${tour.slug}.html`,
    html,
    byteSize: Buffer.byteLength(html, 'utf8'),
    canWriteToDisk: Boolean(repoRoot),
    warnings,
  };
}

const BP_CHECK_ICON_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
const BP_VERIFY_ICON_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg>';
const BP_WARN_ICON_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';

function stripHtmlPlain(raw: string): string {
  return String(raw || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function slugifyHeadingId(text: string, fallbackIdx: number): string {
  const s = stripHtmlPlain(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return s || `section-${fallbackIdx}`;
}

function renderBlogEditorialBlock(block: any, rootPrefix: string): string {
  if (!block || typeof block !== 'object') return '';
  switch (block.type) {
    case 'paragraph': {
      const clean = sanitizeRichHtml(String(block.html || ''));
      return clean ? `<p>${clean}</p>` : '';
    }
    case 'h3': {
      const txt = String(block.text || '').trim();
      return txt ? `<h3>${escapeHtml(txt)}</h3>` : '';
    }
    case 'table': {
      const headers = Array.isArray(block.headers) ? block.headers : [];
      const rows = Array.isArray(block.rows) ? block.rows : [];
      if (!headers.length && !rows.length) return '';
      const caption = block.caption ? `<caption>${escapeHtml(block.caption)}</caption>` : '';
      const thead = headers.map((h: unknown) => `<th>${sanitizeRichHtml(String(h ?? ''))}</th>`).join('');
      const tbody = rows
        .map(
          (row: unknown) =>
            `<tr>${(Array.isArray(row) ? row : [])
              .map((cell: unknown) => `<td>${sanitizeRichHtml(String(cell ?? ''))}</td>`)
              .join('')}</tr>`
        )
        .join('\n                      ');
      return `<div class="bp-tablewrap">
                    <table class="bp-table">
                      ${caption}
                      <thead>
                        <tr>${thead}</tr>
                      </thead>
                      <tbody>
                      ${tbody}
                      </tbody>
                    </table>
                  </div>`;
    }
    case 'verify': {
      const isWarn = block.variant === 'warn';
      const cls = isWarn ? 'bp-verify bp-verify--warn' : 'bp-verify';
      const icon = isWarn ? BP_WARN_ICON_SVG : BP_VERIFY_ICON_SVG;
      const body = (Array.isArray(block.paragraphs) ? block.paragraphs : [])
        .map((p: unknown) => sanitizeRichHtml(String(p ?? '')))
        .filter(Boolean)
        .map((p: string) => `<p>${p}</p>`)
        .join('\n                    ');
      return `<div class="${cls}">
                    <div class="bp-verify-head">${icon}<span>${escapeHtml(block.heading || (isWarn ? 'Important Safety Note' : 'Local Guide Tip'))}</span></div>
                    ${body}
                  </div>`;
    }
    case 'framework': {
      const body = (Array.isArray(block.paragraphs) ? block.paragraphs : [])
        .map((p: unknown) => sanitizeRichHtml(String(p ?? '')))
        .filter(Boolean)
        .map((p: string) => `<p>${p}</p>`)
        .join('\n                    ');
      return `<div class="bp-framework">
                    <div class="bp-framework-title">${escapeHtml(block.heading || 'Key Framework')}</div>
                    ${body}
                  </div>`;
    }
    case 'checks': {
      const cls = block.variant === 'no' ? 'bp-checks bp-checks--no' : 'bp-checks';
      const items = (Array.isArray(block.items) ? block.items : [])
        .map((item: unknown) => sanitizeRichHtml(String(item ?? '')))
        .filter(Boolean)
        .map((item: string) => `<li>${item}</li>`)
        .join('\n                    ');
      if (!items) return '';
      return `<ul class="${cls}">
                    ${items}
                  </ul>`;
    }
    case 'steps': {
      const items = (Array.isArray(block.items) ? block.items : [])
        .map((item: unknown) => sanitizeRichHtml(String(item ?? '')))
        .filter(Boolean)
        .map((item: string) => `<li>${item}</li>`)
        .join('\n                    ');
      if (!items) return '';
      return `<ol class="bp-steps">
                    ${items}
                  </ol>`;
    }
    case 'figure': {
      const rawSrc = String(block.src || '').trim();
      if (!rawSrc) return '';
      const src = resolveAssetUrl(rawSrc, rootPrefix, 'images/hero-himalayas.jpg');
      const cap = block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : '';
      return `<figure class="bp-figure">
                    <img src="${escapeAttr(src)}" alt="${escapeAttr(block.alt || '')}" loading="lazy" decoding="async">
                    ${cap}
                  </figure>`;
    }
    case 'figurePair': {
      const figs = (Array.isArray(block.items) ? block.items : [])
        .filter((item: any) => String(item?.src || '').trim())
        .map((item: any) => {
          const src = resolveAssetUrl(item.src, rootPrefix, 'images/hero-himalayas.jpg');
          const cap = item.caption ? `<figcaption>${escapeHtml(item.caption)}</figcaption>` : '';
          return `<figure class="bp-figure">
                      <img src="${escapeAttr(src)}" alt="${escapeAttr(item.alt || '')}" loading="lazy" decoding="async">
                      ${cap}
                    </figure>`;
        })
        .join('\n                    ');
      if (!figs) return '';
      return `<div class="bp-figure-pair">
                    ${figs}
                  </div>`;
    }
    case 'faq': {
      const items = (Array.isArray(block.items) ? block.items : [])
        .filter((it: any) => String(it?.question || '').trim())
        .map((it: any) => {
          const answer = sanitizeRichHtml(String(it.answerHtml || it.answerText || ''));
          return `<details class="bp-faq-item">
                      <summary><h3 class="bp-faq-q">${escapeHtml(it.question)}</h3></summary>
                      <div class="bp-faq-answer">
                        <p>${answer}</p>
                      </div>
                    </details>`;
        })
        .join('\n                    ');
      if (!items) return '';
      return `<div class="bp-faq">
                    ${items}
                  </div>`;
    }
    case 'inlineCta': {
      const eyebrow = block.eyebrow
        ? `<span class="bp-inline-cta-eyebrow">${escapeHtml(block.eyebrow)}</span>`
        : '';
      const links = (Array.isArray(block.links) ? block.links : [])
        .filter((l: any) => String(l?.label || '').trim() && String(l?.href || '').trim())
        .map((l: any) => `<a href="${escapeAttr(l.href)}" class="bp-secondary-link">${escapeHtml(l.label)}</a>`)
        .join('\n                      ');
      return `<div class="bp-inline-cta">
                    ${eyebrow}
                    <h3>${escapeHtml(block.heading || 'Plan Your Nepal Trek')}</h3>
                    <p>${escapeHtml(block.description || '')}</p>
                    <div class="bp-inline-cta-actions">
                      <button type="button" class="bp-cta-btn open-inquiry-btn">${escapeHtml(block.buttonLabel || 'Ask a Local Guide →')}</button>
                      ${links}
                    </div>
                  </div>`;
    }
    default:
      return '';
  }
}

function injectH2IdsAndExtractToc(html: string): {
  html: string;
  toc: Array<{ id: string; label: string }>;
} {
  const toc: Array<{ id: string; label: string }> = [];
  let idx = 0;
  const updated = html.replace(/<h2(\b[^>]*)>([\s\S]*?)<\/h2>/gi, (fullMatch, attrs: string, inner: string) => {
    // Exclude Key Takeaways / TL;DR card headings from the sticky Table of Contents
    if (/\bbp-tldr-title\b/i.test(attrs) || /\bid\s*=\s*(?:"key-takeaways-heading"|'key-takeaways-heading')/i.test(attrs)) {
      return fullMatch;
    }
    idx += 1;
    const idMatch = attrs.match(/\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    const existingId = idMatch ? idMatch[1] || idMatch[2] : '';
    const id = existingId || slugifyHeadingId(inner, idx);
    const label = stripHtmlPlain(inner);
    if (label) toc.push({ id, label });
    if (existingId) return `<h2${attrs}>${inner}</h2>`;
    return `<h2${attrs} id="${escapeAttr(id)}">${inner}</h2>`;
  });
  return { html: updated, toc };
}

function enhanceTldrCheckIcons(html: string): string {
  return html.replace(
    /(<ul\b[^>]*class\s*=\s*(?:"[^"]*\bbp-tldr-list\b[^"]*"|'[^']*\bbp-tldr-list\b[^']*')[^>]*>)([\s\S]*?)(<\/ul>)/gi,
    (_match, openTag: string, listInner: string, closeTag: string) => {
      const enhancedItems = listInner.replace(/<li(\b[^>]*)>([\s\S]*?)<\/li>/gi, (liFull, liAttrs: string, liInner: string) => {
        if (/\bbp-tldr-check\b/i.test(liInner)) return liFull;
        return `<li${liAttrs}><span class="bp-tldr-check">${BP_CHECK_ICON_SVG}</span><span>${liInner.trim()}</span></li>`;
      });
      return `${openTag}${enhancedItems}${closeTag}`;
    }
  );
}

function cleanInlineImgTag(imgTag: string): string {
  // Strip legacy editor inline sizing styles while preserving intentional object-position
  let out = imgTag.replace(/\s+style\s*=\s*(?:"([^"]*)"|'([^']*)')/gi, (_m, dq: string, sq: string) => {
    const raw = (dq || sq || '').trim();
    const posMatch = raw.match(/object-position\s*:\s*[^;]+/i);
    return posMatch ? ` style="${posMatch[0].trim()}"` : '';
  });
  if (!/\bloading\s*=/i.test(out)) {
    out = out.replace(/\/?>$/, ' loading="lazy">');
  }
  if (!/\bdecoding\s*=/i.test(out)) {
    out = out.replace(/\/?>$/, ' decoding="async">');
  }
  return out;
}

function enhanceRichImages(html: string): string {
  if (!html) return html;

  // 1. Rescue images accidentally nested inside headings & trim trailing <br> in headings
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

  // 2. Unwrap any <p> wrapping a <figure>...</figure> (fixes <p><figure>...</figure><p><br></p><br></p>)
  out = out.replace(
    /<p\b[^>]*>(?:\s|<br\s*\/?>)*(<figure\b[^>]*>[\s\S]*?<\/figure>)(?:\s|<p>\s*(?:<br\s*\/?>)?\s*<\/p>|<br\s*\/?>)*<\/p>/gi,
    '$1'
  );

  // 3. Wrap standalone <p><img ...></p> blocks into semantic <figure class="bp-figure">
  out = out.replace(
    /<p\b[^>]*>\s*(<img\b[^>]*\/?>)\s*<\/p>/gi,
    (_m, imgTag: string) => `<figure class="bp-figure">${cleanInlineImgTag(imgTag)}</figure>`
  );

  // 4. Auto-pair consecutive standalone <figure class="bp-figure"> blocks into .bp-figure-pair
  // (Skips .bp-cover, .bp-figure--full, .bp-figure--natural, and already-paired figures inside .bp-figure-pair)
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

const RICH_FAQ_HEADING_RE =
  /\b(?:frequently\s+asked\s+questions?|faqs?|common\s+questions?|questions?\s*(?:&|and)\s*answers?)\b/i;

function renderInteractiveFaqDetails(questionHtml: string, answerHtml: string): string {
  const cleanQ = questionHtml.trim();
  const cleanA = answerHtml.trim();
  const body = /^<(?:p|ul|ol|div|blockquote)\b/i.test(cleanA) ? cleanA : `<p>${cleanA}</p>`;
  return `<details class="bp-faq-item">
                    <summary><h3 class="bp-faq-q">${cleanQ}</h3></summary>
                    <div class="bp-faq-answer">
                      ${body}
                    </div>
                  </details>`;
}

function findMatchingDivClose(html: string, openTagEndIdx: number): number {
  let depth = 1;
  const tagRe = /<\/?div\b[^>]*>/gi;
  tagRe.lastIndex = openTagEndIdx;
  let m: RegExpExecArray | null;
  while ((m = tagRe.exec(html)) !== null) {
    if (m[0].startsWith('</')) {
      depth -= 1;
      if (depth === 0) return m.index;
    } else {
      depth += 1;
    }
  }
  return -1;
}

function enhanceRichFaqs(html: string): {
  html: string;
  faqItems: Array<{ question: string; answerText: string }>;
} {
  const faqItems: Array<{ question: string; answerText: string }> = [];
  if (!html) return { html, faqItems };

  // 1. Convert editable <div class="bp-faq-item"> blocks into interactive <details class="bp-faq-item">
  const itemOpenRe = /<div\b[^>]*class\s*=\s*(?:"[^"]*\bbp-faq-item\b[^"]*"|'[^']*\bbp-faq-item\b[^']*')[^>]*>/gi;
  let out = '';
  let pos = 0;
  let openMatch: RegExpExecArray | null;
  while ((openMatch = itemOpenRe.exec(html)) !== null) {
    const openStart = openMatch.index;
    const openEnd = openStart + openMatch[0].length;
    const closeIdx = findMatchingDivClose(html, openEnd);
    if (closeIdx === -1) break;

    const inner = html.slice(openEnd, closeIdx);
    const qMatch = inner.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i);
    if (!qMatch) {
      out += html.slice(pos, closeIdx + 6);
      pos = closeIdx + 6;
      itemOpenRe.lastIndex = pos;
      continue;
    }

    const qHtml = (qMatch[1] || '').trim();
    let aHtml = '';
    const ansOpenMatch = inner.match(
      /<div\b[^>]*class\s*=\s*(?:"[^"]*\bbp-faq-answer\b[^"]*"|'[^']*\bbp-faq-answer\b[^']*')[^>]*>/i
    );
    if (ansOpenMatch && ansOpenMatch.index !== undefined) {
      const ansStart = ansOpenMatch.index + ansOpenMatch[0].length;
      const ansClose = findMatchingDivClose(inner, ansStart);
      if (ansClose !== -1) {
        aHtml = inner.slice(ansStart, ansClose).trim();
      }
    }
    if (!aHtml) {
      aHtml = inner.slice((qMatch.index ?? 0) + qMatch[0].length).trim();
    }

    const qPlain = stripHtmlPlain(qHtml);
    const aPlain = stripHtmlPlain(aHtml);
    if (qPlain && aPlain) {
      faqItems.push({ question: qPlain, answerText: aPlain });
    }

    out += html.slice(pos, openStart);
    out += renderInteractiveFaqDetails(qHtml, aHtml);
    pos = closeIdx + 6;
    itemOpenRe.lastIndex = pos;
  }
  out += html.slice(pos);

  // 2. Collect schema entries from any pre-existing <details class="bp-faq-item"> blocks
  if (faqItems.length === 0) {
    const detailsMatches = Array.from(
      out.matchAll(
        /<details\b[^>]*class\s*=\s*(?:"[^"]*\bbp-faq-item\b[^"]*"|'[^']*\bbp-faq-item\b[^']*')[^>]*>([\s\S]*?)<\/details>/gi
      )
    );
    for (const dm of detailsMatches) {
      const inner = dm[1] || '';
      const sumMatch = inner.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i);
      const ansMatch = inner.match(
        /<div\b[^>]*class\s*=\s*(?:"[^"]*\bbp-faq-answer\b[^"]*"|'[^']*\bbp-faq-answer\b[^']*')[^>]*>([\s\S]*?)<\/div>/i
      );
      const qPlain = stripHtmlPlain(sumMatch?.[1] || '');
      const aPlain = stripHtmlPlain(ansMatch?.[1] || '');
      if (qPlain && aPlain) faqItems.push({ question: qPlain, answerText: aPlain });
    }
  }

  // 3. Auto-upgrade plain <h2>Frequently asked questions</h2> + <h3>/<p> sections into interactive .bp-faq accordions
  const h2Matches = Array.from(out.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi));
  if (h2Matches.length > 0) {
    const chunks: string[] = [];
    let cursor = 0;

    for (let i = 0; i < h2Matches.length; i += 1) {
      const m = h2Matches[i];
      const h2Start = m.index ?? 0;
      const h2End = h2Start + m[0].length;
      const nextH2Start = i + 1 < h2Matches.length ? (h2Matches[i + 1].index ?? out.length) : out.length;
      const headingText = stripHtmlPlain(m[1] || '');

      if (!RICH_FAQ_HEADING_RE.test(headingText)) continue;
      const bodyBetween = out.slice(h2End, nextH2Start);
      if (/class\s*=\s*(?:"[^"]*\bbp-faq\b[^"]*"|'[^']*\bbp-faq\b[^']*')/i.test(bodyBetween)) continue;

      const h3Matches = Array.from(bodyBetween.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi));
      if (h3Matches.length === 0) continue;

      const introBefore = bodyBetween.slice(0, h3Matches[0].index ?? 0).trim();
      const detailsList: string[] = [];
      for (let j = 0; j < h3Matches.length; j += 1) {
        const hm = h3Matches[j];
        const startAfter = (hm.index ?? 0) + hm[0].length;
        const endIdx = j + 1 < h3Matches.length ? (h3Matches[j + 1].index ?? bodyBetween.length) : bodyBetween.length;
        const qHtml = (hm[1] || '').trim();
        const aHtml = bodyBetween.slice(startAfter, endIdx).trim();
        const qPlain = stripHtmlPlain(qHtml);
        const aPlain = stripHtmlPlain(aHtml);
        if (!qPlain) continue;
        if (aPlain) faqItems.push({ question: qPlain, answerText: aPlain });
        detailsList.push(renderInteractiveFaqDetails(qHtml, aHtml));
      }

      if (detailsList.length > 0) {
        chunks.push(out.slice(cursor, h2End));
        if (introBefore) chunks.push(`\n${introBefore}\n`);
        chunks.push(`<div class="bp-faq">\n                  ${detailsList.join('\n                  ')}\n                </div>`);
        cursor = nextH2Start;
      }
    }

    if (cursor > 0) {
      chunks.push(out.slice(cursor));
      out = chunks.join('');
    }
  }

  return { html: out, faqItems };
}

function enhanceRichTables(html: string): string {
  // Wrap standalone <table> elements (not already using bp-table) inside .bp-tablewrap > .bp-table
  return html.replace(/<table(\b[^>]*)>([\s\S]*?)<\/table>/gi, (fullMatch, attrs: string, inner: string) => {
    if (/\bbp-table\b/i.test(attrs)) return fullMatch;
    const cleanAttrs = /\bclass\s*=/i.test(attrs)
      ? attrs.replace(/\bclass\s*=\s*(["'])([^"']*)\1/i, (_m, q, cls) => `class=${q}${cls} bp-table${q}`)
      : `${attrs} class="bp-table"`;
    return `<div class="bp-tablewrap"><table${cleanAttrs}>${inner}</table></div>`;
  });
}

function extractCoverFromBodyHtml(html: string): { src: string; alt: string } | null {
  const figMatch = html.match(/<figure\b[^>]*class\s*=\s*(?:"[^"]*\bbp-cover\b[^"]*"|'[^']*\bbp-cover\b[^']*')[^>]*>[\s\S]*?<img\b([^>]*)>/i);
  if (!figMatch) return null;
  const imgAttrs = figMatch[1] || '';
  const srcMatch = imgAttrs.match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
  const altMatch = imgAttrs.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const src = (srcMatch?.[1] || srcMatch?.[2] || '').trim();
  const alt = (altMatch?.[1] || altMatch?.[2] || '').trim();
  return src ? { src, alt } : null;
}

async function renderBlogPostHtml(id: string, repoRoot: string | null): Promise<Omit<RenderHtmlResult, 'writtenToDisk' | 'writtenAbsolutePath'>> {
  const post = await getAdminBlogById(id);
  const warnings: string[] = [];
  const rootPrefix = '../';
  const { headerHtml, footerHtml } = renderSiteShell(repoRoot, rootPrefix);
  const rawFonts = readRepoFile(repoRoot, 'partials/fonts.html');
  const fontsHtml = rawFonts
    ? `<!-- SITE_FONTS_START -->\n${rawFonts.trimEnd()}\n  <!-- SITE_FONTS_END -->`
    : `<link rel="preconnect" href="https://fonts.googleapis.com">\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">`;

  const doc =
    post.contentJson && typeof post.contentJson === 'object' && !Array.isArray(post.contentJson)
      ? (post.contentJson as Record<string, any>)
      : {};

  const featuredImage =
    (post as { featuredImage?: { secureUrl: string; altText?: string | null } | null }).featuredImage ??
    (post.featuredImageId
      ? await prisma.mediaAsset.findUnique({
          where: { id: post.featuredImageId },
          select: { secureUrl: true, altText: true },
        })
      : null);

  const bodyCoverFallback = extractCoverFromBodyHtml(post.contentHtmlSanitized || '');
  const coverSrcRaw =
    featuredImage?.secureUrl ||
    (typeof doc.coverImageUrl === 'string' && doc.coverImageUrl.trim()) ||
    (typeof doc.coverImage === 'string' && doc.coverImage.trim()) ||
    bodyCoverFallback?.src ||
    '';
  const coverAlt =
    (typeof doc.coverAlt === 'string' && doc.coverAlt.trim()) ||
    featuredImage?.altText ||
    bodyCoverFallback?.alt ||
    post.title;

  const isNewsPost = doc.postType === 'news';
  const postDir = isNewsPost ? 'news' : 'blog';
  const hubSlug = isNewsPost ? 'news' : 'blogs';
  const hubBreadcrumbLabel = isNewsPost ? 'News' : 'Blog';
  const seoTitle = post.seo?.metaTitle || `${post.title} — Namaste Hiking Trek`;
  const seoDescription = post.seo?.metaDescription || post.excerpt || stripHtmlPlain(doc.lead || '') || post.title;
  const canonicalUrl = post.seo?.canonicalUrl || `${SITE_ORIGIN}/${postDir}/${post.slug}`;
  const isPublished = post.status === PublicationStatus.PUBLISHED;
  const robots = isPublished
    ? post.seo?.robotsDirective || 'index, follow'
    : 'noindex, nofollow, noarchive';
  const ogImage = resolveAbsoluteAssetUrl(coverSrcRaw, 'images/hero-himalayas.jpg');

  const rawAuthor = doc.author && typeof doc.author === 'object' ? doc.author : {};
  const authorName = String(rawAuthor.name || post.author?.fullName || 'Lal Gurung');
  const authorShortName = String(rawAuthor.shortName || authorName.split(' ')[0] || 'our team');
  const authorRole = String(rawAuthor.role || 'Founder & Head of Trekking Operations');
  const authorBadge = String(rawAuthor.badge ?? 'NATHM Licensed Guide');
  const authorCredentials: string[] = Array.isArray(rawAuthor.credentials)
    ? rawAuthor.credentials.map((c: unknown) => String(c ?? '').trim()).filter(Boolean)
    : [];
  const authorAvatar = resolveAssetUrl(
    rawAuthor.avatar || post.author?.avatarUrl || 'images/team/lal-gurung.avif',
    rootPrefix,
    'images/team/lal-gurung.avif'
  );
  const authorProfileUrl = String(rawAuthor.profileUrl || `${rootPrefix}team/lal-gurung`);
  const authorBio = String(
    rawAuthor.bio ||
      'Written and field-verified by our licensed local trekking guides and Kathmandu operations desk at Namaste Hiking Trek.'
  );

  const isoDate =
    (typeof doc.isoDate === 'string' && doc.isoDate.trim()) ||
    (post.publishedAt || post.updatedAt || post.createdAt).toISOString().slice(0, 10);
  const updatedDate =
    (typeof doc.updatedDate === 'string' && doc.updatedDate.trim()) ||
    new Date(post.updatedAt || post.createdAt).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  const readTimeLabel =
    (typeof doc.readTimeOverride === 'string' && doc.readTimeOverride.trim()) ||
    (typeof doc.readTime === 'string' && doc.readTime.trim()) ||
    `${post.readingTimeMin || 5} min read`;

  const hasStructuredSections =
    doc.editorMode !== 'richtext' && Array.isArray(doc.sections) && doc.sections.length > 0;

  const introArray = Array.isArray(doc.intro)
    ? doc.intro.map((p: unknown) => sanitizeRichHtml(String(p ?? ''))).filter(Boolean)
    : [];
  const leadHtml =
    typeof doc.lead === 'string' && doc.lead.trim()
      ? sanitizeRichHtml(doc.lead.trim())
      : !doc.schemaVersion && introArray.length > 0
        ? introArray[0]
        : escapeHtml(post.excerpt || '');
  const bodyIntroParagraphs =
    doc.schemaVersion === 2
      ? introArray
      : typeof doc.lead === 'string' && doc.lead.trim()
        ? introArray
        : introArray.slice(1);
  const introHtml =
    bodyIntroParagraphs.length > 0
      ? `<div class="bp-body-intro">\n                  ${bodyIntroParagraphs
          .map((p: string) => `<p>${p}</p>`)
          .join('\n                  ')}\n                </div>`
      : '';

  const rawTakeaways = doc.keyTakeaways || doc.tldr;
  const takeawayItems: string[] =
    rawTakeaways && rawTakeaways.enabled !== false && Array.isArray(rawTakeaways.items)
      ? rawTakeaways.items.map((x: unknown) => sanitizeRichHtml(String(x ?? ''))).filter(Boolean)
      : [];
  const tldrHtml =
    takeawayItems.length > 0
      ? `<section class="bp-tldr" id="key-takeaways" aria-labelledby="key-takeaways-heading">
                  <h2 class="bp-tldr-title" id="key-takeaways-heading">${escapeHtml(rawTakeaways.title || 'Key Takeaways')}</h2>
                  <ul class="bp-tldr-list">
                    ${takeawayItems
                      .map((item) => `<li><span class="bp-tldr-check">${BP_CHECK_ICON_SVG}</span><span>${item}</span></li>`)
                      .join('\n                    ')}
                  </ul>
                </section>`
      : '';

  // Build sections, TOC items, and FAQ schema entries
  const faqSchemaItems: Array<{ '@type': string; name: string; acceptedAnswer: { '@type': string; text: string } }> = [];
  let tocItems: Array<{ id: string; label: string }> = [];
  let sectionsHtml = '';

  let bodyHasCover = false;
  let bodyHasTldr = false;

  if (hasStructuredSections) {
    const validSections = doc.sections.filter((s: any) => s && (String(s.title || '').trim() || (Array.isArray(s.blocks) && s.blocks.length > 0)));
    tocItems = validSections
      .filter((s: any) => String(s.title || '').trim())
      .map((s: any, idx: number) => ({
        id: String(s.id || slugifyHeadingId(s.title, idx + 1)),
        label: String(s.tocTitle || s.title).trim(),
      }));

    sectionsHtml = validSections
      .map((sec: any, idx: number) => {
        const secId = String(sec.id || slugifyHeadingId(sec.title || '', idx + 1));
        const blocks = Array.isArray(sec.blocks) ? sec.blocks : [];
        for (const block of blocks) {
          if (block?.type === 'faq' && Array.isArray(block.items)) {
            for (const item of block.items) {
              const q = String(item?.question || '').trim();
              const a = String(item?.answerText || stripHtmlPlain(item?.answerHtml || '')).trim();
              if (q && a) {
                faqSchemaItems.push({
                  '@type': 'Question',
                  name: q,
                  acceptedAnswer: { '@type': 'Answer', text: a },
                });
              }
            }
          }
        }
        const blocksHtml = blocks
          .map((b: any) => renderBlogEditorialBlock(b, rootPrefix))
          .filter(Boolean)
          .join('\n                  ');
        const headingHtml = String(sec.title || '').trim() ? `<h2>${escapeHtml(sec.title)}</h2>` : '';
        return `<section class="bp-section" id="${escapeAttr(secId)}">
                  ${headingHtml}
                  ${blocksHtml}
                </section>`;
      })
      .join('\n\n                ');
  } else {
    const preEnhancedBody = enhanceRichImages(
      enhanceRichTables(
        enhanceTldrCheckIcons(sanitizeRichHtml(post.contentHtmlSanitized || ''))
      )
    );
    const faqEnhanced = enhanceRichFaqs(preEnhancedBody);
    for (const item of faqEnhanced.faqItems) {
      faqSchemaItems.push({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answerText },
      });
    }
    const sanitizedBody = faqEnhanced.html;
    bodyHasCover = /class\s*=\s*(?:"[^"]*\bbp-cover\b[^"]*"|'[^']*\bbp-cover\b[^']*')/i.test(sanitizedBody);
    bodyHasTldr = /class\s*=\s*(?:"[^"]*\bbp-tldr\b[^"]*"|'[^']*\bbp-tldr\b[^']*')/i.test(sanitizedBody);
    const extracted = injectH2IdsAndExtractToc(sanitizedBody);
    tocItems = extracted.toc;
    sectionsHtml = `<section class="bp-section" id="article-content">
                  ${extracted.html}
                </section>`;
  }

  const tocHtml = tocItems
    .map((item, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      return `<li><a href="#${escapeAttr(item.id)}" class="bp-toc-link"><span class="bp-toc-num">${num}</span><span>${escapeHtml(item.label)}</span></a></li>`;
    })
    .join('\n                    ');

  const tocAsideHtml =
    tocItems.length > 0
      ? `<aside class="bp-toc" aria-label="Table of contents">
                <details class="bp-toc-box" open>
                  <summary class="bp-toc-summary">
                    <span>On This Page</span>
                    <span class="bp-toc-toggle-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                    </span>
                  </summary>
                  <ol class="bp-toc-list">
                    ${tocHtml}
                  </ol>
                  <div class="bp-toc-footer">
                    <a href="#top" class="bp-toc-top">↑ Back to top</a>
                  </div>
                </details>
              </aside>`
      : '';

  const coverFigureHtml =
    coverSrcRaw && !bodyHasCover
      ? `<figure class="bp-cover">
                  <img src="${escapeAttr(resolveAssetUrl(coverSrcRaw, rootPrefix, 'images/hero-himalayas.jpg'))}" alt="${escapeAttr(coverAlt)}" loading="eager" decoding="async">
                </figure>`
      : '';
  const effectiveTldrHtml = bodyHasTldr ? '' : tldrHtml;

  const tagsHtml =
    Array.isArray(post.postTags) && post.postTags.length > 0
      ? `<div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 24px;">
                  ${post.postTags
                    .map(
                      (pt: any) =>
                        `<span class="pill" style="background: #f1f5f9; color: #334155; font-size: 0.82rem; padding: 5px 12px; border-radius: 9999px;">#${escapeHtml(pt.blogTag.name)}</span>`
                    )
                    .join('\n                  ')}
                </div>`
      : '';

  // Sticky Right Sidebar CTA
  const rawSidebar = doc.sidebarCta && typeof doc.sidebarCta === 'object' ? doc.sidebarCta : {};
  const sidebarEnabled = rawSidebar.enabled !== false;
  const sidebarBullets: string[] = Array.isArray(rawSidebar.bullets) && rawSidebar.bullets.length > 0
    ? rawSidebar.bullets.map((b: unknown) => String(b ?? '').trim()).filter(Boolean)
    : isNewsPost
      ? [
          'Verified permit & park entry updates',
          'Current trail & seasonal weather advice',
          'Flexible departure & flight planning',
        ]
      : [
          'Honest route & season recommendations',
          'Safe acclimatization & pacing plans',
          'Clear permit, gear & cost guidance',
        ];
  const sidebarHtml = sidebarEnabled
    ? `<aside class="bp-right-aside" aria-label="${isNewsPost ? 'Trail desk contact' : 'Trip planning'}">
            <div class="bp-audit-cta">
              <span class="bp-audit-badge">${escapeHtml(rawSidebar.badge || (isNewsPost ? 'Kathmandu Operations Desk' : 'Ask a Local Guide'))}</span>
              <h3>${escapeHtml(rawSidebar.heading || (isNewsPost ? 'Questions About Trail Conditions or Permits?' : 'Need Help Planning Your Nepal Trek?'))}</h3>
              <p>${escapeHtml(rawSidebar.description || (isNewsPost ? 'Get live updates on permits, Lukla flights, and route conditions directly from our licensed Kathmandu team.' : 'Share your travel dates and questions—our Kathmandu guides reply with honest, practical advice.'))}</p>
              <ul class="bp-audit-list">
                ${sidebarBullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('\n                ')}
              </ul>
              <a href="${escapeAttr(rawSidebar.buttonHref || `${rootPrefix}contact`)}" class="bp-cta-btn">${escapeHtml(rawSidebar.buttonLabel || (isNewsPost ? 'Get Live Trail Advice →' : 'Get Free Trek Advice →'))}</a>
              <span class="bp-audit-trust">${escapeHtml(rawSidebar.trustNote || 'Licensed team · Replies within 4 hrs')}</span>
            </div>
          </aside>`
    : '';

  // Related Guides / News Strip (prefer contentJson.relatedNews / relatedGuides, fallback to DB relatedPosts)
  const rawRelatedList =
    Array.isArray(doc.relatedNews) && doc.relatedNews.length > 0
      ? doc.relatedNews
      : Array.isArray(doc.relatedGuides) && doc.relatedGuides.length > 0
        ? doc.relatedGuides
        : [];
  let relatedGuideCards: Array<{ category: string; title: string; description: string; image: string; alt: string; href: string }> = [];
  if (rawRelatedList.length > 0) {
    relatedGuideCards = rawRelatedList
      .filter((g: any) => String(g?.title || '').trim())
      .map((g: any) => ({
        category: String(g.category || (isNewsPost ? 'News' : 'Travel Guide')),
        title: String(g.title),
        description: String(g.description || ''),
        image: resolveAssetUrl(g.image, rootPrefix, 'images/hero-himalayas.jpg'),
        alt: String(g.alt || g.title),
        href: String(g.href || `${rootPrefix}${hubSlug}`),
      }));
  } else if (Array.isArray((post as any).relatedPosts) && (post as any).relatedPosts.length > 0) {
    relatedGuideCards = (post as any).relatedPosts
      .map((rp: any) => rp.relatedPost || rp)
      .filter((rp: any) => rp && rp.title && rp.slug)
      .map((rp: any) => ({
        category: rp.category?.name || (isNewsPost ? 'News' : 'Travel Guide'),
        title: rp.title,
        description: rp.excerpt || '',
        image: resolveAssetUrl(rp.featuredImage?.secureUrl, rootPrefix, 'images/hero-himalayas.jpg'),
        alt: rp.featuredImage?.altText || rp.title,
        href: `${rootPrefix}${postDir}/${rp.slug}`,
      }));
  }

  const relatedGuidesHtml =
    relatedGuideCards.length > 0
      ? `<section class="bp-related-section" aria-label="${isNewsPost ? 'Related news' : 'Related guides'}">
      <div class="bp-container">
        <div class="bp-related-header">
          <div>
            <div class="bp-related-eyebrow">${isNewsPost ? 'More Dispatches' : 'Keep Reading'}</div>
            <h2>${isNewsPost ? 'Latest Himalayan News' : 'Related Himalayan Guides'}</h2>
          </div>
          <a href="${rootPrefix}${hubSlug}" class="bp-related-all">${isNewsPost ? 'Explore all news →' : 'Explore all guides →'}</a>
        </div>
        <div class="bp-related-grid">
          ${relatedGuideCards
            .map(
              (guide) => `<a href="${escapeAttr(guide.href)}" class="bp-related-card">
            <div class="bp-related-img">
              <img src="${escapeAttr(guide.image)}" alt="${escapeAttr(guide.alt)}" loading="lazy" decoding="async">
            </div>
            <div class="bp-related-body">
              <span class="bp-related-cat">${escapeHtml(guide.category)}</span>
              <h3>${escapeHtml(guide.title)}</h3>
              <p>${escapeHtml(guide.description)}</p>
              <span class="bp-related-more">${isNewsPost ? 'Read story →' : 'Read guide →'}</span>
            </div>
          </a>`
            )
            .join('\n          ')}
        </div>
      </div>
    </section>`
      : '';

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': isNewsPost ? 'NewsArticle' : 'BlogPosting',
      '@id': `${canonicalUrl}#article`,
      headline: post.title,
      description: seoDescription,
      image: [ogImage],
      datePublished: isoDate,
      dateModified: post.updatedAt ? post.updatedAt.toISOString().slice(0, 10) : isoDate,
      ...(isNewsPost && post.category?.name ? { articleSection: post.category.name } : {}),
      author: {
        '@type': 'Person',
        name: authorName,
        jobTitle: authorRole,
        url: resolveAbsoluteAssetUrl(authorProfileUrl, 'team'),
      },
      publisher: {
        '@type': 'Organization',
        name: 'Namaste Hiking Trek',
        url: SITE_ORIGIN,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_ORIGIN}/images/logo.png`,
        },
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: hubBreadcrumbLabel, item: `${SITE_ORIGIN}/${hubSlug}` },
        { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl },
      ],
    },
  ];

  if (faqSchemaItems.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: faqSchemaItems,
    });
  }

  const jsonLdHtml = safeJsonLdScript({ '@context': 'https://schema.org', '@graph': graph });

  const authorBadgeHtml = authorBadge ? `<span class="bp-author-badge">${escapeHtml(authorBadge)}</span>` : '';
  const authorCredentialsHtml =
    authorCredentials.length > 0
      ? `<ul class="bp-author-creds">${authorCredentials.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}</ul>`
      : '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="robots" content="${escapeAttr(robots)}">
  <meta name="googlebot" content="${escapeAttr(robots)}">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapePlainHtml(seoTitle)}</title>
  <meta name="description" content="${escapeAttr(seoDescription)}">
  <link rel="canonical" href="${escapeAttr(canonicalUrl)}">

  <!-- Favicon & Touch Icons -->
  <link rel="icon" href="${rootPrefix}favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="48x48" href="${rootPrefix}images/favicon-48x48.png">
  <link rel="icon" type="image/png" sizes="96x96" href="${rootPrefix}images/favicon-96x96.png">
  <link rel="apple-touch-icon" sizes="180x180" href="${rootPrefix}images/apple-touch-icon.png">
  <link rel="manifest" href="${rootPrefix}site.webmanifest">

  <!-- Open Graph / Social Media Metadata -->
  <meta property="og:type" content="article">
  <meta property="og:url" content="${escapeAttr(canonicalUrl)}">
  <meta property="og:title" content="${escapeAttr(post.seo?.ogTitle || post.title)}">
  <meta property="og:description" content="${escapeAttr(post.seo?.ogDescription || seoDescription)}">
  <meta property="og:image" content="${escapeAttr(ogImage)}">
  <meta property="article:published_time" content="${escapeAttr(isoDate)}">
  <meta property="article:modified_time" content="${escapeAttr(isoDate)}">
  <meta property="article:author" content="${escapeAttr(authorName)}">

  <!-- Twitter Card Metadata -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeAttr(post.seo?.ogTitle || post.title)}">
  <meta name="twitter:description" content="${escapeAttr(post.seo?.ogDescription || seoDescription)}">
  <meta name="twitter:image" content="${escapeAttr(ogImage)}">

  <!-- Static JSON-LD Structured Data -->
  ${jsonLdHtml}

  ${fontsHtml}
  <link rel="stylesheet" href="${rootPrefix}index.css?v=74">
  <link rel="stylesheet" href="${rootPrefix}css/festive.css?v=2">
  <link rel="stylesheet" href="${rootPrefix}css/blog-post.css?v=16">
</head>
<body class="blog-post">

  <!-- Fixed Reading Progress Bar -->
  <div class="bp-progress" aria-hidden="true">
    <span class="bp-progress__bar"></span>
  </div>

  <!-- Header Navigation -->
  ${headerHtml}

  <main id="top">
    <!-- Full-Bleed Editorial Hero Band -->
    <section class="bp-hero">
      <div class="bp-container">
        <div class="bp-hero-top">
          <nav class="bp-breadcrumb" aria-label="Breadcrumb">
            <a href="${rootPrefix}">Home</a>
            <span class="bp-breadcrumb-sep" aria-hidden="true">/</span>
            <a href="${rootPrefix}${hubSlug}">${hubBreadcrumbLabel}</a>
          </nav>
        </div>
        <h1 class="bp-title">${escapeHtml(post.title)}</h1>
        ${leadHtml ? `<p class="bp-lead">${leadHtml}</p>` : ''}

        <div class="bp-meta-row">
          <div class="bp-meta-bar">
            <div class="bp-byline">
              <img src="${escapeAttr(authorAvatar)}" alt="${escapeAttr(authorName)}" class="bp-byline-avatar" width="44" height="44">
              <div class="bp-byline-text">
                <span class="bp-byline-label">${isNewsPost ? 'Reported by' : 'Written by'}</span>
                <a href="${escapeAttr(authorProfileUrl)}" class="bp-byline-name">${escapeHtml(authorName)}</a>
                <span class="bp-byline-role">${escapeHtml(authorRole)}</span>
              </div>
            </div>

            <div class="bp-signals">
              <span class="bp-signal-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                <span>${isNewsPost ? 'Published' : 'Last updated'}: ${escapeHtml(updatedDate)}</span>
              </span>
              <span class="bp-signal-item bp-signal-item--time">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                <span>${escapeHtml(readTimeLabel)}</span>
              </span>
            </div>
          </div>

          <a class="bp-google-fav" href="https://www.google.com/preferences/favorites?q=namastehikingtrek.com" target="_blank" rel="noopener noreferrer" aria-label="Add Namaste Hiking Trek to Google Favorites">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span>Add to favorites</span>
          </a>
        </div>
      </div>
    </section>

    <!-- 3-Column Reading Workspace -->
    <section class="bp-workspace">
      <div class="bp-container">
        <div class="bp-grid">
          <div class="bp-main-col">
            <article class="bp-article">
              <!-- Sticky Left TOC -->
              ${tocAsideHtml}

              <!-- Main Article Body (Intro + Cover + TL;DR + Sections) -->
              <div class="bp-article-body">
                <!-- Intro + Cover + TL;DR -->
                ${coverFigureHtml}
                ${introHtml}
                ${effectiveTldrHtml}

                <!-- Article Body Sections -->
                ${sectionsHtml}
                ${tagsHtml}
              </div>

              <!-- Post-Article Horizontal Share Bar -->
              <div class="bp-share-bar">
                <div class="bp-share-bar-head">
                  <span class="bp-share-icon-badge" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                  </span>
                  <div class="bp-share-bar-text">
                    <h3>${isNewsPost ? 'Found this update helpful?' : 'Found this guide useful?'}</h3>
                    <p>${isNewsPost ? 'Share it with your trekking group or bookmark it for trip planning.' : 'Share it with a trekking partner or bookmark it for planning.'}</p>
                  </div>
                </div>
                <div class="bp-share-btn-row">
                  <a href="#" class="bp-share-btn bp-share-btn--linkedin" data-share="linkedin" aria-label="Share on LinkedIn">
                    <img src="${rootPrefix}images/social/linkedin-official.svg" alt="" width="18" height="18" class="bp-share-icon" decoding="async" aria-hidden="true">
                    <span>LinkedIn</span>
                  </a>
                  <a href="#" class="bp-share-btn bp-share-btn--x" data-share="x" aria-label="Share on X">
                    <img src="${rootPrefix}images/social/x-official.svg" alt="" width="15" height="15" class="bp-share-icon bp-share-icon--x" decoding="async" aria-hidden="true">
                    <span>X</span>
                  </a>
                  <a href="#" class="bp-share-btn bp-share-btn--facebook" data-share="facebook" aria-label="Share on Facebook">
                    <img src="${rootPrefix}images/social/facebook-official.svg" alt="" width="18" height="18" class="bp-share-icon" decoding="async" aria-hidden="true">
                    <span>Facebook</span>
                  </a>
                  <a href="#" class="bp-share-btn bp-share-btn--whatsapp" data-share="whatsapp" aria-label="Share on WhatsApp">
                    <img src="${rootPrefix}images/social/whatsapp-official.svg" alt="" width="18" height="18" class="bp-share-icon" decoding="async" aria-hidden="true">
                    <span>WhatsApp</span>
                  </a>
                  <button type="button" class="bp-share-btn bp-share-btn--copy" data-copy-link aria-label="Copy link">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#047857" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                    <span data-copy-label>Copy link</span>
                  </button>
                </div>
              </div>

              <!-- Author Bio Card -->
              <div class="bp-author-card">
                <div class="bp-author-avatar-wrap">
                  <img src="${escapeAttr(authorAvatar)}" alt="${escapeAttr(authorName)}" class="bp-author-avatar" width="88" height="88" loading="lazy">
                  <span class="bp-author-verified-dot" title="Verified local guide" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  </span>
                </div>
                <div class="bp-author-content">
                  <div class="bp-author-top-row">
                    <div class="bp-author-eyebrow">${isNewsPost ? 'Reported by' : 'Written by'}</div>
                    ${authorBadgeHtml}
                  </div>
                  <h3 class="bp-author-name">${escapeHtml(authorName)}</h3>
                  <div class="bp-author-role">${escapeHtml(authorRole)}</div>
                  ${authorCredentialsHtml}
                  <p class="bp-author-bio">${escapeHtml(authorBio)}</p>
                  <div class="bp-author-links">
                    <a href="${escapeAttr(authorProfileUrl)}" class="bp-author-profile-link">Read ${escapeHtml(authorShortName)}'s full profile →</a>
                    <div class="bp-author-socials" aria-label="Connect with Namaste Hiking Trek">
                      <a href="https://www.facebook.com/profile.php?id=61567404111243" target="_blank" rel="noopener noreferrer" class="bp-social-circle bp-social-circle--facebook" aria-label="Facebook" title="Facebook">
                        <img src="${rootPrefix}images/social/facebook-official.svg" alt="" width="20" height="20" class="bp-social-icon" loading="lazy" decoding="async" aria-hidden="true">
                      </a>
                      <a href="https://www.instagram.com/namastehikingtrek" target="_blank" rel="noopener noreferrer" class="bp-social-circle bp-social-circle--instagram" aria-label="Instagram" title="Instagram">
                        <img src="${rootPrefix}images/social/instagram-official.svg" alt="" width="20" height="20" class="bp-social-icon" loading="lazy" decoding="async" aria-hidden="true">
                      </a>
                      <a href="https://wa.me/9779849009919" target="_blank" rel="noopener noreferrer" class="bp-social-circle bp-social-circle--whatsapp" aria-label="WhatsApp" title="WhatsApp">
                        <img src="${rootPrefix}images/social/whatsapp-official.svg" alt="" width="20" height="20" class="bp-social-icon" loading="lazy" decoding="async" aria-hidden="true">
                      </a>
                      <a href="https://www.linkedin.com/company/namaste-hiking-trek" target="_blank" rel="noopener noreferrer" class="bp-social-circle bp-social-circle--linkedin" aria-label="LinkedIn" title="LinkedIn">
                        <img src="${rootPrefix}images/social/linkedin-official.svg" alt="" width="20" height="20" class="bp-social-icon" loading="lazy" decoding="async" aria-hidden="true">
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          </div>

          <!-- Sticky Right Conversion Sidebar -->
          ${sidebarHtml}
        </div>
      </div>
    </section>

    <!-- Related Guides Strip -->
    ${relatedGuidesHtml}
  </main>

  <!-- Luxury Footer -->
  ${footerHtml}

  <script src="${rootPrefix}js/form-delivery.js"></script>
  <script type="module" src="${rootPrefix}js/inquiry-modal.js"></script>
  <script src="${rootPrefix}js/header-scroll.js"></script>
  <script src="${rootPrefix}js/mega-menu.js"></script>
  <script src="${rootPrefix}js/footer-interactions.js"></script>
  <script src="${rootPrefix}js/faq-accordion.js"></script>
  <script src="${rootPrefix}js/blog-post.js"></script>
  <script src="${rootPrefix}js/festive.js?v=2" defer></script>
</body>
</html>
`;

  if (!repoRoot) {
    warnings.push('Static partials directory not mounted; rendered with embedded fallback header/footer.');
  }

  const relativePath = `${postDir}/${post.slug}.html`;
  return {
    entityType: 'blog',
    entityId: post.id,
    slug: post.slug,
    title: post.title,
    status: post.status,
    relativePath,
    filename: `${post.slug}.html`,
    html,
    byteSize: Buffer.byteLength(html, 'utf8'),
    canWriteToDisk: Boolean(repoRoot),
    warnings,
  };
}

function renderStaticPageSection(section: {
  sectionKey: string;
  blockType: string;
  heading: string | null;
  subheading: string | null;
  contentJson: unknown;
}, rootPrefix: string, extraContext?: { publishedTreks?: TreksHubTrekItem[] }): string {
  const tourPackagesHtml = renderNepalTourPackagesStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (tourPackagesHtml !== null) return tourPackagesHtml;

  const contactHtml = renderContactStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (contactHtml !== null) return contactHtml;

  const aboutHtml = renderAboutUsStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (aboutHtml !== null) return aboutHtml;

  const blogsPageHtml = renderBlogsPageStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (blogsPageHtml !== null) return blogsPageHtml;

  const fixedDeparturesHtml = renderFixedDeparturesStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (fixedDeparturesHtml !== null) return fixedDeparturesHtml;

  const newsPageHtml = renderNewsPageStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (newsPageHtml !== null) return newsPageHtml;

  const reviewsPageHtml = renderReviewsPageStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (reviewsPageHtml !== null) return reviewsPageHtml;

  const treksHubHtml = renderTreksHubStructuredSection(
    section,
    rootPrefix,
    {
      escapeHtml,
      escapeAttr,
      resolveAssetUrl,
    },
    extraContext
  );
  if (treksHubHtml !== null) return treksHubHtml;

  const privacyPolicyHtml = renderPrivacyPolicyStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (privacyPolicyHtml !== null) return privacyPolicyHtml;

  const termsConditionsHtml = renderTermsConditionsStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (termsConditionsHtml !== null) return termsConditionsHtml;

  const nepalVisaHtml = renderNepalVisaStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (nepalVisaHtml !== null) return nepalVisaHtml;

  const peakClimbingHtml = renderPeakClimbingStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (peakClimbingHtml !== null) return peakClimbingHtml;

  const whyUsHtml = renderWhyUsStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (whyUsHtml !== null) return whyUsHtml;

  const restrictedAreaHtml = renderRestrictedAreaStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (restrictedAreaHtml !== null) return restrictedAreaHtml;

  const trekkingRegionsHtml = renderTrekkingRegionsStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (trekkingRegionsHtml !== null) return trekkingRegionsHtml;

  const medicalKitHtml = renderMedicalKitStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (medicalKitHtml !== null) return medicalKitHtml;

  const travelInsuranceHtml = renderTravelInsuranceStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (travelInsuranceHtml !== null) return travelInsuranceHtml;

  const careersHtml = renderCareersStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (careersHtml !== null) return careersHtml;

  const teamHtml = renderTeamStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (teamHtml !== null) return teamHtml;

  const csrHtml = renderCsrStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (csrHtml !== null) return csrHtml;

  const customPlanHtml = renderCustomPlanStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (customPlanHtml !== null) return customPlanHtml;

  const equipmentHtml = renderEquipmentChecklistStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (equipmentHtml !== null) return equipmentHtml;

  const legalDocsHtml = renderLegalDocumentsStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (legalDocsHtml !== null) return legalDocsHtml;

  const travelGuideHtml = renderTravelGuideStructuredSection(section, rootPrefix, {
    escapeHtml,
    escapeAttr,
    resolveAssetUrl,
  });
  if (travelGuideHtml !== null) return travelGuideHtml;

  const data = (section.contentJson && typeof section.contentJson === 'object' ? section.contentJson : {}) as Record<string, any>;
  const eyebrowHtml =
    typeof data.eyebrow === 'string' && data.eyebrow.trim()
      ? `<div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-copper-orange); font-weight: 700; margin-bottom: 6px;">${escapeHtml(data.eyebrow.trim())}</div>`
      : '';
  const headingHtml = section.heading ? `<h2 class="trek-section-title" style="margin-bottom: 10px;">${escapeHtml(section.heading)}</h2>` : '';
  const subheadingHtml = section.subheading ? `<p style="font-size: 1.05rem; color: var(--color-neutral-600); line-height: 1.7; margin-bottom: 20px;">${escapeHtml(section.subheading)}</p>` : '';

  switch (section.blockType) {
    case 'hero_banner': {
      if (data.heroStyle === 'home_showcase') {
        const posterImg = typeof data.imageUrl === 'string' && data.imageUrl.trim()
          ? resolveAssetUrl(data.imageUrl.trim(), rootPrefix, 'images/hero-clip1-frame0.webp')
          : `${rootPrefix}images/hero-clip1-frame0.webp`;
        const pillHighlight = typeof data.pillHighlight === 'string' ? data.pillHighlight.trim() : '';
        const headlineRest = typeof data.headlineRest === 'string' ? data.headlineRest.trim() : '';
        const h1Html = pillHighlight
          ? `<span class="hero-pill-highlight">${escapeHtml(pillHighlight)}</span>${headlineRest ? ` ${escapeHtml(headlineRest)}` : ''}`
          : escapeHtml(section.heading || headlineRest || '');
        const extraSubheading = typeof data.extraSubheading === 'string' ? data.extraSubheading.trim() : '';
        const learnMoreLabel = typeof data.learnMoreLabel === 'string' && data.learnMoreLabel.trim() ? data.learnMoreLabel.trim() : 'Learn more';

        const rb = data.reviewBadge && typeof data.reviewBadge === 'object' ? data.reviewBadge : {};
        const showBadge = rb.visible !== false;
        const starCount = Math.min(5, Math.max(1, Number(rb.starCount) || 5));
        const miniStarSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="#10b981" stroke="none" style="display:inline-block; vertical-align:middle;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
        const goldStarSvg = '<svg class="gr-star" width="16" height="16" viewBox="0 0 24 24" fill="#FBBF24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" /></svg>';
        const badgeHtml = showBadge
          ? `<div class="google-review-badge-light">
              <div class="gr-left">
                <svg width="26" height="26" viewBox="0 0 24 24" class="gr-logo" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <div class="gr-left-text">
                  <div class="gr-mini-stars">${miniStarSvg.repeat(starCount)}</div>
                  <div class="gr-brand-name">${escapeHtml(rb.platformLabel || 'Reviews')}</div>
                </div>
              </div>
              <div class="gr-divider"></div>
              <div class="gr-right">
                <div class="gr-rating-title">${escapeHtml(rb.ratingPrefix || 'Excellent')} <strong>${escapeHtml(rb.ratingScore || '5.0')}</strong> ${escapeHtml(rb.ratingSuffix || 'out of 5')}</div>
                <div class="gr-rating-stars">${goldStarSvg.repeat(starCount)}</div>
              </div>
            </div>`
          : '';

        const vt = data.videoThumb && typeof data.videoThumb === 'object' ? data.videoThumb : {};
        const thumbImg = typeof vt.imageUrl === 'string' && vt.imageUrl.trim() ? resolveAssetUrl(vt.imageUrl.trim(), rootPrefix, '') : '';
        const thumbStyle = thumbImg ? ` style="background-image: url('${escapeAttr(thumbImg)}');"` : '';
        const videoThumbHtml =
          vt.visible !== false
            ? vt.opensInquiryModal === false && typeof vt.actionUrl === 'string' && vt.actionUrl.trim()
              ? `<a href="${escapeAttr(vt.actionUrl.trim())}" class="video-thumb-card"${thumbStyle}><div class="play-button-green">▶</div></a>`
              : `<div class="video-thumb-card open-inquiry-btn"${thumbStyle}><div class="play-button-green">▶</div></div>`
            : '';

        const pb = data.proofBar && typeof data.proofBar === 'object' ? data.proofBar : {};
        const avatars = Array.isArray(pb.avatars) ? pb.avatars : [];
        const avatarsHtml = avatars.length
          ? `<div class="avatar-stack">${avatars
              .map((av: any) => {
                const url = typeof av === 'string' ? av : av?.url || av?.src || '';
                const alt = typeof av === 'object' && av?.alt ? av.alt : 'Trekker';
                return url ? `<img width="40" height="40" src="${escapeAttr(resolveAssetUrl(String(url), rootPrefix, ''))}" alt="${escapeAttr(String(alt))}" loading="lazy">` : '';
              })
              .join('')}</div>`
          : '';
        const ctaLabel = (typeof data.ctaLabel === 'string' && data.ctaLabel.trim()) || (typeof data.ctaText === 'string' && data.ctaText.trim()) || 'Book Your Trek';
        const ctaUrl = typeof data.ctaUrl === 'string' && data.ctaUrl.trim() ? data.ctaUrl.trim() : `${rootPrefix}custom-plan`;
        const ctaActionHtml =
          data.ctaOpensInquiryModal !== false
            ? `<button type="button" class="btn-cta-green open-inquiry-btn">${escapeHtml(ctaLabel)}</button>`
            : `<a href="${escapeAttr(ctaUrl)}" class="btn-cta-green">${escapeHtml(ctaLabel)}</a>`;
        const proofHtml =
          pb.visible !== false
            ? `<div class="proof-cta-pill">
                ${avatarsHtml}
                <span style="font-weight: 700; font-size: 0.95rem; color: #0F172A;">${escapeHtml(pb.text || 'Trusted by 1,200+ Trekkers • 100% Success')}</span>
                ${ctaActionHtml}
              </div>`
            : '';

        const tickerItems = Array.isArray(data.tickerItems)
          ? data.tickerItems.filter((item: any) => item && (typeof item === 'string' ? item.trim() : String(item.label || '').trim()))
          : [];
        const checkSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle;"><polyline points="20 6 9 17 4 12"/></svg>';
        const renderTickerChip = (item: any, hidden: boolean) => {
          const label = typeof item === 'string' ? item : String(item.label || '');
          const tooltip = typeof item === 'object' && item.tooltip ? String(item.tooltip) : '';
          return `<div class="hero-feature-item-light"${hidden ? ' aria-hidden="true"' : ''}>
            <div class="hero-feature-left"><span class="check-icon-green">${checkSvg}</span> <span>${escapeHtml(label)}</span></div>
            ${tooltip ? `<span class="info-icon" title="${escapeAttr(tooltip)}">ⓘ</span>` : ''}
          </div>`;
        };
        const tickerHtml = tickerItems.length
          ? `<div class="hero-ticker-wrapper">
              <div class="hero-ticker-track">
                ${tickerItems.map((it: any) => renderTickerChip(it, false)).join('\n')}
                ${tickerItems.map((it: any) => renderTickerChip(it, true)).join('\n')}
              </div>
            </div>`
          : '';

        const isDefaultPoster = posterImg.endsWith('images/hero-clip1-frame0.webp');
        const customPosterAttr = !isDefaultPoster && posterImg
          ? ` style="background: #000000 url('${escapeAttr(posterImg)}') center/cover no-repeat;"`
          : '';
        const skylineHtml =
          data.hideSkyline === true
            ? ''
            : `
    <div class="container">
      <section id="himalayan-skyline" class="skyline-widget-section">
        <div class="skyline-scroll-wrap">
          <div class="skyline-container">
            <img loading="lazy" src="${escapeAttr(resolveAssetUrl('images/himalayan-peaks-skyline-exact.png', rootPrefix, 'images/himalayan-peaks-skyline-exact.png'))}" class="skyline-mountain-img" alt="Himalayan Mountain Peaks Elevation Skyline Diagram" width="1024" height="341">
            <svg class="skyline-label-overlay" viewBox="0 0 1024 206" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
              <style>
                .skyline-text-primary { font-family: var(--font-heading); font-size: 7.2px; font-weight: 700; fill: #0F172A; stroke: #FFFFFF; stroke-width: 2.2px; paint-order: stroke fill; stroke-linejoin: round; stroke-linecap: round; }
                .skyline-text-sub { font-family: var(--font-body); font-size: 6.2px; font-weight: 500; fill: #475569; stroke: #FFFFFF; stroke-width: 1.8px; paint-order: stroke fill; stroke-linejoin: round; stroke-linecap: round; }
              </style>
              <g transform="translate(16.5, 4)">
                <text x="48" y="90" text-anchor="end" class="skyline-text-primary">ISLAND PEAK</text>
                <text x="48" y="100" text-anchor="end" class="skyline-text-sub">6189m/20305ft.</text>
                <text x="124" y="68" text-anchor="end" class="skyline-text-primary">HIMLUNG HIMAL</text>
                <text x="124" y="78" text-anchor="end" class="skyline-text-sub">7126m/23379ft.</text>
                <text x="212" y="68" text-anchor="end" class="skyline-text-primary">BARUNTSE</text>
                <text x="212" y="78" text-anchor="end" class="skyline-text-sub">7129m/23389ft.</text>
                <text x="272" y="68" text-anchor="end" class="skyline-text-primary">DHAULAGIRI I</text>
                <text x="272" y="78" text-anchor="end" class="skyline-text-sub">8167m/26795ft.</text>
                <text x="343" y="58" text-anchor="end" class="skyline-text-primary">MAKALU</text>
                <text x="343" y="68" text-anchor="end" class="skyline-text-sub">8485m/27838ft.</text>
                <text x="388" y="40" text-anchor="end" class="skyline-text-primary">KANCHENJUNGA</text>
                <text x="388" y="50" text-anchor="end" class="skyline-text-sub">8586m/28169ft.</text>
                <text x="458" y="30" text-anchor="start" class="skyline-text-primary">EVEREST (SAGARMATHA)</text>
                <text x="458" y="40" text-anchor="start" class="skyline-text-sub">8848.86m/29032ft.</text>
                <text x="510" y="40" text-anchor="start" class="skyline-text-primary">K2 (CHHOGOORI)</text>
                <text x="510" y="50" text-anchor="start" class="skyline-text-sub">8611m/28251ft.</text>
                <text x="563" y="48" text-anchor="start" class="skyline-text-primary">LHOTSE</text>
                <text x="563" y="58" text-anchor="start" class="skyline-text-sub">8516m/27940ft.</text>
                <text x="621" y="60" text-anchor="start" class="skyline-text-primary">CHO OYU</text>
                <text x="621" y="70" text-anchor="start" class="skyline-text-sub">8188m/26864ft.</text>
                <text x="675" y="68" text-anchor="start" class="skyline-text-primary">MANASLU</text>
                <text x="675" y="78" text-anchor="start" class="skyline-text-sub">8163m/26781ft.</text>
                <text x="761" y="78" text-anchor="start" class="skyline-text-primary">ANNAPURNA I</text>
                <text x="761" y="88" text-anchor="start" class="skyline-text-sub">8091m/26545ft.</text>
                <text x="843" y="88" text-anchor="start" class="skyline-text-primary">MERA PEAK</text>
                <text x="843" y="98" text-anchor="start" class="skyline-text-sub">6476m/21240ft.</text>
                <text x="929" y="100" text-anchor="start" class="skyline-text-primary">LOBUCHE</text>
                <text x="929" y="110" text-anchor="start" class="skyline-text-sub">6119m/20075ft.</text>
              </g>
            </svg>
          </div>
        </div>
        <div class="skyline-mobile-hint"><span>↔ Swipe to explore peaks &amp; elevations</span></div>
      </section>
    </div>`;

        return `<section id="section-${escapeAttr(section.sectionKey)}" class="hero-container-light"${customPosterAttr}>
          <div class="hero-video-bg-wrap" aria-hidden="true">
            <video id="hero-bg-video-1" class="hero-bg-video active" autoplay muted playsinline webkit-playsinline preload="none" poster="${escapeAttr(posterImg)}"></video>
            <video id="hero-bg-video-2" class="hero-bg-video" muted playsinline webkit-playsinline preload="none"></video>
          </div>
          <script>
            (function () {
              var v1 = document.getElementById('hero-bg-video-1');
              if (!v1) return;
              var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
              var sd = c && (c.saveData || c.effectiveType === '2g' || c.effectiveType === 'slow-2g');
              if (rm || sd) return;
              var mob = window.innerWidth < 768 || (window.matchMedia && window.matchMedia('(max-width: 767px)').matches) || (c && c.effectiveType === '3g');
              v1.defaultMuted = true;
              v1.muted = true;
              v1.playsInline = true;
              v1.preload = 'auto';
              v1.src = mob ? '${escapeAttr(rootPrefix)}video/mobile/clip-1.mp4' : '${escapeAttr(rootPrefix)}video/desktop/clip-1.mp4';
              v1.dataset.heroBootstrapped = '1';
              var p = v1.play();
              if (p && typeof p.catch === 'function') p.catch(function () {});
            })();
          </script>
          <div class="container">
            ${badgeHtml}
            ${h1Html ? `<h1 class="hero-title">${h1Html}</h1>` : ''}
            ${section.subheading || extraSubheading ? `<p id="hero-subheading-p">
              <span>${escapeHtml(section.subheading || '')}</span>${extraSubheading ? `
              <span id="hero-extra-text" style="display: none; opacity: 0; transition: opacity 0.35s ease;"> ${escapeHtml(extraSubheading)}</span>
              <a id="hero-learn-more-btn" href="#hero-extended" role="button" aria-expanded="false" style="color: #34D399; font-weight: 600; text-decoration: none; margin-left: 6px; display: inline-flex; align-items: center; gap: 4px; vertical-align: baseline; cursor: pointer;"><span id="hero-btn-label">${escapeHtml(learnMoreLabel)}</span> <span id="hero-btn-icon">→</span></a>` : ''}
            </p>` : ''}
            ${videoThumbHtml || proofHtml ? `<div class="hero-bottom-bar">${videoThumbHtml}${proofHtml}</div>` : ''}
            ${tickerHtml}
          </div>
        </section>${skylineHtml}`;
      }

      const ctaText = typeof data.ctaLabel === 'string' && data.ctaLabel.trim()
        ? data.ctaLabel.trim()
        : typeof data.ctaText === 'string'
          ? data.ctaText.trim()
          : '';
      const ctaUrl = typeof data.ctaUrl === 'string' ? data.ctaUrl.trim() : '';
      const secondaryCtaText = typeof data.secondaryCtaLabel === 'string' ? data.secondaryCtaLabel.trim() : '';
      const secondaryCtaUrl = typeof data.secondaryCtaUrl === 'string' ? data.secondaryCtaUrl.trim() : '';
      const badge = typeof data.badge === 'string' && data.badge.trim()
        ? data.badge.trim()
        : typeof data.eyebrow === 'string'
          ? data.eyebrow.trim()
          : '';
      const bgImg = typeof data.imageUrl === 'string' && data.imageUrl.trim()
        ? resolveAssetUrl(data.imageUrl.trim(), rootPrefix, '')
        : '';
      const bgStyle = bgImg
        ? `background: linear-gradient(135deg, rgba(7, 29, 54, 0.86) 0%, rgba(15, 44, 77, 0.78) 100%), url('${escapeAttr(bgImg)}') center/cover no-repeat;`
        : 'background: linear-gradient(135deg, #071d36 0%, #0f2c4d 100%);';
      const highlights = Array.isArray(data.highlights) ? data.highlights.filter((h: unknown) => typeof h === 'string' && h.trim()) : [];
      const highlightsHtml = highlights.length
        ? `<div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px;">${highlights
            .map((h: string) => `<span style="background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.2); padding: 6px 12px; border-radius: 999px; font-size: 0.84rem; color: #f8fafc;">${escapeHtml(h)}</span>`)
            .join('')}</div>`
        : '';
      return `<section id="section-${escapeAttr(section.sectionKey)}" style="padding: 72px 0; ${bgStyle} color: #ffffff;">
        <div class="container" style="max-width: 1040px;">
          ${badge ? `<span class="pill pill-copper" style="margin-bottom: 12px; display: inline-block;">${escapeHtml(badge)}</span>` : ''}
          ${section.heading ? `<h1 style="font-size: clamp(2rem, 4vw, 2.9rem); margin: 0 0 14px; color: #ffffff; line-height: 1.15;">${escapeHtml(section.heading)}</h1>` : ''}
          ${section.subheading ? `<p style="font-size: 1.12rem; color: #e2e8f0; line-height: 1.7; max-width: 740px;">${escapeHtml(section.subheading)}</p>` : ''}
          ${(ctaText && ctaUrl) || (secondaryCtaText && secondaryCtaUrl) ? `<div style="display: flex; gap: 12px; flex-wrap: wrap; margin-top: 22px;">
            ${ctaText && ctaUrl ? `<a href="${escapeAttr(ctaUrl)}" class="btn btn-primary">${escapeHtml(ctaText)}</a>` : ''}
            ${secondaryCtaText && secondaryCtaUrl ? `<a href="${escapeAttr(secondaryCtaUrl)}" class="btn btn-hero-ghost">${escapeHtml(secondaryCtaText)}</a>` : ''}
          </div>` : ''}
          ${highlightsHtml}
        </div>
      </section>`;
    }
    case 'stats_bar': {
      const items = Array.isArray(data.items) ? data.items : [];
      const statsHtml = items
        .map((item: any) => `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px; text-align: center;">
            <div style="font-size: 1.9rem; font-weight: 800; color: var(--color-primary-navy); line-height: 1.15;">${escapeHtml(item?.value || '')}</div>
            <div style="font-size: 0.9rem; font-weight: 600; color: #334155; margin-top: 6px;">${escapeHtml(item?.label || '')}</div>
            ${item?.note ? `<div style="font-size: 0.8rem; color: #64748b; margin-top: 4px;">${escapeHtml(item.note)}</div>` : ''}
          </div>`)
        .join('\n');
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding" style="background: #f8fafc;">
        <div class="container" style="max-width: 1120px;">
          ${eyebrowHtml}
          ${headingHtml}
          ${subheadingHtml}
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 16px;">
            ${statsHtml}
          </div>
        </div>
      </section>`;
    }
    case 'cta_banner': {
      if (data.layoutStyle === 'home_newsletter_cta') {
        const nlTitle = (section.heading || '').trim() || 'Subscribe to Our Newsletter';
        const nlDesc =
          (typeof data.description === 'string' && data.description.trim()) ||
          (typeof data.body === 'string' && data.body.trim()) ||
          (section.subheading || '').trim() ||
          'Keep up on our always evolving trekking routes, weather advisories, and guide tips. Enter your e-mail address and subscribe to our newsletter. You can cancel at any time.';
        const emailLabel =
          (typeof data.emailLabel === 'string' && data.emailLabel.trim()) || 'Email Address';
        const emailPlaceholder =
          (typeof data.emailPlaceholder === 'string' && data.emailPlaceholder.trim()) ||
          'Enter e-mail address';
        const emailAriaLabel =
          (typeof data.emailAriaLabel === 'string' && data.emailAriaLabel.trim()) ||
          'Email Address for Newsletter';
        const buttonLabel =
          (typeof data.buttonLabel === 'string' && data.buttonLabel.trim()) ||
          (typeof data.ctaLabel === 'string' && data.ctaLabel.trim()) ||
          'SUBSCRIBE';
        const rawFormId =
          typeof data.formId === 'string' && data.formId.trim()
            ? data.formId.trim().replace(/[^a-zA-Z0-9_-]/g, '')
            : 'newsletter-form';
        const formId = rawFormId || 'newsletter-form';
        const inputId = `${formId === 'newsletter-form' ? 'newsletter' : formId}-email-input`;
        const showLaptopGraphic = data.showLaptopGraphic !== false;
        const showBrandBadge = data.showBrandBadge !== false;
        const showDecorRing = data.showDecorRing !== false;
        const enableIsometricTilt = data.enableIsometricTilt !== false;
        const showMountainBackdrop = data.showMountainBackdrop !== false;
        const laptopImg = resolveAssetUrl(
          typeof data.laptopImageUrl === 'string' ? data.laptopImageUrl : '',
          rootPrefix,
          'images/treks/mardi-himal/mardi-himal-high-camp-sunrise-06.jpg'
        );
        const laptopAlt =
          (typeof data.laptopImageAlt === 'string' && data.laptopImageAlt.trim()) ||
          'Namaste Hiking Trek Newsletter Preview - High Camp Sunrise';
        const brandLogoImg = resolveAssetUrl(
          typeof data.brandLogoUrl === 'string' ? data.brandLogoUrl : '',
          rootPrefix,
          'images/logo.png'
        );
        const brandLogoAlt =
          (typeof data.brandLogoAlt === 'string' && data.brandLogoAlt.trim()) ||
          'Namaste Hiking Trek Logo';
        const rawBg =
          typeof data.backgroundImageUrl === 'string' ? data.backgroundImageUrl.trim() : '';
        const sectionStyleAttr = !showMountainBackdrop
          ? ' style="background-image: none; background-color: #f1f5f9;"'
          : rawBg && rawBg !== 'images/himalayan-bg.jpg'
            ? ` style="background-image: linear-gradient(to bottom, rgba(241, 245, 249, 0.92) 0%, rgba(241, 245, 249, 0.88) 50%, rgba(241, 245, 249, 0.94) 100%), url('${escapeAttr(resolveAssetUrl(rawBg, rootPrefix, 'images/himalayan-bg.jpg'))}');"`
            : '';

        const cardTheme = typeof data.cardTheme === 'string' ? data.cardTheme.trim() : 'forest_emerald';
        const cardStyleParts: string[] = [];
        if (cardTheme === 'deep_navy') {
          cardStyleParts.push(
            'background: linear-gradient(135deg, #071D36 0%, #0F2C4D 55%, #0A2540 100%); box-shadow: 0 25px 60px rgba(7, 29, 54, 0.45);'
          );
        } else if (cardTheme === 'summit_pine') {
          cardStyleParts.push(
            'background: linear-gradient(135deg, #0F2F28 0%, #134E4A 50%, #0D2923 100%); box-shadow: 0 25px 60px rgba(15, 47, 40, 0.45);'
          );
        }
        const cardStyleAttr = cardStyleParts.length > 0 ? ` style="${cardStyleParts.join(' ')}"` : '';
        const ringStyleAttr =
          cardTheme === 'deep_navy'
            ? ' style="border-color: rgba(56, 189, 248, 0.16);"'
            : cardTheme === 'summit_pine'
              ? ' style="border-color: rgba(45, 212, 191, 0.16);"'
              : '';
        const laptopContainerStyle = !enableIsometricTilt ? ' style="transform: none;"' : '';

        const rightGraphicHtml = showLaptopGraphic
          ? `
          <!-- Right Laptop Graphic Pop-out -->
          <div class="newsletter-right-graphic">
            <div class="laptop-container"${laptopContainerStyle}>
              <div class="laptop-screen">
                <img loading="lazy" src="${escapeAttr(laptopImg)}" alt="${escapeAttr(laptopAlt)}" class="laptop-screen-img">
                ${
                  showBrandBadge
                    ? `<div class="laptop-brand-badge">
                  <img loading="lazy" src="${escapeAttr(brandLogoImg)}" alt="${escapeAttr(brandLogoAlt)}" width="38" height="38">
                </div>`
                    : ''
                }
              </div>
              <div class="laptop-keyboard"></div>
            </div>
            ${showDecorRing ? `<div class="decor-ring-large"${ringStyleAttr}></div>` : ''}
          </div>`
          : '';

        const sectionId =
          section.sectionKey === 'newsletter-cta' || section.sectionKey === 'newsletter_cta'
            ? 'newsletter-cta'
            : `section-${section.sectionKey}`;

        return `<section id="${escapeAttr(sectionId)}" class="newsletter-cta-section"${sectionStyleAttr}>
      <div class="container">
        <div class="newsletter-card"${cardStyleAttr}>

          <!-- Left Text Content & Input Pill -->
          <div class="newsletter-left-content">
            <h2 class="newsletter-title">${escapeHtml(nlTitle)}</h2>
            <p class="newsletter-desc">${escapeHtml(nlDesc)}</p>

            <form id="${escapeAttr(formId)}" class="newsletter-form-pill">
              <label for="${escapeAttr(inputId)}" style="position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); border: 0;">${escapeHtml(emailLabel)}</label>
              <input id="${escapeAttr(inputId)}" type="email" class="newsletter-input" placeholder="${escapeAttr(emailPlaceholder)}" aria-label="${escapeAttr(emailAriaLabel)}" required>
              <button type="submit" class="newsletter-btn">${escapeHtml(buttonLabel)}</button>
            </form>
          </div>${rightGraphicHtml}

        </div>
      </div>
    </section>`;
      }

      if (data.layoutStyle === 'home_adventure_cta') {
        const advTitle =
          (section.heading || '').trim() || 'Are You Ready to Start Your Adventure?';
        const advDesc =
          (section.subheading || '').trim() ||
          (typeof data.body === 'string' && data.body.trim()) ||
          "Don't wait any longer. Start planning your dream Himalayan expedition today. Contact us to discuss your travel needs and let us handle all the details.";
        const advEyebrow = typeof data.eyebrow === 'string' ? data.eyebrow.trim() : '';
        const advCtaLabel =
          (typeof data.ctaLabel === 'string' && data.ctaLabel.trim()) ||
          (typeof data.ctaText === 'string' && data.ctaText.trim()) ||
          'Join a Moment';
        const advActionType =
          data.ctaActionType === 'link' || data.ctaOpensInquiryModal === false
            ? 'link'
            : 'inquiry_modal';
        const advCtaUrl =
          typeof data.ctaUrl === 'string' && data.ctaUrl.trim()
            ? data.ctaUrl.trim()
            : `${rootPrefix}custom-plan`;
        const advOpenNewTab = Boolean(data.ctaOpenInNewTab);
        const advInquiryCtx =
          typeof data.inquiryContext === 'string' ? data.inquiryContext.trim() : '';
        const advSecLabel =
          typeof data.secondaryCtaLabel === 'string' ? data.secondaryCtaLabel.trim() : '';
        const advSecUrl =
          typeof data.secondaryCtaUrl === 'string' ? data.secondaryCtaUrl.trim() : '';

        const rawBg =
          (typeof data.backgroundImageUrl === 'string' && data.backgroundImageUrl.trim()) ||
          (typeof data.imageUrl === 'string' && data.imageUrl.trim()) ||
          'images/hero-himalayas.jpg';
        const bgUrl = resolveAssetUrl(rawBg, rootPrefix, 'images/hero-himalayas.jpg');
        const focalPos =
          typeof data.backgroundPosition === 'string' &&
          ['center center', 'center top', 'center bottom'].includes(data.backgroundPosition.trim())
            ? data.backgroundPosition.trim()
            : 'center center';
        const overlayPreset =
          typeof data.overlayPreset === 'string' ? data.overlayPreset.trim() : 'midnight';
        const overlayCss =
          overlayPreset === 'deep_alpine'
            ? 'linear-gradient(180deg, rgba(7, 29, 54, 0.58) 0%, rgba(7, 29, 54, 0.88) 100%)'
            : overlayPreset === 'emerald_dusk'
              ? 'linear-gradient(180deg, rgba(6, 52, 46, 0.48) 0%, rgba(7, 29, 54, 0.84) 100%)'
              : 'linear-gradient(180deg, rgba(7, 29, 54, 0.45) 0%, rgba(7, 29, 54, 0.8) 100%)';

        const parsedHeight = Number(data.minHeightPx);
        const minHeightPx =
          Number.isFinite(parsedHeight) && parsedHeight >= 280 && parsedHeight <= 680
            ? Math.round(parsedHeight)
            : 480;
        const parsedRadius = Number(data.borderRadiusPx);
        const borderRadiusPx =
          Number.isFinite(parsedRadius) && parsedRadius >= 0 && parsedRadius <= 64
            ? Math.round(parsedRadius)
            : 40;

        const cardStyleParts: string[] = [];
        if (
          rawBg !== 'images/hero-himalayas.jpg' ||
          overlayPreset !== 'midnight' ||
          focalPos !== 'center center'
        ) {
          cardStyleParts.push(
            `background: ${overlayCss}, url('${escapeAttr(bgUrl)}') ${focalPos}/cover no-repeat;`
          );
        }
        if (minHeightPx !== 480) {
          cardStyleParts.push(`min-height: ${minHeightPx}px;`);
        }
        if (borderRadiusPx !== 40) {
          cardStyleParts.push(`border-radius: ${borderRadiusPx}px;`);
        }
        const cardStyleAttr = cardStyleParts.length > 0 ? ` style="${cardStyleParts.join(' ')}"` : '';

        const primaryCtaHtml =
          advActionType === 'link'
            ? `<a href="${escapeAttr(advCtaUrl)}" class="btn-cta-pill-green"${advOpenNewTab ? ' target="_blank" rel="noopener noreferrer"' : ''} style="text-decoration: none;">
              <span>${escapeHtml(advCtaLabel)}</span>
            </a>`
            : `<button type="button" class="btn-cta-pill-green open-inquiry-btn"${advInquiryCtx ? ` data-trek-title="${escapeAttr(advInquiryCtx)}"` : ''} onclick="var m=document.getElementById('inquiry-modal');if(m){m.classList.add('active');document.body.style.overflow='hidden';}">
              <span>${escapeHtml(advCtaLabel)}</span>
            </button>`;

        const secondaryCtaHtml =
          advSecLabel && advSecUrl
            ? `\n            <a href="${escapeAttr(advSecUrl)}" class="btn btn-hero-ghost" style="border-radius: 9999px; padding: 13px 28px;">${escapeHtml(advSecLabel)}</a>`
            : '';

        const ctaGroupHtml = secondaryCtaHtml
          ? `<div style="display: inline-flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap;">
            ${primaryCtaHtml}${secondaryCtaHtml}
          </div>`
          : primaryCtaHtml;

        const sectionId =
          section.sectionKey === 'are_you_ready_to_start_your_adventure'
            ? 'are-you-ready-to-start-your-adventure'
            : `section-${section.sectionKey}`;

        return `<section id="${escapeAttr(sectionId)}" class="cta-banner-section">
      <div class="container">
        <div class="cta-banner-card"${cardStyleAttr}>
          <div class="cta-banner-content">
            ${advEyebrow ? `<div style="display: inline-block; padding: 5px 14px; margin-bottom: 14px; border-radius: 9999px; background: rgba(255, 255, 255, 0.16); border: 1px solid rgba(255, 255, 255, 0.3); color: #ecfdf5; font-size: 0.78rem; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase;">${escapeHtml(advEyebrow)}</div>` : ''}
            <h2 class="cta-banner-title">${escapeHtml(advTitle)}</h2>
            <p class="cta-banner-desc">${escapeHtml(advDesc)}</p>
            ${ctaGroupHtml}
          </div>
        </div>
      </div>
    </section>`;
      }

      const ctaText =
        (typeof data.ctaLabel === 'string' && data.ctaLabel.trim()) ||
        (typeof data.ctaText === 'string' && data.ctaText.trim()) ||
        'Contact Us';
      const ctaUrl = typeof data.ctaUrl === 'string' && data.ctaUrl.trim() ? data.ctaUrl.trim() : `${rootPrefix}contact`;
      const secondaryText = typeof data.secondaryCtaLabel === 'string' ? data.secondaryCtaLabel.trim() : '';
      const secondaryUrl = typeof data.secondaryCtaUrl === 'string' ? data.secondaryCtaUrl.trim() : '';
      const bodyText = typeof data.body === 'string' ? data.body.trim() : '';
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding">
        <div class="container" style="max-width: 1040px;">
          <div style="background: linear-gradient(135deg, #071d36 0%, #0f2c4d 100%); color: #ffffff; border-radius: 18px; padding: 36px; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap;">
            <div style="max-width: 640px;">
              ${section.heading ? `<h2 style="margin: 0 0 8px; color: #ffffff;">${escapeHtml(section.heading)}</h2>` : ''}
              ${section.subheading ? `<p style="margin: 0; color: #cbd5e1; line-height: 1.65;">${escapeHtml(section.subheading)}</p>` : ''}
              ${bodyText ? `<p style="margin: 8px 0 0; color: #cbd5e1; line-height: 1.65;">${escapeHtml(bodyText)}</p>` : ''}
            </div>
            <div style="display: flex; gap: 10px; flex-wrap: wrap;">
              <a href="${escapeAttr(ctaUrl)}" class="btn btn-primary">${escapeHtml(ctaText)}</a>
              ${secondaryText && secondaryUrl ? `<a href="${escapeAttr(secondaryUrl)}" class="btn btn-hero-ghost">${escapeHtml(secondaryText)}</a>` : ''}
            </div>
          </div>
        </div>
      </section>`;
    }
    case 'feature_grid':
    case 'team_list': {
      if (section.blockType === 'feature_grid' && data.layoutStyle === 'home_regions_showcase') {
        const row1Cards = Array.isArray(data.row1Cards) ? data.row1Cards : [];
        const row2Cards = Array.isArray(data.row2Cards) ? data.row2Cards : [];
        const row1TrackClass = data.row1Direction === 'right' ? 'dest-ticker-track-right' : 'dest-ticker-track-left';
        const row2TrackClass = data.row2Direction === 'left' ? 'dest-ticker-track-left' : 'dest-ticker-track-right';
        const bottomCtaLabel = typeof data.bottomCtaLabel === 'string' ? data.bottomCtaLabel.trim() : '';
        const bottomCtaUrl = typeof data.bottomCtaUrl === 'string' && data.bottomCtaUrl.trim() ? data.bottomCtaUrl.trim() : `${rootPrefix}trekking-regions-nepal`;

        const renderRegionCard = (card: any, isDuplicate: boolean) => {
          const title = String(card?.title || '').trim();
          const subregion = String(card?.subregion || '').trim();
          const badge = String(card?.badge || '').trim();
          const img = resolveAssetUrl(String(card?.imageUrl || ''), rootPrefix, 'images/hero-himalayas.jpg');
          const alt = String(card?.imageAlt || title || 'Trekking Region');
          const tags = Array.isArray(card?.tags) ? card.tags.filter((t: unknown) => typeof t === 'string' && t.trim()) : [];
          const maxAlt = String(card?.maxAltitude || '').trim();
          const pkgCount = String(card?.packageCount || '').trim();
          const summary = String(card?.summary || '').trim();
          const hoverHint = isDuplicate ? 'Hovered for details' : String(card?.hoverHint || `Explore ${title} →`);
          const ctaLabel = String(card?.ctaLabel || 'Explore Region →');
          const href = String(card?.href || 'trekking-regions-nepal').trim();

          const overlayHtml = `<div class="dest-img-hover-overlay">
            <div class="dest-hover-tags">${tags.map((t: string) => `<span class="dest-hover-tag-pill">${escapeHtml(t)}</span>`).join('')}</div>
            <div class="dest-hover-meta">
              <div class="dest-hover-meta-item">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2.5"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                <span>Max: <strong>${escapeHtml(maxAlt)}</strong></span>
              </div>
              <div class="dest-hover-meta-item">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
                <span>${escapeHtml(pkgCount)}</span>
              </div>
            </div>
            <p class="dest-hover-summary">${escapeHtml(summary)}</p>
            <div class="dest-hover-hint">${escapeHtml(hoverHint)}</div>
          </div>`;

          const mediaInner = `<img loading="lazy" src="${escapeAttr(img)}" alt="${escapeAttr(alt)}" class="dest-card-img">${badge ? `<div class="dest-card-badge">${escapeHtml(badge)}</div>` : ''}${overlayHtml}`;

          return `<div class="dest-package-card"${isDuplicate ? ' aria-hidden="true"' : ''}>
            <div class="dest-card-img-wrapper">
              ${isDuplicate ? mediaInner : `<a href="${escapeAttr(href)}" class="card-link-img" aria-label="${escapeAttr(title)}">${mediaInner}</a>`}
            </div>
            <div class="dest-card-content">
              <div>
                <h3 class="dest-card-title">${isDuplicate ? escapeHtml(title) : `<a href="${escapeAttr(href)}" class="card-link-title">${escapeHtml(title)}</a>`}</h3>
                ${subregion ? `<div class="dest-card-subregion">${escapeHtml(subregion)}</div>` : ''}
              </div>
              <div class="dest-card-bottom-row">
                ${isDuplicate ? `<span class="btn-explore-dest" aria-hidden="true">${escapeHtml(ctaLabel)}</span>` : `<a href="${escapeAttr(href)}" class="btn-explore-dest">${escapeHtml(ctaLabel)}</a>`}
              </div>
            </div>
          </div>`;
        };

        const renderTrack = (cards: any[], trackClass: string) =>
          cards.length > 0
            ? `<div class="dest-ticker-wrapper">
                <div class="${trackClass}">
                  ${cards.map((c) => renderRegionCard(c, false)).join('\n')}
                  ${cards.map((c) => renderRegionCard(c, true)).join('\n')}
                </div>
              </div>`
            : '';

        return `<section id="${escapeAttr(section.sectionKey === 'regions' ? 'regions' : `section-${section.sectionKey}`)}" class="section-padding">
          <div class="container text-center">
            <div class="section-header">
              ${section.heading ? `<h2 class="section-title">${escapeHtml(section.heading)}</h2>` : ''}
              ${section.subheading ? `<p class="section-desc">${escapeHtml(section.subheading)}</p>` : ''}
            </div>
          </div>
          ${renderTrack(row1Cards, row1TrackClass)}
          ${renderTrack(row2Cards, row2TrackClass)}
          ${bottomCtaLabel ? `<div class="container"><div class="section-cta-link-row"><a href="${escapeAttr(bottomCtaUrl)}" class="btn-section-outline">${escapeHtml(bottomCtaLabel)}</a></div></div>` : ''}
        </section>`;
      }

      if (section.blockType === 'feature_grid' && data.layoutStyle === 'home_trusted_partner') {
        const formatInlineBold = (rawText: unknown): string => {
          const escaped = escapeHtml(String(rawText || ''));
          return escaped.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        };

        const getTrustedBadgeSvg = (icon: unknown, uid: string, awardYear?: unknown): string => {
          const year = escapeHtml(String(awardYear || '2025').trim().slice(0, 6));
          switch (String(icon || '').toLowerCase()) {
            case 'eco_leaf':
              return `<svg width="42" height="42" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="tp-leaf-${uid}" x1="8" y1="34" x2="35" y2="8" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#059669" /><stop offset="55%" stop-color="#10B981" /><stop offset="100%" stop-color="#6EE7B7" /></linearGradient></defs><path d="M8.5 31.5C7.2 21.8 13.8 11.4 33.8 8.2C32.2 24.4 22.8 33.4 10.6 32.8C9.8 32.8 8.8 32.3 8.5 31.5Z" fill="url(#tp-leaf-${uid})" /><path d="M9.5 31.2C14.8 25.4 21.4 19.6 29.5 13.5" stroke="#065F46" stroke-opacity="0.45" stroke-width="1.8" stroke-linecap="round" /><path d="M16.5 24.2L15.6 18.6M21.2 20.2L26.8 20.6M20 20.8L19.6 15.8" stroke="#ECFDF5" stroke-opacity="0.65" stroke-width="1.4" stroke-linecap="round" /><path d="M6.5 34.5C7.8 32.8 9.2 31.4 10.8 30.2" stroke="#059669" stroke-width="2" stroke-linecap="round" /></svg>`;
            case 'confidence_shield':
              return `<svg width="42" height="44" viewBox="0 0 42 44" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="tp-shield-${uid}" x1="20" y1="3" x2="20" y2="39" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#64B5F6" /><stop offset="50%" stop-color="#2C82C9" /><stop offset="100%" stop-color="#1E609A" /></linearGradient></defs><path d="M20 2.5L6.5 7.6V19.6C6.5 28.9 12.2 36.7 20 39.8C27.8 36.7 33.5 28.9 33.5 19.6V7.6L20 2.5Z" fill="url(#tp-shield-${uid})" stroke="#BAE6FD" stroke-opacity="0.45" stroke-width="1.2" /><path d="M10.5 27.2L17.4 16.8L22.2 23.6L25 19.8L29.5 27.2H10.5Z" fill="#FFFFFF" fill-opacity="0.92" /><path d="M17.4 16.8L20.1 20.6L17.8 21.8L16.3 20.3L14.9 21.6L17.4 16.8Z" fill="#E0F2FE" /><circle cx="30" cy="31.5" r="8.5" fill="#10B981" stroke="#F8FAFC" stroke-width="2" /><path d="M26.2 31.6L28.8 34.2L34 28.8" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>`;
            case 'mountain_guide':
              return `<svg width="42" height="42" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="21" cy="21" r="19" fill="#E0F2FE" stroke="#BAE6FD" stroke-width="1.2" /><path d="M6.5 30.5L17 13L23.5 23L27.5 17.5L35.5 30.5H6.5Z" fill="#0F2C4D" /><path d="M17 13L20.5 18.8L18 20L16 18.2L14 19.6L17 13Z" fill="#FFFFFF" /></svg>`;
            case 'safety_heart':
              return `<svg width="42" height="42" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="21" cy="21" r="19" fill="#ECFDF5" stroke="#A7F3D0" stroke-width="1.4" /><path d="M21 32.2C21 32.2 10.5 25.8 10.5 17.8C10.5 13.8 13.6 11 17.2 11C19.3 11 20.5 12.1 21 13.2C21.5 12.1 22.7 11 24.8 11C28.4 11 31.5 13.8 31.5 17.8C31.5 25.8 21 32.2 21 32.2Z" fill="#10B981" /><path d="M21 16.5V24.5M17 20.5H25" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" /></svg>`;
            case 'star_rating':
              return `<svg width="42" height="42" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="21" cy="21" r="19" fill="#FEF3C7" stroke="#FDE68A" stroke-width="1.4" /><path d="M21 9.5L24.4 16.6L32.2 17.7L26.5 23.2L27.9 31L21 27.3L14.1 31L15.5 23.2L9.8 17.7L17.6 16.6L21 9.5Z" fill="#F59E0B" stroke="#D97706" stroke-width="1.2" stroke-linejoin="round" /></svg>`;
            case 'tripadvisor_award':
            default:
              return `<svg width="42" height="44" viewBox="0 0 42 44" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="tp-gold-${uid}" x1="21" y1="1" x2="21" y2="43" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FCD34D" /><stop offset="55%" stop-color="#F59E0B" /><stop offset="100%" stop-color="#D97706" /></linearGradient></defs><path d="M21 1.5C13.8 1.5 7 5 5.5 11.2C4.2 16.6 5.2 28.4 8.2 36.2C9.8 40.3 15 42.5 21 42.5C27 42.5 32.2 40.3 33.8 36.2C36.8 28.4 37.8 16.6 36.5 11.2C35 5 28.2 1.5 21 1.5Z" fill="url(#tp-gold-${uid})" stroke="#FEF3C7" stroke-opacity="0.35" stroke-width="1" /><path d="M13.2 13.8C15.5 12.1 18.2 11.4 21 11.4C23.8 11.4 26.5 12.1 28.8 13.8" stroke="#071D36" stroke-width="1.7" stroke-linecap="round" /><circle cx="15.8" cy="18.2" r="4.4" stroke="#071D36" stroke-width="1.7" fill="#FEF3C7" /><circle cx="26.2" cy="18.2" r="4.4" stroke="#071D36" stroke-width="1.7" fill="#FEF3C7" /><circle cx="15.8" cy="18.2" r="1.8" fill="#071D36" /><circle cx="26.2" cy="18.2" r="1.8" fill="#071D36" /><path d="M19.2 19.8L21 22.8L22.8 19.8Z" fill="#071D36" /><text x="21" y="34" text-anchor="middle" fill="#071D36" font-family="Outfit, Inter, sans-serif" font-size="9.5" font-weight="800" letter-spacing="0.2">${year}</text></svg>`;
          }
        };

        const imgSrc = resolveAssetUrl(
          String(data.imageUrl || ''),
          rootPrefix,
          'images/treks/everest-base-camp/everest-base-camp-trekkers-team-circle-02.jpg'
        );
        const imgAlt = String(data.imageAlt || section.heading || 'Namaste Hiking Trek team').trim();
        const focalPos = typeof data.imageFocalPosition === 'string' && data.imageFocalPosition.trim()
          ? data.imageFocalPosition.trim()
          : 'center 35%';
        const showVideoPill = data.showVideoPill !== false;
        const videoPillLabel = String(data.videoPillLabel || 'What our travelers say').trim();
        const videoPillTargetMode = data.videoPillTargetMode === 'custom_url' ? 'custom_url' : 'reviews_video_tab';
        const videoPillUrl = String(data.videoPillUrl || '#reviews-section').trim();
        const playSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3" /></svg>';
        const videoPillHtml = showVideoPill
          ? videoPillTargetMode === 'custom_url' && videoPillUrl
            ? `<a href="${escapeAttr(videoPillUrl)}" class="trusted-partner-video-pill"><span class="trusted-partner-play-circle" aria-hidden="true">${playSvg}</span><span>${escapeHtml(videoPillLabel)}</span></a>`
            : `<button type="button" class="trusted-partner-video-pill" id="trusted-partner-video-cta"><span class="trusted-partner-play-circle" aria-hidden="true">${playSvg}</span><span>${escapeHtml(videoPillLabel)}</span></button>`
          : '';

        const paragraphs = Array.isArray(data.paragraphs)
          ? data.paragraphs.map((p: unknown) => String(p || '').trim()).filter(Boolean)
          : [];
        const parasHtml = paragraphs.map((p: string) => `<p>${formatInlineBold(p)}</p>`).join('\n');

        const showReadMoreToggle = data.showReadMoreToggle !== false;
        const readMoreLabel = String(data.readMoreLabel || 'Read more').trim();
        const aboutLinkLabel = String(data.aboutLinkLabel || '').trim();
        const aboutLinkUrl = String(data.aboutLinkUrl || 'about-us').trim();

        const badges = Array.isArray(data.badges)
          ? data.badges
          : Array.isArray(data.items)
            ? data.items
            : [];
        const badgesHtml = badges
          .map((b: any, bIdx: number) => {
            const title = String(b?.title || '').trim();
            const desc = String(b?.description || '').trim();
            return `<div class="trusted-partner-badge-item">
              <div class="trusted-partner-badge-icon" aria-hidden="true">
                ${getTrustedBadgeSvg(b?.icon, `${section.sectionKey}-${bIdx}`, b?.awardYear)}
              </div>
              <div class="trusted-partner-badge-content">
                <h3>${escapeHtml(title)}</h3>
                <p>${escapeHtml(desc)}</p>
              </div>
            </div>`;
          })
          .join('\n');

        const sectionId =
          section.sectionKey === 'trusted-partner' || section.sectionKey === 'trusted_partner'
            ? 'trusted-partner'
            : `section-${section.sectionKey}`;

        return `<section id="${escapeAttr(sectionId)}" class="trusted-partner-section" aria-labelledby="trusted-partner-heading">
      <div class="container">
        <h2 id="trusted-partner-heading" class="trusted-partner-title">
          ${escapeHtml(section.heading || 'Your Trusted Partner for Himalayan Treks & Tours')}
        </h2>
        <div class="trusted-partner-card">
          <div class="trusted-partner-top">
            <div class="trusted-partner-media">
              <img loading="lazy" src="${escapeAttr(imgSrc)}" alt="${escapeAttr(imgAlt)}" style="object-position: ${escapeAttr(focalPos)};">
              ${videoPillHtml}
            </div>
            <div class="trusted-partner-story">
              <div class="trusted-partner-copy-wrap${showReadMoreToggle ? '' : ' is-expanded'}" id="trusted-partner-copy">
                ${parasHtml}
              </div>
              ${showReadMoreToggle || aboutLinkLabel ? `<div class="trusted-partner-actions">
                ${showReadMoreToggle ? `<button type="button" class="trusted-partner-link-btn" id="trusted-partner-toggle" aria-expanded="false" aria-controls="trusted-partner-copy"><span class="trusted-partner-toggle-label">${escapeHtml(readMoreLabel)}</span><svg class="trusted-partner-chevron" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></button>` : ''}
                ${aboutLinkLabel ? `<a href="${escapeAttr(aboutLinkUrl)}" class="trusted-partner-link">${escapeHtml(aboutLinkLabel)}</a>` : ''}
              </div>` : ''}
            </div>
          </div>
          ${badgesHtml ? `<div class="trusted-partner-badges">${badgesHtml}</div>` : ''}
        </div>
      </div>
    </section>`;
      }

      if (section.blockType === 'feature_grid' && data.layoutStyle === 'home_activity_packages') {
        const headingLead = typeof data.headingLead === 'string' ? data.headingLead.trim() : '';
        const headingHighlight = typeof data.headingHighlight === 'string' ? data.headingHighlight.trim() : '';
        const h2Inner =
          headingLead || headingHighlight
            ? `${escapeHtml(headingLead)}${headingHighlight ? ` <span class="highlight-emerald">${escapeHtml(headingHighlight)}</span>` : ''}`
            : escapeHtml(section.heading || 'Nepal Trekking Packages & Himalayan Adventures');

        const categories = Array.isArray(data.categories) ? data.categories : [];
        const showProgressDots = data.showProgressDots !== false;

        const getCategoryIconSvg = (icon: unknown): string => {
          switch (String(icon || '').toLowerCase()) {
            case 'flag':
              return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 3 4 8 5-5 5 15H2L8 3z" /><path d="M12 11V3l4 2-4 2" /></svg>';
            case 'landmark':
              return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="21" x2="21" y2="21" /><line x1="6" y1="21" x2="6" y2="11" /><line x1="10" y1="21" x2="10" y2="11" /><line x1="14" y1="21" x2="14" y2="11" /><line x1="18" y1="21" x2="18" y2="11" /><polygon points="12 3 2 11 22 11 12 3" /></svg>';
            case 'sun':
              return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4" /><path d="m4.93 4.93 2.83 2.83" /><path d="M2 12h4" /><path d="m4.93 19.07 2.83-2.83" /><path d="m22 22-9-9" /><circle cx="12" cy="12" r="4" /></svg>';
            case 'helicopter':
              return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18" /><path d="M12 10v-6" /><path d="M7 4h10" /><path d="M17 10a5 5 0 0 1-10 0" /><path d="M5 16h14" /><path d="M7 19h10" /></svg>';
            case 'mountain':
            default:
              return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 3 4 8 5-5 5 15H2L8 3z" /><path d="M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19" /></svg>';
          }
        };

        const starSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
        const clockSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
        const pinSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
        const plusSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
        const closeSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

        const sidebarHtml = categories
          .map((cat: any, idx: number) => {
            const catKey = String(cat?.key || `cat-${idx + 1}`).trim();
            const catLabel = String(cat?.label || `Category ${idx + 1}`).trim();
            return `<button class="act-category-btn${idx === 0 ? ' active' : ''}" data-act-cat="${escapeAttr(catKey)}">
              <span class="act-cat-icon">${getCategoryIconSvg(cat?.icon)}</span>
              <span>${escapeHtml(catLabel)}</span>
            </button>`;
          })
          .join('\n');

        const initialPackages = Array.isArray(categories[0]?.packages) ? categories[0].packages : [];
        const cardsHtml = initialPackages
          .map((pkg: any) => {
            const name = String(pkg?.name || pkg?.title || '').trim();
            const region = String(pkg?.region || pkg?.subregion || '').trim();
            const duration = String(pkg?.duration || '').trim();
            const price = String(pkg?.price || '').trim();
            const altitude = String(pkg?.altitude || '').trim();
            const diffRaw = String(pkg?.difficulty || 'moderate').trim();
            const diffLabel = diffRaw.charAt(0).toUpperCase() + diffRaw.slice(1).toLowerCase();
            const summary = String(pkg?.summary || '').trim();
            const url = String(pkg?.url || 'nepal-trekking-packages').trim();
            const img = resolveAssetUrl(String(pkg?.imageUrl || pkg?.image || ''), rootPrefix, 'images/hero-himalayas.jpg');
            const alt = String(pkg?.imageAlt || name || 'Himalayan Package');
            const tags = Array.isArray(pkg?.tags) ? pkg.tags.filter((t: unknown) => typeof t === 'string' && t.trim()) : [];
            const rating = String(pkg?.rating || '5.0').trim();
            const reviews = Number(pkg?.reviews) || 0;
            const ratingText = reviews > 0 ? `${rating} · ${reviews} reviews` : `${rating} · Verified`;
            const badge = String(pkg?.badge || 'Licensed Local Operator').trim();
            const ctaLabel = String(pkg?.ctaLabel || 'Inquire Now').trim();
            const detailsLinkLabel = String(pkg?.detailsLinkLabel || 'View Details →').trim();

            const statsParts = [
              altitude ? `<span>Max: <strong>${escapeHtml(altitude)}</strong></span>` : '',
              diffLabel ? `<span>Level: <strong>${escapeHtml(diffLabel)}</strong></span>` : '',
              duration ? `<span>Duration: <strong>${escapeHtml(duration)}</strong></span>` : '',
            ].filter(Boolean);

            return `<article class="trip-card act-trip-card">
              <img class="trip-card-bg" src="${escapeAttr(img)}" alt="${escapeAttr(alt)}" loading="lazy">
              <div class="trip-card-scrim" aria-hidden="true"></div>
              <div class="trip-card-top">
                <span class="trip-card-pill-light">${clockSvg}<span>${escapeHtml(duration)}</span></span>
              </div>
              <div class="trip-card-drawer" aria-hidden="true">
                <div class="drawer-content-stack">
                  <div class="drawer-header">
                    <div>
                      <div class="drawer-title">${escapeHtml(name)}</div>
                      <div class="drawer-sub">${escapeHtml(region)}</div>
                    </div>
                    <button type="button" class="drawer-close-btn" aria-label="Close trip details">${closeSvg}</button>
                  </div>
                  ${tags.length ? `<div class="drawer-tags">${tags.map((t: string) => `<span class="drawer-tag-pill">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
                  ${statsParts.length ? `<div class="drawer-stats">${statsParts.join('<span>•</span>')}</div>` : ''}
                  <p class="drawer-summary">${escapeHtml(summary)}</p>
                </div>
                <div class="drawer-footer-row">
                  <span class="drawer-trust-note">✓ ${escapeHtml(badge)}</span>
                  <a href="${escapeAttr(url)}" class="drawer-itinerary-link">${escapeHtml(detailsLinkLabel)}</a>
                </div>
              </div>
              <div class="trip-card-body">
                <div class="trip-card-subregion">${pinSvg}<span>${escapeHtml(region)}</span></div>
                <h3 class="trip-card-title"><a href="${escapeAttr(url)}" class="card-link-title">${escapeHtml(name)}</a></h3>
                <div class="trip-card-rating">
                  <span class="trip-stars">${starSvg.repeat(5)}</span>
                  <span>${escapeHtml(ratingText)}</span>
                </div>
                <button type="button" class="trip-details-trigger" aria-expanded="false">
                  <span class="trigger-label">Trip highlights &amp; details</span>
                  <span class="trip-plus-circle">${plusSvg}</span>
                </button>
                <div class="trip-card-footer">
                  <div class="trip-price-wrap">
                    <span class="trip-price-label">Starting from</span>
                    <span class="trip-price-value">${escapeHtml(price)}</span>
                  </div>
                  <button type="button" class="trip-card-cta open-inquiry-btn" data-trek-title="${escapeAttr(name)}">${escapeHtml(ctaLabel)}</button>
                </div>
              </div>
            </article>`;
          })
          .join('\n');

        const dotsHtml =
          showProgressDots && categories.length > 0
            ? `<div class="act-progress-bar-wrapper">${categories
                .map((_: unknown, idx: number) => `<span class="act-progress-dot${idx === 0 ? ' active' : ''}"></span>`)
                .join('')}</div>`
            : '';

        const cmsCategoriesData: Record<string, Array<Record<string, unknown>>> = {};
        categories.forEach((cat: any, idx: number) => {
          const catKey = String(cat?.key || `cat-${idx + 1}`).trim();
          const catPkgs = Array.isArray(cat?.packages) ? cat.packages : [];
          cmsCategoriesData[catKey] = catPkgs.map((pkg: any) => {
            const name = String(pkg?.name || pkg?.title || '').trim();
            return {
              name,
              region: String(pkg?.region || pkg?.subregion || '').trim(),
              duration: String(pkg?.duration || '').trim(),
              price: String(pkg?.price || '').trim(),
              altitude: String(pkg?.altitude || '').trim(),
              difficulty: String(pkg?.difficulty || 'moderate').trim(),
              summary: String(pkg?.summary || '').trim(),
              url: String(pkg?.url || 'nepal-trekking-packages').trim(),
              image: resolveAssetUrl(String(pkg?.imageUrl || pkg?.image || ''), rootPrefix, 'images/hero-himalayas.jpg'),
              alt: String(pkg?.imageAlt || name || 'Himalayan Package'),
              tags: Array.isArray(pkg?.tags) ? pkg.tags.filter((t: unknown) => typeof t === 'string' && t.trim()) : [],
              rating: String(pkg?.rating || '5.0').trim(),
              reviews: Number(pkg?.reviews) || 0,
              badge: String(pkg?.badge || 'Licensed Local Operator').trim(),
              ctaLabel: String(pkg?.ctaLabel || 'Inquire Now').trim(),
              detailsLinkLabel: String(pkg?.detailsLinkLabel || 'View Details →').trim(),
            };
          });
        });
        const cmsCategoriesJson = JSON.stringify(cmsCategoriesData).replace(/</g, '\\u003c');

        const sectionId =
          section.sectionKey === 'activity-packages' || section.sectionKey === 'activity_packages'
            ? 'activity-packages'
            : `section-${section.sectionKey}`;

        return `<section id="${escapeAttr(sectionId)}" class="activity-packages-section">
          <div class="container">
            <div class="text-center">
              <h2 class="act-title-main">${h2Inner}</h2>
              ${section.subheading ? `<p class="act-subtitle-text">${escapeHtml(section.subheading)}</p>` : ''}
            </div>
            <div class="act-panel-layout">
              <div class="act-category-sidebar">
                ${sidebarHtml}
              </div>
              <div>
                <div id="act-packages-grid" class="act-packages-grid" data-cms-rendered="true">
                  ${cardsHtml}
                </div>
                ${dotsHtml}
              </div>
            </div>
            <script type="application/json" id="act-packages-cms-data">${cmsCategoriesJson}</script>
          </div>
        </section>`;
      }

      if (section.blockType === 'feature_grid' && data.layoutStyle === 'home_peak_climbing_showcase') {
        const headingPrefix = typeof data.headingPrefix === 'string' ? data.headingPrefix.trim() : '';
        const headingHighlight = typeof data.headingHighlight === 'string' ? data.headingHighlight.trim() : '';
        const headingSuffix = typeof data.headingSuffix === 'string' ? data.headingSuffix.trim() : '';
        const h2Inner =
          headingPrefix || headingHighlight || headingSuffix
            ? [
                headingPrefix ? escapeHtml(headingPrefix) : '',
                headingHighlight ? `<span class="badge-emerald-highlight">${escapeHtml(headingHighlight)}</span>` : '',
                headingSuffix ? escapeHtml(headingSuffix) : '',
              ]
                .filter(Boolean)
                .join(' ')
            : escapeHtml(section.heading || 'Nepal Peak Climbing & Himalayan Expeditions');

        const cards = Array.isArray(data.cards) ? data.cards : [];
        const showArrows = data.showCarouselArrows !== false;
        const showDots = data.showCarouselDots !== false;
        const bottomCtaLabel = typeof data.bottomCtaLabel === 'string' ? data.bottomCtaLabel.trim() : '';
        const bottomCtaUrl =
          typeof data.bottomCtaUrl === 'string' && data.bottomCtaUrl.trim()
            ? data.bottomCtaUrl.trim()
            : `${rootPrefix}peak-climbing-nepal`;

        const starSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
        const clockSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
        const pinSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
        const checkSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"><polyline points="20 6 9 17 4 12"/></svg>';
        const plusSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
        const closeSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

        const peakCardsHtml = cards
          .map((card: any) => {
            const title = String(card?.title || '').trim();
            const subregion = String(card?.subregion || '').trim();
            const duration = String(card?.duration || '').trim();
            const img = resolveAssetUrl(String(card?.imageUrl || ''), rootPrefix, 'images/hero-himalayas.jpg');
            const alt = String(card?.imageAlt || title || 'Peak Climbing Expedition');
            const ratingText = String(card?.ratingText || '5.0 · Verified').trim();
            const starCount = Math.max(1, Math.min(5, Math.round(Number(card?.starCount) || 5)));
            const priceLabel = String(card?.priceLabel || 'Starting from').trim();
            const priceValue = String(card?.priceValue || '').trim();
            const ctaLabel = String(card?.ctaLabel || 'Inquire Now').trim();
            const inquiryTitle = String(card?.inquiryTitle || title).trim();
            const href = String(card?.href || 'peak-climbing-nepal').trim();
            const itineraryLinkLabel = String(card?.itineraryLinkLabel || 'Explore Peak Climbing →').trim();
            const maxAltitude = String(card?.maxAltitude || '').trim();
            const difficulty = String(card?.difficulty || '').trim();
            const summary = String(card?.summary || '').trim();
            const trustNote = String(card?.trustNote || '✓ Licensed Local Operator').trim();
            const tags = Array.isArray(card?.tags)
              ? card.tags.filter((t: unknown) => typeof t === 'string' && t.trim())
              : [];
            const highlights = Array.isArray(card?.highlights)
              ? card.highlights.filter((h: unknown) => typeof h === 'string' && h.trim())
              : [];

            const statsParts = [
              maxAltitude ? `<span>Max: <strong>${escapeHtml(maxAltitude)}</strong></span>` : '',
              difficulty ? `<span>Level: <strong>${escapeHtml(difficulty)}</strong></span>` : '',
              duration ? `<span>Duration: <strong>${escapeHtml(duration)}</strong></span>` : '',
            ].filter(Boolean);

            return `<article class="trip-card peak-package-card">
              <img class="trip-card-bg" src="${escapeAttr(img)}" alt="${escapeAttr(alt)}" loading="lazy">
              <div class="trip-card-scrim" aria-hidden="true"></div>
              <div class="trip-card-top">
                <span class="trip-card-pill-light">${clockSvg}<span>${escapeHtml(duration)}</span></span>
              </div>
              <div class="trip-card-drawer" aria-hidden="true">
                <div class="drawer-content-stack">
                  <div class="drawer-header">
                    <div>
                      <div class="drawer-title">${escapeHtml(title)}</div>
                      <div class="drawer-sub">${escapeHtml(subregion)}</div>
                    </div>
                    <button type="button" class="drawer-close-btn" aria-label="Close trip details">${closeSvg}</button>
                  </div>
                  ${tags.length ? `<div class="drawer-tags">${tags.map((t: string) => `<span class="drawer-tag-pill">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
                  ${statsParts.length ? `<div class="drawer-stats">${statsParts.join('<span>•</span>')}</div>` : ''}
                  ${summary ? `<p class="drawer-summary">${escapeHtml(summary)}</p>` : ''}
                  ${highlights.length ? `<div class="drawer-highlights">${highlights.map((h: string) => `<div class="drawer-hl-item">${checkSvg}<span>${escapeHtml(h)}</span></div>`).join('')}</div>` : ''}
                </div>
                <div class="drawer-footer-row">
                  <span class="drawer-trust-note">${escapeHtml(trustNote)}</span>
                  <a href="${escapeAttr(href)}" class="drawer-itinerary-link">${escapeHtml(itineraryLinkLabel)}</a>
                </div>
              </div>
              <div class="trip-card-body">
                <div class="trip-card-subregion">${pinSvg}<span>${escapeHtml(subregion)}</span></div>
                <h3 class="trip-card-title"><a href="${escapeAttr(href)}" class="card-link-title">${escapeHtml(title)}</a></h3>
                <div class="trip-card-rating">
                  <span class="trip-stars">${starSvg.repeat(starCount)}</span>
                  <span>${escapeHtml(ratingText)}</span>
                </div>
                <button type="button" class="trip-details-trigger" aria-expanded="false">
                  <span class="trigger-label">Trip highlights &amp; details</span>
                  <span class="trip-plus-circle">${plusSvg}</span>
                </button>
                <div class="trip-card-footer">
                  <div class="trip-price-wrap">
                    <span class="trip-price-label">${escapeHtml(priceLabel)}</span>
                    <span class="trip-price-value">${escapeHtml(priceValue)}</span>
                  </div>
                  <button type="button" class="trip-card-cta open-inquiry-btn" data-trek-title="${escapeAttr(inquiryTitle)}">${escapeHtml(ctaLabel)}</button>
                </div>
              </div>
            </article>`;
          })
          .join('\n');

        const dotsHtml =
          showDots && cards.length > 1
            ? `<div class="peak-carousel-dots" style="display: flex; justify-content: center; align-items: center; gap: 8px; margin-top: 36px;">${cards
                .map((_: unknown, idx: number) =>
                  idx === 0
                    ? '<span class="carousel-dot active" style="width: 48px; height: 6px; background: #10B981; border-radius: 10px; display: inline-block;"></span>'
                    : '<span class="carousel-dot" style="width: 8px; height: 6px; background: #CBD5E1; border-radius: 50%; display: inline-block;"></span>'
                )
                .join('')}</div>`
            : '';

        const sectionId =
          section.sectionKey === 'peak_climbing' || section.sectionKey === 'peak-climbing'
            ? 'peak-climbing'
            : `section-${section.sectionKey}`;

        return `<section id="${escapeAttr(sectionId)}" class="peak-climbing-section section-padding">
          <div class="container">
            <div class="section-header text-center" style="margin-bottom: 40px;">
              <h2 class="section-title">${h2Inner}</h2>
              ${section.subheading ? `<p class="section-desc">${escapeHtml(section.subheading)}</p>` : ''}
            </div>
            <div class="peak-carousel-wrapper">
              ${showArrows ? `<button id="peak-prev-btn" class="peak-carousel-arrow arrow-left" aria-label="Previous Peak Package"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg></button>` : ''}
              <div id="peak-carousel-container" class="peak-carousel-track-scroll">
                ${peakCardsHtml}
              </div>
              ${showArrows ? `<button id="peak-next-btn" class="peak-carousel-arrow arrow-right" aria-label="Next Peak Package"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></button>` : ''}
            </div>
            ${dotsHtml}
            ${bottomCtaLabel ? `<div class="section-cta-link-row"><a href="${escapeAttr(bottomCtaUrl)}" class="btn-section-outline">${escapeHtml(bottomCtaLabel)}</a></div>` : ''}
          </div>
        </section>`;
      }

      if (section.blockType === 'feature_grid' && data.layoutStyle === 'home_popular_treks_showcase') {
        const regionTabs = Array.isArray(data.regionTabs) && data.regionTabs.length > 0
          ? data.regionTabs
          : [
              { key: 'all', label: 'All Treks' },
              { key: 'everest', label: 'Everest' },
              { key: 'annapurna', label: 'Annapurna' },
              { key: 'langtang', label: 'Langtang' },
              { key: 'manaslu', label: 'Manaslu' },
              { key: 'dhaulagiri', label: 'Dhaulagiri' },
            ];
        const cards = Array.isArray(data.cards) ? data.cards : [];
        const bottomCtaLabel = typeof data.bottomCtaLabel === 'string' ? data.bottomCtaLabel.trim() : '';
        const bottomCtaUrl =
          typeof data.bottomCtaUrl === 'string' && data.bottomCtaUrl.trim()
            ? data.bottomCtaUrl.trim()
            : `${rootPrefix}nepal-trekking-packages`;

        const pillsHtml = regionTabs
          .map(
            (t: any, idx: number) =>
              `<button class="dest-pill-btn${idx === 0 ? ' active' : ''}" data-region="${escapeAttr(t?.key || 'all')}">${escapeHtml(t?.label || 'All Treks')}</button>`
          )
          .join('\n');

        const clockSvg =
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
        const pinSvg =
          '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
        const starSvg =
          '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
        const plusSvg =
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
        const closeSvg =
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

        const cardsHtml = cards
          .map((card: any) => {
            const title = String(card?.title || '').trim();
            const slug = String(card?.slug || '').replace(/^\/+|treks\//gi, '').trim();
            const href = slug ? `${rootPrefix}treks/${slug}` : `${rootPrefix}nepal-trekking-packages`;
            const img = resolveAssetUrl(String(card?.imageUrl || ''), rootPrefix, 'images/hero-himalayas.jpg');
            const alt = String(card?.imageAlt || title || 'Nepal Trekking Package');
            const durationDays = Number(card?.durationDays) || 12;
            const durationLabel = `${durationDays} ${durationDays === 1 ? 'Day' : 'Days'}`;
            const subregion = String(card?.subregion || 'Nepal Himalaya');
            const regionKey = String(card?.region || 'everest');
            const maxAlt = Number(card?.maxAltitudeM) || 4500;
            const difficultyRaw = String(card?.difficulty || 'Moderate').replace(/-/g, ' ');
            const difficultyLabel = difficultyRaw.charAt(0).toUpperCase() + difficultyRaw.slice(1);
            const priceNum = Number(card?.basePriceUSD) || 0;
            const priceFormatted = priceNum > 0 ? `$${priceNum.toLocaleString('en-US')}` : 'Custom';
            const ratingScore = String(card?.ratingScore || '5.0');
            const reviews = Number(card?.reviews) || 0;
            const tags = Array.isArray(card?.tags)
              ? card.tags.filter((t: unknown) => typeof t === 'string' && t.trim())
              : [];
            const summary = String(card?.summary || '');
            const trustNote = String(card?.trustNote || 'Licensed Local Operator');
            const itineraryLabel = String(card?.itineraryLabel || 'View Itinerary →');
            const ctaLabel = String(card?.ctaLabel || 'Inquire Now');

            return `<article class="trip-card" data-region="${escapeAttr(regionKey)}">
              <img class="trip-card-bg" src="${escapeAttr(img)}" alt="${escapeAttr(alt)}" loading="lazy">
              <div class="trip-card-scrim" aria-hidden="true"></div>
              <div class="trip-card-top">
                <span class="trip-card-pill-light">${clockSvg}<span>${escapeHtml(durationLabel)}</span></span>
              </div>
              <div class="trip-card-drawer" aria-hidden="true">
                <div class="drawer-content-stack">
                  <div class="drawer-header">
                    <div>
                      <div class="drawer-title">${escapeHtml(title)}</div>
                      <div class="drawer-sub">${escapeHtml(subregion)}</div>
                    </div>
                    <button type="button" class="drawer-close-btn" aria-label="Close trip details">${closeSvg}</button>
                  </div>
                  ${tags.length ? `<div class="drawer-tags">${tags.map((t: string) => `<span class="drawer-tag-pill">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
                  <div class="drawer-stats">
                    <span>Max: <strong>${escapeHtml(maxAlt.toLocaleString('en-US'))} m</strong></span><span>•</span><span>Level: <strong>${escapeHtml(difficultyLabel)}</strong></span><span>•</span><span>Duration: <strong>${escapeHtml(durationLabel)}</strong></span>
                  </div>
                  <p class="drawer-summary">${escapeHtml(summary)}</p>
                </div>
                <div class="drawer-footer-row">
                  <span class="drawer-trust-note">✓ ${escapeHtml(trustNote)}</span>
                  <a href="${escapeAttr(href)}" class="drawer-itinerary-link">${escapeHtml(itineraryLabel)}</a>
                </div>
              </div>
              <div class="trip-card-body">
                <div class="trip-card-subregion">${pinSvg}<span>${escapeHtml(subregion)}</span></div>
                <h3 class="trip-card-title"><a href="${escapeAttr(href)}" class="card-link-title">${escapeHtml(title)}</a></h3>
                <div class="trip-card-rating">
                  <span class="trip-stars">${starSvg.repeat(5)}</span>
                  <span>${escapeHtml(ratingScore)} · ${reviews} reviews</span>
                </div>
                <button type="button" class="trip-details-trigger" aria-expanded="false">
                  <span class="trigger-label">Trip highlights &amp; details</span>
                  <span class="trip-plus-circle">${plusSvg}</span>
                </button>
                <div class="trip-card-footer">
                  <div class="trip-price-wrap">
                    <span class="trip-price-label">Starting from</span>
                    <span class="trip-price-value">${escapeHtml(priceFormatted)}</span>
                  </div>
                  <button type="button" class="trip-card-cta open-inquiry-btn" data-trek-title="${escapeAttr(title)}">${escapeHtml(ctaLabel)}</button>
                </div>
              </div>
            </article>`;
          })
          .join('\n');

        const cmsPopularTreksData = cards.map((card: any, idx: number) => {
          const title = String(card?.title || '').trim();
          const slug = String(card?.slug || '').replace(/^\/+|treks\//gi, '').trim();
          const href = slug ? `${rootPrefix}treks/${slug}` : `${rootPrefix}nepal-trekking-packages`;
          return {
            id: slug || `popular-trek-${idx + 1}`,
            slug,
            url: href,
            title,
            region: String(card?.region || 'everest'),
            subregion: String(card?.subregion || 'Nepal Himalaya'),
            durationDays: Number(card?.durationDays) || 12,
            difficulty: String(card?.difficulty || 'moderate'),
            maxAltitudeM: Number(card?.maxAltitudeM) || 4500,
            basePriceUSD: Number(card?.basePriceUSD) || 0,
            summary: String(card?.summary || ''),
            bestSeason: Array.isArray(card?.bestSeason) && card.bestSeason.length > 0 ? card.bestSeason : ['spring', 'autumn'],
            image: resolveAssetUrl(String(card?.imageUrl || ''), rootPrefix, 'images/hero-himalayas.jpg'),
            alt: String(card?.imageAlt || title || 'Nepal Trekking Package'),
            tags: Array.isArray(card?.tags) ? card.tags.filter((t: unknown) => typeof t === 'string' && t.trim()) : [],
            rating: String(card?.ratingScore || '5.0'),
            reviews: Number(card?.reviews) || 0,
            badge: String(card?.trustNote || 'Licensed Local Operator'),
            itineraryLabel: String(card?.itineraryLabel || 'View Itinerary →'),
            ctaLabel: String(card?.ctaLabel || 'Inquire Now'),
          };
        });
        const cmsPopularTreksJson = JSON.stringify(cmsPopularTreksData).replace(/</g, '\\u003c');

        return `<section id="popular-treks" class="section-padding">
          <div class="container">
            <div class="section-header text-center" style="margin-bottom: 12px;">
              <h2 class="section-title" style="font-weight: 800; color: #0F172A;">${escapeHtml(section.heading || 'Explore Nepal Trekking Regions & Routes')}</h2>
              ${section.subheading ? `<p class="section-desc" style="max-width: 680px; margin: 12px auto 0 auto; color: #64748B;">${escapeHtml(section.subheading)}</p>` : ''}
            </div>
            <div class="text-center" style="margin-bottom: 40px;">
              <div class="dest-pill-nav">${pillsHtml}</div>
            </div>
            <div id="treks-grid-container" class="grid grid-3" data-cms-rendered="true">
              ${cardsHtml}
            </div>
            ${bottomCtaLabel ? `<div class="section-cta-link-row"><a href="${escapeAttr(bottomCtaUrl)}" class="btn-section-outline">${escapeHtml(bottomCtaLabel)}</a></div>` : ''}
            <script type="application/json" id="popular-treks-cms-data">${cmsPopularTreksJson}</script>
          </div>
        </section>`;
      }

      if (section.blockType === 'feature_grid' && data.layoutStyle === 'home_tour_packages_showcase') {
        const headingPrefix = typeof data.headingPrefix === 'string' ? data.headingPrefix.trim() : '';
        const headingHighlight = typeof data.headingHighlight === 'string' ? data.headingHighlight.trim() : '';
        const headingSuffix = typeof data.headingSuffix === 'string' ? data.headingSuffix.trim() : '';
        const h2Inner =
          headingPrefix || headingHighlight || headingSuffix
            ? [
                headingPrefix ? escapeHtml(headingPrefix) : '',
                headingHighlight ? `<span class="badge-emerald-highlight">${escapeHtml(headingHighlight)}</span>` : '',
                headingSuffix ? escapeHtml(headingSuffix) : '',
              ]
                .filter(Boolean)
                .join(' ')
            : escapeHtml(section.heading || 'Best Tour Packages in Nepal');

        const cards = Array.isArray(data.cards) ? data.cards : [];
        const showArrows = data.showCarouselArrows !== false;
        const showDots = data.showPaginationDots !== false;
        const bottomCtaLabel = typeof data.bottomCtaLabel === 'string' ? data.bottomCtaLabel.trim() : '';
        const bottomCtaUrl =
          typeof data.bottomCtaUrl === 'string' && data.bottomCtaUrl.trim()
            ? data.bottomCtaUrl.trim()
            : `${rootPrefix}nepal-tour-packages`;

        const starSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
        const clockSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
        const pinSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
        const checkSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"><polyline points="20 6 9 17 4 12"/></svg>';
        const plusSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
        const closeSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

        const tourCardsHtml = cards
          .map((card: any) => {
            const title = String(card?.title || '').trim();
            const subregion = String(card?.subregion || '').trim();
            const duration = String(card?.duration || '').trim();
            const img = resolveAssetUrl(String(card?.imageUrl || ''), rootPrefix, 'images/hero-himalayas.jpg');
            const alt = String(card?.imageAlt || title || 'Nepal Tour Package');
            const ratingText = String(card?.ratingText || '5.0 · Verified').trim();
            const ratingScore = Math.max(1, Math.min(5, Math.round(Number(card?.ratingScore) || 5)));
            const priceLabel = String(card?.priceLabel || 'Starting from').trim();
            const priceValue = String(card?.priceValue || '').trim();
            const ctaLabel = String(card?.ctaLabel || 'Inquire Now').trim();
            const detailsTriggerLabel = String(card?.detailsTriggerLabel || 'Trip highlights & details').trim();
            const href = String(card?.href || 'nepal-tour-packages').trim();
            const itineraryLinkLabel = String(card?.itineraryLinkLabel || 'View Tour Itinerary →').trim();
            const location = String(card?.location || subregion).trim();
            const level = String(card?.level || 'Easy').trim();
            const summary = String(card?.summary || '').trim();
            const trustNote = String(card?.trustNote || '✓ Curated Local Tour').trim();
            const tags = Array.isArray(card?.tags)
              ? card.tags.filter((t: unknown) => typeof t === 'string' && t.trim())
              : [];
            const highlights = Array.isArray(card?.highlights)
              ? card.highlights.filter((h: unknown) => typeof h === 'string' && h.trim())
              : [];

            return `<article class="trip-card peak-package-card">
              <img class="trip-card-bg" src="${escapeAttr(img)}" alt="${escapeAttr(alt)}" loading="lazy">
              <div class="trip-card-scrim" aria-hidden="true"></div>
              <div class="trip-card-top">
                <span class="trip-card-pill-light">${clockSvg}<span>${escapeHtml(duration)}</span></span>
              </div>
              <div class="trip-card-drawer" aria-hidden="true">
                <div class="drawer-content-stack">
                  <div class="drawer-header">
                    <div>
                      <div class="drawer-title">${escapeHtml(title)}</div>
                      <div class="drawer-sub">${escapeHtml(subregion)}</div>
                    </div>
                    <button type="button" class="drawer-close-btn" aria-label="Close trip details">${closeSvg}</button>
                  </div>
                  ${tags.length > 0 ? `<div class="drawer-tags">${tags.map((t: string) => `<span class="drawer-tag-pill">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
                  <div class="drawer-stats">
                    <span>Location: <strong>${escapeHtml(location)}</strong></span><span>•</span><span>Level: <strong>${escapeHtml(level)}</strong></span><span>•</span><span>Duration: <strong>${escapeHtml(duration)}</strong></span>
                  </div>
                  ${summary ? `<p class="drawer-summary">${escapeHtml(summary)}</p>` : ''}
                  ${highlights.length > 0 ? `<div class="drawer-highlights">${highlights.map((h: string) => `<div class="drawer-hl-item">${checkSvg}<span>${escapeHtml(h)}</span></div>`).join('')}</div>` : ''}
                </div>
                <div class="drawer-footer-row">
                  <span class="drawer-trust-note">${escapeHtml(trustNote)}</span>
                  <a href="${escapeAttr(href)}" class="drawer-itinerary-link">${escapeHtml(itineraryLinkLabel)}</a>
                </div>
              </div>
              <div class="trip-card-body">
                <div class="trip-card-subregion">${pinSvg}<span>${escapeHtml(subregion)}</span></div>
                <h3 class="trip-card-title"><a href="${escapeAttr(href)}" class="card-link-title">${escapeHtml(title)}</a></h3>
                <div class="trip-card-rating">
                  <span class="trip-stars">${starSvg.repeat(ratingScore)}</span>
                  <span>${escapeHtml(ratingText)}</span>
                </div>
                <button type="button" class="trip-details-trigger" aria-expanded="false">
                  <span class="trigger-label">${escapeHtml(detailsTriggerLabel)}</span>
                  <span class="trip-plus-circle">${plusSvg}</span>
                </button>
                <div class="trip-card-footer">
                  <div class="trip-price-wrap">
                    <span class="trip-price-label">${escapeHtml(priceLabel)}</span>
                    <span class="trip-price-value">${escapeHtml(priceValue)}</span>
                  </div>
                  <button type="button" class="trip-card-cta open-inquiry-btn" data-trek-title="${escapeAttr(title)}">${escapeHtml(ctaLabel)}</button>
                </div>
              </div>
            </article>`;
          })
          .join('\n');

        const dotsHtml =
          showDots && cards.length > 1
            ? `<div class="tour-carousel-dots" style="display: flex; justify-content: center; align-items: center; gap: 8px; margin-top: 36px;">${cards
                .map((_: unknown, idx: number) =>
                  idx === 0
                    ? '<span class="tour-carousel-dot active" style="width: 48px; height: 6px; background: #10B981; border-radius: 10px; display: inline-block;"></span>'
                    : '<span class="tour-carousel-dot" style="width: 8px; height: 6px; background: #CBD5E1; border-radius: 50%; display: inline-block;"></span>'
                )
                .join('')}</div>`
            : '';

        const sectionId =
          section.sectionKey === 'tour-packages' || section.sectionKey === 'tour_packages'
            ? 'tour-packages'
            : `section-${section.sectionKey}`;

        return `<section id="${escapeAttr(sectionId)}" class="peak-climbing-section section-padding">
          <div class="container">
            <div class="section-header text-center" style="margin-bottom: 40px;">
              <h2 class="section-title">${h2Inner}</h2>
              ${section.subheading ? `<p class="section-desc">${escapeHtml(section.subheading)}</p>` : ''}
            </div>
            <div class="peak-carousel-wrapper">
              ${showArrows ? `<button id="tour-prev-btn" class="peak-carousel-arrow arrow-left" aria-label="Previous Tour Package"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg></button>` : ''}
              <div id="tour-carousel-container" class="peak-carousel-track-scroll">
                ${tourCardsHtml}
              </div>
              ${showArrows ? `<button id="tour-next-btn" class="peak-carousel-arrow arrow-right" aria-label="Next Tour Package"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></button>` : ''}
            </div>
            ${dotsHtml}
            ${bottomCtaLabel ? `<div class="section-cta-link-row"><a href="${escapeAttr(bottomCtaUrl)}" class="btn-section-outline">${escapeHtml(bottomCtaLabel)}</a></div>` : ''}
          </div>
        </section>`;
      }

      if (section.blockType === 'feature_grid' && data.layoutStyle === 'home_resources_showcase') {
        const badge = typeof data.badge === 'string' ? data.badge.trim() : 'RESOURCES';
        const titleLead = typeof data.titleLead === 'string' ? data.titleLead.trim() : '';
        const titleHighlight = typeof data.titleHighlight === 'string' ? data.titleHighlight.trim() : '';
        const h2Inner =
          titleLead || titleHighlight
            ? `${escapeHtml(titleLead)}${titleHighlight ? ` <span class="highlight-emerald">${escapeHtml(titleHighlight)}</span>` : ''}`
            : escapeHtml(section.heading || 'Nepal Trekking Guides & Travel Resources');

        const tabLabelsRaw = (data.tabLabels && typeof data.tabLabels === 'object' ? data.tabLabels : {}) as Record<string, any>;
        const videosLabel = String(tabLabelsRaw.videos || 'Videos').trim();
        const blogsLabel = String(tabLabelsRaw.blogs || 'Blogs').trim();
        const checklistsLabel = String(tabLabelsRaw.checklists || 'Checklists').trim();
        const defaultTabRaw = String(data.defaultTab || 'videos').toLowerCase();
        const defaultTab = defaultTabRaw === 'blogs' || defaultTabRaw === 'checklists' ? defaultTabRaw : 'videos';

        const videos = Array.isArray(data.videos) ? data.videos : [];
        const videosExploreLabel = String(data.videosExploreLabel || 'Explore more').trim();
        const videosExploreUrl = String(data.videosExploreUrl || 'https://www.youtube.com/@namastehikingtrek').trim();
        const videosExploreNewTab = data.videosExploreNewTab !== false;

        const blogsSubtitle = String(data.blogsSubtitle || section.subheading || '').trim();
        const blogsMoreLabel = String(data.blogsMoreLabel || 'Explore more blogs').trim();
        const blogsMoreUrl = String(data.blogsMoreUrl || 'blogs').trim();
        const featuredBlog = (data.featuredBlog && typeof data.featuredBlog === 'object' ? data.featuredBlog : {}) as Record<string, any>;
        const stackBlogs = Array.isArray(data.stackBlogs) ? data.stackBlogs : [];
        const checklists = Array.isArray(data.checklists) ? data.checklists : [];

        const bgUrlRaw = typeof data.backgroundImageUrl === 'string' ? data.backgroundImageUrl.trim() : '';
        const bgStyleAttr =
          bgUrlRaw && bgUrlRaw !== 'images/himalayan-bg.jpg'
            ? ` style="background-image: linear-gradient(to bottom, rgba(241, 245, 249, 0.92) 0%, rgba(241, 245, 249, 0.88) 50%, rgba(241, 245, 249, 0.94) 100%), url('${escapeAttr(resolveAssetUrl(bgUrlRaw, rootPrefix, 'images/himalayan-bg.jpg'))}');"`
            : '';

        const videoCardsHtml = videos
          .map((vid: any, idx: number) => {
            const title = String(vid?.title || '').trim();
            const thumb = resolveAssetUrl(String(vid?.thumbnailUrl || vid?.imageUrl || ''), rootPrefix, 'images/hero-himalayas.jpg');
            const alt = String(vid?.thumbnailAlt || title || 'Namaste Hiking Trek Video').trim();
            const ytId = String(vid?.youtubeId || '').trim();
            const videoSrc = String(vid?.videoSrc || '').trim();
            const mobileSrc = String(vid?.mobileVideoSrc || '').trim();
            return `<article class="res-video-card" data-video-index="${idx}" data-youtube-id="${escapeAttr(ytId)}" data-video-src="${escapeAttr(videoSrc)}" data-mobile-video-src="${escapeAttr(mobileSrc)}" data-video-title="${escapeAttr(title)}">
                <div class="res-video-preview">
                  <img loading="lazy" width="370" height="230" src="${escapeAttr(thumb)}" alt="${escapeAttr(alt)}" class="res-video-thumb-img">
                  <span class="res-video-scrim" aria-hidden="true"></span>
                  <button type="button" class="res-video-play-btn" aria-label="Play video: ${escapeAttr(title)}">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <polygon points="6 3 20 12 6 21 6 3" />
                    </svg>
                  </button>
                </div>
                <h3 class="res-video-title">${escapeHtml(title)}</h3>
              </article>`;
          })
          .join('\n');

        const checklistsHtml = checklists
          .map((chk: any) => {
            const title = String(chk?.title || '').trim();
            const img = resolveAssetUrl(String(chk?.imageUrl || chk?.img || ''), rootPrefix, 'images/hero-himalayas.jpg');
            const url = String(chk?.url || 'equipment-checklist').trim();
            return `<a href="${escapeAttr(url)}" class="resource-card" style="text-decoration:none; color:inherit;">
              <div class="resource-thumb-wrapper" style="background-image: url('${escapeAttr(img)}');"></div>
              <div class="resource-card-content">
                <h3 class="resource-card-title">${escapeHtml(title)}</h3>
              </div>
            </a>`;
          })
          .join('\n');

        const heroImg = resolveAssetUrl(String(featuredBlog.imageUrl || ''), rootPrefix, 'images/hero-himalayas.jpg');
        const heroTitle = String(featuredBlog.title || 'Best Autumn Treks in Nepal').trim();
        const heroMeta = [featuredBlog.category, featuredBlog.date].filter(Boolean).join(' | ');
        const heroUrl = String(featuredBlog.url || 'blogs').trim();

        const stackBlogsHtml = stackBlogs
          .map((blog: any) => {
            const bTitle = String(blog?.title || '').trim();
            const bImg = resolveAssetUrl(String(blog?.imageUrl || ''), rootPrefix, 'images/hero-himalayas.jpg');
            const bAlt = String(blog?.imageAlt || bTitle).trim();
            const bMeta = [blog?.category, blog?.date].filter(Boolean).join(' | ');
            const bUrl = String(blog?.url || 'blogs').trim();
            return `<a href="${escapeAttr(bUrl)}" class="res-blog-stack-card">
                <div class="res-blog-stack-thumb">
                  <img loading="lazy" src="${escapeAttr(bImg)}" alt="${escapeAttr(bAlt)}">
                </div>
                <div class="res-blog-stack-info">
                  <div class="res-blog-meta">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                    <span>${escapeHtml(bMeta)}</span>
                  </div>
                  <h5 class="res-blog-stack-title">${escapeHtml(bTitle)}</h5>
                </div>
              </a>`;
          })
          .join('\n');

        const sectionId =
          section.sectionKey === 'resources-section' || section.sectionKey === 'resources_section'
            ? 'resources-section'
            : `section-${section.sectionKey}`;

        return `<section id="${escapeAttr(sectionId)}" class="resources-section"${bgStyleAttr}>
          <div class="container">
            <div class="text-center">
              ${badge ? `<div class="resources-badge-pill">${escapeHtml(badge)}</div>` : ''}
              <h2 class="resources-title-main">${h2Inner}</h2>
            </div>
            <div class="resources-tabs-container">
              <div class="resources-tab-bar">
                <button class="res-tab-btn${defaultTab === 'videos' ? ' active' : ''}" data-res-cat="videos">${escapeHtml(videosLabel)}</button>
                <button class="res-tab-btn${defaultTab === 'blogs' ? ' active' : ''}" data-res-cat="blogs">${escapeHtml(blogsLabel)}</button>
                <button class="res-tab-btn${defaultTab === 'checklists' ? ' active' : ''}" data-res-cat="checklists">${escapeHtml(checklistsLabel)}</button>
              </div>
            </div>
            <div id="res-videos-showcase" class="res-videos-showcase"${defaultTab === 'videos' ? '' : ' style="display: none;"'}>
              <div class="res-videos-carousel-wrap">
                <button type="button" class="res-videos-nav res-videos-prev" id="res-videos-prev" aria-label="Previous videos">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
                </button>
                <div class="res-videos-track" id="res-videos-track" role="region" aria-label="Namaste Hiking Trek videos">
                  ${videoCardsHtml}
                </div>
                <button type="button" class="res-videos-nav res-videos-next" id="res-videos-next" aria-label="Next videos">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
              </div>
              ${videosExploreLabel ? `<div class="res-videos-footer"><a href="${escapeAttr(videosExploreUrl)}"${videosExploreNewTab ? ' target="_blank" rel="noopener noreferrer"' : ''} class="res-videos-explore-btn"><span>${escapeHtml(videosExploreLabel)}</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2" /><path d="m9 8 6 4-6 4Z" /></svg></a></div>` : ''}
            </div>
            <div class="resources-grid" data-cms-checklists="true" style="display: ${defaultTab === 'checklists' ? 'grid' : 'none'};">${checklistsHtml}</div>
            <div id="res-blogs-showcase" class="res-blogs-showcase"${defaultTab === 'blogs' ? '' : ' style="display: none;"'}>
              <div class="res-blogs-header">
                <div class="res-blogs-header-text">
                  ${blogsSubtitle ? `<p class="res-blogs-subtitle">${escapeHtml(blogsSubtitle)}</p>` : ''}
                </div>
                ${blogsMoreLabel ? `<div class="res-blogs-header-cta"><a href="${escapeAttr(blogsMoreUrl)}" class="res-blogs-more-btn"><span>${escapeHtml(blogsMoreLabel)}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17l9.2-9.2M17 17V7H7"/></svg></a></div>` : ''}
              </div>
              <div class="res-blogs-bento">
                <a href="${escapeAttr(heroUrl)}" class="res-blog-hero-card">
                  <div class="res-blog-hero-img-wrap">
                    <img loading="lazy" src="${escapeAttr(heroImg)}" alt="${escapeAttr(String(featuredBlog.imageAlt || heroTitle))}">
                    <div class="res-blog-hero-overlay"></div>
                  </div>
                  <div class="res-blog-hero-content">
                    <div class="res-blog-meta">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                      <span>${escapeHtml(heroMeta)}</span>
                    </div>
                    <h4 class="res-blog-hero-title">${escapeHtml(heroTitle)}</h4>
                  </div>
                </a>
                <div class="res-blog-stack">
                  ${stackBlogsHtml}
                </div>
              </div>
            </div>
          </div>
        </section>`;
      }

      if (section.blockType === 'feature_grid' && data.layoutStyle === 'home_trust_safety') {
        const photoCard = (data.photoCard && typeof data.photoCard === 'object' ? data.photoCard : {}) as Record<string, any>;
        const photoUrl = resolveAssetUrl(String(photoCard.imageUrl || ''), rootPrefix, 'images/namaste-kathmandu-office.jpg');
        const photoAlt = String(photoCard.imageAlt || 'Namaste Hiking Trek Pvt. Ltd. licensed local office in Kathmandu, Nepal').trim();
        const cornerHref = String(photoCard.cornerHref || 'why-us').trim();
        const cornerAriaLabel = String(photoCard.cornerAriaLabel || 'Discover why trekkers choose Namaste Hiking Trek').trim();
        const photoStats = Array.isArray(photoCard.stats) ? photoCard.stats : [];

        const headingLine1 = typeof data.headingLine1 === 'string' ? data.headingLine1.trim() : '';
        const headingLine2Prefix = typeof data.headingLine2Prefix === 'string' ? data.headingLine2Prefix.trim() : '';
        const headingHighlight = typeof data.headingHighlight === 'string' ? data.headingHighlight.trim() : '';
        const h2Inner =
          headingLine1 || headingLine2Prefix || headingHighlight
            ? `${headingLine1 ? `${escapeHtml(headingLine1)}<br>` : ''}${headingLine2Prefix ? `${escapeHtml(headingLine2Prefix)} ` : ''}${headingHighlight ? `<span class="why-namaste-highlight">${escapeHtml(headingHighlight)}</span>` : ''}`
            : escapeHtml(section.heading || 'Why Choose Namaste Hiking Trek?');

        const getTrustPointIconSvg = (icon: unknown): string => {
          switch (String(icon || '').toLowerCase()) {
            case 'users':
              return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>';
            case 'medical':
              return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="15" rx="3" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M12 10v6" /><path d="M9 13h6" /></svg>';
            case 'thumbs-up':
              return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v12" /><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z" /></svg>';
            case 'star':
              return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>';
            case 'leaf':
              return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" /></svg>';
            case 'calendar-check':
              return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><line x1="16" x2="16" y1="2" y2="6" /><line x1="8" x2="8" y1="2" y2="6" /><line x1="3" x2="21" y1="10" y2="10" /><path d="m9 16 2 2 4-4" /></svg>';
            case 'headphones':
              return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6" /><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" /></svg>';
            case 'shield-check':
            default:
              return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>';
          }
        };

        const statsHtml = photoStats
          .map((st: any, idx: number) => `${idx > 0 ? '<div class="why-namaste-stat-divider" aria-hidden="true"></div>' : ''}<div class="why-namaste-stat"><span class="why-namaste-stat-num">${escapeHtml(st?.value || '')}</span><span class="why-namaste-stat-label">${escapeHtml(st?.label || '')}</span></div>`)
          .join('\n');

        const points = Array.isArray(data.points) ? data.points : [];
        const pointsHtml = points
          .map((pt: any) => {
            const pTitle = String(pt?.title || '').trim();
            const pDesc = String(pt?.description || '').trim();
            const pLinkLabel = String(pt?.linkLabel || 'Learn more').trim();
            const isInquiry = pt?.actionType === 'inquiry';
            const pHref = String(pt?.linkUrl || 'why-us').trim();
            const pInquiryTitle = String(pt?.inquiryTitle || pTitle).trim();
            const actionEl = isInquiry
              ? `<button type="button" class="why-namaste-point-link open-inquiry-btn" data-trek-title="${escapeAttr(pInquiryTitle)}">${escapeHtml(pLinkLabel)} <span aria-hidden="true">↗</span></button>`
              : `<a href="${escapeAttr(pHref)}" class="why-namaste-point-link">${escapeHtml(pLinkLabel)} <span aria-hidden="true">↗</span></a>`;
            return `<div class="why-namaste-point">
              <div class="why-namaste-point-icon-rail" aria-hidden="true">
                ${getTrustPointIconSvg(pt?.icon)}
                <span class="why-namaste-icon-dash"></span>
              </div>
              <div class="why-namaste-point-body">
                <h3 class="why-namaste-point-title">${escapeHtml(pTitle)}</h3>
                <p class="why-namaste-point-desc">${escapeHtml(pDesc)}</p>
                ${actionEl}
              </div>
            </div>`;
          })
          .join('\n');

        const ctaBar = (data.ctaBar && typeof data.ctaBar === 'object' ? data.ctaBar : {}) as Record<string, any>;
        const ctaLabel = String(ctaBar.ctaLabel || 'Plan Your Himalayan Trek').trim();
        const ctaIsLink = ctaBar.actionType === 'link';
        const ctaUrl = String(ctaBar.ctaUrl || 'custom-plan').trim();
        const ctaInquiryTitle = String(ctaBar.inquiryTitle || ctaLabel).trim();
        const ctaNote = String(ctaBar.note || '').trim();
        const ctaEl = ctaIsLink
          ? `<a href="${escapeAttr(ctaUrl)}" class="why-namaste-cta-btn"><span>${escapeHtml(ctaLabel)}</span><span aria-hidden="true">↗</span></a>`
          : `<button type="button" class="why-namaste-cta-btn open-inquiry-btn" data-trek-title="${escapeAttr(ctaInquiryTitle)}"><span>${escapeHtml(ctaLabel)}</span><span aria-hidden="true">↗</span></button>`;

        const sectionId =
          section.sectionKey === 'trust_safety' || section.sectionKey === 'trust-safety'
            ? 'trust-safety'
            : `section-${section.sectionKey}`;

        return `<section id="${escapeAttr(sectionId)}" class="why-namaste-redesign-section">
          <div class="container">
            <div class="why-namaste-split">
              <div class="why-namaste-visual-col">
                <div class="why-namaste-photo-wrap">
                  <div class="why-namaste-photo-frame">
                    <img src="${escapeAttr(photoUrl)}" alt="${escapeAttr(photoAlt)}" class="why-namaste-photo-img" loading="lazy" decoding="async">
                    <div class="why-namaste-photo-scrim" aria-hidden="true"></div>
                    ${statsHtml ? `<div class="why-namaste-photo-stats">${statsHtml}</div>` : ''}
                  </div>
                  <a href="${escapeAttr(cornerHref)}" class="why-namaste-corner-btn" aria-label="${escapeAttr(cornerAriaLabel)}">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" /></svg>
                  </a>
                </div>
              </div>
              <div class="why-namaste-content-col">
                <div class="why-namaste-header">
                  <h2 class="why-namaste-main-title">${h2Inner}</h2>
                  ${section.subheading ? `<p class="why-namaste-description">${escapeHtml(section.subheading)}</p>` : ''}
                </div>
                <div class="why-namaste-points-grid">
                  ${pointsHtml}
                </div>
                <div class="why-namaste-cta-bar">
                  ${ctaEl}
                  ${ctaNote ? `<p class="why-namaste-cta-note">${escapeHtml(ctaNote)}</p>` : ''}
                </div>
              </div>
            </div>
          </div>
        </section>`;
      }

      if (section.blockType === 'feature_grid' && data.layoutStyle === 'home_reviews_showcase') {
        return renderHomeReviewsShowcaseSection(section, data, rootPrefix);
      }

      if (data.layoutStyle === 'home_team_specialists') {
        const headingLead = typeof data.headingLead === 'string' ? data.headingLead.trim() : '';
        const headingHighlight = typeof data.headingHighlight === 'string' ? data.headingHighlight.trim() : '';
        const headingSuffix = typeof data.headingSuffix === 'string' ? data.headingSuffix.trim() : '';
        const h2Inner =
          headingLead || headingHighlight || headingSuffix
            ? [
                headingLead ? escapeHtml(headingLead) : '',
                headingHighlight ? `<span class="highlight-emerald">${escapeHtml(headingHighlight)}</span>` : '',
                headingSuffix ? escapeHtml(headingSuffix) : '',
              ]
                .filter(Boolean)
                .join(' ')
            : escapeHtml(section.heading || 'Best Himalayan Expedition and Trekking Specialists');

        const members = Array.isArray(data.members)
          ? data.members
          : Array.isArray(data.items)
            ? data.items
            : [];

        const cardsHtml = members
          .map((m: any) => {
            const name = String(m?.name || m?.title || '').trim();
            const role = String(m?.role || m?.badge || '').trim();
            const bio = String(m?.bio || m?.description || '').trim();
            const photoUrl = resolveAssetUrl(
              String(m?.photoUrl || m?.imageUrl || ''),
              rootPrefix,
              'images/team/lal-gurung.avif'
            );
            const rawPos = String(m?.photoPosition || m?.backgroundPosition || 'center 20%').trim();
            const safePos = /^[a-z0-9%\s.-]{1,40}$/i.test(rawPos) ? rawPos : 'center 20%';
            const profileUrl = String(m?.profileUrl || m?.linkUrl || '').trim();
            const profileTitle = String(m?.profileLinkTitle || 'View Full Profile').trim();
            const opensInquiry = m?.opensInquiryModal !== false;
            const guideInquiryName = String(m?.guideInquiryName || name).trim();
            const cardClasses = opensInquiry ? 'team-card open-inquiry-btn' : 'team-card';
            const dataAttr = opensInquiry && guideInquiryName
              ? ` data-guide-name="${escapeAttr(guideInquiryName)}"`
              : '';

            return `<div class="${cardClasses}"${dataAttr} style="background-image: url('${escapeAttr(photoUrl)}'); background-position: ${escapeAttr(safePos)};">
              <div class="team-card-overlay">
                <div class="team-card-bio">${escapeHtml(bio)}</div>
                <div class="team-card-footer">
                  <div class="team-info-row">
                    <div class="team-green-pill"></div>
                    <div class="team-name-role">
                      <h3>${escapeHtml(name)}</h3>
                      <span>${escapeHtml(role)}</span>
                    </div>
                  </div>
                  ${profileUrl ? `<div class="team-social-links"><a href="${escapeAttr(profileUrl)}" class="team-social-icon" title="${escapeAttr(profileTitle)}">→</a></div>` : ''}
                </div>
              </div>
            </div>`;
          })
          .join('\n');

        const dirCta = data.directoryCta && typeof data.directoryCta === 'object' ? (data.directoryCta as Record<string, any>) : null;
        const dirCtaVisible = dirCta ? dirCta.visible !== false : false;
        const dirCtaLabel = dirCta ? String(dirCta.label || '').trim() : '';
        const dirCtaUrl = dirCta ? String(dirCta.url || 'team').trim() : 'team';
        const dirCtaHtml =
          dirCtaVisible && dirCtaLabel
            ? `<div class="text-center" style="margin-top: 32px; margin-bottom: 24px;">
                <a href="${escapeAttr(dirCtaUrl)}" class="btn btn-outline" style="border-radius: 9999px; padding: 10px 26px; font-weight: 700; font-size: 0.9rem; text-decoration: none; border: 1.5px solid #cbd5e1; color: #0f172a; display: inline-flex; align-items: center; gap: 8px;">
                  <span>${escapeHtml(dirCtaLabel)}</span>
                  <span style="color: #059669;">→</span>
                </a>
              </div>`
            : '';

        const sup = data.supportBanner && typeof data.supportBanner === 'object' ? (data.supportBanner as Record<string, any>) : null;
        const supVisible = sup ? sup.visible !== false : false;
        const supAvatarUrl = sup
          ? resolveAssetUrl(String(sup.avatarUrl || ''), rootPrefix, 'images/team/lal-gurung.avif')
          : '';
        const supAvatarAlt = sup ? String(sup.avatarAlt || 'Support specialist').trim() : '';
        const supRawPos = sup ? String(sup.avatarPosition || 'center 20%').trim() : 'center 20%';
        const supSafePos = /^[a-z0-9%\s.-]{1,40}$/i.test(supRawPos) ? supRawPos : 'center 20%';
        const supOnline = sup ? sup.showOnlineBadge !== false : true;
        const supMsg = sup ? String(sup.message || '').trim() : '';
        const supCtaLabel = sup ? String(sup.ctaLabel || 'Chat on WhatsApp').trim() : '';
        const supCtaUrl = sup ? String(sup.ctaUrl || 'https://wa.me/9779849009919').trim() : '';
        const supNewTab = sup ? sup.openInNewTab !== false : true;

        const supportHtml =
          supVisible && (supMsg || supCtaLabel)
            ? `<div class="team-support-banner-wrapper">
                <div class="team-support-pill-card">
                  <div class="support-pill-left">
                    <div class="support-avatar-wrapper">
                      <img loading="lazy" src="${escapeAttr(supAvatarUrl)}" alt="${escapeAttr(supAvatarAlt)}" class="support-avatar-img" style="object-position: ${escapeAttr(supSafePos)}; object-fit: cover;">
                      ${supOnline ? '<div class="support-online-badge"></div>' : ''}
                    </div>
                    <span>${escapeHtml(supMsg)}</span>
                  </div>
                  ${supCtaLabel ? `<a href="${escapeAttr(supCtaUrl)}"${supNewTab ? ' target="_blank" rel="noopener"' : ''} class="btn-support-green" style="text-decoration: none; display: inline-flex; align-items: center; gap: 6px;"><span>${escapeHtml(supCtaLabel)}</span> <span>↗</span></a>` : ''}
                </div>
              </div>`
            : '';

        const sectionId =
          section.sectionKey === 'team-specialists' || section.sectionKey === 'team_specialists'
            ? 'team-specialists'
            : `section-${section.sectionKey}`;

        return `<section id="${escapeAttr(sectionId)}" class="team-specialists-section">
          <div class="container">
            <div class="text-center">
              <h2 class="team-title-main">${h2Inner}</h2>
              ${section.subheading ? `<p class="team-subtitle-text">${escapeHtml(section.subheading)}</p>` : ''}
            </div>
            <div class="team-cards-grid">
              ${cardsHtml}
            </div>
            ${dirCtaHtml}
            ${supportHtml}
          </div>
        </section>`;
      }

      const items = Array.isArray(data.items)
        ? data.items
        : Array.isArray(data.cards)
          ? data.cards
          : Array.isArray(data.members)
            ? data.members
            : [];
      const isTeam = section.blockType === 'team_list';
      const cardsHtml = items
        .map((item: any) => {
          const itemTitle = item?.title || item?.name || '';
          const itemBadge = item?.badge ? `<span style="display:inline-block;font-size:0.74rem;font-weight:700;text-transform:uppercase;color:#047857;background:#ecfdf5;padding:3px 9px;border-radius:999px;margin-bottom:8px;">${escapeHtml(item.badge)}</span>` : '';
          const itemRole = item?.role ? `<div style="font-size: 0.85rem; color: #047857; font-weight: 700; margin-bottom: 6px;">${escapeHtml(item.role)}</div>` : '';
          const itemExp = item?.experience ? `<div style="font-size: 0.8rem; color: #64748b; margin-bottom: 8px;">${escapeHtml(item.experience)}</div>` : '';
          const itemDesc = item?.description || item?.bio || item?.text || '';
          const photoHtml = isTeam && item?.photoUrl
            ? `<img src="${escapeAttr(resolveAssetUrl(item.photoUrl, rootPrefix, ''))}" alt="${escapeAttr(itemTitle)}" loading="lazy" style="width: 72px; height: 72px; border-radius: 50%; object-fit: cover; margin-bottom: 12px;" />`
            : '';
          const linkUrl = item?.profileUrl || item?.linkUrl || '';
          const linkLabel = item?.linkLabel || (isTeam ? 'View Profile →' : 'Learn More →');
          return `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 22px;">
            ${photoHtml}
            ${itemBadge}
            ${itemTitle ? `<h3 style="margin: 0 0 6px; color: var(--color-primary-navy);">${escapeHtml(itemTitle)}</h3>` : ''}
            ${itemRole}
            ${itemExp}
            ${itemDesc ? `<p style="margin: 0; color: #475569; line-height: 1.65;">${escapeHtml(itemDesc)}</p>` : ''}
            ${linkUrl ? `<a href="${escapeAttr(linkUrl)}" style="display:inline-block;margin-top:12px;color:#047857;font-weight:700;font-size:0.88rem;text-decoration:none;">${escapeHtml(linkLabel)}</a>` : ''}
          </div>`;
        })
        .join('\n');
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding">
        <div class="container" style="max-width: 1120px;">
          ${eyebrowHtml}
          ${headingHtml}
          ${subheadingHtml}
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 18px;">
            ${cardsHtml}
          </div>
        </div>
      </section>`;
    }
    case 'comparison_table': {
      const columns = Array.isArray(data.columns) ? data.columns : [];
      const rows = Array.isArray(data.rows) ? data.rows : [];
      const headHtml = columns.map((c: unknown) => `<th style="padding: 12px 14px; text-align: left; border-bottom: 2px solid #cbd5e1; color: var(--color-primary-navy); font-weight: 700;">${escapeHtml(c)}</th>`).join('');
      const bodyHtml = rows
        .map((row: unknown) => {
          const cells = Array.isArray(row) ? row : [];
          return `<tr>${cells.map((cell: unknown) => `<td style="padding: 12px 14px; border-bottom: 1px solid #e2e8f0; color: #334155;">${escapeHtml(cell)}</td>`).join('')}</tr>`;
        })
        .join('\n');
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding">
        <div class="container" style="max-width: 1120px;">
          ${eyebrowHtml}
          ${headingHtml}
          ${subheadingHtml}
          <div style="overflow-x: auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px;">
            <table style="width: 100%; border-collapse: collapse; font-size: 0.94rem;">
              ${headHtml ? `<thead><tr style="background: #f8fafc;">${headHtml}</tr></thead>` : ''}
              <tbody>${bodyHtml}</tbody>
            </table>
          </div>
          ${data.note ? `<p style="margin-top: 12px; font-size: 0.88rem; color: #64748b;">${escapeHtml(data.note)}</p>` : ''}
        </div>
      </section>`;
    }
    case 'checklist_group': {
      const groups = Array.isArray(data.groups) ? data.groups : [];
      const groupsHtml = groups
        .map((g: any) => {
          const gItems = Array.isArray(g?.items) ? g.items : [];
          const listHtml = gItems
            .map((it: any) => {
              const label = typeof it === 'string' ? it : it?.label || '';
              const note = typeof it === 'object' && it?.note ? ` — <span style="color:#64748b;">${escapeHtml(it.note)}</span>` : '';
              return `<li style="padding: 8px 0; border-bottom: 1px dashed #e2e8f0; color: #1e293b;"><strong>✓</strong> ${escapeHtml(label)}${note}</li>`;
            })
            .join('\n');
          return `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 22px;">
            ${g?.title ? `<h3 style="margin: 0 0 6px; color: var(--color-primary-navy);">${escapeHtml(g.title)}</h3>` : ''}
            ${g?.subtitle ? `<p style="margin: 0 0 12px; color: #64748b; font-size: 0.9rem;">${escapeHtml(g.subtitle)}</p>` : ''}
            <ul style="list-style: none; padding: 0; margin: 0;">${listHtml}</ul>
          </div>`;
        })
        .join('\n');
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding">
        <div class="container" style="max-width: 1120px;">
          ${eyebrowHtml}
          ${headingHtml}
          ${subheadingHtml}
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px;">
            ${groupsHtml}
          </div>
        </div>
      </section>`;
    }
    case 'timeline_steps': {
      const steps = Array.isArray(data.steps) ? data.steps : [];
      if (data.layoutStyle === 'home_how_it_works') {
        const getHowItWorksIconSvg = (iconRaw: unknown): string => {
          const icon = String(iconRaw || 'compass').trim().toLowerCase();
          switch (icon) {
            case 'sliders':
              return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" /></svg>';
            case 'file-text':
              return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>';
            case 'users':
              return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>';
            case 'mountain':
              return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 3 4 8 5-5 5 15H2L8 3z" /></svg>';
            case 'map':
              return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" /><line x1="8" y1="2" x2="8" y2="18" /><line x1="16" y1="6" x2="16" y2="22" /></svg>';
            case 'calendar':
              return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>';
            case 'shield-check':
              return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>';
            case 'backpack':
              return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" /><path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /><path d="M8 21v-5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v5" /></svg>';
            case 'plane':
              return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" /></svg>';
            case 'award':
              return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6" /><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" /></svg>';
            case 'heart-handshake':
              return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /><path d="M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66" /></svg>';
            case 'compass':
            default:
              return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" /></svg>';
          }
        };

        const eyebrowText = typeof data.eyebrow === 'string' ? data.eyebrow.trim() : '';
        const titlePrefix = typeof data.titlePrefix === 'string' ? data.titlePrefix.trim() : '';
        const titleHighlight = typeof data.titleHighlight === 'string' ? data.titleHighlight.trim() : '';
        const titleSuffix = typeof data.titleSuffix === 'string' ? data.titleSuffix.trim() : '';
        const h2Inner =
          titlePrefix || titleHighlight || titleSuffix
            ? [
                titlePrefix ? escapeHtml(titlePrefix) : '',
                titleHighlight ? `<span class="badge-emerald-highlight">${escapeHtml(titleHighlight)}</span>` : '',
                titleSuffix ? escapeHtml(titleSuffix) : '',
              ]
                .filter(Boolean)
                .join(' ')
            : escapeHtml(section.heading || 'How does Namaste Hiking Trek Work?');

        const ctaLabel = typeof data.ctaLabel === 'string' ? data.ctaLabel.trim() : '';
        const ctaUrl = typeof data.ctaUrl === 'string' && data.ctaUrl.trim() ? data.ctaUrl.trim() : `${rootPrefix}custom-plan`;
        const inlineLinkHtml = ctaLabel
          ? ` <a href="${escapeAttr(ctaUrl)}" class="how-works-link">${escapeHtml(ctaLabel)}</a>`
          : '';

        const rawVideo = data.videoPreview && typeof data.videoPreview === 'object' ? (data.videoPreview as Record<string, unknown>) : {};
        const showVideo = rawVideo.visible !== false;
        const videoImgUrl = resolveAssetUrl(
          typeof rawVideo.imageUrl === 'string' ? rawVideo.imageUrl : '',
          rootPrefix,
          'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80'
        );
        const videoImgAlt = typeof rawVideo.imageAlt === 'string' && rawVideo.imageAlt.trim() ? rawVideo.imageAlt.trim() : 'How Booking Works Video Preview';
        const videoTooltip = typeof rawVideo.tooltip === 'string' && rawVideo.tooltip.trim() ? rawVideo.tooltip.trim() : 'Watch How Booking Works';
        const videoOpensModal = rawVideo.opensInquiryModal !== false;
        const videoActionUrl = typeof rawVideo.actionUrl === 'string' ? rawVideo.actionUrl.trim() : '';
        const videoInnerHtml = `<div class="video-preview-thumb">
              <img loading="lazy" src="${escapeAttr(videoImgUrl)}" alt="${escapeAttr(videoImgAlt)}">
              <div class="video-play-btn-pulse">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="#FFFFFF">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              </div>
            </div>`;
        const videoPreviewHtml = showVideo
          ? videoOpensModal || !videoActionUrl
            ? `<div class="how-works-video-wrapper${videoOpensModal ? ' open-inquiry-btn' : ''}" title="${escapeAttr(videoTooltip)}">${videoInnerHtml}</div>`
            : `<a href="${escapeAttr(videoActionUrl)}" class="how-works-video-wrapper" title="${escapeAttr(videoTooltip)}">${videoInnerHtml}</a>`
          : '';

        const bgRaw = typeof data.backgroundImageUrl === 'string' ? data.backgroundImageUrl.trim() : '';
        const customBgStyle =
          bgRaw && bgRaw !== 'images/himalayan-bg.jpg'
            ? ` style="background-image: linear-gradient(to bottom, rgba(241, 245, 249, 0.92) 0%, rgba(241, 245, 249, 0.88) 50%, rgba(241, 245, 249, 0.94) 100%), url('${escapeAttr(resolveAssetUrl(bgRaw, rootPrefix, 'images/himalayan-bg.jpg').replace(/'/g, '%27'))}');"`
            : '';

        const cardsHtml = steps
          .map((st: any, idx: number) => {
            const numLabel = idx + 1 < 10 ? `Step 0${idx + 1}` : `Step ${idx + 1}`;
            const badge = String(st?.badge || st?.marker || numLabel).trim();
            const title = String(st?.title || '').trim();
            const desc = String(st?.description || '').trim();
            return `<div class="how-step-card" data-step="${idx + 1}">
            <div class="how-step-icon-bg">
              ${getHowItWorksIconSvg(st?.icon)}
            </div>
            <span class="how-step-badge">${escapeHtml(badge)}</span>
            <h3 class="how-step-title">${escapeHtml(title)}</h3>
            <p class="how-step-desc">${escapeHtml(desc)}</p>
          </div>`;
          })
          .join('\n');

        const sectionId =
          section.sectionKey === 'how-it-works' || section.sectionKey === 'how_it_works'
            ? 'how-it-works'
            : `section-${section.sectionKey}`;

        return `<section id="${escapeAttr(sectionId)}" class="how-it-works-section"${customBgStyle}>
      <div class="container">
        <div class="how-works-header text-center">
          ${eyebrowText ? `<div class="how-works-subtitle-pill">${escapeHtml(eyebrowText)}</div>` : ''}
          <h2 class="how-works-title">${h2Inner}</h2>
          ${section.subheading || inlineLinkHtml ? `<p class="how-works-desc">${escapeHtml(section.subheading || '')}${inlineLinkHtml}</p>` : ''}
          ${videoPreviewHtml}
        </div>
        <div class="how-works-cards-grid grid-5">
          <div class="how-works-cards-track">
            ${cardsHtml}
          </div>
        </div>
        <div class="how-works-bottom-bar">
          <div class="how-nav-btns">
            <button class="how-nav-btn prev-btn" aria-label="Previous Step">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <button class="how-nav-btn next-btn" aria-label="Next Step">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
            </button>
          </div>
          <div class="how-progress-line-track">
            <div class="how-progress-line-fill" style="width: 100%;"></div>
          </div>
        </div>
      </div>
    </section>`;
      }

      const stepsHtml = steps
        .map((st: any, idx: number) => `<div style="display: flex; gap: 16px; padding: 18px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px;">
            <div style="min-width: 58px; height: 34px; border-radius: 999px; background: #ecfdf5; color: #047857; font-weight: 800; font-size: 0.85rem; display: flex; align-items: center; justify-content: center; padding: 0 10px;">${escapeHtml(st?.marker || `Step ${idx + 1}`)}</div>
            <div>
              <h3 style="margin: 0 0 6px; color: var(--color-primary-navy);">${escapeHtml(st?.title || '')}</h3>
              <p style="margin: 0; color: #475569; line-height: 1.65;">${escapeHtml(st?.description || '')}</p>
            </div>
          </div>`)
        .join('\n');
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding">
        <div class="container" style="max-width: 980px;">
          ${eyebrowHtml}
          ${headingHtml}
          ${subheadingHtml}
          <div style="display: grid; gap: 14px;">
            ${stepsHtml}
          </div>
        </div>
      </section>`;
    }
    case 'document_gallery': {
      if (data.layoutStyle === 'home_social_responsibility') {
        const pillars = Array.isArray(data.impactPillars) ? data.impactPillars : [];
        const galleryCards = Array.isArray(data.galleryCards) ? data.galleryCards : [];
        const showCta = data.showCta !== false;
        const ctaLabel =
          typeof data.ctaLabel === 'string' && data.ctaLabel.trim()
            ? data.ctaLabel.trim()
            : 'Explore Our 10-Year CSR Record & Timeline';
        const ctaUrl =
          typeof data.ctaUrl === 'string' && data.ctaUrl.trim()
            ? data.ctaUrl.trim()
            : `${rootPrefix}csr`;

        const getCsrIconSvg = (icon: unknown) => {
          switch (String(icon || '').toLowerCase()) {
            case 'users':
              return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>';
            case 'shield':
              return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>';
            case 'book':
              return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>';
            case 'leaf':
              return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path></svg>';
            case 'globe':
              return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path></svg>';
            case 'heart':
            default:
              return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg>';
          }
        };

        const renderBoldDesc = (raw: string) =>
          escapeHtml(raw).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

        const pillarsHtml =
          pillars.length > 0
            ? `<div class="csr-impact-row">
            ${pillars
              .map((p: any) => `<div class="csr-impact-card">
              <div class="csr-impact-icon csr-impact-icon--emerald">${getCsrIconSvg(p?.icon)}</div>
              <div>
                ${p?.eyebrow ? `<span class="csr-impact-eyebrow csr-impact-eyebrow--emerald">${escapeHtml(p.eyebrow)}</span>` : ''}
                ${p?.title ? `<strong class="csr-impact-title">${escapeHtml(p.title)}</strong>` : ''}
              </div>
            </div>`)
              .join('\n')}
          </div>`
            : '';

        const trackGridStyle =
          galleryCards.length > 0
            ? ` style="grid-template-columns: ${galleryCards.map((c: any) => (String(c?.size).toLowerCase() === 'wide' ? '1.6fr' : '1fr')).join(' ')};"`
            : '';

        const cardsHtml = galleryCards
          .map((card: any) => {
            const sizeClass = String(card?.size).toLowerCase() === 'wide' ? 'card-wide' : 'card-tall';
            const img = resolveAssetUrl(String(card?.imageUrl || ''), rootPrefix, 'images/csr/csr-sponsored-students-pair.webp');
            const focalPos = typeof card?.focalPosition === 'string' && card.focalPosition.trim() ? card.focalPosition.trim() : 'center center';
            return `<div class="gallery-card ${sizeClass}" style="background-image: url('${escapeAttr(img.replace(/'/g, '%27'))}'); background-position: ${escapeAttr(focalPos)};">
              <div class="gallery-card-overlay">
                ${card?.badge ? `<span class="gallery-card-badge">${escapeHtml(card.badge)}</span>` : ''}
                <h3 class="gallery-card-title">${escapeHtml(card?.title || '')}</h3>
                ${card?.description ? `<p class="gallery-card-desc">${escapeHtml(card.description)}</p>` : ''}
              </div>
            </div>`;
          })
          .join('\n');

        const sectionId =
          section.sectionKey === 'social-responsibility' || section.sectionKey === 'social_responsibility'
            ? 'social-responsibility'
            : `section-${section.sectionKey}`;

        return `<section id="${escapeAttr(sectionId)}" class="trekking-gallery-section">
      <div class="csr-frame-container">
        <div class="section-header text-center csr-section-header">
          ${section.heading ? `<h2 class="section-title">${escapeHtml(section.heading)}</h2>` : ''}
          ${section.subheading ? `<p class="section-desc">${renderBoldDesc(section.subheading)}</p>` : ''}
          ${pillarsHtml}
        </div>
        <div class="trekking-gallery-container">
          <div class="trekking-gallery-track"${trackGridStyle}>
            ${cardsHtml}
          </div>
        </div>
        ${
          showCta && ctaLabel
            ? `<div class="csr-cta-wrap text-center">
          <a href="${escapeAttr(ctaUrl)}" class="btn btn-primary csr-cta-btn">
            <span>${escapeHtml(ctaLabel)}</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </a>
        </div>`
            : ''
        }
      </div>
    </section>`;
      }

      const items = Array.isArray(data.items) ? data.items : [];
      const docsHtml = items
        .map((doc: any) => `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden;">
            ${doc?.imageUrl ? `<img src="${escapeAttr(resolveAssetUrl(doc.imageUrl, rootPrefix, ''))}" alt="${escapeAttr(doc.title || 'Document')}" loading="lazy" style="width: 100%; height: 200px; object-fit: cover; display: block;" />` : ''}
            <div style="padding: 18px;">
              ${doc?.authority ? `<div style="font-size: 0.76rem; text-transform: uppercase; font-weight: 700; color: #047857; margin-bottom: 4px;">${escapeHtml(doc.authority)}</div>` : ''}
              <h3 style="margin: 0 0 6px; color: var(--color-primary-navy);">${escapeHtml(doc?.title || '')}</h3>
              ${doc?.regNumber ? `<div style="font-size: 0.84rem; font-family: monospace; color: #334155; margin-bottom: 6px;">Reg: ${escapeHtml(doc.regNumber)}</div>` : ''}
              ${doc?.caption ? `<p style="margin: 0; color: #475569; font-size: 0.9rem; line-height: 1.6;">${escapeHtml(doc.caption)}</p>` : ''}
            </div>
          </div>`)
        .join('\n');
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding">
        <div class="container" style="max-width: 1120px;">
          ${eyebrowHtml}
          ${headingHtml}
          ${subheadingHtml}
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 18px;">
            ${docsHtml}
          </div>
        </div>
      </section>`;
    }
    case 'job_listings': {
      const positions = Array.isArray(data.positions) ? data.positions : [];
      const jobsHtml = positions
        .map((job: any) => `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 22px; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap;">
            <div style="max-width: 680px;">
              <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px;">
                ${job?.department ? `<span style="background: #ecfdf5; color: #047857; padding: 3px 10px; border-radius: 999px; font-size: 0.76rem; font-weight: 700;">${escapeHtml(job.department)}</span>` : ''}
                ${job?.location ? `<span style="background: #f1f5f9; color: #334155; padding: 3px 10px; border-radius: 999px; font-size: 0.76rem; font-weight: 600;">${escapeHtml(job.location)}</span>` : ''}
                ${job?.type ? `<span style="background: #fef3c7; color: #92400e; padding: 3px 10px; border-radius: 999px; font-size: 0.76rem; font-weight: 600;">${escapeHtml(job.type)}</span>` : ''}
              </div>
              <h3 style="margin: 0 0 6px; color: var(--color-primary-navy);">${escapeHtml(job?.title || '')}</h3>
              ${job?.summary ? `<p style="margin: 0; color: #475569; line-height: 1.65;">${escapeHtml(job.summary)}</p>` : ''}
            </div>
            <a href="${escapeAttr(job?.applyUrl || `${rootPrefix}contact`)}" class="btn btn-primary">Apply Now</a>
          </div>`)
        .join('\n');
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding">
        <div class="container" style="max-width: 1040px;">
          ${eyebrowHtml}
          ${headingHtml}
          ${subheadingHtml}
          <div style="display: grid; gap: 14px;">
            ${jobsHtml}
          </div>
        </div>
      </section>`;
    }
    case 'testimonial_showcase': {
      if (data.layoutStyle === 'home_reviews_showcase') {
        return renderHomeReviewsShowcaseSection(section, data, rootPrefix);
      }
      const items = Array.isArray(data.items) ? data.items : [];
      const reviewsHtml = items
        .map((rev: any) => `<blockquote style="margin: 0; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 22px;">
            <div style="color: #f59e0b; font-size: 0.95rem; margin-bottom: 8px;">${'★'.repeat(Math.min(5, Math.max(1, Number(rev?.rating) || 5)))}</div>
            <p style="margin: 0 0 12px; color: #1e293b; line-height: 1.7;">&ldquo;${escapeHtml(rev?.quote || '')}&rdquo;</p>
            <footer style="font-size: 0.85rem; color: #64748b;">
              <strong style="color: var(--color-primary-navy);">${escapeHtml(rev?.author || 'Verified Trekker')}</strong>
              ${rev?.country ? ` · ${escapeHtml(rev.country)}` : ''}
              ${rev?.trip ? ` · ${escapeHtml(rev.trip)}` : ''}
            </footer>
          </blockquote>`)
        .join('\n');
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding" style="background: #f8fafc;">
        <div class="container" style="max-width: 1120px;">
          ${eyebrowHtml}
          ${headingHtml}
          ${subheadingHtml}
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 18px;">
            ${reviewsHtml}
          </div>
        </div>
      </section>`;
    }
    case 'faq_list': {
      if (data.layoutStyle === 'home_faq_showcase' && Array.isArray(data.categories) && data.categories.length > 0) {
        const headingLead = typeof data.headingLead === 'string' ? data.headingLead.trim() : '';
        const headingHighlight = typeof data.headingHighlight === 'string' ? data.headingHighlight.trim() : '';
        const headingSuffix = typeof data.headingSuffix === 'string' ? data.headingSuffix.trim() : '';
        const showIconBubble = data.showIconBubble !== false;
        const chatBubbleSvg =
          '<span class="faq-icon-bubble" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></span>';

        const titleInner =
          headingLead || headingHighlight || headingSuffix
            ? [
                headingLead ? escapeHtml(headingLead) : '',
                headingHighlight ? `<span>${escapeHtml(headingHighlight)}</span>` : '',
                headingSuffix ? escapeHtml(headingSuffix) : '',
              ]
                .filter(Boolean)
                .join(' ')
            : escapeHtml(section.heading || 'Frequently Asked Questions');

        const subHtml = section.subheading
          ? `<p class="faq-subtitle-text">${escapeHtml(section.subheading)}</p>`
          : '';

        const validCategories = (data.categories as any[]).filter(
          (c) => c && typeof c === 'object'
        );

        const pillsHtml = validCategories
          .map((cat: any, cIdx: number) => {
            const catKey = String(cat.key || `category-${cIdx + 1}`)
              .toLowerCase()
              .replace(/[^a-z0-9-]+/g, '-')
              .replace(/^-+|-+$/g, '') || `category-${cIdx + 1}`;
            const catLabel = String(cat.label || `Category ${cIdx + 1}`);
            return `<button type="button" class="faq-category-btn${cIdx === 0 ? ' active' : ''}" data-faq-cat="${escapeAttr(catKey)}">${escapeHtml(catLabel)}</button>`;
          })
          .join('\n            ');

        const panelsHtml = validCategories
          .map((cat: any, cIdx: number) => {
            const catKey = String(cat.key || `category-${cIdx + 1}`)
              .toLowerCase()
              .replace(/[^a-z0-9-]+/g, '-')
              .replace(/^-+|-+$/g, '') || `category-${cIdx + 1}`;
            const catItems = Array.isArray(cat.items) ? cat.items : [];
            const cardsHtml = catItems
              .filter((it: any) => it && (it.question || it.answer))
              .map((it: any) => {
                const isDefaultOpen = Boolean(it.defaultOpen ?? it.active);
                return `<div class="faq-accordion-item${isDefaultOpen ? ' active' : ''}">
              <h3 class="faq-accordion-heading">
                <button type="button" class="faq-accordion-header" aria-expanded="${isDefaultOpen ? 'true' : 'false'}">
                  <span class="faq-header-left">
                    ${showIconBubble ? chatBubbleSvg : ''}
                    <span class="faq-question-title">${escapeHtml(it.question || '')}</span>
                  </span>
                  <span class="faq-chevron" aria-hidden="true">▼</span>
                </button>
              </h3>
              <div class="faq-accordion-body">
                <p>${escapeHtml(it.answer || '')}</p>
              </div>
            </div>`;
              })
              .join('\n\n            ');

            return `<div id="faq-cat-${escapeAttr(catKey)}" class="faq-category-panel${cIdx === 0 ? ' active' : ''}">
            ${cardsHtml}
          </div>`;
          })
          .join('\n\n          ');

        const sectionId =
          section.sectionKey === 'faq' || section.sectionKey === 'faqs'
            ? 'faq'
            : `section-${section.sectionKey}`;

        return `<section id="${escapeAttr(sectionId)}" class="faq-section">
      <div class="container">
        <div class="text-center" style="margin-bottom: 30px;">
          <h2 class="faq-title-main">${titleInner}</h2>
          ${subHtml}
        </div>
        <div class="faq-categories-bar">
          <div class="faq-pill-nav">
            ${pillsHtml}
          </div>
        </div>
        <div class="faq-frame-container">
          ${panelsHtml}
        </div>
      </div>
    </section>`;
      }

      const items = Array.isArray(data.items) ? data.items : [];
      const faqHtml = items
        .map((faq: any, idx: number) => `<div class="faq-accordion-item${idx === 0 ? ' active' : ''}">
            <button type="button" class="faq-accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
              <span class="faq-question-title">${escapeHtml(faq?.question || '')}</span>
              <span class="faq-chevron" aria-hidden="true">▼</span>
            </button>
            <div class="faq-accordion-body">
              <p>${escapeHtml(faq?.answer || '')}</p>
            </div>
          </div>`)
        .join('\n');
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding">
        <div class="container" style="max-width: 960px;">
          ${eyebrowHtml}
          ${headingHtml}
          ${subheadingHtml}
          <div class="faq-frame-container">
            ${faqHtml}
          </div>
        </div>
      </section>`;
    }
    case 'legal_clauses': {
      const clauses = Array.isArray(data.clauses) ? data.clauses : Array.isArray(data.items) ? data.items : [];
      const effectiveHtml = data.effectiveDate
        ? `<div style="font-size: 0.85rem; color: #64748b; margin-bottom: 16px;">Effective / Last Updated: <strong>${escapeHtml(data.effectiveDate)}</strong></div>`
        : '';
      const clausesHtml = clauses
        .map((c: any, idx: number) => {
          const cTitle = typeof c === 'string' ? `Clause ${idx + 1}` : c?.title || `Clause ${idx + 1}`;
          const cBody = typeof c === 'string' ? c : c?.body || c?.text || c?.description || '';
          const anchor = typeof c === 'object' && c?.id ? ` id="${escapeAttr(c.id)}"` : '';
          return `<div${anchor} style="margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid #e2e8f0;">
            <h3 style="margin: 0 0 8px; color: var(--color-primary-navy);">${escapeHtml(cTitle)}</h3>
            <p style="margin: 0; color: #334155; line-height: 1.75;">${escapeHtml(cBody)}</p>
          </div>`;
        })
        .join('\n');
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding">
        <div class="container" style="max-width: 900px;">
          ${eyebrowHtml}
          ${headingHtml}
          ${subheadingHtml}
          ${effectiveHtml}
          ${clausesHtml}
        </div>
      </section>`;
    }
    case 'contact_info': {
      const labels: Record<string, string> = {
        email: 'Email',
        phone: 'Phone',
        emergencyPhone: '24/7 Emergency',
        whatsapp: 'WhatsApp',
        officeHours: 'Office Hours',
        address: 'Office Address',
      };
      const entries = Object.entries(data).filter(
        ([k, v]) => k !== 'mapEmbedUrl' && k !== 'showInquiryForm' && (typeof v === 'string' || typeof v === 'number') && String(v).trim()
      );
      const itemsHtml = entries
        .map(
          ([k, v]) => `<div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;">
            <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; font-weight: 700; margin-bottom: 4px;">${escapeHtml(labels[k] || k)}</div>
            <div style="font-size: 1rem; font-weight: 600; color: #0f172a;">${escapeHtml(String(v))}</div>
          </div>`
        )
        .join('\n');
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding">
        <div class="container" style="max-width: 1040px;">
          ${eyebrowHtml}
          ${headingHtml}
          ${subheadingHtml}
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
            ${itemsHtml}
          </div>
        </div>
      </section>`;
    }
    case 'text_block':
    default: {
      if (section.blockType === 'text_block' && data.layoutStyle === 'home_founder_message') {
        const portrait =
          data.portrait && typeof data.portrait === 'object' && !Array.isArray(data.portrait)
            ? (data.portrait as Record<string, unknown>)
            : {};
        const primaryCta =
          data.primaryCta && typeof data.primaryCta === 'object' && !Array.isArray(data.primaryCta)
            ? (data.primaryCta as Record<string, unknown>)
            : {};
        const secondaryCta =
          data.secondaryCta &&
          typeof data.secondaryCta === 'object' &&
          !Array.isArray(data.secondaryCta)
            ? (data.secondaryCta as Record<string, unknown>)
            : {};

        const renderHighlighted = (
          rawText: string,
          phrases: Array<{ text: string; tone: string }>
        ): string => {
          const text = String(rawText || '');
          if (!text) return '';
          const active = phrases
            .map((p) => ({ text: String(p.text || '').trim(), tone: String(p.tone || 'green') }))
            .filter((p) => p.text.length > 0);
          if (active.length === 0) return escapeHtml(text);
          const lower = text.toLowerCase();
          let cursor = 0;
          let out = '';
          while (cursor < text.length) {
            let bestIdx = -1;
            let best: { text: string; tone: string } | null = null;
            for (const p of active) {
              const found = lower.indexOf(p.text.toLowerCase(), cursor);
              if (found === -1) continue;
              if (
                bestIdx === -1 ||
                found < bestIdx ||
                (found === bestIdx && best && p.text.length > best.text.length)
              ) {
                bestIdx = found;
                best = p;
              }
            }
            if (bestIdx === -1 || !best) {
              out += escapeHtml(text.slice(cursor));
              break;
            }
            if (bestIdx > cursor) out += escapeHtml(text.slice(cursor, bestIdx));
            const matched = escapeHtml(text.slice(bestIdx, bestIdx + best.text.length));
            if (best.tone === 'yellow') {
              out += `<span class="pill-highlight-yellow">${matched}</span>`;
            } else if (best.tone === 'brand') {
              out += `<strong class="founder-brand-emphasis">${matched}</strong>`;
            } else {
              out += `<span class="pill-highlight-green">${matched}</span>`;
            }
            cursor = bestIdx + best.text.length;
          }
          return out;
        };

        const imgSrc = resolveAssetUrl(
          String(portrait.imageUrl || 'images/team/lal-gurung-3.jpeg'),
          rootPrefix,
          'images/team/lal-gurung-3.jpeg'
        );
        const imgAlt = String(
          portrait.imageAlt || 'Lal Gurung - Founder & Head of Trekking Operations'
        );
        const objPos = String(portrait.objectPosition || '26% 22%').replace(/[^a-zA-Z0-9%\s.-]/g, '').trim() || '26% 22%';
        const showBadge = portrait.showBadge !== false;
        const badgeText = String(portrait.badgeText || '').trim();
        const founderName = String(portrait.name || 'Lal Gurung').trim();
        const founderRole = String(
          portrait.role || 'Founder & Head of Trekking Operations'
        ).trim();
        const chips = Array.isArray(portrait.chips)
          ? portrait.chips.map((c: unknown) => String(c || '').trim()).filter(Boolean)
          : [];

        const eyebrowText = String(data.eyebrow || "Founder's Note").trim();
        const headingLead = String(data.headingLead || '').trim();
        const headingHighlight = String(data.headingHighlight || '').trim();
        const titleHtml =
          headingLead || headingHighlight
            ? `${escapeHtml(headingLead)}${headingHighlight ? ` <span class="badge-emerald-highlight">${escapeHtml(headingHighlight)}</span>` : ''}`
            : escapeHtml(section.heading || 'Message from Our Founder');

        const greeting = String(data.greeting || '').trim();
        const storyParagraph = String(data.storyParagraph || '').trim();
        const storyHighlights = Array.isArray(data.storyHighlights)
          ? data.storyHighlights
              .filter((h: unknown) => h && typeof h === 'object')
              .map((h: any) => ({
                text: String(h.text || ''),
                tone: String(h.tone || 'green'),
              }))
          : [];
        const promiseHeading = String(data.promiseHeading || '').trim();
        const promiseParagraph = String(data.promiseParagraph || '').trim();
        const brandEmphasis = String(data.brandEmphasis || '').trim();
        const showPromiseCallout = data.showPromiseCallout !== false;
        const promiseCallout = String(data.promiseCallout || '').trim();
        const closingLine = String(data.closingLine || '').trim();

        const primaryLabel = String(primaryCta.label || 'View Full Profile').trim();
        const primaryUrl = String(primaryCta.url || 'team/lal-gurung').trim();
        const secondaryVisible = secondaryCta.visible !== false;
        const secondaryLabel = String(secondaryCta.label || 'Ask Lal a Question').trim();
        const secondaryOpensModal = secondaryCta.opensInquiryModal !== false;
        const secondaryInquiryTitle = String(
          secondaryCta.inquiryTitle || 'Ask Lal Gurung (Founder)'
        ).trim();
        const secondaryUrl = String(secondaryCta.url || 'contact').trim();

        const sectionId =
          section.sectionKey === 'founder-message' || section.sectionKey === 'founder_message'
            ? 'founder-message'
            : `section-${section.sectionKey}`;

        return `<section id="${escapeAttr(sectionId)}" class="founder-message-section">
          <div class="container">
            <div class="founder-letter-card founder-split-frame">
              <div class="founder-portrait-col">
                <img loading="lazy" decoding="async" width="1280" height="960" src="${escapeAttr(imgSrc)}" alt="${escapeAttr(imgAlt)}" class="founder-portrait-img" style="object-position: ${escapeAttr(objPos)};">
                <div class="founder-portrait-scrim" aria-hidden="true"></div>
                ${showBadge && badgeText ? `<div class="founder-portrait-badge">${escapeHtml(badgeText)}</div>` : ''}
                <div class="founder-portrait-overlay">
                  <div class="founder-portrait-name">${escapeHtml(founderName)}</div>
                  ${founderRole ? `<div class="founder-portrait-role">${escapeHtml(founderRole)}</div>` : ''}
                  ${chips.length > 0 ? `<div class="founder-portrait-chips">${chips.map((c: string) => `<span class="founder-portrait-chip">${escapeHtml(c)}</span>`).join('')}</div>` : ''}
                </div>
              </div>
              <div class="founder-right-col">
                <div class="founder-header-block">
                  ${eyebrowText ? `<span class="pill pill-alpine founder-eyebrow">${escapeHtml(eyebrowText)}</span>` : ''}
                  <h2 class="founder-section-title">${titleHtml}</h2>
                </div>
                ${greeting ? `<div class="founder-letter-greeting">${escapeHtml(greeting)}</div>` : ''}
                ${storyParagraph ? `<p class="founder-letter-text">${renderHighlighted(storyParagraph, storyHighlights)}</p>` : ''}
                ${promiseHeading ? `<div class="founder-letter-heading">${escapeHtml(promiseHeading)}</div>` : ''}
                ${promiseParagraph ? `<p class="founder-letter-text">${renderHighlighted(promiseParagraph, brandEmphasis ? [{ text: brandEmphasis, tone: 'brand' }] : [])}</p>` : ''}
                ${showPromiseCallout && promiseCallout ? `<div class="founder-letter-promise"><svg class="founder-promise-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><em>${escapeHtml(promiseCallout)}</em></div>` : ''}
                ${closingLine ? `<p class="founder-letter-closing">${escapeHtml(closingLine)}</p>` : ''}
                <div class="founder-actions">
                  ${primaryLabel ? `<a href="${escapeAttr(primaryUrl)}" class="founder-btn-primary"><span>${escapeHtml(primaryLabel)}</span><span aria-hidden="true">→</span></a>` : ''}
                  ${
                    secondaryVisible && secondaryLabel
                      ? secondaryOpensModal
                        ? `<button type="button" class="founder-btn-secondary btn-outline open-inquiry-btn" data-trek-title="${escapeAttr(secondaryInquiryTitle)}"><span>${escapeHtml(secondaryLabel)}</span><span aria-hidden="true">↗</span></button>`
                        : `<a href="${escapeAttr(secondaryUrl)}" class="founder-btn-secondary btn-outline"><span>${escapeHtml(secondaryLabel)}</span><span aria-hidden="true">↗</span></a>`
                      : ''
                  }
                </div>
              </div>
            </div>
          </div>
        </section>`;
      }

      const bodyRaw = typeof data.body === 'string' ? data.body : typeof data.text === 'string' ? data.text : '';
      const paras = Array.isArray(data.paragraphs)
        ? data.paragraphs.map((p: unknown) => String(p || '')).filter(Boolean)
        : splitParagraphs(bodyRaw);
      const parasHtml = paras
        .map((p: string) => `<p style="color: #334155; line-height: 1.8; margin-bottom: 14px;">${escapeHtml(p)}</p>`)
        .join('\n');
      const bullets = Array.isArray(data.bullets) ? data.bullets.filter((b: unknown) => typeof b === 'string' && b.trim()) : [];
      const bulletsHtml = bullets.length
        ? `<ul style="margin: 12px 0 16px 20px; color: #334155; line-height: 1.75;">${bullets.map((b: string) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
        : '';
      const noteHtml = data.note
        ? `<div style="margin-top: 16px; padding: 14px 18px; border-left: 4px solid #059669; background: #ecfdf5; border-radius: 8px; color: #065f46; font-size: 0.94rem;">${escapeHtml(data.note)}</div>`
        : '';
      return `<section id="section-${escapeAttr(section.sectionKey)}" class="section-padding">
        <div class="container" style="max-width: 920px;">
          ${eyebrowHtml}
          ${headingHtml}
          ${subheadingHtml}
          ${parasHtml}
          ${bulletsHtml}
          ${noteHtml}
        </div>
      </section>`;
    }
  }
}

function renderHomeReviewsShowcaseSection(
  section: { sectionKey: string; heading: string | null; subheading: string | null },
  data: Record<string, any>,
  rootPrefix: string
): string {
  const defaultTab =
    data.defaultTab === 'customer' || data.defaultTab === 'video' ? data.defaultTab : 'platform';
  const platformTabLabel = String(data.platformTabLabel || 'Platform Reviews').trim();
  const customerTabLabel = String(data.customerTabLabel || 'Customer Reviews').trim();
  const videoTabLabel = String(data.videoTabLabel || 'Video Reviews').trim();
  const platforms: any[] = Array.isArray(data.platforms) ? data.platforms : [];
  const customerReviews: any[] = Array.isArray(data.customerReviews) ? data.customerReviews : [];
  const videoReviews: any[] = Array.isArray(data.videoReviews) ? data.videoReviews : [];
  const bottomCtaLabel = String(data.bottomCtaLabel ?? 'Explore all verified reviews').trim();
  const bottomCtaUrl = String(data.bottomCtaUrl || 'reviews').trim();
  const sectionId =
    section.sectionKey === 'reviews-section' || section.sectionKey === 'reviews_section'
      ? 'reviews-section'
      : `section-${section.sectionKey}`;

  const firstPlatform = platforms[0] || {
    key: 'google',
    label: 'Google',
    iconUrl: 'images/recommended/google_icon_official.svg',
    bannerTitle: 'Google reviews',
    bannerSubtitle: 'Rated 5.0/5 across 150+ verified Google reviews for Namaste Hiking Trek.',
    ctaLabel: 'Leave a Review',
    ctaUrl: 'reviews',
    ctaOpensInquiryModal: true,
  };

  const starSvg =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2l2.92 5.91 6.53.95-4.72 4.6 1.11 6.5L12 17.09l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.2z"/></svg>';

  const subtabsHtml = platforms
    .map((plat, idx) => {
      const pKey = String(plat?.key || 'google').toLowerCase();
      const iconUrl = resolveAssetUrl(String(plat?.iconUrl || ''), rootPrefix, '');
      return `<button type="button" class="platform-subtab-btn${idx === 0 ? ' active' : ''}" data-platform="${escapeAttr(pKey)}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}">
              ${iconUrl ? `<img src="${escapeAttr(iconUrl)}" alt="" width="20" height="20" aria-hidden="true">` : ''}
              <span>${escapeHtml(plat?.label || pKey)}</span>
            </button>`;
    })
    .join('\n');

  const firstIconUrl = resolveAssetUrl(String(firstPlatform.iconUrl || ''), rootPrefix, '');
  const bannerCtaHtml =
    firstPlatform.ctaOpensInquiryModal !== false
      ? `<button type="button" class="nht-banner-cta open-inquiry-btn">${escapeHtml(firstPlatform.ctaLabel || 'Leave a Review')} <span aria-hidden="true">↗</span></button>`
      : `<a href="${escapeAttr(String(firstPlatform.ctaUrl || 'reviews'))}" class="nht-banner-cta">${escapeHtml(firstPlatform.ctaLabel || 'Leave a Review')} <span aria-hidden="true">↗</span></a>`;

  const platformPanelsHtml = platforms
    .map((plat, idx) => {
      const pKey = String(plat?.key || 'google').toLowerCase();
      const logoClass =
        pKey === 'tripadvisor'
          ? 'nht-logo-tripadvisor'
          : pKey === 'trustpilot'
            ? 'nht-logo-trustpilot'
            : 'nht-logo-google';
      const cardLogoUrl = resolveAssetUrl(
        String(plat?.cardLogoUrl || plat?.iconUrl || ''),
        rootPrefix,
        ''
      );
      const reviews = Array.isArray(plat?.reviews) ? plat.reviews : [];
      const cardsHtml = reviews
        .map((rev: any) => {
          const rating = Math.min(5, Math.max(1, Number(rev?.rating) || 5));
          const authorName = String(rev?.authorName || 'Verified Trekker').trim();
          const initials =
            String(rev?.authorInitials || '').trim() ||
            authorName
              .split(/\s+/)
              .map((p) => p[0] || '')
              .join('')
              .slice(0, 2)
              .toUpperCase();
          return `<article class="nht-review-card">
                    <div class="nht-review-card-top">
                      <div class="nht-review-stars" aria-label="${rating} out of 5 stars">${starSvg.repeat(rating)}</div>
                      ${cardLogoUrl ? `<img src="${escapeAttr(cardLogoUrl)}" alt="${escapeAttr(plat?.label || pKey)}" class="nht-review-platform-logo ${logoClass}" loading="lazy" decoding="async">` : ''}
                    </div>
                    <h3 class="nht-review-title">${escapeHtml(rev?.title || '')}</h3>
                    <p class="nht-review-text">${escapeHtml(rev?.text || '')}</p>
                    <button type="button" class="nht-read-more-btn" aria-expanded="false">Read more</button>
                    <div class="nht-review-footer">
                      <div class="nht-reviewer-left">
                        <span class="nht-reviewer-avatar" aria-hidden="true">${escapeHtml(initials)}</span>
                        <div class="nht-reviewer-meta">
                          <strong class="nht-reviewer-name">${escapeHtml(authorName)}</strong>
                          <span class="nht-reviewer-date">${escapeHtml(rev?.metaText || plat?.label || '')}</span>
                        </div>
                      </div>
                      ${rev?.verifiedLabel ? `<span class="nht-verified-pill">${escapeHtml(rev.verifiedLabel)}</span>` : ''}
                    </div>
                  </article>`;
        })
        .join('\n');

      return `<div class="platform-reviews-content${idx === 0 ? ' active' : ''}" data-platform="${escapeAttr(pKey)}">
            <div class="nht-review-carousel" data-review-carousel="${escapeAttr(pKey)}">
              <div class="review-cards-viewport">
                <div class="review-cards-track">
                  ${cardsHtml}
                </div>
              </div>
            </div>
          </div>`;
    })
    .join('\n');

  const renderCustomerCard = (card: any, isDuplicate: boolean) => {
    const theme = ['brown', 'green', 'navy', 'terracotta'].includes(String(card?.theme || ''))
      ? String(card.theme)
      : 'brown';
    const av = card?.avatarUrl ? resolveAssetUrl(String(card.avatarUrl), rootPrefix, '') : '';
    return `<div class="customer-card customer-card-${escapeAttr(theme)}"${isDuplicate ? ' aria-hidden="true"' : ''}>
                <div class="customer-card-header">
                  <span class="badge-rating-green">★ ${escapeHtml(card?.rating || '5.0')}</span>
                  <span style="font-size:0.8rem; color:rgba(255,255,255,0.75);">${escapeHtml(card?.dateLabel || '')}</span>
                </div>
                <div class="customer-card-body">
                  <h3>${escapeHtml(card?.title || '')}</h3>
                  <p>${escapeHtml(card?.text || '')}</p>
                </div>
                <div class="customer-card-footer">
                  ${av ? `<img loading="lazy" src="${escapeAttr(av)}" alt="${escapeAttr(card?.authorName || '')}" style="width:38px; height:38px; border-radius:50%; object-fit:cover;">` : ''}
                  <div>
                    <div style="font-weight:700; font-size:0.9rem;">${escapeHtml(card?.authorName || '')}</div>
                    <div style="font-size:0.75rem; color:rgba(255,255,255,0.75);">${escapeHtml(card?.authorRole || '')}</div>
                  </div>
                </div>
              </div>`;
  };

  const renderVideoCard = (card: any, isDuplicate: boolean) => {
    const thumb = card?.thumbnailUrl
      ? resolveAssetUrl(String(card.thumbnailUrl), rootPrefix, '')
      : '';
    const av = card?.avatarUrl ? resolveAssetUrl(String(card.avatarUrl), rootPrefix, '') : '';
    return `<div class="video-card open-inquiry-btn"${isDuplicate ? ' aria-hidden="true"' : ''}${thumb ? ` style="background-image: url('${escapeAttr(thumb)}');"` : ''}>
                <div class="video-card-overlay">
                  <div class="video-top-badges">
                    <span class="badge-rating-green">★ ${escapeHtml(card?.rating || '5.0')}</span>
                    ${card?.dateLabel ? `<span class="badge-date-translucent">${escapeHtml(card.dateLabel)}</span>` : ''}
                  </div>
                  <div class="play-button-center">▶</div>
                  <div class="video-user-footer">
                    ${av ? `<img loading="lazy" src="${escapeAttr(av)}" alt="${escapeAttr(card?.trekkerName || '')}" class="video-avatar">` : ''}
                    <div class="video-user-info">
                      <h3>${escapeHtml(card?.trekkerName || '')}</h3>
                      <span>${escapeHtml(card?.trekSubtitle || '')}</span>
                    </div>
                  </div>
                </div>
              </div>`;
  };

  return `<section id="${escapeAttr(sectionId)}" class="review-section reviews-one-frame">
      <div class="container">
        <div class="section-header text-center">
          ${section.heading ? `<h2 class="section-title">${escapeHtml(section.heading)}</h2>` : ''}
          ${section.subheading ? `<p class="section-desc">${escapeHtml(section.subheading)}</p>` : ''}
        </div>
        <div class="review-tabs-container">
          <div class="segmented-tab-bar">
            <button class="review-tab-btn${defaultTab === 'platform' ? ' active' : ''}" data-tab="platform-reviews">${escapeHtml(platformTabLabel)}</button>
            <button class="review-tab-btn${defaultTab === 'customer' ? ' active' : ''}" data-tab="customer-reviews">${escapeHtml(customerTabLabel)}</button>
            <button class="review-tab-btn${defaultTab === 'video' ? ' active' : ''}" data-tab="video-reviews">${escapeHtml(videoTabLabel)}</button>
          </div>
        </div>
        <div id="platform-reviews" class="review-tab-panel${defaultTab === 'platform' ? ' active' : ''}">
          <div class="platform-subtabs-bar" role="tablist" aria-label="Review platforms">
            ${subtabsHtml}
          </div>
          <div class="platform-summary-banner">
            <div class="platform-banner-left">
              <div class="platform-banner-icon-box">
                ${firstIconUrl ? `<img id="platform-banner-logo" src="${escapeAttr(firstIconUrl)}" alt="${escapeAttr(firstPlatform.label || '')}" width="28" height="28">` : ''}
              </div>
              <div class="platform-banner-copy">
                <h3 id="platform-banner-title">${escapeHtml(firstPlatform.bannerTitle || '')}</h3>
                <p id="platform-banner-subtitle">${escapeHtml(firstPlatform.bannerSubtitle || '')}</p>
              </div>
            </div>
            <div class="platform-banner-actions">
              ${bannerCtaHtml}
              <div class="platform-banner-arrows" aria-label="Platform review carousel controls">
                <button type="button" id="platform-carousel-prev" class="review-carousel-btn" aria-label="Previous platform reviews" disabled>‹</button>
                <button type="button" id="platform-carousel-next" class="review-carousel-btn" aria-label="Next platform reviews">›</button>
              </div>
            </div>
          </div>
          ${platformPanelsHtml}
        </div>
        <div id="customer-reviews" class="review-tab-panel${defaultTab === 'customer' ? ' active' : ''}">
          <div class="customer-reviews-ticker-wrapper">
            <div class="customer-reviews-ticker-track">
              ${customerReviews.map((c) => renderCustomerCard(c, false)).join('\n')}
              ${customerReviews.map((c) => renderCustomerCard(c, true)).join('\n')}
            </div>
          </div>
        </div>
        <div id="video-reviews" class="review-tab-panel${defaultTab === 'video' ? ' active' : ''}">
          <div class="video-reviews-ticker-wrapper">
            <div class="video-reviews-ticker-track">
              ${videoReviews.map((v) => renderVideoCard(v, false)).join('\n')}
              ${videoReviews.map((v) => renderVideoCard(v, true)).join('\n')}
            </div>
          </div>
        </div>
        ${bottomCtaLabel ? `<div class="nht-reviews-cta-wrap"><a href="${escapeAttr(bottomCtaUrl)}" class="nht-reviews-all-cta">${escapeHtml(bottomCtaLabel)} <span aria-hidden="true">↗</span></a></div>` : ''}
      </div>
    </section>`;
}

async function renderStaticPageHtml(id: string, repoRoot: string | null): Promise<Omit<RenderHtmlResult, 'writtenToDisk' | 'writtenAbsolutePath'>> {
  const page = await prisma.page.findFirst({
    where: { id, deletedAt: null },
    include: {
      sections: { orderBy: { sortOrder: 'asc' } },
    },
  });
  if (!page) {
    throw new NotFoundError('Static page not found', 'PAGE_NOT_FOUND');
  }

  const seo = await prisma.seoMetadata.findUnique({
    where: { entityType_entityId: { entityType: SeoEntityType.PAGE, entityId: page.id } },
    include: { ogImage: { select: { secureUrl: true } } },
  });

  const warnings: string[] = [];
  const isRootPage = page.slug === 'home' || page.slug === 'index';
  const slugDepth = isRootPage ? 0 : page.slug.split('/').length - 1;
  const rootPrefix = slugDepth > 0 ? '../'.repeat(slugDepth) : '';
  const relativePath = isRootPage ? 'index.html' : `${page.slug}.html`;
  const { headerHtml, footerHtml } = renderSiteShell(repoRoot, rootPrefix);

  const visibleSections = (page.sections || []).filter((s) => s.isVisible !== false);
  const needsPublishedTreksForHub = visibleSections.some(
    (s) =>
      s.contentJson &&
      typeof s.contentJson === 'object' &&
      String((s.contentJson as Record<string, unknown>).layoutStyle || '') === 'treks_hub_listing'
  );
  const publishedTreksForHub: TreksHubTrekItem[] = needsPublishedTreksForHub
    ? await prisma.trekkingPackage.findMany({
        where: { status: PublicationStatus.PUBLISHED, deletedAt: null },
        orderBy: [{ isFeatured: 'desc' }, { displayOrder: 'asc' }, { title: 'asc' }],
        select: {
          slug: true,
          title: true,
          shortDescription: true,
          durationDays: true,
          priceAmount: true,
          currency: true,
          difficulty: true,
          maxAltitudeM: true,
          bestSeason: true,
          sectionsData: true,
          region: { select: { name: true, slug: true } },
          featuredImage: { select: { secureUrl: true, altText: true } },
        },
      })
    : [];
  const staticSectionContext =
    publishedTreksForHub.length > 0 ? { publishedTreks: publishedTreksForHub } : undefined;
  const guideProfileComposition =
    visibleSections.length > 0
      ? renderGuideProfilePageComposition(
          visibleSections,
          rootPrefix,
          { escapeHtml, escapeAttr, resolveAssetUrl },
          (s) => renderStaticPageSection(s, rootPrefix)
        )
      : null;

  const equipmentComposition =
    !guideProfileComposition && visibleSections.length > 0
      ? renderEquipmentChecklistPageComposition(
          visibleSections,
          rootPrefix,
          { escapeHtml, escapeAttr, resolveAssetUrl },
          (s) => renderStaticPageSection(s, rootPrefix)
        )
      : null;

  const travelGuideComposition =
    !guideProfileComposition && !equipmentComposition && visibleSections.length > 0
      ? renderTravelGuidePageComposition(
          visibleSections,
          rootPrefix,
          { escapeHtml, escapeAttr, resolveAssetUrl },
          (s) => renderStaticPageSection(s, rootPrefix)
        )
      : null;

  const nepalVisaComposition =
    !guideProfileComposition && !equipmentComposition && !travelGuideComposition && visibleSections.length > 0
      ? renderNepalVisaPageComposition(
          visibleSections,
          rootPrefix,
          { escapeHtml, escapeAttr, resolveAssetUrl },
          (s) => renderStaticPageSection(s, rootPrefix)
        )
      : null;

  const travelInsuranceComposition =
    !guideProfileComposition &&
    !equipmentComposition &&
    !travelGuideComposition &&
    !nepalVisaComposition &&
    visibleSections.length > 0
      ? renderTravelInsurancePageComposition(
          visibleSections,
          rootPrefix,
          { escapeHtml, escapeAttr, resolveAssetUrl },
          (s) => renderStaticPageSection(s, rootPrefix)
        )
      : null;

  const customPlanComposition =
    !guideProfileComposition &&
    !equipmentComposition &&
    !travelGuideComposition &&
    !nepalVisaComposition &&
    !travelInsuranceComposition &&
    visibleSections.length > 0
      ? renderCustomPlanPageComposition(
          visibleSections,
          rootPrefix,
          { escapeHtml, escapeAttr, resolveAssetUrl },
          (s) => renderStaticPageSection(s, rootPrefix)
        )
      : null;

  const bodySectionsHtml = guideProfileComposition
    ? guideProfileComposition.bodyHtml
    : equipmentComposition
    ? equipmentComposition.bodyHtml
    : travelGuideComposition
      ? travelGuideComposition.bodyHtml
      : nepalVisaComposition
        ? nepalVisaComposition
        : travelInsuranceComposition
          ? travelInsuranceComposition.bodyHtml
          : customPlanComposition
            ? customPlanComposition.bodyHtml
          : visibleSections.length > 0
      ? visibleSections.map((s) => renderStaticPageSection(s, rootPrefix, staticSectionContext)).join('\n\n')
      : `<section class="section-padding">
          <div class="container" style="max-width: 900px;">
            <h1 style="color: var(--color-primary-navy);">${escapeHtml(page.title)}</h1>
            <p style="color: #64748b;">No visible sections configured for this static page yet.</p>
          </div>
        </section>`;

  const hasHomeHeroShowcase = visibleSections.some(
    (s) =>
      s.blockType === 'hero_banner' &&
      s.contentJson &&
      typeof s.contentJson === 'object' &&
      (s.contentJson as Record<string, unknown>).heroStyle === 'home_showcase'
  );

  const hasHomeActivityPackages = visibleSections.some(
    (s) =>
      s.blockType === 'feature_grid' &&
      s.contentJson &&
      typeof s.contentJson === 'object' &&
      (s.contentJson as Record<string, unknown>).layoutStyle === 'home_activity_packages'
  );

  const hasHomePeakClimbing = visibleSections.some(
    (s) =>
      s.blockType === 'feature_grid' &&
      s.contentJson &&
      typeof s.contentJson === 'object' &&
      (s.contentJson as Record<string, unknown>).layoutStyle === 'home_peak_climbing_showcase'
  );

  const hasHomePopularTreks = visibleSections.some(
    (s) =>
      s.blockType === 'feature_grid' &&
      s.contentJson &&
      typeof s.contentJson === 'object' &&
      (s.contentJson as Record<string, unknown>).layoutStyle === 'home_popular_treks_showcase'
  );

  const hasHomeTourPackages = visibleSections.some(
    (s) =>
      s.blockType === 'feature_grid' &&
      s.contentJson &&
      typeof s.contentJson === 'object' &&
      (s.contentJson as Record<string, unknown>).layoutStyle === 'home_tour_packages_showcase'
  );

  const hasHomeHowItWorks = visibleSections.some(
    (s) =>
      s.blockType === 'timeline_steps' &&
      s.contentJson &&
      typeof s.contentJson === 'object' &&
      (s.contentJson as Record<string, unknown>).layoutStyle === 'home_how_it_works'
  );

  const hasHomeTrustedPartner = visibleSections.some(
    (s) =>
      s.blockType === 'feature_grid' &&
      s.contentJson &&
      typeof s.contentJson === 'object' &&
      (s.contentJson as Record<string, unknown>).layoutStyle === 'home_trusted_partner'
  );

  const hasHomeSocialResponsibility = visibleSections.some(
    (s) =>
      s.blockType === 'document_gallery' &&
      s.contentJson &&
      typeof s.contentJson === 'object' &&
      (s.contentJson as Record<string, unknown>).layoutStyle === 'home_social_responsibility'
  );

  const hasHomeReviewsShowcase = visibleSections.some(
    (s) =>
      (s.blockType === 'feature_grid' || s.blockType === 'testimonial_showcase') &&
      s.contentJson &&
      typeof s.contentJson === 'object' &&
      (s.contentJson as Record<string, unknown>).layoutStyle === 'home_reviews_showcase'
  );

  const hasHomeResources = visibleSections.some(
    (s) =>
      s.blockType === 'feature_grid' &&
      s.contentJson &&
      typeof s.contentJson === 'object' &&
      (s.contentJson as Record<string, unknown>).layoutStyle === 'home_resources_showcase'
  );

  const hasReviewsPageSections = visibleSections.some(
    (s) =>
      s.contentJson &&
      typeof s.contentJson === 'object' &&
      String(
        (s.contentJson as Record<string, unknown>).layoutStyle ||
          (s.contentJson as Record<string, unknown>).heroStyle ||
          ''
      ).startsWith('reviews_')
  );

  const faqEntries: Array<{ question: string; answer: string }> = [];
  for (const s of visibleSections) {
    if (s.blockType === 'faq_list' && s.contentJson && typeof s.contentJson === 'object') {
      const jsonObj = s.contentJson as Record<string, any>;
      if (Array.isArray(jsonObj.categories) && jsonObj.categories.length > 0) {
        for (const cat of jsonObj.categories) {
          if (cat && Array.isArray(cat.items)) {
            for (const item of cat.items) {
              if (item?.question && item?.answer) {
                faqEntries.push({ question: String(item.question), answer: String(item.answer) });
              }
            }
          }
        }
      } else if (Array.isArray(jsonObj.items)) {
        for (const item of jsonObj.items) {
          if (item?.question && item?.answer) {
            faqEntries.push({ question: String(item.question), answer: String(item.answer) });
          }
        }
      }
    }
  }

  const hasTeamPageSections =
    page.slug === 'team' ||
    visibleSections.some(
      (s) =>
        s.contentJson &&
        typeof s.contentJson === 'object' &&
        String(
          (s.contentJson as Record<string, unknown>).layoutStyle ||
            (s.contentJson as Record<string, unknown>).heroStyle ||
            ''
        ).startsWith('team_')
    );

  const hasPeakClimbingPageSections = visibleSections.some(
    (s) =>
      s.contentJson &&
      typeof s.contentJson === 'object' &&
      String(
        (s.contentJson as Record<string, unknown>).layoutStyle ||
          (s.contentJson as Record<string, unknown>).heroStyle ||
          ''
      ).startsWith('peak_climbing_')
  );

  const hasRestrictedAreaPageSections = visibleSections.some(
    (s) =>
      s.contentJson &&
      typeof s.contentJson === 'object' &&
      String(
        (s.contentJson as Record<string, unknown>).layoutStyle ||
          (s.contentJson as Record<string, unknown>).heroStyle ||
          ''
      ).startsWith('restricted_area_')
  );

  const isPublished = page.status === PublicationStatus.PUBLISHED;
  const robots = isPublished ? seo?.robotsDirective || 'index, follow' : 'noindex, nofollow, noarchive';
  const seoTitle = seo?.metaTitle || `${page.title} — Namaste Hiking Trek`;
  const seoDescription = seo?.metaDescription || `${page.title} — Namaste Hiking Trek`;
  const canonicalUrl = seo?.canonicalUrl || `${SITE_ORIGIN}/${isRootPage ? '' : page.slug}`;
  const ogImageUrl = (seo as { ogImage?: { secureUrl?: string } } | null)?.ogImage?.secureUrl || `${SITE_ORIGIN}/images/hero-himalayas.jpg`;

  const personSchemaObj = guideProfileComposition
    ? buildGuideProfilePersonJsonLd(visibleSections, canonicalUrl, SITE_ORIGIN)
    : null;
  const personJsonLd = personSchemaObj ? `\n  ${safeJsonLdScript(personSchemaObj)}` : '';

  const faqJsonLd =
    faqEntries.length > 0
      ? `\n  ${safeJsonLdScript({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqEntries.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        })}`
      : '';

  const hasAboutUsPageSections = visibleSections.some(
    (s) =>
      s.contentJson &&
      typeof s.contentJson === 'object' &&
      String(
        (s.contentJson as Record<string, unknown>).layoutStyle ||
          (s.contentJson as Record<string, unknown>).heroStyle ||
          ''
      ).startsWith('about_')
  );

  const hasCareersPageSections =
    page.slug === 'careers' ||
    visibleSections.some(
      (s) =>
        s.contentJson &&
        typeof s.contentJson === 'object' &&
        String(
          (s.contentJson as Record<string, unknown>).layoutStyle ||
            (s.contentJson as Record<string, unknown>).heroStyle ||
            ''
        ).startsWith('careers_')
    );

  const hasTrekkingRegionsPageSections =
    page.slug === 'trekking-regions-nepal' ||
    visibleSections.some(
      (s) =>
        s.contentJson &&
        typeof s.contentJson === 'object' &&
        String(
          (s.contentJson as Record<string, unknown>).layoutStyle ||
            (s.contentJson as Record<string, unknown>).heroStyle ||
            ''
        ).startsWith('trekking_regions_')
    );

  const hasTreksHubPageSections =
    page.slug === 'nepal-trekking-packages' ||
    visibleSections.some(
      (s) =>
        s.contentJson &&
        typeof s.contentJson === 'object' &&
        String(
          (s.contentJson as Record<string, unknown>).layoutStyle ||
            (s.contentJson as Record<string, unknown>).heroStyle ||
            ''
        ).startsWith('treks_hub_')
    );

  const hasTourPackagesPageSections =
    page.slug === 'nepal-tour-packages' ||
    visibleSections.some(
      (s) =>
        s.contentJson &&
        typeof s.contentJson === 'object' &&
        String(
          (s.contentJson as Record<string, unknown>).layoutStyle ||
            (s.contentJson as Record<string, unknown>).heroStyle ||
            ''
        ).startsWith('nepal_tour_packages_')
    );

  const hasFixedDeparturesPageSections =
    page.slug === 'fixed-departures' ||
    visibleSections.some(
      (s) =>
        s.contentJson &&
        typeof s.contentJson === 'object' &&
        String(
          (s.contentJson as Record<string, unknown>).layoutStyle ||
            (s.contentJson as Record<string, unknown>).heroStyle ||
            ''
        ).startsWith('fixed_departures_')
    );

  const hasNewsPageSections =
    page.slug === 'news' ||
    visibleSections.some(
      (s) =>
        s.contentJson &&
        typeof s.contentJson === 'object' &&
        String(
          (s.contentJson as Record<string, unknown>).layoutStyle ||
            (s.contentJson as Record<string, unknown>).heroStyle ||
            ''
        ).startsWith('news_')
    );

  const needsCmsSync =
    isRootPage ||
    page.slug === 'reviews' ||
    page.slug === 'blogs' ||
    hasTreksHubPageSections ||
    hasTourPackagesPageSections ||
    hasReviewsPageSections;

  const rawFonts = readRepoFile(repoRoot, 'partials/fonts.html');
  const fontsBlock = rawFonts
    ? `\n  <!-- SITE_FONTS_START -->\n${rawFonts.trimEnd()}\n  <!-- SITE_FONTS_END -->`
    : '';

  const aboutHeroBtnStyle = hasAboutUsPageSections
    ? `\n  <style>
    .btn-hero-primary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 13px 26px;
      border-radius: 9999px;
      border: none;
      background: linear-gradient(135deg, #10b981, #059669);
      color: #ffffff;
      font-weight: 700;
      font-size: 0.96rem;
      cursor: pointer;
      text-decoration: none;
      box-shadow: 0 10px 24px rgba(5, 150, 105, 0.32);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .btn-hero-primary:hover {
      transform: translateY(-1px);
      box-shadow: 0 14px 28px rgba(5, 150, 105, 0.42);
    }
    .btn-hero-glass {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 13px 24px;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.12);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.28);
      font-weight: 600;
      font-size: 0.96rem;
      text-decoration: none;
      backdrop-filter: blur(8px);
      transition: background-color 0.2s ease, border-color 0.2s ease;
    }
    .btn-hero-glass:hover {
      background: rgba(255, 255, 255, 0.2);
      border-color: rgba(255, 255, 255, 0.45);
    }
    .about-inquiry-card {
      position: relative;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 16px;
      padding: 30px 32px 26px;
      box-shadow: 0 12px 32px rgba(12, 43, 78, 0.06);
    }
    .about-inquiry-card-inner { position: relative; z-index: 1; }
    .about-inquiry-heading {
      font-family: var(--font-heading, 'Outfit', sans-serif);
      font-size: clamp(1.35rem, 2.1vw, 1.68rem);
      font-weight: 800;
      color: #0C2B4E;
      line-height: 1.25;
      letter-spacing: -0.015em;
      margin: 0 0 8px 0;
    }
    .about-inquiry-heading-accent {
      position: relative;
      display: inline-block;
      padding-bottom: 4px;
    }
    .about-inquiry-heading-accent::after {
      content: '';
      position: absolute;
      left: 0;
      bottom: 0;
      width: 100%;
      height: 2.5px;
      border-radius: 2px;
      background: #059669;
    }
    .about-inquiry-sub {
      color: #334155;
      font-size: 0.92rem;
      line-height: 1.55;
      margin: 0 0 22px 0;
    }
    .about-inquiry-card .inquiry-fields-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px 20px;
      margin-bottom: 16px;
    }
    .about-inquiry-card .inquiry-field { display: flex; flex-direction: column; gap: 6px; }
    .about-inquiry-card .inquiry-field-full { margin-bottom: 18px; }
    .about-inquiry-card .inquiry-label {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-family: var(--font-body, 'Inter', sans-serif);
      font-size: 0.87rem;
      font-weight: 700;
      color: #0C2B4E;
      line-height: 1.3;
    }
    .about-inquiry-label-icon { width: 14px; height: 14px; flex-shrink: 0; color: #0C2B4E; }
    .about-inquiry-req-star { color: #DC2626; font-weight: 700; margin-left: -3px; }
    .about-inquiry-card .inquiry-control,
    .about-inquiry-card .inquiry-dest-trigger,
    .about-inquiry-card .inquiry-opt-trigger,
    .about-inquiry-card .inquiry-date-trigger {
      height: 43px;
      min-height: 43px;
      border-radius: 8px;
      border: 1px solid #CBD5E1;
      background-color: #FFFFFF;
      color: #0F2942;
      font-size: 0.91rem;
    }
    .about-inquiry-card .inquiry-phone-wrap { gap: 8px; }
    .about-inquiry-card .inquiry-code-trigger {
      width: auto;
      min-width: 78px;
      height: 43px;
      padding: 0 10px;
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      font-size: 0.91rem;
      font-weight: 600;
      color: #0F2942;
      background-color: #FFFFFF;
    }
    .about-inquiry-card .inquiry-code-trigger .inquiry-flag-slot { display: none; }
    .about-inquiry-card .inquiry-phone-wrap .inquiry-control { border-radius: 8px; }
    .about-inquiry-card .inquiry-date-icon-btn { right: 8px; color: #0C2B4E; }
    .about-inquiry-card .inquiry-dest-menu { width: min(370px, calc(100vw - 48px)); left: auto; right: 0; }
    .about-inquiry-card .inquiry-opt-menu { min-width: 265px; left: auto; right: 0; }
    .about-inquiry-card .inquiry-textarea { height: auto; min-height: 92px; padding: 11px 14px; resize: vertical; }
    .about-inquiry-submit-btn {
      width: 100%;
      height: 48px;
      min-height: 48px;
      padding: 0 24px;
      border-radius: 8px;
      border: none;
      background: #082D56;
      color: #FFFFFF;
      font-family: var(--font-heading, 'Outfit', sans-serif);
      font-size: 0.98rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 9px;
      transition: background-color 0.2s ease, transform 0.15s ease, box-shadow 0.2s ease;
    }
    .about-inquiry-submit-btn:hover { background: #062140; transform: translateY(-1px); box-shadow: 0 8px 20px rgba(8, 45, 86, 0.22); }
    .about-inquiry-card .inquiry-privacy-note {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      margin: 14px 0 0;
      font-size: 0.84rem;
      color: #475569;
    }
    @media (max-width: 640px) {
      .about-inquiry-card { padding: 24px 18px 22px; }
      .about-inquiry-card .inquiry-fields-grid { grid-template-columns: 1fr; gap: 14px; }
      .about-inquiry-card .inquiry-dest-menu, .about-inquiry-card .inquiry-opt-menu { width: 100%; min-width: 0; left: 0; right: auto; }
    }
  </style>`
    : '';

  const pageScripts: string[] = [
    `<script src="${rootPrefix}js/form-delivery.js"></script>`,
    `<script type="module" src="${rootPrefix}js/inquiry-modal.js"></script>`,
    `<script defer src="${rootPrefix}js/header-scroll.js?v=2"></script>`,
    `<script defer src="${rootPrefix}js/mega-menu.js"></script>`,
    `<script defer src="${rootPrefix}js/footer-interactions.js"></script>`,
  ];
  if (hasHomeHeroShowcase) {
    pageScripts.push(`<script defer src="${rootPrefix}js/hero-video.js?v=6"></script>`);
    pageScripts.push(`<script defer src="${rootPrefix}js/hero-expand.js"></script>`);
  }
  if (hasHomeActivityPackages) {
    pageScripts.push(`<script type="module" src="${rootPrefix}js/activity-packages.js?v=7"></script>`);
  }
  if (
    hasHomePeakClimbing ||
    hasHomeTourPackages ||
    hasHomePopularTreks ||
    hasPeakClimbingPageSections ||
    hasRestrictedAreaPageSections ||
    hasTreksHubPageSections ||
    hasTourPackagesPageSections
  ) {
    pageScripts.push(`<script type="module" src="${rootPrefix}js/trip-card.js?v=4"></script>`);
  }
  if (hasHomePopularTreks || hasTreksHubPageSections) {
    pageScripts.push(`<script type="module" src="${rootPrefix}js/trek-finder.js?v=21"></script>`);
  }
  if (hasHomePeakClimbing) {
    pageScripts.push(`<script type="module" src="${rootPrefix}js/peak-climbing-carousel.js?v=2"></script>`);
  }
  if (hasHomeTourPackages) {
    pageScripts.push(`<script type="module" src="${rootPrefix}js/tour-packages-carousel.js?v=2"></script>`);
  }
  if (hasHomeHowItWorks) {
    pageScripts.push(`<script defer src="${rootPrefix}js/how-it-works-carousel.js?v=2"></script>`);
  }
  if (hasHomeTrustedPartner) {
    pageScripts.push(`<script type="module" src="${rootPrefix}js/trusted-partner.js"></script>`);
  }
  if (hasHomeSocialResponsibility) {
    pageScripts.push(`<script defer src="${rootPrefix}js/trek-gallery-scroll.js"></script>`);
  }
  if (hasHomeReviewsShowcase || hasHomeResources) {
    pageScripts.push(`<script defer src="${rootPrefix}js/reviews-tabs.js?v=13"></script>`);
  }
  if (hasReviewsPageSections) {
    pageScripts.push(`<script defer src="${rootPrefix}js/reviews-page.js"></script>`);
  }
  if (hasCareersPageSections) {
    pageScripts.push(`<script defer src="${rootPrefix}js/careers.js"></script>`);
  }
  if (hasTrekkingRegionsPageSections) {
    pageScripts.push(`<script defer src="${rootPrefix}js/regions-hub.js"></script>`);
  }
  if (isRootPage) {
    pageScripts.push(`<script type="module" src="${rootPrefix}js/schema-generator.js"></script>`);
  }
  if (hasFixedDeparturesPageSections) {
    pageScripts.push(`<script src="${rootPrefix}js/api-client.js?v=2" defer></script>`);
    pageScripts.push(`<script type="module" src="${rootPrefix}js/fixed-departures.js?v=2"></script>`);
  }
  if (needsCmsSync) {
    pageScripts.push(`<script defer src="${rootPrefix}js/api-client.js"></script>`);
    pageScripts.push(`<script defer src="${rootPrefix}js/cms-sync.js"></script>`);
  }
  pageScripts.push(`<script defer src="${rootPrefix}js/faq-accordion.js"></script>`);
  pageScripts.push(`<script defer src="${rootPrefix}js/festive.js?v=2"></script>`);

  const bundledPageAssets = BUNDLED_PAGE_ASSETS[isRootPage ? 'home' : page.slug];
  const mergedBodyClass = Array.from(
    new Set(
      [
        travelInsuranceComposition?.bodyClass,
        hasFixedDeparturesPageSections ? 'fd-page-body' : '',
        bundledPageAssets?.bodyClass,
      ].filter(Boolean)
    )
  ).join(' ');
  const bundledInlineStyles = bundledPageAssets?.inlineStyles
    ? `\n  ${bundledPageAssets.inlineStyles}`
    : '';
  const bundledInlineScripts = bundledPageAssets?.inlineScripts
    ? `\n  ${bundledPageAssets.inlineScripts}`
    : '';
  const fixedDeparturesStylesheet = hasFixedDeparturesPageSections
    ? `\n  <link rel="stylesheet" href="${rootPrefix}css/fixed-departures.css?v=6" />`
    : '';
  const newsFilterFallbackScript =
    hasNewsPageSections && !(bundledPageAssets?.inlineScripts || '').includes('news-filter-btn')
      ? `\n  <script>
    (function () {
      var buttons = Array.prototype.slice.call(document.querySelectorAll('.news-filter-btn'));
      var cards = Array.prototype.slice.call(document.querySelectorAll('#news-container .news-card'));
      if (!buttons.length || !cards.length) return;
      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var filter = btn.getAttribute('data-filter') || 'all';
          buttons.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
          cards.forEach(function (card) {
            var category = card.getAttribute('data-category') || '';
            card.hidden = filter !== 'all' && category !== filter;
          });
        });
      });
    })();
  </script>`
      : '';

  const effectiveAboutHeroBtnStyle =
    hasAboutUsPageSections && !bundledPageAssets?.inlineStyles ? aboutHeroBtnStyle : '';

  const aboutInquiryWidgetScript =
    hasAboutUsPageSections && !(bundledPageAssets?.inlineScripts || '').includes('initInquiryFormWidget')
      ? `\n  <script type="module">
    import { injectInquiryWidgetStyles, initInquiryFormWidget } from './${rootPrefix}js/inquiry-form-widget.js';
    injectInquiryWidgetStyles();
    const aboutLeadForm = document.getElementById('lead-inquiry-form');
    if (aboutLeadForm) {
      initInquiryFormWidget('about-inq', aboutLeadForm);
    }
  </script>`
      : '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="${escapeAttr(robots)}" />
  <meta name="googlebot" content="${escapeAttr(robots)}" />
  <title>${escapePlainHtml(seoTitle)}</title>
  <meta name="description" content="${escapeAttr(seoDescription)}" />
  <link rel="canonical" href="${escapeAttr(canonicalUrl)}" />
  <meta property="og:type" content="${escapeAttr(seo?.ogType || (guideProfileComposition ? 'profile' : 'website'))}" />
  <meta property="og:title" content="${escapeAttr(seo?.ogTitle || seoTitle)}" />
  <meta property="og:description" content="${escapeAttr(seo?.ogDescription || seoDescription)}" />
  <meta property="og:url" content="${escapeAttr(canonicalUrl)}" />
  <meta property="og:image" content="${escapeAttr(ogImageUrl)}" />
  <link rel="icon" href="${rootPrefix}favicon.ico" sizes="any" />${fontsBlock}
  <link rel="stylesheet" href="${rootPrefix}index.css?v=74" />
  <link rel="stylesheet" href="${rootPrefix}css/festive.css?v=2" />${fixedDeparturesStylesheet}${effectiveAboutHeroBtnStyle}${hasTeamPageSections ? `\n  ${TEAM_PAGE_INLINE_STYLE}` : ''}${guideProfileComposition ? `\n  ${guideProfileComposition.inlineStyle}` : ''}${hasPeakClimbingPageSections ? `\n  ${PEAK_CLIMBING_INLINE_STYLE}` : ''}${hasRestrictedAreaPageSections ? `\n  ${RESTRICTED_AREA_INLINE_STYLE}` : ''}${bundledInlineStyles}${personJsonLd}${faqJsonLd}
</head>
<body${mergedBodyClass ? ` class="${escapeAttr(mergedBodyClass)}"` : ''}>
  ${headerHtml}
  <main>
    ${bodySectionsHtml}
  </main>
  ${footerHtml}
  ${pageScripts.join('\n  ')}${hasTreksHubPageSections ? TREKS_HUB_FILTER_INLINE_SCRIPT : ''}${equipmentComposition ? equipmentComposition.inlineScript : ''}${aboutInquiryWidgetScript}${newsFilterFallbackScript}${bundledInlineScripts}
</body>
</html>
`;

  if (!repoRoot) {
    warnings.push('Static partials directory not mounted; rendered with embedded fallback header/footer.');
  }

  return {
    entityType: 'page',
    entityId: page.id,
    slug: page.slug,
    title: page.title,
    status: page.status,
    relativePath,
    filename: path.basename(relativePath),
    html,
    byteSize: Buffer.byteLength(html, 'utf8'),
    canWriteToDisk: Boolean(repoRoot),
    warnings,
  };
}

function getRegionComparisonIconSvg(icon: string): string {
  switch (icon) {
    case 'waves':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>';
    case 'peaks':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20 7 9l4 7 4-9 7 13H2z"/></svg>';
    case 'snowflake':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/></svg>';
    case 'clock':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
    case 'gem':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/></svg>';
    case 'map':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/></svg>';
    case 'flag':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>';
    default:
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 21 14 3"/><path d="M20.5 21 10 3"/><path d="M15.5 21 12 15l-3.5 6"/><path d="M2 21h20"/></svg>';
  }
}

function getRegionChallengeBarsSvg(levelRaw: unknown): string {
  const level = Math.min(4, Math.max(1, Number(levelRaw) || 2));
  const colorMap: Record<number, string> = { 1: '#059669', 2: '#D97706', 3: '#EA580C', 4: '#DC2626' };
  const activeColor = colorMap[level] || '#D97706';
  const rects = [
    { x: 1, y: 12, h: 6 },
    { x: 6, y: 9, h: 9 },
    { x: 11, y: 6, h: 12 },
    { x: 16, y: 2, h: 16 },
  ];
  return `<svg class="compare-level-icon" viewBox="0 0 20 20" aria-hidden="true">${rects
    .map((r, i) => `<rect x="${r.x}" y="${r.y}" width="3" height="${r.h}" rx="1" fill="${i < level ? activeColor : '#CBD5E1'}"/>`)
    .join('')}</svg>`;
}

function getRegionLogisticsIconSvg(icon: string): string {
  switch (icon) {
    case 'lodge':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
    case 'flight':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>';
    case 'peak':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/><path d="M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19"/></svg>';
    case 'compass':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>';
    case 'shield':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>';
    default:
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m3 15 2 2 4-4"/></svg>';
  }
}

function getRegionTrustIconSvg(icon: string): string {
  switch (icon) {
    case 'safe':
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>';
    case 'emergency':
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><line x1="4.93" x2="9.17" y1="4.93" y2="9.17"/><line x1="14.83" x2="19.07" y1="14.83" y2="19.07"/><line x1="14.83" x2="19.07" y1="9.17" y2="4.93"/><line x1="4.93" x2="9.17" y1="19.07" y2="14.83"/></svg>';
    case 'authentic':
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>';
    default:
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>';
  }
}

async function renderRegionHubHtml(
  id: string,
  repoRoot: string | null
): Promise<Omit<RenderHtmlResult, 'writtenToDisk' | 'writtenAbsolutePath'>> {
  const region = await getAdminRegionById(id);
  const warnings: string[] = [];
  const rootPrefix = '';
  const relativePath = `${region.slug}.html`;
  const { headerHtml, footerHtml } = renderSiteShell(repoRoot, rootPrefix);

  const s: Record<string, any> =
    region.sectionsData && typeof region.sectionsData === 'object' ? (region.sectionsData as Record<string, any>) : {};
  const prefix = region.slug.replace(/-region-treks$/i, '').replace(/[^a-z0-9-]/gi, '') || 'region';
  const heroId = `${prefix}-hero`;
  const compareId = `compare-${prefix}-treks`;
  const logisticsId = `${prefix}-travel-logistics`;
  const trustId = `${prefix}-trust-band`;
  const faqId = `${prefix}-faq`;

  const hero = s.hero || {};
  const bestTreks = s.bestTreks || {};
  const comparison = s.comparison || {};
  const experiences = s.experiences || {};
  const guide = s.guide || {};
  const logistics = s.logistics || {};
  const trustBand = s.trustBand || {};
  const faq = s.faq || {};
  const seoExtra = s.seoExtra || {};

  const heroTitle = String(hero.title || `${region.name} Treks`).trim();
  const heroDesc = String(hero.description || region.shortDescription || '').trim();
  const heroBg = resolveAssetUrl(
    region.featuredImage?.secureUrl || hero.backgroundImageUrl,
    rootPrefix,
    'images/treks/everest-base-camp/everest-base-camp-high-mountain-sunrise-13.jpg'
  );
  const primaryCtaLabel = String(hero.primaryCtaLabel || `Explore ${region.name} Treks ↓`).trim();
  const primaryCtaHref = String(hero.primaryCtaHref || '#best-treks').trim();
  const secondaryCtaLabel = String(hero.secondaryCtaLabel || `Plan Your ${region.name.replace(/\s+Region$/i, '')} Trek`).trim();
  const secondaryCtaHref = String(hero.secondaryCtaHref || '').trim();
  const secondaryCtaInquiryTitle = String(hero.secondaryCtaInquiryTitle || '').trim();

  const seo = region.seo;
  const isPublished = region.status === PublicationStatus.PUBLISHED;
  const robots = isPublished
    ? seo?.robotsDirective || 'index, follow'
    : 'noindex, nofollow, noarchive, nosnippet, noimageindex';
  const seoTitle = seo?.metaTitle || `${heroTitle}: Routes, Maps, Packages & Complete Guide — Namaste Hiking Trek`;
  const seoDesc = seo?.metaDescription || heroDesc || `Explore ${region.name} trekking routes and packages with Namaste Hiking Trek.`;
  const canonicalUrl = seo?.canonicalUrl || `https://www.namastehikingtrek.com/${region.slug}`;
  const ogTitle = seo?.ogTitle || seoTitle;
  const ogDesc = seo?.ogDescription || seoDesc;
  const ogImage = resolveAbsoluteAssetUrl(
    seo?.ogImage?.secureUrl || seoExtra.ogImageUrl || region.featuredImage?.secureUrl || hero.backgroundImageUrl,
    'images/treks/everest-base-camp/everest-base-camp-high-mountain-sunrise-13.jpg'
  );
  const twitterTitle = String(seoExtra.twitterTitle || ogTitle).trim();
  const twitterDesc = String(seoExtra.twitterDescription || ogDesc).trim();

  const trekCards: Array<Record<string, any>> = Array.isArray(bestTreks.cards) ? bestTreks.cards : [];
  const comparisonRows: Array<Record<string, any>> = Array.isArray(comparison.rows) ? comparison.rows : [];
  const experienceCards: Array<Record<string, any>> = Array.isArray(experiences.cards) ? experiences.cards : [];
  const whyItems: string[] = Array.isArray(guide.whyItems) ? guide.whyItems : [];
  const seasons: Array<Record<string, any>> = Array.isArray(guide.seasons) ? guide.seasons : [];
  const altitudeItems: string[] = Array.isArray(guide.altitudeItems) ? guide.altitudeItems : [];
  const logisticsCards: Array<Record<string, any>> = Array.isArray(logistics.cards) ? logistics.cards : [];
  const trustPillars: Array<Record<string, any>> = Array.isArray(trustBand.pillars) ? trustBand.pillars : [];
  const faqItems: Array<Record<string, any>> = Array.isArray(faq.items) ? faq.items : [];

  const starSvg =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';

  const secondaryHeroActionHtml = secondaryCtaLabel
    ? secondaryCtaHref
      ? `<a href="${escapeAttr(secondaryCtaHref)}" class="btn btn-hero-ghost">${escapeHtml(secondaryCtaLabel)}</a>`
      : `<button type="button" class="btn btn-hero-ghost open-inquiry-btn"${secondaryCtaInquiryTitle ? ` data-trek-title="${escapeAttr(secondaryCtaInquiryTitle)}"` : ''}>${escapeHtml(secondaryCtaLabel)}</button>`
    : '';

  const heroSectionHtml = `    <section id="${escapeAttr(heroId)}" class="region-hero" style="--region-hero-image: url('${escapeAttr(heroBg)}');">
      <div class="container">
        <div class="region-hero-inner">
          <h1 class="region-hero-title">${escapeHtml(heroTitle)}</h1>
          <p class="region-hero-desc">${escapeHtml(heroDesc)}</p>
          <div class="region-hero-actions" style="margin-bottom: 0;">
            ${primaryCtaLabel ? `<a href="${escapeAttr(primaryCtaHref)}" class="btn btn-primary">${escapeHtml(primaryCtaLabel)}</a>` : ''}
            ${secondaryHeroActionHtml}
          </div>
        </div>
      </div>
    </section>`;

  const bestTreksHtml =
    bestTreks.visible !== false && trekCards.length > 0
      ? `    <section id="best-treks" class="section-padding region-section--snow">
      <div class="container">
        <div class="region-section-header">
          <h2 class="region-section-title">${escapeHtml(bestTreks.heading || `Best Treks in the ${region.name}`)}</h2>
          ${bestTreks.subtitle ? `<p class="region-section-subtitle">${escapeHtml(bestTreks.subtitle)}</p>` : ''}
        </div>

        <div class="region-trip-grid">
${trekCards
  .map((card) => {
    const title = String(card.title || '').trim();
    const url = String(card.url || '#').trim();
    const imgSrc = resolveAssetUrl(card.imageSrc, rootPrefix, 'images/hero-himalayas.jpg');
    const imgAlt = String(card.imageAlt || title).trim();
    const duration = String(card.durationLabel || '').trim();
    const subregion = String(card.subregionLabel || region.name).trim();
    const ratingText = String(card.ratingText || '5.0 · Verified').trim();
    const starCount = Math.min(5, Math.max(1, Number(card.starCount) || 5));
    const priceLabel = String(card.priceLabel || 'Starting from').trim();
    const priceText = String(card.priceText || '').trim();
    const maxAltitude = String(card.maxAltitude || '').trim();
    const difficulty = String(card.difficultyLabel || 'Moderate').trim();
    const tags = Array.isArray(card.tags) ? card.tags.filter(Boolean) : [];
    const summary = String(card.summary || '').trim();
    const detailsTriggerLabel = String(card.detailsTriggerLabel || 'Trip highlights & details').trim();
    const ctaLabel = String(card.ctaLabel || 'Inquire Now').trim();
    const inquiryTitle = String(card.inquiryTitle || title).trim();
    const trustNote = String(card.trustNote || '✓ Licensed Local Operator').trim();
    const itineraryLinkLabel = String(card.itineraryLinkLabel || 'View Itinerary →').trim();

    const statsParts: string[] = [];
    if (maxAltitude) statsParts.push(`<span>Max: <strong>${escapeHtml(maxAltitude)}</strong></span>`);
    else statsParts.push(`<span>Location: <strong>${escapeHtml(subregion)}</strong></span>`);
    if (difficulty) statsParts.push(`<span>Level: <strong>${escapeHtml(difficulty)}</strong></span>`);
    if (duration) statsParts.push(`<span>Duration: <strong>${escapeHtml(duration)}</strong></span>`);

    return `          <article class="trip-card">
                <img class="trip-card-bg" src="${escapeAttr(imgSrc)}" alt="${escapeAttr(imgAlt)}" loading="lazy">
                <div class="trip-card-scrim" aria-hidden="true"></div>
                <div class="trip-card-top">
                  ${duration ? `<span class="trip-card-pill-light"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg><span>${escapeHtml(duration)}</span></span>` : ''}
                </div>
                <div class="trip-card-drawer" aria-hidden="true">
                  <div class="drawer-content-stack">
                    <div class="drawer-header">
                      <div>
                        <div class="drawer-title">${escapeHtml(title)}</div>
                        <div class="drawer-sub">${escapeHtml(subregion)}</div>
                      </div>
                      <button type="button" class="drawer-close-btn" aria-label="Close trip details"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
                    </div>
                    ${tags.length ? `<div class="drawer-tags">${tags.map((t: string) => `<span class="drawer-tag-pill">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
                    <div class="drawer-stats">${statsParts.join('<span>•</span>')}</div>
                    ${summary ? `<p class="drawer-summary">${escapeHtml(summary)}</p>` : ''}
                  </div>
                  <div class="drawer-footer-row">
                    <span class="drawer-trust-note">${escapeHtml(trustNote)}</span>
                    <a href="${escapeAttr(url)}" class="drawer-itinerary-link">${escapeHtml(itineraryLinkLabel)}</a>
                  </div>
                </div>
                <div class="trip-card-body">
                  <div class="trip-card-subregion"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg><span>${escapeHtml(subregion)}</span></div>
                  <h3 class="trip-card-title">
                    <a href="${escapeAttr(url)}" class="card-link-title">${escapeHtml(title)}</a>
                  </h3>
                  <div class="trip-card-rating">
                    <span class="trip-stars">${starSvg.repeat(starCount)}</span>
                    <span>${escapeHtml(ratingText)}</span>
                  </div>
                  <button type="button" class="trip-details-trigger" aria-expanded="false">
                    <span class="trigger-label">${escapeHtml(detailsTriggerLabel)}</span>
                    <span class="trip-plus-circle"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></span>
                  </button>
                  <div class="trip-card-footer">
                    <div class="trip-price-wrap">
                      <span class="trip-price-label">${escapeHtml(priceLabel)}</span>
                      <span class="trip-price-value">${escapeHtml(priceText)}</span>
                    </div>
                    <button type="button" class="trip-card-cta open-inquiry-btn" data-trek-title="${escapeAttr(inquiryTitle)}">${escapeHtml(ctaLabel)}</button>
                  </div>
                </div>
              </article>`;
  })
  .join('\n\n')}
        </div>
      </div>
    </section>`
      : '';

  const colLabels = {
    trek: String(comparison.columns?.trek || 'Trek').trim(),
    experience: String(comparison.columns?.experience || 'Experience').trim(),
    challenge: String(comparison.columns?.challenge || 'Terrain / Challenge').trim(),
    highlights: String(comparison.columns?.highlights || 'Main Highlights').trim(),
  };

  const compareHtml =
    comparison.visible !== false && comparisonRows.length > 0
      ? `    <section id="${escapeAttr(compareId)}" class="section-padding region-section--white">
      <div class="container">
        <div class="region-section-header">
          <h2 class="region-section-title">${escapeHtml(comparison.heading || `Compare ${region.name} Treks`)}</h2>
          ${comparison.subtitle ? `<p class="region-section-subtitle">${escapeHtml(comparison.subtitle)}</p>` : ''}
        </div>

        <div class="compare-table-wrapper">
          <table class="compare-table">
            <thead>
              <tr>
                <th><span class="compare-th-inner"><svg class="compare-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg><span>${escapeHtml(colLabels.trek)}</span></span></th>
                <th><span class="compare-th-inner"><svg class="compare-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg><span>${escapeHtml(colLabels.experience)}</span></span></th>
                <th><span class="compare-th-inner"><svg class="compare-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg><span>${escapeHtml(colLabels.challenge)}</span></span></th>
                <th><span class="compare-th-inner"><svg class="compare-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg><span>${escapeHtml(colLabels.highlights)}</span></span></th>
              </tr>
            </thead>
            <tbody>
${comparisonRows
  .map((row) => {
    const nameHtml = row.trekUrl
      ? `<a href="${escapeAttr(row.trekUrl)}" style="color:inherit;text-decoration:none;"><strong>${escapeHtml(row.trekName)}</strong></a>`
      : `<strong>${escapeHtml(row.trekName)}</strong>`;
    return `              <tr>
                <td><div class="compare-trek-cell"><span class="compare-trek-icon" aria-hidden="true">${getRegionComparisonIconSvg(String(row.icon || 'mountain'))}</span>${nameHtml}</div></td>
                <td>${escapeHtml(row.experience || '')}</td>
                <td><span class="compare-challenge-cell">${getRegionChallengeBarsSvg(row.challengeLevel)}<span>${escapeHtml(row.challengeLabel || '')}</span></span></td>
                <td>${escapeHtml(row.highlights || '')}</td>
              </tr>`;
  })
  .join('\n')}
            </tbody>
          </table>
        </div>
      </div>
    </section>`
      : '';

  const experiencesHtml =
    experiences.visible !== false && experienceCards.length > 0
      ? `    <section id="choose-by-experience" class="section-padding region-section--snow">
      <div class="container">
        <div class="region-section-header">
          <h2 class="region-section-title">${escapeHtml(experiences.heading || 'Choose Your Trek by Experience')}</h2>
          ${experiences.subtitle ? `<p class="region-section-subtitle">${escapeHtml(experiences.subtitle)}</p>` : ''}
        </div>

        <div class="experience-grid">
${experienceCards
  .map((card) => {
    const imgSrc = resolveAssetUrl(card.imageSrc, rootPrefix, 'images/gallery-bridge.jpg');
    return `          <div class="experience-card">
            <img src="${escapeAttr(imgSrc)}" alt="${escapeAttr(card.imageAlt || card.title)}" class="experience-img" loading="lazy" decoding="async" width="600" height="360">
            <div class="experience-body">
              <div>
                <h3 class="experience-title">${escapeHtml(card.title)}</h3>
                <p class="experience-desc">${escapeHtml(card.description || '')}</p>
              </div>
              ${card.linkUrl ? `<a href="${escapeAttr(card.linkUrl)}" class="region-text-link">${escapeHtml(card.linkLabel || 'View Treks →')}</a>` : ''}
            </div>
          </div>`;
  })
  .join('\n\n')}
        </div>
      </div>
    </section>`
      : '';

  const hasGuideContent = whyItems.length > 0 || seasons.length > 0 || altitudeItems.length > 0;
  const guideHtml =
    guide.visible !== false && hasGuideContent
      ? `    <section id="region-guide" class="section-padding region-section--white">
      <div class="container">
        <div class="region-guide-grid">
          <div class="region-guide-card">
            <div>
              <h3 class="region-guide-heading"><span class="region-guide-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span> <span>${escapeHtml(guide.whyHeading || `Why Trek in the ${region.name}?`)}</span></h3>
              <ul class="region-checklist">
${whyItems
  .map(
    (item) =>
      `                <li><span class="region-check-icon" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span> <span>${escapeHtml(item)}</span></li>`
  )
  .join('\n')}
              </ul>
            </div>
            ${guide.whyLinkLabel && guide.whyLinkUrl ? `<div><a href="${escapeAttr(guide.whyLinkUrl)}" class="region-text-link">${escapeHtml(guide.whyLinkLabel)}</a></div>` : ''}
          </div>

          <div class="region-guide-card">
            <div>
              <h3 class="region-guide-heading"><span class="region-guide-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg></span> <span>${escapeHtml(guide.seasonsHeading || 'Best Time to Trek')}</span></h3>
              <div class="region-season-list">
${seasons
  .map((row) => {
    const tone = row.badgeTone === 'good' || row.badgeTone === 'rainy' ? row.badgeTone : 'excellent';
    return `                <div class="region-season-row">
                  <div><strong>${escapeHtml(row.label)}</strong><br><span class="region-season-note">${escapeHtml(row.note || '')}</span></div>
                  <span class="season-badge badge-${tone}">${escapeHtml(row.badgeText || '')}</span>
                </div>`;
  })
  .join('\n')}
              </div>
            </div>
            ${guide.seasonsLinkLabel && guide.seasonsLinkUrl ? `<div><a href="${escapeAttr(guide.seasonsLinkUrl)}" class="region-text-link">${escapeHtml(guide.seasonsLinkLabel)}</a></div>` : ''}
          </div>

          <div class="region-guide-card">
            <div>
              <h3 class="region-guide-heading"><span class="region-guide-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></span> <span>${escapeHtml(guide.altitudeHeading || 'Altitude & Acclimatization')}</span></h3>
              <ul class="region-checklist">
${altitudeItems
  .map((item) => `                <li><span class="region-bullet-dot" aria-hidden="true">•</span> <span>${escapeHtml(item)}</span></li>`)
  .join('\n')}
              </ul>
            </div>
            ${guide.altitudeLinkLabel && guide.altitudeLinkUrl ? `<div><a href="${escapeAttr(guide.altitudeLinkUrl)}" class="region-text-link">${escapeHtml(guide.altitudeLinkLabel)}</a></div>` : ''}
          </div>
        </div>
      </div>
    </section>`
      : '';

  const logisticsHtml =
    logistics.visible !== false && logisticsCards.length > 0
      ? `    <section id="${escapeAttr(logisticsId)}" class="section-padding region-section--snow">
      <div class="container">
        <div class="region-section-header">
          <h2 class="region-section-title">${escapeHtml(logistics.heading || 'Essential Travel Logistics')}</h2>
          ${logistics.subtitle ? `<p class="region-section-subtitle">${escapeHtml(logistics.subtitle)}</p>` : ''}
        </div>

        <div class="region-travel-grid">
${logisticsCards
  .map((card) => {
    const bullets = Array.isArray(card.items) ? card.items.filter(Boolean) : [];
    return `          <div class="region-travel-card">
            <div>
              <h3><span class="region-guide-icon" aria-hidden="true">${getRegionLogisticsIconSvg(String(card.icon || 'permit'))}</span><span>${escapeHtml(card.title)}</span></h3>
              <ul>
${bullets.map((b: string) => `                <li>${escapeHtml(b)}</li>`).join('\n')}
              </ul>
            </div>
            ${card.linkUrl ? `<a href="${escapeAttr(card.linkUrl)}" class="region-text-link">${escapeHtml(card.linkLabel || 'Learn More →')}</a>` : ''}
          </div>`;
  })
  .join('\n\n')}
        </div>
      </div>
    </section>`
      : '';

  const trustCtaHref = String(trustBand.ctaHref || '').trim();
  const trustCtaHtml = trustBand.ctaLabel
    ? trustCtaHref
      ? `<a href="${escapeAttr(trustCtaHref)}" class="btn btn-primary">${escapeHtml(trustBand.ctaLabel)}</a>`
      : `<button type="button" class="btn btn-primary open-inquiry-btn">${escapeHtml(trustBand.ctaLabel)}</button>`
    : '';

  const trustHtml =
    trustBand.visible !== false && (trustBand.title || trustPillars.length > 0)
      ? `    <section id="${escapeAttr(trustId)}" class="region-trust-band">
      <div class="container">
        <div style="text-align: center; max-width: 780px; margin: 0 auto 32px;">
          <h2 class="region-trust-title" style="margin-top: 0;">${escapeHtml(trustBand.title || 'Experienced Guides. Proven Support. Real Adventures.')}</h2>
          ${trustBand.description ? `<p class="region-trust-desc">${escapeHtml(trustBand.description)}</p>` : ''}
          ${trustCtaHtml}
        </div>

        <div class="region-trust-pillars" style="max-width: 820px; margin: 0 auto;">
${trustPillars
  .map(
    (p) => `          <div class="region-trust-pillar">
            <span class="trust-pillar-icon" aria-hidden="true">${getRegionTrustIconSvg(String(p.icon || 'guides'))}</span>
            <div>
              <strong>${escapeHtml(p.title)}</strong>
              <span>${escapeHtml(p.description || '')}</span>
            </div>
          </div>`
  )
  .join('\n')}
        </div>
      </div>
    </section>`
      : '';

  const plannerCtaHref = String(faq.plannerCtaHref || '').trim();
  const plannerCtaHtml = faq.plannerCtaLabel
    ? plannerCtaHref
      ? `<a href="${escapeAttr(plannerCtaHref)}" class="btn btn-primary region-planner-btn">${escapeHtml(faq.plannerCtaLabel)}</a>`
      : `<button type="button" class="btn btn-primary open-inquiry-btn region-planner-btn">${escapeHtml(faq.plannerCtaLabel)}</button>`
    : '';

  const faqHtml =
    faq.visible !== false && (faqItems.length > 0 || faq.plannerTitle)
      ? `    <section id="${escapeAttr(faqId)}" class="section-padding region-section--white">
      <div class="container">
        <div class="region-section-header region-section-header--left">
          <h2 class="region-section-title">${escapeHtml(faq.heading || 'Frequently Asked Questions')}</h2>
          ${faq.subtitle ? `<p class="region-section-subtitle">${escapeHtml(faq.subtitle)}</p>` : ''}
        </div>
        <div class="region-faq-grid">
          <div>
            <div class="faq-frame-container">
${faqItems
  .map(
    (item, idx) => `              <div class="faq-accordion-item${idx === 0 ? ' active' : ''}">
                <button type="button" class="faq-accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
                  <span class="faq-header-left">
                    <span class="faq-icon-bubble" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></span>
                    <span class="faq-question-title">${escapeHtml(item.question)}</span>
                  </span>
                  <span class="faq-chevron" aria-hidden="true">▼</span>
                </button>
                <div class="faq-accordion-body">
                  <p>${escapeHtml(item.answer)}</p>
                </div>
              </div>`
  )
  .join('\n\n')}
            </div>
          </div>

          <div>
            <div class="region-planner-card">
              <div class="region-planner-icon" aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              </div>
              <h3 class="region-planner-title">${escapeHtml(faq.plannerTitle || `Ready to Plan Your ${region.name.replace(/\s+Region$/i, '')} Trek?`)}</h3>
              <p class="region-planner-desc">${escapeHtml(faq.plannerDescription || 'Get expert advice and a custom itinerary tailored for your next adventure.')}</p>
              ${plannerCtaHtml}
            </div>
          </div>
        </div>
      </div>
    </section>`
      : '';

  const schemaGraph: Record<string, unknown>[] = [
    {
      '@type': 'CollectionPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: String(seoExtra.schemaName || `${region.name} Treks & Expeditions`).trim(),
      description: String(seoExtra.schemaDescription || seoDesc).trim(),
      isPartOf: {
        '@type': 'WebSite',
        '@id': 'https://www.namastehikingtrek.com/#website',
        name: 'Namaste Hiking Trek',
        url: 'https://www.namastehikingtrek.com',
      },
    },
  ];
  if (trekCards.length > 0) {
    schemaGraph.push({
      '@type': 'ItemList',
      name: `${region.name} Trekking Packages`,
      numberOfItems: trekCards.length,
      itemListElement: trekCards.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: String(c.title || ''),
        url: /^https?:\/\//i.test(String(c.url || ''))
          ? String(c.url)
          : `https://www.namastehikingtrek.com/${String(c.url || '').replace(/^\/+/, '')}`,
      })),
    });
  }
  if (faqItems.length > 0) {
    schemaGraph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: faqItems.map((f) => ({
        '@type': 'Question',
        name: String(f.question || ''),
        acceptedAnswer: { '@type': 'Answer', text: String(f.answer || '') },
      })),
    });
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.namastehikingtrek.com/' },
      { '@type': 'ListItem', position: 2, name: 'Trekking Regions', item: 'https://www.namastehikingtrek.com/trekking-regions-nepal' },
      { '@type': 'ListItem', position: 3, name: String(seoExtra.breadcrumbLabel || heroTitle).trim(), item: canonicalUrl },
    ],
  };

  const inlineRegionStyle = `  <style>
    #${escapeHtml(heroId)} {
      min-height: calc(100vh - var(--header-height, 80px));
      min-height: calc(100svh - var(--header-height, 80px));
      padding: 120px 0;
    }
    @media (max-width: 768px) {
      #${escapeHtml(heroId)} {
        min-height: calc(100svh - var(--header-height, 80px));
        padding: 80px 0;
      }
    }
    #${escapeHtml(compareId)} .compare-th-inner {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    #${escapeHtml(compareId)} .compare-th-icon {
      width: 16px;
      height: 16px;
      color: var(--color-brand-emerald-light);
      flex-shrink: 0;
    }
    #${escapeHtml(compareId)} .compare-trek-cell {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    #${escapeHtml(compareId)} .compare-trek-icon {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      background: var(--color-brand-emerald-soft);
      border: 1px solid var(--color-brand-emerald-border);
      color: var(--color-brand-emerald);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    #${escapeHtml(compareId)} .compare-challenge-cell {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    #${escapeHtml(compareId)} .compare-level-icon {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }
    #${escapeHtml(trustId)} .region-trust-pillar {
      display: flex;
      align-items: flex-start;
      gap: 14px;
    }
    #${escapeHtml(trustId)} .trust-pillar-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: rgba(110, 231, 183, 0.14);
      border: 1px solid rgba(110, 231, 183, 0.3);
      color: var(--color-brand-emerald-light);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    #${escapeHtml(logisticsId)} .region-travel-card h3 {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    #${escapeHtml(faqId)} .region-section-header {
      margin-left: 150px;
    }
    #${escapeHtml(faqId)} .region-faq-grid {
      align-items: stretch;
    }
    #${escapeHtml(faqId)} .faq-frame-container {
      max-width: none;
      margin: 0;
    }
    #${escapeHtml(faqId)} .region-planner-card {
      position: sticky;
      top: calc(var(--header-height, 80px) + 24px);
    }
    @media (max-width: 900px) {
      #${escapeHtml(faqId)} .region-section-header {
        margin-left: 0;
      }
      #${escapeHtml(faqId)} .region-planner-card {
        position: static;
      }
    }
  </style>`;

  const mainSections = [
    heroSectionHtml,
    bestTreksHtml,
    compareHtml,
    experiencesHtml,
    guideHtml,
    logisticsHtml,
    trustHtml,
    faqHtml,
  ]
    .filter(Boolean)
    .join('\n\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="robots" content="${escapeAttr(robots)}">
  <meta name="googlebot" content="${escapeAttr(robots)}">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapePlainHtml(seoTitle)}</title>
  <meta name="description" content="${escapeAttr(seoDesc)}">
  <link rel="canonical" href="${escapeAttr(canonicalUrl)}" />

  <!-- Favicon & Touch Icons -->
  <link rel="icon" href="favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="48x48" href="images/favicon-48x48.png">
  <link rel="icon" type="image/png" sizes="96x96" href="images/favicon-96x96.png">
  <link rel="apple-touch-icon" sizes="180x180" href="images/apple-touch-icon.png">
  <link rel="manifest" href="site.webmanifest">

  <!-- Open Graph -->
  <meta property="og:type" content="${escapeAttr(seo?.ogType || 'website')}">
  <meta property="og:url" content="${escapeAttr(canonicalUrl)}">
  <meta property="og:title" content="${escapeAttr(ogTitle)}">
  <meta property="og:description" content="${escapeAttr(ogDesc)}">
  <meta property="og:image" content="${escapeAttr(ogImage)}">

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeAttr(twitterTitle)}">
  <meta name="twitter:description" content="${escapeAttr(twitterDesc)}">
  <meta name="twitter:image" content="${escapeAttr(ogImage)}">

  <!-- SITE_FONTS_START -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800;900&display=swap">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
  <noscript>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
  </noscript>
  <!-- SITE_FONTS_END -->
  <link rel="stylesheet" href="index.css?v=74">
  <link rel="stylesheet" href="css/festive.css?v=2">

  <!-- JSON-LD Structured Data Schema -->
  ${safeJsonLdScript({ '@context': 'https://schema.org', '@graph': schemaGraph })}
  ${safeJsonLdScript(breadcrumbSchema)}
${inlineRegionStyle}
</head>
<body data-region-slug="${escapeAttr(region.slug)}">
  ${headerHtml}

  <main id="main-content">
${mainSections}
  </main>

  ${footerHtml}

  <script src="js/form-delivery.js"></script>
  <script src="js/api-client.js" defer></script>
  <script src="js/region-cms-sync.js" defer></script>
  <script type="module" src="js/trip-card.js?v=3"></script>
  <script type="module" src="js/inquiry-modal.js"></script>
  <script src="js/header-scroll.js"></script>
  <script type="module" src="js/schema-generator.js"></script>
  <script src="js/mega-menu.js"></script>
  <script src="js/footer-interactions.js"></script>
  <script src="js/faq-accordion.js"></script>
  <script src="js/festive.js?v=2" defer></script>
</body>
</html>
`;

  if (!repoRoot) {
    warnings.push('Static partials directory not mounted; rendered with embedded fallback header/footer.');
  }

  return {
    entityType: 'region',
    entityId: region.id,
    slug: region.slug,
    title: region.name,
    status: region.status,
    relativePath,
    filename: `${region.slug}.html`,
    html,
    byteSize: Buffer.byteLength(html, 'utf8'),
    canWriteToDisk: Boolean(repoRoot),
    warnings,
  };
}

export const CMS_GENERATED_MARKER = '<!-- NHT_CMS_GENERATED -->';
export const CMS_SYNCED_MARKER = '<!-- NHT_CMS_SYNCED -->';

function appendCmsMarker(html: string, marker: string): string {
  if (html.includes(CMS_GENERATED_MARKER) || html.includes(CMS_SYNCED_MARKER)) {
    return html;
  }
  return `${html.trimEnd()}\n${marker}\n`;
}

export interface FrontendSyncResult {
  written: boolean;
  removed: boolean;
  path: string | null;
  reason:
    | 'created'
    | 'updated'
    | 'live_cms_synced'
    | 'unpublished_removed'
    | 'existing_custom_html'
    | 'not_published'
    | 'workspace_unavailable'
    | 'error';
  message?: string;
}

const SAFE_OUTPUT_PATH_RE =
  /^(?:treks|tour|blog|team)\/[a-z0-9-]+\.html$|^(?:treks|tour|blog|team)\/[a-z0-9-]+\/index\.html$|^[a-z0-9-]+\.html$|^[a-z0-9-]+\/index\.html$|^index\.html$/i;

function resolveSafeTargetPath(repoRoot: string, relativePath: string): { safeRel: string; absTarget: string } {
  const safeRel = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!SAFE_OUTPUT_PATH_RE.test(safeRel)) {
    throw new BadRequestError(`Unsafe static HTML output path: ${relativePath}`, 'INVALID_OUTPUT_PATH');
  }
  const absRoot = path.resolve(repoRoot);
  const absTarget = path.resolve(absRoot, safeRel);
  if (absTarget !== absRoot && !absTarget.startsWith(absRoot + path.sep)) {
    throw new BadRequestError('Resolved output path escapes workspace root', 'PATH_TRAVERSAL_BLOCKED');
  }
  return { safeRel, absTarget };
}

function writeRenderedHtmlToRepo(repoRoot: string, relativePath: string, html: string): string {
  const { absTarget } = resolveSafeTargetPath(repoRoot, relativePath);
  fs.mkdirSync(path.dirname(absTarget), { recursive: true });
  fs.writeFileSync(absTarget, html, 'utf8');
  return absTarget;
}

function getExpectedRelativePath(entityType: RenderEntityType, slug: string): string {
  switch (entityType) {
    case 'trek':
      return `treks/${slug}.html`;
    case 'tour':
      return `tour/${slug}.html`;
    case 'blog':
      return `blog/${slug}.html`;
    case 'page':
      return slug === 'home' || slug === 'index' ? 'index.html' : `${slug}.html`;
    case 'region':
      return `${slug}.html`;
  }
}

export async function syncEntityHtmlIfSafe(
  entityType: RenderEntityType,
  entityId: string,
  slug: string,
  status: string,
  actor: RenderActor,
  options?: { allowInTest?: boolean; relativePathOverride?: string }
): Promise<FrontendSyncResult> {
  if (env.NODE_ENV === 'test' && !options?.allowInTest) {
    return { written: false, removed: false, path: null, reason: 'workspace_unavailable' };
  }

  const repoRoot = resolveRepoRoot();
  if (!repoRoot) {
    if (process.env.VERCEL) {
      const expectedRel = options?.relativePathOverride || getExpectedRelativePath(entityType, slug);
      if (status !== PublicationStatus.PUBLISHED) {
        return {
          written: false,
          removed: false,
          path: expectedRel,
          reason: 'not_published',
        };
      }
      return {
        written: true,
        removed: false,
        path: expectedRel,
        reason: 'live_cms_synced',
        message: `Live website synced (${expectedRel}) — changes appear on www.namastehikingtrek.com within seconds.`,
      };
    }
    return { written: false, removed: false, path: null, reason: 'workspace_unavailable' };
  }

  try {
    const expectedRel = options?.relativePathOverride || getExpectedRelativePath(entityType, slug);
    const { safeRel, absTarget } = resolveSafeTargetPath(repoRoot, expectedRel);
    const exists = fs.existsSync(absTarget);

    if (status !== PublicationStatus.PUBLISHED) {
      if (exists) {
        const existingContent = fs.readFileSync(absTarget, 'utf8');
        const isCmsGenerated = existingContent.includes(CMS_GENERATED_MARKER);
        if (isCmsGenerated && safeRel !== 'index.html') {
          fs.unlinkSync(absTarget);
          return {
            written: false,
            removed: true,
            path: safeRel,
            reason: 'unpublished_removed',
          };
        }
      }
      return { written: false, removed: false, path: safeRel, reason: 'not_published' };
    }

    const rendered = await renderEntityHtml(entityType, entityId, { writeToDisk: false }, actor);

    if (exists) {
      const existingContent = fs.readFileSync(absTarget, 'utf8');
      const isCmsGenerated = existingContent.includes(CMS_GENERATED_MARKER);

      if (
        entityType === 'page' &&
        !isCmsGenerated &&
        rendered.html.includes('No visible sections configured for this static page yet.')
      ) {
        return {
          written: false,
          removed: false,
          path: safeRel,
          reason: 'existing_custom_html',
          message: `Existing static page ${safeRel} was preserved because the CMS page has no visible sections yet.`,
        };
      }

      const marker = isCmsGenerated ? CMS_GENERATED_MARKER : CMS_SYNCED_MARKER;
      const htmlWithMarker = appendCmsMarker(rendered.html, marker);
      writeRenderedHtmlToRepo(repoRoot, rendered.relativePath, htmlWithMarker);
      return { written: true, removed: false, path: rendered.relativePath, reason: 'updated' };
    }

    const htmlWithMarker = appendCmsMarker(rendered.html, CMS_GENERATED_MARKER);
    writeRenderedHtmlToRepo(repoRoot, rendered.relativePath, htmlWithMarker);
    return { written: true, removed: false, path: rendered.relativePath, reason: 'created' };
  } catch (err) {
    return {
      written: false,
      removed: false,
      path: null,
      reason: 'error',
      message: err instanceof Error ? err.message : 'Failed to sync static HTML',
    };
  }
}

export async function removeCmsGeneratedHtmlIfExists(
  entityType: RenderEntityType,
  slug: string,
  options?: { allowInTest?: boolean; relativePathOverride?: string }
): Promise<FrontendSyncResult> {
  if (env.NODE_ENV === 'test' && !options?.allowInTest) {
    return { written: false, removed: false, path: null, reason: 'workspace_unavailable' };
  }

  const repoRoot = resolveRepoRoot();
  if (!repoRoot) {
    if (process.env.VERCEL) {
      const expectedRel = options?.relativePathOverride || getExpectedRelativePath(entityType, slug);
      return {
        written: false,
        removed: true,
        path: expectedRel,
        reason: 'unpublished_removed',
      };
    }
    return { written: false, removed: false, path: null, reason: 'workspace_unavailable' };
  }
  try {
    const expectedRel = options?.relativePathOverride || getExpectedRelativePath(entityType, slug);
    const { safeRel, absTarget } = resolveSafeTargetPath(repoRoot, expectedRel);
    if (!fs.existsSync(absTarget)) {
      return { written: false, removed: false, path: safeRel, reason: 'not_published' };
    }
    if (safeRel === 'index.html') {
      return { written: false, removed: false, path: safeRel, reason: 'existing_custom_html' };
    }
    const existingContent = fs.readFileSync(absTarget, 'utf8');
    if (!existingContent.includes(CMS_GENERATED_MARKER)) {
      return { written: false, removed: false, path: safeRel, reason: 'existing_custom_html' };
    }
    fs.unlinkSync(absTarget);
    return { written: false, removed: true, path: safeRel, reason: 'unpublished_removed' };
  } catch (err) {
    return {
      written: false,
      removed: false,
      path: null,
      reason: 'error',
      message: err instanceof Error ? err.message : 'Failed to remove generated static HTML',
    };
  }
}

export async function renderEntityHtml(
  entityType: RenderEntityType,
  entityId: string,
  options: { writeToDisk?: boolean },
  actor: RenderActor
): Promise<RenderHtmlResult> {
  const repoRoot = resolveRepoRoot();

  let rendered: Omit<RenderHtmlResult, 'writtenToDisk' | 'writtenAbsolutePath'>;
  switch (entityType) {
    case 'trek':
      rendered = await renderTrekPackageHtml(entityId, repoRoot);
      break;
    case 'tour':
      rendered = await renderTourPackageHtml(entityId, repoRoot);
      break;
    case 'blog':
      rendered = await renderBlogPostHtml(entityId, repoRoot);
      break;
    case 'page':
      rendered = await renderStaticPageHtml(entityId, repoRoot);
      break;
    case 'region':
      rendered = await renderRegionHubHtml(entityId, repoRoot);
      break;
    default:
      throw new BadRequestError(`Unsupported entity type: ${String(entityType)}`, 'UNSUPPORTED_ENTITY_TYPE');
  }

  let writtenToDisk = false;
  let writtenAbsolutePath: string | null = null;

  if (options.writeToDisk) {
    if (!repoRoot) {
      throw new BadRequestError(
        'Cannot write static HTML to disk in API-only environment (static site workspace not found). Use Download HTML instead.',
        'WORKSPACE_ROOT_UNAVAILABLE'
      );
    }
    const { absTarget } = resolveSafeTargetPath(repoRoot, rendered.relativePath);
    const exists = fs.existsSync(absTarget);
    const existingIsGenerated = exists && fs.readFileSync(absTarget, 'utf8').includes(CMS_GENERATED_MARKER);
    const marker = !exists || existingIsGenerated ? CMS_GENERATED_MARKER : CMS_SYNCED_MARKER;
    const htmlWithMarker = appendCmsMarker(rendered.html, marker);

    writtenAbsolutePath = writeRenderedHtmlToRepo(repoRoot, rendered.relativePath, htmlWithMarker);
    writtenToDisk = true;

    await recordActivityLog({
      actorId: actor.actorId,
      action: 'html.render_disk',
      entityType: rendered.entityType,
      entityId: rendered.entityId,
      summary: `Rendered static HTML for ${rendered.entityType} "${rendered.title}" -> ${rendered.relativePath}`,
      metadata: {
        relativePath: rendered.relativePath,
        byteSize: rendered.byteSize,
        env: env.NODE_ENV,
      },
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });
  }

  return {
    ...rendered,
    writtenToDisk,
    writtenAbsolutePath,
  };
}

export interface LiveRenderedHtmlResult {
  entityType: RenderEntityType;
  slug: string;
  relativePath: string;
  html: string;
  updatedAt: Date;
}

export async function renderLiveHtmlByPath(rawPath: string): Promise<LiveRenderedHtmlResult | null> {
  const cleaned = String(rawPath || '/')
    .split('?')[0]
    .split('#')[0]
    .replace(/\/{2,}/g, '/')
    .trim();

  const withoutTrailing = cleaned.length > 1 ? cleaned.replace(/\/+$/, '') : cleaned;
  const withoutExt = withoutTrailing.replace(/\.html$/i, '').toLowerCase();
  const normalized = withoutExt === '' ? '/' : withoutExt;

  let entityType: RenderEntityType | null = null;
  let entityId: string | null = null;
  let entitySlug: string | null = null;
  let updatedAt: Date = new Date();

  if (normalized === '/' || normalized === '/index') {
    const page = await prisma.page.findFirst({
      where: {
        slug: { in: ['home', 'index'] },
        status: PublicationStatus.PUBLISHED,
        deletedAt: null,
      },
      select: { id: true, slug: true, updatedAt: true },
    });
    if (page) {
      entityType = 'page';
      entityId = page.id;
      entitySlug = page.slug;
      updatedAt = page.updatedAt;
    }
  } else if (normalized.startsWith('/treks/')) {
    const slug = normalized.slice('/treks/'.length);
    if (slug && !slug.includes('/')) {
      const trek = await prisma.trekkingPackage.findFirst({
        where: { slug, status: PublicationStatus.PUBLISHED, deletedAt: null },
        select: { id: true, slug: true, updatedAt: true },
      });
      if (trek) {
        entityType = 'trek';
        entityId = trek.id;
        entitySlug = trek.slug;
        updatedAt = trek.updatedAt;
      }
    }
  } else if (normalized.startsWith('/tour/')) {
    const slug = normalized.slice('/tour/'.length);
    if (slug && !slug.includes('/')) {
      const tour = await prisma.tourPackage.findFirst({
        where: { slug, status: PublicationStatus.PUBLISHED, deletedAt: null },
        select: { id: true, slug: true, updatedAt: true },
      });
      if (tour) {
        entityType = 'tour';
        entityId = tour.id;
        entitySlug = tour.slug;
        updatedAt = tour.updatedAt;
      }
    }
  } else if (normalized.startsWith('/blog/') || normalized.startsWith('/news/')) {
    const isNewsRoute = normalized.startsWith('/news/');
    const slug = normalized.slice(isNewsRoute ? '/news/'.length : '/blog/'.length);
    if (slug && !slug.includes('/')) {
      const blog = await prisma.blogPost.findFirst({
        where: { slug, status: PublicationStatus.PUBLISHED, deletedAt: null },
        select: { id: true, slug: true, updatedAt: true, contentJson: true },
      });
      const isNewsPost = Boolean(
        blog?.contentJson &&
          typeof blog.contentJson === 'object' &&
          !Array.isArray(blog.contentJson) &&
          (blog.contentJson as Record<string, unknown>).postType === 'news'
      );
      if (blog && isNewsPost === isNewsRoute) {
        entityType = 'blog';
        entityId = blog.id;
        entitySlug = blog.slug;
        updatedAt = blog.updatedAt;
      }
    }
  } else if (normalized.startsWith('/team/')) {
    const slug = normalized.slice('/team/'.length);
    if (slug && !slug.includes('/')) {
      const page = await prisma.page.findFirst({
        where: { slug: `team/${slug}`, status: PublicationStatus.PUBLISHED, deletedAt: null },
        select: { id: true, slug: true, updatedAt: true },
      });
      if (page) {
        entityType = 'page';
        entityId = page.id;
        entitySlug = page.slug;
        updatedAt = page.updatedAt;
      }
    }
  } else {
    const slug = normalized.replace(/^\/+/, '');
    if (slug && !slug.includes('/')) {
      const page = await prisma.page.findFirst({
        where: { slug, status: PublicationStatus.PUBLISHED, deletedAt: null },
        select: { id: true, slug: true, updatedAt: true },
      });
      if (page) {
        entityType = 'page';
        entityId = page.id;
        entitySlug = page.slug;
        updatedAt = page.updatedAt;
      } else {
        const region = await prisma.region.findFirst({
          where: { slug, status: PublicationStatus.PUBLISHED, deletedAt: null },
          select: { id: true, slug: true, updatedAt: true },
        });
        if (region) {
          entityType = 'region';
          entityId = region.id;
          entitySlug = region.slug;
          updatedAt = region.updatedAt;
        }
      }
    }
  }

  if (!entityType || !entityId || !entitySlug) {
    return null;
  }

  const rendered = await renderEntityHtml(entityType, entityId, { writeToDisk: false }, { actorId: 'live-ssr' });

  if (
    entityType === 'page' &&
    rendered.html.includes('No visible sections configured for this static page yet.')
  ) {
    return null;
  }

  return {
    entityType,
    slug: entitySlug,
    relativePath: rendered.relativePath,
    html: rendered.html,
    updatedAt,
  };
}
