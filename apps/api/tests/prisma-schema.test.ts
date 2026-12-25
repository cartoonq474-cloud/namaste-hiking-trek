import fs from 'node:fs';
import path from 'node:path';
import { Prisma } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import { PERMISSIONS, ROLE_PERMISSION_MATRIX, SYSTEM_ROLES } from '../src/config/rbac-definitions';

describe('E02 Prisma Schema & Database Design', () => {
  const models = Prisma.dmmf.datamodel.models;
  const modelByName = new Map(models.map((m) => [m.name, m]));

  const requiredModels = [
    // Auth & RBAC
    'User', 'Role', 'Permission', 'UserRole', 'RolePermission', 'Session',
    // Media
    'MediaAsset',
    // Geography
    'Region', 'Destination', 'PackageDestination',
    // Trekking
    'TrekkingPackage', 'TrekkingItinerary', 'TrekkingHighlight', 'TrekkingInclusion', 'TrekkingExclusion', 'TrekkingGalleryImage',
    // Tours
    'TourPackage', 'TourItinerary', 'TourHighlight', 'TourInclusion', 'TourExclusion', 'TourGalleryImage',
    // Blog
    'BlogCategory', 'BlogTag', 'BlogPost', 'BlogPostTag', 'BlogPostGallery', 'BlogRelatedPost',
    // Content
    'Page', 'PageSection', 'Faq', 'Testimonial',
    // CRM
    'Inquiry', 'InquiryNote', 'InquiryAssignment', 'BookingRequest',
    // Website & Audit
    'NavigationMenu', 'NavigationItem', 'SiteSetting', 'SeoMetadata', 'Redirect', 'ActivityLog',
  ];

  it('defines all required normalized domain models', () => {
    for (const name of requiredModels) {
      expect(modelByName.has(name), `Missing Prisma model: ${name}`).toBe(true);
    }
  });

  it('uses Decimal (never Float) for all monetary fields', () => {
    const trekPrice = modelByName.get('TrekkingPackage')?.fields.find((f) => f.name === 'priceAmount');
    const tourPrice = modelByName.get('TourPackage')?.fields.find((f) => f.name === 'priceAmount');
    const bookingQuote = modelByName.get('BookingRequest')?.fields.find((f) => f.name === 'quotedPriceAmount');

    expect(trekPrice?.type).toBe('Decimal');
    expect(tourPrice?.type).toBe('Decimal');
    expect(bookingQuote?.type).toBe('Decimal');

    // Ensure no Float fields exist anywhere in the schema
    for (const model of models) {
      const floatFields = model.fields.filter((f) => f.type === 'Float');
      expect(floatFields, `Model ${model.name} must not use Float`).toHaveLength(0);
    }
  });

  it('enforces unique slugs on all URL-routable entities', () => {
    const slugModels = ['Region', 'Destination', 'TrekkingPackage', 'TourPackage', 'BlogCategory', 'BlogTag', 'BlogPost', 'Page', 'Role'];
    for (const name of slugModels) {
      const slugField = modelByName.get(name)?.fields.find((f) => f.name === 'slug');
      expect(slugField?.isUnique, `Expected unique slug on ${name}`).toBe(true);
    }
  });

  it('includes soft deletion (deletedAt) on primary business entities', () => {
    const softDeleteModels = ['User', 'MediaAsset', 'Region', 'Destination', 'TrekkingPackage', 'TourPackage', 'BlogPost', 'Page', 'Faq', 'Testimonial', 'Inquiry', 'BookingRequest'];
    for (const name of softDeleteModels) {
      const deletedField = modelByName.get(name)?.fields.find((f) => f.name === 'deletedAt');
      expect(deletedField, `Expected deletedAt on ${name}`).toBeDefined();
    }
  });

  it('has a versioned initial SQL migration file', () => {
    const migrationPath = path.resolve(__dirname, '../prisma/migrations/20261213000000_init/migration.sql');
    expect(fs.existsSync(migrationPath)).toBe(true);
    const sql = fs.readFileSync(migrationPath, 'utf8');
    expect(sql).toContain('CREATE TABLE "trekking_packages"');
    expect(sql).toContain('DECIMAL(12,2)');
    expect(sql).toContain('CREATE TABLE "sessions"');
    expect(sql).toContain('CREATE TABLE "activity_logs"');
  });

  it('defines all 5 required RBAC system roles with valid permission codes', () => {
    expect(SYSTEM_ROLES.map((r) => r.slug)).toEqual([
      'super_admin',
      'administrator',
      'editor',
      'content_manager',
      'inquiry_manager',
    ]);

    const validCodes = new Set(PERMISSIONS.map((p) => p.code));
    for (const role of SYSTEM_ROLES) {
      const assigned = ROLE_PERMISSION_MATRIX[role.slug];
      expect(assigned.length).toBeGreaterThan(0);
      for (const code of assigned) {
        expect(validCodes.has(code), `Unknown permission ${code} on role ${role.slug}`).toBe(true);
      }
    }

    // Least privilege checks
    expect(ROLE_PERMISSION_MATRIX.editor).not.toContain('inquiries:read');
    expect(ROLE_PERMISSION_MATRIX.editor).not.toContain('users:manage');
    expect(ROLE_PERMISSION_MATRIX.inquiry_manager).not.toContain('packages:delete');
    expect(ROLE_PERMISSION_MATRIX.inquiry_manager).toContain('inquiries:assign');
    expect(ROLE_PERMISSION_MATRIX.super_admin).toContain('roles:manage');
    expect(ROLE_PERMISSION_MATRIX.administrator).not.toContain('roles:manage');
  });
});
