/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 6 sections of the Namaste Hiking Trek Legal Documents page (legal-documents.html).
 */

export type LegalDocumentsSectionKind =
  | 'legal_hero_showcase'
  | 'legal_license_matrix'
  | 'legal_document_scans'
  | 'legal_traveler_protection'
  | 'legal_headquarters'
  | 'legal_faq_showcase';

export const LEGAL_DOCUMENTS_SECTION_LABELS: Record<LegalDocumentsSectionKind, string> = {
  legal_hero_showcase: 'Legal Hero & Trust Strip',
  legal_license_matrix: 'License Matrix Table',
  legal_document_scans: 'Official Document Scans',
  legal_traveler_protection: 'Traveler Protection',
  legal_headquarters: 'Kathmandu HQ & Map',
  legal_faq_showcase: 'Legal FAQ Accordion',
};

export type LegalTone = 'emerald' | 'indigo';

export type LegalIconKey =
  | 'building'
  | 'compass'
  | 'receipt'
  | 'factory'
  | 'landmark'
  | 'map_pin'
  | 'users'
  | 'mountain'
  | 'leaf'
  | 'credit_card'
  | 'shield_check'
  | 'file_text'
  | 'check_circle'
  | 'globe'
  | 'award';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveLegalPreviewUrl(src: string): string {
  const s = String(src || '').trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asBool(val: unknown, fallback: boolean): boolean {
  return typeof val === 'boolean' ? val : fallback;
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function asArr<T = Record<string, unknown>>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

function asTone(val: unknown, fallback: LegalTone = 'emerald'): LegalTone {
  return val === 'indigo' || val === 'emerald' ? val : fallback;
}

/**
 * Single source of truth for resolving whether a PageSectionItem should use
 * one of the 6 dedicated Legal Documents Studio editors (used by both
 * WebsitePageStudio and PageSectionBuilder).
 */
export function resolveLegalDocumentsSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): LegalDocumentsSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in LEGAL_DOCUMENTS_SECTION_LABELS) {
    return explicitStyle as LegalDocumentsSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'legal-documents' && slug !== 'legal_documents') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' || key === 'hero' || key.includes('hero')) {
    return 'legal_hero_showcase';
  }
  if (
    key === 'license-matrix' ||
    key === 'license_matrix' ||
    sec.blockType === 'comparison_table' ||
    /license matrix|corporate registration/i.test(h)
  ) {
    return 'legal_license_matrix';
  }
  if (
    key === 'document-scans' ||
    key === 'document_scans' ||
    /official document scans/i.test(h)
  ) {
    return 'legal_document_scans';
  }
  if (
    key === 'traveler-protection' ||
    key === 'traveler_protection' ||
    /why legal registration protects/i.test(h)
  ) {
    return 'legal_traveler_protection';
  }
  if (
    key === 'office-verification' ||
    key === 'office_verification' ||
    sec.blockType === 'contact_info' ||
    /kathmandu headquarters|visit our kathmandu/i.test(h)
  ) {
    return 'legal_headquarters';
  }
  if (sec.blockType === 'faq_list' || key === 'faq' || /frequently asked questions/i.test(h)) {
    return 'legal_faq_showcase';
  }

  return null;
}

// ============================================================================
// 1. HERO SECTION (section.legal-hero-section)
// ============================================================================

export interface LegalHeroTrustCard {
  value: string;
  label: string;
}

export interface LegalHeroData {
  layoutStyle: 'legal_hero_showcase';
  showEyebrowPill: boolean;
  eyebrowPill: string;
  title: string;
  description: string;
  trustCards: LegalHeroTrustCard[];
}

export const DEFAULT_LEGAL_HERO_DATA: LegalHeroData = {
  layoutStyle: 'legal_hero_showcase',
  showEyebrowPill: false,
  eyebrowPill: 'Government Authorized · Nepal',
  title: 'Official Legal Documents & Accreditations',
  description:
    'Complete statutory transparency for our international guests. Namaste Hiking Trek operates under formal regulatory licenses issued by the Nepal Ministry of Culture, Tourism & Civil Aviation, the Office of the Company Registrar, the Nepal Central Bank (NRB), and national alpine associations.',
  trustCards: [
    { value: 'DoT Licensed', label: 'Ministry of Tourism Operating License' },
    { value: 'Govt. Registered', label: 'Office of the Company Registrar (Pvt. Ltd.)' },
    { value: 'NRB Authorized', label: 'Central Bank Foreign Exchange Permit' },
    { value: 'TAAN & NMA', label: 'Active Corporate & Peak Climbing Member' },
  ],
};

export function normalizeLegalHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): LegalHeroData {
  const raw = asObj(contentJson);
  const rawCards = asArr<Record<string, unknown>>(raw.trustCards)
    .map((c) => ({ value: asStr(c.value), label: asStr(c.label) }))
    .filter((c) => c.value || c.label);

  return {
    layoutStyle: 'legal_hero_showcase',
    showEyebrowPill: asBool(raw.showEyebrowPill, false),
    eyebrowPill: asStr(raw.eyebrowPill) || asStr(raw.badge) || DEFAULT_LEGAL_HERO_DATA.eyebrowPill,
    title: asStr(raw.title) || asStr(heading) || DEFAULT_LEGAL_HERO_DATA.title,
    description:
      asStr(raw.description) || asStr(subheading) || DEFAULT_LEGAL_HERO_DATA.description,
    trustCards:
      rawCards.length > 0
        ? rawCards
        : DEFAULT_LEGAL_HERO_DATA.trustCards.map((c) => ({ ...c })),
  };
}

export function serializeLegalHeroContent(
  existing: Record<string, unknown>,
  data: LegalHeroData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'legal_hero_showcase',
    heroStyle: 'legal_hero_showcase',
    showEyebrowPill: data.showEyebrowPill,
    eyebrowPill: data.eyebrowPill,
    badge: data.showEyebrowPill ? data.eyebrowPill : '',
    title: data.title,
    description: data.description,
    trustCards: data.trustCards,
  };
}

// ============================================================================
// 2. CORPORATE REGISTRATION & LICENSE MATRIX (#license-matrix)
// ============================================================================

