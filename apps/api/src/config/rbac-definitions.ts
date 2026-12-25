export const SYSTEM_ROLES = [
  {
    slug: 'super_admin',
    name: 'Super Admin',
    description: 'Full unrestricted access to all CMS modules, security settings, and role management.',
    isSystem: true,
  },
  {
    slug: 'administrator',
    name: 'Administrator',
    description: 'Full operational access to content, inquiries, bookings, SEO, settings, and non-super-admin staff.',
    isSystem: true,
  },
  {
    slug: 'editor',
    name: 'Editor',
    description: 'Author and publish blog posts, draft/edit packages and destinations, and upload media.',
    isSystem: true,
  },
  {
    slug: 'content_manager',
    name: 'Content Manager',
    description: 'Manage and publish trekking packages, tours, destinations, blogs, pages, FAQs, testimonials, media, and SEO.',
    isSystem: true,
  },
  {
    slug: 'inquiry_manager',
    name: 'Inquiry Manager',
    description: 'Manage customer inquiries, staff assignments, internal notes, and booking requests.',
    isSystem: true,
  },
] as const;

export type SystemRoleSlug = (typeof SYSTEM_ROLES)[number]['slug'];

export const PERMISSIONS = [
  // Dashboard
  { code: 'dashboard:read', module: 'dashboard', action: 'read' },

  // Trekking Packages
  { code: 'packages:read', module: 'packages', action: 'read' },
  { code: 'packages:create', module: 'packages', action: 'create' },
  { code: 'packages:update', module: 'packages', action: 'update' },
  { code: 'packages:publish', module: 'packages', action: 'publish' },
  { code: 'packages:delete', module: 'packages', action: 'delete' },

  // Tour Packages
  { code: 'tours:read', module: 'tours', action: 'read' },
  { code: 'tours:create', module: 'tours', action: 'create' },
  { code: 'tours:update', module: 'tours', action: 'update' },
  { code: 'tours:publish', module: 'tours', action: 'publish' },
  { code: 'tours:delete', module: 'tours', action: 'delete' },

  // Destinations & Regions
  { code: 'destinations:read', module: 'destinations', action: 'read' },
  { code: 'destinations:create', module: 'destinations', action: 'create' },
  { code: 'destinations:update', module: 'destinations', action: 'update' },
  { code: 'destinations:publish', module: 'destinations', action: 'publish' },
  { code: 'destinations:delete', module: 'destinations', action: 'delete' },

  // Blog
  { code: 'blogs:read', module: 'blogs', action: 'read' },
  { code: 'blogs:create', module: 'blogs', action: 'create' },
  { code: 'blogs:update', module: 'blogs', action: 'update' },
  { code: 'blogs:publish', module: 'blogs', action: 'publish' },
  { code: 'blogs:delete', module: 'blogs', action: 'delete' },

  // Static Pages, FAQs, Testimonials
  { code: 'pages:read', module: 'pages', action: 'read' },
  { code: 'pages:update', module: 'pages', action: 'update' },
  { code: 'pages:publish', module: 'pages', action: 'publish' },
  { code: 'faqs:manage', module: 'faqs', action: 'manage' },
  { code: 'testimonials:manage', module: 'testimonials', action: 'manage' },

  // Media Library
  { code: 'media:read', module: 'media', action: 'read' },
  { code: 'media:upload', module: 'media', action: 'upload' },
  { code: 'media:update', module: 'media', action: 'update' },
  { code: 'media:delete', module: 'media', action: 'delete' },

  // Inquiries & Booking Requests
  { code: 'inquiries:read', module: 'inquiries', action: 'read' },
  { code: 'inquiries:update', module: 'inquiries', action: 'update' },
  { code: 'inquiries:assign', module: 'inquiries', action: 'assign' },
  { code: 'inquiries:delete', module: 'inquiries', action: 'delete' },
  { code: 'bookings:read', module: 'bookings', action: 'read' },
  { code: 'bookings:update', module: 'bookings', action: 'update' },
  { code: 'bookings:delete', module: 'bookings', action: 'delete' },

  // SEO, Settings, Users, Roles, Audit
  { code: 'seo:read', module: 'seo', action: 'read' },
  { code: 'seo:manage', module: 'seo', action: 'manage' },
  { code: 'settings:read', module: 'settings', action: 'read' },
  { code: 'settings:manage', module: 'settings', action: 'manage' },
  { code: 'users:manage', module: 'users', action: 'manage' },
  { code: 'roles:manage', module: 'roles', action: 'manage' },
  { code: 'activity_logs:read', module: 'activity_logs', action: 'read' },
] as const;

export type PermissionCode = (typeof PERMISSIONS)[number]['code'];

const ALL_PERMISSION_CODES: PermissionCode[] = PERMISSIONS.map((p) => p.code);

export const ROLE_PERMISSION_MATRIX: Record<SystemRoleSlug, readonly PermissionCode[]> = {
  super_admin: ALL_PERMISSION_CODES,
  administrator: ALL_PERMISSION_CODES.filter((code) => code !== 'roles:manage'),
  content_manager: [
    'dashboard:read',
    'packages:read',
    'packages:create',
    'packages:update',
    'packages:publish',
    'tours:read',
    'tours:create',
    'tours:update',
    'tours:publish',
    'destinations:read',
    'destinations:create',
    'destinations:update',
    'destinations:publish',
    'blogs:read',
    'blogs:create',
    'blogs:update',
    'blogs:publish',
    'pages:read',
    'pages:update',
    'pages:publish',
    'faqs:manage',
    'testimonials:manage',
    'media:read',
    'media:upload',
    'media:update',
    'media:delete',
    'inquiries:read',
    'bookings:read',
    'seo:read',
    'seo:manage',
    'settings:read',
  ],
  editor: [
    'dashboard:read',
    'packages:read',
    'packages:create',
    'packages:update',
    'tours:read',
    'tours:create',
    'tours:update',
    'destinations:read',
    'destinations:create',
    'destinations:update',
    'blogs:read',
    'blogs:create',
    'blogs:update',
    'blogs:publish',
    'pages:read',
    'pages:update',
    'media:read',
    'media:upload',
    'media:update',
    'seo:read',
  ],
  inquiry_manager: [
    'dashboard:read',
    'packages:read',
    'tours:read',
    'destinations:read',
    'blogs:read',
    'media:read',
    'inquiries:read',
    'inquiries:update',
    'inquiries:assign',
    'bookings:read',
    'bookings:update',
  ],
};
