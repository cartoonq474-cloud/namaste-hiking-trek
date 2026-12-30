import { ChangeEvent, DragEvent, FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useToast } from '../components/ui/ToastContext';
import { useAuth } from '../context/AuthContext';
import { ApiError, apiRequest } from '../lib/api';
import {
  MEDIA_FOLDERS,
  MediaAssetRecord,
  uploadAndRegisterMediaAsset,
  uploadFileDirectToCloudinary,
  validateMediaFile,
} from '../lib/mediaUpload';
import { RichTextarea } from '../components/ui/RichTextEditor';

interface MediaStats {
  totalAssets: number;
  totalBytes: number;
  folders: Array<{ folder: string; count: number; bytes: number }>;
}

interface QueuedFile {
  localId: string;
  file: File;
  previewUrl: string;
  title: string;
  altText: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  errorMessage?: string;
}

const PAGE_LIMIT = 24;

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function defaultTitleFromFile(name: string): string {
  return name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
}

export function MediaPage() {
  const { hasPermission } = useAuth();
  const toast = useToast();
  const canUpload = hasPermission('media:upload');
  const canUpdate = hasPermission('media:update');
  const canDelete = hasPermission('media:delete');

  const [items, setItems] = useState<MediaAssetRecord[]>([]);
  const [missingAltOnly, setMissingAltOnly] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MediaAssetRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [stats, setStats] = useState<MediaStats>({ totalAssets: 0, totalBytes: 0, folders: [] });
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [folderFilter, setFolderFilter] = useState('');
  const [resourceFilter, setResourceFilter] = useState('');
  const [formatFilter, setFormatFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Batch drag-and-drop uploader state
  const [showUpload, setShowUpload] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [uploadFolder, setUploadFolder] = useState<string>('nht/treks');
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlsRef = useRef<Set<string>>(new Set());

  // Edit & Replace modal state
  const [editing, setEditing] = useState<MediaAssetRecord | null>(null);
  const [eTitle, setETitle] = useState('');
  const [eAltText, setEAltText] = useState('');
  const [eCaption, setECaption] = useState('');
  const [eFolder, setEFolder] = useState('nht/general');
  const [eSecureUrl, setESecureUrl] = useState('');
  const [replaceFile, setReplaceFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    const urls = previewUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  const loadStats = useCallback(async () => {
    try {
      const res = await apiRequest<MediaStats>('/api/v1/admin/media/stats');
      setStats(res.data);
    } catch {
      // Non-fatal; list still works cleanly
    }
  }, []);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
      });
      if (folderFilter) params.set('folder', folderFilter);
      if (resourceFilter) params.set('resourceType', resourceFilter);
      if (formatFilter) params.set('format', formatFilter);
      if (debouncedSearch) params.set('q', debouncedSearch);

      const res = await apiRequest<MediaAssetRecord[]>(`/api/v1/admin/media?${params.toString()}`);
      setItems(res.data);
      setTotal(res.meta?.total ?? res.data.length);
      setTotalPages(Math.max(1, res.meta?.totalPages ?? 1));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load media library');
    } finally {
      setLoading(false);
    }
  }, [page, folderFilter, resourceFilter, formatFilter, debouncedSearch]);

  useEffect(() => {
    void loadMedia();
  }, [loadMedia]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  function addFilesToQueue(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    const additions: QueuedFile[] = [];
    const errors: string[] = [];

    Array.from(fileList).forEach((file, idx) => {
      const validationError = validateMediaFile(file);
      if (validationError) {
        errors.push(validationError);
        return;
      }
      const previewUrl = file.type.startsWith('video/') ? '' : URL.createObjectURL(file);
      if (previewUrl) previewUrlsRef.current.add(previewUrl);
      additions.push({
        localId: `${Date.now()}-${idx}-${file.name}`,
        file,
        previewUrl,
        title: defaultTitleFromFile(file.name),
        altText: defaultTitleFromFile(file.name),
        status: 'queued',
      });
    });

    if (errors.length) setError(errors.join(' '));
    if (additions.length) {
      setShowUpload(true);
      setQueue((prev) => [...prev, ...additions]);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    addFilesToQueue(e.dataTransfer.files);
  }

  function removeQueued(localId: string) {
    setQueue((prev) => {
      const target = prev.find((q) => q.localId === localId);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        previewUrlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((q) => q.localId !== localId);
    });
  }

  async function handleBatchUpload(e: FormEvent) {
    e.preventDefault();
    const pending = queue.filter((q) => q.status === 'queued' || q.status === 'error');
    if (pending.length === 0) return;

    setUploading(true);
    setError(null);
    setNotice(null);
    let successCount = 0;

    for (const entry of pending) {
      setQueue((prev) =>
        prev.map((q) => (q.localId === entry.localId ? { ...q, status: 'uploading', errorMessage: undefined } : q))
      );
      try {
        await uploadAndRegisterMediaAsset(entry.file, {
          folder: uploadFolder,
          title: entry.title,
          altText: entry.altText,
        });
        successCount++;
        setQueue((prev) => prev.map((q) => (q.localId === entry.localId ? { ...q, status: 'done' } : q)));
      } catch (err) {
        const msg = err instanceof ApiError ? err.message : err instanceof Error ? err.message : 'Upload failed';
        setQueue((prev) =>
          prev.map((q) => (q.localId === entry.localId ? { ...q, status: 'error', errorMessage: msg } : q))
        );
      }
    }

    setUploading(false);
    if (successCount > 0) {
      setNotice(`Uploaded ${successCount} image(s) with optimized Cloudinary f_auto,q_auto delivery.`);
      setQueue((prev) => {
        prev.filter((q) => q.status === 'done').forEach((q) => {
          URL.revokeObjectURL(q.previewUrl);
          previewUrlsRef.current.delete(q.previewUrl);
        });
        return prev.filter((q) => q.status !== 'done');
      });
      await Promise.all([loadMedia(), loadStats()]);
    }
  }

  async function copyUrl(key: string, url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1600);
    } catch {
      setError('Clipboard permission unavailable in this browser.');
    }
  }

  function openEdit(item: MediaAssetRecord) {
    setError(null);
    setNotice(null);
    setEditing(item);
    setETitle(item.title || '');
    setEAltText(item.altText || '');
    setECaption(item.caption || '');
    setEFolder(item.folder || 'nht/general');
    setESecureUrl(item.secureUrl);
    setReplaceFile(null);
  }

  function handleReplaceFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    if (file) {
      const errMsg = validateMediaFile(file);
      if (errMsg) {
        setError(errMsg);
        setReplaceFile(null);
        return;
      }
    }
    setReplaceFile(file);
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      let replacementPayload: Record<string, unknown> = {};
      if (replaceFile) {
        const uploaded = await uploadFileDirectToCloudinary(replaceFile, eFolder);
        replacementPayload = {
          cloudinaryPublicId: uploaded.cloudinaryPublicId,
          secureUrl: uploaded.secureUrl,
          resourceType: uploaded.resourceType,
          format: uploaded.format,
          bytes: uploaded.bytes,
          width: uploaded.width,
          height: uploaded.height,
        };
      }

      await apiRequest(`/api/v1/admin/media/${editing.id}`, {
        method: 'PATCH',
        body: {
          title: eTitle.trim() || null,
          altText: eAltText.trim() || null,
          caption: eCaption.trim() || null,
          folder: eFolder,
          ...(replaceFile ? replacementPayload : { secureUrl: eSecureUrl.trim() }),
        },
      });

      setNotice(replaceFile ? 'Replaced image and updated metadata across linked records.' : 'Updated media asset metadata.');
      setEditing(null);
      await Promise.all([loadMedia(), loadStats()]);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : err instanceof Error ? err.message : 'Failed to update media asset');
    } finally {
      setSaving(false);
    }
  }

  function handleDelete(item: MediaAssetRecord) {
    setDeleteTarget(item);
  }

  async function confirmDeleteMedia() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/v1/admin/media/${deleteTarget.id}`, { method: 'DELETE' });
      toast.success('Photo removed from your media library.');
      setDeleteTarget(null);
      await Promise.all([loadMedia(), loadStats()]);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not delete this photo.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">Photos &amp; Media</h1>
          <p className="cms-page-subtitle">
            {stats.totalAssets} file(s) · {formatBytes(stats.totalBytes)} stored · Automatically optimized for fast loading on phones and desktops.
          </p>
        </div>
        {canUpload && (
          <button type="button" className="btn btn-primary" onClick={() => setShowUpload((v) => !v)}>
            {showUpload ? 'Close Uploader' : '+ Upload Images'}
          </button>
        )}
      </div>

      {error && <div className="alert-error">{error}</div>}
      {notice && <div className="alert-success">{notice}</div>}

      {showUpload && canUpload && (
        <div className="cms-card" style={{ marginBottom: 20 }}>
          <form onSubmit={handleBatchUpload}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
              <h2 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--nht-navy)' }}>
                Drag &amp; Drop Batch Cloudinary Upload
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <label htmlFor="up-folder" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Target Folder:</label>
                <select
                  id="up-folder"
                  value={uploadFolder}
                  onChange={(e) => setUploadFolder(e.target.value)}
                  style={{ padding: '6px 10px', border: '1px solid var(--nht-border)', borderRadius: 8 }}
                >
                  {MEDIA_FOLDERS.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
            </div>

            <div
              className={`media-dropzone ${dragging ? 'dragging' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml,image/gif,video/mp4,video/webm,video/quicktime"
                style={{ display: 'none' }}
                onChange={(e) => {
                  addFilesToQueue(e.target.files);
                  e.target.value = '';
                }}
              />
              <div style={{ fontWeight: 700, color: 'var(--nht-navy)', marginBottom: 4 }}>
                Drop multiple images or videos here, or click to browse
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--nht-muted)' }}>
                Images (JPG, PNG, WEBP, AVIF, SVG, GIF · max 10 MB) &amp; Videos (MP4, WEBM, MOV · max 100 MB) · Signed securely via backend
              </div>
            </div>

            {queue.length > 0 && (
              <>
                <div className="media-queue-list">
                  {queue.map((q) => (
                    <div key={q.localId} className="media-queue-item">
                      {q.previewUrl ? (
                        <img src={q.previewUrl} alt={q.title} className="media-queue-thumb" />
                      ) : (
                        <div className="media-queue-thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.72rem', color: '#475569' }}>
                          VIDEO
                        </div>
                      )}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <input
                          value={q.title}
                          onChange={(e) =>
                            setQueue((prev) => prev.map((it) => (it.localId === q.localId ? { ...it, title: e.target.value } : it)))
                          }
                          placeholder="Image Title"
                          style={{ width: '100%', padding: '4px 8px', border: '1px solid var(--nht-border)', borderRadius: 6, fontSize: '0.8rem', marginBottom: 4 }}
                        />
                        <input
                          value={q.altText}
                          onChange={(e) =>
                            setQueue((prev) => prev.map((it) => (it.localId === q.localId ? { ...it, altText: e.target.value } : it)))
                          }
                          placeholder="SEO Alt Text"
                          style={{ width: '100%', padding: '4px 8px', border: '1px solid var(--nht-border)', borderRadius: 6, fontSize: '0.78rem', marginBottom: 4 }}
                        />
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: q.status === 'error' ? 'var(--nht-danger)' : 'var(--nht-muted)' }}>
                          <span>
                            {q.status === 'uploading' ? 'Uploading…' : q.errorMessage || `${formatBytes(q.file.size)} · Ready`}
                          </span>
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => removeQueued(q.localId)} disabled={uploading}>
                            ✕
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={uploading}
                    onClick={() => {
                      queue.forEach((q) => {
                        URL.revokeObjectURL(q.previewUrl);
                        previewUrlsRef.current.delete(q.previewUrl);
                      });
                      setQueue([]);
                    }}
                  >
                    Clear Queue
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={uploading}>
                    {uploading ? 'Uploading Batch…' : `Upload ${queue.length} Image(s)`}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      )}

      <div className="cms-card">
        <div className="media-stats-bar">
          <div className="media-folder-pills">
            <button
              type="button"
              className={`media-folder-pill ${folderFilter === '' ? 'active' : ''}`}
              onClick={() => {
                setFolderFilter('');
                setPage(1);
              }}
            >
              All ({stats.totalAssets})
            </button>
            {MEDIA_FOLDERS.map((folder) => {
              const info = stats.folders.find((f) => f.folder === folder);
              return (
                <button
                  key={folder}
                  type="button"
                  className={`media-folder-pill ${folderFilter === folder ? 'active' : ''}`}
                  onClick={() => {
                    setFolderFilter(folder);
                    setPage(1);
                  }}
                >
                  <span>{folder.replace('nht/', '')}</span>
                  <span style={{ opacity: 0.7 }}>({info?.count ?? 0})</span>
                </button>
              );
            })}
            <button
              type="button"
              className={`media-folder-pill ${missingAltOnly ? 'active' : ''}`}
              onClick={() => setMissingAltOnly((v) => !v)}
              title="Show images missing a Google description (alt text)"
            >
              Needs Alt Text
            </button>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <select
              aria-label="Filter by media type"
              value={resourceFilter}
              onChange={(e) => {
                setResourceFilter(e.target.value);
                setPage(1);
              }}
              style={{ padding: '8px 10px', border: '1px solid var(--nht-border)', borderRadius: 8 }}
            >
              <option value="">All Types</option>
              <option value="image">Images</option>
              <option value="video">Videos</option>
            </select>
            <select
              aria-label="Filter by format"
              value={formatFilter}
              onChange={(e) => {
                setFormatFilter(e.target.value);
                setPage(1);
              }}
              style={{ padding: '8px 10px', border: '1px solid var(--nht-border)', borderRadius: 8 }}
            >
              <option value="">All Formats</option>
              <option value="jpg">JPG</option>
              <option value="png">PNG</option>
              <option value="webp">WEBP</option>
              <option value="avif">AVIF</option>
              <option value="svg">SVG</option>
              <option value="mp4">MP4</option>
            </select>
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title, alt text, or ID…"
              style={{ padding: '8px 12px', border: '1px solid var(--nht-border)', borderRadius: 8, minWidth: 230 }}
            />
          </div>
        </div>

        {loading ? (
          <div>Loading optimized media assets…</div>
        ) : items.length === 0 ? (
          <p style={{ color: 'var(--nht-muted)', margin: 0 }}>
            No media assets match this filter. Upload images using <strong>+ Upload Images</strong> above.
          </p>
        ) : (
          <div className="media-grid">
            {(missingAltOnly ? items.filter((it) => it.resourceType === 'image' && !it.altText?.trim()) : items).map((item) => {
              const totalRefs = item._count ? Object.values(item._count).reduce((a, b) => a + b, 0) : 0;
              const dims = item.width && item.height ? `${item.width}×${item.height}` : null;
              const needsAlt = item.resourceType === 'image' && !item.altText?.trim();
              return (
                <div key={item.id} className="media-card">
                  <div className="media-card-thumb-wrap">
                    <img
                      src={item.variants.thumb}
                      alt={item.altText || item.title || item.cloudinaryPublicId}
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="media-card-badges">
                      <span className="media-chip">
                        {item.resourceType === 'video' ? '▶ ' : ''}{(item.format || 'IMG').toUpperCase()}
                      </span>
                      <span className="media-chip">{item.folder.replace('nht/', '')}</span>
                    </div>
                  </div>
                  <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem', wordBreak: 'break-word' }}>
                      {item.title || item.cloudinaryPublicId}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--nht-muted)', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span>{formatBytes(item.bytes)}{dims ? ` · ${dims}` : ''} · {totalRefs > 0 ? `Used in ${totalRefs}` : 'Unused'}</span>
                      {needsAlt && <span className="nht-alt-warn-pill">Needs alt text</span>}
                    </div>
                    <div className="cms-actions-row" style={{ marginTop: 'auto' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => void copyUrl(`${item.id}-card`, item.variants.card)}
                        title="Copy f_auto,q_auto 800w URL"
                      >
                        {copiedKey === `${item.id}-card` ? 'Copied!' : 'Copy Card URL'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => void copyUrl(`${item.id}-hero`, item.variants.hero)}
                        title="Copy f_auto,q_auto 1600w URL"
                      >
                        {copiedKey === `${item.id}-hero` ? 'Copied!' : 'Hero URL'}
                      </button>
                      {canUpdate && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(item)}>
                          Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          style={{ color: 'var(--nht-danger)' }}
                          onClick={() => void handleDelete(item)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="media-pagination">
          <span>
            Showing {items.length} of {total} asset(s) · Page {page} of {totalPages}
          </span>
          <div className="cms-actions-row">
            <button type="button" className="btn btn-secondary btn-sm" disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)}>
              ← Previous
            </button>
            <button type="button" className="btn btn-secondary btn-sm" disabled={page >= totalPages || loading} onClick={() => setPage((p) => p + 1)}>
              Next →
            </button>
          </div>
        </div>
      </div>

      {editing && (
        <Modal title="Edit &amp; Optimize Media Asset" onClose={() => setEditing(null)}>
          <form onSubmit={handleSaveEdit}>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 16, alignItems: 'center' }}>
              {editing.resourceType === 'video' ? (
                <video
                  src={editing.secureUrl}
                  poster={editing.variants.thumb}
                  controls
                  style={{ width: 220, height: 130, borderRadius: 10, border: '1px solid var(--nht-border)', background: '#000' }}
                />
              ) : (
                <img
                  src={editing.variants.card}
                  alt={eAltText || eTitle || editing.cloudinaryPublicId}
                  style={{ width: 160, height: 105, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--nht-border)' }}
                />
              )}
              <div style={{ flex: 1, minWidth: 220, fontSize: '0.8rem', color: 'var(--nht-muted)' }}>
                <div><strong>Public ID:</strong> <code>{editing.cloudinaryPublicId}</code></div>
                <div><strong>Size &amp; Format:</strong> {formatBytes(editing.bytes)} · {(editing.format || '').toUpperCase()}</div>
                {editing.width && editing.height && <div><strong>Resolution:</strong> {editing.width}×{editing.height}px</div>}
                <div className="cms-actions-row" style={{ marginTop: 8 }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => void copyUrl('modal-thumb', editing.variants.thumb)}>
                    {copiedKey === 'modal-thumb' ? 'Copied!' : 'Copy Thumb'}
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => void copyUrl('modal-card', editing.variants.card)}>
                    {copiedKey === 'modal-card' ? 'Copied!' : 'Copy Card'}
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => void copyUrl('modal-hero', editing.variants.hero)}>
                    {copiedKey === 'modal-hero' ? 'Copied!' : 'Copy Hero'}
                  </button>
                </div>
              </div>
            </div>

            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="em-title">Image Title</label>
                <input id="em-title" value={eTitle} onChange={(e) => setETitle(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="em-folder">Folder</label>
                <select id="em-folder" value={eFolder} onChange={(e) => setEFolder(e.target.value)}>
                  {MEDIA_FOLDERS.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="em-alt">Alt Text (SEO &amp; Accessibility)</label>
              <input id="em-alt" value={eAltText} onChange={(e) => setEAltText(e.target.value)} />
            </div>
            <div className="form-field">
              <label htmlFor="em-cap">Caption</label>
              <RichTextarea id="em-cap" rows={2} value={eCaption} onChange={(e) => setECaption(e.target.value)} />
            </div>
            {canUpload && (
              <div className="form-field">
                <label htmlFor="em-replace">Replace Media File (keeps all linked packages/blogs intact)</label>
                <input
                  id="em-replace"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml,image/gif,video/mp4,video/webm,video/quicktime"
                  onChange={handleReplaceFileSelect}
                />
              </div>
            )}
            {!replaceFile && (
              <div className="form-field">
                <label htmlFor="em-url">Cloudinary Secure URL *</label>
                <input id="em-url" required type="url" value={eSecureUrl} onChange={(e) => setESecureUrl(e.target.value)} />
              </div>
            )}
            <div className="cms-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : replaceFile ? 'Upload Replacement & Save' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete Photo?"
          description={`Remove "${deleteTarget.title || deleteTarget.cloudinaryPublicId}" from your media library? Make sure it is not being used on a live page.`}
          confirmLabel="Delete Photo"
          danger
          busy={deleting}
          onConfirm={() => void confirmDeleteMedia()}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
