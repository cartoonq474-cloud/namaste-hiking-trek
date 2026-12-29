import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  ImagePlus,
  Link2,
  Monitor,
  Pencil,
  RefreshCw,
  RotateCcw,
  Search,
  Share2,
  Smartphone,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { MediaPickerModal, PickableMedia } from '../components/ui/MediaPickerModal';
import { useToast } from '../components/ui/ToastContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { formatApiError, formatRelativeTime } from '../lib/errorFormat';

const SITE_ORIGIN = 'https://www.namastehikingtrek.com';
const SITE_BRAND = 'Namaste Hiking Trek';

type SeoIssueCode =
  | 'missing_seo'
  | 'missing_title'
  | 'title_too_short'
  | 'title_too_long'
  | 'missing_description'
  | 'desc_too_short'
  | 'desc_too_long'
  | 'hidden_from_google'
  | 'excluded_from_sitemap'
  | 'duplicate_title'
  | 'duplicate_description';

interface OgImageInfo {
  id: string;
  secureUrl: string;
  title: string | null;
  altText: string | null;
}

interface SeoDetails {
  id: string;
  metaTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  robotsDirective: string;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageId: string | null;
  ogImage?: OgImageInfo | null;
  includeInSitemap: boolean;
  sitemapPriority: number;
  updatedAt: string;
}

interface SeoAuditItem {
  entityType: string;
  entityId: string;
  entityTitle: string;
  entitySlug: string;
  entityStatus: string;
  publicPath: string;
  fallbackDescription: string | null;
  fallbackImageUrl: string | null;
  entityUpdatedAt: string;
  hasCustomSeo: boolean;
  seo: SeoDetails | null;
  issues: SeoIssueCode[];
  health: 'good' | 'needs_tuning' | 'missing' | 'hidden';
}

interface OrphanedSeoRow {
  id: string;
  entityType: string;
  entityId: string;
  metaTitle: string | null;
  updatedAt: string;
}

interface SeoAuditSummary {
  totalPages: number;
  publishedPages: number;
  customizedCount: number;
  missingSeoCount: number;
  healthyCount: number;
  needsAttentionCount: number;
  hiddenCount: number;
  sitemapCount: number;
  duplicateTitlesCount: number;
  duplicateDescriptionsCount: number;
  orphanedCount: number;
  healthScore: number;
}

interface SeoAuditResponse {
  summary: SeoAuditSummary;
  items: SeoAuditItem[];
  orphanedSeo: OrphanedSeoRow[];
}

interface RedirectRow {
  id: string;
  sourcePath: string;
  destinationPath: string;
  redirectType: 'PERMANENT_301' | 'TEMPORARY_302' | string;
  isActive: boolean;
  hitCount?: number;
  createdAt?: string;
  updatedAt?: string;
  chainDepth?: number;
  finalDestination?: string | null;
  hasLoop?: boolean;
}

interface EditingSeoState {
  isNew: boolean;
  hasExistingSeo: boolean;
  entityType: string;
  entityId: string;
  entityTitle: string;
  publicPath: string;
  fallbackDescription: string;
  fallbackImageUrl: string | null;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  showOnGoogle: boolean;
  ogTitle: string;
  ogDescription: string;
  ogImageId: string | null;
  ogImageUrl: string | null;
  ogImageTitle: string | null;
  includeInSitemap: boolean;
  sitemapPriority: string;
}

const ENTITY_TYPE_LABELS: Array<{ value: string; label: string; shortLabel: string }> = [
  { value: 'TREKKING_PACKAGE', label: 'Trekking Package', shortLabel: 'Treks' },
  { value: 'TOUR_PACKAGE', label: 'Tour Package', shortLabel: 'Tours' },
  { value: 'REGION', label: 'Region Hub', shortLabel: 'Regions' },
  { value: 'DESTINATION', label: 'Destination', shortLabel: 'Destinations' },
  { value: 'BLOG_POST', label: 'Blog Article', shortLabel: 'Blogs' },
  { value: 'PAGE', label: 'Website Page', shortLabel: 'Pages' },
];

const ISSUE_META: Record<SeoIssueCode, { label: string; tone?: 'warn' | 'danger' | 'info' }> = {
  missing_seo: { label: 'Not customized', tone: 'warn' },
  missing_title: { label: 'Missing title', tone: 'warn' },
  title_too_short: { label: 'Title short', tone: 'warn' },
  title_too_long: { label: 'Title > 60', tone: 'warn' },
  missing_description: { label: 'No description', tone: 'warn' },
  desc_too_short: { label: 'Desc short', tone: 'warn' },
  desc_too_long: { label: 'Desc > 160', tone: 'warn' },
  hidden_from_google: { label: 'Hidden (noindex)', tone: 'info' },
  excluded_from_sitemap: { label: 'Off sitemap', tone: 'info' },
  duplicate_title: { label: 'Duplicate title', tone: 'danger' },
  duplicate_description: { label: 'Duplicate desc', tone: 'danger' },
};

function labelForType(value: string): string {
  return ENTITY_TYPE_LABELS.find((t) => t.value === value)?.label || value;
}