export interface LegalMatrixRow {
  icon: LegalIconKey;
  tone: LegalTone;
  authorityTitle: string;
  authoritySubtitle: string;
  documentName: string;
  documentSubtitle: string;
  issuingMinistry: string;
  statutoryScope: string;
  statusIcon: LegalIconKey;
  statusLabel: string;
  statusTone: LegalTone;
}

export interface LegalLicenseMatrixData {
  layoutStyle: 'legal_license_matrix';
  heading: string;
  subheading: string;
  columns: [string, string, string, string, string];
  rows: LegalMatrixRow[];
}

export const DEFAULT_LEGAL_MATRIX_DATA: LegalLicenseMatrixData = {
  layoutStyle: 'legal_license_matrix',
  heading: 'Corporate Registration & License Matrix',
  subheading:
    'Review our official institutional records, government licensing divisions, and statutory operating scopes below.',
  columns: [
    'Governing Body / Institution',
    'Official Document Name',
    'Issuing Authority & Ministry',
    'Registered Statutory Scope',
    'Status',
  ],
  rows: [
    {
      icon: 'building',
      tone: 'emerald',
      authorityTitle: 'Office of the Company Registrar',
      authoritySubtitle: 'Government of Nepal',
      documentName: 'Certificate of Incorporation',
      documentSubtitle: 'Private Limited Company',
      issuingMinistry: 'Ministry of Industry, Commerce & Supplies',
      statutoryScope:
        'Legally incorporated private limited tourism enterprise under the Companies Act of Nepal.',
      statusIcon: 'check_circle',
      statusLabel: 'Verified Active',
      statusTone: 'emerald',
    },
    {
      icon: 'compass',
      tone: 'emerald',
      authorityTitle: 'Department of Tourism (DoT)',
      authoritySubtitle: 'Tourism Industry Division',
      documentName: 'Trekking Agency Operating License',
      documentSubtitle: 'Tourism License Certificate',
      issuingMinistry: 'Ministry of Culture, Tourism & Civil Aviation',
      statutoryScope:
        'License No: 3556/083/84 (Valid to 09 July 2031). Commercial trekking expeditions, high pass crossings, mountain guiding, and national alpine tours.',
      statusIcon: 'shield_check',
      statusLabel: 'DoT Licensed #3556',
      statusTone: 'emerald',
    },
    {
      icon: 'receipt',
      tone: 'emerald',
      authorityTitle: 'Inland Revenue Department',
      authoritySubtitle: 'Taxpayer Service Office',
      documentName: 'PAN & VAT Registration',
      documentSubtitle: 'Permanent Account Number',
      issuingMinistry: 'Ministry of Finance · Government of Nepal',
      statutoryScope:
        'PAN: 623606649 (IRO Balaju, KMC-16 Nayabazar). Corporate tax, Value Added Tax (VAT), formal fiscal invoicing, and national revenue compliance.',
      statusIcon: 'check_circle',
      statusLabel: 'PAN: 623606649',
      statusTone: 'emerald',
    },
    {
      icon: 'factory',
      tone: 'emerald',
      authorityTitle: 'Office of Industry, Commerce & Tourism (Gharelu)',
      authoritySubtitle: 'Bagamati Province · Tripureshwor',
      documentName: 'Small Industry Registration Certificate',
      documentSubtitle: 'घरेलु तथा साना उद्योग दर्ता',
      issuingMinistry: 'Ministry of Industry, Tourism, Labour & Transport',
      statutoryScope:
        'Reg. No: 5157/083/084. Statutory enterprise registration with authorized capital of NPR 2,500,000/- for trekking agency operations.',
      statusIcon: 'check_circle',
      statusLabel: 'Reg #5157',
      statusTone: 'emerald',
    },
    {
      icon: 'landmark',
      tone: 'indigo',
      authorityTitle: 'Nepal Rastra Bank (Central Bank)',
      authoritySubtitle: 'Central Bank of Nepal',
      documentName: 'Foreign Exchange Permit',
      documentSubtitle: 'Forex Management Division',
      issuingMinistry: 'Foreign Exchange Management Department',
      statutoryScope:
        'Authorized receipt and processing of foreign convertible currencies (USD, EUR, GBP, AUD) and bank wire transfers.',
      statusIcon: 'globe',
      statusLabel: 'FX Authorized',
      statusTone: 'indigo',
    },
    {
      icon: 'map_pin',
      tone: 'emerald',
      authorityTitle: 'Kathmandu Metropolitan City',
      authoritySubtitle: 'Municipal Government',
      documentName: 'Municipal Business License',
      documentSubtitle: 'Local Ward Registration (Ward 44600)',
      issuingMinistry: 'Kathmandu Ward Local Administration',
      statutoryScope:
        'Physical commercial headquarters registration at Ekata Basti Marg, Kathmandu, Bagmati Province.',
      statusIcon: 'check_circle',
      statusLabel: 'Locally Registered',
      statusTone: 'emerald',
    },
    {
      icon: 'users',
      tone: 'emerald',
      authorityTitle: "Trekking Agencies' Association of Nepal",
      authoritySubtitle: 'TAAN Apex Association',
      documentName: 'General Corporate Membership',
      documentSubtitle: 'Active Member (Since 2016)',
      issuingMinistry: 'TAAN Executive Committee',
      statutoryScope:
        'Ethical porter welfare compliance, load limits (max 20–25 kg), medical insurance, and TIMS trail card issuance.',
      statusIcon: 'check_circle',
      statusLabel: 'Active Member',
      statusTone: 'emerald',
    },
    {
      icon: 'mountain',
      tone: 'emerald',
      authorityTitle: 'Nepal Mountaineering Association',
      authoritySubtitle: 'NMA Alpine Authority',
      documentName: 'Peak Climbing Operator License',
      documentSubtitle: 'Mountaineering Accreditation',
      issuingMinistry: 'NMA Central Executive Board',
      statutoryScope:
        'Authorized organizer for all 27 NMA trekking peaks (Mera Peak, Island Peak, Lobuche East, Pisang Peak).',
      statusIcon: 'shield_check',
      statusLabel: 'Climbing Operator',
      statusTone: 'emerald',
    },
    {
      icon: 'leaf',
      tone: 'emerald',
      authorityTitle: 'Nepal Tourism Board (NTB)',
      authoritySubtitle: 'National Tourism Board',
      documentName: 'Certified Adventure Operator',
      documentSubtitle: 'National Board Certification',
      issuingMinistry: 'Nepal Tourism Board Registry',
      statutoryScope:
        'National certification for sustainable eco-trekking, environmental conservation, and Leave No Trace (LNT) stewardship.',
      statusIcon: 'award',
      statusLabel: 'NTB Certified',
      statusTone: 'emerald',
    },
  ],
};

