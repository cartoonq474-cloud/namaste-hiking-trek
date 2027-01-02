import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Compass,
  Edit3,
  ExternalLink,
  Layers,
  Mountain,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useToast } from '../components/ui/ToastContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import {
  computeEndDateFromStart,
  DEPARTURE_MONTH_ABBRS,
  DEPARTURE_MONTH_SHORT,
  DEPARTURE_STATUS_PRESETS,
  DepartureItem,
  DepartureStatusTone,
  formatDepartureRange,
  formatPackageDefaultPrice,
  formatShortMonthDay,
  generateMonthlyScheduleDepartures,
  generateRecurringDepartures,
  getDepartureStatusTone,
  MonthlySchedulePattern,
  parseDepartureDateParts,
  parseIsoDateInput,
  ScheduleCadence,
  sortDeparturesChronologically,
} from '../lib/departureDates';
import { formatApiError, humanizeEnum } from '../lib/errorFormat';

type EntityType = 'trek' | 'tour';

interface PackageDepartureRecord {
  id: string;
  entityType: EntityType;
  title: string;
  slug: string;
  durationDays: number;
  priceAmount: string;
  currency: string;
  status: string;
  region: { id: string; name: string; slug: string } | null;
  updatedAt: string;
  privateDatesEnabled: boolean;
  privateNote: string;
  heading: string;
  intro: string;
  departures: DepartureItem[];
  stats: {
    total: number;
    upcoming: number;
    past: number;
    guaranteed: number;
    limited: number;
    soldOut: number;
  };
}

interface DeparturesSummary {
  totalPackages: number;
  trekPackages: number;
  tourPackages: number;
  packagesWithDepartures: number;
  packagesWithoutDepartures: number;
  totalDepartures: number;
  upcomingDepartures: number;
  pastDepartures: number;
  guaranteedDepartures: number;
  limitedDepartures: number;
  soldOutDepartures: number;
}

interface DeparturesResponse {
  packages: PackageDepartureRecord[];
  summary: DeparturesSummary;
}

interface FlatDepartureRow {
  rowKey: string;
  pkg: PackageDepartureRecord;
  depIndex: number;
  dep: DepartureItem;
  parsed: ReturnType<typeof parseDepartureDateParts>;
  tone: DepartureStatusTone;
  isPast: boolean;
  defaultPrice: string;
  sortTimestamp: number;
}

const MAX_DEPARTURES_PER_PACKAGE = 60;

function todayMidnightMs(): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
}

function getNextWeekIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function DeparturesPage() {
  const { hasPermission } = useAuth();
  const toast = useToast();

  const canUpdateTreks = hasPermission('packages:update');
  const canUpdateTours = hasPermission('tours:update');
  const canUpdateAny = canUpdateTreks || canUpdateTours;

  const canUpdatePkg = useCallback(
    (entityType: EntityType) => (entityType === 'trek' ? canUpdateTreks : canUpdateTours),
    [canUpdateTreks, canUpdateTours]
  );

  const [packages, setPackages] = useState<PackageDepartureRecord[]>([]);
  const [summary, setSummary] = useState<DeparturesSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // View & Filter state
  const [viewMode, setViewMode] = useState<'schedule' | 'packages'>('schedule');
  const [searchQuery, setSearchQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState<'all' | 'trek' | 'tour'>('all');
  const [packageFilter, setPackageFilter] = useState<string>('all');
  const [pkgPubStatusFilter, setPkgPubStatusFilter] = useState<string>('all');
  const [timelineFilter, setTimelineFilter] = useState<'upcoming' | 'all' | 'past'>('upcoming');
  const [statusToneFilter, setStatusToneFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [monthFilter, setMonthFilter] = useState<string>('ALL');
  const [pkgCoverageFilter, setPkgCoverageFilter] = useState<'all' | 'with_dates' | 'needs_dates' | 'has_past'>('all');

  // Selection for bulk operations in schedule view
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkDeleteConfirmOpen, setBulkDeleteConfirmOpen] = useState(false);
  const [rollPastConfirmOpen, setRollPastConfirmOpen] = useState(false);
  const [rollingPast, setRollingPast] = useState(false);

  // Add Departure Modal (Single + Batch Generator)
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addTab, setAddTab] = useState<'single' | 'batch'>('single');
  const [addPkgKey, setAddPkgKey] = useState('');
  const [addStartIso, setAddStartIso] = useState(getNextWeekIso());
  const [addStartDate, setAddStartDate] = useState('');
  const [addEndDate, setAddEndDate] = useState('');
  const [addStatus, setAddStatus] = useState('AVAILABLE');
  const [addSpotsLeft, setAddSpotsLeft] = useState('Available');
  const [addPrice, setAddPrice] = useState('');
  const [batchCount, setBatchCount] = useState(4);
  const [batchCadence, setBatchCadence] = useState<ScheduleCadence>('biweekly');
  const [addSaving, setAddSaving] = useState(false);

  // Edit Single Departure Modal
  const [editingRow, setEditingRow] = useState<FlatDepartureRow | null>(null);
  const [editStartIso, setEditStartIso] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editStatus, setEditStatus] = useState('AVAILABLE');
  const [editSpotsLeft, setEditSpotsLeft] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editSaving, setEditSaving] = useState(false);

  // Delete Single Departure Confirm
  const [deletingRow, setDeletingRow] = useState<FlatDepartureRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  // Manage Full Package Schedule Modal
  const [managingPkg, setManagingPkg] = useState<PackageDepartureRecord | null>(null);
  const [pkgDraftDeps, setPkgDraftDeps] = useState<DepartureItem[]>([]);
  const [pkgDraftPrivateEnabled, setPkgDraftPrivateEnabled] = useState(true);
  const [pkgDraftPrivateNote, setPkgDraftPrivateNote] = useState('');
  const [pkgQuickIso, setPkgQuickIso] = useState('');
  const [pkgSaving, setPkgSaving] = useState(false);

  // Bulk Generate Schedule Across Packages Modal
  const [bulkSchedOpen, setBulkSchedOpen] = useState(false);
  const [bulkSchedScope, setBulkSchedScope] = useState<'published_all' | 'all' | 'published_trek' | 'published_tour'>('published_all');
  const [bulkSchedMode, setBulkSchedMode] = useState<'replace' | 'append'>('replace');
  const [bulkSchedYear, setBulkSchedYear] = useState(() => new Date().getFullYear());
  const [bulkSchedMonth, setBulkSchedMonth] = useState(() => new Date().getMonth());
  const [bulkSchedMonths, setBulkSchedMonths] = useState(12);
  const [bulkSchedPattern, setBulkSchedPattern] = useState<MonthlySchedulePattern>('weekly_4_4_11_18_25');
  const [bulkSchedStatus, setBulkSchedStatus] = useState('AVAILABLE');
  const [bulkSchedSpots, setBulkSchedSpots] = useState('Available');
  const [bulkSchedRunning, setBulkSchedRunning] = useState(false);
  const [bulkSchedProgress, setBulkSchedProgress] = useState<{
    done: number;
    total: number;
    currentTitle: string;
    succeeded: number;
    failed: Array<{ title: string; message: string }>;
  } | null>(null);

  const loadDepartures = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<DeparturesResponse>('/api/v1/admin/departures');
      setPackages(res.data.packages || []);
      setSummary(res.data.summary || null);
      setSelectedKeys(new Set());
    } catch (err) {
      setError(formatApiError(err, 'Could not load package departures.').message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDepartures();
  }, [loadDepartures]);

  const editablePackages = useMemo(
    () => packages.filter((p) => canUpdatePkg(p.entityType)),
    [packages, canUpdatePkg]
  );

  const todayMs = useMemo(() => todayMidnightMs(), [packages]);

  // Flatten all departures across all packages
  const allFlatRows = useMemo<FlatDepartureRow[]>(() => {
    const list: FlatDepartureRow[] = [];
    for (const pkg of packages) {
      const defaultPrice = formatPackageDefaultPrice(pkg.priceAmount, pkg.currency);
      pkg.departures.forEach((dep, depIndex) => {
        const parsed = parseDepartureDateParts(dep.startDate, dep.endDate);
        const ts = parsed.dateObj ? parsed.dateObj.getTime() : Number.MAX_SAFE_INTEGER;
        const isPast = parsed.dateObj !== null && parsed.dateObj.getTime() < todayMs;
        list.push({
          rowKey: `${pkg.entityType}:${pkg.id}:${depIndex}`,
          pkg,
          depIndex,
          dep,
          parsed,
          tone: getDepartureStatusTone(dep.status),
          isPast,
          defaultPrice,
          sortTimestamp: ts,
        });
      });
    }
    list.sort((a, b) => {
      if (a.sortTimestamp !== b.sortTimestamp) return a.sortTimestamp - b.sortTimestamp;
      return a.pkg.title.localeCompare(b.pkg.title);
    });
    return list;
  }, [packages, todayMs]);

  const availableYears = useMemo(() => {
    const set = new Set<string>();
    for (const row of allFlatRows) {
      if (row.parsed.year) set.add(row.parsed.year);
    }
    return Array.from(set).sort();
  }, [allFlatRows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allFlatRows.filter((row) => {
      if (entityFilter !== 'all' && row.pkg.entityType !== entityFilter) return false;
      if (packageFilter !== 'all' && `${row.pkg.entityType}:${row.pkg.id}` !== packageFilter) return false;
      if (pkgPubStatusFilter !== 'all' && row.pkg.status !== pkgPubStatusFilter) return false;
      if (timelineFilter === 'upcoming' && row.isPast) return false;
      if (timelineFilter === 'past' && !row.isPast) return false;
      if (statusToneFilter !== 'all' && row.tone !== statusToneFilter) return false;
      if (yearFilter !== 'all' && row.parsed.year !== yearFilter) return false;
      if (monthFilter !== 'ALL' && row.parsed.monthAbbr !== monthFilter) return false;
      if (q) {
        const hay = [
          row.pkg.title,
          row.pkg.slug,
          row.pkg.region?.name || '',
          row.dep.startDate,
          row.dep.endDate,
          row.dep.status,
          row.dep.spotsLeft,
          row.dep.price,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    allFlatRows,
    entityFilter,
    packageFilter,
    pkgPubStatusFilter,
    timelineFilter,
    statusToneFilter,
    yearFilter,
    monthFilter,
    searchQuery,
  ]);

  const filteredPackages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return packages.filter((pkg) => {
      if (entityFilter !== 'all' && pkg.entityType !== entityFilter) return false;
      if (pkgPubStatusFilter !== 'all' && pkg.status !== pkgPubStatusFilter) return false;
      if (pkgCoverageFilter === 'with_dates' && pkg.stats.total === 0) return false;
      if (pkgCoverageFilter === 'needs_dates' && pkg.stats.upcoming > 0) return false;
      if (pkgCoverageFilter === 'has_past' && pkg.stats.past === 0) return false;
      if (q) {
        const hay = `${pkg.title} ${pkg.slug} ${pkg.region?.name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [packages, entityFilter, pkgPubStatusFilter, pkgCoverageFilter, searchQuery]);

  // Month counts for quick month filter strip
  const monthCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const row of allFlatRows) {
      if (entityFilter !== 'all' && row.pkg.entityType !== entityFilter) continue;
      if (packageFilter !== 'all' && `${row.pkg.entityType}:${row.pkg.id}` !== packageFilter) continue;
      if (timelineFilter === 'upcoming' && row.isPast) continue;
      if (timelineFilter === 'past' && !row.isPast) continue;
      if (yearFilter !== 'all' && row.parsed.year !== yearFilter) continue;
      const key = row.parsed.monthAbbr;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return counts;
  }, [allFlatRows, entityFilter, packageFilter, timelineFilter, yearFilter]);

  const selectedPkgForAdd = useMemo(() => {
    if (!addPkgKey) return null;
    return editablePackages.find((p) => `${p.entityType}:${p.id}` === addPkgKey) || null;
  }, [editablePackages, addPkgKey]);

  const batchPreview = useMemo(() => {
    if (!selectedPkgForAdd || !addStartIso) return [];
    const remaining = Math.max(0, MAX_DEPARTURES_PER_PACKAGE - selectedPkgForAdd.departures.length);
    if (remaining === 0) return [];
    return generateRecurringDepartures({
      startIso: addStartIso,
      count: Math.min(batchCount, remaining),
      cadence: batchCadence,
      durationDays: selectedPkgForAdd.durationDays,
      status: addStatus,
      spotsLeft: addSpotsLeft,
      price: addPrice || formatPackageDefaultPrice(selectedPkgForAdd.priceAmount, selectedPkgForAdd.currency),
    });
  }, [selectedPkgForAdd, addStartIso, batchCount, batchCadence, addStatus, addSpotsLeft, addPrice]);

  function openAddModal(preselectPkg?: PackageDepartureRecord, initialTab: 'single' | 'batch' = 'single') {
    const target = preselectPkg || editablePackages[0] || null;
    const defaultIso = getNextWeekIso();
    const startDt = parseIsoDateInput(defaultIso);

    setAddTab(initialTab);
    setAddPkgKey(target ? `${target.entityType}:${target.id}` : '');
    setAddStartIso(defaultIso);
    setAddStatus('AVAILABLE');
    setAddSpotsLeft('Available');

    if (target && startDt) {
      setAddStartDate(formatShortMonthDay(startDt));
      setAddEndDate(computeEndDateFromStart(startDt, target.durationDays));
      setAddPrice(formatPackageDefaultPrice(target.priceAmount, target.currency));
    } else {
      setAddStartDate('');
      setAddEndDate('');
      setAddPrice('');
    }
    setBatchCount(4);
    setBatchCadence('biweekly');
    setAddModalOpen(true);
  }

  function handleAddPkgChange(nextKey: string) {
    setAddPkgKey(nextKey);
    const pkg = editablePackages.find((p) => `${p.entityType}:${p.id}` === nextKey);
    if (!pkg) return;
    setAddPrice(formatPackageDefaultPrice(pkg.priceAmount, pkg.currency));
    const dt = parseIsoDateInput(addStartIso);
    if (dt) {
      setAddStartDate(formatShortMonthDay(dt));
      setAddEndDate(computeEndDateFromStart(dt, pkg.durationDays));
    }
  }

  function handleAddIsoDateChange(iso: string) {
    setAddStartIso(iso);
    const dt = parseIsoDateInput(iso);
    if (!dt) return;
    setAddStartDate(formatShortMonthDay(dt));
    if (selectedPkgForAdd) {
      setAddEndDate(computeEndDateFromStart(dt, selectedPkgForAdd.durationDays));
    }
  }

  async function handleSubmitAdd(e: FormEvent) {
    e.preventDefault();
    if (!selectedPkgForAdd) {
      toast.error('Please select a package first.');
      return;
    }

    const itemsToAdd: DepartureItem[] =
      addTab === 'single'
        ? [
            {
              startDate: addStartDate.trim(),
              endDate: addEndDate.trim(),
              status: addStatus.trim() || 'AVAILABLE',
              spotsLeft: addSpotsLeft.trim() || 'Available',
              price: addPrice.trim(),
            },
          ]
        : batchPreview;

    if (itemsToAdd.length === 0 || itemsToAdd.some((it) => !it.startDate || !it.endDate)) {
      toast.error('Please provide valid start and end dates.');
      return;
    }

    setAddSaving(true);
    try {
      await apiRequest(`/api/v1/admin/departures/${selectedPkgForAdd.entityType}/${selectedPkgForAdd.id}/items`, {
        method: 'POST',
        body: {
          items: itemsToAdd,
          sortChronologically: true,
          expectedUpdatedAt: selectedPkgForAdd.updatedAt,
        },
      });
      toast.success(
        `Added ${itemsToAdd.length} departure${itemsToAdd.length === 1 ? '' : 's'} to ${selectedPkgForAdd.title}.`
      );
      setAddModalOpen(false);
      await loadDepartures();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not add departure dates.').message);
    } finally {
      setAddSaving(false);
    }
  }

  async function handleInlineStatusChange(row: FlatDepartureRow, nextStatus: string) {
    try {
      await apiRequest(
        `/api/v1/admin/departures/${row.pkg.entityType}/${row.pkg.id}/items/${row.depIndex}`,
        {
          method: 'PATCH',
          body: {
            status: nextStatus,
            expectedUpdatedAt: row.pkg.updatedAt,
          },
        }
      );
      toast.success(`Marked ${row.pkg.title} (${row.dep.startDate}) as ${nextStatus}.`);
      await loadDepartures();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update departure status.').message);
    }
  }

  function openEditRow(row: FlatDepartureRow) {
    setEditingRow(row);
    setEditStartIso(row.parsed.iso || '');
    setEditStartDate(row.dep.startDate);
    setEditEndDate(row.dep.endDate);
    setEditStatus(row.dep.status || 'AVAILABLE');
    setEditSpotsLeft(row.dep.spotsLeft || '');
    setEditPrice(row.dep.price || '');
  }

  async function handleSaveSingleEdit(e: FormEvent) {
    e.preventDefault();
    if (!editingRow) return;
    if (!editStartDate.trim() || !editEndDate.trim()) {
      toast.error('Start date and end date are required.');
      return;
    }
    setEditSaving(true);
    try {
      await apiRequest(
        `/api/v1/admin/departures/${editingRow.pkg.entityType}/${editingRow.pkg.id}/items/${editingRow.depIndex}`,
        {
          method: 'PATCH',
          body: {
            startDate: editStartDate.trim(),
            endDate: editEndDate.trim(),
            status: editStatus.trim() || 'AVAILABLE',
            spotsLeft: editSpotsLeft.trim(),
            price: editPrice.trim(),
            expectedUpdatedAt: editingRow.pkg.updatedAt,
          },
        }
      );
      toast.success(`Updated departure for ${editingRow.pkg.title}.`);
      setEditingRow(null);
      await loadDepartures();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update departure.').message);
    } finally {
      setEditSaving(false);
    }
  }

  async function handleConfirmDeleteSingle() {
    if (!deletingRow) return;
    setDeleteBusy(true);
    try {
      const qs = new URLSearchParams({ expectedUpdatedAt: deletingRow.pkg.updatedAt });
      await apiRequest(
        `/api/v1/admin/departures/${deletingRow.pkg.entityType}/${deletingRow.pkg.id}/items/${deletingRow.depIndex}?${qs.toString()}`,
        { method: 'DELETE' }
      );
      toast.success(`Removed departure (${deletingRow.dep.startDate}) from ${deletingRow.pkg.title}.`);
      setDeletingRow(null);
      await loadDepartures();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not remove departure.').message);
    } finally {
      setDeleteBusy(false);
    }
  }

  function openManagePackage(pkg: PackageDepartureRecord) {
    setManagingPkg(pkg);
    setPkgDraftDeps(pkg.departures.map((d) => ({ ...d })));
    setPkgDraftPrivateEnabled(pkg.privateDatesEnabled);
    setPkgDraftPrivateNote(pkg.privateNote || '');
    setPkgQuickIso('');
  }

  function handlePkgQuickAdd() {
    if (!managingPkg || pkgDraftDeps.length >= MAX_DEPARTURES_PER_PACKAGE) return;
    let start: Date;
    const picked = pkgQuickIso ? parseIsoDateInput(pkgQuickIso) : null;
    if (picked) {
      start = picked;
    } else {
      const latest = pkgDraftDeps.reduce<Date | null>((acc, d) => {
        const dt = parseDepartureDateParts(d.startDate, d.endDate).dateObj;
        if (!dt) return acc;
        return !acc || dt > acc ? dt : acc;
      }, null);
      const base = latest && latest.getTime() >= todayMs ? latest : new Date(todayMs);
      start = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 7);
    }
    const defaultPrice = formatPackageDefaultPrice(managingPkg.priceAmount, managingPkg.currency);
    setPkgDraftDeps([
      ...pkgDraftDeps,
      {
        startDate: formatShortMonthDay(start),
        endDate: computeEndDateFromStart(start, managingPkg.durationDays),
        status: 'AVAILABLE',
        spotsLeft: 'Available',
        price: defaultPrice,
      },
    ]);
    setPkgQuickIso('');
  }

  function handlePkgRollPast() {
    if (!managingPkg) return;
    setPkgDraftDeps((prev) =>
      sortDeparturesChronologically(
        prev.map((dep) => {
          const parsed = parseDepartureDateParts(dep.startDate, dep.endDate);
          if (!parsed.dateObj || parsed.dateObj.getTime() >= todayMs) return dep;
          const origYear = parsed.dateObj.getFullYear();
          const origMonth = parsed.dateObj.getMonth();
          const origDay = parsed.dateObj.getDate();
          let shiftYears = 0;
          let nextDate = new Date(origYear, origMonth, origDay);
          while (nextDate.getTime() < todayMs && shiftYears < 10) {
            shiftYears += 1;
            const targetYear = origYear + shiftYears;
            const maxDay = new Date(targetYear, origMonth + 1, 0).getDate();
            nextDate = new Date(targetYear, origMonth, Math.min(origDay, maxDay));
          }
          if (shiftYears === 0) return dep;
          const shiftText = (s: string) =>
            s.replace(/\b(20\d{2})\b/g, (_, yr) => String(Number(yr) + shiftYears));
          return {
            ...dep,
            startDate: /\b20\d{2}\b/.test(dep.startDate) ? shiftText(dep.startDate) : dep.startDate,
            endDate: /\b20\d{2}\b/.test(dep.endDate)
              ? shiftText(dep.endDate)
              : computeEndDateFromStart(nextDate, managingPkg.durationDays),
          };
        })
      )
    );
  }

  async function handleSaveManagePackage(e: FormEvent) {
    e.preventDefault();
    if (!managingPkg) return;
    const validRows = pkgDraftDeps.filter((d) => d.startDate.trim() && d.endDate.trim());
    if (validRows.length !== pkgDraftDeps.length) {
      toast.error('Please fill in both Start Date and End Date for every departure row (or remove blank rows).');
      return;
    }

    setPkgSaving(true);
    try {
      await apiRequest(`/api/v1/admin/departures/${managingPkg.entityType}/${managingPkg.id}`, {
        method: 'PUT',
        body: {
          departures: validRows,
          privateDatesEnabled: pkgDraftPrivateEnabled,
          privateNote: pkgDraftPrivateNote.trim(),
          expectedUpdatedAt: managingPkg.updatedAt,
        },
      });
      toast.success(`Saved ${validRows.length} departure date${validRows.length === 1 ? '' : 's'} for ${managingPkg.title}.`);
      setManagingPkg(null);
      await loadDepartures();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not save package departures.').message);
    } finally {
      setPkgSaving(false);
    }
  }

  // Bulk selection helpers
  const editableFilteredRows = useMemo(
    () => filteredRows.filter((r) => canUpdatePkg(r.pkg.entityType)),
    [filteredRows, canUpdatePkg]
  );

  const allEditableSelected =
    editableFilteredRows.length > 0 && editableFilteredRows.every((r) => selectedKeys.has(r.rowKey));

  function toggleSelectAll() {
    if (allEditableSelected) {
      setSelectedKeys(new Set());
    } else {
      setSelectedKeys(new Set(editableFilteredRows.map((r) => r.rowKey)));
    }
  }

  function toggleRowSelect(key: string) {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function getSelectedTargets() {
    return allFlatRows
      .filter((r) => selectedKeys.has(r.rowKey))
      .map((r) => ({
        entityType: r.pkg.entityType,
        packageId: r.pkg.id,
        index: r.depIndex,
      }));
  }

  async function handleBulkStatus(status: string) {
    const targets = getSelectedTargets();
    if (targets.length === 0) return;
    setBulkBusy(true);
    try {
      const res = await apiRequest<{ updatedPackages: number; affectedDepartures: number }>(
        '/api/v1/admin/departures/bulk-update',
        {
          method: 'POST',
          body: { targets, action: 'set_status', status },
        }
      );
      toast.success(
        `Marked ${res.data.affectedDepartures} departure(s) across ${res.data.updatedPackages} package(s) as ${status}.`
      );
      await loadDepartures();
    } catch (err) {
      toast.error(formatApiError(err, 'Bulk status update failed.').message);
    } finally {
      setBulkBusy(false);
    }
  }

  async function handleBulkDeleteConfirm() {
    const targets = getSelectedTargets();
    if (targets.length === 0) return;
    setBulkBusy(true);
    try {
      const res = await apiRequest<{ updatedPackages: number; affectedDepartures: number }>(
        '/api/v1/admin/departures/bulk-update',
        {
          method: 'POST',
          body: { targets, action: 'delete' },
        }
      );
      toast.success(
        `Removed ${res.data.affectedDepartures} departure(s) across ${res.data.updatedPackages} package(s).`
      );
      setBulkDeleteConfirmOpen(false);
      await loadDepartures();
    } catch (err) {
      toast.error(formatApiError(err, 'Bulk delete failed.').message);
    } finally {
      setBulkBusy(false);
    }
  }

  async function handleRollAllPastConfirm() {
    setRollingPast(true);
    try {
      const res = await apiRequest<{ updatedPackages: number; rolledDepartures: number }>(
        '/api/v1/admin/departures/roll-past',
        { method: 'POST', body: {} }
      );
      toast.success(
        `Rolled ${res.data.rolledDepartures} past departure(s) forward across ${res.data.updatedPackages} package(s).`
      );
      setRollPastConfirmOpen(false);
      await loadDepartures();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not roll past dates forward.').message);
    } finally {
      setRollingPast(false);
    }
  }

  const trekPackagesList = useMemo(() => editablePackages.filter((p) => p.entityType === 'trek'), [editablePackages]);
  const tourPackagesList = useMemo(() => editablePackages.filter((p) => p.entityType === 'tour'), [editablePackages]);

  const bulkSchedTargetPackages = useMemo(() => {
    return editablePackages.filter((pkg) => {
      if (bulkSchedScope === 'all') return true;
      if (pkg.status !== 'PUBLISHED') return false;
      if (bulkSchedScope === 'published_trek') return pkg.entityType === 'trek';
      if (bulkSchedScope === 'published_tour') return pkg.entityType === 'tour';
      return true;
    });
  }, [editablePackages, bulkSchedScope]);

  const bulkSchedSampleDates = useMemo(() => {
    return generateMonthlyScheduleDepartures({
      startYear: bulkSchedYear,
      startMonthIndex: bulkSchedMonth,
      months: bulkSchedMonths,
      pattern: bulkSchedPattern,
      durationDays: 10,
      status: bulkSchedStatus,
      spotsLeft: bulkSchedSpots,
      price: '',
      maxCount: MAX_DEPARTURES_PER_PACKAGE,
    });
  }, [bulkSchedYear, bulkSchedMonth, bulkSchedMonths, bulkSchedPattern, bulkSchedStatus, bulkSchedSpots]);

  async function handleRunBulkSchedule(e: FormEvent) {
    e.preventDefault();
    if (bulkSchedTargetPackages.length === 0) {
      toast.error('No matching packages found for the selected scope.');
      return;
    }

    setBulkSchedRunning(true);
    const failed: Array<{ title: string; message: string }> = [];
    let succeeded = 0;

    setBulkSchedProgress({
      done: 0,
      total: bulkSchedTargetPackages.length,
      currentTitle: bulkSchedTargetPackages[0].title,
      succeeded: 0,
      failed: [],
    });

    for (let i = 0; i < bulkSchedTargetPackages.length; i += 1) {
      const pkg = bulkSchedTargetPackages[i];
      setBulkSchedProgress({
        done: i,
        total: bulkSchedTargetPackages.length,
        currentTitle: pkg.title,
        succeeded,
        failed: [...failed],
      });

      const defaultPrice = formatPackageDefaultPrice(pkg.priceAmount, pkg.currency);
      const maxSlots =
        bulkSchedMode === 'replace'
          ? MAX_DEPARTURES_PER_PACKAGE
          : Math.max(0, MAX_DEPARTURES_PER_PACKAGE - pkg.departures.length);

      if (maxSlots === 0) {
        failed.push({ title: pkg.title, message: `Already at ${MAX_DEPARTURES_PER_PACKAGE}/${MAX_DEPARTURES_PER_PACKAGE} departures.` });
        continue;
      }

      const generated = generateMonthlyScheduleDepartures({
        startYear: bulkSchedYear,
        startMonthIndex: bulkSchedMonth,
        months: bulkSchedMonths,
        pattern: bulkSchedPattern,
        durationDays: pkg.durationDays,
        status: bulkSchedStatus,
        spotsLeft: bulkSchedSpots,
        price: defaultPrice,
        maxCount: maxSlots,
      });

      try {
        if (bulkSchedMode === 'replace') {
          await apiRequest(`/api/v1/admin/departures/${pkg.entityType}/${pkg.id}`, {
            method: 'PUT',
            body: {
              departures: generated,
              expectedUpdatedAt: pkg.updatedAt,
            },
          });
        } else {
          await apiRequest(`/api/v1/admin/departures/${pkg.entityType}/${pkg.id}/items`, {
            method: 'POST',
            body: {
              items: generated,
              sortChronologically: true,
              expectedUpdatedAt: pkg.updatedAt,
            },
          });
        }
        succeeded += 1;
      } catch (err) {
        failed.push({
          title: pkg.title,
          message: formatApiError(err, 'Failed to update schedule.').message,
        });
      }

      if (i + 1 < bulkSchedTargetPackages.length) {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    }

    setBulkSchedProgress({
      done: bulkSchedTargetPackages.length,
      total: bulkSchedTargetPackages.length,
      currentTitle: '',
      succeeded,
      failed,
    });

    await loadDepartures();
    setBulkSchedRunning(false);

    if (failed.length === 0) {
      toast.success(
        `Scheduled ${bulkSchedSampleDates.length} departures each across all ${succeeded} packages.`
      );
      setBulkSchedOpen(false);
    } else {
      toast.error(
        `Updated ${succeeded}/${bulkSchedTargetPackages.length} packages; ${failed.length} failed (see modal details).`
      );
    }
  }

  return (
    <div>
      <datalist id="dep-status-presets-global">
        {DEPARTURE_STATUS_PRESETS.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>

      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">Departures</h1>
          <p className="cms-page-subtitle">
            Manage group joining dates, availability status, spots, and pricing across all trek &amp; tour packages.
          </p>
        </div>
        <div className="dep-header-actions">
          {hasPermission('pages:read') && (
            <Link
              to="/pages?open=fixed-departures"
              className="btn btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Layers size={15} />
              <span>Edit /fixed-departures Page</span>
            </Link>
          )}
          <a
            href="https://www.namastehikingtrek.com/fixed-departures"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <ExternalLink size={15} />
            <span>Live Page</span>
          </a>
          <button type="button" className="btn btn-secondary" onClick={() => void loadDepartures()} disabled={loading}>
            <RefreshCw size={15} />
            <span>Refresh</span>
          </button>
          {canUpdateAny && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setBulkSchedProgress(null);
                setBulkSchedOpen(true);
              }}
            >
              <CalendarDays size={15} />
              <span>Bulk Schedule</span>
            </button>
          )}
          {canUpdateAny && (
            <button type="button" className="btn btn-primary" onClick={() => openAddModal(undefined, 'single')}>
              <CalendarPlus size={16} />
              <span>Add Departure</span>
            </button>
          )}
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {/* KPI Summary */}
      {summary && (
        <div className="dep-kpi-grid">
          <div className="dep-kpi-card">
            <div className="dep-kpi-label">Upcoming Departures</div>
            <div className="dep-kpi-value" style={{ color: '#059669' }}>
              {summary.upcomingDepartures}
            </div>
            <div className="dep-kpi-sub">{summary.totalDepartures} total scheduled rows</div>
          </div>
          <div className="dep-kpi-card">
            <div className="dep-kpi-label">Guaranteed</div>
            <div className="dep-kpi-value" style={{ color: '#1d4ed8' }}>
              {summary.guaranteedDepartures}
            </div>
            <div className="dep-kpi-sub">Confirmed group departures</div>
          </div>
          <div className="dep-kpi-card">
            <div className="dep-kpi-label">Limited / Filling Fast</div>
            <div className="dep-kpi-value" style={{ color: '#d97706' }}>
              {summary.limitedDepartures}
            </div>
            <div className="dep-kpi-sub">{summary.soldOutDepartures} sold out</div>
          </div>
          <div className="dep-kpi-card">
            <div className="dep-kpi-label">Package Coverage</div>
            <div className="dep-kpi-value">
              {summary.packagesWithDepartures} / {summary.totalPackages}
            </div>
            <div className="dep-kpi-sub">
              {summary.trekPackages} treks · {summary.tourPackages} tours
            </div>
          </div>
        </div>
      )}

      {/* Past Dates Banner */}
      {summary && summary.pastDepartures > 0 && (
        <div className="dep-alert-banner">
          <div className="dep-alert-banner-left">
            <AlertTriangle size={18} />
            <span>
              <strong>{summary.pastDepartures}</strong> departure date{summary.pastDepartures === 1 ? ' is' : 's are'}{' '}
              in the past across your packages. Roll them forward to keep group calendars fresh.
            </span>
          </div>
          <div className="dep-header-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setViewMode('schedule');
                setTimelineFilter('past');
              }}
            >
              View Past Dates
            </button>
            {canUpdateAny && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setRollPastConfirmOpen(true)}
              >
                <RotateCcw size={14} />
                <span>Roll All Past Forward</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Toolbar & Filters */}
      <div className="dep-toolbar-card">
        <div className="dep-toolbar-top">
          <div className="dep-view-tabs" role="tablist" aria-label="Departures view mode">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'schedule'}
              className={`dep-view-tab${viewMode === 'schedule' ? ' active' : ''}`}
              onClick={() => setViewMode('schedule')}
            >
              <CalendarDays size={15} />
              <span>All Departures</span>
              <span className="dep-view-tab-count">{filteredRows.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'packages'}
              className={`dep-view-tab${viewMode === 'packages' ? ' active' : ''}`}
              onClick={() => setViewMode('packages')}
            >
              <Layers size={15} />
              <span>By Package</span>
              <span className="dep-view-tab-count">{filteredPackages.length}</span>
            </button>
          </div>

          <div className="nht-pill-bar" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className={`nht-pill-btn${entityFilter === 'all' ? ' active' : ''}`}
              onClick={() => {
                setEntityFilter('all');
                setPackageFilter('all');
              }}
            >
              All Packages
            </button>
            <button
              type="button"
              className={`nht-pill-btn${entityFilter === 'trek' ? ' active' : ''}`}
              onClick={() => {
                setEntityFilter('trek');
                setPackageFilter('all');
              }}
            >
              Treks
            </button>
            <button
              type="button"
              className={`nht-pill-btn${entityFilter === 'tour' ? ' active' : ''}`}
              onClick={() => {
                setEntityFilter('tour');
                setPackageFilter('all');
              }}
            >
              Tours
            </button>
          </div>
        </div>

        <div className="dep-filter-row">
          <div className="dep-search-wrap">
            <Search size={15} />
            <input
              type="search"
              className="dep-search-input"
              placeholder="Search package, region, date, or status…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {viewMode === 'schedule' ? (
            <>
              <select
                className="dep-select"
                aria-label="Filter by package"
                value={packageFilter}
                onChange={(e) => setPackageFilter(e.target.value)}
              >
                <option value="all">All Packages ({packages.length})</option>
                {packages
                  .filter((p) => entityFilter === 'all' || p.entityType === entityFilter)
                  .map((p) => (
                    <option key={`${p.entityType}:${p.id}`} value={`${p.entityType}:${p.id}`}>
                      [{p.entityType === 'trek' ? 'Trek' : 'Tour'}] {p.title} ({p.stats.total})
                    </option>
                  ))}
              </select>

              <select
                className="dep-select"
                aria-label="Filter by timeline"
                value={timelineFilter}
                onChange={(e) => setTimelineFilter(e.target.value as 'upcoming' | 'all' | 'past')}
              >
                <option value="upcoming">Upcoming Only</option>
                <option value="all">All Dates (Past + Upcoming)</option>
                <option value="past">Past Dates Only</option>
              </select>

              <select
                className="dep-select"
                aria-label="Filter by departure status"
                value={statusToneFilter}
                onChange={(e) => setStatusToneFilter(e.target.value)}
              >
                <option value="all">All Availability</option>
                <option value="available">Available</option>
                <option value="guaranteed">Guaranteed</option>
                <option value="limited">Limited / Filling Fast</option>
                <option value="soldout">Sold Out</option>
              </select>

              <select
                className="dep-select"
                aria-label="Filter by year"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
              >
                <option value="all">All Years</option>
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </>
          ) : (
            <>
              <select
                className="dep-select"
                aria-label="Filter by departure coverage"
                value={pkgCoverageFilter}
                onChange={(e) => setPkgCoverageFilter(e.target.value as any)}
              >
                <option value="all">All Coverage</option>
                <option value="with_dates">Has Departures</option>
                <option value="needs_dates">Needs Upcoming Dates</option>
                <option value="has_past">Has Past Dates</option>
              </select>

              <select
                className="dep-select"
                aria-label="Filter by package publish status"
                value={pkgPubStatusFilter}
                onChange={(e) => setPkgPubStatusFilter(e.target.value)}
              >
                <option value="all">All Package Statuses</option>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
                <option value="SCHEDULED">Scheduled</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </>
          )}
        </div>

        {viewMode === 'schedule' && (
          <div className="dep-month-strip" role="tablist" aria-label="Filter by month">
            <button
              type="button"
              className={`dep-month-chip${monthFilter === 'ALL' ? ' active' : ''}`}
              onClick={() => setMonthFilter('ALL')}
            >
              ALL
            </button>
            {DEPARTURE_MONTH_ABBRS.map((m) => {
              const count = monthCounts.get(m) || 0;
              return (
                <button
                  key={m}
                  type="button"
                  className={`dep-month-chip${monthFilter === m ? ' active' : ''}`}
                  onClick={() => setMonthFilter(m)}
                  style={{ opacity: count === 0 && monthFilter !== m ? 0.5 : 1 }}
                >
                  {m}
                  {count > 0 ? ` (${count})` : ''}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Bulk Action Bar */}
      {viewMode === 'schedule' && selectedKeys.size > 0 && canUpdateAny && (
        <div className="dep-bulk-bar">
          <div className="dep-bulk-bar-left">
            <CheckCircle2 size={17} />
            <span>{selectedKeys.size} departure{selectedKeys.size === 1 ? '' : 's'} selected</span>
          </div>
          <div className="dep-bulk-bar-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={bulkBusy}
              onClick={() => void handleBulkStatus('GUARANTEED')}
            >
              Mark Guaranteed
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={bulkBusy}
              onClick={() => void handleBulkStatus('AVAILABLE')}
            >
              Mark Available
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={bulkBusy}
              onClick={() => void handleBulkStatus('LIMITED')}
            >
              Mark Limited
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={bulkBusy}
              onClick={() => void handleBulkStatus('SOLD OUT')}
            >
              Mark Sold Out
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={bulkBusy}
              onClick={() => setBulkDeleteConfirmOpen(true)}
            >
              <Trash2 size={14} />
              <span>Delete Selected</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={bulkBusy}
              onClick={() => setSelectedKeys(new Set())}
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      {loading ? (
        <div className="cms-card nht-page-loading">Loading departures across all packages…</div>
      ) : viewMode === 'schedule' ? (
        <div className="cms-card">
          {filteredRows.length === 0 ? (
            <div className="nht-empty-state">
              <CalendarDays size={28} style={{ color: 'var(--nht-muted)' }} />
              <h3>No departures match these filters</h3>
              <p style={{ margin: '0 0 12px' }}>
                Try switching filters to “All Dates” or add a new group departure for any trek or tour package.
              </p>
              {canUpdateAny && (
                <button type="button" className="btn btn-primary btn-sm" onClick={() => openAddModal()}>
                  <Plus size={15} />
                  <span>Add Departure Date</span>
                </button>
              )}
            </div>
          ) : (
            <table className="cms-table">
              <thead>
                <tr>
                  {canUpdateAny && (
                    <th style={{ width: 38 }}>
                      <input
                        type="checkbox"
                        aria-label="Select all visible departures"
                        checked={allEditableSelected}
                        onChange={toggleSelectAll}
                      />
                    </th>
                  )}
                  <th>Departure Date</th>
                  <th>Package</th>
                  <th>Status</th>
                  <th>Spots / Note</th>
                  <th>Price (pp)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => {
                  const rowEditable = canUpdatePkg(row.pkg.entityType);
                  const currentStatus = row.dep.status?.trim() || 'AVAILABLE';
                  const statusOptions = DEPARTURE_STATUS_PRESETS.includes(currentStatus.toUpperCase() as any)
                    ? [...DEPARTURE_STATUS_PRESETS]
                    : [currentStatus, ...DEPARTURE_STATUS_PRESETS];

                  return (
                    <tr key={row.rowKey}>
                      {canUpdateAny && (
                        <td>
                          <input
                            type="checkbox"
                            aria-label={`Select ${row.pkg.title} ${row.dep.startDate}`}
                            disabled={!rowEditable}
                            checked={selectedKeys.has(row.rowKey)}
                            onChange={() => toggleRowSelect(row.rowKey)}
                          />
                        </td>
                      )}
                      <td>
                        <div className="dep-date-cell">
                          <div className={`dep-cal-leaf${row.isPast ? ' is-past' : ''}`}>
                            <div className="dep-cal-leaf-month">{row.parsed.monthAbbr}</div>
                            <div className="dep-cal-leaf-day">{row.parsed.dayNum}</div>
                          </div>
                          <div>
                            <div className="dep-range-main">
                              {formatDepartureRange(row.dep.startDate, row.dep.endDate, row.pkg.durationDays)}
                            </div>
                            <div className="dep-range-sub">
                              <span>
                                {row.dep.startDate} → {row.dep.endDate}
                              </span>
                              {row.isPast && <span className="dep-past-tag">Past</span>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--nht-navy)' }}>{row.pkg.title}</div>
                        <div className="dep-range-sub">
                          <span className={`dep-kind-badge ${row.pkg.entityType}`}>
                            {row.pkg.entityType === 'trek' ? <Mountain size={11} /> : <Compass size={11} />}
                            {row.pkg.entityType === 'trek' ? 'Trek' : 'Tour'}
                          </span>
                          {row.pkg.region?.name && <span>{row.pkg.region.name}</span>}
                          <span>· {humanizeEnum(row.pkg.status)}</span>
                        </div>
                      </td>
                      <td>
                        {rowEditable ? (
                          <select
                            className={`dep-status-select tone-${row.tone}`}
                            aria-label={`Change status for ${row.pkg.title} ${row.dep.startDate}`}
                            value={currentStatus.toUpperCase()}
                            onChange={(e) => void handleInlineStatusChange(row, e.target.value)}
                          >
                            {statusOptions.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className={`dep-status-pill tone-${row.tone}`}>{currentStatus}</span>
                        )}
                      </td>
                      <td style={{ fontSize: '0.84rem', color: 'var(--nht-text)' }}>
                        {row.dep.spotsLeft || 'Available'}
                      </td>
                      <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                        {row.dep.price || row.defaultPrice || '—'}
                      </td>
                      <td>
                        <div className="dep-row-actions">
                          {rowEditable && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => openEditRow(row)}
                              title="Edit this departure"
                            >
                              <Edit3 size={13} />
                              <span>Edit</span>
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => openManagePackage(row.pkg)}
                            title="Manage all dates for this package"
                          >
                            <SlidersHorizontal size={13} />
                          </button>
                          {rowEditable && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              style={{ color: 'var(--nht-danger)' }}
                              onClick={() => setDeletingRow(row)}
                              title="Delete departure"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        /* By Package View */
        <div>
          {filteredPackages.length === 0 ? (
            <div className="cms-card nht-empty-state">
              <h3>No packages match these filters</h3>
              <p style={{ margin: 0 }}>Adjust your search or package filter to view packages.</p>
            </div>
          ) : (
            <div className="dep-pkg-grid">
              {filteredPackages.map((pkg) => {
                const pkgEditable = canUpdatePkg(pkg.entityType);
                const defaultPrice = formatPackageDefaultPrice(pkg.priceAmount, pkg.currency);
                const upcomingPreview = pkg.departures
                  .map((d) => ({ dep: d, parsed: parseDepartureDateParts(d.startDate, d.endDate) }))
                  .filter((item) => !item.parsed.dateObj || item.parsed.dateObj.getTime() >= todayMs)
                  .slice(0, 3);

                return (
                  <div key={`${pkg.entityType}:${pkg.id}`} className="dep-pkg-card">
                    <div className="dep-pkg-card-head">
                      <div style={{ minWidth: 0 }}>
                        <h3 className="dep-pkg-title">{pkg.title}</h3>
                        <div className="dep-pkg-meta">
                          <span className={`dep-kind-badge ${pkg.entityType}`}>
                            {pkg.entityType === 'trek' ? <Mountain size={11} /> : <Compass size={11} />}
                            {pkg.entityType === 'trek' ? 'Trek' : 'Tour'}
                          </span>
                          <span>{pkg.durationDays}d</span>
                          {defaultPrice && <span>· {defaultPrice}</span>}
                          {pkg.region?.name && <span>· {pkg.region.name}</span>}
                        </div>
                      </div>
                      <span className={`nht-status-pill nht-status-${pkg.status.toLowerCase()}`}>
                        {humanizeEnum(pkg.status)}
                      </span>
                    </div>

                    <div className="dep-pkg-stats-strip">
                      <span className={`dep-mini-stat ${pkg.stats.upcoming > 0 ? 'emerald' : 'amber'}`}>
                        {pkg.stats.upcoming} upcoming
                      </span>
                      <span className="dep-mini-stat">
                        {pkg.stats.total} / {MAX_DEPARTURES_PER_PACKAGE} total
                      </span>
                      {pkg.stats.guaranteed > 0 && (
                        <span className="dep-mini-stat blue">{pkg.stats.guaranteed} guaranteed</span>
                      )}
                      {pkg.stats.past > 0 && (
                        <span className="dep-mini-stat amber">{pkg.stats.past} past</span>
                      )}
                      <span className="dep-mini-stat">
                        Private: {pkg.privateDatesEnabled ? 'ON' : 'OFF'}
                      </span>
                    </div>

                    <div className="dep-pkg-next-list">
                      {upcomingPreview.length === 0 ? (
                        <div style={{ fontSize: '0.8rem', color: 'var(--nht-muted)' }}>
                          No upcoming group dates scheduled yet.
                        </div>
                      ) : (
                        upcomingPreview.map((item, idx) => (
                          <div key={idx} className="dep-pkg-next-item">
                            <span style={{ fontWeight: 500 }}>
                              {item.dep.startDate} – {item.dep.endDate}
                            </span>
                            <span className={`dep-status-pill tone-${getDepartureStatusTone(item.dep.status)}`}>
                              {item.dep.status || 'AVAILABLE'}
                            </span>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="dep-pkg-card-foot">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openManagePackage(pkg)}
                      >
                        <SlidersHorizontal size={14} />
                        <span>{pkgEditable ? 'Manage Schedule' : 'View Schedule'}</span>
                      </button>
                      {pkgEditable && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={pkg.stats.total >= MAX_DEPARTURES_PER_PACKAGE}
                          onClick={() => openAddModal(pkg, 'single')}
                        >
                          <Plus size={14} />
                          <span>Add Date</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ADD DEPARTURE MODAL (Single + Batch Generator) */}
      {addModalOpen && (
        <Modal
          title="Add Package Departures"
          maxWidth={680}
          onClose={() => !addSaving && setAddModalOpen(false)}
        >
          <div className="dep-modal-tabs">
            <button
              type="button"
              className={`dep-modal-tab${addTab === 'single' ? ' active' : ''}`}
              onClick={() => setAddTab('single')}
            >
              Single Departure
            </button>
            <button
              type="button"
              className={`dep-modal-tab${addTab === 'batch' ? ' active' : ''}`}
              onClick={() => setAddTab('batch')}
            >
              Generate Multiple Dates
            </button>
          </div>

          <form onSubmit={(e) => void handleSubmitAdd(e)}>
            <div className="form-field">
              <label htmlFor="dep-add-pkg">Package (Trek or Tour) *</label>
              <select
                id="dep-add-pkg"
                value={addPkgKey}
                onChange={(e) => handleAddPkgChange(e.target.value)}
                required
              >
                <option value="">Select a package…</option>
                {trekPackagesList.length > 0 && (
                  <optgroup label="Trekking Packages">
                    {trekPackagesList.map((p) => (
                      <option
                        key={`trek:${p.id}`}
                        value={`trek:${p.id}`}
                        disabled={p.stats.total >= MAX_DEPARTURES_PER_PACKAGE}
                      >
                        {p.title} ({p.durationDays}d · {p.stats.total}/{MAX_DEPARTURES_PER_PACKAGE} dates)
                      </option>
                    ))}
                  </optgroup>
                )}
                {tourPackagesList.length > 0 && (
                  <optgroup label="Tour Packages">
                    {tourPackagesList.map((p) => (
                      <option
                        key={`tour:${p.id}`}
                        value={`tour:${p.id}`}
                        disabled={p.stats.total >= MAX_DEPARTURES_PER_PACKAGE}
                      >
                        {p.title} ({p.durationDays}d · {p.stats.total}/{MAX_DEPARTURES_PER_PACKAGE} dates)
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            {addTab === 'single' ? (
              <>
                <div className="form-field">
                  <label htmlFor="dep-add-iso">
                    Quick Pick Start Date
                    {selectedPkgForAdd && (
                      <span style={{ fontWeight: 500, color: 'var(--nht-muted)', marginLeft: 8 }}>
                        Auto-fills {selectedPkgForAdd.durationDays}-day range
                      </span>
                    )}
                  </label>
                  <input
                    id="dep-add-iso"
                    type="date"
                    value={addStartIso}
                    onChange={(e) => handleAddIsoDateChange(e.target.value)}
                  />
                </div>

                <div className="dep-form-grid-2">
                  <div className="form-field">
                    <label htmlFor="dep-add-start">Start Date *</label>
                    <input
                      id="dep-add-start"
                      value={addStartDate}
                      onChange={(e) => setAddStartDate(e.target.value)}
                      placeholder="e.g. Oct 5"
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="dep-add-end">End Date *</label>
                    <input
                      id="dep-add-end"
                      value={addEndDate}
                      onChange={(e) => setAddEndDate(e.target.value)}
                      placeholder="e.g. Oct 18, 2026"
                      required
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="dep-form-grid-3">
                  <div className="form-field">
                    <label htmlFor="dep-batch-start">First Start Date *</label>
                    <input
                      id="dep-batch-start"
                      type="date"
                      value={addStartIso}
                      onChange={(e) => handleAddIsoDateChange(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="dep-batch-cadence">Repeat Cadence</label>
                    <select
                      id="dep-batch-cadence"
                      value={batchCadence}
                      onChange={(e) => setBatchCadence(e.target.value as ScheduleCadence)}
                    >
                      <option value="weekly">Every Week (+7d)</option>
                      <option value="biweekly">Every 2 Weeks (+14d)</option>
                      <option value="twice_monthly">1st &amp; 15th of Month</option>
                      <option value="monthly">Monthly (Same Day)</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label htmlFor="dep-batch-count">Number of Dates</label>
                    <input
                      id="dep-batch-count"
                      type="number"
                      min={1}
                      max={selectedPkgForAdd ? Math.max(1, MAX_DEPARTURES_PER_PACKAGE - selectedPkgForAdd.stats.total) : 20}
                      value={batchCount}
                      onChange={(e) => setBatchCount(Math.max(1, Math.min(MAX_DEPARTURES_PER_PACKAGE, Number(e.target.value) || 1)))}
                    />
                  </div>
                </div>
              </>
            )}

            <div className="dep-form-grid-3">
              <div className="form-field">
                <label htmlFor="dep-add-status">Status Pill</label>
                <input
                  id="dep-add-status"
                  list="dep-status-presets-global"
                  value={addStatus}
                  onChange={(e) => setAddStatus(e.target.value)}
                  placeholder="AVAILABLE"
                />
              </div>
              <div className="form-field">
                <label htmlFor="dep-add-spots">Spots / Note</label>
                <input
                  id="dep-add-spots"
                  value={addSpotsLeft}
                  onChange={(e) => setAddSpotsLeft(e.target.value)}
                  placeholder="e.g. 6 spots left"
                />
              </div>
              <div className="form-field">
                <label htmlFor="dep-add-price">Price (pp)</label>
                <input
                  id="dep-add-price"
                  value={addPrice}
                  onChange={(e) => setAddPrice(e.target.value)}
                  placeholder="$1,290"
                />
              </div>
            </div>

            {addTab === 'batch' && selectedPkgForAdd && (
              <div className="form-field">
                <label>Preview ({batchPreview.length} dates to add)</label>
                <div className="dep-preview-box">
                  {batchPreview.length === 0 ? (
                    <span style={{ fontSize: '0.82rem', color: 'var(--nht-muted)' }}>
                      Choose a package with available slots and a valid start date.
                    </span>
                  ) : (
                    batchPreview.map((item, idx) => (
                      <div key={idx} className="dep-preview-row">
                        <span style={{ fontWeight: 600 }}>
                          {formatDepartureRange(item.startDate, item.endDate, selectedPkgForAdd.durationDays)}
                        </span>
                        <span className={`dep-status-pill tone-${getDepartureStatusTone(item.status)}`}>
                          {item.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            <div className="cms-modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={addSaving}
                onClick={() => setAddModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={addSaving || !selectedPkgForAdd}>
                {addSaving
                  ? 'Saving…'
                  : addTab === 'batch'
                    ? `Add ${batchPreview.length} Departure${batchPreview.length === 1 ? '' : 's'}`
                    : 'Add Departure'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* EDIT SINGLE DEPARTURE MODAL */}
      {editingRow && (
        <Modal
          title={`Edit Departure — ${editingRow.pkg.title}`}
          maxWidth={560}
          onClose={() => !editSaving && setEditingRow(null)}
        >
          <form onSubmit={(e) => void handleSaveSingleEdit(e)}>
            <div className="form-field">
              <label htmlFor="dep-edit-iso">
                Pick Start Date
                <span style={{ fontWeight: 500, color: 'var(--nht-muted)', marginLeft: 8 }}>
                  ({editingRow.pkg.durationDays}-day trip)
                </span>
              </label>
              <input
                id="dep-edit-iso"
                type="date"
                value={editStartIso}
                onChange={(e) => {
                  setEditStartIso(e.target.value);
                  const dt = parseIsoDateInput(e.target.value);
                  if (dt) {
                    setEditStartDate(formatShortMonthDay(dt));
                    setEditEndDate(computeEndDateFromStart(dt, editingRow.pkg.durationDays));
                  }
                }}
              />
            </div>

            <div className="dep-form-grid-2">
              <div className="form-field">
                <label htmlFor="dep-edit-start">Start Date *</label>
                <input
                  id="dep-edit-start"
                  value={editStartDate}
                  onChange={(e) => setEditStartDate(e.target.value)}
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="dep-edit-end" style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>End Date *</span>
                  {(() => {
                    const parsed = parseDepartureDateParts(editStartDate, editEndDate);
                    if (!parsed.dateObj) return null;
                    return (
                      <button
                        type="button"
                        className="dep-autofill-link"
                        onClick={() =>
                          setEditEndDate(computeEndDateFromStart(parsed.dateObj!, editingRow.pkg.durationDays))
                        }
                      >
                        Auto +{Math.max(0, editingRow.pkg.durationDays - 1)}d
                      </button>
                    );
                  })()}
                </label>
                <input
                  id="dep-edit-end"
                  value={editEndDate}
                  onChange={(e) => setEditEndDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="dep-form-grid-3">
              <div className="form-field">
                <label htmlFor="dep-edit-status">Status Pill</label>
                <input
                  id="dep-edit-status"
                  list="dep-status-presets-global"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="dep-edit-spots">Spots / Note</label>
                <input
                  id="dep-edit-spots"
                  value={editSpotsLeft}
                  onChange={(e) => setEditSpotsLeft(e.target.value)}
                  placeholder="Available"
                />
              </div>
              <div className="form-field">
                <label htmlFor="dep-edit-price">Price (pp)</label>
                <input
                  id="dep-edit-price"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  placeholder={editingRow.defaultPrice || '$1,290'}
                />
              </div>
            </div>

            <div className="cms-modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={editSaving}
                onClick={() => setEditingRow(null)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={editSaving}>
                {editSaving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* MANAGE FULL PACKAGE DEPARTURES MODAL */}
      {managingPkg && (() => {
        const editable = canUpdatePkg(managingPkg.entityType);
        const defaultPrice = formatPackageDefaultPrice(managingPkg.priceAmount, managingPkg.currency);
        const pastCount = pkgDraftDeps.filter((d) => {
          const dt = parseDepartureDateParts(d.startDate, d.endDate).dateObj;
          return Boolean(dt && dt.getTime() < todayMs);
        }).length;

        return (
          <Modal
            title={`${managingPkg.title} — Schedule (${pkgDraftDeps.length}/${MAX_DEPARTURES_PER_PACKAGE})`}
            maxWidth={960}
            onClose={() => !pkgSaving && setManagingPkg(null)}
          >
            <form onSubmit={(e) => void handleSaveManagePackage(e)}>
              {editable && (
                <div className="dep-editor-toolbar">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <input
                      type="date"
                      value={pkgQuickIso}
                      onChange={(e) => setPkgQuickIso(e.target.value)}
                      style={{ height: 32, padding: '0 8px', borderRadius: 7, border: '1px solid var(--nht-border)' }}
                    />
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={pkgDraftDeps.length >= MAX_DEPARTURES_PER_PACKAGE}
                      onClick={handlePkgQuickAdd}
                    >
                      <Plus size={14} />
                      <span>Add {managingPkg.durationDays}d Date</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={pkgDraftDeps.length >= MAX_DEPARTURES_PER_PACKAGE}
                      onClick={() =>
                        setPkgDraftDeps([
                          ...pkgDraftDeps,
                          {
                            startDate: '',
                            endDate: '',
                            status: 'AVAILABLE',
                            spotsLeft: 'Available',
                            price: defaultPrice,
                          },
                        ])
                      }
                    >
                      + Blank Row
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    {pastCount > 0 && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={handlePkgRollPast}>
                        <RotateCcw size={13} />
                        <span>Roll {pastCount} Past Forward</span>
                      </button>
                    )}
                    {pkgDraftDeps.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setPkgDraftDeps((prev) => sortDeparturesChronologically(prev))}
                      >
                        Sort by Date
                      </button>
                    )}
                  </div>
                </div>
              )}

              {pkgDraftDeps.length === 0 ? (
                <div className="nht-empty-state" style={{ padding: '24px 12px' }}>
                  <h3>No group departures yet</h3>
                  <p style={{ margin: 0 }}>
                    {editable
                      ? 'Pick a start date above or click “Add Date” to build the departure schedule.'
                      : 'This package currently has no scheduled group departures.'}
                  </p>
                </div>
              ) : (
                <div className="dep-editor-rows">
                  {pkgDraftDeps.map((dep, idx) => {
                    const parsed = parseDepartureDateParts(dep.startDate, dep.endDate);
                    const isPast = Boolean(parsed.dateObj && parsed.dateObj.getTime() < todayMs);
                    return (
                      <div key={idx} className="dep-editor-row">
                        <div className={`dep-cal-leaf${isPast ? ' is-past' : ''}`}>
                          <div className="dep-cal-leaf-month">{parsed.monthAbbr}</div>
                          <div className="dep-cal-leaf-day">{parsed.dayNum}</div>
                        </div>

                        <div className="dep-editor-fields">
                          <div className="dep-editor-field">
                            <label>Start Date *</label>
                            <input
                              disabled={!editable}
                              value={dep.startDate}
                              placeholder="Oct 5"
                              onChange={(e) =>
                                setPkgDraftDeps((prev) =>
                                  prev.map((d, i) => (i === idx ? { ...d, startDate: e.target.value } : d))
                                )
                              }
                            />
                          </div>
                          <div className="dep-editor-field">
                            <label>
                              <span>End Date *</span>
                              {editable && parsed.dateObj && (
                                <button
                                  type="button"
                                  className="dep-autofill-link"
                                  onClick={() =>
                                    setPkgDraftDeps((prev) =>
                                      prev.map((d, i) =>
                                        i === idx
                                          ? {
                                              ...d,
                                              endDate: computeEndDateFromStart(
                                                parsed.dateObj!,
                                                managingPkg.durationDays
                                              ),
                                            }
                                          : d
                                      )
                                    )
                                  }
                                >
                                  +{Math.max(0, managingPkg.durationDays - 1)}d
                                </button>
                              )}
                            </label>
                            <input
                              disabled={!editable}
                              value={dep.endDate}
                              placeholder="Oct 18, 2026"
                              onChange={(e) =>
                                setPkgDraftDeps((prev) =>
                                  prev.map((d, i) => (i === idx ? { ...d, endDate: e.target.value } : d))
                                )
                              }
                            />
                          </div>
                          <div className="dep-editor-field">
                            <label>Status</label>
                            <input
                              disabled={!editable}
                              list="dep-status-presets-global"
                              value={dep.status}
                              placeholder="AVAILABLE"
                              onChange={(e) =>
                                setPkgDraftDeps((prev) =>
                                  prev.map((d, i) => (i === idx ? { ...d, status: e.target.value } : d))
                                )
                              }
                            />
                          </div>
                          <div className="dep-editor-field">
                            <label>Spots / Note</label>
                            <input
                              disabled={!editable}
                              value={dep.spotsLeft}
                              placeholder="Available"
                              onChange={(e) =>
                                setPkgDraftDeps((prev) =>
                                  prev.map((d, i) => (i === idx ? { ...d, spotsLeft: e.target.value } : d))
                                )
                              }
                            />
                          </div>
                          <div className="dep-editor-field">
                            <label>Price</label>
                            <input
                              disabled={!editable}
                              value={dep.price}
                              placeholder={defaultPrice || '$1,290'}
                              onChange={(e) =>
                                setPkgDraftDeps((prev) =>
                                  prev.map((d, i) => (i === idx ? { ...d, price: e.target.value } : d))
                                )
                              }
                            />
                          </div>
                        </div>

                        {editable && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ color: 'var(--nht-danger)' }}
                            onClick={() => setPkgDraftDeps((prev) => prev.filter((_, i) => i !== idx))}
                            title="Remove row"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="dep-private-box">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    disabled={!editable}
                    checked={pkgDraftPrivateEnabled}
                    onChange={(e) => setPkgDraftPrivateEnabled(e.target.checked)}
                  />
                  <span>Enable Private Date Picker Tab on live page</span>
                </label>
                <div style={{ flex: 1, minWidth: 240 }}>
                  <input
                    disabled={!editable}
                    value={pkgDraftPrivateNote}
                    onChange={(e) => setPkgDraftPrivateNote(e.target.value)}
                    placeholder="Private departure note (e.g. Available year-round for solo & private groups)"
                    style={{
                      width: '100%',
                      height: 34,
                      padding: '0 10px',
                      borderRadius: 7,
                      border: '1px solid var(--nht-border)',
                      fontSize: '0.84rem',
                    }}
                  />
                </div>
              </div>

              <div className="cms-modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={pkgSaving}
                  onClick={() => setManagingPkg(null)}
                >
                  {editable ? 'Cancel' : 'Close'}
                </button>
                {editable && (
                  <button type="submit" className="btn btn-primary" disabled={pkgSaving}>
                    {pkgSaving ? 'Saving & Syncing…' : 'Save Package Schedule'}
                  </button>
                )}
              </div>
            </form>
          </Modal>
        );
      })()}

      {/* CONFIRM DELETE SINGLE */}
      {deletingRow && (
        <ConfirmDialog
          title="Remove Departure Date"
          description={`Remove "${deletingRow.dep.startDate} – ${deletingRow.dep.endDate}" from ${deletingRow.pkg.title}? The live website calendar will update automatically.`}
          confirmLabel="Remove Departure"
          danger
          busy={deleteBusy}
          onConfirm={() => void handleConfirmDeleteSingle()}
          onCancel={() => setDeletingRow(null)}
        />
      )}

      {/* CONFIRM BULK DELETE */}
      {bulkDeleteConfirmOpen && (
        <ConfirmDialog
          title={`Delete ${selectedKeys.size} Selected Departure${selectedKeys.size === 1 ? '' : 's'}?`}
          description="This will remove the selected group departure rows from their packages and sync the live website pages."
          confirmLabel="Delete Selected"
          danger
          busy={bulkBusy}
          onConfirm={() => void handleBulkDeleteConfirm()}
          onCancel={() => setBulkDeleteConfirmOpen(false)}
        />
      )}

      {/* CONFIRM ROLL ALL PAST FORWARD */}
      {rollPastConfirmOpen && (
        <ConfirmDialog
          title="Roll All Past Departures Forward?"
          description="Every past departure date across your editable trek and tour packages will be advanced to the next upcoming year and sorted chronologically."
          confirmLabel="Roll Past Dates Forward"
          busy={rollingPast}
          onConfirm={() => void handleRollAllPastConfirm()}
          onCancel={() => setRollPastConfirmOpen(false)}
        />
      )}

      {/* BULK GENERATE SCHEDULE ACROSS PACKAGES MODAL */}
      {bulkSchedOpen && (
        <Modal
          title="Bulk Generate Package Schedules"
          maxWidth={680}
          onClose={() => !bulkSchedRunning && setBulkSchedOpen(false)}
        >
          <form onSubmit={(e) => void handleRunBulkSchedule(e)}>
            <div className="dep-form-grid-2">
              <div className="form-field">
                <label htmlFor="dep-bulk-scope">Target Packages</label>
                <select
                  id="dep-bulk-scope"
                  value={bulkSchedScope}
                  disabled={bulkSchedRunning}
                  onChange={(e) =>
                    setBulkSchedScope(e.target.value as 'published_all' | 'all' | 'published_trek' | 'published_tour')
                  }
                >
                  <option value="published_all">All Published Trek &amp; Tour Packages</option>
                  <option value="all">All Editable Packages (Any Status)</option>
                  <option value="published_trek">Published Trekking Packages Only</option>
                  <option value="published_tour">Published Tour Packages Only</option>
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="dep-bulk-mode">Existing Departures</label>
                <select
                  id="dep-bulk-mode"
                  value={bulkSchedMode}
                  disabled={bulkSchedRunning}
                  onChange={(e) => setBulkSchedMode(e.target.value as 'replace' | 'append')}
                >
                  <option value="replace">Replace existing departures (clean schedule)</option>
                  <option value="append">Append to existing departures</option>
                </select>
              </div>
            </div>

            <div className="dep-form-grid-3">
              <div className="form-field">
                <label htmlFor="dep-bulk-month">Start Month</label>
                <select
                  id="dep-bulk-month"
                  value={bulkSchedMonth}
                  disabled={bulkSchedRunning}
                  onChange={(e) => setBulkSchedMonth(Number(e.target.value))}
                >
                  {DEPARTURE_MONTH_SHORT.map((label, idx) => (
                    <option key={label} value={idx}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="dep-bulk-year">Start Year</label>
                <input
                  id="dep-bulk-year"
                  type="number"
                  min={2025}
                  max={2035}
                  value={bulkSchedYear}
                  disabled={bulkSchedRunning}
                  onChange={(e) => setBulkSchedYear(Number(e.target.value) || new Date().getFullYear())}
                />
              </div>
              <div className="form-field">
                <label htmlFor="dep-bulk-months">Months to Schedule</label>
                <input
                  id="dep-bulk-months"
                  type="number"
                  min={1}
                  max={15}
                  value={bulkSchedMonths}
                  disabled={bulkSchedRunning}
                  onChange={(e) => setBulkSchedMonths(Math.max(1, Math.min(15, Number(e.target.value) || 12)))}
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="dep-bulk-pattern">Monthly Cadence</label>
              <select
                id="dep-bulk-pattern"
                value={bulkSchedPattern}
                disabled={bulkSchedRunning}
                onChange={(e) => setBulkSchedPattern(e.target.value as MonthlySchedulePattern)}
              >
                <option value="weekly_4_4_11_18_25">4 per month — 1 week apart (4th, 11th, 18th, 25th)</option>
                <option value="weekly_4_1_8_15_22">4 per month — 1 week apart (1st, 8th, 15th, 22nd)</option>
                <option value="twice_monthly">2 per month (1st &amp; 15th)</option>
                <option value="monthly_1">1 per month (1st of month)</option>
              </select>
            </div>

            <div className="dep-form-grid-2">
              <div className="form-field">
                <label htmlFor="dep-bulk-status">Default Status Pill</label>
                <input
                  id="dep-bulk-status"
                  list="dep-status-presets-global"
                  value={bulkSchedStatus}
                  disabled={bulkSchedRunning}
                  onChange={(e) => setBulkSchedStatus(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="dep-bulk-spots">Default Spots / Note</label>
                <input
                  id="dep-bulk-spots"
                  value={bulkSchedSpots}
                  disabled={bulkSchedRunning}
                  onChange={(e) => setBulkSchedSpots(e.target.value)}
                />
              </div>
            </div>

            <div
              style={{
                background: 'var(--nht-bg-subtle, #f8fafc)',
                border: '1px solid var(--nht-border)',
                borderRadius: 10,
                padding: '12px 14px',
                fontSize: '0.84rem',
                marginBottom: 14,
              }}
            >
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                Schedule Preview: {bulkSchedTargetPackages.length} packages × {bulkSchedSampleDates.length} dates ={' '}
                {(bulkSchedTargetPackages.length * bulkSchedSampleDates.length).toLocaleString()} departures
              </div>
              <div style={{ color: 'var(--nht-muted)' }}>
                Treks: {bulkSchedTargetPackages.filter((p) => p.entityType === 'trek').length} · Tours:{' '}
                {bulkSchedTargetPackages.filter((p) => p.entityType === 'tour').length} · Uses each package&apos;s
                duration &amp; default price · Range:{' '}
                {bulkSchedSampleDates.length > 0
                  ? `${bulkSchedSampleDates[0].startDate} → ${bulkSchedSampleDates[bulkSchedSampleDates.length - 1].startDate}`
                  : 'None'}
              </div>
              {bulkSchedMode === 'replace' && (
                <div style={{ color: '#b45309', marginTop: 6, fontWeight: 500 }}>
                  Replaces existing group departures on all {bulkSchedTargetPackages.length} matching packages (private
                  date settings are preserved).
                </div>
              )}
            </div>

            {bulkSchedProgress && (
              <div
                style={{
                  border: '1px solid var(--nht-border)',
                  borderRadius: 10,
                  padding: '12px 14px',
                  marginBottom: 14,
                  fontSize: '0.84rem',
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: 6 }}>
                  {bulkSchedRunning
                    ? `Updating ${bulkSchedProgress.done + 1} / ${bulkSchedProgress.total}: ${bulkSchedProgress.currentTitle}…`
                    : `Completed: ${bulkSchedProgress.succeeded} / ${bulkSchedProgress.total} packages updated`}
                </div>
                <div
                  style={{
                    height: 8,
                    background: '#e2e8f0',
                    borderRadius: 999,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${Math.round((bulkSchedProgress.done / Math.max(1, bulkSchedProgress.total)) * 100)}%`,
                      height: '100%',
                      background: bulkSchedProgress.failed.length > 0 ? '#d97706' : '#059669',
                      transition: 'width 0.15s ease',
                    }}
                  />
                </div>
                {bulkSchedProgress.failed.length > 0 && (
                  <div style={{ marginTop: 8, color: 'var(--nht-danger)', maxHeight: 120, overflowY: 'auto' }}>
                    {bulkSchedProgress.failed.map((f, idx) => (
                      <div key={idx}>
                        • {f.title}: {f.message}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="cms-modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={bulkSchedRunning}
                onClick={() => setBulkSchedOpen(false)}
              >
                {bulkSchedProgress && !bulkSchedRunning ? 'Close' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={bulkSchedRunning || bulkSchedTargetPackages.length === 0 || bulkSchedSampleDates.length === 0}
              >
                {bulkSchedRunning
                  ? `Generating (${bulkSchedProgress?.done ?? 0}/${bulkSchedTargetPackages.length})…`
                  : `Apply to ${bulkSchedTargetPackages.length} Packages`}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
