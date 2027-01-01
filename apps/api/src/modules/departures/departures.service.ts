import { Prisma, PublicationStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { recordActivityLog } from '../../utils/audit';
import { BadRequestError, ConflictError, NotFoundError } from '../../utils/httpError';
import { syncEntityHtmlIfSafe } from '../html-renderer/html-renderer.service';

export type DepartureEntityType = 'trek' | 'tour';

export interface DepartureItem {
  startDate: string;
  endDate: string;
  spotsLeft: string;
  status: string;
  price: string;
}

export interface DepartureActor {
  actorId: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface DepartureAccessScope {
  canReadTreks: boolean;
  canReadTours: boolean;
  canUpdateTreks: boolean;
  canUpdateTours: boolean;
}

export interface ListDeparturesFilter {
  entityType: 'all' | 'trek' | 'tour';
  packageStatus?: PublicationStatus;
  q?: string;
  region?: string;
}

export interface ListPublicDeparturesFilter {
  entityType: 'all' | 'trek' | 'tour';
  slug?: string;
  region?: string;
  includePast?: boolean;
}

const MONTH_ABBRS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'] as const;
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

interface ParsedDateInfo {
  year: number | null;
  monthIndex: number;
  monthAbbr: string;
  day: number;
  iso: string | null;
  timestamp: number | null;
}

function findMonthIndex(token: string): number {
  const clean = token.trim().toLowerCase();
  if (!clean) return -1;
  return MONTH_ABBRS.findIndex((m) => clean.startsWith(m.toLowerCase()));
}

function parseDateToken(raw: string, fallbackYear?: number): ParsedDateInfo {
  const text = (raw || '').trim();
  const explicitYearMatch = text.match(/\b(20\d{2})\b/);
  const explicitYear = explicitYearMatch ? Number(explicitYearMatch[1]) : null;

  const isoMatch = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const mIdx = Number(isoMatch[2]) - 1;
    const d = Number(isoMatch[3]);
    if (mIdx >= 0 && mIdx < 12 && d >= 1 && d <= 31) {
      const dt = new Date(y, mIdx, d);
      return {
        year: y,
        monthIndex: mIdx,
        monthAbbr: MONTH_ABBRS[mIdx],
        day: d,
        iso: `${y}-${String(mIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        timestamp: dt.getTime(),
      };
    }
  }

  const monthFirst = text.match(/\b([A-Za-z]{3,9})\s+(\d{1,2})\b/);
  if (monthFirst) {
    const mIdx = findMonthIndex(monthFirst[1]);
    const d = Number(monthFirst[2]);
    if (mIdx >= 0 && d >= 1 && d <= 31) {
      const y = explicitYear ?? fallbackYear ?? new Date().getFullYear();
      const dt = new Date(y, mIdx, d);
      return {
        year: explicitYear ?? fallbackYear ?? null,
        monthIndex: mIdx,
        monthAbbr: MONTH_ABBRS[mIdx],
        day: d,
        iso: `${y}-${String(mIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        timestamp: dt.getTime(),
      };
    }
  }

  const dayFirst = text.match(/\b(\d{1,2})\s+([A-Za-z]{3,9})\b/);
  if (dayFirst) {
    const d = Number(dayFirst[1]);
    const mIdx = findMonthIndex(dayFirst[2]);
    if (mIdx >= 0 && d >= 1 && d <= 31) {
      const y = explicitYear ?? fallbackYear ?? new Date().getFullYear();
      const dt = new Date(y, mIdx, d);
      return {
        year: explicitYear ?? fallbackYear ?? null,
        monthIndex: mIdx,
        monthAbbr: MONTH_ABBRS[mIdx],
        day: d,
        iso: `${y}-${String(mIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        timestamp: dt.getTime(),
      };
    }
  }

  return {
    year: explicitYear ?? fallbackYear ?? null,
    monthIndex: 99,
    monthAbbr: 'TBD',
    day: 99,
    iso: null,
    timestamp: null,
  };
}

export function parseDeparturePair(startDate: string, endDate: string): ParsedDateInfo {
  const startRaw = (startDate || '').trim();
  const endRaw = (endDate || '').trim();
  const startHasYear = /\b20\d{2}\b/.test(startRaw);
  const endYearMatch = endRaw.match(/\b(20\d{2})\b/);
  const fallbackYear = endYearMatch ? Number(endYearMatch[1]) : undefined;

  let start = parseDateToken(startRaw, fallbackYear);
  const end = parseDateToken(endRaw, start.year ?? fallbackYear);

  if (
    !startHasYear &&
    start.timestamp !== null &&
    end.timestamp !== null &&
    start.year !== null &&
    end.year !== null &&
    start.year === end.year &&
    start.monthIndex > end.monthIndex
  ) {
    const adjustedYear = end.year - 1;
    const dt = new Date(adjustedYear, start.monthIndex, start.day);
    start = {
      ...start,
      year: adjustedYear,
      iso: `${adjustedYear}-${String(start.monthIndex + 1).padStart(2, '0')}-${String(start.day).padStart(2, '0')}`,
      timestamp: dt.getTime(),
    };
  }

  return start;
}

export function getStatusTone(status?: string): 'available' | 'guaranteed' | 'limited' | 'soldout' {
  const s = (status || '').trim().toUpperCase();
  if (!s) return 'available';
  if (s.includes('SOLD') || s.includes('FULL') || s.includes('CLOSED')) return 'soldout';
  if (s.includes('LIMIT') || s.includes('FAST') || s.includes('FEW') || s.includes('LAST')) return 'limited';
  if (s.includes('GUARANTEED')) return 'guaranteed';
  return 'available';
}

function normalizeDeparture(raw: Partial<DepartureItem>): DepartureItem {
  return {
    startDate: String(raw.startDate || '').trim(),
    endDate: String(raw.endDate || '').trim(),
    spotsLeft: String(raw.spotsLeft ?? 'Available').trim(),
    status: String(raw.status ?? 'AVAILABLE').trim() || 'AVAILABLE',
    price: String(raw.price ?? '').trim(),
  };
}

function sortDeparturesList(items: DepartureItem[]): DepartureItem[] {
  return items
    .map((dep, idx) => ({ dep, idx, parsed: parseDeparturePair(dep.startDate, dep.endDate) }))
    .sort((a, b) => {
      const yA = a.parsed.year ?? 9999;
      const yB = b.parsed.year ?? 9999;
      if (yA !== yB) return yA - yB;
      if (a.parsed.monthIndex !== b.parsed.monthIndex) return a.parsed.monthIndex - b.parsed.monthIndex;
      if (a.parsed.day !== b.parsed.day) return a.parsed.day - b.parsed.day;
      return a.idx - b.idx;
    })
    .map((entry) => entry.dep);
}

function computeEndDateLabel(start: Date, durationDays: number): string {
  const days = Math.max(1, Number(durationDays) || 1);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + days - 1);
  return `${MONTH_SHORT[end.getMonth()]} ${end.getDate()}, ${end.getFullYear()}`;
}

function extractBookingDates(sectionsData: unknown) {
  const sections =
    sectionsData && typeof sectionsData === 'object' && !Array.isArray(sectionsData)
      ? (sectionsData as Record<string, any>)
      : {};
  const bookingDates =
    sections.bookingDates && typeof sections.bookingDates === 'object' && !Array.isArray(sections.bookingDates)
      ? (sections.bookingDates as Record<string, any>)
      : {};
  const rawList = Array.isArray(bookingDates.departures) ? bookingDates.departures : [];
  const departures: DepartureItem[] = rawList
    .filter((d: any) => d && (String(d.startDate || '').trim() || String(d.endDate || '').trim()))
    .map((d: any) => normalizeDeparture(d));

  return {
    sections,
    bookingDates,
    departures,
    privateDatesEnabled: bookingDates.privateDatesEnabled !== false,
    privateNote: String(bookingDates.privateNote || '').trim(),
    heading: String(bookingDates.heading || '').trim(),
    intro: String(bookingDates.intro || '').trim(),
  };
}

function getTodayMidnightMs(): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
}

function buildPackageDepartureRecord(
  entityType: DepartureEntityType,
  row: {
    id: string;
    title: string;
    slug: string;
    durationDays: number;
    priceAmount: Prisma.Decimal | string | number;
    currency: string;
    status: PublicationStatus;
    sectionsData: unknown;
    updatedAt: Date;
    region?: { id: string; name: string; slug: string } | null;
  },
  todayMs: number
) {
  const { departures, privateDatesEnabled, privateNote, heading, intro } = extractBookingDates(row.sectionsData);

  let upcomingCount = 0;
  let pastCount = 0;
  let guaranteedCount = 0;
  let limitedCount = 0;
  let soldOutCount = 0;

  for (const dep of departures) {
    const parsed = parseDeparturePair(dep.startDate, dep.endDate);
    if (parsed.timestamp !== null && parsed.timestamp < todayMs) {
      pastCount += 1;
    } else {
      upcomingCount += 1;
    }
    const tone = getStatusTone(dep.status);
    if (tone === 'guaranteed') guaranteedCount += 1;
    else if (tone === 'limited') limitedCount += 1;
    else if (tone === 'soldout') soldOutCount += 1;
  }

  return {
    id: row.id,
    entityType,
    title: row.title,
    slug: row.slug,
    durationDays: row.durationDays,
    priceAmount: String(row.priceAmount),
    currency: row.currency || 'USD',
    status: row.status,
    region: row.region ? { id: row.region.id, name: row.region.name, slug: row.region.slug } : null,
    updatedAt: row.updatedAt.toISOString(),
    privateDatesEnabled,
    privateNote,
    heading,
    intro,
    departures,
    stats: {
      total: departures.length,
      upcoming: upcomingCount,
      past: pastCount,
      guaranteed: guaranteedCount,
      limited: limitedCount,
      soldOut: soldOutCount,
    },
  };
}

export function parseDepartureDateRange(
  startDate: string,
  endDate: string,
  durationDays: number
): { start: ParsedDateInfo; end: ParsedDateInfo } {
  const start = parseDeparturePair(startDate, endDate);
  let end = parseDateToken((endDate || '').trim(), start.year ?? undefined);

  if (
    start.timestamp !== null &&
    end.timestamp !== null &&
    end.timestamp < start.timestamp &&
    start.year !== null &&
    !/\b20\d{2}\b/.test((endDate || '').trim())
  ) {
    const nextYear = start.year + 1;
    const dt = new Date(nextYear, end.monthIndex, end.day);
    end = {
      ...end,
      year: nextYear,
      iso: `${nextYear}-${String(end.monthIndex + 1).padStart(2, '0')}-${String(end.day).padStart(2, '0')}`,
      timestamp: dt.getTime(),
    };
  }

  if (end.timestamp === null && start.timestamp !== null && start.year !== null) {
    const dt = new Date(start.year, start.monthIndex, start.day + Math.max(1, Number(durationDays) || 1) - 1);
    const y = dt.getFullYear();
    const mIdx = dt.getMonth();
    const d = dt.getDate();
    end = {
      year: y,
      monthIndex: mIdx,
      monthAbbr: MONTH_ABBRS[mIdx],
      day: d,
      iso: `${y}-${String(mIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      timestamp: dt.getTime(),
    };
  }

  return { start, end };
}

function mapPublicRegionMeta(
  entityType: DepartureEntityType,
  region: { name: string; slug: string } | null | undefined,
  slug: string,
  title: string
) {
  const combined = `${region?.slug || ''} ${region?.name || ''} ${slug} ${title}`.toLowerCase();
  const isPeak =
    /\b(peak|climbing|island-peak|mera-peak|lobuche-peak|pisang-peak|chulu|dhampus-peak|yala-peak)\b/.test(
      `${slug} ${title}`.toLowerCase()
    );

  if (combined.includes('everest') || combined.includes('khumbu') || combined.includes('gokyo') || combined.includes('pikey')) {
    return { regionKey: 'everest', regionLabel: region?.name || 'Everest Region', isPeak };
  }
  if (
    combined.includes('annapurna') ||
    combined.includes('mardi') ||
    combined.includes('poon-hill') ||
    combined.includes('ghorepani') ||
    combined.includes('khopra') ||
    combined.includes('mohare') ||
    combined.includes('tilicho') ||
    combined.includes('nar-phu') ||
    combined.includes('narphu')
  ) {
    return { regionKey: 'annapurna', regionLabel: region?.name || 'Annapurna Region', isPeak };
  }
  if (combined.includes('manaslu') || combined.includes('tsum')) {
    return { regionKey: 'manaslu', regionLabel: region?.name || 'Manaslu Region', isPeak };
  }
  if (
    combined.includes('langtang') ||
    combined.includes('helambu') ||
    combined.includes('gosaikunda') ||
    combined.includes('tamang')
  ) {
    return { regionKey: 'langtang', regionLabel: region?.name || 'Langtang & Helambu', isPeak };
  }
  if (combined.includes('mustang')) {
    return { regionKey: 'mustang', regionLabel: region?.name || 'Mustang Region', isPeak };
  }
  if (entityType === 'tour') {
    return { regionKey: 'tours', regionLabel: region?.name || 'Nepal Tours', isPeak: false };
  }
  return { regionKey: 'remote', regionLabel: region?.name || 'Remote & Wilderness', isPeak };
}

function mapPublicDifficulty(difficulty?: string | null): { difficultyKey: string; difficultyLabel: string } {
  const clean = String(difficulty || 'MODERATE').trim().toUpperCase();
  if (clean === 'EASY') return { difficultyKey: 'easy', difficultyLabel: 'Easy' };
  if (clean === 'CHALLENGING') return { difficultyKey: 'challenging', difficultyLabel: 'Challenging' };
  if (clean === 'STRENUOUS' || clean === 'EXTREME') {
    return { difficultyKey: 'strenuous', difficultyLabel: 'Strenuous / Alpine' };
  }
  return { difficultyKey: 'moderate', difficultyLabel: 'Moderate' };
}

function parsePublicPriceUsd(rawPrice: string | undefined, fallbackAmount: Prisma.Decimal | string | number): number {
  const match = String(rawPrice || '').match(/([\d,]+(?:\.\d+)?)/);
  if (match) {
    const parsed = Math.round(Number(match[1].replace(/,/g, '')));
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const fallbackNum = Math.round(Number(fallbackAmount) || 0);
  return Number.isFinite(fallbackNum) && fallbackNum > 0 ? fallbackNum : 0;
}

function formatPublicPriceLabel(rawPrice: string | undefined, priceUsd: number, currency: string): string {
  const trimmed = String(rawPrice || '').trim();
  if (trimmed) return trimmed;
  if (priceUsd <= 0) return '';
  const prefix = (currency || 'USD').toUpperCase() === 'USD' ? '$' : `${currency.toUpperCase()} `;
  return `${prefix}${priceUsd.toLocaleString('en-US')}`;
}

function parsePublicSpotsNumber(spotsLeft: string, tone: 'available' | 'guaranteed' | 'limited' | 'soldout'): number | null {
  if (tone === 'soldout') return 0;
  const match = String(spotsLeft || '').match(/(\d+)/);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function extractPublicCoverImg(
  featuredImage: { secureUrl: string } | null | undefined,
  sectionsData: unknown
): string {
  if (featuredImage?.secureUrl) return featuredImage.secureUrl;
  const sections =
    sectionsData && typeof sectionsData === 'object' && !Array.isArray(sectionsData)
      ? (sectionsData as Record<string, any>)
      : null;
  const heroSrc = sections?.hero?.galleryUrls?.[0]?.src;
  if (typeof heroSrc === 'string' && heroSrc.trim()) {
    return heroSrc.trim().replace(/^(\.\.\/)+/, '');
  }
  return '';
}

export async function listPublicDepartures(filter: ListPublicDeparturesFilter) {
  const now = new Date();
  const todayMidnightMs = getTodayMidnightMs();
  // Keep a 1-day server timezone buffer so western-timezone visitors still see today's departure
  const serverCutoffMs = todayMidnightMs - 86_400_000;

  const includeTreks = filter.entityType === 'all' || filter.entityType === 'trek';
  const includeTours = filter.entityType === 'all' || filter.entityType === 'tour';

  const publishedWhere = {
    deletedAt: null,
    OR: [
      { status: PublicationStatus.PUBLISHED },
      { status: PublicationStatus.SCHEDULED, scheduledAt: { lte: now } },
    ],
    ...(filter.slug ? { slug: filter.slug } : {}),
    ...(filter.region ? { region: { slug: filter.region } } : {}),
  };

  const selectFields = {
    id: true,
    title: true,
    slug: true,
    durationDays: true,
    priceAmount: true,
    currency: true,
    difficulty: true,
    maxAltitudeM: true,
    bestSeason: true,
    groupSize: true,
    isFeatured: true,
    displayOrder: true,
    sectionsData: true,
    updatedAt: true,
    region: { select: { id: true, name: true, slug: true } },
    featuredImage: { select: { secureUrl: true } },
  };

  const [treks, tours] = await Promise.all([
    includeTreks
      ? prisma.trekkingPackage.findMany({
          where: publishedWhere,
          orderBy: [{ isFeatured: 'desc' }, { displayOrder: 'asc' }, { title: 'asc' }],
          select: selectFields,
        })
      : Promise.resolve([]),
    includeTours
      ? prisma.tourPackage.findMany({
          where: publishedWhere,
          orderBy: [{ isFeatured: 'desc' }, { displayOrder: 'asc' }, { title: 'asc' }],
          select: selectFields,
        })
      : Promise.resolve([]),
  ]);

  const mapRow = (entityType: DepartureEntityType, row: any) => {
    const { departures, privateDatesEnabled, privateNote, heading, intro } = extractBookingDates(row.sectionsData);
    const regionMeta = mapPublicRegionMeta(entityType, row.region, row.slug, row.title);
    const diffMeta = mapPublicDifficulty(row.difficulty);
    const basePriceUsd = parsePublicPriceUsd(undefined, row.priceAmount);
    const currency = row.currency || 'USD';
    const maxAltNum = Number(row.maxAltitudeM) || 0;

    const normalizedDeps = departures
      .map((dep, idx) => {
        const { start, end } = parseDepartureDateRange(dep.startDate, dep.endDate, row.durationDays);
        const tone = getStatusTone(dep.status);
        const priceUsd = parsePublicPriceUsd(dep.price, row.priceAmount);
        const priceText = formatPublicPriceLabel(dep.price, priceUsd, currency);
        const seatsLeft = parsePublicSpotsNumber(dep.spotsLeft, tone);
        const isPast = start.timestamp !== null && start.timestamp < serverCutoffMs;

        return {
          _idx: idx,
          _sortMs: start.timestamp ?? Number.MAX_SAFE_INTEGER,
          isPast,
          startDate: dep.startDate,
          endDate: dep.endDate,
          startIso: start.iso,
          endIso: end.iso,
          year: start.year,
          monthIndex: start.monthIndex,
          monthCode: start.monthAbbr,
          day: start.day < 99 ? start.day : null,
          spotsLeft: dep.spotsLeft,
          seatsLeft,
          status: dep.status,
          statusTone: tone,
          price: priceText,
          priceUsd,
        };
      })
      .filter((d) => filter.includePast || !d.isPast)
      .sort((a, b) => a._sortMs - b._sortMs || a._idx - b._idx)
      .map(({ _idx, _sortMs, isPast, ...clean }) => clean);

    return {
      id: row.id,
      entityType,
      title: row.title,
      slug: row.slug,
      url: entityType === 'tour' ? `tour/${row.slug}` : `treks/${row.slug}`,
      regionKey: regionMeta.regionKey,
      regionLabel: regionMeta.regionLabel,
      isPeak: regionMeta.isPeak,
      isPopular: Boolean(row.isFeatured),
      durationDays: Math.max(1, Number(row.durationDays) || 1),
      priceUsd: basePriceUsd,
      currency,
      difficultyKey: diffMeta.difficultyKey,
      difficultyLabel: diffMeta.difficultyLabel,
      maxAltitudeM: maxAltNum || null,
      maxAltitudeLabel: maxAltNum ? `${maxAltNum.toLocaleString('en-US')} m` : '',
      seasonLabel: String(row.bestSeason || '').trim() || 'Mar–May & Sep–Nov',
      groupSize: String(row.groupSize || '').trim(),
      coverImg: extractPublicCoverImg(row.featuredImage, row.sectionsData),
      privateDatesEnabled,
      privateNote,
      heading,
      intro,
      updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : new Date().toISOString(),
      departures: normalizedDeps,
    };
  };

  const packages = [
    ...treks.map((t) => mapRow('trek', t)),
    ...tours.map((t) => mapRow('tour', t)),
  ];

  let totalDepartures = 0;
  let guaranteedDepartures = 0;
  let limitedDepartures = 0;
  let availableDepartures = 0;
  let soldOutDepartures = 0;

  for (const pkg of packages) {
    for (const dep of pkg.departures) {
      totalDepartures += 1;
      if (dep.statusTone === 'guaranteed') guaranteedDepartures += 1;
      else if (dep.statusTone === 'limited') limitedDepartures += 1;
      else if (dep.statusTone === 'soldout') soldOutDepartures += 1;
      else availableDepartures += 1;
    }
  }

  return {
    packages,
    summary: {
      totalPackages: packages.length,
      packagesWithDepartures: packages.filter((p) => p.departures.length > 0).length,
      totalDepartures,
      guaranteedDepartures,
      limitedDepartures,
      availableDepartures,
      soldOutDepartures,
    },
    generatedAt: now.toISOString(),
  };
}

export async function listAdminDepartures(filter: ListDeparturesFilter, scope: DepartureAccessScope) {
  const includeTreks = scope.canReadTreks && (filter.entityType === 'all' || filter.entityType === 'trek');
  const includeTours = scope.canReadTours && (filter.entityType === 'all' || filter.entityType === 'tour');

  const commonWhere = {
    deletedAt: null,
    ...(filter.packageStatus ? { status: filter.packageStatus } : {}),
    ...(filter.region ? { region: { slug: filter.region } } : {}),
    ...(filter.q
      ? {
          OR: [
            { title: { contains: filter.q, mode: 'insensitive' as const } },
            { slug: { contains: filter.q, mode: 'insensitive' as const } },
            { region: { name: { contains: filter.q, mode: 'insensitive' as const } } },
          ],
        }
      : {}),
  };

  const [treks, tours] = await Promise.all([
    includeTreks
      ? prisma.trekkingPackage.findMany({
          where: commonWhere,
          orderBy: [{ displayOrder: 'asc' }, { title: 'asc' }],
          select: {
            id: true,
            title: true,
            slug: true,
            durationDays: true,
            priceAmount: true,
            currency: true,
            status: true,
            sectionsData: true,
            updatedAt: true,
            region: { select: { id: true, name: true, slug: true } },
          },
        })
      : Promise.resolve([]),
    includeTours
      ? prisma.tourPackage.findMany({
          where: commonWhere,
          orderBy: [{ displayOrder: 'asc' }, { title: 'asc' }],
          select: {
            id: true,
            title: true,
            slug: true,
            durationDays: true,
            priceAmount: true,
            currency: true,
            status: true,
            sectionsData: true,
            updatedAt: true,
            region: { select: { id: true, name: true, slug: true } },
          },
        })
      : Promise.resolve([]),
  ]);

  const todayMs = getTodayMidnightMs();
  const packages = [
    ...treks.map((t) => buildPackageDepartureRecord('trek', t, todayMs)),
    ...tours.map((t) => buildPackageDepartureRecord('tour', t, todayMs)),
  ];

  const summary = {
    totalPackages: packages.length,
    trekPackages: treks.length,
    tourPackages: tours.length,
    packagesWithDepartures: packages.filter((p) => p.departures.length > 0).length,
    packagesWithoutDepartures: packages.filter((p) => p.departures.length === 0).length,
    totalDepartures: packages.reduce((acc, p) => acc + p.stats.total, 0),
    upcomingDepartures: packages.reduce((acc, p) => acc + p.stats.upcoming, 0),
    pastDepartures: packages.reduce((acc, p) => acc + p.stats.past, 0),
    guaranteedDepartures: packages.reduce((acc, p) => acc + p.stats.guaranteed, 0),
    limitedDepartures: packages.reduce((acc, p) => acc + p.stats.limited, 0),
    soldOutDepartures: packages.reduce((acc, p) => acc + p.stats.soldOut, 0),
  };

  return { packages, summary };
}

async function loadPackageForUpdate(entityType: DepartureEntityType, packageId: string) {
  if (entityType === 'trek') {
    const pkg = await prisma.trekkingPackage.findFirst({
      where: { id: packageId, deletedAt: null },
      select: {
        id: true,
        title: true,
        slug: true,
        durationDays: true,
        priceAmount: true,
        currency: true,
        status: true,
        sectionsData: true,
        updatedAt: true,
        region: { select: { id: true, name: true, slug: true } },
      },
    });
    if (!pkg) {
      throw new NotFoundError('Trekking package not found', 'TREK_NOT_FOUND');
    }
    return pkg;
  }

  const pkg = await prisma.tourPackage.findFirst({
    where: { id: packageId, deletedAt: null },
    select: {
      id: true,
      title: true,
      slug: true,
      durationDays: true,
      priceAmount: true,
      currency: true,
      status: true,
      sectionsData: true,
      updatedAt: true,
      region: { select: { id: true, name: true, slug: true } },
    },
  });
  if (!pkg) {
    throw new NotFoundError('Tour package not found', 'TOUR_NOT_FOUND');
  }
  return pkg;
}

function assertNotStale(existingUpdatedAt: Date, expectedUpdatedAt?: string) {
  if (!expectedUpdatedAt) return;
  const expectedMs = Date.parse(expectedUpdatedAt);
  if (!Number.isNaN(expectedMs) && existingUpdatedAt.getTime() > expectedMs + 1000) {
    throw new ConflictError(
      'Another team member updated this package while you had it open. Please refresh before saving.',
      'CONFLICT_STALE_WRITE'
    );
  }
}

async function saveBookingDates(
  entityType: DepartureEntityType,
  packageId: string,
  nextSectionsData: Record<string, any>,
  actor: DepartureActor
) {
  if (entityType === 'trek') {
    return prisma.trekkingPackage.update({
      where: { id: packageId },
      data: {
        sectionsData: nextSectionsData as Prisma.InputJsonValue,
        updatedById: actor.actorId,
      },
      select: {
        id: true,
        title: true,
        slug: true,
        durationDays: true,
        priceAmount: true,
        currency: true,
        status: true,
        sectionsData: true,
        updatedAt: true,
        region: { select: { id: true, name: true, slug: true } },
      },
    });
  }

  return prisma.tourPackage.update({
    where: { id: packageId },
    data: {
      sectionsData: nextSectionsData as Prisma.InputJsonValue,
      updatedById: actor.actorId,
    },
    select: {
      id: true,
      title: true,
      slug: true,
      durationDays: true,
      priceAmount: true,
      currency: true,
      status: true,
      sectionsData: true,
      updatedAt: true,
      region: { select: { id: true, name: true, slug: true } },
    },
  });
}

async function bestEffortSync(
  entityType: DepartureEntityType,
  pkg: { id: string; slug: string; status: PublicationStatus },
  actor: DepartureActor
) {
  try {
    return await syncEntityHtmlIfSafe(entityType, pkg.id, pkg.slug, pkg.status, actor);
  } catch {
    return { written: false, removed: false, path: null, reason: 'sync_error' as const };
  }
}

export async function replacePackageDepartures(
  entityType: DepartureEntityType,
  packageId: string,
  input: {
    departures: Array<Partial<DepartureItem>>;
    privateDatesEnabled?: boolean;
    privateNote?: string;
    heading?: string;
    intro?: string;
    expectedUpdatedAt?: string;
  },
  actor: DepartureActor
) {
  const existing = await loadPackageForUpdate(entityType, packageId);
  assertNotStale(existing.updatedAt, input.expectedUpdatedAt);

  const normalized = input.departures
    .map((d) => normalizeDeparture(d))
    .filter((d) => d.startDate && d.endDate);

  if (normalized.length > 40) {
    throw new BadRequestError('A package can have at most 40 departure dates', 'MAX_DEPARTURES_EXCEEDED');
  }

  const { sections, bookingDates } = extractBookingDates(existing.sectionsData);
  const nextSectionsData = {
    ...sections,
    bookingDates: {
      ...bookingDates,
      ...(input.heading !== undefined ? { heading: input.heading } : {}),
      ...(input.intro !== undefined ? { intro: input.intro } : {}),
      ...(input.privateDatesEnabled !== undefined ? { privateDatesEnabled: input.privateDatesEnabled } : {}),
      ...(input.privateNote !== undefined ? { privateNote: input.privateNote } : {}),
      departures: normalized,
    },
  };

  const updated = await saveBookingDates(entityType, packageId, nextSectionsData, actor);

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'departures.update',
    entityType: entityType === 'trek' ? 'trekking_package' : 'tour_package',
    entityId: updated.id,
    summary: `Updated departures for "${updated.title}" (${normalized.length} scheduled date${normalized.length === 1 ? '' : 's'})`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  const frontendSync = await bestEffortSync(entityType, updated, actor);
  const record = buildPackageDepartureRecord(entityType, updated, getTodayMidnightMs());

  return { ...record, frontendSync };
}

export async function appendPackageDepartures(
  entityType: DepartureEntityType,
  packageId: string,
  input: {
    items: Array<Partial<DepartureItem>>;
    sortChronologically?: boolean;
    expectedUpdatedAt?: string;
  },
  actor: DepartureActor
) {
  const existing = await loadPackageForUpdate(entityType, packageId);
  assertNotStale(existing.updatedAt, input.expectedUpdatedAt);

  const { sections, bookingDates, departures } = extractBookingDates(existing.sectionsData);
  const additions = input.items.map((d) => normalizeDeparture(d)).filter((d) => d.startDate && d.endDate);

  if (departures.length + additions.length > 40) {
    throw new BadRequestError(
      `Cannot add ${additions.length} departure(s): package already has ${departures.length}/40 departures`,
      'MAX_DEPARTURES_EXCEEDED'
    );
  }

  let nextList = [...departures, ...additions];
  if (input.sortChronologically !== false) {
    nextList = sortDeparturesList(nextList);
  }

  const nextSectionsData = {
    ...sections,
    bookingDates: {
      ...bookingDates,
      departures: nextList,
    },
  };

  const updated = await saveBookingDates(entityType, packageId, nextSectionsData, actor);

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'departures.add',
    entityType: entityType === 'trek' ? 'trekking_package' : 'tour_package',
    entityId: updated.id,
    summary: `Added ${additions.length} departure date${additions.length === 1 ? '' : 's'} to "${updated.title}"`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  const frontendSync = await bestEffortSync(entityType, updated, actor);
  const record = buildPackageDepartureRecord(entityType, updated, getTodayMidnightMs());

  return { ...record, addedCount: additions.length, frontendSync };
}

export async function updateSingleDepartureItem(
  entityType: DepartureEntityType,
  packageId: string,
  index: number,
  input: {
    startDate?: string;
    endDate?: string;
    spotsLeft?: string;
    status?: string;
    price?: string;
    expectedUpdatedAt?: string;
  },
  actor: DepartureActor
) {
  const existing = await loadPackageForUpdate(entityType, packageId);
  assertNotStale(existing.updatedAt, input.expectedUpdatedAt);

  const { sections, bookingDates, departures } = extractBookingDates(existing.sectionsData);
  if (index < 0 || index >= departures.length) {
    throw new NotFoundError('Departure item not found at the specified index', 'DEPARTURE_NOT_FOUND');
  }

  const target = departures[index];
  const updatedItem = normalizeDeparture({
    startDate: input.startDate !== undefined ? input.startDate : target.startDate,
    endDate: input.endDate !== undefined ? input.endDate : target.endDate,
    spotsLeft: input.spotsLeft !== undefined ? input.spotsLeft : target.spotsLeft,
    status: input.status !== undefined ? input.status : target.status,
    price: input.price !== undefined ? input.price : target.price,
  });

  const nextList = departures.map((item, idx) => (idx === index ? updatedItem : item));
  const nextSectionsData = {
    ...sections,
    bookingDates: {
      ...bookingDates,
      departures: nextList,
    },
  };

  const updated = await saveBookingDates(entityType, packageId, nextSectionsData, actor);

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'departures.update_item',
    entityType: entityType === 'trek' ? 'trekking_package' : 'tour_package',
    entityId: updated.id,
    summary: `Updated departure (${updatedItem.startDate} – ${updatedItem.endDate}) on "${updated.title}" to ${updatedItem.status}`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  const frontendSync = await bestEffortSync(entityType, updated, actor);
  const record = buildPackageDepartureRecord(entityType, updated, getTodayMidnightMs());

  return { ...record, frontendSync };
}

export async function deleteSingleDepartureItem(
  entityType: DepartureEntityType,
  packageId: string,
  index: number,
  expectedUpdatedAt: string | undefined,
  actor: DepartureActor
) {
  const existing = await loadPackageForUpdate(entityType, packageId);
  assertNotStale(existing.updatedAt, expectedUpdatedAt);

  const { sections, bookingDates, departures } = extractBookingDates(existing.sectionsData);
  if (index < 0 || index >= departures.length) {
    throw new NotFoundError('Departure item not found at the specified index', 'DEPARTURE_NOT_FOUND');
  }

  const removed = departures[index];
  const nextList = departures.filter((_, idx) => idx !== index);
  const nextSectionsData = {
    ...sections,
    bookingDates: {
      ...bookingDates,
      departures: nextList,
    },
  };

  const updated = await saveBookingDates(entityType, packageId, nextSectionsData, actor);

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'departures.delete_item',
    entityType: entityType === 'trek' ? 'trekking_package' : 'tour_package',
    entityId: updated.id,
    summary: `Removed departure (${removed.startDate} – ${removed.endDate}) from "${updated.title}"`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  const frontendSync = await bestEffortSync(entityType, updated, actor);
  const record = buildPackageDepartureRecord(entityType, updated, getTodayMidnightMs());

  return { ...record, frontendSync };
}

export async function bulkUpdateDepartureItems(
  input: {
    targets: Array<{ entityType: DepartureEntityType; packageId: string; index: number }>;
    action: 'set_status' | 'delete';
    status?: string;
    spotsLeft?: string;
  },
  actor: DepartureActor
) {
  const grouped = new Map<string, { entityType: DepartureEntityType; packageId: string; indices: Set<number> }>();
  for (const t of input.targets) {
    const key = `${t.entityType}:${t.packageId}`;
    const entry = grouped.get(key) || { entityType: t.entityType, packageId: t.packageId, indices: new Set<number>() };
    entry.indices.add(t.index);
    grouped.set(key, entry);
  }

  let updatedPackages = 0;
  let affectedDepartures = 0;
  let syncedCount = 0;

  for (const group of grouped.values()) {
    const existing = await loadPackageForUpdate(group.entityType, group.packageId);
    const { sections, bookingDates, departures } = extractBookingDates(existing.sectionsData);

    const validIndices = Array.from(group.indices).filter((idx) => idx >= 0 && idx < departures.length);
    if (validIndices.length === 0) continue;

    const indexSet = new Set(validIndices);
    const nextList =
      input.action === 'delete'
        ? departures.filter((_, idx) => !indexSet.has(idx))
        : departures.map((dep, idx) =>
            indexSet.has(idx)
              ? {
                  ...dep,
                  status: input.status ? input.status.trim() : dep.status,
                  ...(input.spotsLeft !== undefined ? { spotsLeft: input.spotsLeft.trim() } : {}),
                }
              : dep
          );

    const nextSectionsData = {
      ...sections,
      bookingDates: {
        ...bookingDates,
        departures: nextList,
      },
    };

    const updated = await saveBookingDates(group.entityType, group.packageId, nextSectionsData, actor);
    updatedPackages += 1;
    affectedDepartures += validIndices.length;

    await recordActivityLog({
      actorId: actor.actorId,
      action: input.action === 'delete' ? 'departures.bulk_delete' : 'departures.bulk_status',
      entityType: group.entityType === 'trek' ? 'trekking_package' : 'tour_package',
      entityId: updated.id,
      summary:
        input.action === 'delete'
          ? `Bulk removed ${validIndices.length} departure(s) from "${updated.title}"`
          : `Bulk updated ${validIndices.length} departure(s) on "${updated.title}" to ${input.status}`,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    const sync = await bestEffortSync(group.entityType, updated, actor);
    if (sync.written || sync.removed) syncedCount += 1;
  }

  return {
    updatedPackages,
    affectedDepartures,
    syncedCount,
  };
}

export async function rollPastDeparturesForward(
  targets: Array<{ entityType: DepartureEntityType; packageId: string }> | undefined,
  scope: DepartureAccessScope,
  actor: DepartureActor
) {
  const todayMs = getTodayMidnightMs();
  const candidates: Array<{ entityType: DepartureEntityType; packageId: string }> = [];

  if (targets && targets.length > 0) {
    for (const t of targets) {
      if (t.entityType === 'trek' && scope.canUpdateTreks) candidates.push(t);
      if (t.entityType === 'tour' && scope.canUpdateTours) candidates.push(t);
    }
  } else {
    const [treks, tours] = await Promise.all([
      scope.canUpdateTreks
        ? prisma.trekkingPackage.findMany({ where: { deletedAt: null }, select: { id: true } })
        : Promise.resolve([]),
      scope.canUpdateTours
        ? prisma.tourPackage.findMany({ where: { deletedAt: null }, select: { id: true } })
        : Promise.resolve([]),
    ]);
    for (const t of treks) candidates.push({ entityType: 'trek', packageId: t.id });
    for (const t of tours) candidates.push({ entityType: 'tour', packageId: t.id });
  }

  let updatedPackages = 0;
  let rolledDepartures = 0;
  let syncedCount = 0;

  for (const candidate of candidates) {
    const existing = await loadPackageForUpdate(candidate.entityType, candidate.packageId);
    const { sections, bookingDates, departures } = extractBookingDates(existing.sectionsData);
    if (departures.length === 0) continue;

    let packageRolled = 0;
    const nextList = departures.map((dep) => {
      const parsed = parseDeparturePair(dep.startDate, dep.endDate);
      if (parsed.timestamp === null || parsed.timestamp >= todayMs || parsed.year === null) {
        return dep;
      }

      const origYear = parsed.year;
      const origMonth = parsed.monthIndex;
      const origDay = parsed.day;
      let shiftYears = 0;
      let nextDate = new Date(origYear, origMonth, origDay);
      while (nextDate.getTime() < todayMs && shiftYears < 10) {
        shiftYears += 1;
        const targetYear = origYear + shiftYears;
        const maxDay = new Date(targetYear, origMonth + 1, 0).getDate();
        nextDate = new Date(targetYear, origMonth, Math.min(origDay, maxDay));
      }
      if (shiftYears === 0) return dep;

      packageRolled += 1;
      const shiftTextYears = (s: string) =>
        s.replace(/\b(20\d{2})\b/g, (_, yr) => String(Number(yr) + shiftYears));

      const nextStart = /\b20\d{2}\b/.test(dep.startDate)
        ? shiftTextYears(dep.startDate)
        : dep.startDate;
      const nextEnd = /\b20\d{2}\b/.test(dep.endDate)
        ? shiftTextYears(dep.endDate)
        : computeEndDateLabel(nextDate, existing.durationDays);

      return {
        ...dep,
        startDate: nextStart,
        endDate: nextEnd,
      };
    });

    if (packageRolled === 0) continue;

    const sortedList = sortDeparturesList(nextList);
    const nextSectionsData = {
      ...sections,
      bookingDates: {
        ...bookingDates,
        departures: sortedList,
      },
    };

    const updated = await saveBookingDates(candidate.entityType, candidate.packageId, nextSectionsData, actor);
    updatedPackages += 1;
    rolledDepartures += packageRolled;

    await recordActivityLog({
      actorId: actor.actorId,
      action: 'departures.roll_past',
      entityType: candidate.entityType === 'trek' ? 'trekking_package' : 'tour_package',
      entityId: updated.id,
      summary: `Rolled ${packageRolled} past departure date(s) forward on "${updated.title}"`,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    const sync = await bestEffortSync(candidate.entityType, updated, actor);
    if (sync.written || sync.removed) syncedCount += 1;
  }

  return {
    updatedPackages,
    rolledDepartures,
    syncedCount,
  };
}