export function normalizeLegalMatrixData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): LegalLicenseMatrixData {
  const raw = asObj(contentJson);
  const rawCols = Array.isArray(raw.columns)
    ? raw.columns.map((c) => asStr(c).trim()).filter(Boolean)
    : [];
  const columns: [string, string, string, string, string] = [
    rawCols[0] || DEFAULT_LEGAL_MATRIX_DATA.columns[0],
    rawCols[1] || DEFAULT_LEGAL_MATRIX_DATA.columns[1],
    rawCols[2] || DEFAULT_LEGAL_MATRIX_DATA.columns[2],
    rawCols[3] || DEFAULT_LEGAL_MATRIX_DATA.columns[3],
    rawCols[4] || DEFAULT_LEGAL_MATRIX_DATA.columns[4],
  ];

  let rows: LegalMatrixRow[] = [];
  if (Array.isArray(raw.matrixRows) && raw.matrixRows.length > 0) {
    rows = raw.matrixRows.map((item, idx) => {
      const r = asObj(item);
      const fb = DEFAULT_LEGAL_MATRIX_DATA.rows[idx % DEFAULT_LEGAL_MATRIX_DATA.rows.length];
      return {
        icon: (asStr(r.icon) || fb.icon) as LegalIconKey,
        tone: asTone(r.tone, fb.tone),
        authorityTitle: asStr(r.authorityTitle),
        authoritySubtitle: asStr(r.authoritySubtitle),
        documentName: asStr(r.documentName),
        documentSubtitle: asStr(r.documentSubtitle),
        issuingMinistry: asStr(r.issuingMinistry),
        statutoryScope: asStr(r.statutoryScope),
        statusIcon: (asStr(r.statusIcon) || fb.statusIcon) as LegalIconKey,
        statusLabel: asStr(r.statusLabel),
        statusTone: asTone(r.statusTone, fb.statusTone),
      };
    });
  } else if (Array.isArray(raw.rows) && raw.rows.length > 0 && Array.isArray(raw.rows[0])) {
    // Graceful migration from legacy generic comparison_table rows
    rows = (raw.rows as unknown[][]).map((cells, idx) => {
      const fb = DEFAULT_LEGAL_MATRIX_DATA.rows[idx % DEFAULT_LEGAL_MATRIX_DATA.rows.length];
      return {
        icon: fb.icon,
        tone: fb.tone,
        authorityTitle: asStr(cells[0]) || fb.authorityTitle,
        authoritySubtitle: '',
        documentName: asStr(cells[1]) || fb.documentName,
        documentSubtitle: '',
        issuingMinistry: asStr(cells[2]) || fb.issuingMinistry,
        statutoryScope: asStr(cells[3]) || fb.statutoryScope,
        statusIcon: fb.statusIcon,
        statusLabel: asStr(cells[4]) || fb.statusLabel,
        statusTone: /fx/i.test(asStr(cells[4])) ? 'indigo' : fb.statusTone,
      };
    });
  }

  return {
    layoutStyle: 'legal_license_matrix',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_LEGAL_MATRIX_DATA.heading,
    subheading: asStr(raw.subheading) || asStr(subheading) || DEFAULT_LEGAL_MATRIX_DATA.subheading,
    columns,
    rows:
      rows.length > 0
        ? rows
        : DEFAULT_LEGAL_MATRIX_DATA.rows.map((r) => ({ ...r })),
  };
}

export function serializeLegalMatrixContent(
  existing: Record<string, unknown>,
  data: LegalLicenseMatrixData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'legal_license_matrix',
    heading: data.heading,
    subheading: data.subheading,
    columns: data.columns,
    matrixRows: data.rows,
    // Keep generic comparison_table format in sync for backward compatibility
    rows: data.rows.map((r) => [
      [r.authorityTitle, r.authoritySubtitle].filter(Boolean).join(' — '),
      [r.documentName, r.documentSubtitle].filter(Boolean).join(' — '),
      r.issuingMinistry,
      r.statutoryScope,
      r.statusLabel,
    ]),
  };
}

// ============================================================================
// 3. OFFICIAL DOCUMENT SCANS & INTERACTIVE LIGHTBOX (#document-scans + #doc-modal)
// ============================================================================

export type LegalScanThumbMode = 'scan' | 'logo' | 'icon';

export interface LegalDocumentScanCard {
  thumbMode: LegalScanThumbMode;
  thumbBadge: string;
  thumbBadgeTone: LegalTone;
  overlayLabel: string;
  imageUrl: string;
  imageAlt: string;
  pdfUrl: string;
  authorityTag: string;
  cardTitle: string;
  cardDescription: string;
  points: string[];
  buttonLabel: string;
  // Lightbox modal fields
  modalTitle: string;
  modalAuthority: string;
  docNumber: string;
  validityStatus: string;
  modalDescription: string;
}

export interface LegalDocumentScansData {
  layoutStyle: 'legal_document_scans';
  heading: string;
  subheading: string;
  cards: LegalDocumentScanCard[];
  modalVerificationTitle: string;
  modalVerificationText: string;
  modalFullScanLabel: string;
  modalWhatsappLabel: string;
  modalWhatsappUrl: string;
}

