import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { Check, ImageOff, Link2, Loader2, Search, Upload, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../lib/api';
import {
  detectResourceType,
  uploadAndRegisterMediaAsset,
  validateMediaFile,
} from '../../lib/mediaUpload';
import { Modal } from '../Modal';
import { isImageMediaOption } from './InlineMediaPicker';
import { useToast } from './ToastContext';

export interface PickableMedia {
  id: string;
  secureUrl: string;
  title: string | null;
  altText: string | null;
  folder?: string | null;
  resourceType?: 'image' | 'video';
  variants?: { thumb?: string; card?: string; hero?: string };
}

const MODAL_FOLDER_TABS = [
  { value: '', label: 'All Photos' },
  { value: 'nht/treks', label: 'Treks' },
  { value: 'nht/tours', label: 'Tours' },
  { value: 'nht/destinations', label: 'Destinations' },
  { value: 'nht/blogs', label: 'Blogs' },
  { value: 'nht/team', label: 'Team' },
  { value: 'nht/general', label: 'General' },
] as const;

const PAGE_SIZE = 24;

function defaultTitleFromFilename(name: string): string {
  return name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
}

function dedupePickable(list: PickableMedia[]): PickableMedia[] {
  const seenIds = new Set<string>();
  const seenUrls = new Set<string>();
  const out: PickableMedia[] = [];
  for (const item of list) {
    if (!isImageMediaOption(item)) continue;
    const urlKey = (item.secureUrl || '').trim();
    if (seenIds.has(item.id) || (urlKey && seenUrls.has(urlKey))) continue;
    seenIds.add(item.id);
    if (urlKey) seenUrls.add(urlKey);
    out.push(item);
  }
  return out;
}

export function MediaPickerModal({
  title = 'Choose a Photo from Library',
  selectedId,
  defaultUploadFolder = 'nht/general',
  allowUrlInput = false,
  onSelect,
  onClose,
}: {
  title?: string;
  selectedId?: string | null;
  defaultUploadFolder?: string;
  allowUrlInput?: boolean;
  onSelect: (item: PickableMedia) => void;
  onClose: () => void;
}) {
  const { hasPermission } = useAuth();
  const toast = useToast();
  const canUpload = hasPermission('media:upload');

  const [items, setItems] = useState<PickableMedia[]>([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [folder, setFolder] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  const [showUrlBar, setShowUrlBar] = useState(false);
  const [customUrl, setCustomUrl] = useState('');
  const [customAlt, setCustomAlt] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 200);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const seq = ++requestSeqRef.current;
    let active = true;
    setLoading(true);
    setError(null);

    const params = new URLSearchParams({
      page: '1',
      limit: String(PAGE_SIZE),
      resourceType: 'image',
    });
    if (folder) params.set('folder', folder);
    if (debouncedSearch) params.set('q', debouncedSearch);

    apiRequest<PickableMedia[]>(`/api/v1/admin/media?${params.toString()}`)
      .then((res) => {
        if (!active || seq !== requestSeqRef.current) return;
        const clean = dedupePickable(res.data || []);
        setItems(clean);
        setPage(1);
        setTotal(res.meta?.total ?? clean.length);
        setTotalPages(Math.max(1, res.meta?.totalPages ?? 1));
      })
      .catch(() => {
        if (active && seq === requestSeqRef.current) {
          setError('Could not load photos right now.');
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

      const res = await apiRequest<PickableMedia[]>(`/api/v1/admin/media?${params.toString()}`);
      const incoming = dedupePickable(res.data || []);
      setItems((prev) => dedupePickable([...prev, ...incoming]));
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
      toast.error('Please choose an image file (JPG, PNG, WEBP, AVIF, GIF, or SVG).');
      return;
    }

    const uploadFolder = folder || defaultUploadFolder || 'nht/general';
    const cleanTitle = defaultTitleFromFilename(file.name);

    setUploading(true);
    try {
      const created = await uploadAndRegisterMediaAsset(file, {
        folder: uploadFolder,
        title: cleanTitle,
        altText: cleanTitle,
      });
      const picked: PickableMedia = {
        id: created.id,
        secureUrl: created.secureUrl,
        title: created.title,
        altText: created.altText,
        folder: created.folder,
        resourceType: created.resourceType,
        variants: created.variants,
      };
      toast.success(`Uploaded "${cleanTitle || file.name}".`);
      onSelect(picked);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploading(false);
    }
  }

  function handleInsertCustomUrl() {
    const trimmed = customUrl.trim();
    if (!trimmed) return;
    onSelect({
      id: `custom-url-${Date.now()}`,
      secureUrl: trimmed,
      title: customAlt.trim() || null,
      altText: customAlt.trim() || null,
      resourceType: 'image',
    });
  }

  const hasMore = page < totalPages && items.length < total;

  return (
    <Modal title={title} maxWidth={880} onClose={onClose}>
      <div className="nht-media-picker-toolbar">
        <div className="nht-media-picker-search">
          <Search size={16} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search photos by title or description…"
          />
          {search && (
            <button
              type="button"
              className="trek-mp-search-clear"
              onClick={() => setSearch('')}
              aria-label="Clear search"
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
              className="btn btn-primary btn-sm nht-media-picker-action-btn"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? <Loader2 size={14} className="nht-spin" /> : <Upload size={14} />}
              <span>{uploading ? 'Uploading…' : 'Upload Photo'}</span>
            </button>
          </>
        )}

        {allowUrlInput && (
          <button
            type="button"
            className="btn btn-secondary btn-sm nht-media-picker-action-btn"
            onClick={() => setShowUrlBar((v) => !v)}
          >
            <Link2 size={14} />
            <span>{showUrlBar ? 'Hide URL' : 'Paste URL'}</span>
          </button>
        )}
      </div>

      {allowUrlInput && showUrlBar && (
        <div className="nht-media-picker-url-bar">
          <input
            type="text"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleInsertCustomUrl();
              }
            }}
            placeholder="https://res.cloudinary.com/... or ../../images/..."
          />
          <input
            type="text"
            value={customAlt}
            onChange={(e) => setCustomAlt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleInsertCustomUrl();
              }
            }}
            placeholder="Alt text (optional)"
          />
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={!customUrl.trim()}
            onClick={handleInsertCustomUrl}
          >
            Insert
          </button>
        </div>
      )}

      <div className="trek-mp-folders" style={{ marginBottom: 12 }} role="tablist" aria-label="Filter photos by folder">
        {MODAL_FOLDER_TABS.map((tab) => {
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

      {error && <div className="alert-error">{error}</div>}

      {loading && items.length === 0 ? (
        <div className="nht-empty-state">Loading photos…</div>
      ) : items.length === 0 ? (
        <div className="nht-empty-state">
          {debouncedSearch || folder ? (
            <>
              No matching photos found.{' '}
              <button
                type="button"
                className="trek-mp-reset-link"
                onClick={() => {
                  setSearch('');
                  setFolder('');
                }}
              >
                Reset filters
              </button>
            </>
          ) : (
            <>
              No matching photos found. Upload a new photo above or in <strong>Photos &amp; Media</strong>.
            </>
          )}
        </div>
      ) : (
        <div className={`nht-media-picker-grid${loading ? ' is-refreshing' : ''}`}>
          {items.map((item) => {
            const isSelected = selectedId === item.id;
            const label = item.title || item.altText || 'Untitled photo';
            const isBroken = Boolean(brokenIds[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                className={`nht-media-picker-card${isSelected ? ' selected' : ''}`}
                title={label}
                onClick={() => onSelect(item)}
              >
                <div className="nht-media-picker-thumb">
                  {!isBroken ? (
                    <img
                      src={item.variants?.thumb || item.secureUrl}
                      alt={item.altText || label}
                      loading="lazy"
                      decoding="async"
                      onError={() => setBrokenIds((prev) => ({ ...prev, [item.id]: true }))}
                    />
                  ) : (
                    <div className="trek-mp-thumb-fallback">
                      <ImageOff size={18} />
                    </div>
                  )}
                  {isSelected && (
                    <span className="nht-media-picker-check">
                      <Check size={14} />
                    </span>
                  )}
                </div>
                <span className="nht-media-picker-caption">{label}</span>
              </button>
            );
          })}
        </div>
      )}

      {hasMore && (
        <div className="trek-mp-footer" style={{ marginTop: 12 }}>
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
    </Modal>
  );
}
