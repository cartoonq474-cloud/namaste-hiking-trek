import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Code2,
  Compass,
  ExternalLink,
  Globe,
  ImagePlus,
  MapPin,
  MessageSquareQuote,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Modal } from '../components/Modal';
import { RenderHtmlModal, RenderHtmlTarget } from '../components/RenderHtmlModal';
import { PageStudioDetail, WebsitePageStudio } from '../components/WebsitePageStudio';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { MediaPickerModal, PickableMedia } from '../components/ui/MediaPickerModal';
import { PageSectionItem } from '../components/ui/PageSectionBuilder';
import { useToast } from '../components/ui/ToastContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { formatApiError, humanizeEnum, slugifyText } from '../lib/errorFormat';
import { formatFrontendSyncNote, FrontendSyncPayload } from '../lib/frontendSync';
import {
  buildGuideProfileStarterSections,
  GUIDE_TEAM_GROUP_LABELS,
  GuideTeamGroup,
  resolveGuideProfilePreviewUrl,
} from '../lib/guideProfilePresets';
import { getCleanPagePath, getLivePageUrl } from '../lib/pagePresets';

interface GuideProfileSummary {
  name: string;
  role: string;
  photoUrl: string;
  badgeLabel: string;
  teamGroup: GuideTeamGroup;
  homeDistrict: string;
  experience: string;
  languages: string;
  treksCount: number;
  reviewsCount: number;
}

interface GuideProfileRow {
  id: string;
  title: string;
  slug: string;
  templateKey: string;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
  updatedAt?: string;
  publishedAt?: string | null;
  _count?: { sections: number };
  seoSummary?: {
    hasMetaTitle: boolean;
    hasMetaDescription: boolean;
    metaTitle: string | null;
  };
  staticFilePath?: string;
  hasStaticFile?: boolean;
  profileSummary?: GuideProfileSummary;
  onTeamPage?: {
    listed: boolean;
    section: GuideTeamGroup | null;
    badgeLabel?: string | null;
  };
}

type GroupFilter = 'all' | GuideTeamGroup;

