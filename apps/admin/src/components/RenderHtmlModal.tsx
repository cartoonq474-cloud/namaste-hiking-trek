import { useCallback, useEffect, useState } from 'react';
import { Code2, Copy, Download, Eye, HardDriveDownload, RefreshCw } from 'lucide-react';
import { ApiError, apiRequest } from '../lib/api';
import { Modal } from './Modal';

export type RenderHtmlEntityType = 'trek' | 'tour' | 'blog' | 'page' | 'region';

export interface RenderHtmlTarget {
  entityType: RenderHtmlEntityType;
  entityId: string;
  title?: string;
}

interface RenderHtmlResponse {
  entityType: RenderHtmlEntityType;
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

export function RenderHtmlModal({
  target,
  canWrite = false,
  onClose,
}: {
  target: RenderHtmlTarget;
  canWrite?: boolean;
  onClose: () => void;
}) {
  const [viewMode, setViewMode] = useState<'preview' | 'source'>('preview');
  const [loading, setLoading] = useState(true);
  const [writing, setWriting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<RenderHtmlResponse | null>(null);

  const runRender = useCallback(
    async (writeToDisk = false) => {
      if (writeToDisk) {
        setWriting(true);
      } else {
        setLoading(true);
      }
      setError(null);
      if (writeToDisk) setNotice(null);

      try {
        const res = await apiRequest<RenderHtmlResponse>('/api/v1/admin/render-html', {
          method: 'POST',
          body: {
            entityType: target.entityType,
            entityId: target.entityId,
            writeToDisk,
          },
        });
        setResult(res.data);
        if (res.data.writtenToDisk) {
          setNotice(`Static HTML written to workspace: ${res.data.relativePath}`);
        }
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Failed to render HTML');
      } finally {
        setLoading(false);
        setWriting(false);
      }
    },
    [target.entityId, target.entityType]
  );

  useEffect(() => {
    void runRender(false);
  }, [runRender]);

  async function handleCopy() {
    if (!result?.html) return;
    try {
      await navigator.clipboard.writeText(result.html);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Clipboard access denied by browser. Select and copy from HTML Source view.');
    }
  }

  function handleDownload() {
    if (!result?.html) return;
    const blob = new Blob([result.html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.filename || `${result.slug}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const sizeKb = result ? (result.byteSize / 1024).toFixed(1) : '0.0';

  return (
    <Modal
      title={`Render HTML — ${result?.title || target.title || target.entityType.toUpperCase()}`}
      maxWidth={1120}
      onClose={onClose}
    >
      {error && <div className="alert-error">{error}</div>}
      {notice && <div className="alert-success">{notice}</div>}

      {loading ? (
        <div style={{ padding: '28px 0', textAlign: 'center', color: 'var(--nht-muted)' }}>
          Rendering standalone HTML from saved CMS data…
        </div>
      ) : result ? (
        <div>
          <div className="render-html-meta-bar">
            <div className="render-html-meta-info">
              <span>
                Target: <code>{result.relativePath}</code>
              </span>
              <span className={result.status === 'PUBLISHED' ? 'badge-active' : 'cms-role-pill'}>
                {result.status}
              </span>
              <span className="cms-role-pill">{sizeKb} KB</span>
            </div>

            <div className="cms-actions-row">
              <div className="render-html-tabs" role="tablist" aria-label="HTML View Mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'preview'}
                  className={`btn btn-sm ${viewMode === 'preview' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setViewMode('preview')}
                >
                  <Eye size={14} />
                  <span>Preview</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'source'}
                  className={`btn btn-sm ${viewMode === 'source' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setViewMode('source')}
                >
                  <Code2 size={14} />
                  <span>HTML Source</span>
                </button>
              </div>
            </div>
          </div>

          {result.warnings.length > 0 && (
            <div
              style={{
                background: '#fffbeb',
                border: '1px solid #fde68a',
                color: '#92400e',
                borderRadius: 8,
                padding: '8px 12px',
                fontSize: '0.82rem',
                marginBottom: 12,
              }}
            >
              {result.warnings.join(' ')}
            </div>
          )}

          {viewMode === 'preview' ? (
            <iframe
              title={`HTML Preview for ${result.title}`}
              srcDoc={result.html}
              sandbox=""
              className="render-html-iframe"
            />
          ) : (
            <textarea
              readOnly
              value={result.html}
              rows={20}
              spellCheck={false}
              aria-label="Rendered HTML Source"
              className="render-html-source"
            />
          )}

          <div className="cms-modal-footer" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <div className="cms-actions-row">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={loading || writing}
                onClick={() => void runRender(false)}
              >
                <RefreshCw size={14} />
                <span>Re-render</span>
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => void handleCopy()}>
                <Copy size={14} />
                <span>{copied ? 'Copied HTML!' : 'Copy HTML'}</span>
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleDownload}>
                <Download size={14} />
                <span>Download .html</span>
              </button>
            </div>

            <div className="cms-actions-row">
              {canWrite && result.canWriteToDisk && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={writing}
                  onClick={() => void runRender(true)}
                >
                  <HardDriveDownload size={14} />
                  <span>{writing ? 'Writing…' : `Write to ${result.relativePath}`}</span>
                </button>
              )}
              <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