export const DEFAULT_LEGAL_SCANS_DATA: LegalDocumentScansData = {
  layoutStyle: 'legal_document_scans',
  heading: 'Explore Our Official Document Scans',
  subheading:
    'Click on any certificate card below to open the interactive high-resolution inspection modal and review full statutory details, registration numbers, and government seals.',
  modalVerificationTitle: 'Independent Verification',
  modalVerificationText:
    'You can verify this document by contacting our Kathmandu desk or checking with the Department of Tourism and TAAN.',
  modalFullScanLabel: 'Open Full Scan Image ↗',
  modalWhatsappLabel: 'Chat on WhatsApp for Official Verification Details →',
  modalWhatsappUrl: 'https://wa.me/9779849009919',
  cards: [
    {
      thumbMode: 'scan',
      thumbBadge: 'DoT License · 3556/083/84',
      thumbBadgeTone: 'emerald',
      overlayLabel: 'Inspect High-Res Scan',
      imageUrl: 'images/legal-documents/tourism-operating-license-page-1.jpg',
      imageAlt: 'Department of Tourism License Scan',
      pdfUrl: 'Trek Images/official documents of Namaste hiking trek/Tourism Certificate of namaste hiking trek.pdf',
      authorityTag: 'Ministry of Tourism',
      cardTitle: 'Tourism Operating License',
      cardDescription:
        'Government authorization to operate trekking, peak climbing, and tours across all Himalayan regions.',
      points: [
        'License No: 3556/083/84 (Valid to July 2031).',
        'Nationwide commercial expedition operations.',
        'Certified Sherpa guides and high-altitude crews.',
      ],
      buttonLabel: 'Inspect Scan',
      modalTitle: 'Tourism Operating License (पर्यटन इजाजत पत्र)',
      modalAuthority:
        'Bagamati Province Tourism Office · Ministry of Industry, Tourism, Labour & Transport',
      docNumber: 'License No: 3556/083/84',
      validityStatus: 'Valid to 09 July, 2031 (2088/03/24 BS)',
      modalDescription:
        'Official Tourism Operating License (License No. 3556/083/84) issued under the Provincial Tourism Act, 2078 BS. Formally authorizes Namaste Hiking Trek Pvt. Ltd. (Proprietor: Mr. Kamal Bahadur Gurung, Head Office: K.M.C.-16, Kathmandu) to conduct nationwide commercial trekking expeditions, peak climbing, alpine guiding, and high pass crossings across Nepal with audited compliance through 2031.',
    },
    {
      thumbMode: 'scan',
      thumbBadge: 'Company Registrar (OCR)',
      thumbBadgeTone: 'emerald',
      overlayLabel: 'Inspect High-Res Scan',
      imageUrl: 'images/legal-documents/ocr-company-registration-certificate.jpg',
      imageAlt: 'Company Registrar Certificate of Incorporation Scan',
      pdfUrl: 'Trek Images/official documents of Namaste hiking trek/OCR Certificate of namaste hiking trek.pdf',
      authorityTag: 'Ministry of Industry',
      cardTitle: 'Certificate of Incorporation',
      cardDescription:
        'Incorporated under the Companies Act of Nepal as a licensed private limited tourism company.',
      points: [
        'Formal corporate standing under Nepalese law.',
        'State-approved articles of association.',
        'Headquarters registered in Kathmandu.',
      ],
      buttonLabel: 'Inspect Scan',
      modalTitle: 'Certificate of Incorporation (कम्पनी दर्ता प्रमाण-पत्र)',
      modalAuthority: 'Office of the Company Registrar · Ministry of Industry, Commerce & Supplies',
      docNumber: 'Company Registration Certificate',
      validityStatus: 'Registered Private Limited Enterprise',
      modalDescription:
        'Statutory Certificate of Incorporation issued under the Companies Act of Nepal by the Office of the Company Registrar, Kathmandu. Formally incorporates Namaste Hiking Trek Pvt. Ltd. as a legally registered corporate entity with state-authorized articles of association and commercial standing.',
    },
    {
      thumbMode: 'scan',
      thumbBadge: 'PAN: 623606649',
      thumbBadgeTone: 'emerald',
      overlayLabel: 'Inspect High-Res Scan',
      imageUrl: 'images/legal-documents/pan-vat-tax-registration-certificate.jpg',
      imageAlt: 'Inland Revenue Department PAN Registration Scan',
      pdfUrl: 'Trek Images/official documents of Namaste hiking trek/PAN Certificate of namaste hiking trek.pdf',
      authorityTag: 'Ministry of Finance',
      cardTitle: 'PAN & VAT Registration',
      cardDescription:
        'Formal registration with the Inland Revenue Department ensuring complete fiscal transparency.',
      points: [
        'PAN Number: 623606649 (IRO Balaju).',
        'Government-audited tax invoices for bookings.',
        'Transparent corporate fiscal accounting.',
      ],
      buttonLabel: 'Inspect Scan',
      modalTitle: 'PAN & VAT Tax Registration (स्थायी लेखा नम्बर दर्ता प्रमाण-पत्र)',
      modalAuthority: 'Inland Revenue Department (Balaju IRO) · Ministry of Finance',
      docNumber: 'PAN: 623606649',
      validityStatus: 'Active & Tax Compliant Entity',
      modalDescription:
        'Official Permanent Account Number (PAN) and tax registration certificate (PAN No. 623606649) issued by Inland Revenue Office, Balaju. Registered for Namaste Hiking Trek Pvt. Ltd., KMC-16 Nayabazar, Kathmandu, covering trekking services, reservations, and related hospitality operations with audited tax compliance.',
    },
    {
      thumbMode: 'scan',
      thumbBadge: 'Gharelu · 5157/083/084',
      thumbBadgeTone: 'emerald',
      overlayLabel: 'Inspect High-Res Scan',
      imageUrl: 'images/legal-documents/gharelu-cottage-and-small-industries-certificate-page-1.jpg',
      imageAlt: 'Cottage and Small Industry Certificate Scan',
      pdfUrl: 'Trek Images/official documents of Namaste hiking trek/gharelu certificate of namaste hiking trek.pdf',
      authorityTag: 'Industry & Commerce',
      cardTitle: 'Cottage & Small Industry Registration',
      cardDescription:
        'Provincial statutory enterprise registration authorizing corporate commercial trekking operations.',
      points: [
        'Registration No: 5157/083/084.',
        'Authorized Capital: NPR 2,500,000/-.',
        'Registered under Provincial Industrial Act.',
      ],
      buttonLabel: 'Inspect Scan',
      modalTitle: 'Cottage & Small Industry Enterprise Registration (घरेलु तथा साना उद्योग दर्ता प्रमाण-पत्र)',
      modalAuthority: 'Office of Industry, Commerce & Tourism (Tripureshwor) · Bagamati Province',
      docNumber: 'Reg. No: 5157/083/084',
      validityStatus: 'Registered Industry · NPR 2,500,000 Capital',
      modalDescription:
        'Statutory Business Registration Certificate (Pvt. Ltd. Reg. No. 5157/083/084) issued under the Provincial Industrial Enterprises Act by the Office of Industry, Commerce and Tourism, Tripureshwor, Kathmandu (Gharelu tatha Sana Udhyog). Formally registers Namaste Hiking Trek Pvt. Ltd. with authorized capital of NPR 2,500,000 to conduct trekking agency operations, mountain tourism guiding, and employment.',
    },
    {
      thumbMode: 'icon',
      thumbBadge: 'NRB Forex',
      thumbBadgeTone: 'indigo',
      overlayLabel: 'Inspect Authority Scope',
      imageUrl: 'images/associations/logo-nepal-gov.svg',
      imageAlt: 'Nepal Rastra Bank Foreign Exchange Permit',
      pdfUrl: '',
      authorityTag: 'Central Bank of Nepal',
      cardTitle: 'Foreign Exchange License',
      cardDescription:
        'State banking authorization to legally accept convertible international currencies and wire transfers.',
      points: [
        'Secure international bank wire transfers.',
        'Accepts USD, EUR, GBP, AUD, CAD, and SGD.',
        'Central bank audited anti-money laundering compliance.',
      ],
      buttonLabel: 'Inspect Details',
      modalTitle: 'Foreign Exchange Management License (विदेशी मुद्रा कारोबार इजाजत पत्र)',
      modalAuthority: 'Nepal Rastra Bank (Central Bank of Nepal)',
      docNumber: 'Forex Management Division Permit',
      validityStatus: 'Central Bank Authorized Dealer',
      modalDescription:
        'Special statutory authorization granted by Nepal Rastra Bank (Central Bank) permitting Namaste Hiking Trek to legally receive, hold, and process convertible foreign currencies (USD, EUR, GBP, AUD) and handle international wire transfers in accordance with banking laws.',
    },
    {
      thumbMode: 'logo',
      thumbBadge: 'TAAN Member',
      thumbBadgeTone: 'emerald',
      overlayLabel: 'Inspect Accreditation',
      imageUrl: 'images/associations/logo-taan.png',
      imageAlt: "TAAN - Trekking Agencies' Association of Nepal",
      pdfUrl: '',
      authorityTag: 'National Trekking Apex',
      cardTitle: 'TAAN Corporate Membership',
      cardDescription:
        "Active membership in the Trekking Agencies' Association of Nepal since early corporate foundation in 2016.",
      points: [
        'Strict porter load limits (max 20–25 kg).',
        'Mandatory medical & emergency crew insurance.',
        'Authorized TIMS trail safety card issuer.',
      ],
      buttonLabel: 'Inspect Details',
      modalTitle: 'TAAN General Corporate Membership Certificate',
      modalAuthority: "Trekking Agencies' Association of Nepal (TAAN)",
      docNumber: 'General Corporate Member (Since 2016)',
      validityStatus: 'Active Corporate Member in Good Standing',
      modalDescription:
        "General Corporate Membership Certificate of TAAN, Nepal's apex national trekking association. Mandates strict compliance with ethical porter welfare standards, comprehensive high-altitude mountain staff insurance, fair living wages, and authorized TIMS card issuance.",
    },
    {
      thumbMode: 'logo',
      thumbBadge: 'NMA Peaks',
      thumbBadgeTone: 'emerald',
      overlayLabel: 'Inspect Accreditation',
      imageUrl: 'images/associations/logo-nma.png',
      imageAlt: 'Nepal Mountaineering Association',
      pdfUrl: '',
      authorityTag: 'National Alpine Authority',
      cardTitle: 'NMA Peak Climbing License',
      cardDescription:
        'Accreditation to organize expeditions on all 27 NMA trekking peaks with certified climbing Sherpas.',
      points: [
        'Permit issuing authority for Mera, Island & Lobuche.',
        'Certified high-altitude technical climbing leaders.',
        'Standing protocol with Himalayan Rescue Association.',
      ],
      buttonLabel: 'Inspect Details',
      modalTitle: 'NMA Peak Climbing & Alpine Operator Certificate',
      modalAuthority: 'Nepal Mountaineering Association (NMA)',
      docNumber: 'Alpine Climbing Operator',
      validityStatus: 'Recognized Expeditions Agency',
      modalDescription:
        'Official accreditation issued by the Nepal Mountaineering Association authorizing Namaste Hiking Trek to organize climbing expeditions and issue climbing permits for all 27 designated NMA trekking peaks including Mera Peak, Island Peak, and Lobuche East.',
    },
    {
      thumbMode: 'logo',
      thumbBadge: 'NTB Certified',
      thumbBadgeTone: 'emerald',
      overlayLabel: 'Inspect Accreditation',
      imageUrl: 'images/associations/logo-ntb.svg',
      imageAlt: 'Nepal Tourism Board',
      pdfUrl: '',
      authorityTag: 'National Promotion & Safety',
      cardTitle: 'Nepal Tourism Board (NTB)',
      cardDescription:
        'National board certification for responsible, sustainable, and culturally respectful mountain travel in Nepal.',
      points: [
        'Certified sustainable adventure operator.',
        'Adherence to Leave No Trace (LNT) guidelines.',
        'Active supporter of local mountain communities.',
      ],
      buttonLabel: 'Inspect Details',
      modalTitle: 'Nepal Tourism Board Certified Adventure Operator',
      modalAuthority: 'Nepal Tourism Board (NTB) · National Tourism Authority',
      docNumber: 'National Board Certification',
      validityStatus: 'Certified Sustainable Tour Operator',
      modalDescription:
        'Official certification by the Nepal Tourism Board recognizing Namaste Hiking Trek as an authorized national adventure tourism operator. Validates our adherence to national sustainable eco-trekking codes, environmental trail stewardship, and Leave No Trace (LNT) principles.',
    },
  ],
};

