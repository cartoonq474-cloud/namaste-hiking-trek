import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Check, ImageOff, Loader2, Search, Upload, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../lib/api';
import {
  detectResourceType,
  uploadAndRegisterMediaAsset,
  validateMediaFile,
} from '../../lib/mediaUpload';
import type { MediaOption } from '../TrekPackageStudio';
import { useToast } from './ToastContext';

const PHOTO_FOLDER_TABS = [
  { value: '', label: 'All Photos' },
  { value: 'nht/treks', label: 'Treks' },
  { value: 'nht/tours', label: 'Tours' },
  { value: 'nht/destinations', label: 'Destinations' },
  { value: 'nht/blogs', label: 'Blogs' },
  { value: 'nht/team', label: 'Team' },
  { value: 'nht/general', label: 'General' },
] as const;

const PAGE_SIZE = 24;
const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|avi|mkv)(?:$|[?#])/i;

export function isImageMediaOption(item: Pick<MediaOption, 'secureUrl' | 'resourceType' | 'folder'>): boolean {
  if (item.resourceType === 'video') return false;
  if (item.folder === 'nht/videos') return false;
  const url = (item.secureUrl || '').trim();
  if (!url) return false;
  if (/\/video\/upload\//i.test(url)) return false;
  if (VIDEO_EXT_RE.test(url)) return false;
  return true;
}

function formatFolderShort(folder?: string | null): string {
  if (!folder) return '';
  const tail = folder.replace(/^nht\//i, '').trim();
  if (!tail) return '';
  return tail.charAt(0).toUpperCase() + tail.slice(1);
}

function defaultTitleFromFilename(name: string): string {
  return name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
}

function normalizeUrlForCompare(url?: string | null): string {
  return (url || '').trim();
}

function dedupeMediaOptions(list: MediaOption[]): MediaOption[] {
  const seenIds = new Set<string>();
  const seenUrls = new Set<string>();
  const out: MediaOption[] = [];
  for (const item of list) {
    if (!isImageMediaOption(item)) continue;
    const urlKey = normalizeUrlForCompare(item.secureUrl);
    if (seenIds.has(item.id) || (urlKey && seenUrls.has(urlKey))) continue;
    seenIds.add(item.id);
    if (urlKey) seenUrls.add(urlKey);
    out.push(item);
  }
  return out;
}

export interface InlineMediaPickerProps {
  selectedUrl?: string | null;
  initialItems?: MediaOption[];
  targetLabel?: string;
  defaultUploadFolder?: string;
  onSelect: (asset: { secureUrl: string; altText: string | null; title: string | null }) => void;
  onUploaded?: (asset: MediaOption) => void;
}

export function InlineMediaPicker({
  selectedUrl,
  initialItems = [],
  targetLabel,
  defaultUploadFolder = 'nht/treks',
  onSelect,
  onUploaded,
}: InlineMediaPickerProps) {
  const { hasPermission } = useAuth();
  const toast = useToast();
  const canUpload = hasPermission('media:upload');

  const seededImages = useMemo(() => dedupeMediaOptions(initialItems), [initialItems]);
  const seededImagesRef = useRef(seededImages);
  seededImagesRef.current = seededImages;

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [folder, setFolder] = useState<string>('');
  const [items, setItems] = useState<MediaOption[]>(() => seededImages.slice(0, PAGE_SIZE));
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState<number>(seededImages.length);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(seededImages.length === 0);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 220);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    const seq = ++requestSeqRef.current;
    let active = true;
    setLoading(true);
    setFetchError(null);

    const params = new URLSearchParams({
      page: '1',
      limit: String(PAGE_SIZE),
      resourceType: 'image',
    });
    if (folder) params.set('folder', folder);
    if (debouncedSearch) params.set('q', debouncedSearch);

    apiRequest<MediaOption[]>(`/api/v1/admin/media?${params.toString()}`)
      .then((res) => {
        if (!active || seq !== requestSeqRef.current) return;
        const clean = dedupeMediaOptions(res.data || []);
        setItems(clean);
        setPage(1);
        setTotal(res.meta?.total ?? clean.length);
        setTotalPages(Math.max(1, res.meta?.totalPages ?? 1));
      })
      .catch(() => {
        if (!active || seq !== requestSeqRef.current) return;
        // Graceful fallback to client-side filtering of already-loaded items
        const q = debouncedSearch.toLowerCase();
        const seeded = seededImagesRef.current;
        const fallback = seeded.filter((m) => {
          if (folder && m.folder && m.folder !== folder) return false;
          if (!q) return true;
          const hay = `${m.title || ''} ${m.altText || ''} ${m.secureUrl}`.toLowerCase();
          return hay.includes(q);
        });
        setItems(fallback);
        setPage(1);
        setTotal(fallback.length);
        setTotalPages(1);
        if (seeded.length === 0) {
          setFetchError('Could not load photos from the Media Library.');
        }
      })
      .finally(() => {
        if (active && seq === requestSeqRef.current) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [folder, debouncedSearch]);

  async function handleLoadMore() {
    if (loadingMore || page >= totalPages) return;
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const params = new URLSearchParams({
        page: String(nextPage),
        limit: String(PAGE_SIZE),
        resourceType: 'image',
      });
      if (folder) params.set('folder', folder);
      if (debouncedSearch) params.set('q', debouncedSearch);

      const res = await apiRequest<MediaOption[]>(`/api/v1/admin/media?${params.toString()}`);
      const incoming = dedupeMediaOptions(res.data || []);
      setItems((prev) => dedupeMediaOptions([...prev, ...incoming]));
      setPage(nextPage);
      if (typeof res.meta?.total === 'number') setTotal(res.meta.total);
      if (typeof res.meta?.totalPages === 'number') setTotalPages(Math.max(1, res.meta.totalPages));
    } catch {
      toast.error('Could not load more photos.');
    } finally {
      setLoadingMore(false);
    }
  }

  async function handleQuickUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validationError = validateMediaFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }
    if (detectResourceType(file) !== 'image') {
      toast.error('Please choose an image file (JPG, PNG, WEBP, AVIF, GIF, or SVG) for a photo slot.');
      return;
    }

    const uploadFolder = folder || defaultUploadFolder || 'nht/treks';
    const cleanTitle = defaultTitleFromFilename(file.name);

    setUploading(true);
    try {
      const created = await uploadAndRegisterMediaAsset(file, {
        folder: uploadFolder,
        title: cleanTitle,
        altText: cleanTitle,
      });
      const asOption: MediaOption = {
        id: created.id,
        secureUrl: created.secureUrl,
        title: created.title,
        altText: created.altText,
        folder: created.folder,
        resourceType: created.resourceType,
        variants: created.variants,
      };
      setItems((prev) => dedupeMediaOptions([asOption, ...prev]));
      setTotal((t) => t + 1);
      onUploaded?.(asOption);
      onSelect({
        secureUrl: created.secureUrl,
        altText: created.altText,
        title: created.title,
      });
      toast.success(`Uploaded "${cleanTitle || file.name}" and applied to slot.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploading(false);
    }
  }

  const normalizedSelected = normalizeUrlForCompare(selectedUrl);
  const hasMore = page < totalPages && items.length < total;

  return (
    <div className="trek-mp-shell">
      <div className="trek-mp-toolbar">
        <div className="trek-mp-search">
          <Search size={14} className="trek-mp-search-icon" aria-hidden="true" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={
              targetLabel
                ? `Search photos for ${targetLabel}…`
                : 'Search photos by title or alt text…'
            }
            aria-label="Search Media Library photos"
          />
          {searchInput && (
            <button
              type="button"
              className="trek-mp-search-clear"
              onClick={() => setSearchInput('')}
              aria-label="Clear photo search"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {canUpload && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml,image/gif"
              style={{ display: 'none' }}
              onChange={handleQuickUpload}
            />
            <button
              type="button"
              className="btn btn-secondary btn-sm trek-mp-upload-btn"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? <Loader2 size={13} className="nht-spin" /> : <Upload size={13} />}
              <span>{uploading ? 'Uploading…' : 'Upload Photo'}</span>
            </button>
          </>
        )}
      </div>

      <div className="trek-mp-folders" role="tablist" aria-label="Filter photos by folder">
        {PHOTO_FOLDER_TABS.map((tab) => {
          const isActive = folder === tab.value;
          return (
            <button
              key={tab.value || 'all'}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`trek-mp-folder-pill${isActive ? ' active' : ''}`}
              onClick={() => setFolder(tab.value)}
            >
              {tab.label}
            </button>
          );
        })}
        <span className="trek-mp-count">
          {loading ? 'Loading…' : `${total} photo${total === 1 ? '' : 's'}`}
        </span>
      </div>

      {fetchError && <div className="trek-mp-empty trek-mp-error">{fetchError}</div>}

      {!fetchError && loading && items.length === 0 ? (
        <div className="trek-mp-skeleton-grid" aria-label="Loading photos">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="trek-mp-skeleton-card" />
          ))}
        </div>
      ) : !fetchError && items.length === 0 ? (
        <div className="trek-mp-empty">
          {debouncedSearch || folder ? (
            <>
              No matching photos found.{' '}
              <button
                type="button"
                className="trek-mp-reset-link"
                onClick={() => {
                  setSearchInput('');
                  setFolder('');
                }}
              >
                Reset filters
              </button>
            </>
          ) : (
            'No photos in the Media Library yet. Upload a photo above or paste an image URL.'
          )}
        </div>
      ) : (
        <div className={`trek-media-picker-grid${loading ? ' is-refreshing' : ''}`}>
          {items.map((m) => {
            const label = m.title || m.altText || 'Untitled photo';
            const thumbUrl = m.variants?.thumb || m.secureUrl;
            const isSelected = Boolean(
              normalizedSelected && normalizeUrlForCompare(m.secureUrl) === normalizedSelected
            );
            const isBroken = Boolean(brokenIds[m.id]);
            const folderShort = formatFolderShort(m.folder);

            return (
              <button
                key={m.id}
                type="button"
                className={`trek-media-picker-item${isSelected ? ' active' : ''}`}
                title={`${label}${folderShort ? ` · ${folderShort}` : ''}`}
                onClick={() =>
                  onSelect({
                    secureUrl: m.secureUrl,
                    altText: m.altText,
                    title: m.title,
                  })
                }
              >
                <div className="trek-mp-thumb">
                  {!isBroken ? (
                    <img
                      src={thumbUrl}
                      alt={m.altText || label}
                      loading="lazy"
                      decoding="async"
                      onError={() => setBrokenIds((prev) => ({ ...prev, [m.id]: true }))}
                    />
                  ) : (
                    <div className="trek-mp-thumb-fallback">
                      <ImageOff size={18} />
                    </div>
                  )}
                  {isSelected && (
                    <span className="trek-mp-selected-badge" aria-label="Currently selected">
                      <Check size={12} strokeWidth={3} />
                    </span>
                  )}
                  {folderShort && <span className="trek-mp-folder-badge">{folderShort}</span>}
                </div>
                <div className="trek-mp-caption">{label}</div>
              </button>
            );
          })}
        </div>
      )}

      {hasMore && (
        <div className="trek-mp-footer">
          <span className="trek-mp-footer-meta">
            Showing {items.length} of {total} photos
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={loadingMore}
            onClick={handleLoadMore}
          >
            {loadingMore ? (
              <>
                <Loader2 size={13} className="nht-spin" /> Loading…
              </>
            ) : (
              `Load More (${Math.min(PAGE_SIZE, total - items.length)})`
            )}
          </button>
        </div>
      )}
    </div>
  );
}
