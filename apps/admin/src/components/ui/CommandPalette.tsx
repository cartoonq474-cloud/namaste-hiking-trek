import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, CalendarCheck, Compass, FileText, Mail, Mountain, Newspaper, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../../lib/api';

export interface QuickNavTarget {
  to: string;
  label: string;
  section: string;
  keywords?: string;
}

interface SearchHit {
  id: string;
  type: 'trek' | 'tour' | 'blog' | 'news' | 'page' | 'inquiry' | 'booking';
  title: string;
  subtitle: string;
  route: string;
}

const HIT_META: Record<SearchHit['type'], { label: string; Icon: React.ComponentType<{ size?: number }> }> = {
  trek: { label: 'Trek', Icon: Mountain },
  tour: { label: 'Tour', Icon: Compass },
  blog: { label: 'Blog', Icon: BookOpen },
  news: { label: 'News', Icon: Newspaper },
  page: { label: 'Page', Icon: FileText },
  inquiry: { label: 'Inquiry', Icon: Mail },
  booking: { label: 'Booking', Icon: CalendarCheck },
};

export function CommandPalette({
  open,
  onClose,
  navTargets,
}: {
  open: boolean;
  onClose: () => void;
  navTargets: QuickNavTarget[];
}) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setHits([]);
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (q.length < 2) {
      setHits([]);
      setSearching(false);
      return;
    }
    let active = true;
    setSearching(true);
    const timer = window.setTimeout(() => {
      apiRequest<SearchHit[]>(`/api/v1/admin/search?q=${encodeURIComponent(q)}`)
        .then((res) => {
          if (active) setHits(res.data || []);
        })
        .catch(() => {
          if (active) setHits([]);
        })
        .finally(() => {
          if (active) setSearching(false);
        });
    }, 200);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [open, query]);

  const filteredPages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return navTargets;
    return navTargets.filter(
      (n) =>
        n.label.toLowerCase().includes(q) ||
        n.section.toLowerCase().includes(q) ||
        (n.keywords || '').toLowerCase().includes(q)
    );
  }, [navTargets, query]);

  if (!open) return null;

  function go(route: string) {
    navigate(route);
    onClose();
  }

  return (
    <div className="nht-cmd-backdrop" role="dialog" aria-modal="true" aria-label="Quick search" onMouseDown={onClose}>
      <div className="nht-cmd-dialog" onMouseDown={(e) => e.stopPropagation()}>
        <div className="nht-cmd-input-row">
          <Search size={18} className="nht-cmd-icon" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a page or search treks, customers, reference codes…"
            className="nht-cmd-input"
          />
          <button type="button" className="nht-icon-btn" onClick={onClose} aria-label="Close search">
            <X size={17} />
          </button>
        </div>

        <div className="nht-cmd-results">
          {searching && <div className="nht-cmd-empty">Searching…</div>}

          {!searching && hits.length > 0 && (
            <div className="nht-cmd-group">
              <div className="nht-cmd-group-label">Matching Records</div>
              {hits.map((hit) => {
                const { label, Icon } = HIT_META[hit.type];
                return (
                  <button
                    key={`${hit.type}-${hit.id}`}
                    type="button"
                    className="nht-cmd-item"
                    onClick={() => go(hit.route)}
                  >
                    <Icon size={16} />
                    <div className="nht-cmd-item-text">
                      <div className="nht-cmd-item-title">{hit.title}</div>
                      <div className="nht-cmd-item-sub">{hit.subtitle}</div>
                    </div>
                    <span className="nht-cmd-badge">{label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {filteredPages.length > 0 && (
            <div className="nht-cmd-group">
              <div className="nht-cmd-group-label">Go To Section</div>
              {filteredPages.map((item) => (
                <button key={item.to} type="button" className="nht-cmd-item" onClick={() => go(item.to)}>
                  <ArrowRight size={15} />
                  <div className="nht-cmd-item-text">
                    <div className="nht-cmd-item-title">{item.label}</div>
                    <div className="nht-cmd-item-sub">{item.section}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {!searching && hits.length === 0 && filteredPages.length === 0 && (
            <div className="nht-cmd-empty">No matches for "{query}". Try a customer name, trek title, or page name.</div>
          )}
        </div>
      </div>
    </div>
  );
}