export function normalizeLegalScansData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): LegalDocumentScansData {
  const raw = asObj(contentJson);
  const rawCards = asArr<Record<string, unknown>>(raw.cards);
  let cards: LegalDocumentScanCard[] = [];

  if (rawCards.length > 0) {
    cards = rawCards.map((c, idx) => {
      const fb = DEFAULT_LEGAL_SCANS_DATA.cards[idx % DEFAULT_LEGAL_SCANS_DATA.cards.length];
      const mode = asStr(c.thumbMode);
      return {
        thumbMode: (mode === 'scan' || mode === 'logo' || mode === 'icon'
          ? mode
          : fb.thumbMode) as LegalScanThumbMode,
        thumbBadge: asStr(c.thumbBadge),
        thumbBadgeTone: asTone(c.thumbBadgeTone, fb.thumbBadgeTone),
        overlayLabel: asStr(c.overlayLabel) || fb.overlayLabel,
        imageUrl: asStr(c.imageUrl),
        imageAlt: asStr(c.imageAlt),
        pdfUrl: asStr(c.pdfUrl),
        authorityTag: asStr(c.authorityTag),
        cardTitle: asStr(c.cardTitle),
        cardDescription: asStr(c.cardDescription),
        points: Array.isArray(c.points) ? c.points.map((p) => asStr(p)) : [...fb.points],
        buttonLabel: asStr(c.buttonLabel) || fb.buttonLabel,
        modalTitle: asStr(c.modalTitle) || asStr(c.cardTitle),
        modalAuthority: asStr(c.modalAuthority) || asStr(c.authorityTag),
        docNumber: asStr(c.docNumber),
        validityStatus: asStr(c.validityStatus) || 'Verified Government Record',
        modalDescription: asStr(c.modalDescription) || asStr(c.cardDescription),
      };
    });
  } else if (Array.isArray(raw.items) && raw.items.length > 0) {
    // Graceful migration from legacy generic document_gallery items
    cards = asArr<Record<string, unknown>>(raw.items).map((it, idx) => {
      const fb = DEFAULT_LEGAL_SCANS_DATA.cards[idx % DEFAULT_LEGAL_SCANS_DATA.cards.length];
      const img = asStr(it.imageUrl) || fb.imageUrl;
      return {
        ...fb,
        thumbBadge: asStr(it.regNumber) || fb.thumbBadge,
        imageUrl: img,
        imageAlt: asStr(it.title) || fb.imageAlt,
        authorityTag: asStr(it.authority) || fb.authorityTag,
        cardTitle: asStr(it.title) || fb.cardTitle,
        cardDescription: asStr(it.caption) || fb.cardDescription,
        modalTitle: asStr(it.title) || fb.modalTitle,
        modalAuthority: asStr(it.authority) || fb.modalAuthority,
        docNumber: asStr(it.regNumber) || fb.docNumber,
        modalDescription: asStr(it.caption) || fb.modalDescription,
      };
    });
  }

  return {
    layoutStyle: 'legal_document_scans',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_LEGAL_SCANS_DATA.heading,
    subheading: asStr(raw.subheading) || asStr(subheading) || DEFAULT_LEGAL_SCANS_DATA.subheading,
    cards:
      cards.length > 0
        ? cards
        : DEFAULT_LEGAL_SCANS_DATA.cards.map((c) => ({ ...c, points: [...c.points] })),
    modalVerificationTitle:
      asStr(raw.modalVerificationTitle) || DEFAULT_LEGAL_SCANS_DATA.modalVerificationTitle,
    modalVerificationText:
      asStr(raw.modalVerificationText) || DEFAULT_LEGAL_SCANS_DATA.modalVerificationText,
    modalFullScanLabel:
      asStr(raw.modalFullScanLabel) || DEFAULT_LEGAL_SCANS_DATA.modalFullScanLabel,
    modalWhatsappLabel:
      asStr(raw.modalWhatsappLabel) || DEFAULT_LEGAL_SCANS_DATA.modalWhatsappLabel,
    modalWhatsappUrl:
      asStr(raw.modalWhatsappUrl) || DEFAULT_LEGAL_SCANS_DATA.modalWhatsappUrl,
  };
}

