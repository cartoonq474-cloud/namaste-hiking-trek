import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Eye,
  Globe,
  HelpCircle,
  ImagePlus,
  LayoutGrid,
  List,
  MessageSquare,
  MessageSquareQuote,
  Mountain,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { MediaPickerModal, PickableMedia } from '../components/ui/MediaPickerModal';
import { useToast } from '../components/ui/ToastContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { formatApiError } from '../lib/errorFormat';
import {
  getFaqCategoryLabel,
  getReviewPlatformMeta,
  GLOBAL_FAQ_CATEGORIES,
  REVIEW_PLATFORMS,
  TREK_FAQ_CATEGORIES,
} from '../lib/faqPresets';
import { RichTextarea } from '../components/ui/RichTextEditor';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';
const REVIEWS_PER_PAGE = 18;
const FAQS_PER_PAGE = 20;

interface PackageRef {
  id: string;
  title: string;
  slug: string;
}

interface FaqRow {
  id: string;
  question: string;
  answer: string;
  category: string;
  trekkingPackageId?: string | null;
  tourPackageId?: string | null;
  trekkingPackage?: PackageRef | null;
  tourPackage?: PackageRef | null;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED' | string;
  isFeatured: boolean;
  sortOrder: number;
  createdAt?: string;
}

interface TestimonialRow {
  id: string;
  authorName: string;
  authorCountry: string | null;
  authorAvatarId?: string | null;
  authorAvatar?: {
    id: string;
    secureUrl: string;
    title?: string | null;
    altText?: string | null;
  } | null;
  rating: number;
  title?: string | null;
  content: string;
  tripTaken: string | null;
  trekkingPackageId?: string | null;
  tourPackageId?: string | null;
  trekkingPackage?: PackageRef | null;
  tourPackage?: PackageRef | null;
  sourcePlatform?: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED' | string;
  isFeatured: boolean;
  sortOrder: number;
  reviewedAt?: string | null;
  createdAt?: string;
}

interface TestimonialFormState {
  id?: string;
  authorName: string;
  authorCountry: string;
  tripScope: 'none' | 'trek' | 'tour';
  trekkingPackageId: string;
  tourPackageId: string;
  tripTaken: string;
  title: string;
  rating: number;
  sourcePlatform: string;
  reviewedAt: string;
  content: string;
  status: string;
  isFeatured: boolean;
  sortOrder: string;
  avatar: PickableMedia | null;
  clearAvatar: boolean;
}