function normalizePathInput(raw: string, allowHttps = false): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (allowHttps && /^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(/^http:\/\//i, 'https://');
  }
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

function buildSuggestedTitle(pageTitle: string): string {
  const clean = pageTitle.trim();
  if (!clean) return SITE_BRAND;
  const suffix = ` | ${SITE_BRAND}`;
  if (clean.length + suffix.length <= 60) {
    return `${clean}${suffix}`;
  }
  if (clean.length <= 60) {
    return clean;
  }
  return `${clean.slice(0, 57).trimEnd()}...`;
}

function buildSuggestedDescription(pageTitle: string, fallbackDescription: string): string {
  const raw = (fallbackDescription || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (raw.length >= 70) {
    if (raw.length <= 158) return raw;
    const cut = raw.slice(0, 155);
    const lastSpace = cut.lastIndexOf(' ');
    return `${(lastSpace > 110 ? cut.slice(0, lastSpace) : cut).trimEnd()}...`;
  }
  const crafted = `Discover ${pageTitle.trim()} with ${SITE_BRAND}. Local licensed Himalayan guides, flexible private or group departures, and transparent Nepal itineraries.`;
  return crafted.length <= 160 ? crafted : `${crafted.slice(0, 157).trimEnd()}...`;
}

function formatGoogleBreadcrumb(publicPath: string): string {
  const clean = (publicPath || '/').replace(/^\/+|\/+$/g, '');
  if (!clean) return 'www.namastehikingtrek.com';
  return `www.namastehikingtrek.com › ${clean.split('/').join(' › ')}`;
}

function escapeCsvCell(value: unknown): string {
  const s = String(value ?? '');
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function downloadCsv(filename: string, headers: string[], rows: Array<Array<unknown>>) {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function getTitleMeterState(len: number): { pct: number; cls: string; hint: string } {
  const pct = Math.min(100, Math.round((len / 70) * 100));
  if (len === 0) return { pct: 0, cls: '', hint: '30–60 chars recommended' };
  if (len < 25) return { pct, cls: 'warn', hint: `${len}/60 — a bit short` };
  if (len <= 60) return { pct, cls: 'good', hint: `${len}/60 — ideal length` };
  return { pct: 100, cls: 'over', hint: `${len}/60 — Google may cut off` };
}

function getDescMeterState(len: number): { pct: number; cls: string; hint: string } {
  const pct = Math.min(100, Math.round((len / 180) * 100));
  if (len === 0) return { pct: 0, cls: '', hint: '110–160 chars recommended' };
  if (len < 70) return { pct, cls: 'warn', hint: `${len}/160 — add more detail` };
  if (len <= 160) return { pct, cls: 'good', hint: `${len}/160 — ideal length` };
  return { pct: 100, cls: 'over', hint: `${len}/160 — Google may trim` };
}

function DestinationPagePicker({
  pages,
  onPick,
  buttonLabel = 'Pick Page',
}: {
  pages: SeoAuditItem[];
  onPick: (publicPath: string) => void;
  buttonLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [open]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return pages.slice(0, 35);
    return pages
      .filter(
        (p) =>
          p.entityTitle.toLowerCase().includes(term) ||
          p.publicPath.toLowerCase().includes(term) ||
          labelForType(p.entityType).toLowerCase().includes(term)
      )
      .slice(0, 35);
  }, [pages, q]);

  return (
    <div ref={wrapRef} style={{ position: 'relative' }}>
      <button
        type="button"
        className="btn btn-secondary btn-sm"
        style={{ height: 40, whiteSpace: 'nowrap' }}
        onClick={() => {
          setQ('');
          setOpen((v) => !v);
        }}
      >
        <Link2 size={14} />
        {buttonLabel}
      </button>

      {open && (
        <div className="nht-path-dropdown" style={{ width: 340, right: 0, left: 'auto' }}>
          <div className="nht-path-dropdown-search">
            <input
              type="text"
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search treks, tours, blogs, pages…"
            />
          </div>
          <div className="nht-path-dropdown-list">
            {filtered.length === 0 ? (
              <div style={{ padding: '14px 12px', fontSize: '0.82rem', color: 'var(--nht-muted)', textAlign: 'center' }}>
                No matching pages found
              </div>
            ) : (
              filtered.map((p) => (
                <button
                  key={`${p.entityType}:${p.entityId}`}
                  type="button"
                  className="nht-path-dropdown-item"
                  onClick={() => {
                    onPick(p.publicPath);
                    setOpen(false);
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, color: 'var(--nht-navy)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {p.entityTitle}
                    </div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--nht-muted)' }}>{p.publicPath}</div>
                  </div>
                  <span className="nht-seo-type-chip">{labelForType(p.entityType)}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function SeoPage() {
  const { hasPermission } = useAuth();
  const toast = useToast();
  const canManageSeo = hasPermission('seo:manage');

  const [tab, setTab] = useState<'metadata' | 'redirects'>('metadata');
  const [audit, setAudit] = useState<SeoAuditResponse | null>(null);
  const [redirects, setRedirects] = useState<RedirectRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Google Listings filters & sorting
  const [seoSearch, setSeoSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [healthFilter, setHealthFilter] = useState<'ALL' | 'ATTENTION' | 'MISSING' | 'GOOD' | 'CUSTOMIZED' | 'DUPLICATES' | 'HIDDEN'>('ALL');
  const [sortBy, setSortBy] = useState<'issues' | 'alpha' | 'updated' | 'priority'>('issues');

  // Redirect filters & bulk selection
  const [redirectSearch, setRedirectSearch] = useState('');
  const [redirectFilter, setRedirectFilter] = useState<'ALL' | 'ACTIVE' | 'PAUSED' | '301' | '302' | 'CHAINS'>('ALL');
  const [selectedRedirectIds, setSelectedRedirectIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [togglingRedirectId, setTogglingRedirectId] = useState<string | null>(null);

  // Redirect creation state
  const [sourcePath, setSourcePath] = useState('');
  const [destinationPath, setDestinationPath] = useState('');
  const [redirectType, setRedirectType] = useState<'PERMANENT_301' | 'TEMPORARY_302'>('PERMANENT_301');
  const [creatingRedirect, setCreatingRedirect] = useState(false);

  // Confirm dialogs
  const [deleteRedirectTarget, setDeleteRedirectTarget] = useState<RedirectRow | null>(null);
  const [resetSeoTarget, setResetSeoTarget] = useState<{ entityType: string; entityId: string; title: string } | null>(null);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Edit Redirect Modal
  const [editingRedirect, setEditingRedirect] = useState<{
    id: string;
    sourcePath: string;
    destinationPath: string;
    redirectType: string;
    isActive: boolean;
  } | null>(null);
  const [savingRedirect, setSavingRedirect] = useState(false);

  // SEO Editor Modal
  const [editingSeo, setEditingSeo] = useState<EditingSeoState | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile' | 'social'>('desktop');
  const [showAdvancedSeo, setShowAdvancedSeo] = useState(false);
  const [ogPickerOpen, setOgPickerOpen] = useState(false);
  const [savingSeo, setSavingSeo] = useState(false);

  const loadAudit = useCallback(async () => {
    const res = await apiRequest<SeoAuditResponse>('/api/v1/admin/seo/audit');
    setAudit(res.data);
  }, []);

  const loadRedirects = useCallback(async () => {
    const res = await apiRequest<RedirectRow[]>('/api/v1/admin/seo/redirects');
    setRedirects(res.data || []);
  }, []);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      await Promise.all([loadAudit(), loadRedirects()]);
    } catch (err) {
      setError(formatApiError(err, 'Could not load search & link settings.').message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [loadAudit, loadRedirects]);

  useEffect(() => {
    void loadData(false);
  }, [loadData]);

  const auditItems = audit?.items || [];
  const summary = audit?.summary || {
    totalPages: 0,
    publishedPages: 0,
    customizedCount: 0,
    missingSeoCount: 0,
    healthyCount: 0,
    needsAttentionCount: 0,
    hiddenCount: 0,
    sitemapCount: 0,
    duplicateTitlesCount: 0,
    duplicateDescriptionsCount: 0,
    orphanedCount: 0,
    healthScore: 100,
  };
  const orphanedSeo = audit?.orphanedSeo || [];

  // Type counts for filter pills
  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: auditItems.length };
    for (const item of auditItems) {
      counts[item.entityType] = (counts[item.entityType] || 0) + 1;
    }
    return counts;
  }, [auditItems]);

  const duplicateItemsCount = useMemo(
    () => auditItems.filter((i) => i.issues.includes('duplicate_title') || i.issues.includes('duplicate_description')).length,
    [auditItems]
  );

  // Filtered & sorted SEO items
  const filteredSeoItems = useMemo(() => {
    const term = seoSearch.trim().toLowerCase();
    const list = auditItems.filter((item) => {
      if (typeFilter !== 'ALL' && item.entityType !== typeFilter) return false;

      if (healthFilter === 'ATTENTION' && item.health !== 'missing' && item.health !== 'needs_tuning') return false;
      if (healthFilter === 'MISSING' && item.hasCustomSeo) return false;
      if (healthFilter === 'GOOD' && item.health !== 'good') return false;
      if (healthFilter === 'CUSTOMIZED' && !item.hasCustomSeo) return false;
      if (healthFilter === 'HIDDEN' && item.health !== 'hidden') return false;
      if (
        healthFilter === 'DUPLICATES' &&
        !item.issues.includes('duplicate_title') &&
        !item.issues.includes('duplicate_description')
      ) {
        return false;
      }

      if (term) {
        const haystack = [
          item.entityTitle,
          item.publicPath,
          item.seo?.metaTitle || '',
          item.seo?.metaDescription || '',
          labelForType(item.entityType),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });

    const healthRank: Record<SeoAuditItem['health'], number> = {
      needs_tuning: 0,
      missing: 1,
      hidden: 2,
      good: 3,
    };

    return [...list].sort((a, b) => {
      if (sortBy === 'issues') {
        const diff = healthRank[a.health] - healthRank[b.health];
        if (diff !== 0) return diff;
        if (b.issues.length !== a.issues.length) return b.issues.length - a.issues.length;
        return a.entityTitle.localeCompare(b.entityTitle);
      }
      if (sortBy === 'updated') {
        const aTime = new Date(a.seo?.updatedAt || a.entityUpdatedAt).getTime();
        const bTime = new Date(b.seo?.updatedAt || b.entityUpdatedAt).getTime();
        return bTime - aTime;
      }
      if (sortBy === 'priority') {
        const aP = a.seo?.sitemapPriority ?? 0.5;
        const bP = b.seo?.sitemapPriority ?? 0.5;
        if (bP !== aP) return bP - aP;
        return a.entityTitle.localeCompare(b.entityTitle);
      }
      return a.entityTitle.localeCompare(b.entityTitle);
    });
  }, [auditItems, typeFilter, healthFilter, seoSearch, sortBy]);

  // Redirect metrics & filtering
  const redirectStats = useMemo(() => {
    let active = 0;
    let paused = 0;
    let hits = 0;
    let chains = 0;
    for (const r of redirects) {
      if (r.isActive) active += 1;
      else paused += 1;
      hits += r.hitCount || 0;
      if ((r.chainDepth && r.chainDepth > 0) || r.hasLoop) chains += 1;
    }
    return { active, paused, hits, chains };
  }, [redirects]);

  const filteredRedirects = useMemo(() => {
    const term = redirectSearch.trim().toLowerCase();
    return redirects.filter((r) => {
      if (redirectFilter === 'ACTIVE' && !r.isActive) return false;
      if (redirectFilter === 'PAUSED' && r.isActive) return false;
      if (redirectFilter === '301' && r.redirectType !== 'PERMANENT_301') return false;
      if (redirectFilter === '302' && r.redirectType !== 'TEMPORARY_302') return false;
      if (redirectFilter === 'CHAINS' && !(r.chainDepth && r.chainDepth > 0) && !r.hasLoop) return false;
      if (term) {
        return (
          r.sourcePath.toLowerCase().includes(term) ||
          r.destinationPath.toLowerCase().includes(term)
        );
      }
      return true;
    });
  }, [redirects, redirectFilter, redirectSearch]);

  // Real-time client validation for Quick Add Redirect
  const quickRedirectWarning = useMemo(() => {
    const src = normalizePathInput(sourcePath, false);
    const dst = normalizePathInput(destinationPath, true);
    if (!src) return null;
    if (dst && src === dst) return 'Old link and new destination cannot be identical.';
    if (redirects.some((r) => r.sourcePath.toLowerCase() === src.toLowerCase())) {
      return `A forward already exists for "${src}". Edit it in the table below instead.`;
    }
    return null;
  }, [sourcePath, destinationPath, redirects]);

  // Picker options for "+ Customize a Page" modal (instant from auditItems, no extra fetch!)
  const modalPickerOptions = useMemo(() => {
    if (!editingSeo?.isNew) return [];
    const term = pickerSearch.trim().toLowerCase();
    return auditItems.filter((item) => {
      if (item.entityType !== editingSeo.entityType) return false;
      if (!term) return true;
      return (
        item.entityTitle.toLowerCase().includes(term) ||
        item.publicPath.toLowerCase().includes(term)
      );
    });
  }, [auditItems, editingSeo?.isNew, editingSeo?.entityType, pickerSearch]);

  function openSeoEditorForItem(item: SeoAuditItem) {
    const seo = item.seo;
    const isHidden = seo?.robotsDirective?.toLowerCase().includes('noindex') || false;
    const hasAdvanced = Boolean(
      seo?.ogTitle || seo?.ogDescription || seo?.ogImageId || seo?.canonicalUrl || (seo && seo.sitemapPriority !== 0.8)
    );
    setPreviewMode('desktop');
    setShowAdvancedSeo(hasAdvanced);
    setEditingSeo({
      isNew: false,
      hasExistingSeo: item.hasCustomSeo,
      entityType: item.entityType,
      entityId: item.entityId,
      entityTitle: item.entityTitle,
      publicPath: item.publicPath,
      fallbackDescription: item.fallbackDescription || '',
      fallbackImageUrl: item.fallbackImageUrl || null,
      metaTitle: seo?.metaTitle || '',
      metaDescription: seo?.metaDescription || '',
      canonicalUrl: seo?.canonicalUrl || '',
      showOnGoogle: !isHidden,
      ogTitle: seo?.ogTitle || '',
      ogDescription: seo?.ogDescription || '',
      ogImageId: seo?.ogImageId || null,
      ogImageUrl: seo?.ogImage?.secureUrl || null,
      ogImageTitle: seo?.ogImage?.title || seo?.ogImage?.altText || null,
      includeInSitemap: seo ? seo.includeInSitemap : true,
      sitemapPriority: String(seo?.sitemapPriority ?? 0.8),
    });
  }

  function openNewSeoModal() {
    setPickerSearch('');
    setPreviewMode('desktop');
    setShowAdvancedSeo(false);
    setEditingSeo({
      isNew: true,
      hasExistingSeo: false,
      entityType: typeFilter !== 'ALL' ? typeFilter : 'TREKKING_PACKAGE',
      entityId: '',
      entityTitle: '',
      publicPath: '',
      fallbackDescription: '',
      fallbackImageUrl: null,
      metaTitle: '',
      metaDescription: '',
      canonicalUrl: '',
      showOnGoogle: true,
      ogTitle: '',
      ogDescription: '',
      ogImageId: null,
      ogImageUrl: null,
      ogImageTitle: null,
      includeInSitemap: true,
      sitemapPriority: '0.8',
    });
  }

  function handleAutoFillSeo() {
    if (!editingSeo) return;
    if (!editingSeo.entityTitle) {
      toast.info('Pick a page first so we can suggest an optimized title and description.');
      return;
    }
    const suggestedTitle = buildSuggestedTitle(editingSeo.entityTitle);
    const suggestedDesc = buildSuggestedDescription(editingSeo.entityTitle, editingSeo.fallbackDescription);
    setEditingSeo({
      ...editingSeo,
      metaTitle: suggestedTitle,
      metaDescription: suggestedDesc,
    });
    toast.success('Filled best-practice Google title and description. Feel free to fine-tune!');
  }

  async function handleSaveSeo(e: FormEvent) {
    e.preventDefault();
    if (!editingSeo || !editingSeo.entityId) {
      toast.error('Please pick a page from the list first.');
      return;
    }
    const trimmedCanonical = editingSeo.canonicalUrl.trim();
    if (trimmedCanonical && !/^https?:\/\/.+/i.test(trimmedCanonical)) {
      toast.error('Canonical URL must be a full web address starting with https://');
      return;
    }

    setSavingSeo(true);
    try {
      await apiRequest(
        `/api/v1/admin/seo/${encodeURIComponent(editingSeo.entityType)}/${encodeURIComponent(editingSeo.entityId)}`,
        {
          method: 'PUT',
          body: {
            metaTitle: editingSeo.metaTitle.trim() || null,
            metaDescription: editingSeo.metaDescription.trim() || null,
            canonicalUrl: trimmedCanonical || null,
            robotsDirective: editingSeo.showOnGoogle ? 'index,follow' : 'noindex,nofollow',
            ogTitle: editingSeo.ogTitle.trim() || null,
            ogDescription: editingSeo.ogDescription.trim() || null,
            ogImageId: editingSeo.ogImageId || null,
            includeInSitemap: editingSeo.includeInSitemap,
            sitemapPriority: Number(editingSeo.sitemapPriority) || 0.8,
          },
        }
      );
      toast.success(`Saved Google listing for "${editingSeo.entityTitle || 'page'}".`);
      setEditingSeo(null);
      await loadAudit();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not save Google search details.').message);
    } finally {
      setSavingSeo(false);
    }
  }

  async function handleConfirmResetSeo() {
    if (!resetSeoTarget) return;
    setDeleting(true);
    try {
      await apiRequest(
        `/api/v1/admin/seo/${encodeURIComponent(resetSeoTarget.entityType)}/${encodeURIComponent(resetSeoTarget.entityId)}`,
        { method: 'DELETE' }
      );
      toast.success(`Reset "${resetSeoTarget.title}" back to default SEO.`);
      setResetSeoTarget(null);
      setEditingSeo(null);
      await loadAudit();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not reset SEO listing.').message);
    } finally {
      setDeleting(false);
    }
  }

  async function handleCleanupOrphans() {
    if (orphanedSeo.length === 0) return;
    setDeleting(true);
    try {
      await Promise.all(
        orphanedSeo.map((o) =>
          apiRequest(
            `/api/v1/admin/seo/${encodeURIComponent(o.entityType)}/${encodeURIComponent(o.entityId)}`,
            { method: 'DELETE' }
          )
        )
      );
      toast.success(`Cleaned up ${orphanedSeo.length} orphaned SEO record(s).`);
      await loadAudit();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not clean up orphaned SEO records.').message);
    } finally {
      setDeleting(false);
    }
  }

  async function handleCreateRedirect(e: FormEvent) {
    e.preventDefault();
    const src = normalizePathInput(sourcePath, false);
    const dst = normalizePathInput(destinationPath, true);
    if (!src || !dst) return;
    if (src === dst) {
      toast.error('Old link and destination link cannot be identical.');
      return;
    }

    setCreatingRedirect(true);
    try {
      await apiRequest('/api/v1/admin/seo/redirects', {
        method: 'POST',
        body: { sourcePath: src, destinationPath: dst, redirectType },
      });
      setSourcePath('');
      setDestinationPath('');
      toast.success('Redirect added. Visitors using the old link will be sent automatically.');
      await loadRedirects();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not add this redirect.').message);
    } finally {
      setCreatingRedirect(false);
    }
  }

  async function handleToggleRedirectActive(row: RedirectRow) {
    if (!canManageSeo || togglingRedirectId) return;
    setTogglingRedirectId(row.id);
    const nextActive = !row.isActive;
    try {
      await apiRequest(`/api/v1/admin/seo/redirects/${row.id}`, {
        method: 'PATCH',
        body: { isActive: nextActive },
      });
      toast.success(nextActive ? `Activated "${row.sourcePath}".` : `Paused "${row.sourcePath}".`);
      await loadRedirects();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not change redirect status.').message);
    } finally {
      setTogglingRedirectId(null);
    }
  }

  async function handleFlattenChain(row: RedirectRow) {
    if (!row.finalDestination || !canManageSeo) return;
    setTogglingRedirectId(row.id);
    try {
      await apiRequest(`/api/v1/admin/seo/redirects/${row.id}`, {
        method: 'PATCH',
        body: { destinationPath: row.finalDestination },
      });
      toast.success(`Flattened "${row.sourcePath}" directly to "${row.finalDestination}".`);
      await loadRedirects();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not flatten redirect chain.').message);
    } finally {
      setTogglingRedirectId(null);
    }
  }

  async function handleSaveRedirect(e: FormEvent) {
    e.preventDefault();
    if (!editingRedirect) return;
    const src = normalizePathInput(editingRedirect.sourcePath, false);
    const dst = normalizePathInput(editingRedirect.destinationPath, true);
    if (src === dst) {
      toast.error('Old link and destination link cannot be identical.');
      return;
    }

    setSavingRedirect(true);
    try {
      await apiRequest(`/api/v1/admin/seo/redirects/${editingRedirect.id}`, {
        method: 'PATCH',
        body: {
          sourcePath: src,
          destinationPath: dst,
          redirectType: editingRedirect.redirectType,
          isActive: editingRedirect.isActive,
        },
      });
      toast.success('Redirect updated.');
      setEditingRedirect(null);
      await loadRedirects();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update redirect.').message);
    } finally {
      setSavingRedirect(false);
    }
  }

  async function handleConfirmDeleteRedirect() {
    if (!deleteRedirectTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/v1/admin/seo/redirects/${deleteRedirectTarget.id}`, { method: 'DELETE' });
      toast.success('Redirect removed.');
      setSelectedRedirectIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteRedirectTarget.id);
        return next;
      });
      setDeleteRedirectTarget(null);
      await loadRedirects();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not remove redirect.').message);
    } finally {
      setDeleting(false);
    }
  }

  async function handleBulkRedirectAction(action: 'activate' | 'pause' | 'delete') {
    const ids = Array.from(selectedRedirectIds);
    if (ids.length === 0) return;
    setBulkBusy(true);
    try {
      await apiRequest('/api/v1/admin/seo/redirects/bulk', {
        method: 'POST',
        body: { ids, action },
      });
      const verb = action === 'activate' ? 'Activated' : action === 'pause' ? 'Paused' : 'Removed';
      toast.success(`${verb} ${ids.length} forwarded link${ids.length === 1 ? '' : 's'}.`);
      setSelectedRedirectIds(new Set());
      setConfirmBulkDelete(false);
      await loadRedirects();
    } catch (err) {
      toast.error(formatApiError(err, 'Bulk action failed.').message);
    } finally {
      setBulkBusy(false);
    }
  }

  function handleCopyUrl(path: string) {
    const full = path.startsWith('http') ? path : `${SITE_ORIGIN}${path}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(full).then(
        () => toast.success('Copied link to clipboard.'),
        () => toast.info(full)
      );
    } else {
      toast.info(full);
    }
  }

  function handleExportCsv() {
    if (tab === 'metadata') {
      downloadCsv(
        'namaste-seo-audit.csv',
        ['Page', 'Type', 'URL Path', 'Status', 'Health', 'Google Title', 'Title Length', 'Google Description', 'Desc Length', 'Indexed', 'In Sitemap', 'Issues'],
        filteredSeoItems.map((i) => [
          i.entityTitle,
          labelForType(i.entityType),
          i.publicPath,
          i.entityStatus,
          i.health,
          i.seo?.metaTitle || '',
          (i.seo?.metaTitle || '').length,
          i.seo?.metaDescription || '',
          (i.seo?.metaDescription || '').length,
          i.seo?.robotsDirective?.toLowerCase().includes('noindex') ? 'No' : 'Yes',
          i.seo ? (i.seo.includeInSitemap ? 'Yes' : 'No') : 'Yes',
          i.issues.map((code) => ISSUE_META[code]?.label || code).join('; '),
        ])
      );
      toast.success(`Exported ${filteredSeoItems.length} Google listings to CSV.`);
    } else {
      downloadCsv(
        'namaste-forwarded-links.csv',
        ['Old Link', 'Destination Link', 'Type', 'Active', 'Hits', 'Chain Target'],
        filteredRedirects.map((r) => [
          r.sourcePath,
          r.destinationPath,
          r.redirectType,
          r.isActive ? 'Yes' : 'No',
          r.hitCount ?? 0,
          r.finalDestination || '',
        ])
      );
      toast.success(`Exported ${filteredRedirects.length} forwarded links to CSV.`);
    }
  }

  const allVisibleRedirectsSelected =
    filteredRedirects.length > 0 && filteredRedirects.every((r) => selectedRedirectIds.has(r.id));

  function toggleSelectAllRedirects() {
    if (allVisibleRedirectsSelected) {
      setSelectedRedirectIds(new Set());
    } else {
      setSelectedRedirectIds(new Set(filteredRedirects.map((r) => r.id)));
    }
  }

  function toggleSelectRedirect(id: string) {
    setSelectedRedirectIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const healthBarTone = summary.healthScore >= 75 ? '' : summary.healthScore >= 45 ? 'warn' : 'danger';

  return (
    <div>
      <div className="cms-page-header" style={{ flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="cms-page-title">Search &amp; Links</h1>
          <p className="cms-page-subtitle">
            Monitor Google search health across every page and manage link forwards so visitors never hit broken URLs.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className={`btn ${tab === 'metadata' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('metadata')}
          >
            <Globe size={15} />
            Google Listings ({summary.totalPages})
          </button>
          <button
            type="button"
            className={`btn ${tab === 'redirects' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('redirects')}
          >
            <Link2 size={15} />
            Forwarded Links ({redirects.length})
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleExportCsv}
            disabled={loading}
            title="Download current list as CSV"
          >
            <Download size={15} />
            Export CSV
          </button>
          <button
            type="button"
            className="nht-icon-btn"
            onClick={() => void loadData(true)}
            disabled={refreshing}
            title="Refresh SEO audit & links"
            aria-label="Refresh SEO audit and links"
          >
            <RefreshCw size={16} className={refreshing ? 'spin' : undefined} />
          </button>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {/* Interactive KPI Summary Strip */}
      <div className="nht-seo-kpi-grid">
        <button
          type="button"
          className={`nht-seo-kpi${tab === 'metadata' && healthFilter === 'GOOD' ? ' active' : ''}`}
          onClick={() => {
            setTab('metadata');
            setHealthFilter((prev) => (prev === 'GOOD' ? 'ALL' : 'GOOD'));
          }}
        >
          <div className="nht-seo-kpi-head">
            <span>SEO Health Score</span>
            <CheckCircle2 size={15} style={{ color: '#059669' }} />
          </div>
          <div className="nht-seo-kpi-val" style={{ color: summary.healthScore >= 75 ? '#059669' : '#d97706' }}>
            {loading ? '—' : `${summary.healthScore}%`}
          </div>
          <div className="nht-seo-kpi-sub">
            {summary.healthyCount} optimized · {summary.customizedCount} of {summary.totalPages} customized
          </div>
          <div className="nht-seo-health-bar">
            <div className={`nht-seo-health-fill ${healthBarTone}`} style={{ width: `${summary.healthScore}%` }} />
          </div>
        </button>

        <button
          type="button"
          className={`nht-seo-kpi${tab === 'metadata' && healthFilter === 'ATTENTION' ? ' active' : ''}`}
          onClick={() => {
            setTab('metadata');
            setHealthFilter((prev) => (prev === 'ATTENTION' ? 'ALL' : 'ATTENTION'));
          }}
        >
          <div className="nht-seo-kpi-head">
            <span>Needs Attention</span>
            <AlertTriangle size={15} style={{ color: summary.needsAttentionCount > 0 ? '#d97706' : '#059669' }} />
          </div>
          <div className="nht-seo-kpi-val" style={{ color: summary.needsAttentionCount > 0 ? '#b45309' : '#059669' }}>
            {loading ? '—' : summary.needsAttentionCount}
          </div>
          <div className="nht-seo-kpi-sub">
            {summary.missingSeoCount} missing SEO
            {duplicateItemsCount > 0 ? ` · ${duplicateItemsCount} duplicate` : ''}
          </div>
        </button>

        <button
          type="button"
          className={`nht-seo-kpi${tab === 'metadata' && healthFilter === 'HIDDEN' ? ' active' : ''}`}
          onClick={() => {
            setTab('metadata');
            setHealthFilter((prev) => (prev === 'HIDDEN' ? 'ALL' : 'HIDDEN'));
          }}
        >
          <div className="nht-seo-kpi-head">
            <span>Google Visibility</span>
            <Eye size={15} style={{ color: 'var(--nht-navy)' }} />
          </div>
          <div className="nht-seo-kpi-val">{loading ? '—' : summary.sitemapCount}</div>
          <div className="nht-seo-kpi-sub">
            In sitemap · {summary.hiddenCount} hidden (noindex)
          </div>
        </button>

        <button
          type="button"
          className={`nht-seo-kpi${tab === 'redirects' ? ' active' : ''}`}
          onClick={() => {
            setTab('redirects');
            setRedirectFilter(redirectStats.chains > 0 ? 'CHAINS' : 'ALL');
          }}
        >
          <div className="nht-seo-kpi-head">
            <span>Forwarded Links</span>
            <Link2 size={15} style={{ color: redirectStats.chains > 0 ? '#d97706' : '#059669' }} />
          </div>
          <div className="nht-seo-kpi-val">{loading ? '—' : redirectStats.active}</div>
          <div className="nht-seo-kpi-sub">
            Active · {redirectStats.paused} paused · {redirectStats.hits.toLocaleString()} hits
            {redirectStats.chains > 0 ? ` · ${redirectStats.chains} chain` : ''}
          </div>
        </button>
      </div>

      {tab === 'metadata' ? (
        <div className="cms-card">
          {orphanedSeo.length > 0 && canManageSeo && (
            <div className="nht-seo-banner">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertTriangle size={16} />
                <span>
                  <strong>{orphanedSeo.length}</strong> old SEO record{orphanedSeo.length === 1 ? '' : 's'} belong to deleted pages.
                </span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={deleting}
                onClick={() => void handleCleanupOrphans()}
              >
                Clean Up Stale Records
              </button>
            </div>
          )}

          <div className="nht-seo-toolbar">
            <div className="nht-search-input-wrap">
              <Search size={15} className="nht-search-icon" />
              <input
                type="text"
                value={seoSearch}
                onChange={(e) => setSeoSearch(e.target.value)}
                placeholder="Search by page name, URL path, Google title, or description…"
                aria-label="Search Google listings"
              />
              {seoSearch && (
                <button
                  type="button"
                  className="nht-search-clear"
                  onClick={() => setSeoSearch('')}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <select
              className="nht-seo-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'issues' | 'alpha' | 'updated' | 'priority')}
              aria-label="Sort listings"
            >
              <option value="issues">Sort: Issues first</option>
              <option value="alpha">Sort: Page name (A–Z)</option>
              <option value="updated">Sort: Recently updated</option>
              <option value="priority">Sort: Sitemap priority</option>
            </select>

            {canManageSeo && (
              <button type="button" className="btn btn-primary btn-sm" onClick={openNewSeoModal}>
                + Customize a Page
              </button>
            )}
          </div>

          <div className="nht-seo-filter-rows">
            <div className="nht-seo-pill-row">
              <span className="nht-seo-pill-label">Type</span>
              <button
                type="button"
                className={`nht-pill-btn${typeFilter === 'ALL' ? ' active' : ''}`}
                onClick={() => setTypeFilter('ALL')}
              >
                All <span className="nht-pill-count">{typeCounts.ALL || 0}</span>
              </button>
              {ENTITY_TYPE_LABELS.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  className={`nht-pill-btn${typeFilter === t.value ? ' active' : ''}`}
                  onClick={() => setTypeFilter(t.value)}
                >
                  {t.shortLabel} <span className="nht-pill-count">{typeCounts[t.value] || 0}</span>
                </button>
              ))}
            </div>

            <div className="nht-seo-pill-row">
              <span className="nht-seo-pill-label">Health</span>
              {(
                [
                  ['ALL', 'All Pages', summary.totalPages],
                  ['ATTENTION', 'Needs Attention', summary.needsAttentionCount],
                  ['MISSING', 'Missing SEO', summary.missingSeoCount],
                  ['GOOD', 'Optimized', summary.healthyCount],
                  ['CUSTOMIZED', 'Customized', summary.customizedCount],
                  ...(duplicateItemsCount > 0 ? [['DUPLICATES', 'Duplicates', duplicateItemsCount] as const] : []),
                  ...(summary.hiddenCount > 0 ? [['HIDDEN', 'Hidden', summary.hiddenCount] as const] : []),
                ] as Array<[typeof healthFilter, string, number]>
              ).map(([key, label, count]) => (
                <button
                  key={key}
                  type="button"
                  className={`nht-pill-btn${healthFilter === key ? ' active' : ''}`}
                  onClick={() => setHealthFilter(key)}
                >
                  {label} <span className="nht-pill-count">{count}</span>
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="nht-page-loading">Auditing Google listings across your website…</div>
          ) : filteredSeoItems.length === 0 ? (
            <div className="nht-empty-state">
              <h3>No pages match these filters</h3>
              <p style={{ margin: '0 0 12px' }}>Try clearing your search or switching back to All Pages.</p>
              {(seoSearch || typeFilter !== 'ALL' || healthFilter !== 'ALL') && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setSeoSearch('');
                    setTypeFilter('ALL');
                    setHealthFilter('ALL');
                  }}
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="nht-table-wrap">
              <table className="cms-table">
                <thead>
                  <tr>
                    <th style={{ minWidth: 210 }}>Page</th>
                    <th>Type</th>
                    <th style={{ minWidth: 260 }}>Google Snippet</th>
                    <th style={{ minWidth: 165 }}>SEO Health</th>
                    <th>Visibility</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSeoItems.map((item) => {
                    const isHidden = item.seo?.robotsDirective?.toLowerCase().includes('noindex') || false;
                    const inSitemap = item.seo ? item.seo.includeInSitemap : true;
                    const hasOgCustom = Boolean(item.seo?.ogImageId || item.seo?.ogTitle || item.seo?.ogDescription);

                    return (
                      <tr key={`${item.entityType}:${item.entityId}`}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: 600, color: 'var(--nht-navy)' }}>{item.entityTitle}</span>
                            {item.entityStatus !== 'PUBLISHED' && (
                              <span className="nht-status-pill nht-status-draft" style={{ fontSize: '0.66rem', padding: '1px 7px' }}>
                                {item.entityStatus.toLowerCase()}
                              </span>
                            )}
                          </div>
                          <a
                            href={`${SITE_ORIGIN}${item.publicPath}`}
                            target="_blank"
                            rel="noreferrer"
                            className="nht-seo-url-link"
                            title="Open live page in a new tab"
                          >
                            <span>{item.publicPath}</span>
                            <ExternalLink size={11} />
                          </a>
                        </td>

                        <td>
                          <span className="nht-seo-type-chip">{labelForType(item.entityType)}</span>
                        </td>

                        <td style={{ maxWidth: 340 }}>
                          {item.hasCustomSeo ? (
                            <>
                              <div className="nht-seo-snippet-title">
                                {item.seo?.metaTitle || <span style={{ color: 'var(--nht-muted)', fontWeight: 400 }}>Using default title</span>}
                              </div>
                              <div className="nht-seo-snippet-desc">
                                {item.seo?.metaDescription || <span style={{ fontStyle: 'italic' }}>No custom Google description set</span>}
                              </div>
                              <div style={{ display: 'flex', gap: 6, marginTop: 4, alignItems: 'center' }}>
                                {hasOgCustom && (
                                  <span className="nht-seo-issue-tag info" style={{ padding: '1px 6px' }}>
                                    Social card set
                                  </span>
                                )}
                                {item.seo?.updatedAt && (
                                  <span style={{ fontSize: '0.7rem', color: 'var(--nht-muted)' }}>
                                    Updated {formatRelativeTime(item.seo.updatedAt)}
                                  </span>
                                )}
                              </div>
                            </>
                          ) : (
                            <div style={{ fontSize: '0.82rem', color: 'var(--nht-muted)' }}>
                              Using automatic title &amp; page summary
                            </div>
                          )}
                        </td>

                        <td>
                          <span
                            className={`nht-status-pill ${
                              item.health === 'good'
                                ? 'nht-status-confirmed'
                                : item.health === 'hidden'
                                ? 'nht-status-draft'
                                : 'nht-status-pending'
                            }`}
                          >
                            {item.health === 'good'
                              ? 'Optimized'
                              : item.health === 'hidden'
                              ? 'Hidden'
                              : item.health === 'missing'
                              ? 'Missing SEO'
                              : 'Needs Tuning'}
                          </span>
                          {item.issues.length > 0 && item.health !== 'missing' && (
                            <div className="nht-seo-issue-list">
                              {item.issues.slice(0, 3).map((code) => {
                                const meta = ISSUE_META[code];
                                return (
                                  <span
                                    key={code}
                                    className={`nht-seo-issue-tag${meta?.tone === 'danger' ? ' danger' : meta?.tone === 'info' ? ' info' : ''}`}
                                  >
                                    {meta?.label || code}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </td>

                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                            <span className={`nht-status-pill ${isHidden ? 'nht-status-draft' : 'nht-status-confirmed'}`} style={{ width: 'fit-content' }}>
                              {isHidden ? <EyeOff size={11} /> : <Eye size={11} />}
                              {isHidden ? 'Hidden' : 'On Google'}
                            </span>
                            <span style={{ fontSize: '0.72rem', color: 'var(--nht-muted)' }}>
                              {inSitemap ? `Sitemap · ${item.seo?.sitemapPriority ?? 0.8}` : 'Excluded from sitemap'}
                            </span>
                          </div>
                        </td>

                        <td style={{ textAlign: 'right' }}>
                          {canManageSeo ? (
                            <div className="cms-actions-row" style={{ justifyContent: 'flex-end' }}>
                              <button
                                type="button"
                                className={`btn btn-sm ${item.hasCustomSeo ? 'btn-secondary' : 'btn-primary'}`}
                                onClick={() => openSeoEditorForItem(item)}
                              >
                                {item.hasCustomSeo ? (
                                  <>
                                    <Pencil size={13} /> Edit
                                  </>
                                ) : (
                                  <>
                                    <Sparkles size={13} /> Optimize
                                  </>
                                )}
                              </button>
                              {item.hasCustomSeo && (
                                <button
                                  type="button"
                                  className="nht-icon-btn"
                                  title="Reset to default SEO"
                                  aria-label={`Reset SEO for ${item.entityTitle}`}
                                  onClick={() =>
                                    setResetSeoTarget({
                                      entityType: item.entityType,
                                      entityId: item.entityId,
                                      title: item.entityTitle,
                                    })
                                  }
                                >
                                  <RotateCcw size={14} />
                                </button>
                              )}
                            </div>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <>
          {redirectStats.chains > 0 && (
            <div className="nht-seo-banner">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertTriangle size={16} />
                <span>
                  <strong>{redirectStats.chains}</strong> forwarded link{redirectStats.chains === 1 ? ' points' : 's point'} to another redirect (chain). Flattening chains improves Google crawl speed and page load time.
                </span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setRedirectFilter('CHAINS')}
              >
                Show Chains ({redirectStats.chains})
              </button>
            </div>
          )}

          {canManageSeo && (
            <div className="cms-card" style={{ marginBottom: 18 }}>
              <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--nht-navy)', marginBottom: 12 }}>
                Add a Forwarded Link
              </div>
              <form onSubmit={handleCreateRedirect} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <div className="form-field" style={{ marginBottom: 0, flex: '1 1 220px' }}>
                  <label htmlFor="red-src">Old Website Link *</label>
                  <input
                    id="red-src"
                    required
                    value={sourcePath}
                    onChange={(e) => setSourcePath(e.target.value)}
                    onBlur={() => setSourcePath((v) => normalizePathInput(v, false))}
                    placeholder="/old-trek-page/"
                  />
                </div>
                <div className="form-field nht-path-picker-wrap" style={{ marginBottom: 0, flex: '1.3 1 280px' }}>
                  <label htmlFor="red-dst">Send Visitors To *</label>
                  <div className="nht-path-input-row">
                    <input
                      id="red-dst"
                      required
                      value={destinationPath}
                      onChange={(e) => setDestinationPath(e.target.value)}
                      onBlur={() => setDestinationPath((v) => normalizePathInput(v, true))}
                      placeholder="/treks/everest-base-camp-trek/"
                    />
                    <DestinationPagePicker
                      pages={auditItems}
                      onPick={(path) => setDestinationPath(path)}
                    />
                  </div>
                </div>
                <div className="form-field" style={{ marginBottom: 0, flex: '0 1 225px' }}>
                  <label htmlFor="red-type">How Long?</label>
                  <select
                    id="red-type"
                    value={redirectType}
                    onChange={(e) => setRedirectType(e.target.value as 'PERMANENT_301' | 'TEMPORARY_302')}
                  >
                    <option value="PERMANENT_301">301 · Permanent (recommended)</option>
                    <option value="TEMPORARY_302">302 · Temporary forward</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={creatingRedirect || Boolean(quickRedirectWarning)}
                >
                  {creatingRedirect ? 'Adding…' : '+ Forward Link'}
                </button>
              </form>
              {quickRedirectWarning && (
                <div style={{ marginTop: 8, fontSize: '0.8rem', color: '#b45309', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <AlertTriangle size={14} />
                  <span>{quickRedirectWarning}</span>
                </div>
              )}
            </div>
          )}

          <div className="cms-card">
            <div className="nht-seo-toolbar">
              <div className="nht-search-input-wrap">
                <Search size={15} className="nht-search-icon" />
                <input
                  type="text"
                  value={redirectSearch}
                  onChange={(e) => setRedirectSearch(e.target.value)}
                  placeholder="Search old links or destinations…"
                  aria-label="Search forwarded links"
                />
                {redirectSearch && (
                  <button
                    type="button"
                    className="nht-search-clear"
                    onClick={() => setRedirectSearch('')}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="nht-seo-pill-row">
                {(
                  [
                    ['ALL', 'All', redirects.length],
                    ['ACTIVE', 'Active', redirectStats.active],
                    ['PAUSED', 'Paused', redirectStats.paused],
                    ['301', '301 Permanent', redirects.filter((r) => r.redirectType === 'PERMANENT_301').length],
                    ['302', '302 Temporary', redirects.filter((r) => r.redirectType === 'TEMPORARY_302').length],
                    ...(redirectStats.chains > 0 ? [['CHAINS', 'Chains', redirectStats.chains] as const] : []),
                  ] as Array<[typeof redirectFilter, string, number]>
                ).map(([key, label, count]) => (
                  <button
                    key={key}
                    type="button"
                    className={`nht-pill-btn${redirectFilter === key ? ' active' : ''}`}
                    onClick={() => setRedirectFilter(key)}
                  >
                    {label} <span className="nht-pill-count">{count}</span>
                  </button>
                ))}
              </div>
            </div>

            {canManageSeo && selectedRedirectIds.size > 0 && (
              <div className="nht-bulk-bar">
                <span>
                  <strong>{selectedRedirectIds.size}</strong> link{selectedRedirectIds.size === 1 ? '' : 's'} selected
                </span>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={bulkBusy}
                    onClick={() => void handleBulkRedirectAction('activate')}
                  >
                    Activate
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={bulkBusy}
                    onClick={() => void handleBulkRedirectAction('pause')}
                  >
                    Pause
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={bulkBusy}
                    onClick={() => setConfirmBulkDelete(true)}
                  >
                    Remove Selected
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSelectedRedirectIds(new Set())}
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            {loading ? (
              <div className="nht-page-loading">Loading forwarded links…</div>
            ) : filteredRedirects.length === 0 ? (
              <div className="nht-empty-state">
                <h3>{redirects.length === 0 ? 'No forwarded links yet' : 'No matching links found'}</h3>
                <p style={{ margin: 0 }}>
                  {redirects.length === 0
                    ? 'If you ever rename a page, add a forward above so Google and past travelers still reach it.'
                    : 'Try adjusting your search or filter pills.'}
                </p>
              </div>
            ) : (
              <div className="nht-table-wrap">
                <table className="cms-table">
                  <thead>
                    <tr>
                      {canManageSeo && (
                        <th style={{ width: 34 }}>
                          <input
                            type="checkbox"
                            checked={allVisibleRedirectsSelected}
                            onChange={toggleSelectAllRedirects}
                            aria-label="Select all visible links"
                          />
                        </th>
                      )}
                      <th>Old Link</th>
                      <th>New Destination</th>
                      <th>Type</th>
                      <th>Hits</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRedirects.map((r) => {
                      const isChained = Boolean(r.chainDepth && r.chainDepth > 0 && r.finalDestination);
                      const destHref = r.destinationPath.startsWith('http')
                        ? r.destinationPath
                        : `${SITE_ORIGIN}${r.destinationPath}`;

                      return (
                        <tr key={r.id}>
                          {canManageSeo && (
                            <td>
                              <input
                                type="checkbox"
                                checked={selectedRedirectIds.has(r.id)}
                                onChange={() => toggleSelectRedirect(r.id)}
                                aria-label={`Select redirect ${r.sourcePath}`}
                              />
                            </td>
                          )}
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <code className="nht-code-path">{r.sourcePath}</code>
                              <button
                                type="button"
                                className="nht-icon-btn"
                                style={{ width: 26, height: 26 }}
                                title="Copy full old URL"
                                aria-label={`Copy ${r.sourcePath}`}
                                onClick={() => handleCopyUrl(r.sourcePath)}
                              >
                                <Copy size={13} />
                              </button>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                              <ArrowRight size={14} style={{ color: 'var(--nht-muted)', flexShrink: 0 }} />
                              <code className="nht-code-path">{r.destinationPath}</code>
                            </div>
                            {isChained && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 5, flexWrap: 'wrap' }}>
                                <span className="nht-seo-issue-tag">
                                  Chains → {r.finalDestination}
                                </span>
                                {canManageSeo && (
                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                                    disabled={togglingRedirectId === r.id}
                                    onClick={() => void handleFlattenChain(r)}
                                  >
                                    Flatten
                                  </button>
                                )}
                              </div>
                            )}
                            {r.hasLoop && (
                              <div style={{ marginTop: 5 }}>
                                <span className="nht-seo-issue-tag danger">Redirect loop detected</span>
                              </div>
                            )}
                          </td>
                          <td>
                            <span className="nht-seo-type-chip">
                              {r.redirectType === 'PERMANENT_301' ? '301 Permanent' : '302 Temporary'}
                            </span>
                          </td>
                          <td style={{ fontVariantNumeric: 'tabular-nums', color: 'var(--nht-muted)', fontSize: '0.84rem' }}>
                            {(r.hitCount ?? 0).toLocaleString()}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="nht-status-toggle-btn"
                              disabled={!canManageSeo || togglingRedirectId === r.id}
                              title={canManageSeo ? 'Click to toggle Active / Paused' : undefined}
                              onClick={() => void handleToggleRedirectActive(r)}
                            >
                              <span className={`nht-status-pill ${r.isActive ? 'nht-status-confirmed' : 'nht-status-draft'}`}>
                                {togglingRedirectId === r.id ? 'Updating…' : r.isActive ? 'Active' : 'Paused'}
                              </span>
                            </button>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div className="cms-actions-row" style={{ justifyContent: 'flex-end' }}>
                              <a
                                href={destHref}
                                target="_blank"
                                rel="noreferrer"
                                className="nht-icon-btn"
                                title="Open destination page"
                                aria-label={`Open ${r.destinationPath}`}
                              >
                                <ExternalLink size={14} />
                              </a>
                              {canManageSeo && (
                                <>
                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    onClick={() =>
                                      setEditingRedirect({
                                        id: r.id,
                                        sourcePath: r.sourcePath,
                                        destinationPath: r.destinationPath,
                                        redirectType: r.redirectType,
                                        isActive: r.isActive,
                                      })
                                    }
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    className="nht-icon-btn"
                                    title="Remove forward"
                                    aria-label={`Remove redirect ${r.sourcePath}`}
                                    onClick={() => setDeleteRedirectTarget(r)}
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Edit Redirect Modal */}
      {editingRedirect && (
        <Modal title="Edit Forwarded Link" maxWidth={560} onClose={() => setEditingRedirect(null)}>
          <form onSubmit={handleSaveRedirect}>
            <div className="form-field">
              <label htmlFor="edit-red-src">Old Website Link *</label>
              <input
                id="edit-red-src"
                required
                value={editingRedirect.sourcePath}
                onChange={(e) => setEditingRedirect({ ...editingRedirect, sourcePath: e.target.value })}
                onBlur={() =>
                  setEditingRedirect((prev) =>
                    prev ? { ...prev, sourcePath: normalizePathInput(prev.sourcePath, false) } : null
                  )
                }
              />
            </div>
            <div className="form-field nht-path-picker-wrap">
              <label htmlFor="edit-red-dst">Send Visitors To *</label>
              <div className="nht-path-input-row">
                <input
                  id="edit-red-dst"
                  required
                  value={editingRedirect.destinationPath}
                  onChange={(e) => setEditingRedirect({ ...editingRedirect, destinationPath: e.target.value })}
                  onBlur={() =>
                    setEditingRedirect((prev) =>
                      prev ? { ...prev, destinationPath: normalizePathInput(prev.destinationPath, true) } : null
                    )
                  }
                />
                <DestinationPagePicker
                  pages={auditItems}
                  onPick={(path) => setEditingRedirect({ ...editingRedirect, destinationPath: path })}
                />
              </div>
            </div>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="edit-red-type">How Long?</label>
                <select
                  id="edit-red-type"
                  value={editingRedirect.redirectType}
                  onChange={(e) => setEditingRedirect({ ...editingRedirect, redirectType: e.target.value })}
                >
                  <option value="PERMANENT_301">301 · Moved permanently (recommended)</option>
                  <option value="TEMPORARY_302">302 · Temporary forward</option>
                </select>
              </div>
              <div className="form-field" style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 8 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={editingRedirect.isActive}
                    onChange={(e) => setEditingRedirect({ ...editingRedirect, isActive: e.target.checked })}
                    style={{ width: 'auto' }}
                  />
                  Forward is active
                </label>
              </div>
            </div>
            <div className="cms-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setEditingRedirect(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={savingRedirect}>
                {savingRedirect ? 'Saving…' : 'Save Forward'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Upgraded Google Listing & Social Share Editor Modal */}
      {editingSeo && (() => {
        const titleMeter = getTitleMeterState(editingSeo.metaTitle.trim().length);
        const descMeter = getDescMeterState(editingSeo.metaDescription.trim().length);
        const previewTitle = editingSeo.metaTitle.trim() || editingSeo.entityTitle || 'Your Page Title';
        const previewDesc =
          editingSeo.metaDescription.trim() ||
          editingSeo.fallbackDescription ||
          'Your description will appear under the link in Google search results.';
        const ogPreviewTitle = editingSeo.ogTitle.trim() || previewTitle;
        const ogPreviewDesc = editingSeo.ogDescription.trim() || previewDesc;
        const ogPreviewImg = editingSeo.ogImageUrl || editingSeo.fallbackImageUrl;

        const titleOk = editingSeo.metaTitle.trim().length >= 25 && editingSeo.metaTitle.trim().length <= 60;
        const descOk = editingSeo.metaDescription.trim().length >= 70 && editingSeo.metaDescription.trim().length <= 160;

        return (
          <Modal
            title={editingSeo.isNew ? 'Customize Google Listing' : `Google Listing — ${editingSeo.entityTitle}`}
            maxWidth={760}
            onClose={() => setEditingSeo(null)}
          >
            <form onSubmit={handleSaveSeo}>
              {editingSeo.isNew && (
                <div className="cms-form-grid" style={{ marginBottom: 14 }}>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label htmlFor="seo-type">What kind of page?</label>
                    <select
                      id="seo-type"
                      value={editingSeo.entityType}
                      onChange={(e) => {
                        setPickerSearch('');
                        setEditingSeo({
                          ...editingSeo,
                          entityType: e.target.value,
                          entityId: '',
                          entityTitle: '',
                          publicPath: '',
                          fallbackDescription: '',
                          fallbackImageUrl: null,
                          hasExistingSeo: false,
                        });
                      }}
                    >
                      {ENTITY_TYPE_LABELS.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label htmlFor="seo-search-page">Filter by name or URL</label>
                    <input
                      id="seo-search-page"
                      value={pickerSearch}
                      onChange={(e) => setPickerSearch(e.target.value)}
                      placeholder="Type a trip, region, or article name…"
                    />
                  </div>
                  <div className="form-field" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                    <label htmlFor="seo-pick-page">Choose Page *</label>
                    <select
                      id="seo-pick-page"
                      required
                      value={editingSeo.entityId}
                      onChange={(e) => {
                        const chosen = modalPickerOptions.find((o) => o.entityId === e.target.value);
                        if (!chosen) return;
                        const seo = chosen.seo;
                        const isHidden = seo?.robotsDirective?.toLowerCase().includes('noindex') || false;
                        setEditingSeo({
                          ...editingSeo,
                          hasExistingSeo: chosen.hasCustomSeo,
                          entityId: chosen.entityId,
                          entityTitle: chosen.entityTitle,
                          publicPath: chosen.publicPath,
                          fallbackDescription: chosen.fallbackDescription || '',
                          fallbackImageUrl: chosen.fallbackImageUrl || null,
                          metaTitle: seo?.metaTitle || '',
                          metaDescription: seo?.metaDescription || '',
                          canonicalUrl: seo?.canonicalUrl || '',
                          showOnGoogle: !isHidden,
                          ogTitle: seo?.ogTitle || '',
                          ogDescription: seo?.ogDescription || '',
                          ogImageId: seo?.ogImageId || null,
                          ogImageUrl: seo?.ogImage?.secureUrl || null,
                          ogImageTitle: seo?.ogImage?.title || seo?.ogImage?.altText || null,
                          includeInSitemap: seo ? seo.includeInSitemap : true,
                          sitemapPriority: String(seo?.sitemapPriority ?? 0.8),
                        });
                      }}
                    >
                      <option value="">Select a page ({modalPickerOptions.length} available)…</option>
                      {modalPickerOptions.map((o) => (
                        <option key={o.entityId} value={o.entityId}>
                          {o.entityTitle} ({o.publicPath}) — {o.hasCustomSeo ? 'Customized' : 'Needs SEO'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Live SEO Checklist & Auto-Fill Bar */}
              <div className="nht-seo-check-strip" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <span className={`nht-seo-check-chip ${titleOk ? 'pass' : 'warn'}`}>
                    {titleOk ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
                    Title {titleOk ? 'optimal' : 'needs tuning'}
                  </span>
                  <span className={`nht-seo-check-chip ${descOk ? 'pass' : 'warn'}`}>
                    {descOk ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
                    Description {descOk ? 'optimal' : 'needs tuning'}
                  </span>
                  <span className={`nht-seo-check-chip ${editingSeo.showOnGoogle ? 'pass' : 'warn'}`}>
                    {editingSeo.showOnGoogle ? <Eye size={12} /> : <EyeOff size={12} />}
                    {editingSeo.showOnGoogle ? 'Indexed' : 'Noindex'}
                  </span>
                  {ogPreviewImg && (
                    <span className="nht-seo-check-chip pass">
                      <CheckCircle2 size={12} />
                      Share photo ready
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleAutoFillSeo}
                  disabled={!editingSeo.entityTitle}
                  title="Generate a best-practice Google title and description from this page"
                >
                  <Sparkles size={13} />
                  Auto-Fill Best Practice
                </button>
              </div>

              <div className="form-field">
                <label htmlFor="seo-meta-title">
                  Google Title
                  <span className={`nht-char-meter${titleMeter.cls === 'over' || titleMeter.cls === 'warn' ? ' warn' : ''}`}>
                    {titleMeter.hint}
                  </span>
                </label>
                <input
                  id="seo-meta-title"
                  maxLength={120}
                  value={editingSeo.metaTitle}
                  onChange={(e) => setEditingSeo({ ...editingSeo, metaTitle: e.target.value })}
                  placeholder={buildSuggestedTitle(editingSeo.entityTitle || 'Everest Base Camp Trek')}
                />
                <div className="nht-meter-track">
                  <div className={`nht-meter-fill ${titleMeter.cls}`} style={{ width: `${titleMeter.pct}%` }} />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="seo-meta-desc">
                  Google Description
                  <span className={`nht-char-meter${descMeter.cls === 'over' || descMeter.cls === 'warn' ? ' warn' : ''}`}>
                    {descMeter.hint}
                  </span>
                </label>
                <textarea
                  id="seo-meta-desc"
                  rows={3}
                  maxLength={320}
                  value={editingSeo.metaDescription}
                  onChange={(e) => setEditingSeo({ ...editingSeo, metaDescription: e.target.value })}
                  placeholder="Write a clear, inviting summary explaining what travelers experience on this page."
                />
                <div className="nht-meter-track">
                  <div className={`nht-meter-fill ${descMeter.cls}`} style={{ width: `${descMeter.pct}%` }} />
                </div>
              </div>

              {/* Interactive Live SERP & Social Card Preview */}
              <div className="nht-preview-box">
                <div className="nht-preview-tabs">
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--nht-navy)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Live Preview
                  </span>
                  <div className="nht-preview-tab-group" role="tablist" aria-label="Preview format">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={previewMode === 'desktop'}
                      className={`nht-preview-tab${previewMode === 'desktop' ? ' active' : ''}`}
                      onClick={() => setPreviewMode('desktop')}
                    >
                      <Monitor size={13} /> Google Desktop
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={previewMode === 'mobile'}
                      className={`nht-preview-tab${previewMode === 'mobile' ? ' active' : ''}`}
                      onClick={() => setPreviewMode('mobile')}
                    >
                      <Smartphone size={13} /> Google Mobile
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={previewMode === 'social'}
                      className={`nht-preview-tab${previewMode === 'social' ? ' active' : ''}`}
                      onClick={() => setPreviewMode('social')}
                    >
                      <Share2 size={13} /> Social Share
                    </button>
                  </div>
                </div>

                {previewMode === 'social' ? (
                  <div className="nht-og-card">
                    <div className="nht-og-image-wrap">
                      {ogPreviewImg ? (
                        <img src={ogPreviewImg} alt={editingSeo.ogImageTitle || ogPreviewTitle} />
                      ) : (
                        <span>No share photo selected — pick one in Social &amp; Advanced below</span>
                      )}
                    </div>
                    <div className="nht-og-body">
                      <div className="nht-og-domain">namastehikingtrek.com</div>
                      <div className="nht-og-title">{ogPreviewTitle}</div>
                      <div className="nht-og-desc">
                        {ogPreviewDesc.length > 155 ? `${ogPreviewDesc.slice(0, 152)}…` : ogPreviewDesc}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className={`nht-serp-card${previewMode === 'mobile' ? ' mobile' : ''}`}>
                    <div className="nht-serp-site-row">
                      <span className="nht-serp-favicon">NH</span>
                      <div style={{ minWidth: 0 }}>
                        <div className="nht-serp-site-name">{SITE_BRAND}</div>
                        <div className="nht-serp-breadcrumb">
                          {formatGoogleBreadcrumb(editingSeo.publicPath || '/your-page/')}
                        </div>
                      </div>
                    </div>
                    <div className="nht-serp-title">
                      {previewTitle.length > 63 ? `${previewTitle.slice(0, 60)}…` : previewTitle}
                    </div>
                    <div className="nht-serp-desc">
                      {previewDesc.length > 163 ? `${previewDesc.slice(0, 160)}…` : previewDesc}
                    </div>
                  </div>
                )}
              </div>

              {/* Search Visibility & Sitemap Cards */}
              <div className="nht-toggle-card-grid">
                <label className="nht-toggle-card">
                  <input
                    type="checkbox"
                    checked={editingSeo.showOnGoogle}
                    onChange={(e) => setEditingSeo({ ...editingSeo, showOnGoogle: e.target.checked })}
                  />
                  <div>
                    <div className="nht-toggle-card-title">Show on Google Search</div>
                    <div className="nht-toggle-card-sub">Allow Google and search engines to index and show this page.</div>
                  </div>
                </label>
                <label className="nht-toggle-card">
                  <input
                    type="checkbox"
                    checked={editingSeo.includeInSitemap}
                    onChange={(e) => setEditingSeo({ ...editingSeo, includeInSitemap: e.target.checked })}
                  />
                  <div>
                    <div className="nht-toggle-card-title">Include in Sitemap</div>
                    <div className="nht-toggle-card-sub">List this page in sitemap.xml so search crawlers find updates faster.</div>
                  </div>
                </label>
              </div>

              {/* Collapsible Social Sharing & Advanced SEO */}
              <div className="nht-advanced-box">
                <button
                  type="button"
                  className="nht-advanced-trigger"
                  onClick={() => setShowAdvancedSeo((v) => !v)}
                  aria-expanded={showAdvancedSeo}
                >
                  <span>Social Sharing (WhatsApp / Facebook) &amp; Advanced SEO</span>
                  {showAdvancedSeo ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>

                {showAdvancedSeo && (
                  <div className="nht-advanced-body">
                    <div className="form-field">
                      <label>Social Share Photo (Open Graph Image)</label>
                      <div className="nht-img-field-row">
                        {editingSeo.ogImageUrl ? (
                          <img
                            src={editingSeo.ogImageUrl}
                            alt={editingSeo.ogImageTitle || 'Social share preview'}
                            className="nht-img-preview"
                          />
                        ) : editingSeo.fallbackImageUrl ? (
                          <img
                            src={editingSeo.fallbackImageUrl}
                            alt="Page cover fallback"
                            className="nht-img-preview"
                            style={{ opacity: 0.75 }}
                          />
                        ) : null}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setOgPickerOpen(true)}
                        >
                          <ImagePlus size={14} />
                          {editingSeo.ogImageUrl ? 'Change Photo' : 'Choose Share Photo'}
                        </button>
                        {editingSeo.ogImageId && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() =>
                              setEditingSeo({
                                ...editingSeo,
                                ogImageId: null,
                                ogImageUrl: null,
                                ogImageTitle: null,
                              })
                            }
                          >
                            Use Page Cover
                          </button>
                        )}
                      </div>
                      <span className="nht-field-hint">
                        Recommended 1200 × 630 px. Shown when someone shares this link on WhatsApp, Facebook, or LinkedIn.
                      </span>
                    </div>

                    <div className="cms-form-grid">
                      <div className="form-field">
                        <label htmlFor="seo-og-title">Social Share Title (Optional)</label>
                        <input
                          id="seo-og-title"
                          maxLength={120}
                          value={editingSeo.ogTitle}
                          onChange={(e) => setEditingSeo({ ...editingSeo, ogTitle: e.target.value })}
                          placeholder="Leave blank to reuse Google Title"
                        />
                      </div>
                      <div className="form-field">
                        <label htmlFor="seo-priority">Sitemap Priority</label>
                        <select
                          id="seo-priority"
                          value={editingSeo.sitemapPriority}
                          onChange={(e) => setEditingSeo({ ...editingSeo, sitemapPriority: e.target.value })}
                        >
                          <option value="1.0">1.0 — Highest (Homepage)</option>
                          <option value="0.9">0.9 — Major Hub / Region</option>
                          <option value="0.8">0.8 — Standard Trek / Tour (default)</option>
                          <option value="0.6">0.6 — Guide / Blog / Info</option>
                          <option value="0.4">0.4 — Supporting Page</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-field">
                      <label htmlFor="seo-og-desc">Social Share Description (Optional)</label>
                      <textarea
                        id="seo-og-desc"
                        rows={2}
                        maxLength={320}
                        value={editingSeo.ogDescription}
                        onChange={(e) => setEditingSeo({ ...editingSeo, ogDescription: e.target.value })}
                        placeholder="Leave blank to reuse Google Description"
                      />
                    </div>

                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label htmlFor="seo-canonical">Canonical URL (Optional)</label>
                      <input
                        id="seo-canonical"
                        type="url"
                        maxLength={500}
                        value={editingSeo.canonicalUrl}
                        onChange={(e) => setEditingSeo({ ...editingSeo, canonicalUrl: e.target.value })}
                        placeholder={`${SITE_ORIGIN}${editingSeo.publicPath || '/'}`}
                      />
                      <span className="nht-field-hint">
                        Only set this if another URL is the official main version of this page.
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="cms-modal-footer" style={{ justifyContent: 'space-between' }}>
                <div>
                  {editingSeo.hasExistingSeo && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        setResetSeoTarget({
                          entityType: editingSeo.entityType,
                          entityId: editingSeo.entityId,
                          title: editingSeo.entityTitle,
                        })
                      }
                    >
                      <RotateCcw size={13} /> Reset to Defaults
                    </button>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditingSeo(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={savingSeo}>
                    {savingSeo ? 'Saving…' : 'Save Google Listing'}
                  </button>
                </div>
              </div>
            </form>
          </Modal>
        );
      })()}

      {/* OG Image Media Picker */}
      {ogPickerOpen && editingSeo && (
        <MediaPickerModal
          title="Choose Social Share Photo"
          selectedId={editingSeo.ogImageId}
          onSelect={(item: PickableMedia) => {
            setEditingSeo({
              ...editingSeo,
              ogImageId: item.id,
              ogImageUrl: item.secureUrl,
              ogImageTitle: item.title || item.altText || null,
            });
            setOgPickerOpen(false);
          }}
          onClose={() => setOgPickerOpen(false)}
        />
      )}

      {/* Confirm Delete Redirect */}
      {deleteRedirectTarget && (
        <ConfirmDialog
          title="Remove Forwarded Link?"
          description={`Visitors opening "${deleteRedirectTarget.sourcePath}" will no longer be forwarded automatically.`}
          confirmLabel="Remove Forward"
          danger
          busy={deleting}
          onConfirm={() => void handleConfirmDeleteRedirect()}
          onCancel={() => setDeleteRedirectTarget(null)}
        />
      )}

      {/* Confirm Reset SEO */}
      {resetSeoTarget && (
        <ConfirmDialog
          title="Reset Google Listing to Defaults?"
          description={`Remove custom Google title, description, and social tags for "${resetSeoTarget.title}"? The page itself will not be deleted.`}
          confirmLabel="Reset to Defaults"
          danger
          busy={deleting}
          onConfirm={() => void handleConfirmResetSeo()}
          onCancel={() => setResetSeoTarget(null)}
        />
      )}

      {/* Confirm Bulk Delete Redirects */}
      {confirmBulkDelete && (
        <ConfirmDialog
          title={`Remove ${selectedRedirectIds.size} Forwarded Links?`}
          description="Selected old links will stop forwarding immediately. This action cannot be undone."
          confirmLabel="Remove Selected"
          danger
          busy={bulkBusy}
          onConfirm={() => void handleBulkRedirectAction('delete')}
          onCancel={() => setConfirmBulkDelete(false)}
        />
      )}
    </div>
  );
}
