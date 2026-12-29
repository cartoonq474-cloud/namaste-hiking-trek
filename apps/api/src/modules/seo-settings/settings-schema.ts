export interface SettingFieldOption {
  value: string;
  label: string;
}

export interface SettingFieldDef {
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

export interface SettingSchemaDef {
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

export const KNOWN_SETTINGS_SCHEMA: SettingSchemaDef[] = [
  {
    key: 'brand.contact',
    label: 'Contact & Office Details',
    group: 'general',
    groupLabel: 'Contact & Office',
    icon: 'contact',
    description: 'Primary phone, WhatsApp, email, emergency hotline, and Kathmandu office address displayed across your website.',
    isPublicDefault: true,
    fields: [
      {
        name: 'email',
        label: 'Primary Inquiries Email',
        type: 'email',
        placeholder: 'info@namastehikingtrek.com',
        required: true,
      },
      {
        name: 'secondaryEmail',
        label: 'Secondary / Backup Email',
        type: 'email',
        placeholder: 'namastehikingtrek@outlook.com',
      },
      {
        name: 'phone',
        label: 'Office Phone',
        type: 'tel',
        placeholder: '+977 984-9009919',
      },
      {
        name: 'whatsapp',
        label: 'WhatsApp Number',
        type: 'tel',
        placeholder: '+9779849009919',
        helpText: 'Include country code without spaces for direct WhatsApp chat links.',
      },
      {
        name: 'emergencyPhone',
        label: '24/7 Mountain Rescue / Emergency Hotline',
        type: 'tel',
        placeholder: '+977 984-9009919',
        helpText: 'Shown on safety guidance and trip confirmations for urgent field support.',
      },
      {
        name: 'officeHours',
        label: 'Office Hours',
        type: 'text',
        placeholder: 'Sun – Fri, 9:00 AM – 7:00 PM NPT',
      },
      {
        name: 'googleMapsUrl',
        label: 'Google Maps Directions URL',
        type: 'url',
        placeholder: 'https://www.google.com/maps/search/?api=1&query=Ekata+Basti+Marg+Nayabazar+Kathmandu+44600+Nepal',
        fullWidth: true,
      },
      {
        name: 'address',
        label: 'Headquarters Address',
        type: 'textarea',
        placeholder: 'Ekata Basti Marg, Nayabazar (Ward-16), Kathmandu 44600, Bagmati Province, Nepal',
        fullWidth: true,
      },
    ],
  },
  {
    key: 'company.contact',
    label: 'Company Contact Details (Legacy)',
    group: 'general',
    groupLabel: 'Contact & Office',
    icon: 'contact',
    description: 'Legacy alias for contact details. Prefer updating Contact & Office Details above.',
    isPublicDefault: true,
    legacyAliasOf: 'brand.contact',
    fields: [
      { name: 'email', label: 'Contact Email', type: 'email', placeholder: 'info@namastehikingtrek.com' },
      { name: 'phone', label: 'Phone Number', type: 'tel', placeholder: '+977 984-9009919' },
      { name: 'whatsapp', label: 'WhatsApp Number', type: 'tel', placeholder: '+9779849009919' },
      { name: 'address', label: 'Office Address', type: 'textarea', placeholder: 'Ekata Basti Marg, Kathmandu, Nepal', fullWidth: true },
    ],
  },
  {
    key: 'brand.identity',
    label: 'Brand Identity & Credentials',
    group: 'brand',
    groupLabel: 'Brand & Social',
    icon: 'brand',
    description: 'Your company name, slogan, government license numbers, and accreditations shown to travelers.',
    isPublicDefault: true,
    fields: [
      {
        name: 'companyName',
        label: 'Company Name',
        type: 'text',
        placeholder: 'Namaste Hiking Trek',
        required: true,
      },
      {
        name: 'tagline',
        label: 'Brand Slogan / Tagline',
        type: 'text',
        placeholder: 'Best Trekking Company in Nepal',
      },
      {
        name: 'websiteUrl',
        label: 'Official Website URL',
        type: 'url',
        placeholder: 'https://namastehikingtrek.com',
      },
      {
        name: 'establishedYear',
        label: 'Established Year',
        type: 'text',
        placeholder: '2016',
      },
      {
        name: 'licenseNumber',
        label: 'Government License / Reg. No.',
        type: 'text',
        placeholder: 'Department of Tourism / Industry Reg. No.',
      },
      {
        name: 'accreditations',
        label: 'Memberships & Awards',
        type: 'text',
        placeholder: 'TAAN, NMA, NTB • TripAdvisor Best of the Best 2024 & 2025',
        helpText: 'Displayed in trust badges and website footer.',
      },
      {
        name: 'footerAbout',
        label: 'Short Footer Brand Summary',
        type: 'textarea',
        placeholder: 'Government-licensed Himalayan trekking, peak climbing, and cultural tour operator based in Kathmandu since 2016.',
        fullWidth: true,
      },
    ],
  },
  {
    key: 'brand.social',
    label: 'Social Media & Review Profiles',
    group: 'social',
    groupLabel: 'Brand & Social',
    icon: 'social',
    description: 'Official social channels and traveler review profiles linked in your website header, footer, and contact page.',
    isPublicDefault: true,
    fields: [
      { name: 'facebook', label: 'Facebook Page URL', type: 'url', placeholder: 'https://www.facebook.com/profile.php?id=61567404111243' },
      { name: 'instagram', label: 'Instagram Profile URL', type: 'url', placeholder: 'https://www.instagram.com/namastehikingtrek' },
      { name: 'youtube', label: 'YouTube Channel URL', type: 'url', placeholder: 'https://www.youtube.com/@namastehikingtrek' },
      { name: 'x', label: 'X (Twitter) Profile URL', type: 'url', placeholder: 'https://x.com/namastehiking' },
      { name: 'linkedin', label: 'LinkedIn Company URL', type: 'url', placeholder: 'https://www.linkedin.com/company/namaste-hiking-trek' },
      { name: 'pinterest', label: 'Pinterest Profile URL', type: 'url', placeholder: 'https://www.pinterest.com/namastehikingtrek' },
      { name: 'tripadvisor', label: 'TripAdvisor Profile URL', type: 'url', placeholder: 'https://www.tripadvisor.com/...' },
      { name: 'googleReviews', label: 'Google Business / Reviews URL', type: 'url', placeholder: 'https://g.page/r/...' },
      { name: 'trustpilot', label: 'Trustpilot Profile URL', type: 'url', placeholder: 'https://www.trustpilot.com/review/namastehikingtrek.com' },
      { name: 'tiktok', label: 'TikTok Profile URL', type: 'url', placeholder: 'https://www.tiktok.com/@namastehikingtrek' },
    ],
  },
  {
    key: 'social.links',
    label: 'Social Links (Legacy)',
    group: 'social',
    groupLabel: 'Brand & Social',
    icon: 'social',
    description: 'Legacy alias for social links. Prefer updating Social Media & Review Profiles above.',
    isPublicDefault: true,
    legacyAliasOf: 'brand.social',
    fields: [
      { name: 'facebook', label: 'Facebook Page URL', type: 'url', placeholder: 'https://www.facebook.com/...' },
      { name: 'instagram', label: 'Instagram Profile URL', type: 'url', placeholder: 'https://www.instagram.com/...' },
      { name: 'youtube', label: 'YouTube Channel URL', type: 'url', placeholder: 'https://www.youtube.com/...' },
      { name: 'tripadvisor', label: 'TripAdvisor Profile URL', type: 'url', placeholder: 'https://www.tripadvisor.com/...' },
    ],
  },
  {
    key: 'booking.defaults',
    label: 'Booking & Inquiry Preferences',
    group: 'booking',
    groupLabel: 'Booking & Inquiries',
    icon: 'booking',
    description: 'Default currency, response commitments, deposit notes, and inquiry form controls shown to travelers.',
    isPublicDefault: true,
    fields: [
      {
        name: 'defaultCurrency',
        label: 'Default Currency',
        type: 'select',
        defaultValue: 'USD',
        options: [
          { value: 'USD', label: 'USD ($) — US Dollar' },
          { value: 'EUR', label: 'EUR (€) — Euro' },
          { value: 'GBP', label: 'GBP (£) — British Pound' },
          { value: 'AUD', label: 'AUD (A$) — Australian Dollar' },
          { value: 'NPR', label: 'NPR (Rs) — Nepalese Rupee' },
        ],
      },
      {
        name: 'responseTimeText',
        label: 'Expected Reply Time',
        type: 'text',
        placeholder: 'Usually replies within 2 hours',
      },
      {
        name: 'notificationEmail',
        label: 'Lead Notification Email',
        type: 'email',
        placeholder: 'info@namastehikingtrek.com',
        helpText: 'Inbox that receives new customer inquiries and booking quote requests.',
      },
      {
        name: 'depositPolicy',
        label: 'Booking Deposit Summary',
        type: 'text',
        placeholder: '20% deposit to reserve; balance payable upon arrival in Kathmandu',
      },
      {
        name: 'bookingNotice',
        label: 'Booking Disclaimer Note',
        type: 'textarea',
        placeholder: 'No online payment is charged when submitting a request. Our trip leaders confirm dates and customize your itinerary first.',
        fullWidth: true,
      },
      {
        name: 'acceptingBookings',
        label: 'Accepting New Inquiries & Bookings',
        type: 'boolean',
        defaultValue: true,
        helpText: 'Keep inquiry and booking request forms active across all trek and tour pages.',
      },
      {
        name: 'enableWhatsappWidget',
        label: 'Show Floating WhatsApp Support Button',
        type: 'boolean',
        defaultValue: true,
        helpText: 'Display the quick-chat WhatsApp button in the bottom-right corner of the website.',
      },
    ],
  },
  {
    key: 'site.announcement',
    label: 'Top Announcement Bar & Seasonal Theme',
    group: 'site',
    groupLabel: 'Site Banner & Alerts',
    icon: 'announcement',
    description: 'Publish seasonal trekking announcements, promo notices, or seasonal visual themes without editing code.',
    isPublicDefault: true,
    fields: [
      {
        name: 'enabled',
        label: 'Show Website Announcement Bar',
        type: 'boolean',
        defaultValue: false,
        helpText: 'Turn on to display the announcement message across the top of your website.',
      },
      {
        name: 'seasonalMode',
        label: 'Seasonal Visual Mode',
        type: 'select',
        defaultValue: 'none',
        options: [
          { value: 'none', label: 'Standard Brand Theme' },
          { value: 'spring', label: 'Spring Trekking Season (Mar – May)' },
          { value: 'autumn', label: 'Autumn Peak Season (Sep – Nov)' },
          { value: 'festive', label: 'Festive / Holiday Edition' },
        ],
      },
      {
        name: 'message',
        label: 'Announcement Message',
        type: 'textarea',
        placeholder: 'Autumn 2026 & Spring 2027 Himalayan Departures Now Open — Free Kathmandu Airport Pickup Included!',
        fullWidth: true,
      },
      {
        name: 'ctaLabel',
        label: 'Action Link Text',
        type: 'text',
        placeholder: 'Explore Treks',
      },
      {
        name: 'ctaUrl',
        label: 'Action Link URL or Path',
        type: 'text',
        placeholder: '/nepal-trekking-packages.html',
        helpText: 'Use a relative path like /treks/everest-base-camp-trek.html or a full https:// URL.',
      },
    ],
  },
];
