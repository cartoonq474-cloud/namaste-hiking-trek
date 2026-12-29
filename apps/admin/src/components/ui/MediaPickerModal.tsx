import { useEffect, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { Modal } from '../Modal';

export interface PickableMedia {
  id: string;
  secureUrl: string;
  title: string | null;
  altText: string | null;
  folder?: string | null;
}

export function MediaPickerModal({
  title = 'Choose a Photo from Library',
  selectedId,
  onSelect,
  onClose,
}: {
  title?: string;
  selectedId?: string | null;
  onSelect: (item: PickableMedia) => void;
  onClose: () => void;
}) {
  const [items, setItems] = useState<PickableMedia[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({ page: '1', limit: '48', resourceType: 'image' });
      if (search.trim()) params.set('q', search.trim());
      apiRequest<PickableMedia[]>(`/api/v1/admin/media?${params.toString()}`)
        .then((res) => {
          if (active) setItems(res.data || []);
        })
        .catch(() => {
          if (active) setError('Could not load photos right now.');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search]);

  return (
    <Modal title={title} maxWidth={860} onClose={onClose}>
      <div className="nht-media-picker-search">
        <Search size={16} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search photos by title or description…"
        />
      </div>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div className="nht-empty-state">Loading photos…</div>
      ) : items.length === 0 ? (
        <div className="nht-empty-state">
          No matching photos found. Upload new photos in <strong>Photos &amp; Media</strong> first.
        </div>
      ) : (
        <div className="nht-media-picker-grid">
          {items.map((item) => {
            const isSelected = selectedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nht-media-picker-card${isSelected ? ' selected' : ''}`}
                onClick={() => onSelect(item)}
              >
                <img src={item.secureUrl} alt={item.altText || item.title || 'Photo'} loading="lazy" />
                {isSelected && (
                  <span className="nht-media-picker-check">
                    <Check size={14} />
                  </span>
                )}
                <span className="nht-media-picker-caption">{item.title || item.altText || 'Untitled photo'}</span>
              </button>
            );
          })}
        </div>
      )}
    </Modal>
  );
}
