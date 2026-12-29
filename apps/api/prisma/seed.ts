import path from 'node:path';
import dotenv from 'dotenv';
import argon2 from 'argon2';
import { PrismaClient, PublicationStatus } from '@prisma/client';
import { PERMISSIONS, ROLE_PERMISSION_MATRIX, SYSTEM_ROLES } from '../src/config/rbac-definitions';

dotenv.config({ path: path.resolve(__dirname, '../.env'), override: true });

const prisma = new PrismaClient();

const INITIAL_REGIONS = [
  { name: 'Everest Region', slug: 'everest-region-treks', displayOrder: 1 },
  { name: 'Annapurna Region', slug: 'annapurna-region-treks', displayOrder: 2 },
  { name: 'Langtang Region', slug: 'langtang-region-treks', displayOrder: 3 },
  { name: 'Manaslu Region', slug: 'manaslu-region-treks', displayOrder: 4 },
  { name: 'Mustang Region', slug: 'mustang-region-treks', displayOrder: 5 },
  { name: 'Dolpo Region', slug: 'dolpo-region-treks', displayOrder: 6 },
  { name: 'Kanchenjunga Region', slug: 'kanchenjunga-region-treks', displayOrder: 7 },
  { name: 'Makalu Region', slug: 'makalu-region-treks', displayOrder: 8 },
  { name: 'Rolwaling Region', slug: 'rolwaling-region-treks', displayOrder: 9 },
  { name: 'Ganesh Himal Region', slug: 'ganesh-himal-region-treks', displayOrder: 10 },
  { name: 'Dhaulagiri & Far West', slug: 'dhaulagiri-far-west-treks', displayOrder: 11 },
];

const INITIAL_BLOG_CATEGORIES = [
  { name: 'Route Comparisons', slug: 'route-comparisons', displayOrder: 1 },
  { name: 'Gear & Packing', slug: 'gear-and-packing', displayOrder: 2 },
  { name: 'High Altitude Safety', slug: 'high-altitude-safety', displayOrder: 3 },
  { name: 'Culture & Food', slug: 'culture-and-food', displayOrder: 4 },
  { name: 'Nepal Travel Tips', slug: 'nepal-travel-tips', displayOrder: 5 },
];

async function main() {
  console.log('Seeding RBAC permissions...');
  const permissionMap = new Map<string, string>();
  for (const perm of PERMISSIONS) {
    const record = await prisma.permission.upsert({
      where: { code: perm.code },
      update: { module: perm.module, action: perm.action },
      create: { code: perm.code, module: perm.module, action: perm.action },
    });
    permissionMap.set(perm.code, record.id);
  }

  console.log('Seeding RBAC roles & role-permission mappings...');
  const roleMap = new Map<string, string>();
  for (const role of SYSTEM_ROLES) {
    const record = await prisma.role.upsert({
      where: { slug: role.slug },
      update: { name: role.name, description: role.description, isSystem: role.isSystem },
      create: {
        slug: role.slug,
        name: role.name,
        description: role.description,
        isSystem: role.isSystem,
      },
    });
    roleMap.set(role.slug, record.id);

    const assignedCodes = ROLE_PERMISSION_MATRIX[role.slug];
    for (const code of assignedCodes) {
      const permissionId = permissionMap.get(code);
      if (!permissionId) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: record.id, permissionId } },
        update: {},
        create: { roleId: record.id, permissionId },
      });
    }
  }

  console.log('Seeding Nepal trekking regions...');
  for (const region of INITIAL_REGIONS) {
    await prisma.region.upsert({
      where: { slug: region.slug },
      update: { name: region.name, displayOrder: region.displayOrder },
      create: {
        name: region.name,
        slug: region.slug,
        displayOrder: region.displayOrder,
        status: PublicationStatus.PUBLISHED,
        publishedAt: new Date(),
      },
    });
  }

  console.log('Seeding blog categories...');
  for (const cat of INITIAL_BLOG_CATEGORIES) {
    await prisma.blogCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, displayOrder: cat.displayOrder },
      create: cat,
    });
  }

  console.log('Seeding default site settings...');
  const defaultSettings = [
    {
      key: 'brand.contact',
      group: 'general',
      isPublic: true,
      valueJson: {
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
    },
    {
      key: 'brand.identity',
      group: 'brand',
      isPublic: true,
      valueJson: {
        companyName: 'Namaste Hiking Trek',
        tagline: 'Best Trekking Company in Nepal',
        websiteUrl: 'https://www.namastehikingtrek.com',
        establishedYear: '2016',
        licenseNumber: 'DoT License 3556/083/84 · OCR Reg. 391349/82/83 · PAN 623606649',
        accreditations: 'TAAN, NMA, NTB, NATHM, HRA • TripAdvisor Best of the Best 2024 & 2025',
        footerAbout:
          'More than a destination. Discover the people, places and moments that make a Himalayan journey unforgettable.',
      },
    },
    {
      key: 'brand.social',
      group: 'social',
      isPublic: true,
      valueJson: {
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
        tiktok: '',
      },
    },
    {
      key: 'booking.defaults',
      group: 'booking',
      isPublic: true,
      valueJson: {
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
    },
    {
      key: 'site.announcement',
      group: 'site',
      isPublic: true,
      valueJson: {
        enabled: false,
        seasonalMode: 'festive',
        message:
          'Autumn 2026 & Spring 2027 Himalayan Departures Now Open — Complimentary Kathmandu Airport Pickup Included!',
        ctaLabel: 'Explore All Treks',
        ctaUrl: '/nepal-trekking-packages',
      },
    },
  ];

  for (const setting of defaultSettings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  // Initial Super Admin (only seeded when email + password are provided or in non-production)
  const adminEmail = process.env.SEED_ADMIN_EMAIL || (process.env.NODE_ENV !== 'production' ? 'admin@namastehikingtrek.com' : '');
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || (process.env.NODE_ENV !== 'production' ? 'ChangeMeNow!2026' : '');

  if (adminEmail && adminPassword) {
    console.log(`Ensuring initial Super Admin account (${adminEmail})...`);
    const passwordHash = await argon2.hash(adminPassword, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
    });
    const adminUser = await prisma.user.upsert({
      where: { email: adminEmail.toLowerCase() },
      update: {},
      create: {
        email: adminEmail.toLowerCase(),
        passwordHash,
        fullName: 'Super Administrator',
        isActive: true,
      },
    });
    const superAdminRoleId = roleMap.get('super_admin');
    if (superAdminRoleId) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: adminUser.id, roleId: superAdminRoleId } },
        update: {},
        create: { userId: adminUser.id, roleId: superAdminRoleId },
      });
    }
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