interface FaqFormState {
  id?: string;
  scope: 'global' | 'trek' | 'tour';
  trekkingPackageId: string;
  tourPackageId: string;
  question: string;
  answer: string;
  category: string;
  customCategory: string;
  status: string;
  isFeatured: boolean;
  sortOrder: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function toDateInputValue(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

function formatShortDate(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function getStatusPillClass(status: string): string {
  if (status === 'PUBLISHED') return 'nht-tf-pill pub';
  if (status === 'ARCHIVED') return 'nht-tf-pill archived';
  return 'nht-tf-pill draft';
}

function getFaqScope(f: FaqRow): 'global' | 'trek' | 'tour' {
  if (f.trekkingPackageId || f.trekkingPackage) return 'trek';
  if (f.tourPackageId || f.tourPackage) return 'tour';
  return 'global';
}

export function TestimonialsFaqsPage() {
  const { hasPermission } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const canManageTestimonials = hasPermission('testimonials:manage');
  const canManageFaqs = hasPermission('faqs:manage');
  const canReadPackages = hasPermission('packages:read');
  const canReadTours = hasPermission('tours:read');

  const urlTab = searchParams.get('tab');
  const defaultTab: 'testimonials' | 'faqs' =
    urlTab === 'faqs' && canManageFaqs
      ? 'faqs'
      : urlTab === 'testimonials' && canManageTestimonials
        ? 'testimonials'
        : canManageTestimonials
          ? 'testimonials'
          : 'faqs';

  const [tab, setTab] = useState<'testimonials' | 'faqs'>(defaultTab);
  const [faqs, setFaqs] = useState<FaqRow[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRow[]>([]);
  const [trekOptions, setTrekOptions] = useState<PackageRef[]>([]);
  const [tourOptions, setTourOptions] = useState<PackageRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modals & Delete confirm
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'faq' | 'testimonial' | 'bulk_faq' | 'bulk_testimonial';
    id?: string;
    ids?: string[];
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);

  const [testimonialModal, setTestimonialModal] = useState<TestimonialFormState | null>(null);
  const [savingTestimonial, setSavingTestimonial] = useState(false);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);

  const [faqModal, setFaqModal] = useState<FaqFormState | null>(null);
  const [savingFaq, setSavingFaq] = useState(false);

  // Testimonials Filters & UI State
  const [revSearch, setRevSearch] = useState('');
  const [revPlatform, setRevPlatform] = useState<string>('all');
  const [revStatus, setRevStatus] = useState<string>('all');
  const [revRating, setRevRating] = useState<string>('all');
  const [revFeaturedOnly, setRevFeaturedOnly] = useState(false);
  const [revSort, setRevSort] = useState<'featured' | 'newest' | 'rating' | 'author'>('featured');
  const [revViewMode, setRevViewMode] = useState<'cards' | 'table'>('cards');
  const [revPage, setRevPage] = useState(1);
  const [expandedRevIds, setExpandedRevIds] = useState<Record<string, boolean>>({});
  const [selectedRevIds, setSelectedRevIds] = useState<Set<string>>(new Set());

  // FAQs Filters & UI State
  const [faqScope, setFaqScope] = useState<'global' | 'trek' | 'tour' | 'all'>('global');
  const [faqCategory, setFaqCategory] = useState<string>('all');
  const [faqStatus, setFaqStatus] = useState<string>('all');
  const [faqPackageId, setFaqPackageId] = useState<string>('all');
  const [faqSearch, setFaqSearch] = useState('');
  const [faqViewMode, setFaqViewMode] = useState<'manage' | 'preview'>('manage');
  const [faqPage, setFaqPage] = useState(1);
  const [expandedFaqIds, setExpandedFaqIds] = useState<Record<string, boolean>>({});
  const [selectedFaqIds, setSelectedFaqIds] = useState<Set<string>>(new Set());
  const [bulkFaqCatTarget, setBulkFaqCatTarget] = useState<string>('safety');

  function switchTab(next: 'testimonials' | 'faqs') {
    setTab(next);
    setSearchParams((prev) => {
      const sp = new URLSearchParams(prev);
      sp.set('tab', next);
      return sp;
    });
  }

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [fRes, tRes, pRes, tourRes] = await Promise.all([
        canManageFaqs ? apiRequest<FaqRow[]>('/api/v1/admin/faqs') : Promise.resolve(null),
        canManageTestimonials ? apiRequest<TestimonialRow[]>('/api/v1/admin/testimonials') : Promise.resolve(null),
        canReadPackages
          ? apiRequest<PackageRef[]>('/api/v1/admin/packages?page=1&limit=100').catch(() => null)
          : Promise.resolve(null),
        canReadTours
          ? apiRequest<PackageRef[]>('/api/v1/admin/tours?page=1&limit=100').catch(() => null)
          : Promise.resolve(null),
      ]);
      if (fRes) {
        setFaqs(fRes.data);
        const hasGlobal = fRes.data.some((row) => getFaqScope(row) === 'global');
        setFaqScope((prev) => (prev === 'global' && !hasGlobal && fRes.data.length > 0 ? 'all' : prev));
      }
      if (tRes) setTestimonials(tRes.data);
      if (pRes) {
        setTrekOptions(
          [...pRes.data].sort((a, b) => a.title.localeCompare(b.title))
        );
      }
      if (tourRes) {
        setTourOptions(
          [...tourRes.data].sort((a, b) => a.title.localeCompare(b.title))
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load testimonials & FAQs');
    } finally {
      setLoading(false);
    }
  }, [canManageFaqs, canManageTestimonials, canReadPackages, canReadTours]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  // ============================================================================
  // TESTIMONIALS DERIVED METRICS & FILTERING
  // ============================================================================
  const revStats = useMemo(() => {
    const published = testimonials.filter((t) => t.status === 'PUBLISHED');
    const drafts = testimonials.filter((t) => t.status === 'DRAFT');
    const featured = testimonials.filter((t) => t.isFeatured && t.status === 'PUBLISHED');
    const avg =
      testimonials.length > 0
        ? testimonials.reduce((sum, t) => sum + (Number(t.rating) || 5), 0) / testimonials.length
        : 0;
    const fiveStarPct =
      testimonials.length > 0
        ? Math.round((testimonials.filter((t) => t.rating === 5).length / testimonials.length) * 100)
        : 0;
    const byPlatform: Record<string, number> = {};
    testimonials.forEach((t) => {
      const key = getReviewPlatformMeta(t.sourcePlatform).key;
      byPlatform[key] = (byPlatform[key] || 0) + 1;
    });
    return {
      total: testimonials.length,
      published: published.length,
      drafts: drafts.length,
      featured: featured.length,
      avgRating: avg.toFixed(1),
      fiveStarPct,
      byPlatform,
    };
  }, [testimonials]);

  const filteredTestimonials = useMemo(() => {
    const q = revSearch.trim().toLowerCase();
    const list = testimonials.filter((t) => {
      if (revPlatform !== 'all') {
        const key = getReviewPlatformMeta(t.sourcePlatform).key;
        if (key !== revPlatform) return false;
      }
      if (revStatus !== 'all' && t.status !== revStatus) return false;
      if (revRating === '5' && t.rating !== 5) return false;
      if (revRating === '4plus' && t.rating < 4) return false;
      if (revRating === '3below' && t.rating > 3) return false;
      if (revFeaturedOnly && !t.isFeatured) return false;
      if (q) {
        const hay = [
          t.authorName,
          t.authorCountry,
          t.title,
          t.content,
          t.tripTaken,
          t.sourcePlatform,
          t.trekkingPackage?.title,
          t.tourPackage?.title,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (revSort === 'newest') {
      sorted.sort((a, b) => {
        const da = new Date(a.reviewedAt || a.createdAt || 0).getTime();
        const db = new Date(b.reviewedAt || b.createdAt || 0).getTime();
        return db - da;
      });
    } else if (revSort === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating || a.sortOrder - b.sortOrder);
    } else if (revSort === 'author') {
      sorted.sort((a, b) => a.authorName.localeCompare(b.authorName));
    } else {
      sorted.sort(
        (a, b) =>
          Number(b.isFeatured) - Number(a.isFeatured) ||
          (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
      );
    }
    return sorted;
  }, [testimonials, revSearch, revPlatform, revStatus, revRating, revFeaturedOnly, revSort]);

  const revTotalPages = Math.max(1, Math.ceil(filteredTestimonials.length / REVIEWS_PER_PAGE));
  const safeRevPage = Math.min(revPage, revTotalPages);
  const paginatedTestimonials = useMemo(() => {
    const start = (safeRevPage - 1) * REVIEWS_PER_PAGE;
    return filteredTestimonials.slice(start, start + REVIEWS_PER_PAGE);
  }, [filteredTestimonials, safeRevPage]);

  useEffect(() => {
    setRevPage(1);
  }, [revSearch, revPlatform, revStatus, revRating, revFeaturedOnly, revSort]);

  // ============================================================================
  // FAQS DERIVED METRICS & FILTERING
  // ============================================================================
  const faqStats = useMemo(() => {
    let globalCount = 0;
    let trekCount = 0;
    let tourCount = 0;
    let publishedCount = 0;
    let draftCount = 0;
    let featuredCount = 0;

    faqs.forEach((f) => {
      const sc = getFaqScope(f);
      if (sc === 'global') globalCount += 1;
      else if (sc === 'trek') trekCount += 1;
      else tourCount += 1;
      if (f.status === 'PUBLISHED') publishedCount += 1;
      else if (f.status === 'DRAFT') draftCount += 1;
      if (f.isFeatured) featuredCount += 1;
    });

    return {
      total: faqs.length,
      globalCount,
      trekCount,
      tourCount,
      publishedCount,
      draftCount,
      featuredCount,
    };
  }, [faqs]);

  // Packages that actually have FAQs (for filter dropdown)
  const faqFilterPackages = useMemo(() => {
    const map = new Map<string, { id: string; title: string; kind: 'trek' | 'tour'; count: number }>();
    faqs.forEach((f) => {
      if (f.trekkingPackage && (faqScope === 'trek' || faqScope === 'all')) {
        const cur = map.get(f.trekkingPackage.id);
        if (cur) cur.count += 1;
        else map.set(f.trekkingPackage.id, { id: f.trekkingPackage.id, title: f.trekkingPackage.title, kind: 'trek', count: 1 });
      }
      if (f.tourPackage && (faqScope === 'tour' || faqScope === 'all')) {
        const cur = map.get(f.tourPackage.id);
        if (cur) cur.count += 1;
        else map.set(f.tourPackage.id, { id: f.tourPackage.id, title: f.tourPackage.title, kind: 'tour', count: 1 });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.title.localeCompare(b.title));
  }, [faqs, faqScope]);

  const scopedFaqs = useMemo(() => {
    return faqs.filter((f) => {
      if (faqScope !== 'all' && getFaqScope(f) !== faqScope) return false;
      if (faqPackageId !== 'all') {
        if (f.trekkingPackageId !== faqPackageId && f.tourPackageId !== faqPackageId) return false;
      }
      return true;
    });
  }, [faqs, faqScope, faqPackageId]);

  const faqCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    scopedFaqs.forEach((f) => {
      const cat = (f.category || 'general').trim().toLowerCase();
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [scopedFaqs]);

  const sidebarCategoryGroups = useMemo(() => {
    const knownGlobal = new Set(GLOBAL_FAQ_CATEGORIES.map((c) => c.key));
    const knownTrek = new Set<string>(TREK_FAQ_CATEGORIES.map((c) => c.key));
    const extras: string[] = [];
    Object.keys(faqCategoryCounts).forEach((k) => {
      if (!knownGlobal.has(k) && !knownTrek.has(k)) extras.push(k);
    });
    extras.sort();
    return {
      global: GLOBAL_FAQ_CATEGORIES.filter((c) => faqScope === 'global' || (faqCategoryCounts[c.key] || 0) > 0),
      standard: TREK_FAQ_CATEGORIES.filter((c) => faqScope !== 'global' || (faqCategoryCounts[c.key] || 0) > 0),
      extras,
    };
  }, [faqCategoryCounts, faqScope]);

  const filteredFaqs = useMemo(() => {
    const q = faqSearch.trim().toLowerCase();
    return scopedFaqs.filter((f) => {
      const cat = (f.category || 'general').trim().toLowerCase();
      if (faqCategory !== 'all' && cat !== faqCategory) return false;
      if (faqStatus !== 'all' && f.status !== faqStatus) return false;
      if (q) {
        const hay = [
          f.question,
          f.answer,
          cat,
          getFaqCategoryLabel(cat),
          f.trekkingPackage?.title,
          f.tourPackage?.title,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [scopedFaqs, faqCategory, faqStatus, faqSearch]);

  const faqTotalPages = Math.max(1, Math.ceil(filteredFaqs.length / FAQS_PER_PAGE));
  const safeFaqPage = Math.min(faqPage, faqTotalPages);
  const paginatedFaqs = useMemo(() => {
    const start = (safeFaqPage - 1) * FAQS_PER_PAGE;
    return filteredFaqs.slice(start, start + FAQS_PER_PAGE);
  }, [filteredFaqs, safeFaqPage]);

  useEffect(() => {
    setFaqPage(1);
    setSelectedFaqIds(new Set());
  }, [faqScope, faqCategory, faqStatus, faqPackageId, faqSearch]);

  // ============================================================================
  // TESTIMONIAL CRUD & QUICK ACTIONS
  // ============================================================================
  function openNewTestimonialModal() {
    setTestimonialModal({
      authorName: '',
      authorCountry: '',
      tripScope: 'none',
      trekkingPackageId: '',
      tourPackageId: '',
      tripTaken: '',
      title: '',
      rating: 5,
      sourcePlatform: 'google',
      reviewedAt: new Date().toISOString().slice(0, 10),
      content: '',
      status: 'PUBLISHED',
      isFeatured: true,
      sortOrder: String(testimonials.length + 1),
      avatar: null,
      clearAvatar: false,
    });
  }

  function openEditTestimonialModal(t: TestimonialRow) {
    setTestimonialModal({
      id: t.id,
      authorName: t.authorName,
      authorCountry: t.authorCountry || '',
      tripScope: t.trekkingPackageId ? 'trek' : t.tourPackageId ? 'tour' : 'none',
      trekkingPackageId: t.trekkingPackageId || '',
      tourPackageId: t.tourPackageId || '',
      tripTaken: t.tripTaken || '',
      title: t.title || '',
      rating: t.rating || 5,
      sourcePlatform: getReviewPlatformMeta(t.sourcePlatform).key,
      reviewedAt: toDateInputValue(t.reviewedAt),
      content: t.content,
      status: t.status,
      isFeatured: t.isFeatured,
      sortOrder: String(t.sortOrder ?? 0),
      avatar: t.authorAvatar
        ? {
            id: t.authorAvatar.id,
            secureUrl: t.authorAvatar.secureUrl,
            title: t.authorAvatar.title ?? null,
            altText: t.authorAvatar.altText ?? null,
          }
        : null,
      clearAvatar: false,
    });
  }

  async function handleSaveTestimonialModal(e: FormEvent) {
    e.preventDefault();
    if (!testimonialModal) return;
    setSavingTestimonial(true);

    const payload: Record<string, unknown> = {
      authorName: testimonialModal.authorName.trim(),
      authorCountry: testimonialModal.authorCountry.trim() || null,
      tripTaken: testimonialModal.tripTaken.trim() || null,
      title: testimonialModal.title.trim() || null,
      rating: testimonialModal.rating,
      sourcePlatform: testimonialModal.sourcePlatform || 'direct',
      content: testimonialModal.content.trim(),
      status: testimonialModal.status,
      isFeatured: testimonialModal.isFeatured,
      sortOrder: Math.max(0, Number(testimonialModal.sortOrder) || 0),
      trekkingPackageId:
        testimonialModal.tripScope === 'trek' && testimonialModal.trekkingPackageId
          ? testimonialModal.trekkingPackageId
          : null,
      tourPackageId:
        testimonialModal.tripScope === 'tour' && testimonialModal.tourPackageId
          ? testimonialModal.tourPackageId
          : null,
      reviewedAt: testimonialModal.reviewedAt
        ? new Date(`${testimonialModal.reviewedAt}T12:00:00.000Z`).toISOString()
        : null,
    };

    if (testimonialModal.clearAvatar) {
      payload.authorAvatarId = null;
    } else if (testimonialModal.avatar) {
      payload.authorAvatarId = testimonialModal.avatar.id;
    }

    try {
      if (testimonialModal.id) {
        const res = await apiRequest<TestimonialRow>(`/api/v1/admin/testimonials/${testimonialModal.id}`, {
          method: 'PATCH',
          body: payload,
        });
        setTestimonials((prev) => prev.map((row) => (row.id === res.data.id ? res.data : row)));
        toast.success(`Updated review from ${res.data.authorName}.`);
      } else {
        const res = await apiRequest<TestimonialRow>('/api/v1/admin/testimonials', {
          method: 'POST',
          body: payload,
        });
        setTestimonials((prev) => [res.data, ...prev]);
        toast.success(`Published review from ${res.data.authorName}.`);
      }
      setTestimonialModal(null);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not save review.').message);
    } finally {
      setSavingTestimonial(false);
    }
  }

  async function quickPatchTestimonial(id: string, patch: Record<string, unknown>, message: string) {
    try {
      const res = await apiRequest<TestimonialRow>(`/api/v1/admin/testimonials/${id}`, {
        method: 'PATCH',
        body: patch,
      });
      setTestimonials((prev) => prev.map((row) => (row.id === id ? res.data : row)));
      toast.success(message);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update review.').message);
    }
  }

  async function handleDuplicateTestimonial(t: TestimonialRow) {
    try {
      const res = await apiRequest<TestimonialRow>('/api/v1/admin/testimonials', {
        method: 'POST',
        body: {
          authorName: `${t.authorName} (Copy)`,
          authorCountry: t.authorCountry,
          authorAvatarId: t.authorAvatarId || null,
          rating: t.rating,
          title: t.title,
          content: t.content,
          tripTaken: t.tripTaken,
          trekkingPackageId: t.trekkingPackageId || null,
          tourPackageId: t.tourPackageId || null,
          sourcePlatform: t.sourcePlatform || 'direct',
          isFeatured: false,
          status: 'DRAFT',
          sortOrder: (t.sortOrder ?? 0) + 1,
        },
      });
      setTestimonials((prev) => [res.data, ...prev]);
      toast.success(`Duplicated review by ${t.authorName} as Draft.`);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not duplicate review.').message);
    }
  }

  async function executeBulkTestimonials(action: 'publish' | 'draft' | 'archive' | 'feature' | 'unfeature' | 'delete') {
    const ids = Array.from(selectedRevIds);
    if (ids.length === 0) return;
    if (action === 'delete') {
      setConfirmDelete({
        kind: 'bulk_testimonial',
        ids,
        label: `${ids.length} selected review${ids.length === 1 ? '' : 's'}`,
      });
      return;
    }
    setBulkBusy(true);
    try {
      await apiRequest('/api/v1/admin/testimonials/bulk', {
        method: 'PATCH',
        body: { ids, action },
      });
      setSelectedRevIds(new Set());
      toast.success(`Updated ${ids.length} review${ids.length === 1 ? '' : 's'}.`);
      await loadAll();
    } catch (err) {
      toast.error(formatApiError(err, 'Bulk update failed.').message);
    } finally {
      setBulkBusy(false);
    }
  }

  // ============================================================================
  // FAQ CRUD & QUICK ACTIONS
  // ============================================================================
  function openNewFaqModal() {
    const scopeDefault: 'global' | 'trek' | 'tour' =
      faqScope === 'trek' ? 'trek' : faqScope === 'tour' ? 'tour' : 'global';
    const catDefault =
      faqCategory !== 'all'
        ? faqCategory
        : scopeDefault === 'global'
          ? 'safety'
          : 'general';
    const isKnownCat =
      GLOBAL_FAQ_CATEGORIES.some((c) => c.key === catDefault) ||
      TREK_FAQ_CATEGORIES.some((c) => c.key === catDefault);

    setFaqModal({
      scope: scopeDefault,
      trekkingPackageId: scopeDefault === 'trek' && faqPackageId !== 'all' ? faqPackageId : '',
      tourPackageId: scopeDefault === 'tour' && faqPackageId !== 'all' ? faqPackageId : '',
      question: '',
      answer: '',
      category: isKnownCat ? catDefault : '__custom__',
      customCategory: isKnownCat ? '' : catDefault,
      status: 'PUBLISHED',
      isFeatured: false,
      sortOrder: String(filteredFaqs.length + 1),
    });
  }

  function openEditFaqModal(f: FaqRow) {
    const scope = getFaqScope(f);
    const cat = (f.category || 'general').trim().toLowerCase();
    const isKnownCat =
      GLOBAL_FAQ_CATEGORIES.some((c) => c.key === cat) ||
      TREK_FAQ_CATEGORIES.some((c) => c.key === cat);

    setFaqModal({
      id: f.id,
      scope,
      trekkingPackageId: f.trekkingPackageId || '',
      tourPackageId: f.tourPackageId || '',
      question: f.question,
      answer: f.answer,
      category: isKnownCat ? cat : '__custom__',
      customCategory: isKnownCat ? '' : cat,
      status: f.status,
      isFeatured: f.isFeatured,
      sortOrder: String(f.sortOrder ?? 0),
    });
  }

  async function handleSaveFaqModal(e: FormEvent) {
    e.preventDefault();
    if (!faqModal) return;
    const resolvedCategory =
      faqModal.category === '__custom__'
        ? faqModal.customCategory.trim().toLowerCase().replace(/\s+/g, '-') || 'general'
        : faqModal.category;

    if (faqModal.scope === 'trek' && !faqModal.trekkingPackageId) {
      toast.error('Please pick a Trekking Package for this FAQ, or switch Scope to Global Website.');
      return;
    }
    if (faqModal.scope === 'tour' && !faqModal.tourPackageId) {
      toast.error('Please pick a Tour Package for this FAQ, or switch Scope to Global Website.');
      return;
    }

    setSavingFaq(true);
    const payload: Record<string, unknown> = {
      question: faqModal.question.trim(),
      answer: faqModal.answer.trim(),
      category: resolvedCategory,
      status: faqModal.status,
      isFeatured: faqModal.isFeatured,
      sortOrder: Math.max(0, Number(faqModal.sortOrder) || 0),
      trekkingPackageId: faqModal.scope === 'trek' ? faqModal.trekkingPackageId : null,
      tourPackageId: faqModal.scope === 'tour' ? faqModal.tourPackageId : null,
    };

    try {
      if (faqModal.id) {
        const res = await apiRequest<FaqRow>(`/api/v1/admin/faqs/${faqModal.id}`, {
          method: 'PATCH',
          body: payload,
        });
        setFaqs((prev) => prev.map((row) => (row.id === res.data.id ? res.data : row)));
        toast.success('FAQ updated.');
      } else {
        const res = await apiRequest<FaqRow>('/api/v1/admin/faqs', {
          method: 'POST',
          body: payload,
        });
        setFaqs((prev) => [res.data, ...prev]);
        toast.success('FAQ created.');
      }
      setFaqModal(null);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not save FAQ.').message);
    } finally {
      setSavingFaq(false);
    }
  }

  async function quickPatchFaq(id: string, patch: Record<string, unknown>, message: string) {
    try {
      const res = await apiRequest<FaqRow>(`/api/v1/admin/faqs/${id}`, {
        method: 'PATCH',
        body: patch,
      });
      setFaqs((prev) => prev.map((row) => (row.id === id ? res.data : row)));
      toast.success(message);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update FAQ.').message);
    }
  }

  async function handleDuplicateFaq(f: FaqRow) {
    try {
      const res = await apiRequest<FaqRow>('/api/v1/admin/faqs', {
        method: 'POST',
        body: {
          question: `${f.question} (Copy)`.slice(0, 500),
          answer: f.answer,
          category: f.category,
          trekkingPackageId: f.trekkingPackageId || null,
          tourPackageId: f.tourPackageId || null,
          isFeatured: false,
          status: 'DRAFT',
          sortOrder: (f.sortOrder ?? 0) + 1,
        },
      });
      setFaqs((prev) => [res.data, ...prev]);
      toast.success('Duplicated FAQ as Draft.');
    } catch (err) {
      toast.error(formatApiError(err, 'Could not duplicate FAQ.').message);
    }
  }

  async function executeBulkFaqs(
    action: 'publish' | 'draft' | 'archive' | 'feature' | 'unfeature' | 'delete' | 'set_category',
    category?: string
  ) {
    const ids = Array.from(selectedFaqIds);
    if (ids.length === 0) return;
    if (action === 'delete') {
      setConfirmDelete({
        kind: 'bulk_faq',
        ids,
        label: `${ids.length} selected FAQ${ids.length === 1 ? '' : 's'}`,
      });
      return;
    }
    setBulkBusy(true);
    try {
      await apiRequest('/api/v1/admin/faqs/bulk', {
        method: 'PATCH',
        body: { ids, action, ...(category ? { category } : {}) },
      });
      setSelectedFaqIds(new Set());
      toast.success(`Updated ${ids.length} FAQ${ids.length === 1 ? '' : 's'}.`);
      await loadAll();
    } catch (err) {
      toast.error(formatApiError(err, 'Bulk update failed.').message);
    } finally {
      setBulkBusy(false);
    }
  }

  // ============================================================================
  // DELETE + UNDO HANDLER
  // ============================================================================
  async function executeConfirmDelete() {
    if (!confirmDelete) return;
    const target = confirmDelete;
    setDeleting(true);
    try {
      if (target.kind === 'bulk_faq' && target.ids?.length) {
        await apiRequest('/api/v1/admin/faqs/bulk', {
          method: 'PATCH',
          body: { ids: target.ids, action: 'delete' },
        });
        setSelectedFaqIds(new Set());
        setConfirmDelete(null);
        await loadAll();
        toast.success(`Removed ${target.label}.`);
        return;
      }
      if (target.kind === 'bulk_testimonial' && target.ids?.length) {
        await apiRequest('/api/v1/admin/testimonials/bulk', {
          method: 'PATCH',
          body: { ids: target.ids, action: 'delete' },
        });
        setSelectedRevIds(new Set());
        setConfirmDelete(null);
        await loadAll();
        toast.success(`Removed ${target.label}.`);
        return;
      }

      const delPath =
        target.kind === 'faq'
          ? `/api/v1/admin/faqs/${target.id}`
          : `/api/v1/admin/testimonials/${target.id}`;
      const restorePath =
        target.kind === 'faq'
          ? `/api/v1/admin/restore/faqs/${target.id}`
          : `/api/v1/admin/restore/testimonials/${target.id}`;

      await apiRequest(delPath, { method: 'DELETE' });
      setConfirmDelete(null);
      if (target.kind === 'faq') {
        setFaqs((prev) => prev.filter((row) => row.id !== target.id));
      } else {
        setTestimonials((prev) => prev.filter((row) => row.id !== target.id));
      }

      toast.success(
        target.kind === 'faq'
          ? `Removed FAQ "${target.label.slice(0, 60)}".`
          : `Removed review by ${target.label}.`,
        {
          durationMs: 7000,
          actionLabel: 'Undo',
          onAction: () => {
            void apiRequest(restorePath, { method: 'POST' })
              .then(() => {
                toast.success('Restored successfully.');
                return loadAll();
              })
              .catch(() => toast.error('Could not restore item.'));
          },
        }
      );
    } catch (err) {
      toast.error(formatApiError(err, 'Could not delete item.').message);
    } finally {
      setDeleting(false);
    }
  }

  // Toggle selection helpers
  function toggleRevSelected(id: string) {
    setSelectedRevIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAllRevsOnPage() {
    const pageIds = paginatedTestimonials.map((t) => t.id);
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedRevIds.has(id));
    setSelectedRevIds((prev) => {
      const next = new Set(prev);
      pageIds.forEach((id) => (allSelected ? next.delete(id) : next.add(id)));
      return next;
    });
  }

  function toggleFaqSelected(id: string) {
    setSelectedFaqIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAllFaqsOnPage() {
    const pageIds = paginatedFaqs.map((f) => f.id);
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedFaqIds.has(id));
    setSelectedFaqIds((prev) => {
      const next = new Set(prev);
      pageIds.forEach((id) => (allSelected ? next.delete(id) : next.add(id)));
      return next;
    });
  }

  const allRevsOnPageSelected =
    paginatedTestimonials.length > 0 && paginatedTestimonials.every((t) => selectedRevIds.has(t.id));
  const allFaqsOnPageSelected =
    paginatedFaqs.length > 0 && paginatedFaqs.every((f) => selectedFaqIds.has(f.id));

  return (
    <div>
      {/* Header */}
      <div className="cms-page-header" style={{ flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="cms-page-title">Reviews &amp; FAQs</h1>
          <p className="cms-page-subtitle">
            Moderate traveler testimonials across platforms and organize global &amp; package-specific FAQs synced to the live website.
          </p>
        </div>

        <div className="nht-tf-header-actions">
          {tab === 'testimonials' && canManageTestimonials && (
            <button type="button" className="btn btn-primary" onClick={openNewTestimonialModal}>
              <Plus size={15} style={{ marginRight: 5 }} />
              Add Testimonial
            </button>
          )}
          {tab === 'faqs' && canManageFaqs && (
            <button type="button" className="btn btn-primary" onClick={openNewFaqModal}>
              <Plus size={15} style={{ marginRight: 5 }} />
              Add FAQ
            </button>
          )}
        </div>
      </div>

      {/* Mode Tabs + Live Website Links */}
      <div className="nht-tf-tabs-bar">
        <div className="nht-tf-segmented" role="tablist" aria-label="Reviews and FAQs tabs">
          {canManageTestimonials && (
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'testimonials'}
              className={`nht-tf-seg-btn${tab === 'testimonials' ? ' active' : ''}`}
              onClick={() => switchTab('testimonials')}
            >
              <MessageSquareQuote size={15} />
              <span>Testimonials</span>
              <span className="nht-tf-seg-count">{testimonials.length}</span>
            </button>
          )}
          {canManageFaqs && (
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'faqs'}
              className={`nht-tf-seg-btn${tab === 'faqs' ? ' active' : ''}`}
              onClick={() => switchTab('faqs')}
            >
              <HelpCircle size={15} />
              <span>FAQs</span>
              <span className="nht-tf-seg-count">{faqs.length}</span>
            </button>
          )}
        </div>

        <div className="nht-tf-live-links">
          <a
            href={`${SITE_BASE_URL}/reviews`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-sm"
          >
            <ExternalLink size={13} style={{ marginRight: 5 }} />
            Live /reviews
          </a>
          <a
            href={`${SITE_BASE_URL}/#faq`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-sm"
          >
            <ExternalLink size={13} style={{ marginRight: 5 }} />
            Homepage FAQs
          </a>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {/* ====================================================================
          TAB 1: TESTIMONIALS STUDIO
         ==================================================================== */}
      {tab === 'testimonials' && (
        <>
          {/* KPI Strip */}
          <div className="nht-tf-kpi-grid">
            <div
              className="nht-tf-kpi-card clickable"
              onClick={() => {
                setRevStatus('PUBLISHED');
                setRevPlatform('all');
                setRevFeaturedOnly(false);
              }}
              title="Filter to published reviews"
            >
              <div className="nht-tf-kpi-top">
                <span>Published Reviews</span>
                <CheckCircle2 size={15} color="#059669" />
              </div>
              <div className="nht-tf-kpi-val">{revStats.published}</div>
              <div className="nht-tf-kpi-sub">
                {revStats.drafts > 0
                  ? `${revStats.drafts} draft${revStats.drafts === 1 ? '' : 's'} pending review`
                  : `of ${revStats.total} total reviews`}
              </div>
            </div>

            <div className="nht-tf-kpi-card">
              <div className="nht-tf-kpi-top">
                <span>Average Rating</span>
                <Star size={15} color="#f59e0b" fill="#f59e0b" />
              </div>
              <div className="nht-tf-kpi-val">
                {revStats.total > 0 ? `${revStats.avgRating} / 5.0` : '—'}
              </div>
              <div className="nht-tf-kpi-sub">
                {revStats.total > 0 ? `${revStats.fiveStarPct}% are 5-star reviews` : 'No reviews yet'}
              </div>
            </div>

            <div
              className="nht-tf-kpi-card clickable"
              onClick={() => setRevFeaturedOnly((prev) => !prev)}
              title="Toggle featured-only filter"
            >
              <div className="nht-tf-kpi-top">
                <span>Featured Live</span>
                <Sparkles size={15} color="#d97706" />
              </div>
              <div className="nht-tf-kpi-val">{revStats.featured}</div>
              <div className="nht-tf-kpi-sub">Highlighted on Homepage &amp; /reviews</div>
            </div>

            <div className="nht-tf-kpi-card">
              <div className="nht-tf-kpi-top">
                <span>By Platform</span>
                <Globe size={15} color="#0369a1" />
              </div>
              <div className="nht-tf-platform-chips">
                {REVIEW_PLATFORMS.map((p) => {
                  const cnt = revStats.byPlatform[p.key] || 0;
                  const active = revPlatform === p.key;
                  return (
                    <button
                      key={p.key}
                      type="button"
                      className={`nht-tf-platform-chip${active ? ' active' : ''}`}
                      style={{ background: p.bg, color: p.color }}
                      onClick={() => setRevPlatform(active ? 'all' : p.key)}
                    >
                      <span>{p.label.split(' ')[0]}</span>
                      <span>{cnt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="nht-tf-toolbar">
            <div className="nht-tf-search">
              <Search size={15} className="nht-tf-search-icon" />
              <input
                type="search"
                aria-label="Search testimonials"
                placeholder="Search traveler, country, trek, headline, or quote…"
                value={revSearch}
                onChange={(e) => setRevSearch(e.target.value)}
              />
              {revSearch && (
                <button
                  type="button"
                  className="nht-tf-search-clear"
                  aria-label="Clear search"
                  onClick={() => setRevSearch('')}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <select
              aria-label="Filter by platform"
              className="nht-tf-select"
              value={revPlatform}
              onChange={(e) => setRevPlatform(e.target.value)}
            >
              <option value="all">All Platforms</option>
              {REVIEW_PLATFORMS.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.label} ({revStats.byPlatform[p.key] || 0})
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by status"
              className="nht-tf-select"
              value={revStatus}
              onChange={(e) => setRevStatus(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </select>

            <select
              aria-label="Filter by rating"
              className="nht-tf-select"
              value={revRating}
              onChange={(e) => setRevRating(e.target.value)}
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars Only</option>
              <option value="4plus">4+ Stars</option>
              <option value="3below">3 Stars &amp; Below</option>
            </select>

            <button
              type="button"
              className={`nht-tf-filter-toggle${revFeaturedOnly ? ' active' : ''}`}
              onClick={() => setRevFeaturedOnly((prev) => !prev)}
            >
              <Star size={14} fill={revFeaturedOnly ? 'currentColor' : 'none'} />
              Featured
            </button>

            <select
              aria-label="Sort testimonials"
              className="nht-tf-select"
              value={revSort}
              onChange={(e) => setRevSort(e.target.value as typeof revSort)}
            >
              <option value="featured">Sort: Featured &amp; Order</option>
              <option value="newest">Sort: Newest Reviewed</option>
              <option value="rating">Sort: Highest Rating</option>
              <option value="author">Sort: Traveler A–Z</option>
            </select>

            <div className="nht-tf-segmented" role="group" aria-label="Testimonials layout">
              <button
                type="button"
                className={`nht-tf-seg-btn${revViewMode === 'cards' ? ' active' : ''}`}
                style={{ padding: '6px 9px' }}
                title="Card View"
                onClick={() => setRevViewMode('cards')}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                className={`nht-tf-seg-btn${revViewMode === 'table' ? ' active' : ''}`}
                style={{ padding: '6px 9px' }}
                title="Table View"
                onClick={() => setRevViewMode('table')}
              >
                <List size={15} />
              </button>
            </div>
          </div>

          {/* Bulk Action Bar */}
          {selectedRevIds.size > 0 && canManageTestimonials && (
            <div className="nht-tf-bulk-bar">
              <div className="nht-tf-bulk-left">
                <span>{selectedRevIds.size} selected</span>
                <button
                  type="button"
                  className="nht-tf-bulk-btn"
                  onClick={() => setSelectedRevIds(new Set())}
                >
                  Clear
                </button>
              </div>
              <div className="nht-tf-bulk-actions">
                <button type="button" className="nht-tf-bulk-btn" disabled={bulkBusy} onClick={() => void executeBulkTestimonials('publish')}>
                  <Check size={13} /> Publish
                </button>
                <button type="button" className="nht-tf-bulk-btn" disabled={bulkBusy} onClick={() => void executeBulkTestimonials('draft')}>
                  Set Draft
                </button>
                <button type="button" className="nht-tf-bulk-btn" disabled={bulkBusy} onClick={() => void executeBulkTestimonials('feature')}>
                  <Star size={13} /> Feature
                </button>
                <button type="button" className="nht-tf-bulk-btn" disabled={bulkBusy} onClick={() => void executeBulkTestimonials('unfeature')}>
                  Unfeature
                </button>
                <button type="button" className="nht-tf-bulk-btn" disabled={bulkBusy} onClick={() => void executeBulkTestimonials('archive')}>
                  Archive
                </button>
                <button type="button" className="nht-tf-bulk-btn danger" disabled={bulkBusy} onClick={() => void executeBulkTestimonials('delete')}>
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="cms-card">Loading testimonials…</div>
          ) : paginatedTestimonials.length === 0 ? (
            <div className="nht-tf-empty">
              <MessageSquareQuote size={30} style={{ marginBottom: 8, opacity: 0.6 }} />
              <div style={{ fontWeight: 700, color: 'var(--nht-navy)', marginBottom: 4 }}>
                {testimonials.length === 0 ? 'No testimonials yet' : 'No testimonials match your filters'}
              </div>
              <p style={{ margin: '0 0 14px', fontSize: '0.86rem' }}>
                {testimonials.length === 0
                  ? 'Add your first verified trekker review or run npm run import:reviews-faqs to import frontend reviews.'
                  : 'Try clearing a filter or broadening your search term.'}
              </p>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                {testimonials.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setRevSearch('');
                      setRevPlatform('all');
                      setRevStatus('all');
                      setRevRating('all');
                      setRevFeaturedOnly(false);
                    }}
                  >
                    Reset Filters
                  </button>
                )}
                {canManageTestimonials && (
                  <button type="button" className="btn btn-primary btn-sm" onClick={openNewTestimonialModal}>
                    + Add Testimonial
                  </button>
                )}
              </div>
            </div>
          ) : revViewMode === 'cards' ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.82rem', color: 'var(--nht-muted)' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, cursor: 'pointer', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={allRevsOnPageSelected}
                    onChange={toggleSelectAllRevsOnPage}
                    style={{ width: 'auto' }}
                  />
                  Select all on page ({paginatedTestimonials.length})
                </label>
                <span>
                  Showing {(safeRevPage - 1) * REVIEWS_PER_PAGE + 1}–
                  {Math.min(safeRevPage * REVIEWS_PER_PAGE, filteredTestimonials.length)} of{' '}
                  {filteredTestimonials.length} review{filteredTestimonials.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="nht-tf-rev-grid">
                {paginatedTestimonials.map((t) => {
                  const platform = getReviewPlatformMeta(t.sourcePlatform);
                  const isExpanded = Boolean(expandedRevIds[t.id]);
                  const isSelected = selectedRevIds.has(t.id);
                  const linkedTripLabel =
                    t.trekkingPackage?.title || t.tourPackage?.title || t.tripTaken;
                  const dateText = formatShortDate(t.reviewedAt || t.createdAt);

                  return (
                    <article
                      key={t.id}
                      className={`nht-tf-rev-card${isSelected ? ' is-selected' : ''}`}
                    >
                      <div className="nht-tf-rev-top">
                        <div className="nht-tf-rev-author">
                          {canManageTestimonials && (
                            <input
                              type="checkbox"
                              aria-label={`Select review by ${t.authorName}`}
                              checked={isSelected}
                              onChange={() => toggleRevSelected(t.id)}
                              style={{ width: 'auto', margin: 0 }}
                            />
                          )}
                          {t.authorAvatar?.secureUrl ? (
                            <img
                              src={t.authorAvatar.secureUrl}
                              alt={t.authorName}
                              className="nht-tf-avatar"
                            />
                          ) : (
                            <span className="nht-tf-avatar-initials" aria-hidden="true">
                              {getInitials(t.authorName)}
                            </span>
                          )}
                          <div style={{ minWidth: 0 }}>
                            <div className="nht-tf-rev-name">{t.authorName}</div>
                            <div className="nht-tf-rev-meta">
                              {t.authorCountry && <span>{t.authorCountry}</span>}
                              {t.authorCountry && dateText && <span>•</span>}
                              {dateText && <span>{dateText}</span>}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                          <span
                            style={{ color: '#f59e0b', fontSize: '0.88rem', letterSpacing: 1 }}
                            aria-label={`${t.rating} out of 5 stars`}
                          >
                            {'★'.repeat(t.rating)}
                            <span style={{ color: '#cbd5e1' }}>{'★'.repeat(Math.max(0, 5 - t.rating))}</span>
                          </span>
                          <span
                            className="nht-tf-pill"
                            style={{ background: platform.bg, color: platform.color }}
                          >
                            {platform.label}
                          </span>
                        </div>
                      </div>

                      <div className="nht-tf-rev-badges">
                        <span className={getStatusPillClass(t.status)}>{t.status}</span>
                        {linkedTripLabel && (
                          <span className="nht-tf-pill trip">
                            <Mountain size={11} />
                            {linkedTripLabel}
                          </span>
                        )}
                      </div>

                      {t.title && <h3 className="nht-tf-rev-title">“{t.title}”</h3>}
                      <p className={`nht-tf-rev-body${isExpanded ? '' : ' clamped'}`}>
                        {t.content}
                      </p>
                      {t.content.length > 170 && (
                        <button
                          type="button"
                          className="nht-tf-readmore"
                          onClick={() =>
                            setExpandedRevIds((prev) => ({ ...prev, [t.id]: !isExpanded }))
                          }
                        >
                          {isExpanded ? 'Show less' : 'Read full review'}
                        </button>
                      )}

                      {canManageTestimonials && (
                        <div className="nht-tf-rev-footer">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <button
                              type="button"
                              className={`nht-tf-star-toggle${t.isFeatured ? ' active' : ''}`}
                              onClick={() =>
                                void quickPatchTestimonial(
                                  t.id,
                                  { isFeatured: !t.isFeatured },
                                  t.isFeatured ? 'Removed from featured.' : 'Marked as featured.'
                                )
                              }
                            >
                              <Star size={12} fill={t.isFeatured ? 'currentColor' : 'none'} />
                              {t.isFeatured ? 'Featured' : 'Feature'}
                            </button>

                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() =>
                                void quickPatchTestimonial(
                                  t.id,
                                  { status: t.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED' },
                                  t.status === 'PUBLISHED' ? 'Moved to Draft.' : 'Published review.'
                                )
                              }
                            >
                              {t.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                            </button>
                          </div>

                          <div className="cms-actions-row">
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              title="Duplicate review"
                              aria-label={`Duplicate review by ${t.authorName}`}
                              onClick={() => void handleDuplicateTestimonial(t)}
                            >
                              <Copy size={13} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => openEditTestimonialModal(t)}
                            >
                              <Pencil size={13} style={{ marginRight: 4 }} />
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              aria-label={`Delete review by ${t.authorName}`}
                              onClick={() =>
                                setConfirmDelete({
                                  kind: 'testimonial',
                                  id: t.id,
                                  label: t.authorName,
                                })
                              }
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="cms-card" style={{ overflowX: 'auto' }}>
              <table className="cms-table">
                <thead>
                  <tr>
                    {canManageTestimonials && (
                      <th style={{ width: 32 }}>
                        <input
                          type="checkbox"
                          aria-label="Select all reviews on page"
                          checked={allRevsOnPageSelected}
                          onChange={toggleSelectAllRevsOnPage}
                          style={{ width: 'auto' }}
                        />
                      </th>
                    )}
                    <th>Traveler</th>
                    <th>Platform</th>
                    <th>Trip</th>
                    <th>Rating</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedTestimonials.map((t) => {
                    const platform = getReviewPlatformMeta(t.sourcePlatform);
                    return (
                      <tr key={t.id}>
                        {canManageTestimonials && (
                          <td>
                            <input
                              type="checkbox"
                              aria-label={`Select review by ${t.authorName}`}
                              checked={selectedRevIds.has(t.id)}
                              onChange={() => toggleRevSelected(t.id)}
                              style={{ width: 'auto' }}
                            />
                          </td>
                        )}
                        <td>
                          <strong>{t.authorName}</strong>
                          {t.authorCountry ? ` (${t.authorCountry})` : ''}
                          {t.isFeatured && (
                            <span className="cms-role-pill" style={{ marginLeft: 6 }}>
                              Featured
                            </span>
                          )}
                          {t.title && (
                            <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)', marginTop: 2 }}>
                              {t.title}
                            </div>
                          )}
                        </td>
                        <td>
                          <span
                            className="nht-tf-pill"
                            style={{ background: platform.bg, color: platform.color }}
                          >
                            {platform.label}
                          </span>
                        </td>
                        <td>{t.trekkingPackage?.title || t.tourPackage?.title || t.tripTaken || '—'}</td>
                        <td style={{ color: '#f59e0b', whiteSpace: 'nowrap' }}>{'★'.repeat(t.rating)}</td>
                        <td>
                          <span className={getStatusPillClass(t.status)}>{t.status}</span>
                        </td>
                        <td>
                          {canManageTestimonials ? (
                            <div className="cms-actions-row">
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => openEditTestimonialModal(t)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() =>
                                  setConfirmDelete({
                                    kind: 'testimonial',
                                    id: t.id,
                                    label: t.authorName,
                                  })
                                }
                              >
                                Delete
                              </button>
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

          {/* Testimonials Pagination */}
          {revTotalPages > 1 && (
            <div className="nht-tf-pagination">
              <span>
                Page <strong>{safeRevPage}</strong> of <strong>{revTotalPages}</strong> ({filteredTestimonials.length} reviews)
              </span>
              <div className="cms-actions-row">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safeRevPage <= 1}
                  onClick={() => setRevPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={14} /> Prev
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safeRevPage >= revTotalPages}
                  onClick={() => setRevPage((p) => Math.min(revTotalPages, p + 1))}
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ====================================================================
          TAB 2: FAQS STUDIO (GLOBAL + TREK + TOUR SCOPED)
         ==================================================================== */}
      {tab === 'faqs' && (
        <>
          {/* FAQ KPI Strip */}
          <div className="nht-tf-kpi-grid">
            <div
              className="nht-tf-kpi-card clickable"
              onClick={() => {
                setFaqScope('global');
                setFaqCategory('all');
                setFaqPackageId('all');
              }}
              title="View Global Website FAQs"
            >
              <div className="nht-tf-kpi-top">
                <span>Global Website FAQs</span>
                <Globe size={15} color="#059669" />
              </div>
              <div className="nht-tf-kpi-val">{faqStats.globalCount}</div>
              <div className="nht-tf-kpi-sub">Homepage #faq &amp; /reviews page</div>
            </div>

            <div
              className="nht-tf-kpi-card clickable"
              onClick={() => {
                setFaqScope('trek');
                setFaqCategory('all');
                setFaqPackageId('all');
              }}
              title="View Trek Package FAQs"
            >
              <div className="nht-tf-kpi-top">
                <span>Trek Package FAQs</span>
                <Mountain size={15} color="#0369a1" />
              </div>
              <div className="nht-tf-kpi-val">{faqStats.trekCount}</div>
              <div className="nht-tf-kpi-sub">Linked across trekking packages</div>
            </div>

            <div
              className="nht-tf-kpi-card clickable"
              onClick={() => {
                setFaqScope('tour');
                setFaqCategory('all');
                setFaqPackageId('all');
              }}
              title="View Tour Package FAQs"
            >
              <div className="nht-tf-kpi-top">
                <span>Tour Package FAQs</span>
                <Sparkles size={15} color="#7c3aed" />
              </div>
              <div className="nht-tf-kpi-val">{faqStats.tourCount}</div>
              <div className="nht-tf-kpi-sub">Linked across tour packages</div>
            </div>

            <div className="nht-tf-kpi-card">
              <div className="nht-tf-kpi-top">
                <span>Published / Featured</span>
                <CheckCircle2 size={15} color="#059669" />
              </div>
              <div className="nht-tf-kpi-val">{faqStats.publishedCount}</div>
              <div className="nht-tf-kpi-sub">
                {faqStats.featuredCount} featured · {faqStats.draftCount} draft
              </div>
            </div>
          </div>

          {/* Scope Tabs + Preview Mode Switch */}
          <div className="nht-tf-scope-bar">
            <div className="nht-tf-segmented" role="tablist" aria-label="FAQ Scope">
              {(
                [
                  { key: 'global', label: 'Global Website', count: faqStats.globalCount },
                  { key: 'trek', label: 'Trek Packages', count: faqStats.trekCount },
                  { key: 'tour', label: 'Tour Packages', count: faqStats.tourCount },
                  { key: 'all', label: 'All FAQs', count: faqStats.total },
                ] as const
              ).map((sc) => (
                <button
                  key={sc.key}
                  type="button"
                  role="tab"
                  aria-selected={faqScope === sc.key}
                  className={`nht-tf-seg-btn${faqScope === sc.key ? ' active' : ''}`}
                  onClick={() => {
                    setFaqScope(sc.key);
                    setFaqCategory('all');
                    setFaqPackageId('all');
                  }}
                >
                  <span>{sc.label}</span>
                  <span className="nht-tf-seg-count">{sc.count}</span>
                </button>
              ))}
            </div>

            <div className="nht-tf-segmented" role="tablist" aria-label="FAQ View Mode">
              <button
                type="button"
                role="tab"
                aria-selected={faqViewMode === 'manage'}
                className={`nht-tf-seg-btn${faqViewMode === 'manage' ? ' active' : ''}`}
                onClick={() => setFaqViewMode('manage')}
              >
                <Pencil size={14} /> Manage
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={faqViewMode === 'preview'}
                className={`nht-tf-seg-btn${faqViewMode === 'preview' ? ' active' : ''}`}
                onClick={() => setFaqViewMode('preview')}
              >
                <Eye size={14} /> Live Preview
              </button>
            </div>
          </div>

          {/* Split Category Sidebar + FAQ Main Panel */}
          <div className="nht-tf-faq-workspace">
            {/* Left Category Sidebar */}
            <aside className="nht-tf-cat-sidebar" aria-label="FAQ categories">
              <button
                type="button"
                className={`nht-tf-cat-btn${faqCategory === 'all' ? ' active' : ''}`}
                onClick={() => setFaqCategory('all')}
              >
                <span>All Categories</span>
                <span className="nht-tf-cat-count">{scopedFaqs.length}</span>
              </button>

              {sidebarCategoryGroups.global.length > 0 && (
                <>
                  <div className="nht-tf-cat-group-label">Website Global</div>
                  {sidebarCategoryGroups.global.map((cat) => (
                    <button
                      key={cat.key}
                      type="button"
                      className={`nht-tf-cat-btn${faqCategory === cat.key ? ' active' : ''}`}
                      onClick={() => setFaqCategory(cat.key)}
                    >
                      <span>{cat.label}</span>
                      <span className="nht-tf-cat-count">{faqCategoryCounts[cat.key] || 0}</span>
                    </button>
                  ))}
                </>
              )}

              {sidebarCategoryGroups.standard.length > 0 && (
                <>
                  <div className="nht-tf-cat-group-label">Trek &amp; Tour Standard</div>
                  {sidebarCategoryGroups.standard.map((cat) => (
                    <button
                      key={cat.key}
                      type="button"
                      className={`nht-tf-cat-btn${faqCategory === cat.key ? ' active' : ''}`}
                      onClick={() => setFaqCategory(cat.key)}
                    >
                      <span>{cat.label}</span>
                      <span className="nht-tf-cat-count">{faqCategoryCounts[cat.key] || 0}</span>
                    </button>
                  ))}
                </>
              )}

              {sidebarCategoryGroups.extras.length > 0 && (
                <>
                  <div className="nht-tf-cat-group-label">Other Categories</div>
                  {sidebarCategoryGroups.extras.map((catKey) => (
                    <button
                      key={catKey}
                      type="button"
                      className={`nht-tf-cat-btn${faqCategory === catKey ? ' active' : ''}`}
                      onClick={() => setFaqCategory(catKey)}
                    >
                      <span>{getFaqCategoryLabel(catKey)}</span>
                      <span className="nht-tf-cat-count">{faqCategoryCounts[catKey] || 0}</span>
                    </button>
                  ))}
                </>
              )}
            </aside>

            {/* Right Main Panel */}
            <div style={{ minWidth: 0 }}>
              {/* Search + Package + Status Toolbar */}
              <div className="nht-tf-toolbar">
                <div className="nht-tf-search">
                  <Search size={15} className="nht-tf-search-icon" />
                  <input
                    type="search"
                    aria-label="Search FAQs"
                    placeholder="Search questions, answers, or package names…"
                    value={faqSearch}
                    onChange={(e) => setFaqSearch(e.target.value)}
                  />
                  {faqSearch && (
                    <button
                      type="button"
                      className="nht-tf-search-clear"
                      aria-label="Clear FAQ search"
                      onClick={() => setFaqSearch('')}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {faqScope !== 'global' && faqFilterPackages.length > 0 && (
                  <select
                    aria-label="Filter by package"
                    className="nht-tf-select"
                    value={faqPackageId}
                    onChange={(e) => setFaqPackageId(e.target.value)}
                  >
                    <option value="all">
                      All {faqScope === 'trek' ? 'Treks' : faqScope === 'tour' ? 'Tours' : 'Packages'} ({faqFilterPackages.length})
                    </option>
                    {faqFilterPackages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.title} ({pkg.count})
                      </option>
                    ))}
                  </select>
                )}

                <select
                  aria-label="Filter FAQs by status"
                  className="nht-tf-select"
                  value={faqStatus}
                  onChange={(e) => setFaqStatus(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="DRAFT">Draft</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>

              {/* Bulk FAQ Actions */}
              {selectedFaqIds.size > 0 && canManageFaqs && faqViewMode === 'manage' && (
                <div className="nht-tf-bulk-bar">
                  <div className="nht-tf-bulk-left">
                    <span>{selectedFaqIds.size} selected</span>
                    <button
                      type="button"
                      className="nht-tf-bulk-btn"
                      onClick={() => setSelectedFaqIds(new Set())}
                    >
                      Clear
                    </button>
                  </div>
                  <div className="nht-tf-bulk-actions">
                    <button type="button" className="nht-tf-bulk-btn" disabled={bulkBusy} onClick={() => void executeBulkFaqs('publish')}>
                      <Check size={13} /> Publish
                    </button>
                    <button type="button" className="nht-tf-bulk-btn" disabled={bulkBusy} onClick={() => void executeBulkFaqs('draft')}>
                      Draft
                    </button>
                    <button type="button" className="nht-tf-bulk-btn" disabled={bulkBusy} onClick={() => void executeBulkFaqs('feature')}>
                      <Star size={13} /> Feature
                    </button>
                    <select
                      aria-label="Target bulk category"
                      value={bulkFaqCatTarget}
                      onChange={(e) => setBulkFaqCatTarget(e.target.value)}
                      style={{
                        padding: '4px 8px',
                        borderRadius: 6,
                        border: '1px solid rgba(255,255,255,0.25)',
                        background: '#0f2c4d',
                        color: '#fff',
                        fontSize: '0.78rem',
                      }}
                    >
                      <optgroup label="Website Global">
                        {GLOBAL_FAQ_CATEGORIES.map((c) => (
                          <option key={c.key} value={c.key}>{c.label}</option>
                        ))}
                      </optgroup>
                      <optgroup label="Trek & Tour Standard">
                        {TREK_FAQ_CATEGORIES.map((c) => (
                          <option key={c.key} value={c.key}>{c.label}</option>
                        ))}
                      </optgroup>
                    </select>
                    <button
                      type="button"
                      className="nht-tf-bulk-btn"
                      disabled={bulkBusy}
                      onClick={() => void executeBulkFaqs('set_category', bulkFaqCatTarget)}
                    >
                      Move Category
                    </button>
                    <button type="button" className="nht-tf-bulk-btn danger" disabled={bulkBusy} onClick={() => void executeBulkFaqs('delete')}>
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              )}

              {loading ? (
                <div className="cms-card">Loading FAQs…</div>
              ) : paginatedFaqs.length === 0 ? (
                <div className="nht-tf-empty">
                  <HelpCircle size={30} style={{ marginBottom: 8, opacity: 0.6 }} />
                  <div style={{ fontWeight: 700, color: 'var(--nht-navy)', marginBottom: 4 }}>
                    No FAQs found in this view
                  </div>
                  <p style={{ margin: '0 0 14px', fontSize: '0.86rem' }}>
                    {faqSearch && faqScope !== 'all'
                      ? `No results in "${faqScope}" scope for "${faqSearch}". Try searching across all scopes.`
                      : 'Add a new question or switch scope/category.'}
                  </p>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                    {faqScope !== 'all' && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setFaqScope('all');
                          setFaqCategory('all');
                          setFaqPackageId('all');
                        }}
                      >
                        Search All Scopes ({faqStats.total})
                      </button>
                    )}
                    {canManageFaqs && (
                      <button type="button" className="btn btn-primary btn-sm" onClick={openNewFaqModal}>
                        + Add FAQ Here
                      </button>
                    )}
                  </div>
                </div>
              ) : faqViewMode === 'preview' ? (
                /* LIVE ACCORDION PREVIEW MODE — MIRRORS HOMEPAGE #faq DESIGN */
                <div className="home-faq-canvas" style={{ marginBottom: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 8 }}>
                    <div className="nht-tf-preview-label" style={{ marginBottom: 0 }}>
                      <Eye size={13} />{' '}
                      {faqScope === 'global'
                        ? 'Homepage #faq Live Preview (Published Only)'
                        : 'Live Accordion Preview (Published Only)'}
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        const pubPage = paginatedFaqs.filter((f) => f.status === 'PUBLISHED');
                        const allOpen = pubPage.every((f) => expandedFaqIds[f.id]);
                        const next = { ...expandedFaqIds };
                        pubPage.forEach((f) => {
                          next[f.id] = !allOpen;
                        });
                        setExpandedFaqIds(next);
                      }}
                    >
                      Toggle Expand All
                    </button>
                  </div>

                  {faqScope === 'global' && (
                    <>
                      <div style={{ textAlign: 'center', maxWidth: 740, margin: '0 auto 20px' }}>
                        <h3 className="home-faq-preview-title">
                          Frequently Asked Questions About{' '}
                          <span className="home-faq-title-emerald">Trekking in Nepal</span>
                        </h3>
                        <p className="home-faq-preview-sub">
                          Still have something on your mind? Let&rsquo;s put that to rest!
                        </p>
                      </div>

                      <div className="home-faq-categories-bar">
                        <div className="home-faq-pill-nav" role="tablist" aria-label="Homepage FAQ preview categories">
                          <button
                            type="button"
                            role="tab"
                            aria-selected={faqCategory === 'all'}
                            className={`home-faq-pill-btn${faqCategory === 'all' ? ' active' : ''}`}
                            onClick={() => setFaqCategory('all')}
                          >
                            <span>All Global</span>
                            <span className="home-faq-pill-count">{scopedFaqs.filter((f) => f.status === 'PUBLISHED').length}</span>
                          </button>
                          {GLOBAL_FAQ_CATEGORIES.map((cat) => {
                            const pubCount = scopedFaqs.filter(
                              (f) =>
                                f.status === 'PUBLISHED' &&
                                (f.category || 'general').trim().toLowerCase() === cat.key
                            ).length;
                            return (
                              <button
                                key={cat.key}
                                type="button"
                                role="tab"
                                aria-selected={faqCategory === cat.key}
                                className={`home-faq-pill-btn${faqCategory === cat.key ? ' active' : ''}`}
                                onClick={() => setFaqCategory(cat.key)}
                              >
                                <span>{cat.label}</span>
                                <span className="home-faq-pill-count">{pubCount}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}

                  <div className="home-faq-frame-container">
                    {paginatedFaqs.filter((f) => f.status === 'PUBLISHED').length === 0 ? (
                      <div className="home-faq-empty-panel">
                        <HelpCircle size={22} style={{ opacity: 0.55 }} />
                        <span>No published FAQs match this filter.</span>
                      </div>
                    ) : (
                      <div className="home-faq-accordion-list">
                        {paginatedFaqs
                          .filter((f) => f.status === 'PUBLISHED')
                          .map((f) => {
                            const isOpen = Boolean(expandedFaqIds[f.id]);
                            return (
                              <div
                                key={f.id}
                                className={`home-faq-accordion-item${isOpen ? ' active' : ''}`}
                              >
                                <button
                                  type="button"
                                  className="home-faq-accordion-header"
                                  aria-expanded={isOpen}
                                  onClick={() =>
                                    setExpandedFaqIds((prev) => ({ ...prev, [f.id]: !isOpen }))
                                  }
                                >
                                  <span className="home-faq-header-left">
                                    <span className="home-faq-icon-bubble" aria-hidden="true">
                                      <MessageSquare size={15} strokeWidth={2.2} />
                                    </span>
                                    <span className="home-faq-question-title">{f.question}</span>
                                  </span>
                                  <span className="home-faq-header-right">
                                    {faqCategory === 'all' && (
                                      <span className="home-faq-panel-id-pill">
                                        {getFaqCategoryLabel(f.category)}
                                      </span>
                                    )}
                                    <span className="home-faq-chevron" aria-hidden="true">
                                      ▼
                                    </span>
                                  </span>
                                </button>
                                {isOpen && (
                                  <div className="home-faq-accordion-body">
                                    <p>{f.answer}</p>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* MANAGE FAQS LIST */
                <>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.82rem', color: 'var(--nht-muted)' }}>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, cursor: 'pointer', fontWeight: 600 }}>
                      <input
                        type="checkbox"
                        checked={allFaqsOnPageSelected}
                        onChange={toggleSelectAllFaqsOnPage}
                        style={{ width: 'auto' }}
                      />
                      Select all on page ({paginatedFaqs.length})
                    </label>
                    <span>
                      Showing {(safeFaqPage - 1) * FAQS_PER_PAGE + 1}–
                      {Math.min(safeFaqPage * FAQS_PER_PAGE, filteredFaqs.length)} of{' '}
                      {filteredFaqs.length} FAQ{filteredFaqs.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="nht-tf-faq-list">
                    {paginatedFaqs.map((f) => {
                      const isOpen = Boolean(expandedFaqIds[f.id]);
                      const isSelected = selectedFaqIds.has(f.id);
                      const scope = getFaqScope(f);
                      const pkgLabel = f.trekkingPackage?.title || f.tourPackage?.title;

                      return (
                        <div
                          key={f.id}
                          className={`nht-tf-faq-item${isSelected ? ' is-selected' : ''}`}
                        >
                          <div className="nht-tf-faq-head">
                            {canManageFaqs && (
                              <input
                                type="checkbox"
                                aria-label={`Select FAQ ${f.question}`}
                                checked={isSelected}
                                onChange={() => toggleFaqSelected(f.id)}
                                style={{ width: 'auto', margin: 0, flexShrink: 0 }}
                              />
                            )}

                            <button
                              type="button"
                              className="nht-tf-faq-trigger"
                              aria-expanded={isOpen}
                              onClick={() =>
                                setExpandedFaqIds((prev) => ({ ...prev, [f.id]: !isOpen }))
                              }
                            >
                              <span className="nht-tf-faq-q">{f.question}</span>
                              <span className="nht-tf-faq-sub">
                                <span className={getStatusPillClass(f.status)}>{f.status}</span>
                                <span className="nht-tf-pill" style={{ background: '#f1f5f9', color: '#334155' }}>
                                  {getFaqCategoryLabel(f.category)}
                                </span>
                                {scope === 'global' ? (
                                  <span className="nht-tf-pill global">
                                    <Globe size={10} /> Global Website
                                  </span>
                                ) : (
                                  <span className="nht-tf-pill trip">
                                    <Mountain size={10} /> {pkgLabel || (scope === 'trek' ? 'Trek Package' : 'Tour Package')}
                                  </span>
                                )}
                                <span style={{ fontSize: '0.73rem', color: '#94a3b8' }}>
                                  Order #{f.sortOrder ?? 0}
                                </span>
                              </span>
                            </button>

                            {canManageFaqs && (
                              <div className="cms-actions-row" style={{ flexShrink: 0 }}>
                                <button
                                  type="button"
                                  className={`nht-tf-star-toggle${f.isFeatured ? ' active' : ''}`}
                                  title={f.isFeatured ? 'Remove featured' : 'Feature FAQ'}
                                  onClick={() =>
                                    void quickPatchFaq(
                                      f.id,
                                      { isFeatured: !f.isFeatured },
                                      f.isFeatured ? 'Unfeatured FAQ.' : 'Featured FAQ.'
                                    )
                                  }
                                >
                                  <Star size={12} fill={f.isFeatured ? 'currentColor' : 'none'} />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  title="Move earlier in order"
                                  disabled={(f.sortOrder ?? 0) <= 0}
                                  onClick={() =>
                                    void quickPatchFaq(
                                      f.id,
                                      { sortOrder: Math.max(0, (f.sortOrder ?? 0) - 1) },
                                      'Updated sort order.'
                                    )
                                  }
                                >
                                  <ArrowUp size={12} />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  title="Move later in order"
                                  onClick={() =>
                                    void quickPatchFaq(
                                      f.id,
                                      { sortOrder: (f.sortOrder ?? 0) + 1 },
                                      'Updated sort order.'
                                    )
                                  }
                                >
                                  <ArrowDown size={12} />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  title="Duplicate FAQ"
                                  onClick={() => void handleDuplicateFaq(f)}
                                >
                                  <Copy size={12} />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  onClick={() => openEditFaqModal(f)}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  aria-label={`Delete FAQ ${f.question}`}
                                  onClick={() =>
                                    setConfirmDelete({
                                      kind: 'faq',
                                      id: f.id,
                                      label: f.question,
                                    })
                                  }
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            )}
                          </div>

                          {isOpen && (
                            <div className="nht-tf-faq-answer-box">{f.answer}</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* FAQ Pagination */}
              {faqTotalPages > 1 && (
                <div className="nht-tf-pagination">
                  <span>
                    Page <strong>{safeFaqPage}</strong> of <strong>{faqTotalPages}</strong> ({filteredFaqs.length} FAQs)
                  </span>
                  <div className="cms-actions-row">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={safeFaqPage <= 1}
                      onClick={() => setFaqPage((p) => Math.max(1, p - 1))}
                    >
                      <ChevronLeft size={14} /> Prev
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={safeFaqPage >= faqTotalPages}
                      onClick={() => setFaqPage((p) => Math.min(faqTotalPages, p + 1))}
                    >
                      Next <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ====================================================================
          CREATE / EDIT TESTIMONIAL MODAL WITH LIVE CARD PREVIEW
         ==================================================================== */}
      {testimonialModal && (
        <Modal
          title={testimonialModal.id ? 'Edit Testimonial' : 'Add New Testimonial'}
          maxWidth={960}
          onClose={() => setTestimonialModal(null)}
        >
          <form onSubmit={handleSaveTestimonialModal}>
            <div className="nht-tf-modal-split">
              <div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label htmlFor="tm-author">Traveler Name *</label>
                    <input
                      id="tm-author"
                      required
                      minLength={2}
                      maxLength={160}
                      placeholder="e.g. Marcus Chen"
                      value={testimonialModal.authorName}
                      onChange={(e) =>
                        setTestimonialModal({ ...testimonialModal, authorName: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="tm-country">Country / Origin</label>
                    <input
                      id="tm-country"
                      maxLength={100}
                      placeholder="e.g. Australia, USA, Germany"
                      value={testimonialModal.authorCountry}
                      onChange={(e) =>
                        setTestimonialModal({ ...testimonialModal, authorCountry: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="tm-platform">Source Platform</label>
                    <select
                      id="tm-platform"
                      value={testimonialModal.sourcePlatform}
                      onChange={(e) =>
                        setTestimonialModal({ ...testimonialModal, sourcePlatform: e.target.value })
                      }
                    >
                      {REVIEW_PLATFORMS.map((p) => (
                        <option key={p.key} value={p.key}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label htmlFor="tm-date">Review Date</label>
                    <input
                      id="tm-date"
                      type="date"
                      value={testimonialModal.reviewedAt}
                      onChange={(e) =>
                        setTestimonialModal({ ...testimonialModal, reviewedAt: e.target.value })
                      }
                    />
                  </div>
                </div>

                {/* Linked Package & Trip Taken */}
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label htmlFor="tm-scope">Link to Trip Package</label>
                    <select
                      id="tm-scope"
                      value={testimonialModal.tripScope}
                      onChange={(e) =>
                        setTestimonialModal({
                          ...testimonialModal,
                          tripScope: e.target.value as TestimonialFormState['tripScope'],
                          trekkingPackageId: '',
                          tourPackageId: '',
                        })
                      }
                    >
                      <option value="none">General / Unlinked</option>
                      {trekOptions.length > 0 && <option value="trek">Trekking Package</option>}
                      {tourOptions.length > 0 && <option value="tour">Tour Package</option>}
                    </select>
                  </div>

                  {testimonialModal.tripScope === 'trek' ? (
                    <div className="form-field">
                      <label htmlFor="tm-trek">Select Trek</label>
                      <select
                        id="tm-trek"
                        value={testimonialModal.trekkingPackageId}
                        onChange={(e) => {
                          const id = e.target.value;
                          const found = trekOptions.find((x) => x.id === id);
                          setTestimonialModal({
                            ...testimonialModal,
                            trekkingPackageId: id,
                            tripTaken: testimonialModal.tripTaken || found?.title || '',
                          });
                        }}
                      >
                        <option value="">Choose a trek…</option>
                        {trekOptions.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : testimonialModal.tripScope === 'tour' ? (
                    <div className="form-field">
                      <label htmlFor="tm-tour">Select Tour</label>
                      <select
                        id="tm-tour"
                        value={testimonialModal.tourPackageId}
                        onChange={(e) => {
                          const id = e.target.value;
                          const found = tourOptions.find((x) => x.id === id);
                          setTestimonialModal({
                            ...testimonialModal,
                            tourPackageId: id,
                            tripTaken: testimonialModal.tripTaken || found?.title || '',
                          });
                        }}
                      >
                        <option value="">Choose a tour…</option>
                        {tourOptions.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="form-field">
                      <label htmlFor="tm-trip-label">Trip Taken Label</label>
                      <input
                        id="tm-trip-label"
                        maxLength={220}
                        placeholder="e.g. Everest Base Camp Trek (14 Days)"
                        value={testimonialModal.tripTaken}
                        onChange={(e) =>
                          setTestimonialModal({ ...testimonialModal, tripTaken: e.target.value })
                        }
                      />
                    </div>
                  )}
                </div>

                {testimonialModal.tripScope !== 'none' && (
                  <div className="form-field">
                    <label htmlFor="tm-trip-custom">Display Trip Label</label>
                    <input
                      id="tm-trip-custom"
                      maxLength={220}
                      placeholder="e.g. Everest Base Camp Trek (14 Days)"
                      value={testimonialModal.tripTaken}
                      onChange={(e) =>
                        setTestimonialModal({ ...testimonialModal, tripTaken: e.target.value })
                      }
                    />
                  </div>
                )}

                <div className="form-field">
                  <label htmlFor="tm-title">Review Headline / Title</label>
                  <input
                    id="tm-title"
                    maxLength={255}
                    placeholder="e.g. Unmatched Himalayan support & safe acclimatization"
                    value={testimonialModal.title}
                    onChange={(e) =>
                      setTestimonialModal({ ...testimonialModal, title: e.target.value })
                    }
                  />
                </div>

                <div className="form-field">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label htmlFor="tm-content">Review Content *</label>
                    <span style={{ fontSize: '0.75rem', color: 'var(--nht-muted)' }}>
                      {testimonialModal.content.length}/5000
                    </span>
                  </div>
                  <RichTextarea
                    id="tm-content"
                    required
                    minLength={10}
                    maxLength={5000}
                    rows={4}
                    placeholder="Share the traveler's verified story, guide care, logistics, and trail highlights…"
                    value={testimonialModal.content}
                    onChange={(e) =>
                      setTestimonialModal({ ...testimonialModal, content: e.target.value })
                    }
                  />
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Star Rating</label>
                    <div className="nht-stars" role="radiogroup" aria-label="Star rating">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          className={`nht-star-btn${star <= testimonialModal.rating ? ' filled' : ''}`}
                          onClick={() => setTestimonialModal({ ...testimonialModal, rating: star })}
                          aria-label={`${star} star${star === 1 ? '' : 's'}`}
                        >
                          <Star size={20} fill={star <= testimonialModal.rating ? 'currentColor' : 'none'} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-field">
                    <label>Traveler Photo</label>
                    <div className="nht-img-field-row">
                      {testimonialModal.avatar && !testimonialModal.clearAvatar && (
                        <img
                          src={testimonialModal.avatar.secureUrl}
                          alt={testimonialModal.avatar.title || 'Avatar'}
                          className="nht-tf-avatar"
                        />
                      )}
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setAvatarPickerOpen(true)}
                      >
                        <ImagePlus size={14} style={{ marginRight: 4 }} />
                        {testimonialModal.avatar && !testimonialModal.clearAvatar ? 'Change' : 'Pick Photo'}
                      </button>
                      {testimonialModal.avatar && !testimonialModal.clearAvatar && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() =>
                            setTestimonialModal({
                              ...testimonialModal,
                              avatar: null,
                              clearAvatar: true,
                            })
                          }
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="form-field">
                    <label htmlFor="tm-status">Status</label>
                    <select
                      id="tm-status"
                      value={testimonialModal.status}
                      onChange={(e) =>
                        setTestimonialModal({ ...testimonialModal, status: e.target.value })
                      }
                    >
                      <option value="PUBLISHED">Published (Live)</option>
                      <option value="DRAFT">Draft (Hidden)</option>
                      <option value="ARCHIVED">Archived</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="tm-order">Sort Order</label>
                    <input
                      id="tm-order"
                      type="number"
                      min={0}
                      value={testimonialModal.sortOrder}
                      onChange={(e) =>
                        setTestimonialModal({ ...testimonialModal, sortOrder: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={testimonialModal.isFeatured}
                      onChange={(e) =>
                        setTestimonialModal({ ...testimonialModal, isFeatured: e.target.checked })
                      }
                      style={{ width: 'auto' }}
                    />
                    Feature prominently on Homepage &amp; /reviews
                  </label>
                </div>
              </div>

              {/* Sticky Live Frontend Card Preview */}
              <div className="nht-tf-preview-pane">
                <div className="nht-tf-preview-label">
                  <Eye size={13} /> Live Website Card Preview
                </div>
                <div className="nht-tf-live-review-card">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ color: '#059669', fontSize: '1rem', letterSpacing: 1 }}>
                      {'★'.repeat(testimonialModal.rating)}
                      <span style={{ color: '#cbd5e1' }}>
                        {'★'.repeat(Math.max(0, 5 - testimonialModal.rating))}
                      </span>
                    </span>
                    <span
                      className="nht-tf-pill"
                      style={{
                        background: getReviewPlatformMeta(testimonialModal.sourcePlatform).bg,
                        color: getReviewPlatformMeta(testimonialModal.sourcePlatform).color,
                      }}
                    >
                      {getReviewPlatformMeta(testimonialModal.sourcePlatform).label}
                    </span>
                  </div>

                  <h4 style={{ margin: 0, fontSize: '1rem', color: '#0f172a' }}>
                    {testimonialModal.title.trim() || 'Headline preview appears here'}
                  </h4>

                  <p style={{ margin: 0, fontSize: '0.84rem', color: '#475569', lineHeight: 1.55 }}>
                    {testimonialModal.content.trim() ||
                      'Start typing the traveler’s review to preview how it renders on the live website cards.'}
                  </p>

                  {testimonialModal.tripTaken.trim() && (
                    <span className="nht-tf-pill trip" style={{ alignSelf: 'flex-start' }}>
                      <Mountain size={11} /> {testimonialModal.tripTaken.trim()}
                    </span>
                  )}

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: 10,
                      borderTop: '1px solid #f1f5f9',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {testimonialModal.avatar && !testimonialModal.clearAvatar ? (
                        <img
                          src={testimonialModal.avatar.secureUrl}
                          alt="Preview"
                          className="nht-tf-avatar"
                          style={{ width: 34, height: 34 }}
                        />
                      ) : (
                        <span
                          className="nht-tf-avatar-initials"
                          style={{ width: 34, height: 34, fontSize: '0.76rem' }}
                        >
                          {getInitials(testimonialModal.authorName || 'TR')}
                        </span>
                      )}
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.84rem', color: '#0f172a' }}>
                          {testimonialModal.authorName.trim() || 'Traveler Name'}
                        </div>
                        <div style={{ fontSize: '0.73rem', color: '#64748b' }}>
                          {getReviewPlatformMeta(testimonialModal.sourcePlatform).label}
                          {testimonialModal.authorCountry.trim()
                            ? ` • ${testimonialModal.authorCountry.trim()}`
                            : testimonialModal.reviewedAt
                              ? ` • ${formatShortDate(testimonialModal.reviewedAt)}`
                              : ''}
                        </div>
                      </div>
                    </div>
                    <span className="nht-tf-pill pub">Verified trekker</span>
                  </div>
                </div>
                <p style={{ margin: '10px 0 0', fontSize: '0.76rem', color: 'var(--nht-muted)', lineHeight: 1.45 }}>
                  Published reviews sync automatically to <code>/reviews</code> and the matching platform tab on the Homepage.
                </p>
              </div>
            </div>

            <div className="cms-modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setTestimonialModal(null)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={savingTestimonial}>
                {savingTestimonial
                  ? 'Saving…'
                  : testimonialModal.id
                    ? 'Save Changes'
                    : 'Publish Testimonial'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ====================================================================
          CREATE / EDIT FAQ MODAL
         ==================================================================== */}
      {faqModal && (
        <Modal
          title={faqModal.id ? 'Edit FAQ' : 'Add New FAQ'}
          maxWidth={720}
          onClose={() => setFaqModal(null)}
        >
          <form onSubmit={handleSaveFaqModal}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="fm-scope">Placement Scope</label>
                <select
                  id="fm-scope"
                  value={faqModal.scope}
                  onChange={(e) => {
                    const nextScope = e.target.value as FaqFormState['scope'];
                    setFaqModal({
                      ...faqModal,
                      scope: nextScope,
                      trekkingPackageId: '',
                      tourPackageId: '',
                      category:
                        nextScope === 'global'
                          ? GLOBAL_FAQ_CATEGORIES.some((c) => c.key === faqModal.category)
                            ? faqModal.category
                            : 'safety'
                          : TREK_FAQ_CATEGORIES.some((c) => c.key === faqModal.category)
                            ? faqModal.category
                            : 'general',
                    });
                  }}
                >
                  <option value="global">Global Website (Homepage &amp; /reviews)</option>
                  {trekOptions.length > 0 && <option value="trek">Specific Trekking Package</option>}
                  {tourOptions.length > 0 && <option value="tour">Specific Tour Package</option>}
                </select>
              </div>

              {faqModal.scope === 'trek' && (
                <div className="form-field">
                  <label htmlFor="fm-trek">Trekking Package *</label>
                  <select
                    id="fm-trek"
                    required
                    value={faqModal.trekkingPackageId}
                    onChange={(e) => setFaqModal({ ...faqModal, trekkingPackageId: e.target.value })}
                  >
                    <option value="">Choose a trek…</option>
                    {trekOptions.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {faqModal.scope === 'tour' && (
                <div className="form-field">
                  <label htmlFor="fm-tour">Tour Package *</label>
                  <select
                    id="fm-tour"
                    required
                    value={faqModal.tourPackageId}
                    onChange={(e) => setFaqModal({ ...faqModal, tourPackageId: e.target.value })}
                  >
                    <option value="">Choose a tour…</option>
                    {tourOptions.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-field">
                <label htmlFor="fm-cat">Category</label>
                <select
                  id="fm-cat"
                  value={faqModal.category}
                  onChange={(e) => setFaqModal({ ...faqModal, category: e.target.value })}
                >
                  <optgroup label="Website Global (Homepage / Reviews)">
                    {GLOBAL_FAQ_CATEGORIES.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label} ({c.placement})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Trek & Tour Standard Categories">
                    {TREK_FAQ_CATEGORIES.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </optgroup>
                  <option value="__custom__">Custom Category…</option>
                </select>
              </div>

              {faqModal.category === '__custom__' && (
                <div className="form-field">
                  <label htmlFor="fm-custom-cat">Custom Category Key *</label>
                  <input
                    id="fm-custom-cat"
                    required
                    minLength={2}
                    maxLength={80}
                    placeholder="e.g. packing, equipment, transport"
                    value={faqModal.customCategory}
                    onChange={(e) => setFaqModal({ ...faqModal, customCategory: e.target.value })}
                  />
                </div>
              )}
            </div>

            <div className="form-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor="fm-q">Question *</label>
                <span style={{ fontSize: '0.75rem', color: 'var(--nht-muted)' }}>
                  {faqModal.question.length}/500
                </span>
              </div>
              <input
                id="fm-q"
                required
                minLength={5}
                maxLength={500}
                placeholder="e.g. What permits are required for trekking in Nepal?"
                value={faqModal.question}
                onChange={(e) => setFaqModal({ ...faqModal, question: e.target.value })}
              />
            </div>

            <div className="form-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor="fm-a">Answer *</label>
                <span style={{ fontSize: '0.75rem', color: 'var(--nht-muted)' }}>
                  {faqModal.answer.length}/5000
                </span>
              </div>
              <RichTextarea
                id="fm-a"
                required
                minLength={5}
                maxLength={5000}
                rows={5}
                placeholder="Write a clear, helpful answer for travelers…"
                value={faqModal.answer}
                onChange={(e) => setFaqModal({ ...faqModal, answer: e.target.value })}
              />
            </div>

            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="fm-status">Status</label>
                <select
                  id="fm-status"
                  value={faqModal.status}
                  onChange={(e) => setFaqModal({ ...faqModal, status: e.target.value })}
                >
                  <option value="PUBLISHED">Published (Live)</option>
                  <option value="DRAFT">Draft (Hidden)</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="fm-order">Sort Order</label>
                <input
                  id="fm-order"
                  type="number"
                  min={0}
                  value={faqModal.sortOrder}
                  onChange={(e) => setFaqModal({ ...faqModal, sortOrder: e.target.value })}
                />
              </div>
            </div>

            <div className="form-field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={faqModal.isFeatured}
                  onChange={(e) => setFaqModal({ ...faqModal, isFeatured: e.target.checked })}
                  style={{ width: 'auto' }}
                />
                Feature FAQ
              </label>
            </div>

            <div className="cms-modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setFaqModal(null)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={savingFaq}>
                {savingFaq ? 'Saving…' : faqModal.id ? 'Save Changes' : 'Create FAQ'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmDialog
          title={
            confirmDelete.kind === 'faq' || confirmDelete.kind === 'bulk_faq'
              ? 'Delete FAQ(s)?'
              : 'Delete Review(s)?'
          }
          description={`Remove "${confirmDelete.label}" from your website?${
            confirmDelete.kind === 'faq' || confirmDelete.kind === 'testimonial'
              ? ' You can undo right after deleting.'
              : ''
          }`}
          confirmLabel="Delete"
          danger
          busy={deleting}
          onConfirm={() => void executeConfirmDelete()}
          onCancel={() => setConfirmDelete(null)}
        />
      )}

      {avatarPickerOpen && testimonialModal && (
        <MediaPickerModal
          title="Choose Traveler Photo"
          selectedId={testimonialModal.avatar?.id}
          onSelect={(item) => {
            setTestimonialModal({
              ...testimonialModal,
              avatar: item,
              clearAvatar: false,
            });
            setAvatarPickerOpen(false);
          }}
          onClose={() => setAvatarPickerOpen(false)}
        />
      )}
    </div>
  );
}