const GROUP_TABS: Array<{ key: GroupFilter; label: string }> = [
  { key: 'all', label: 'All Profiles' },
  { key: 'leadership', label: 'Expedition Leadership' },
  { key: 'guides', label: 'Senior Mountain Guides' },
  { key: 'support', label: 'Logistics & Support' },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function GuidesPage() {
  const { user, hasPermission } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isSuperAdmin = Boolean(user?.roles.includes('super_admin'));
  const canUpdate = isSuperAdmin || hasPermission('pages:update');
  const canPublish = isSuperAdmin || hasPermission('pages:publish');

  const [rows, setRows] = useState<GuideProfileRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Filters
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'PUBLISHED' | 'DRAFT'>('all');
  const [query, setQuery] = useState(searchParams.get('q') || '');

  // Full-screen Studio & Modals
  const [studioPage, setStudioPage] = useState<PageStudioDetail | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [renderTarget, setRenderTarget] = useState<RenderHtmlTarget | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GuideProfileRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Create New Profile Modal
  const [showCreate, setShowCreate] = useState(false);
  const [showCreateMedia, setShowCreateMedia] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('Adventure Mountain Guide');
  const [newGroup, setNewGroup] = useState<GuideTeamGroup>('guides');
  const [newDistrict, setNewDistrict] = useState('Dhading, Nepal');
  const [newExperience, setNewExperience] = useState('8+ Years');
  const [newLanguages, setNewLanguages] = useState('English, Nepali, Hindi');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [publishOnCreate, setPublishOnCreate] = useState(false);
  const [addCardToTeam, setAddCardToTeam] = useState(true);
  const [newTeamSection, setNewTeamSection] = useState<GuideTeamGroup>('guides');
  const [newTeamSectionCustom, setNewTeamSectionCustom] = useState(false);
  const [newCardBadge, setNewCardBadge] = useState('');

  // Team Page Card Sync Modal (for existing guides)
  const [teamSyncTarget, setTeamSyncTarget] = useState<GuideProfileRow | null>(null);
  const [teamSyncSection, setTeamSyncSection] = useState<GuideTeamGroup>('guides');
  const [teamSyncBadge, setTeamSyncBadge] = useState('');
  const [syncingTeam, setSyncingTeam] = useState(false);

  const loadProfiles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<GuideProfileRow[]>('/api/v1/admin/pages');
      const onlyGuides = res.data.filter(
        (p) => p.templateKey === 'guide_profile' || p.slug.startsWith('team/')
      );
      setRows(onlyGuides);
    } catch (err) {
      setError(formatApiError(err, 'Could not load leader & guide profiles.').message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfiles();
  }, [loadProfiles]);

  // Support deep-linking via /guides?open=team/lal-gurung
  useEffect(() => {
    const openSlug = searchParams.get('open')?.trim().toLowerCase();
    if (!openSlug || loading || rows.length === 0 || studioPage || openingId) return;
    const match = rows.find(
      (r) =>
        r.slug.toLowerCase() === openSlug ||
        r.slug.toLowerCase() === `team/${openSlug}`
    );
    if (!match) return;
    const next = new URLSearchParams(searchParams);
    next.delete('open');
    setSearchParams(next, { replace: true });
    void openStudio(match.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, loading, searchParams, studioPage, openingId]);

  const groupCounts = useMemo(() => {
    const counts: Record<GroupFilter, number> = {
      all: rows.length,
      leadership: 0,
      guides: 0,
      support: 0,
    };
    for (const r of rows) {
      const grp = r.profileSummary?.teamGroup || 'guides';
      counts[grp] += 1;
    }
    return counts;
  }, [rows]);

  const summaryStats = useMemo(() => {
    const published = rows.filter((r) => r.status === 'PUBLISHED').length;
    const drafts = rows.filter((r) => r.status === 'DRAFT').length;
    const seoReady = rows.filter(
      (r) => r.seoSummary?.hasMetaTitle && r.seoSummary?.hasMetaDescription
    ).length;
    const staticMatched = rows.filter((r) => r.hasStaticFile).length;
    return { published, drafts, seoReady, staticMatched };
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      const grp = r.profileSummary?.teamGroup || 'guides';
      if (groupFilter !== 'all' && grp !== groupFilter) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.slug.toLowerCase().includes(q) ||
        (r.profileSummary?.role || '').toLowerCase().includes(q) ||
        (r.profileSummary?.homeDistrict || '').toLowerCase().includes(q) ||
        (r.profileSummary?.languages || '').toLowerCase().includes(q)
      );
    });
  }, [rows, groupFilter, statusFilter, query]);

  async function openStudio(id: string) {
    setOpeningId(id);
    try {
      const res = await apiRequest<PageStudioDetail>(`/api/v1/admin/pages/${id}`);
      setStudioPage(res.data);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not open this guide profile.').message);
    } finally {
      setOpeningId(null);
    }
  }

  async function handleSaveStudio(payload: {
    meta: {
      title: string;
      slug: string;
      templateKey: string;
      status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
      seo: Record<string, unknown>;
    };
    sections: PageSectionItem[];
  }) {
    if (!studioPage) return;
    setSaving(true);
    try {
      await apiRequest(`/api/v1/admin/pages/${studioPage.id}/sections?skipSync=true`, {
        method: 'PUT',
        body: { sections: payload.sections },
      });
      const metaRes = await apiRequest<{ frontendSync?: FrontendSyncPayload }>(
        `/api/v1/admin/pages/${studioPage.id}`,
        {
          method: 'PATCH',
          body: payload.meta,
        }
      );
      const syncNote = formatFrontendSyncNote(metaRes.data?.frontendSync);
      const base = `Saved profile "${payload.meta.title}".`;
      if (syncNote?.isWarning) toast.info(`${base} ${syncNote.text}`);
      else toast.success(syncNote ? `${base} ${syncNote.text}` : base);

      await loadProfiles();
      const refreshed = await apiRequest<PageStudioDetail>(`/api/v1/admin/pages/${studioPage.id}`);
      setStudioPage(refreshed.data);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not save guide profile changes.').message);
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateProfile(e: FormEvent) {
    e.preventDefault();
    const cleanName = newName.trim();
    if (!cleanName) return;
    const memberSlug = slugifyText(cleanName);
    if (!memberSlug) {
      toast.error('Please enter a valid full name.');
      return;
    }

    const fullSlug = `team/${memberSlug}`;
    const starterSections = buildGuideProfileStarterSections({
      name: cleanName,
      role: newRole.trim() || 'Adventure Mountain Guide',
      teamGroup: newGroup,
      photoUrl: newPhotoUrl.trim() || undefined,
      homeDistrict: newDistrict.trim() || 'Nepal',
      experience: newExperience.trim() || '8+ Years',
      languages: newLanguages.trim() || 'English, Nepali',
    });

    setCreating(true);
    try {
      const initialStatus = canPublish && publishOnCreate ? 'PUBLISHED' : 'DRAFT';
      const res = await apiRequest<{ id: string }>('/api/v1/admin/pages', {
        method: 'POST',
        body: {
          title: cleanName,
          slug: fullSlug,
          templateKey: 'guide_profile',
          status: initialStatus,
          sections: starterSections,
          seo: {
            metaTitle: `${cleanName} — ${newRole.trim() || 'Mountain Guide'} | Namaste Hiking Trek`,
            metaDescription: `Official profile, mountain credentials, completed expeditions, and traveler reviews for ${cleanName}, ${newRole.trim() || 'Mountain Guide'} at Namaste Hiking Trek Nepal.`,
            canonicalUrl: getLivePageUrl(fullSlug),
            robotsDirective: 'index,follow',
            ogTitle: `${cleanName} — ${newRole.trim() || 'Mountain Guide'} · Namaste Hiking Trek`,
            ogDescription: `Meet ${cleanName}, ${newRole.trim() || 'Mountain Guide'} at Namaste Hiking Trek Nepal. ${newExperience.trim() || ''} experience.`,
            ogType: 'profile',
            includeInSitemap: true,
            sitemapPriority: 0.72,
          },
        },
      });
      setShowCreate(false);
      setNewName('');
      setNewPhotoUrl('');
      setNewCardBadge('');
      setNewTeamSectionCustom(false);
      setPublishOnCreate(false);

      let teamSyncMessage = '';
      if (addCardToTeam && res.data?.id) {
        const chosenSection = newTeamSectionCustom ? newTeamSection : newGroup;
        try {
          await apiRequest(`/api/v1/admin/pages/${res.data.id}/sync-to-team`, {
            method: 'POST',
            body: {
              action: 'add',
              targetGroup: chosenSection,
              ...(newCardBadge.trim() ? { badgeLabel: newCardBadge.trim() } : {}),
            },
          });
          teamSyncMessage = ` and added profile card to /team (${GUIDE_TEAM_GROUP_LABELS[chosenSection]})`;
        } catch {
          toast.info(`Created profile "${cleanName}", but could not auto-add card to /team. You can add it from the card button.`);
        }
      }

      toast.success(`Created guide profile "${cleanName}" (/${fullSlug})${teamSyncMessage}.`);
      await loadProfiles();
      if (res.data?.id) {
        await openStudio(res.data.id);
      }
    } catch (err) {
      toast.error(formatApiError(err, 'Could not create guide profile.').message);
    } finally {
      setCreating(false);
    }
  }

  function openTeamSyncModal(row: GuideProfileRow) {
    const defaultSection =
      row.onTeamPage?.section || row.profileSummary?.teamGroup || 'guides';
    const districtShort = (row.profileSummary?.homeDistrict || '').split(',')[0]?.trim();
    const defaultBadge =
      row.onTeamPage?.badgeLabel ||
      (districtShort && districtShort.toLowerCase() !== 'nepal'
        ? `${districtShort} Native`
        : row.profileSummary?.badgeLabel || '');
    setTeamSyncTarget(row);
    setTeamSyncSection(defaultSection);
    setTeamSyncBadge(defaultBadge);
  }

  async function handleTeamSync(action: 'add' | 'remove') {
    if (!teamSyncTarget) return;
    setSyncingTeam(true);
    try {
      const res = await apiRequest<{
        listed: boolean;
        section: GuideTeamGroup | null;
        frontendSync?: FrontendSyncPayload;
      }>(`/api/v1/admin/pages/${teamSyncTarget.id}/sync-to-team`, {
        method: 'POST',
        body: {
          action,
          ...(action === 'add'
            ? {
                targetGroup: teamSyncSection,
                ...(teamSyncBadge.trim() ? { badgeLabel: teamSyncBadge.trim() } : {}),
              }
            : {}),
        },
      });
      const syncNote = formatFrontendSyncNote(res.data?.frontendSync);
      const base =
        action === 'add'
          ? `Added "${teamSyncTarget.title}" profile card to /team (${GUIDE_TEAM_GROUP_LABELS[teamSyncSection]}).`
          : `Removed "${teamSyncTarget.title}" card from /team page.`;
      if (syncNote?.isWarning) toast.info(`${base} ${syncNote.text}`);
      else toast.success(syncNote ? `${base} ${syncNote.text}` : base);
      setTeamSyncTarget(null);
      await loadProfiles();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update /team page card.').message);
    } finally {
      setSyncingTeam(false);
    }
  }

  async function handleStatus(id: string, status: 'DRAFT' | 'PUBLISHED') {
    try {
      const res = await apiRequest<{ frontendSync?: FrontendSyncPayload }>(
        `/api/v1/admin/pages/${id}/status`,
        {
          method: 'PATCH',
          body: { status },
        }
      );
      const syncNote = formatFrontendSyncNote(res.data?.frontendSync);
      const base =
        status === 'PUBLISHED'
          ? syncNote?.written
            ? 'Profile published and live.'
            : 'Profile marked Published in CMS.'
          : 'Profile moved to drafts.';
      const msg = syncNote ? `${base} ${syncNote.text}` : base;
      if (syncNote?.isWarning) toast.info(msg);
      else toast.success(msg);
      await loadProfiles();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update profile status.').message);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const removed = deleteTarget;
    setDeleting(true);
    try {
      await apiRequest(`/api/v1/admin/pages/${removed.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      if (studioPage?.id === removed.id) setStudioPage(null);
      await loadProfiles();
      toast.success(`Archived profile "${removed.title}".`, {
        durationMs: 7000,
        actionLabel: 'Undo',
        onAction: () => {
          void apiRequest(`/api/v1/admin/restore/pages/${removed.id}`, { method: 'POST' })
            .then(() => {
              toast.success(`Restored profile "${removed.title}".`);
              return loadProfiles();
            })
            .catch(() => toast.error('Could not restore profile.'));
        },
      });
    } catch (err) {
      toast.error(formatApiError(err, 'Could not archive profile.').message);
    } finally {
      setDeleting(false);
    }
  }

  const deleteDialog = deleteTarget ? (
    <ConfirmDialog
      title="Archive Leader / Guide Profile?"
      description={`Remove "${deleteTarget.title}" (${getCleanPagePath(deleteTarget.slug)}) from Leaders & Guides? Existing handcrafted HTML files are preserved. You can undo right after archiving.`}
      confirmLabel="Archive Profile"
      danger
      busy={deleting}
      onConfirm={() => void handleConfirmDelete()}
      onCancel={() => setDeleteTarget(null)}
    />
  ) : null;

  if (studioPage) {
    return (
      <>
        <WebsitePageStudio
          key={studioPage.id}
          page={studioPage}
          saving={saving}
          isSuperAdmin={isSuperAdmin}
          canPublish={canPublish}
          backLabel="Back to Leaders & Guides"
          onCancel={() => setStudioPage(null)}
          onSave={handleSaveStudio}
          onRenderHtml={
            canUpdate || canPublish
              ? () => setRenderTarget({ entityType: 'page', entityId: studioPage.id, title: studioPage.title })
              : undefined
          }
          onDelete={
            canPublish
              ? () =>
                  setDeleteTarget({
                    id: studioPage.id,
                    title: studioPage.title,
                    slug: studioPage.slug,
                    templateKey: studioPage.templateKey,
                    status: studioPage.status,
                  })
              : undefined
          }
        />
        {renderTarget && (
          <RenderHtmlModal
            target={renderTarget}
            canWrite={canUpdate || canPublish}
            onClose={() => setRenderTarget(null)}
          />
        )}
        {deleteDialog}
      </>
    );
  }

  return (
    <div>
      <div className="cms-page-header cms-page-header--compact guides-page-header">
        <div className="guides-page-header-copy">
          <h1 className="cms-page-title">Leaders &amp; Guides</h1>
          <p className="cms-page-subtitle">
            Manage expedition leader, mountain guide, and support specialist profiles (<code>/team/&lt;slug&gt;</code>) with bio, credentials, treks led, reviews, and SEO.
          </p>
        </div>
        <div className="guides-page-header-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/pages?open=team')}
          >
            <Users size={14} />
            <span>Edit Main Team Page (/team)</span>
          </button>
          {canUpdate && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowCreate(true)}
            >
              <Plus size={14} />
              <span>Add Leader / Guide</span>
            </button>
          )}
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {/* Summary KPI Strip */}
      <div className="page-kpi-grid">
        <div className="page-kpi-card">
          <div className="page-kpi-top">
            <div className="page-kpi-label">Total Guide Profiles</div>
            <div className="page-kpi-value">{rows.length}</div>
          </div>
          <div className="page-kpi-sub">
            {groupCounts.leadership} leadership · {groupCounts.guides} guides · {groupCounts.support} support
          </div>
        </div>
        <div className="page-kpi-card">
          <div className="page-kpi-top">
            <div className="page-kpi-label">Publication Status</div>
            <div className="page-kpi-value">{summaryStats.published}</div>
          </div>
          <div className="page-kpi-sub">
            {summaryStats.published} published · {summaryStats.drafts} draft
          </div>
        </div>
        <div className="page-kpi-card">
          <div className="page-kpi-top">
            <div className="page-kpi-label">SEO Configured</div>
            <div className="page-kpi-value">
              {summaryStats.seoReady}/{rows.length || 0}
            </div>
          </div>
          <div className="page-kpi-sub">Person schema + meta tags ready</div>
        </div>
        <div className="page-kpi-card">
          <div className="page-kpi-top">
            <div className="page-kpi-label">Static HTML Files</div>
            <div className="page-kpi-value">{summaryStats.staticMatched}</div>
          </div>
          <div className="page-kpi-sub">Matched in <code>team/*.html</code></div>
        </div>
      </div>

      <div className="cms-card">
        <div className="page-filter-toolbar">
          <div className="page-category-pills" role="tablist" aria-label="Filter leaders and guides by team group">
            {GROUP_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={groupFilter === t.key}
                className={`page-category-pill${groupFilter === t.key ? ' active' : ''}`}
                onClick={() => setGroupFilter(t.key)}
              >
                <span>{t.label}</span>
                <span className="page-category-count">{groupCounts[t.key]}</span>
              </button>
            ))}
          </div>

          <div className="page-search-controls">
            <div className="page-search-box">
              <Search size={15} />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (searchParams.get('q')) setSearchParams({}, { replace: true });
                }}
                placeholder="Search name, role, district, language…"
              />
            </div>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'PUBLISHED' | 'DRAFT')}
              style={{
                padding: '7px 10px',
                borderRadius: 8,
                border: '1px solid var(--nht-border)',
                fontSize: '0.84rem',
              }}
            >
              <option value="all">All Statuses</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Drafts</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="nht-page-loading">Loading leader &amp; guide profiles…</div>
        ) : filteredRows.length === 0 ? (
          <div className="nht-empty-state">
            {rows.length === 0
              ? 'No leader or guide profile pages in the database yet. Run npm run import:guides to import all 13 profiles from team/*.html, or click "Add Leader / Guide" above.'
              : 'No profiles match your current filter or search.'}
          </div>
        ) : (
          <div className="guides-directory-grid">
            {filteredRows.map((p) => {
              const summary = p.profileSummary;
              const grp: GuideTeamGroup = summary?.teamGroup || 'guides';
              const photoSrc = summary?.photoUrl
                ? resolveGuideProfilePreviewUrl(summary.photoUrl)
                : '';
              const seoReady = Boolean(
                p.seoSummary?.hasMetaTitle && p.seoSummary?.hasMetaDescription
              );
              const cleanPath = getCleanPagePath(p.slug);

              return (
                <article key={p.id} className="guide-dir-card">
                  <div className="guide-dir-card-media">
                    {photoSrc ? (
                      <img src={photoSrc} alt={p.title} loading="lazy" />
                    ) : (
                      <div className="guide-dir-card-placeholder">{getInitials(p.title)}</div>
                    )}
                    <div className="guide-dir-card-top-badges">
                      <span className={`guide-dir-group-pill guide-dir-group-pill--${grp}`}>
                        {GUIDE_TEAM_GROUP_LABELS[grp]}
                      </span>
                      <span className={`nht-status-pill nht-status-${p.status.toLowerCase()}`}>
                        {humanizeEnum(p.status)}
                      </span>
                    </div>
                  </div>

                  <div className="guide-dir-card-body">
                    <div>
                      <h3 className="guide-dir-card-name">{summary?.name || p.title}</h3>
                      {summary?.role && <div className="guide-dir-card-role">{summary.role}</div>}
                      <div style={{ fontSize: '0.74rem', color: 'var(--nht-muted)', marginTop: 4 }}>
                        <code>{cleanPath}</code>
                        {p.hasStaticFile && p.staticFilePath ? (
                          <span style={{ color: '#059669', fontWeight: 600 }}> • {p.staticFilePath}</span>
                        ) : null}
                      </div>
                    </div>

                    <div className="guide-dir-card-meta">
                      {summary?.experience && (
                        <div className="guide-dir-card-meta-row">
                          <Award size={13} style={{ color: '#059669', flexShrink: 0 }} />
                          <span>{summary.experience}</span>
                        </div>
                      )}
                      {summary?.homeDistrict && (
                        <div className="guide-dir-card-meta-row">
                          <MapPin size={13} style={{ color: '#059669', flexShrink: 0 }} />
                          <span>{summary.homeDistrict}</span>
                        </div>
                      )}
                      {summary?.languages && (
                        <div className="guide-dir-card-meta-row">
                          <Globe size={13} style={{ color: '#059669', flexShrink: 0 }} />
                          <span>{summary.languages}</span>
                        </div>
                      )}
                    </div>

                    <div className="guide-dir-card-pills">
                      <span className="region-studio-completion-pill region-studio-completion-pill--ready">
                        <Compass size={11} /> {summary?.treksCount ?? 0} treks
                      </span>
                      <span className="region-studio-completion-pill region-studio-completion-pill--ready">
                        <MessageSquareQuote size={11} /> {summary?.reviewsCount ?? 0} reviews
                      </span>
                      <span
                        className={`region-studio-completion-pill${seoReady ? ' region-studio-completion-pill--ready' : ''}`}
                      >
                        <CheckCircle2 size={11} /> {seoReady ? 'SEO Ready' : 'SEO Missing'}
                      </span>
                      {canUpdate && (
                        <button
                          type="button"
                          className={`guide-team-pill-btn ${
                            p.onTeamPage?.listed
                              ? 'guide-team-pill-btn--listed'
                              : 'guide-team-pill-btn--unlisted'
                          }`}
                          title={
                            p.onTeamPage?.listed && p.onTeamPage.section
                              ? `Shown on /team in ${GUIDE_TEAM_GROUP_LABELS[p.onTeamPage.section]} — click to manage`
                              : 'Not yet displayed on /team page — click to add profile card'
                          }
                          onClick={() => openTeamSyncModal(p)}
                        >
                          {p.onTeamPage?.listed ? (
                            <>
                              <CheckCircle2 size={11} /> On /team
                            </>
                          ) : (
                            <>
                              <Plus size={11} /> Add to /team
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <div className="guide-dir-card-footer">
                      <div className="cms-actions-row">
                        {canUpdate && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={openingId === p.id}
                            onClick={() => void openStudio(p.id)}
                          >
                            {openingId === p.id ? 'Opening…' : 'Edit Profile'}
                          </button>
                        )}
                        {canPublish && p.status !== 'PUBLISHED' && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => void handleStatus(p.id, 'PUBLISHED')}
                          >
                            Publish
                          </button>
                        )}
                        {canPublish && p.status === 'PUBLISHED' && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => void handleStatus(p.id, 'DRAFT')}
                          >
                            Draft
                          </button>
                        )}
                      </div>

                      <div className="cms-actions-row">
                        {(canUpdate || canPublish) && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            title="Preview or export rendered HTML"
                            onClick={() =>
                              setRenderTarget({ entityType: 'page', entityId: p.id, title: p.title })
                            }
                          >
                            <Code2 size={13} />
                          </button>
                        )}
                        <a
                          href={getLivePageUrl(p.slug)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary btn-sm"
                          title={`Open live ${cleanPath}`}
                        >
                          <ExternalLink size={13} />
                        </a>
                        {canPublish && (
                          <button
                            type="button"
                            className="nht-icon-btn"
                            title="Archive profile"
                            aria-label={`Archive ${p.title}`}
                            onClick={() => setDeleteTarget(p)}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Create New Leader / Guide Profile Modal */}
      {showCreate && (
        <Modal
          title="Add New Leader / Guide Profile"
          maxWidth={640}
          onClose={() => {
            if (!creating) setShowCreate(false);
          }}
        >
          <form onSubmit={(e) => void handleCreateProfile(e)} className="guide-create-form">
            {/* Live Profile Identity Preview */}
            <div className="guide-create-preview">
              <div className="guide-create-avatar">
                {newPhotoUrl.trim() ? (
                  <img
                    src={resolveGuideProfilePreviewUrl(newPhotoUrl)}
                    alt={newName || 'Guide preview'}
                  />
                ) : (
                  getInitials(newName || 'NG')
                )}
              </div>
              <div className="guide-create-preview-meta">
                <div className="guide-create-preview-top">
                  <span className="guide-create-preview-name">
                    {newName.trim() || 'New Leader / Guide'}
                  </span>
                  <span className={`guide-dir-group-pill guide-dir-group-pill--${newGroup}`}>
                    {GUIDE_TEAM_GROUP_LABELS[newGroup]}
                  </span>
                </div>
                <div className="guide-create-preview-role">
                  {newRole.trim() || 'Adventure Mountain Guide'}
                </div>
                <div className="guide-create-preview-url">
                  URL: <code>/team/{slugifyText(newName) || 'guide-name'}</code>
                  {newExperience.trim() ? ` · ${newExperience.trim()}` : ''}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: 5 }}
                onClick={() => setShowCreateMedia(true)}
              >
                <ImagePlus size={14} />
                <span>{newPhotoUrl ? 'Change Photo' : 'Pick Photo'}</span>
              </button>
            </div>

            {/* Row 1: Name & Role */}
            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="ng-name">Full Name *</label>
                <input
                  id="ng-name"
                  required
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Pemba Sherpa"
                />
              </div>
              <div className="form-field">
                <label htmlFor="ng-role">Role / Title *</label>
                <input
                  id="ng-role"
                  required
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="Adventure Mountain Guide"
                />
              </div>
            </div>

            {/* Row 2: Team Group Pill Selector */}
            <div className="form-field">
              <label>Team Group</label>
              <div className="guide-create-group-pills" role="radiogroup" aria-label="Team group">
                {(Object.keys(GUIDE_TEAM_GROUP_LABELS) as GuideTeamGroup[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    role="radio"
                    aria-checked={newGroup === g}
                    className={`guide-create-group-btn${newGroup === g ? ' active' : ''}`}
                    onClick={() => {
                      setNewGroup(g);
                      if (!newTeamSectionCustom) setNewTeamSection(g);
                    }}
                  >
                    {GUIDE_TEAM_GROUP_LABELS[g]}
                  </button>
                ))}
              </div>
            </div>

            {/* Row 3: Home District & Experience */}
            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="ng-district">Home District</label>
                <input
                  id="ng-district"
                  value={newDistrict}
                  onChange={(e) => setNewDistrict(e.target.value)}
                  placeholder="Dhading, Nepal"
                />
              </div>
              <div className="form-field">
                <label htmlFor="ng-exp">Experience</label>
                <input
                  id="ng-exp"
                  value={newExperience}
                  onChange={(e) => setNewExperience(e.target.value)}
                  placeholder="8+ Years"
                />
              </div>
            </div>

            {/* Row 4: Languages & Photo URL */}
            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="ng-langs">Spoken Languages</label>
                <input
                  id="ng-langs"
                  value={newLanguages}
                  onChange={(e) => setNewLanguages(e.target.value)}
                  placeholder="English, Nepali, Hindi"
                />
              </div>
              <div className="form-field">
                <label htmlFor="ng-photo">Portrait Photo URL (optional)</label>
                <input
                  id="ng-photo"
                  value={newPhotoUrl}
                  onChange={(e) => setNewPhotoUrl(e.target.value)}
                  placeholder="images/team/pemba-sherpa.avif"
                />
              </div>
            </div>

            {/* Row 5: Option to Add Profile Card on Main /team Page */}
            <div className={`guide-team-sync-box${addCardToTeam ? ' is-enabled' : ''}`}>
              <label className="guide-team-sync-check">
                <input
                  type="checkbox"
                  checked={addCardToTeam}
                  onChange={(e) => setAddCardToTeam(e.target.checked)}
                />
                <div>
                  <div className="guide-team-sync-title">
                    Also add profile card on the main <code>/team</code> page
                  </div>
                  <div className="guide-team-sync-sub">
                    Automatically creates a matching card linking to <code>/team/{slugifyText(newName) || 'guide-name'}</code> on your Meet Our Team page.
                  </div>
                </div>
              </label>

              {addCardToTeam && (
                <div className="form-grid-2">
                  <div className="form-field">
                    <label htmlFor="ng-team-sec">Placement Section on /team</label>
                    <select
                      id="ng-team-sec"
                      value={newTeamSectionCustom ? newTeamSection : newGroup}
                      onChange={(e) => {
                        setNewTeamSection(e.target.value as GuideTeamGroup);
                        setNewTeamSectionCustom(true);
                      }}
                    >
                      <option value="leadership">Expedition Leadership (4-col grid)</option>
                      <option value="guides">Senior Licensed Mountain Guides (3-col grid)</option>
                      <option value="support">Logistics, Culture &amp; Field Support</option>
                    </select>
                  </div>
                  {(newTeamSectionCustom ? newTeamSection : newGroup) !== 'support' && (
                    <div className="form-field">
                      <label htmlFor="ng-team-badge">Card Corner Badge (optional)</label>
                      <input
                        id="ng-team-badge"
                        value={newCardBadge}
                        onChange={(e) => setNewCardBadge(e.target.value)}
                        placeholder={
                          newDistrict.split(',')[0]?.trim()
                            ? `${newDistrict.split(',')[0].trim()} Native`
                            : 'Licensed Guide'
                        }
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="guide-create-footer">
              <div>
                {canPublish && (
                  <label className="guide-create-status-toggle">
                    <input
                      type="checkbox"
                      checked={publishOnCreate}
                      onChange={(e) => setPublishOnCreate(e.target.checked)}
                    />
                    <span>Publish immediately (otherwise saves as Draft)</span>
                  </label>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={creating}
                  onClick={() => setShowCreate(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? 'Creating…' : 'Create & Open Studio'}
                </button>
              </div>
            </div>
          </form>
        </Modal>
      )}

      {showCreateMedia && (
        <MediaPickerModal
          title="Select Guide Portrait"
          onSelect={(item: PickableMedia) => {
            setNewPhotoUrl(item.secureUrl);
            setShowCreateMedia(false);
          }}
          onClose={() => setShowCreateMedia(false)}
        />
      )}

      {/* Manage / Add Profile Card on Main /team Page Modal */}
      {teamSyncTarget && (
        <Modal
          title={`Team Page Card — ${teamSyncTarget.title}`}
          maxWidth={540}
          onClose={() => {
            if (!syncingTeam) setTeamSyncTarget(null);
          }}
        >
          <div className="guide-create-form">
            <div className="guide-create-preview">
              <div className="guide-create-avatar">
                {teamSyncTarget.profileSummary?.photoUrl ? (
                  <img
                    src={resolveGuideProfilePreviewUrl(teamSyncTarget.profileSummary.photoUrl)}
                    alt={teamSyncTarget.title}
                  />
                ) : (
                  getInitials(teamSyncTarget.title)
                )}
              </div>
              <div className="guide-create-preview-meta">
                <div className="guide-create-preview-name">{teamSyncTarget.title}</div>
                <div className="guide-create-preview-role">
                  {teamSyncTarget.profileSummary?.role || 'Mountain Guide'}
                </div>
                <div className="guide-create-preview-url">
                  {teamSyncTarget.onTeamPage?.listed && teamSyncTarget.onTeamPage.section ? (
                    <>
                      Currently shown on <code>/team</code> under{' '}
                      <strong>{GUIDE_TEAM_GROUP_LABELS[teamSyncTarget.onTeamPage.section]}</strong>
                    </>
                  ) : (
                    <>
                      Not yet displayed on <code>/team</code> page
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="form-field">
              <label>Choose Section on /team Page</label>
              <div className="guide-create-group-pills" role="radiogroup" aria-label="Target team page section">
                {(Object.keys(GUIDE_TEAM_GROUP_LABELS) as GuideTeamGroup[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    role="radio"
                    aria-checked={teamSyncSection === g}
                    className={`guide-create-group-btn${teamSyncSection === g ? ' active' : ''}`}
                    onClick={() => setTeamSyncSection(g)}
                  >
                    {GUIDE_TEAM_GROUP_LABELS[g]}
                  </button>
                ))}
              </div>
            </div>

            {teamSyncSection !== 'support' && (
              <div className="form-field">
                <label htmlFor="ts-badge">Card Corner Badge Label</label>
                <input
                  id="ts-badge"
                  value={teamSyncBadge}
                  onChange={(e) => setTeamSyncBadge(e.target.value)}
                  placeholder="e.g. Dhading Native, 20+ Yrs Veteran, Top-Rated Leader"
                />
              </div>
            )}

            <div className="guide-create-footer">
              <div>
                {teamSyncTarget.onTeamPage?.listed && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={syncingTeam}
                    onClick={() => void handleTeamSync('remove')}
                  >
                    Remove from /team
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={syncingTeam}
                  onClick={() => setTeamSyncTarget(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={syncingTeam}
                  onClick={() => void handleTeamSync('add')}
                >
                  {syncingTeam
                    ? 'Syncing…'
                    : teamSyncTarget.onTeamPage?.listed
                      ? 'Update Card on /team'
                      : 'Add Card to /team'}
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {renderTarget && (
        <RenderHtmlModal
          target={renderTarget}
          canWrite={canUpdate || canPublish}
          onClose={() => setRenderTarget(null)}
        />
      )}

      {deleteDialog}
    </div>
  );
}
