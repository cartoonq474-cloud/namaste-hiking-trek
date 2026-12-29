import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  MapPin,
  Megaphone,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useToast } from '../components/ui/ToastContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { formatApiError, formatRelativeTime } from '../lib/errorFormat';

interface SettingFieldOption {
  value: string;
  label: string;
}

interface SettingFieldDef {
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'url' | 'textarea' | 'boolean' | 'select';
  placeholder?: string;
  helpText?: string;
  options?: SettingFieldOption[];
  defaultValue?: string | boolean;
  required?: boolean;
  fullWidth?: boolean;
}

interface SettingSchemaDef {
  key: string;
  label: string;
  group: string;
  groupLabel: string;
  icon?: 'contact' | 'brand' | 'social' | 'booking' | 'announcement';
  description: string;
  isPublicDefault: boolean;
  legacyAliasOf?: string;
  fields: SettingFieldDef[];
}

interface SettingRow {
  id: string;
  key: string;
  group: string;
  isPublic: boolean;
  valueJson: unknown;
  updatedAt?: string;
  updatedBy?: { id: string; fullName: string; email: string } | null;
}

const OFFICIAL_NHT_DEFAULTS: Record<string, Record<string, string | boolean>> = {
  'brand.contact': {
    email: 'info@namastehikingtrek.com',
    secondaryEmail: 'namastehikingtrek@outlook.com',
    phone: '+977 984-9009919',
    whatsapp: '+9779849009919',
    emergencyPhone: '+977 984-9009919',
    officeHours: 'Sun – Fri, 9:00 AM – 7:00 PM NPT',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Ekata+Basti+Marg+Nayabazar+Kathmandu+44600+Nepal',
    address: 'Ekata Basti Marg, Nayabazar (Ward-16), Kathmandu 44600, Bagmati Province, Nepal',
  },
  'brand.identity': {
    companyName: 'Namaste Hiking Trek',
    tagline: 'Best Trekking Company in Nepal',
    websiteUrl: 'https://www.namastehikingtrek.com',
    establishedYear: '2016',
    licenseNumber: 'DoT License 3556/083/84 · OCR Reg. 391349/82/83 · PAN 623606649',
    accreditations: 'TAAN, NMA, NTB, NATHM, HRA • TripAdvisor Best of the Best 2024 & 2025',
    footerAbout:
      'More than a destination. Discover the people, places and moments that make a Himalayan journey unforgettable.',
  },
  'brand.social': {
    facebook: 'https://www.facebook.com/profile.php?id=61567404111243',
    instagram: 'https://www.instagram.com/namastehikingtrek',
    youtube: 'https://www.youtube.com/@namastehikingtrek',
    x: 'https://x.com/namastehiking',
    linkedin: 'https://www.linkedin.com/company/namaste-hiking-trek',
    pinterest: 'https://www.pinterest.com/namastehikingtrek',
    tripadvisor:
      'https://www.tripadvisor.com/Attraction_Review-g293890-d11885776-Reviews-Nepal_Intrepid_Treks-Kathmandu_Kathmandu_Valley_Bagmati_Zone_Central_Region.html',
    googleReviews: 'https://share.google/ybz3bWUMXRhirCxem',
    trustpilot: 'https://www.trustpilot.com/review/heavenhimalaya.com',
  },
  'booking.defaults': {
    defaultCurrency: 'USD',
    responseTimeText: 'Replies within 4 hours (under 15 mins on WhatsApp)',
    notificationEmail: 'info@namastehikingtrek.com',
    depositPolicy:
      '20% deposit for standard treks (30% for restricted areas & peak climbing); balance payable upon arrival in Kathmandu',
    bookingNotice:
      'No online payment is charged when submitting an inquiry. Our Kathmandu team replies within 4 hours with a tailored itinerary and transparent quote.',
    acceptingBookings: true,
    enableWhatsappWidget: true,
  },
  'site.announcement': {
    enabled: false,
    seasonalMode: 'festive',
    message: 'Autumn 2026 & Spring 2027 Himalayan Departures Now Open — Complimentary Kathmandu Airport Pickup Included!',
    ctaLabel: 'Explore All Treks',
    ctaUrl: '/nepal-trekking-packages',
  },
};

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function hydrateSchemaDraft(def: SettingSchemaDef, row?: SettingRow): Record<string, unknown> {
  const stored = asRecord(row?.valueJson);
  const result: Record<string, unknown> = { ...stored };

  for (const field of def.fields) {
    if (result[field.name] === undefined || result[field.name] === null) {
      if (field.type === 'boolean') {
        result[field.name] = typeof field.defaultValue === 'boolean' ? field.defaultValue : false;
      } else if (field.type === 'select') {
        result[field.name] = typeof field.defaultValue === 'string' ? field.defaultValue : field.options?.[0]?.value || '';
      } else {
        result[field.name] = '';
      }
    }
  }

  // Smoothly migrate legacy seeded `location` field into `address` if `address` is blank
  if (def.key === 'brand.contact' && !String(result.address || '').trim() && typeof stored.location === 'string' && stored.location.trim()) {
    result.address = stored.location;
  }

  return result;
}

function isFieldFilled(field: SettingFieldDef, value: unknown): boolean {
  if (field.type === 'boolean') return typeof value === 'boolean';
  return String(value ?? '').trim().length > 0;
}

function normalizeWhatsappDigits(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(field: SettingFieldDef, value: unknown): string | null {
  if (field.type === 'boolean') return null;
  const str = String(value ?? '').trim();

  if (field.required && !str) {
    return `${field.label} is required.`;
  }
  if (!str) return null;

  if (field.type === 'email' && !EMAIL_REGEX.test(str)) {
    return 'Please enter a valid email address (e.g. info@namastehikingtrek.com).';
  }
  if (field.type === 'url') {
    try {
      const parsed = new URL(str);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return 'URL must start with https:// or http://.';
      }
    } catch {
      return 'Please enter a full URL starting with https://.';
    }
  }
  if (field.name === 'whatsapp') {
    const digits = normalizeWhatsappDigits(str);
    if (digits.length < 7 || digits.length > 16) {
      return 'Include country code and 7–16 digits (e.g. +9779849009919).';
    }
  }
  return null;
}

function validateSchemaDraft(def: SettingSchemaDef, vals: Record<string, unknown>): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of def.fields) {
    const msg = validateField(field, vals[field.name]);
    if (msg) errors[field.name] = msg;
  }
  return errors;
}

function areSchemaDraftsEqual(def: SettingSchemaDef, a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  for (const field of def.fields) {
    const va = a[field.name];
    const vb = b[field.name];
    if (field.type === 'boolean') {
      if (Boolean(va) !== Boolean(vb)) return false;
    } else if (String(va ?? '') !== String(vb ?? '')) {
      return false;
    }
  }
  return true;
}

