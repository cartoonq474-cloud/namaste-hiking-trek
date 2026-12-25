import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Modal } from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { ApiError, apiRequest } from '../lib/api';

interface FaqRow {
  id: string;
  question: string;
  answer: string;
  category: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' | string;
  isFeatured: boolean;
  sortOrder?: number;
}

interface TestimonialRow {
  id: string;
  authorName: string;
  authorCountry: string | null;
  rating: number;
  title?: string | null;
  content: string;
  tripTaken: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' | string;
  isFeatured: boolean;
  sortOrder?: number;
}

export function TestimonialsFaqsPage() {
  const { hasPermission } = useAuth();
  const canManageTestimonials = hasPermission('testimonials:manage');
  const canManageFaqs = hasPermission('faqs:manage');

  const [tab, setTab] = useState<'testimonials' | 'faqs'>('testimonials');
  const [faqs, setFaqs] = useState<FaqRow[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [category, setCategory] = useState('general');

  const [authorName, setAuthorName] = useState('');
  const [authorCountry, setAuthorCountry] = useState('');
  const [tripTaken, setTripTaken] = useState('');
  const [rating, setRating] = useState('5');
  const [content, setContent] = useState('');

  const [editingTestimonial, setEditingTestimonial] = useState<{
    id: string;
    authorName: string;
    authorCountry: string;
    tripTaken: string;
    title: string;
    rating: string;
    content: string;
    status: string;
    isFeatured: boolean;
    sortOrder: string;
  } | null>(null);
  const [savingTestimonial, setSavingTestimonial] = useState(false);

  const [editingFaq, setEditingFaq] = useState<{
    id: string;
    question: string;
    answer: string;
    category: string;
    status: string;
    isFeatured: boolean;
    sortOrder: string;
  } | null>(null);
  const [savingFaq, setSavingFaq] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [fRes, tRes] = await Promise.all([
        apiRequest<FaqRow[]>('/api/v1/admin/faqs'),
        apiRequest<TestimonialRow[]>('/api/v1/admin/testimonials'),
      ]);
      setFaqs(fRes.data);
      setTestimonials(tRes.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load testimonials & FAQs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleCreateFaq(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await apiRequest('/api/v1/admin/faqs', {
        method: 'POST',
        body: { question, answer, category, status: 'PUBLISHED' },
      });
      setQuestion('');
      setAnswer('');
      setSuccess('FAQ created.');
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create FAQ');
    }
  }

  async function handleSaveFaq(e: FormEvent) {
    e.preventDefault();
    if (!editingFaq) return;
    setSavingFaq(true);
    setError(null);
    setSuccess(null);
    try {
      await apiRequest(`/api/v1/admin/faqs/${editingFaq.id}`, {
        method: 'PATCH',
        body: {
          question: editingFaq.question,
          answer: editingFaq.answer,
          category: editingFaq.category,
          status: editingFaq.status,
          isFeatured: editingFaq.isFeatured,
          sortOrder: Number(editingFaq.sortOrder) || 0,
        },
      });
      setEditingFaq(null);
      setSuccess('FAQ updated.');
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update FAQ');
    } finally {
      setSavingFaq(false);
    }
  }

  async function handleDeleteFaq(faq: FaqRow) {
    if (!window.confirm(`Delete FAQ "${faq.question}"?`)) return;
    setError(null);
    setSuccess(null);
    try {
      await apiRequest(`/api/v1/admin/faqs/${faq.id}`, { method: 'DELETE' });
      setSuccess('FAQ deleted.');
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete FAQ');
    }
  }

  async function handleCreateTestimonial(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await apiRequest('/api/v1/admin/testimonials', {
        method: 'POST',
        body: {
          authorName,
          authorCountry: authorCountry || null,
          tripTaken: tripTaken || null,
          rating: Number(rating),
          content,
          status: 'PUBLISHED',
        },
      });
      setAuthorName('');
      setAuthorCountry('');
      setTripTaken('');
      setContent('');
      setSuccess('Testimonial published.');
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create testimonial');
    }
  }

  async function handleSaveTestimonial(e: FormEvent) {
    e.preventDefault();
    if (!editingTestimonial) return;
    setSavingTestimonial(true);
    setError(null);
    setSuccess(null);
    try {
      await apiRequest(`/api/v1/admin/testimonials/${editingTestimonial.id}`, {
        method: 'PATCH',
        body: {
          authorName: editingTestimonial.authorName,
          authorCountry: editingTestimonial.authorCountry.trim() || null,
          tripTaken: editingTestimonial.tripTaken.trim() || null,
          title: editingTestimonial.title.trim() || null,
          rating: Number(editingTestimonial.rating),
          content: editingTestimonial.content,
          status: editingTestimonial.status,
          isFeatured: editingTestimonial.isFeatured,
          sortOrder: Number(editingTestimonial.sortOrder) || 0,
        },
      });
      setEditingTestimonial(null);
      setSuccess('Testimonial updated.');
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update testimonial');
    } finally {
      setSavingTestimonial(false);
    }
  }

  async function handleDeleteTestimonial(item: TestimonialRow) {
    if (!window.confirm(`Delete testimonial by "${item.authorName}"?`)) return;
    setError(null);
    setSuccess(null);
    try {
      await apiRequest(`/api/v1/admin/testimonials/${item.id}`, { method: 'DELETE' });
      setSuccess('Testimonial deleted.');
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete testimonial');
    }
  }

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">Testimonials & FAQs</h1>
          <p className="cms-page-subtitle">Moderate traveler reviews and manage global & package-specific FAQs.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className={`btn ${tab === 'testimonials' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('testimonials')}>
            Testimonials ({testimonials.length})
          </button>
          <button type="button" className={`btn ${tab === 'faqs' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('faqs')}>
            FAQs ({faqs.length})
          </button>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      {tab === 'testimonials' ? (
        <>
          {canManageTestimonials && (
            <div className="cms-card" style={{ marginBottom: 20 }}>
              <form onSubmit={handleCreateTestimonial}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                  <div className="form-field">
                    <label htmlFor="t-author">Traveler Name *</label>
                    <input id="t-author" required value={authorName} onChange={(e) => setAuthorName(e.target.value)} />
                  </div>
                  <div className="form-field">
                    <label htmlFor="t-country">Country</label>
                    <input id="t-country" value={authorCountry} onChange={(e) => setAuthorCountry(e.target.value)} />
                  </div>
                  <div className="form-field">
                    <label htmlFor="t-trip">Trip Taken</label>
                    <input id="t-trip" value={tripTaken} onChange={(e) => setTripTaken(e.target.value)} />
                  </div>
                  <div className="form-field">
                    <label htmlFor="t-rating">Rating (1-5)</label>
                    <input id="t-rating" type="number" min={1} max={5} value={rating} onChange={(e) => setRating(e.target.value)} />
                  </div>
                </div>
                <div className="form-field">
                  <label htmlFor="t-content">Review Content *</label>
                  <textarea id="t-content" required minLength={10} rows={3} value={content} onChange={(e) => setContent(e.target.value)} />
                </div>
                <button type="submit" className="btn btn-primary">+ Publish Testimonial</button>
              </form>
            </div>
          )}

          <div className="cms-card">
            {loading ? <div>Loading…</div> : (
              <table className="cms-table">
                <thead>
                  <tr><th>Traveler</th><th>Trip</th><th>Rating</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {testimonials.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <strong>{t.authorName}</strong> {t.authorCountry ? `(${t.authorCountry})` : ''}
                        {t.isFeatured && <span className="cms-role-pill" style={{ marginLeft: 6 }}>Featured</span>}
                      </td>
                      <td>{t.tripTaken || '—'}</td>
                      <td>{'★'.repeat(t.rating)}</td>
                      <td><span className={t.status === 'PUBLISHED' ? 'badge-active' : 'cms-role-pill'}>{t.status}</span></td>
                      <td>
                        {canManageTestimonials ? (
                          <div className="cms-actions-row">
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setEditingTestimonial({
                                id: t.id,
                                authorName: t.authorName,
                                authorCountry: t.authorCountry || '',
                                tripTaken: t.tripTaken || '',
                                title: t.title || '',
                                rating: String(t.rating),
                                content: t.content,
                                status: t.status,
                                isFeatured: t.isFeatured,
                                sortOrder: String(t.sortOrder ?? 0),
                              })}
                            >
                              Edit
                            </button>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => void handleDeleteTestimonial(t)}>
                              Delete
                            </button>
                          </div>
                        ) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      ) : (
        <>
          {canManageFaqs && (
            <div className="cms-card" style={{ marginBottom: 20 }}>
              <form onSubmit={handleCreateFaq}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
                  <div className="form-field">
                    <label htmlFor="f-q">Question *</label>
                    <input id="f-q" required minLength={5} value={question} onChange={(e) => setQuestion(e.target.value)} />
                  </div>
                  <div className="form-field">
                    <label htmlFor="f-cat">Category</label>
                    <input id="f-cat" value={category} onChange={(e) => setCategory(e.target.value)} />
                  </div>
                </div>
                <div className="form-field">
                  <label htmlFor="f-a">Answer *</label>
                  <textarea id="f-a" required minLength={5} rows={3} value={answer} onChange={(e) => setAnswer(e.target.value)} />
                </div>
                <button type="submit" className="btn btn-primary">+ Add FAQ</button>
              </form>
            </div>
          )}

          <div className="cms-card">
            {loading ? <div>Loading…</div> : (
              <table className="cms-table">
                <thead>
                  <tr><th>Question</th><th>Category</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {faqs.map((f) => (
                    <tr key={f.id}>
                      <td style={{ fontWeight: 600 }}>
                        {f.question}
                        {f.isFeatured && <span className="cms-role-pill" style={{ marginLeft: 6 }}>Featured</span>}
                      </td>
                      <td><code>{f.category}</code></td>
                      <td><span className={f.status === 'PUBLISHED' ? 'badge-active' : 'cms-role-pill'}>{f.status}</span></td>
                      <td>
                        {canManageFaqs ? (
                          <div className="cms-actions-row">
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setEditingFaq({
                                id: f.id,
                                question: f.question,
                                answer: f.answer,
                                category: f.category,
                                status: f.status,
                                isFeatured: f.isFeatured,
                                sortOrder: String(f.sortOrder ?? 0),
                              })}
                            >
                              Edit
                            </button>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => void handleDeleteFaq(f)}>
                              Delete
                            </button>
                          </div>
                        ) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {editingTestimonial && (
        <Modal title="Edit Testimonial" onClose={() => setEditingTestimonial(null)}>
          <form onSubmit={handleSaveTestimonial}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="edit-t-author">Traveler Name *</label>
                <input
                  id="edit-t-author"
                  required
                  value={editingTestimonial.authorName}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, authorName: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="edit-t-country">Country</label>
                <input
                  id="edit-t-country"
                  value={editingTestimonial.authorCountry}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, authorCountry: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="edit-t-trip">Trip Taken</label>
                <input
                  id="edit-t-trip"
                  value={editingTestimonial.tripTaken}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, tripTaken: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="edit-t-title">Headline / Title</label>
                <input
                  id="edit-t-title"
                  value={editingTestimonial.title}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, title: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="edit-t-rating">Rating (1-5)</label>
                <input
                  id="edit-t-rating"
                  type="number"
                  min={1}
                  max={5}
                  value={editingTestimonial.rating}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, rating: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="edit-t-status">Status</label>
                <select
                  id="edit-t-status"
                  value={editingTestimonial.status}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, status: e.target.value })}
                >
                  <option value="PUBLISHED">PUBLISHED</option>
                  <option value="DRAFT">DRAFT</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="edit-t-order">Sort Order</label>
                <input
                  id="edit-t-order"
                  type="number"
                  min={0}
                  value={editingTestimonial.sortOrder}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, sortOrder: e.target.value })}
                />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="edit-t-content">Review Content *</label>
              <textarea
                id="edit-t-content"
                required
                minLength={10}
                rows={4}
                value={editingTestimonial.content}
                onChange={(e) => setEditingTestimonial({ ...editingTestimonial, content: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="checkbox"
                  checked={editingTestimonial.isFeatured}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, isFeatured: e.target.checked })}
                  style={{ width: 'auto' }}
                />
                Feature on public website
              </label>
            </div>
            <div className="cms-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setEditingTestimonial(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={savingTestimonial}>
                {savingTestimonial ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {editingFaq && (
        <Modal title="Edit FAQ" onClose={() => setEditingFaq(null)}>
          <form onSubmit={handleSaveFaq}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="edit-f-q">Question *</label>
                <input
                  id="edit-f-q"
                  required
                  minLength={5}
                  value={editingFaq.question}
                  onChange={(e) => setEditingFaq({ ...editingFaq, question: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="edit-f-cat">Category</label>
                <input
                  id="edit-f-cat"
                  required
                  value={editingFaq.category}
                  onChange={(e) => setEditingFaq({ ...editingFaq, category: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="edit-f-status">Status</label>
                <select
                  id="edit-f-status"
                  value={editingFaq.status}
                  onChange={(e) => setEditingFaq({ ...editingFaq, status: e.target.value })}
                >
                  <option value="PUBLISHED">PUBLISHED</option>
                  <option value="DRAFT">DRAFT</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="edit-f-order">Sort Order</label>
                <input
                  id="edit-f-order"
                  type="number"
                  min={0}
                  value={editingFaq.sortOrder}
                  onChange={(e) => setEditingFaq({ ...editingFaq, sortOrder: e.target.value })}
                />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="edit-f-a">Answer *</label>
              <textarea
                id="edit-f-a"
                required
                minLength={5}
                rows={5}
                value={editingFaq.answer}
                onChange={(e) => setEditingFaq({ ...editingFaq, answer: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="checkbox"
                  checked={editingFaq.isFeatured}
                  onChange={(e) => setEditingFaq({ ...editingFaq, isFeatured: e.target.checked })}
                  style={{ width: 'auto' }}
                />
                Feature FAQ
              </label>
            </div>
            <div className="cms-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setEditingFaq(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={savingFaq}>
                {savingFaq ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