export function serializeLegalScansContent(
  existing: Record<string, unknown>,
  data: LegalDocumentScansData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'legal_document_scans',
    heading: data.heading,
    subheading: data.subheading,
    cards: data.cards,
    modalVerificationTitle: data.modalVerificationTitle,
    modalVerificationText: data.modalVerificationText,
    modalFullScanLabel: data.modalFullScanLabel,
    modalWhatsappLabel: data.modalWhatsappLabel,
    modalWhatsappUrl: data.modalWhatsappUrl,
    // Keep generic document_gallery items synced for compatibility
    items: data.cards.map((c) => ({
      title: c.cardTitle,
      authority: c.authorityTag,
      regNumber: c.docNumber || c.thumbBadge,
      imageUrl: c.imageUrl,
      caption: c.cardDescription,
    })),
  };
}

// ============================================================================
// 4. WHY LEGAL REGISTRATION PROTECTS YOUR TREK (#traveler-protection)
// ============================================================================

export interface LegalProtectionPillar {
  icon: LegalIconKey;
  title: string;
  description: string;
}

export interface LegalTravelerProtectionData {
  layoutStyle: 'legal_traveler_protection';
  heading: string;
  subheading: string;
  pillars: LegalProtectionPillar[];
}

export const DEFAULT_LEGAL_PROTECTION_DATA: LegalTravelerProtectionData = {
  layoutStyle: 'legal_traveler_protection',
  heading: 'Why Legal Registration Protects Your Trek',
  subheading:
    'In remote Himalayan terrain, legal licensing is not just a formality—it is the bedrock of your financial security, medical evacuation safety, and genuine permit validity.',
  pillars: [
    {
      icon: 'credit_card',
      title: 'Central Bank Protected Payments',
      description:
        'Your advance reservation deposit and wire transfers are received into state-audited corporate accounts regulated by Nepal Rastra Bank. Your financial investment is 100% bonded and protected against unauthorized commercial practices.',
    },
    {
      icon: 'shield_check',
      title: 'Guaranteed Helicopter Evacuation',
      description:
        'During high-altitude medical emergencies or Acute Mountain Sickness (AMS), only government-licensed agencies possess standing authority to coordinate immediate helicopter extraction with the Civil Aviation Authority and international insurance underwriters.',
    },
    {
      icon: 'file_text',
      title: 'Legitimate Government Permits',
      description:
        'Government conservation permits (Sagarmatha, Annapurna, Langtang) and government liaison permits for restricted areas (Manaslu, Upper Mustang, Nar-Phu) are officially issued in your legal name, preventing trail entry denial or border fines.',
    },
    {
      icon: 'users',
      title: 'Mandatory Crew Life & Medical Insurance',
      description:
        'Statutory regulations mandate that every guide, porter, and kitchen crew member carrying your expedition equipment is fully insured against high-altitude accidents, frostbite, and illness, while adhering to strict 20–25 kg load limits.',
    },
  ],
};