function getGroupIcon(groupLabel: string, schemasInGroup: SettingSchemaDef[]) {
  const firstIcon = schemasInGroup[0]?.icon;
  if (firstIcon === 'contact' || groupLabel.toLowerCase().includes('contact')) return Phone;
  if (firstIcon === 'brand' || groupLabel.toLowerCase().includes('brand')) return Building2;
  if (firstIcon === 'social') return Share2;
  if (firstIcon === 'booking' || groupLabel.toLowerCase().includes('booking')) return CalendarCheck;
  if (firstIcon === 'announcement' || groupLabel.toLowerCase().includes('banner')) return Megaphone;
  return Globe;
}

function getCardIcon(def: SettingSchemaDef) {
  switch (def.icon) {
    case 'contact':
      return Phone;
    case 'brand':
      return Building2;
    case 'social':
      return Share2;
    case 'booking':
      return CalendarCheck;
    case 'announcement':
      return Megaphone;
    default:
      return Globe;
  }
}

export function SettingsPage() {
  const { user, hasPermission } = useAuth();
  const toast = useToast();
  const canManage = hasPermission('settings:manage');
  const isSuperAdmin = Boolean(user?.roles.includes('super_admin'));

  const [schemas, setSchemas] = useState<SettingSchemaDef[]>([]);
  const [settings, setSettings] = useState<SettingRow[]>([]);
  const [activeGroup, setActiveGroup] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [savingAll, setSavingAll] = useState(false);

  // Search across all structured settings
  const [searchQuery, setSearchQuery] = useState('');

  // Editable form drafts vs saved baselines keyed by setting key
  const [drafts, setDrafts] = useState<Record<string, Record<string, unknown>>>({});
  const [baselines, setBaselines] = useState<Record<string, Record<string, unknown>>>({});
  const [publicDrafts, setPublicDrafts] = useState<Record<string, boolean>>({});
  const [publicBaselines, setPublicBaselines] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Super-admin Advanced tab state
  const [rawSearch, setRawSearch] = useState('');
  const [rawVisibilityFilter, setRawVisibilityFilter] = useState<'all' | 'public' | 'private'>('all');
  const [editingRaw, setEditingRaw] = useState<{
    isNew?: boolean;
    key: string;
    group: string;
    isPublic: boolean;
    valueText: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SettingRow | null>(null);
  const [deletingKey, setDeletingKey] = useState(false);

  const loadAll = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const [schemaRes, settingsRes] = await Promise.all([
        apiRequest<SettingSchemaDef[]>('/api/v1/admin/settings/schema'),
        apiRequest<SettingRow[]>('/api/v1/admin/settings'),
      ]);
      const schemaList = schemaRes.data || [];
      const rowList = settingsRes.data || [];
      setSchemas(schemaList);
      setSettings(rowList);

      const nextDrafts: Record<string, Record<string, unknown>> = {};
      const nextBaselines: Record<string, Record<string, unknown>> = {};
      const nextPubDrafts: Record<string, boolean> = {};
      const nextPubBaselines: Record<string, boolean> = {};

      for (const def of schemaList) {
        const match = rowList.find((r) => r.key === def.key);
        const hydrated = hydrateSchemaDraft(def, match);
        nextDrafts[def.key] = { ...hydrated };
        nextBaselines[def.key] = { ...hydrated };
        const pub = match ? match.isPublic : def.isPublicDefault;
        nextPubDrafts[def.key] = pub;
        nextPubBaselines[def.key] = pub;
      }

      setDrafts(nextDrafts);
      setBaselines(nextBaselines);
      setPublicDrafts(nextPubDrafts);
      setPublicBaselines(nextPubBaselines);

      const primarySchemas = schemaList.filter((s) => !s.legacyAliasOf);
      const firstGroup = primarySchemas[0]?.groupLabel || schemaList[0]?.groupLabel || '';
      setActiveGroup((prev) => prev || firstGroup);
    } catch (err) {
      setError(formatApiError(err, 'Could not load business settings.').message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAll(false);
  }, [loadAll]);

  // Filter out legacy duplicate alias schemas from the main structured UI (still editable in Advanced if present)
  const primarySchemas = useMemo(() => {
    return schemas.filter((s) => {
      if (!s.legacyAliasOf) return true;
      // Only show legacy alias card if it exists in DB AND its canonical setting does NOT exist yet
      const hasLegacyRow = settings.some((r) => r.key === s.key);
      const hasCanonicalRow = settings.some((r) => r.key === s.legacyAliasOf);
      return hasLegacyRow && !hasCanonicalRow;
    });
  }, [schemas, settings]);

  const groups = useMemo(() => {
    const map = new Map<string, SettingSchemaDef[]>();
    for (const s of primarySchemas) {
      const list = map.get(s.groupLabel) || [];
      list.push(s);
      map.set(s.groupLabel, list);
    }
    return Array.from(map.entries());
  }, [primarySchemas]);

  const settingsByKey = useMemo(() => {
    const map = new Map<string, SettingRow>();
    for (const row of settings) map.set(row.key, row);
    return map;
  }, [settings]);

  const isKeyDirty = useCallback(
    (def: SettingSchemaDef): boolean => {
      const d = drafts[def.key] || {};
      const b = baselines[def.key] || {};
      const pubChanged = (publicDrafts[def.key] ?? def.isPublicDefault) !== (publicBaselines[def.key] ?? def.isPublicDefault);
      return pubChanged || !areSchemaDraftsEqual(def, d, b);
    },
    [drafts, baselines, publicDrafts, publicBaselines]
  );

  const dirtySchemas = useMemo(
    () => primarySchemas.filter((def) => isKeyDirty(def)),
    [primarySchemas, isKeyDirty]
  );

  const validationByKey = useMemo(() => {
    const map: Record<string, Record<string, string>> = {};
    for (const def of primarySchemas) {
      map[def.key] = validateSchemaDraft(def, drafts[def.key] || {});
    }
    return map;
  }, [primarySchemas, drafts]);

  // Warn before browser refresh/close if unsaved edits exist
  useEffect(() => {
    if (dirtySchemas.length === 0) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dirtySchemas.length]);

  // Overall configuration progress across core primary schemas
  const completeness = useMemo(() => {
    let totalCore = 0;
    let filledCore = 0;
    for (const def of primarySchemas) {
      if (def.key === 'site.announcement') continue; // Announcement is optional
      const vals = drafts[def.key] || {};
      for (const field of def.fields) {
        if (field.type === 'boolean') continue;
        totalCore += 1;
        if (isFieldFilled(field, vals[field.name])) filledCore += 1;
      }
    }
    const pct = totalCore > 0 ? Math.round((filledCore / totalCore) * 100) : 100;
    return { totalCore, filledCore, pct };
  }, [primarySchemas, drafts]);

  function updateField(key: string, fieldName: string, value: unknown) {
    setDrafts((prev) => ({
      ...prev,
      [key]: { ...(prev[key] || {}), [fieldName]: value },
    }));
  }

  function resetCard(def: SettingSchemaDef) {
    setDrafts((prev) => ({
      ...prev,
      [def.key]: { ...(baselines[def.key] || {}) },
    }));
    setPublicDrafts((prev) => ({
      ...prev,
      [def.key]: publicBaselines[def.key] ?? def.isPublicDefault,
    }));
    toast.info(`Reverted unsaved changes in ${def.label}.`);
  }

  function discardAllChanges() {
    const restored: Record<string, Record<string, unknown>> = {};
    for (const key of Object.keys(baselines)) {
      restored[key] = { ...baselines[key] };
    }
    setDrafts(restored);
    setPublicDrafts({ ...publicBaselines });
    toast.info('Discarded all unsaved changes.');
  }

  function applyOfficialDefaults(def: SettingSchemaDef) {
    const preset = OFFICIAL_NHT_DEFAULTS[def.key];
    if (!preset) return;
    const current = drafts[def.key] || {};
    let filledCount = 0;
    const next: Record<string, unknown> = { ...current };

    for (const field of def.fields) {
      if (preset[field.name] === undefined) continue;
      if (field.type === 'boolean') {
        if (current[field.name] === undefined) {
          next[field.name] = preset[field.name];
          filledCount += 1;
        }
      } else if (!String(current[field.name] ?? '').trim()) {
        next[field.name] = preset[field.name];
        filledCount += 1;
      }
    }

    if (filledCount === 0) {
      toast.info(`${def.label} already has values filled in.`);
      return;
    }

    setDrafts((prev) => ({ ...prev, [def.key]: next }));
    toast.success(`Filled ${filledCount} official Namaste Hiking Trek field${filledCount === 1 ? '' : 's'}. Review and click Save.`);
  }

  function applySavedRows(savedRows: SettingRow[]) {
    setSettings((prev) => {
      const next = [...prev];
      for (const row of savedRows) {
        const idx = next.findIndex((r) => r.key === row.key);
        if (idx >= 0) next[idx] = row;
        else next.push(row);
      }
      return next.sort((a, b) => a.group.localeCompare(b.group) || a.key.localeCompare(b.key));
    });

    setBaselines((prev) => {
      const next = { ...prev };
      for (const row of savedRows) {
        const def = schemas.find((s) => s.key === row.key);
        if (def) next[row.key] = hydrateSchemaDraft(def, row);
      }
      return next;
    });

    setDrafts((prev) => {
      const next = { ...prev };
      for (const row of savedRows) {
        const def = schemas.find((s) => s.key === row.key);
        if (def) next[row.key] = hydrateSchemaDraft(def, row);
      }
      return next;
    });

    setPublicBaselines((prev) => {
      const next = { ...prev };
      for (const row of savedRows) next[row.key] = row.isPublic;
      return next;
    });

    setPublicDrafts((prev) => {
      const next = { ...prev };
      for (const row of savedRows) next[row.key] = row.isPublic;
      return next;
    });
  }

  function buildPayloadForSchema(def: SettingSchemaDef) {
    const existing = settingsByKey.get(def.key);
    const cleanedDraft: Record<string, unknown> = { ...asRecord(existing?.valueJson) };
    const currentDraft = drafts[def.key] || {};

    for (const field of def.fields) {
      const rawVal = currentDraft[field.name];
      if (field.type === 'boolean') {
        cleanedDraft[field.name] = Boolean(rawVal);
      } else {
        cleanedDraft[field.name] = String(rawVal ?? '').trim();
      }
    }

    return {
      key: def.key,
      group: existing?.group || def.group,
      isPublic: publicDrafts[def.key] ?? existing?.isPublic ?? def.isPublicDefault,
      valueJson: cleanedDraft,
    };
  }

  const saveStructuredSetting = useCallback(
    async (def: SettingSchemaDef) => {
      const fieldErrors = validateSchemaDraft(def, drafts[def.key] || {});
      const errorKeys = Object.keys(fieldErrors);
      if (errorKeys.length > 0) {
        toast.error(fieldErrors[errorKeys[0]]);
        return;
      }

      setSavingKey(def.key);
      try {
        const payload = buildPayloadForSchema(def);
        const res = await apiRequest<SettingRow>(`/api/v1/admin/settings/${encodeURIComponent(def.key)}`, {
          method: 'PUT',
          body: {
            group: payload.group,
            isPublic: payload.isPublic,
            valueJson: payload.valueJson,
          },
        });
        applySavedRows([res.data]);
        toast.success(`${def.label} saved.`);
      } catch (err) {
        toast.error(formatApiError(err, `Could not save ${def.label}.`).message);
      } finally {
        setSavingKey(null);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [drafts, publicDrafts, settingsByKey, schemas]
  );

  const saveAllDirty = useCallback(async () => {
    if (dirtySchemas.length === 0 || !canManage) return;

    for (const def of dirtySchemas) {
      const fieldErrors = validateSchemaDraft(def, drafts[def.key] || {});
      const firstErrKey = Object.keys(fieldErrors)[0];
      if (firstErrKey) {
        setActiveGroup(def.groupLabel);
        toast.error(`${def.label}: ${fieldErrors[firstErrKey]}`);
        return;
      }
    }

    setSavingAll(true);
    try {
      const items = dirtySchemas.map((def) => buildPayloadForSchema(def));
      const res = await apiRequest<SettingRow[]>('/api/v1/admin/settings', {
        method: 'PUT',
        body: { items },
      });
      applySavedRows(res.data || []);
      toast.success(`Saved ${items.length} updated section${items.length === 1 ? '' : 's'}.`);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not save all changes.').message);
    } finally {
      setSavingAll(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dirtySchemas, canManage, drafts, publicDrafts, settingsByKey, schemas]);

  // Ctrl+S / Cmd+S shortcut to save unsaved changes
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        if (editingRaw || !canManage || dirtySchemas.length === 0) return;
        e.preventDefault();
        void saveAllDirty();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingRaw, canManage, dirtySchemas.length, saveAllDirty]);

  async function copyToClipboard(text: string, id: string, label: string) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success(`Copied ${label}.`);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    } catch {
      toast.error('Could not copy to clipboard.');
    }
  }

  async function handleSaveRaw(e: FormEvent) {
    e.preventDefault();
    if (!editingRaw) return;
    let parsedValue: unknown;
    try {
      parsedValue = JSON.parse(editingRaw.valueText);
    } catch {
      toast.error('Please enter valid JSON before saving.');
      return;
    }
    const cleanKey = editingRaw.key.trim();
    setSavingKey(cleanKey);
    try {
      const res = await apiRequest<SettingRow>(`/api/v1/admin/settings/${encodeURIComponent(cleanKey)}`, {
        method: 'PUT',
        body: {
          group: editingRaw.group.trim() || 'general',
          isPublic: editingRaw.isPublic,
          valueJson: parsedValue,
        },
      });
      applySavedRows([res.data]);
      toast.success(`Saved "${cleanKey}".`);
      setEditingRaw(null);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not save setting.').message);
    } finally {
      setSavingKey(null);
    }
  }

  async function handleDeleteRawKey() {
    if (!deleteTarget) return;
    setDeletingKey(true);
    try {
      await apiRequest(`/api/v1/admin/settings/${encodeURIComponent(deleteTarget.key)}`, {
        method: 'DELETE',
      });
      setSettings((prev) => prev.filter((s) => s.key !== deleteTarget.key));
      const matchedSchema = schemas.find((s) => s.key === deleteTarget.key);
      if (matchedSchema) {
        const fresh = hydrateSchemaDraft(matchedSchema, undefined);
        setDrafts((prev) => ({ ...prev, [matchedSchema.key]: { ...fresh } }));
        setBaselines((prev) => ({ ...prev, [matchedSchema.key]: { ...fresh } }));
      }
      toast.success(`Deleted "${deleteTarget.key}".`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not delete setting key.').message);
    } finally {
      setDeletingKey(false);
    }
  }

  const rawJsonStatus = useMemo(() => {
    if (!editingRaw) return { valid: true, message: '' };
    try {
      JSON.parse(editingRaw.valueText);
      return { valid: true, message: 'Valid JSON' };
    } catch (err) {
      return { valid: false, message: err instanceof Error ? err.message : 'Invalid JSON syntax' };
    }
  }, [editingRaw]);

  const trimmedSearch = searchQuery.trim().toLowerCase();

  // Schemas shown in the main panel (either search matches across all groups, or active group)
  const visibleSchemas = useMemo(() => {
    if (trimmedSearch) {
      return primarySchemas.filter((def) => {
        if (
          def.label.toLowerCase().includes(trimmedSearch) ||
          def.description.toLowerCase().includes(trimmedSearch) ||
          def.groupLabel.toLowerCase().includes(trimmedSearch) ||
          def.key.toLowerCase().includes(trimmedSearch)
        ) {
          return true;
        }
        return def.fields.some(
          (f) =>
            f.label.toLowerCase().includes(trimmedSearch) ||
            f.name.toLowerCase().includes(trimmedSearch) ||
            (f.helpText && f.helpText.toLowerCase().includes(trimmedSearch)) ||
            String(drafts[def.key]?.[f.name] ?? '')
              .toLowerCase()
              .includes(trimmedSearch)
        );
      });
    }
    if (activeGroup === '__advanced__') return [];
    return groups.find(([label]) => label === activeGroup)?.[1] || [];
  }, [trimmedSearch, primarySchemas, activeGroup, groups, drafts]);

  const filteredRawSettings = useMemo(() => {
    const q = rawSearch.trim().toLowerCase();
    return settings.filter((row) => {
      if (rawVisibilityFilter === 'public' && !row.isPublic) return false;
      if (rawVisibilityFilter === 'private' && row.isPublic) return false;
      if (!q) return true;
      return (
        row.key.toLowerCase().includes(q) ||
        row.group.toLowerCase().includes(q) ||
        JSON.stringify(row.valueJson).toLowerCase().includes(q)
      );
    });
  }, [settings, rawSearch, rawVisibilityFilter]);

  const contactDraft = drafts['brand.contact'] || {};
  const identityDraft = drafts['brand.identity'] || {};
  const socialDraft = drafts['brand.social'] || {};
  const bookingDraft = drafts['booking.defaults'] || {};
  const announcementDraft = drafts['site.announcement'] || {};

  const lastUpdatedSetting = useMemo(() => {
    const withDates = settings.filter((s) => s.updatedAt);
    if (withDates.length === 0) return null;
    return withDates.reduce((latest, cur) =>
      new Date(cur.updatedAt!).getTime() > new Date(latest.updatedAt!).getTime() ? cur : latest
    );
  }, [settings]);

  return (
    <div className="nht-settings-page">
      <div className="cms-page-header nht-settings-header">
        <div>
          <h1 className="cms-page-title">Business Settings</h1>
          <p className="cms-page-subtitle">
            Manage Namaste Hiking Trek contact channels, brand credentials, social profiles, booking defaults, and live site banners.
          </p>
        </div>
        <div className="nht-settings-header-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={refreshing || loading}
            onClick={() => void loadAll(true)}
            title="Reload latest settings from server"
          >
            <RefreshCw size={14} className={refreshing ? 'nht-spin' : ''} />
            <span>{refreshing ? 'Syncing…' : 'Sync'}</span>
          </button>
          {canManage && dirtySchemas.length > 0 && (
            <>
              <button type="button" className="btn btn-secondary btn-sm" disabled={savingAll} onClick={discardAllChanges}>
                <RotateCcw size={14} />
                <span>Discard ({dirtySchemas.length})</span>
              </button>
              <button type="button" className="btn btn-primary btn-sm" disabled={savingAll} onClick={() => void saveAllDirty()}>
                <Save size={14} />
                <span>{savingAll ? 'Saving…' : `Save All Changes (${dirtySchemas.length})`}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {!loading && (
        <div className="nht-settings-summary-bar">
          <div className="nht-settings-health">
            <div className="nht-settings-health-top">
              <span className="nht-settings-health-label">
                <ShieldCheck size={15} />
                Business Profile Completeness
              </span>
              <strong className="nht-settings-health-pct">
                {completeness.filledCore}/{completeness.totalCore} fields ({completeness.pct}%)
              </strong>
            </div>
            <div className="nht-settings-progress-track" aria-hidden="true">
              <div
                className={`nht-settings-progress-fill${completeness.pct < 60 ? ' warn' : ''}`}
                style={{ width: `${completeness.pct}%` }}
              />
            </div>
            <div className="nht-settings-health-meta">
              <span>{settings.filter((s) => s.isPublic).length} public site configs</span>
              {lastUpdatedSetting?.updatedAt && (
                <span>
                  · Last updated {formatRelativeTime(lastUpdatedSetting.updatedAt)}
                  {lastUpdatedSetting.updatedBy?.fullName ? ` by ${lastUpdatedSetting.updatedBy.fullName}` : ''}
                </span>
              )}
              {dirtySchemas.length > 0 && (
                <span className="nht-settings-unsaved-inline">
                  · {dirtySchemas.length} unsaved section{dirtySchemas.length === 1 ? '' : 's'} (Ctrl+S to save)
                </span>
              )}
            </div>
          </div>

          <div className="nht-settings-search-box">
            <Search size={15} className="nht-settings-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find a setting (WhatsApp, currency, Instagram, banner)…"
              aria-label="Search business settings"
            />
            {searchQuery && (
              <button
                type="button"
                className="nht-settings-search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>
      )}

      {loading ? (
        <div className="cms-card nht-page-loading">Loading business settings…</div>
      ) : (
        <div className="nht-settings-layout">
          <aside className="nht-settings-nav" aria-label="Settings sections">
            {groups.map(([groupLabel, groupSchemas]) => {
              const Icon = getGroupIcon(groupLabel, groupSchemas);
              const groupDirty = groupSchemas.some((def) => isKeyDirty(def));
              const groupFields = groupSchemas.flatMap((def) =>
                def.fields.filter((f) => f.type !== 'boolean').map((f) => ({ def, field: f }))
              );
              const filled = groupFields.filter(({ def, field }) => isFieldFilled(field, drafts[def.key]?.[field.name])).length;
              const isActive = !trimmedSearch && activeGroup === groupLabel;

              return (
                <button
                  key={groupLabel}
                  type="button"
                  className={`nht-settings-tab${isActive ? ' active' : ''}`}
                  onClick={() => {
                    setSearchQuery('');
                    setActiveGroup(groupLabel);
                  }}
                >
                  <span className="nht-settings-tab-left">
                    <Icon size={16} />
                    <span>{groupLabel}</span>
                  </span>
                  <span className="nht-settings-tab-right">
                    {groupDirty && <span className="nht-settings-dirty-dot" title="Unsaved changes" />}
                    <span className={`nht-settings-tab-count${filled === groupFields.length && groupFields.length > 0 ? ' complete' : ''}`}>
                      {filled}/{groupFields.length}
                    </span>
                  </span>
                </button>
              );
            })}

            {isSuperAdmin && (
              <button
                type="button"
                className={`nht-settings-tab nht-settings-tab-dev${!trimmedSearch && activeGroup === '__advanced__' ? ' active' : ''}`}
                onClick={() => {
                  setSearchQuery('');
                  setActiveGroup('__advanced__');
                }}
              >
                <span className="nht-settings-tab-left">
                  <Code2 size={16} />
                  <span>Developer Keys</span>
                </span>
                <span className="nht-settings-tab-count">{settings.length}</span>
              </button>
            )}
          </aside>

          <div className="nht-settings-content">
            {trimmedSearch && (
              <div className="nht-settings-search-banner">
                <span>
                  Showing <strong>{visibleSchemas.length}</strong> matching section{visibleSchemas.length === 1 ? '' : 's'} for &ldquo;{searchQuery.trim()}&rdquo;
                </span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSearchQuery('')}>
                  Clear Search
                </button>
              </div>
            )}

            {activeGroup !== '__advanced__' || trimmedSearch ? (
              <div className="nht-settings-stack">
                {visibleSchemas.length === 0 ? (
                  <div className="cms-card nht-empty-state">
                    <Search size={28} />
                    <h3>No matching settings found</h3>
                    <p>Try searching for &ldquo;email&rdquo;, &ldquo;WhatsApp&rdquo;, &ldquo;TripAdvisor&rdquo;, &ldquo;currency&rdquo;, or &ldquo;banner&rdquo;.</p>
                  </div>
                ) : (
                  visibleSchemas.map((def) => {
                    const vals = drafts[def.key] || {};
                    const row = settingsByKey.get(def.key);
                    const dirty = isKeyDirty(def);
                    const fieldErrors = validationByKey[def.key] || {};
                    const hasErrors = Object.keys(fieldErrors).length > 0;
                    const isPublic = publicDrafts[def.key] ?? def.isPublicDefault;
                    const CardIcon = getCardIcon(def);
                    const hasPreset = Boolean(OFFICIAL_NHT_DEFAULTS[def.key]);
                    const hasEmptyPresetFields =
                      hasPreset &&
                      def.fields.some(
                        (f) =>
                          f.type !== 'boolean' &&
                          OFFICIAL_NHT_DEFAULTS[def.key][f.name] !== undefined &&
                          !String(vals[f.name] ?? '').trim()
                      );

                    return (
                      <form
                        key={def.key}
                        className={`cms-card nht-settings-card${dirty ? ' is-dirty' : ''}`}
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (canManage) void saveStructuredSetting(def);
                        }}
                        noValidate
                      >
                        <div className="nht-settings-card-head">
                          <div className="nht-settings-card-title-row">
                            <span className="nht-settings-card-icon">
                              <CardIcon size={18} />
                            </span>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                <h2 className="nht-settings-card-title">{def.label}</h2>
                                {dirty && <span className="nht-settings-pill-unsaved">Unsaved changes</span>}
                                <span
                                  className={`nht-settings-vis-pill${isPublic ? ' public' : ' private'}`}
                                  title={
                                    isPublic
                                      ? 'Included in public website configuration API'
                                      : 'Visible only inside the admin dashboard'
                                  }
                                >
                                  {isPublic ? <Globe size={11} /> : <Lock size={11} />}
                                  <span>{isPublic ? 'Public on website' : 'Admin only'}</span>
                                </span>
                              </div>
                              <p className="nht-settings-card-desc">{def.description}</p>
                            </div>
                          </div>

                          {canManage && hasEmptyPresetFields && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => applyOfficialDefaults(def)}
                              title="Fill empty fields with official Namaste Hiking Trek brand details"
                            >
                              <Sparkles size={14} />
                              <span>Fill Official Defaults</span>
                            </button>
                          )}
                        </div>

                        <div className="cms-form-grid nht-settings-form-grid">
                          {def.fields.map((field) => {
                            const fieldId = `set-${def.key}-${field.name}`;
                            const rawVal = vals[field.name];
                            const strVal = String(rawVal ?? '');
                            const fieldError = fieldErrors[field.name];
                            const spanFull = field.fullWidth || field.type === 'textarea' || field.type === 'boolean';

                            if (field.type === 'boolean') {
                              const checked = Boolean(rawVal);
                              return (
                                <div key={field.name} className="nht-settings-toggle-row" style={{ gridColumn: '1 / -1' }}>
                                  <div className="nht-settings-toggle-copy">
                                    <label htmlFor={fieldId} className="nht-settings-toggle-label">
                                      {field.label}
                                    </label>
                                    {field.helpText && <span className="nht-field-hint">{field.helpText}</span>}
                                  </div>
                                  <label className="nht-switch" aria-label={field.label}>
                                    <input
                                      id={fieldId}
                                      type="checkbox"
                                      disabled={!canManage}
                                      checked={checked}
                                      onChange={(e) => updateField(def.key, field.name, e.target.checked)}
                                    />
                                    <span className="nht-switch-slider" />
                                  </label>
                                </div>
                              );
                            }

                            const whatsappDigits = field.name === 'whatsapp' ? normalizeWhatsappDigits(strVal) : '';
                            const canQuickFixUrl =
                              field.type === 'url' &&
                              Boolean(fieldError) &&
                              strVal.trim().length > 3 &&
                              !/^https?:\/\//i.test(strVal.trim()) &&
                              strVal.includes('.');

                            return (
                              <div
                                key={field.name}
                                className={`form-field nht-settings-field${fieldError ? ' has-error' : ''}`}
                                style={spanFull ? { gridColumn: '1 / -1' } : undefined}
                              >
                                <div className="nht-settings-field-label-row">
                                  <label htmlFor={fieldId}>
                                    {field.label}
                                    {field.required && <span className="nht-req-star"> *</span>}
                                  </label>
                                  <div className="nht-settings-field-tools">
                                    {field.type === 'url' && strVal.trim() && !fieldError && (
                                      <a
                                        href={strVal.trim()}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="nht-field-action-link"
                                        title={`Open ${field.label} in a new tab`}
                                      >
                                        <span>Test link</span>
                                        <ExternalLink size={12} />
                                      </a>
                                    )}
                                    {field.name === 'whatsapp' && whatsappDigits.length >= 7 && !fieldError && (
                                      <a
                                        href={`https://wa.me/${whatsappDigits}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="nht-field-action-link whatsapp"
                                        title="Test WhatsApp direct chat link"
                                      >
                                        <MessageCircle size={12} />
                                        <span>Test WhatsApp</span>
                                      </a>
                                    )}
                                    {(field.type === 'email' || field.type === 'tel') && strVal.trim() && (
                                      <button
                                        type="button"
                                        className="nht-field-action-btn"
                                        onClick={() => void copyToClipboard(strVal.trim(), fieldId, field.label)}
                                        title={`Copy ${field.label}`}
                                      >
                                        {copiedId === fieldId ? <Check size={12} /> : <Copy size={12} />}
                                        <span>{copiedId === fieldId ? 'Copied' : 'Copy'}</span>
                                      </button>
                                    )}
                                  </div>
                                </div>

                                {field.type === 'textarea' ? (
                                  <textarea
                                    id={fieldId}
                                    rows={3}
                                    disabled={!canManage}
                                    value={strVal}
                                    placeholder={field.placeholder}
                                    onChange={(e) => updateField(def.key, field.name, e.target.value)}
                                  />
                                ) : field.type === 'select' ? (
                                  <select
                                    id={fieldId}
                                    disabled={!canManage}
                                    value={strVal}
                                    onChange={(e) => updateField(def.key, field.name, e.target.value)}
                                  >
                                    {(field.options || []).map((opt) => (
                                      <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                      </option>
                                    ))}
                                  </select>
                                ) : (
                                  <input
                                    id={fieldId}
                                    type={field.type}
                                    disabled={!canManage}
                                    value={strVal}
                                    placeholder={field.placeholder}
                                    onChange={(e) => updateField(def.key, field.name, e.target.value)}
                                  />
                                )}

                                {fieldError ? (
                                  <div className="nht-field-error-row">
                                    <span className="nht-field-error">
                                      <AlertCircle size={13} />
                                      <span>{fieldError}</span>
                                    </span>
                                    {canQuickFixUrl && canManage && (
                                      <button
                                        type="button"
                                        className="nht-field-quickfix"
                                        onClick={() => updateField(def.key, field.name, `https://${strVal.trim()}`)}
                                      >
                                        Add https://
                                      </button>
                                    )}
                                  </div>
                                ) : (
                                  field.helpText && <span className="nht-field-hint">{field.helpText}</span>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        <div className="nht-settings-card-footer">
                          <div className="nht-settings-card-meta">
                            {row?.updatedAt ? (
                              <>
                                <Clock size={13} />
                                <span>
                                  Saved {formatRelativeTime(row.updatedAt)}
                                  {row.updatedBy?.fullName ? ` by ${row.updatedBy.fullName}` : ''}
                                </span>
                              </>
                            ) : (
                              <span>Not saved to database yet</span>
                            )}
                          </div>

                          {canManage && (
                            <div className="nht-settings-card-actions">
                              {dirty && (
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  disabled={savingKey === def.key || savingAll}
                                  onClick={() => resetCard(def)}
                                >
                                  <RotateCcw size={13} />
                                  <span>Reset</span>
                                </button>
                              )}
                              <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={savingKey === def.key || savingAll || hasErrors || (!dirty && Boolean(row))}
                              >
                                <Save size={15} />
                                <span>
                                  {savingKey === def.key
                                    ? 'Saving…'
                                    : !dirty && Boolean(row)
                                    ? 'Saved'
                                    : `Save ${def.label}`}
                                </span>
                              </button>
                            </div>
                          )}
                        </div>
                      </form>
                    );
                  })
                )}

                {/* Live Contextual Preview Panel for the Active Tab */}
                {!trimmedSearch && activeGroup === 'Contact & Office' && (
                  <div className="cms-card nht-settings-preview-card">
                    <div className="nht-settings-preview-head">
                      <span className="nht-settings-preview-badge">
                        <Eye size={13} />
                        Live Contact Strip Preview
                      </span>
                      <span className="nht-settings-preview-sub">How travelers see your office &amp; support links</span>
                    </div>
                    <div className="nht-preview-contact-box">
                      <div className="nht-preview-contact-items">
                        <div className="nht-preview-contact-item">
                          <Mail size={15} />
                          <span>{String(contactDraft.email || 'info@namastehikingtrek.com')}</span>
                        </div>
                        <div className="nht-preview-contact-item">
                          <Phone size={15} />
                          <span>{String(contactDraft.phone || '+977 984-9009919')}</span>
                        </div>
                        <div className="nht-preview-contact-item">
                          <Clock size={15} />
                          <span>{String(contactDraft.officeHours || 'Sun – Fri, 7:00 AM – 7:00 PM NPT')}</span>
                        </div>
                        <div className="nht-preview-contact-item">
                          <MapPin size={15} />
                          <span>{String(contactDraft.address || 'Ekata Basti Marg, Kathmandu, Nepal')}</span>
                        </div>
                      </div>
                      {normalizeWhatsappDigits(String(contactDraft.whatsapp || '')).length >= 7 && (
                        <a
                          href={`https://wa.me/${normalizeWhatsappDigits(String(contactDraft.whatsapp || ''))}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="nht-preview-wa-pill"
                        >
                          <MessageCircle size={15} />
                          <span>Chat on WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {!trimmedSearch && activeGroup === 'Brand & Social' && (
                  <div className="cms-card nht-settings-preview-card">
                    <div className="nht-settings-preview-head">
                      <span className="nht-settings-preview-badge">
                        <Eye size={13} />
                        Live Brand Footer Preview
                      </span>
                      <span className="nht-settings-preview-sub">Company lockup &amp; connected social channels</span>
                    </div>
                    <div className="nht-preview-brand-box">
                      <div className="nht-preview-brand-title">
                        {String(identityDraft.companyName || 'Namaste Hiking Trek')}
                        {String(identityDraft.establishedYear || '').trim() && (
                          <span className="nht-preview-est">Est. {String(identityDraft.establishedYear)}</span>
                        )}
                      </div>
                      <div className="nht-preview-brand-tagline">
                        {String(identityDraft.tagline || 'Best Trekking Company in Nepal')}
                      </div>
                      {String(identityDraft.footerAbout || '').trim() && (
                        <p className="nht-preview-brand-about">{String(identityDraft.footerAbout)}</p>
                      )}
                      {String(identityDraft.accreditations || '').trim() && (
                        <div className="nht-preview-accred">
                          <CheckCircle2 size={13} />
                          <span>{String(identityDraft.accreditations)}</span>
                        </div>
                      )}
                      <div className="nht-preview-social-pills">
                        {[
                          { key: 'facebook', label: 'Facebook' },
                          { key: 'instagram', label: 'Instagram' },
                          { key: 'youtube', label: 'YouTube' },
                          { key: 'x', label: 'X (Twitter)' },
                          { key: 'linkedin', label: 'LinkedIn' },
                          { key: 'pinterest', label: 'Pinterest' },
                          { key: 'tripadvisor', label: 'TripAdvisor' },
                          { key: 'googleReviews', label: 'Google Reviews' },
                          { key: 'trustpilot', label: 'Trustpilot' },
                          { key: 'tiktok', label: 'TikTok' },
                        ].map((item) => {
                          const url = String(socialDraft[item.key] || '').trim();
                          return url ? (
                            <a
                              key={item.key}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="nht-preview-social-pill linked"
                            >
                              <span>{item.label}</span>
                              <ExternalLink size={11} />
                            </a>
                          ) : (
                            <span key={item.key} className="nht-preview-social-pill unlinked">
                              {item.label}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {!trimmedSearch && activeGroup === 'Booking & Inquiries' && (
                  <div className="cms-card nht-settings-preview-card">
                    <div className="nht-settings-preview-head">
                      <span className="nht-settings-preview-badge">
                        <Eye size={13} />
                        Traveler Inquiry Card Preview
                      </span>
                      <span className="nht-settings-preview-sub">Shown beside booking and quote forms</span>
                    </div>
                    <div className="nht-preview-booking-box">
                      <div className="nht-preview-booking-badges">
                        <span className="nht-preview-chip primary">
                          Currency: {String(bookingDraft.defaultCurrency || 'USD')}
                        </span>
                        <span className="nht-preview-chip">
                          <Clock size={12} />
                          {String(bookingDraft.responseTimeText || 'Usually replies within 2 hours')}
                        </span>
                        <span className={`nht-preview-chip ${bookingDraft.acceptingBookings !== false ? 'ok' : 'paused'}`}>
                          {bookingDraft.acceptingBookings !== false ? 'Accepting Bookings' : 'Bookings Paused'}
                        </span>
                        <span className={`nht-preview-chip ${bookingDraft.enableWhatsappWidget !== false ? 'ok' : 'muted'}`}>
                          {bookingDraft.enableWhatsappWidget !== false ? 'WhatsApp Widget On' : 'WhatsApp Widget Off'}
                        </span>
                      </div>
                      {String(bookingDraft.depositPolicy || '').trim() && (
                        <div className="nht-preview-booking-policy">
                          <strong>Deposit Policy:</strong> {String(bookingDraft.depositPolicy)}
                        </div>
                      )}
                      <p className="nht-preview-booking-note">
                        {String(
                          bookingDraft.bookingNotice ||
                            'No online payment is charged when submitting a request. Our trip leaders confirm dates first.'
                        )}
                      </p>
                    </div>
                  </div>
                )}

                {!trimmedSearch && activeGroup === 'Site Banner & Alerts' && (
                  <div className="cms-card nht-settings-preview-card">
                    <div className="nht-settings-preview-head">
                      <span className="nht-settings-preview-badge">
                        {announcementDraft.enabled ? <Eye size={13} /> : <EyeOff size={13} />}
                        {announcementDraft.enabled ? 'Live Top Announcement Bar' : 'Announcement Bar (Currently Hidden)'}
                      </span>
                      <span className="nht-settings-preview-sub">
                        Theme: {String(announcementDraft.seasonalMode || 'none')}
                      </span>
                    </div>
                    <div
                      className={`nht-preview-banner-strip mode-${String(announcementDraft.seasonalMode || 'none')}${
                        announcementDraft.enabled ? '' : ' is-hidden'
                      }`}
                    >
                      <span className="nht-preview-banner-msg">
                        <Megaphone size={15} />
                        <span>
                          {String(announcementDraft.message || '').trim() ||
                            'Enter an announcement message above to preview your live website banner.'}
                        </span>
                      </span>
                      {String(announcementDraft.ctaLabel || '').trim() && (
                        <span className="nht-preview-banner-cta">{String(announcementDraft.ctaLabel)} →</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="cms-card">
                <div className="nht-settings-dev-header">
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.08rem', color: 'var(--nht-navy)' }}>Raw Configuration Keys</h2>
                    <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--nht-muted)' }}>
                      Visible only to Super Admins for technical keys, custom integrations, and legacy cleanup.
                    </p>
                  </div>
                  {canManage && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        setEditingRaw({ isNew: true, key: '', group: 'general', isPublic: false, valueText: '{\n  \n}' })
                      }
                    >
                      <Plus size={14} />
                      <span>Add Key</span>
                    </button>
                  )}
                </div>

                <div className="nht-settings-dev-toolbar">
                  <div className="nht-settings-search-box" style={{ flex: 1 }}>
                    <Search size={14} className="nht-settings-search-icon" />
                    <input
                      type="text"
                      value={rawSearch}
                      onChange={(e) => setRawSearch(e.target.value)}
                      placeholder="Filter keys, groups, or JSON values…"
                    />
                    {rawSearch && (
                      <button type="button" className="nht-settings-search-clear" onClick={() => setRawSearch('')}>
                        <X size={13} />
                      </button>
                    )}
                  </div>
                  <div className="nht-pill-bar" style={{ marginBottom: 0 }}>
                    {(['all', 'public', 'private'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        className={`nht-pill-btn${rawVisibilityFilter === f ? ' active' : ''}`}
                        onClick={() => setRawVisibilityFilter(f)}
                      >
                        {f === 'all' ? `All (${settings.length})` : f === 'public' ? 'Public' : 'Private'}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredRawSettings.length === 0 ? (
                  <div className="nht-empty-state">No configuration keys match your filter.</div>
                ) : (
                  <div className="nht-table-scroll">
                    <table className="cms-table">
                      <thead>
                        <tr>
                          <th>Key</th>
                          <th>Group</th>
                          <th>Visibility</th>
                          <th>Value</th>
                          <th>Updated</th>
                          <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredRawSettings.map((s) => {
                          const jsonStr = JSON.stringify(s.valueJson);
                          return (
                            <tr key={s.id}>
                              <td>
                                <code className="nht-code-key">{s.key}</code>
                              </td>
                              <td>
                                <span className="nht-status-pill nht-status-draft">{s.group}</span>
                              </td>
                              <td>
                                <span className={`nht-settings-vis-pill${s.isPublic ? ' public' : ' private'}`}>
                                  {s.isPublic ? <Globe size={11} /> : <Lock size={11} />}
                                  <span>{s.isPublic ? 'Public' : 'Private'}</span>
                                </span>
                              </td>
                              <td>
                                <div className="nht-raw-json-cell" title={jsonStr}>
                                  <code>{jsonStr}</code>
                                </div>
                              </td>
                              <td style={{ fontSize: '0.78rem', color: 'var(--nht-muted)', whiteSpace: 'nowrap' }}>
                                {s.updatedAt ? formatRelativeTime(s.updatedAt) : '—'}
                              </td>
                              <td>
                                <div className="cms-actions-row" style={{ justifyContent: 'flex-end' }}>
                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    onClick={() => void copyToClipboard(JSON.stringify(s.valueJson, null, 2), `raw-${s.key}`, s.key)}
                                    title="Copy JSON value"
                                  >
                                    {copiedId === `raw-${s.key}` ? <Check size={13} /> : <Copy size={13} />}
                                  </button>
                                  {canManage && (
                                    <>
                                      <button
                                        type="button"
                                        className="btn btn-secondary btn-sm"
                                        onClick={() =>
                                          setEditingRaw({
                                            isNew: false,
                                            key: s.key,
                                            group: s.group,
                                            isPublic: s.isPublic,
                                            valueText: JSON.stringify(s.valueJson, null, 2),
                                          })
                                        }
                                      >
                                        Edit
                                      </button>
                                      <button
                                        type="button"
                                        className="btn btn-secondary btn-sm"
                                        style={{ color: 'var(--nht-danger)' }}
                                        onClick={() => setDeleteTarget(s)}
                                        title={`Delete ${s.key}`}
                                      >
                                        <Trash2 size={13} />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {editingRaw && (
        <Modal
          title={editingRaw.isNew ? 'Add Configuration Key' : `Edit Key: ${editingRaw.key}`}
          onClose={() => setEditingRaw(null)}
        >
          <form onSubmit={handleSaveRaw}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="raw-key">Key *</label>
                <input
                  id="raw-key"
                  required
                  pattern="[a-z0-9._-]+"
                  placeholder="e.g. brand.analytics"
                  disabled={!editingRaw.isNew}
                  value={editingRaw.key}
                  onChange={(e) => setEditingRaw({ ...editingRaw, key: e.target.value })}
                />
                <span className="nht-field-hint">Lowercase letters, numbers, dots, hyphens, or underscores.</span>
              </div>
              <div className="form-field">
                <label htmlFor="raw-grp">Group *</label>
                <input
                  id="raw-grp"
                  required
                  placeholder="general"
                  value={editingRaw.group}
                  onChange={(e) => setEditingRaw({ ...editingRaw, group: e.target.value })}
                />
              </div>
            </div>

            <div className="nht-settings-toggle-row" style={{ marginBottom: 14 }}>
              <div className="nht-settings-toggle-copy">
                <label htmlFor="raw-public" className="nht-settings-toggle-label">
                  Include in public website configuration
                </label>
                <span className="nht-field-hint">
                  When enabled, this key is returned by <code>/api/v1/site-config</code>. Never mark secrets public.
                </span>
              </div>
              <label className="nht-switch">
                <input
                  id="raw-public"
                  type="checkbox"
                  checked={editingRaw.isPublic}
                  onChange={(e) => setEditingRaw({ ...editingRaw, isPublic: e.target.checked })}
                />
                <span className="nht-switch-slider" />
              </label>
            </div>

            <div className="form-field">
              <div className="nht-settings-field-label-row">
                <label htmlFor="raw-json">JSON Value *</label>
                <div className="nht-settings-field-tools">
                  <span className={`nht-json-status${rawJsonStatus.valid ? ' valid' : ' invalid'}`}>
                    {rawJsonStatus.valid ? 'Valid JSON' : 'Invalid JSON'}
                  </span>
                  <button
                    type="button"
                    className="nht-field-action-btn"
                    disabled={!rawJsonStatus.valid}
                    onClick={() => {
                      try {
                        const formatted = JSON.stringify(JSON.parse(editingRaw.valueText), null, 2);
                        setEditingRaw({ ...editingRaw, valueText: formatted });
                      } catch {
                        // ignore
                      }
                    }}
                  >
                    Format JSON
                  </button>
                </div>
              </div>
              <textarea
                id="raw-json"
                rows={10}
                value={editingRaw.valueText}
                onChange={(e) => setEditingRaw({ ...editingRaw, valueText: e.target.value })}
                style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '0.84rem' }}
              />
              {!rawJsonStatus.valid && <span className="nht-field-error">{rawJsonStatus.message}</span>}
            </div>

            <div className="cms-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setEditingRaw(null)}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={savingKey === editingRaw.key || !rawJsonStatus.valid}
              >
                {savingKey === editingRaw.key ? 'Saving…' : 'Save Key'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title={`Delete "${deleteTarget.key}"?`}
          description={`This permanently removes the "${deleteTarget.key}" configuration key from the database. If the website reads this key, it will fall back to default values.`}
          confirmLabel="Delete Key"
          danger
          busy={deletingKey}
          onConfirm={() => void handleDeleteRawKey()}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