export function normalizeLegalProtectionData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): LegalTravelerProtectionData {
  const raw = asObj(contentJson);
  const source =
    Array.isArray(raw.pillars) && raw.pillars.length > 0
      ? raw.pillars
      : Array.isArray(raw.items) && raw.items.length > 0
        ? raw.items
        : [];
  const pillars = asArr<Record<string, unknown>>(source)
    .map((p, idx) => {
      const fb =
        DEFAULT_LEGAL_PROTECTION_DATA.pillars[idx % DEFAULT_LEGAL_PROTECTION_DATA.pillars.length];
      return {
        icon: (asStr(p.icon) || fb.icon) as LegalIconKey,
        title: asStr(p.title),
        description: asStr(p.description) || asStr(p.caption),
      };
    })
    .filter((p) => p.title || p.description);

  return {
    layoutStyle: 'legal_traveler_protection',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_LEGAL_PROTECTION_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_LEGAL_PROTECTION_DATA.subheading,
    pillars:
      pillars.length > 0
        ? pillars
        : DEFAULT_LEGAL_PROTECTION_DATA.pillars.map((p) => ({ ...p })),
  };
}

export function serializeLegalProtectionContent(
  existing: Record<string, unknown>,
  data: LegalTravelerProtectionData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'legal_traveler_protection',
    heading: data.heading,
    subheading: data.subheading,
    pillars: data.pillars,
    items: data.pillars.map((p) => ({
      badge: p.icon,
      title: p.title,
      description: p.description,
    })),
  };
}

// ============================================================================
// 5. VISIT OUR KATHMANDU HEADQUARTERS (#office-verification)
// ============================================================================

export interface LegalHeadquartersData {
  layoutStyle: 'legal_headquarters';
  heading: string;
  subheading: string;
  premisesEyebrow: string;
  companyName: string;
  officeDescription: string;
  addressLabel: string;
  address: string;
  hoursLabel: string;
  officeHours: string;
  phoneLabel: string;
  phoneDisplay: string;
  whatsappUrl: string;
  emailLabel: string;
  email: string;
  whatsappCtaLabel: string;
  appointmentCtaLabel: string;
  appointmentOpensInquiry: boolean;
  appointmentCtaUrl: string;
  mapTitle: string;
  mapEmbedUrl: string;
}

export const DEFAULT_LEGAL_HQ_DATA: LegalHeadquartersData = {
  layoutStyle: 'legal_headquarters',
  heading: 'Visit Our Kathmandu Headquarters',
  subheading:
    'We maintain an open-door policy at our Kathmandu operational desk. International guests are warmly invited to visit our office, inspect original physical stamped certificates, and discuss itinerary pacing over tea.',
  premisesEyebrow: 'Physical Commercial Premises',
  companyName: 'Namaste Hiking Trek Pvt. Ltd.',
  officeDescription:
    'Located in central Kathmandu, our registered office coordinates all logistics, government liaison permits, guide allocations, and 24/7 mountain tracking desk operations.',
  addressLabel: 'Address',
  address: 'Ekata Basti Marg, Kathmandu, Bagmati Province 44600 – Nepal',
  hoursLabel: 'Office Hours',
  officeHours: 'Sunday – Friday: 9:00 AM – 6:30 PM (Emergency 24/7 Desk)',
  phoneLabel: 'Direct / WhatsApp',
  phoneDisplay: '+977 984-9009919',
  whatsappUrl: 'https://wa.me/9779849009919',
  emailLabel: 'Email',
  email: 'info@namastehikingtrek.com',
  whatsappCtaLabel: 'Connect on WhatsApp',
  appointmentCtaLabel: 'Book Office Appointment',
  appointmentOpensInquiry: true,
  appointmentCtaUrl: '/contact',
  mapTitle: 'Namaste Hiking Trek Kathmandu Location',
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3532.556272534571!2d85.341498!3d27.700142!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39eb199b50b59b5d%3A0xb36f2e821b0dc565!2sEkata%20Basti%20Marg%2C%20Kathmandu%2044600!5e0!3m2!1sen!2snp!4v1710000000000',
};

export function normalizeLegalHeadquartersData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): LegalHeadquartersData {
  const raw = asObj(contentJson);
  return {
    layoutStyle: 'legal_headquarters',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_LEGAL_HQ_DATA.heading,
    subheading: asStr(raw.subheading) || asStr(subheading) || DEFAULT_LEGAL_HQ_DATA.subheading,
    premisesEyebrow: asStr(raw.premisesEyebrow) || DEFAULT_LEGAL_HQ_DATA.premisesEyebrow,
    companyName: asStr(raw.companyName) || DEFAULT_LEGAL_HQ_DATA.companyName,
    officeDescription:
      asStr(raw.officeDescription) || DEFAULT_LEGAL_HQ_DATA.officeDescription,
    addressLabel: asStr(raw.addressLabel) || DEFAULT_LEGAL_HQ_DATA.addressLabel,
    address: asStr(raw.address) || DEFAULT_LEGAL_HQ_DATA.address,
    hoursLabel: asStr(raw.hoursLabel) || DEFAULT_LEGAL_HQ_DATA.hoursLabel,
    officeHours: asStr(raw.officeHours) || DEFAULT_LEGAL_HQ_DATA.officeHours,
    phoneLabel: asStr(raw.phoneLabel) || DEFAULT_LEGAL_HQ_DATA.phoneLabel,
    phoneDisplay: asStr(raw.phoneDisplay) || asStr(raw.phone) || DEFAULT_LEGAL_HQ_DATA.phoneDisplay,
    whatsappUrl: asStr(raw.whatsappUrl) || DEFAULT_LEGAL_HQ_DATA.whatsappUrl,
    emailLabel: asStr(raw.emailLabel) || DEFAULT_LEGAL_HQ_DATA.emailLabel,
    email: asStr(raw.email) || DEFAULT_LEGAL_HQ_DATA.email,
    whatsappCtaLabel: asStr(raw.whatsappCtaLabel) || DEFAULT_LEGAL_HQ_DATA.whatsappCtaLabel,
    appointmentCtaLabel:
      asStr(raw.appointmentCtaLabel) || DEFAULT_LEGAL_HQ_DATA.appointmentCtaLabel,
    appointmentOpensInquiry: asBool(raw.appointmentOpensInquiry, true),
    appointmentCtaUrl: asStr(raw.appointmentCtaUrl) || DEFAULT_LEGAL_HQ_DATA.appointmentCtaUrl,
    mapTitle: asStr(raw.mapTitle) || DEFAULT_LEGAL_HQ_DATA.mapTitle,
    mapEmbedUrl: asStr(raw.mapEmbedUrl) || DEFAULT_LEGAL_HQ_DATA.mapEmbedUrl,
  };
}

export function serializeLegalHeadquartersContent(
  existing: Record<string, unknown>,
  data: LegalHeadquartersData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'legal_headquarters',
    heading: data.heading,
    subheading: data.subheading,
    premisesEyebrow: data.premisesEyebrow,
    companyName: data.companyName,
    officeDescription: data.officeDescription,
    addressLabel: data.addressLabel,
    address: data.address,
    hoursLabel: data.hoursLabel,
    officeHours: data.officeHours,
    phoneLabel: data.phoneLabel,
    phoneDisplay: data.phoneDisplay,
    phone: data.phoneDisplay,
    whatsapp: data.phoneDisplay,
    whatsappUrl: data.whatsappUrl,
    emailLabel: data.emailLabel,
    email: data.email,
    whatsappCtaLabel: data.whatsappCtaLabel,
    appointmentCtaLabel: data.appointmentCtaLabel,
    appointmentOpensInquiry: data.appointmentOpensInquiry,
    appointmentCtaUrl: data.appointmentCtaUrl,
    mapTitle: data.mapTitle,
    mapEmbedUrl: data.mapEmbedUrl,
  };
}

// ============================================================================
// 6. FREQUENTLY ASKED QUESTIONS ABOUT LEGAL CREDENTIALS (#faq)
// ============================================================================

export interface LegalFaqItem {
  question: string;
  answer: string;
}

export interface LegalFaqData {
  layoutStyle: 'legal_faq_showcase';
  heading: string;
  subheading: string;
  items: LegalFaqItem[];
}

export const DEFAULT_LEGAL_FAQ_DATA: LegalFaqData = {
  layoutStyle: 'legal_faq_showcase',
  heading: 'Frequently Asked Questions About Legal Credentials',
  subheading:
    'Direct answers to common questions about statutory licensing, government permits, and deposit security.',
  items: [
    {
      question:
        "How can I independently verify Namaste Hiking Trek's licenses with the Nepal government?",
      answer:
        "You can independently verify our operational licenses by contacting the Department of Tourism (DoT) in Kathmandu or browsing the verified member directory of the Trekking Agencies' Association of Nepal (TAAN). Additionally, our corporate standing is public record at the Office of the Company Registrar, Ministry of Industry, Commerce and Supplies.",
    },
    {
      question:
        'Why is booking with a licensed agency legally mandatory for restricted trekking regions?',
      answer:
        'Under Nepalese immigration and tourism law, restricted regions including Manaslu Circuit, Upper Mustang, Nar-Phu, Tsum Valley, and Dolpo strictly require special Restricted Area Permits (RAP). These permits cannot be issued to independent travelers; they must be processed through an officially registered Nepalese trekking agency accompanied by a licensed government trekking guide and a minimum group of two travelers.',
    },
    {
      question:
        'How are advance deposit payments protected under Nepal Rastra Bank regulations?',
      answer:
        'Our foreign currency bank accounts operate under the strict supervision of Nepal Rastra Bank (Central Bank). All payments receive formal banking receipts, and advance funds are held in compliant commercial corporate accounts. If trip disruptions occur due to weather or geopolitical events, our transparent deposit-transfer and credit policies are backed by legal agreements.',
    },
    {
      question:
        'Can I inspect the original physical certificates when I arrive in Kathmandu?',
      answer:
        'Yes, absolutely. We welcome all guests to visit our headquarters at Ekata Basti Marg, Kathmandu. All original stamped certificates, ministry operating renewals, and NMA climbing permits are openly displayed in our administrative boardroom.',
    },
    {
      question:
        'What specific qualifications do your mountain guides and climbing Sherpas hold?',
      answer:
        'Every lead guide holds official licensing from the Nepal Academy of Tourism and Hotel Management (NATHM), comprehensive Wilderness First Aid (WFA) certification, and high-altitude physiology training. Our technical climbing leaders hold alpine certifications from the Nepal Mountaineering Association (NMA) with proven summits across 6,000m and 8,000m peaks.',
    },
  ],
};

export function normalizeLegalFaqData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): LegalFaqData {
  const raw = asObj(contentJson);
  const rawItems = asArr<Record<string, unknown>>(raw.items)
    .map((it) => ({
      question: asStr(it.question),
      answer: asStr(it.answer),
    }))
    .filter((it) => it.question || it.answer);

  return {
    layoutStyle: 'legal_faq_showcase',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_LEGAL_FAQ_DATA.heading,
    subheading: asStr(raw.subheading) || asStr(subheading) || DEFAULT_LEGAL_FAQ_DATA.subheading,
    items:
      rawItems.length > 0
        ? rawItems
        : DEFAULT_LEGAL_FAQ_DATA.items.map((it) => ({ ...it })),
  };
}

export function serializeLegalFaqContent(
  existing: Record<string, unknown>,
  data: LegalFaqData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'legal_faq_showcase',
    heading: data.heading,
    subheading: data.subheading,
    items: data.items,
  };
}
