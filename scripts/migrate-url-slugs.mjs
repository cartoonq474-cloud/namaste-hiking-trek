#!/usr/bin/env node
/**
 * Hardened, idempotent, transactional Prisma migration script for updating Everest trek
 * URL slugs in the live PostgreSQL CMS database, rewriting embedded internal links across
 * all relevant CMS tables, normalizing SEO metadata canonical URLs, guarding against
 * redirect chains, and upserting PERMANENT_301 redirect records to match vercel.json.
 *
 * URL moves:
 *   1. /treks/everest-base-camp-via-gokyo-lakes -> /treks/everest-base-camp-via-gokyo-lake-trek
 *   2. /treks/gokyo-lakes-and-cho-la-pass       -> /treks/ebc-via-gokyo-lake-and-cho-la-pass-trek
 *
 * Preserves existing route map PNG filenames (`images/maps/*-map.png`), unrelated trek
 * slugs, chart keys (`ebc_gokyo`, `gokyo_chola`), and `/team` links.
 *
 * Usage:
 *   node scripts/migrate-url-slugs.mjs --dry-run
 *   node scripts/migrate-url-slugs.mjs
 *   DATABASE_URL="postgresql://..." node scripts/migrate-url-slugs.mjs --dry-run
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const CANONICAL_ORIGIN = 'https://www.namastehikingtrek.com';

export const TREK_SLUG_MOVES = [
  {
    oldSlug: 'everest-base-camp-via-gokyo-lakes',
    newSlug: 'everest-base-camp-via-gokyo-lake-trek',
  },
  {
    oldSlug: 'gokyo-lakes-and-cho-la-pass',
    newSlug: 'ebc-via-gokyo-lake-and-cho-la-pass-trek',
  },
];

export const REDIRECT_RULES = [
  {
    sourcePath: '/treks/everest-base-camp-via-gokyo-lakes',
    destinationPath: '/treks/everest-base-camp-via-gokyo-lake-trek',
  },
  {
    sourcePath: '/trek/everest-base-camp-via-gokyo-lakes',
    destinationPath: '/treks/everest-base-camp-via-gokyo-lake-trek',
  },
  {
    sourcePath: '/treks/gokyo-lakes-and-cho-la-pass',
    destinationPath: '/treks/ebc-via-gokyo-lake-and-cho-la-pass-trek',
  },
  {
    sourcePath: '/trek/gokyo-lakes-and-cho-la-pass',
    destinationPath: '/treks/ebc-via-gokyo-lake-and-cho-la-pass-trek',
  },
];

export function buildCanonicalTrekUrl(slug) {
  return `${CANONICAL_ORIGIN}/treks/${String(slug || '').replace(/^\/+|\/+$/g, '')}`;
}

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Replaces `/treks/<oldSlug>`, `treks/<oldSlug>`, legacy `/trek/<oldSlug>`, optional `.html`
 * suffix, and exact slug values with the new slug.
 * Strictly preserves `images/maps/*-map.png` filenames, unrelated trek slugs, chart keys,
 * and `/team` URLs. Idempotent when run repeatedly.
 */
export function rewriteUrlsInString(input) {
  if (typeof input !== 'string' || !input) return { value: input, changed: false };
  let out = input;

  for (const { oldSlug, newSlug } of TREK_SLUG_MOVES) {
    // Exact slug value
    if (out === oldSlug) {
      out = newSlug;
      continue;
    }

    // URL path occurrences: optional origin + optional ../ or / + trek(s)/ + oldSlug (+ optional .html)
    // Negative lookahead prevents matching `-map.png` or longer hyphenated slugs.
    const urlPattern = new RegExp(
      `((?:https?:\\/\\/[^\\s"'<>]+)?\\/?treks?\\/)${escapeRegExp(oldSlug)}(?:\\.html)?(?![a-z0-9-])`,
      'gi'
    );
    out = out.replace(urlPattern, (_match, prefix) => {
      const normalizedPrefix = prefix.replace(/trek\/$/i, 'treks/');
      return `${normalizedPrefix}${newSlug}`;
    });
  }

  return { value: out, changed: out !== input };
}

/**
 * Recursively rewrites URLs and exact `slug` fields inside JSON values while preserving
 * `*-map.png` asset filenames. Idempotent when run repeatedly.
 */
export function rewriteUrlsInJson(node) {
  if (typeof node === 'string') {
    return rewriteUrlsInString(node);
  }
  if (Array.isArray(node)) {
    let changed = false;
    const nextArr = node.map((item) => {
      const res = rewriteUrlsInJson(item);
      if (res.changed) changed = true;
      return res.value;
    });
    return { value: changed ? nextArr : node, changed };
  }
  if (node && typeof node === 'object') {
    let changed = false;
    const nextObj = {};
    for (const [key, val] of Object.entries(node)) {
      if (key === 'slug' && typeof val === 'string') {
        const move = TREK_SLUG_MOVES.find((m) => m.oldSlug === val);
        if (move) {
          nextObj[key] = move.newSlug;
          changed = true;
          continue;
        }
      }
      const res = rewriteUrlsInJson(val);
      if (res.changed) changed = true;
      nextObj[key] = res.value;
    }
    return { value: changed ? nextObj : node, changed };
  }
  return { value: node, changed: false };
}

function loadEnvIfPresent() {
  const envPath = path.resolve(__dirname, '../apps/api/.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

/**
 * Scans the database OUTSIDE of any transaction to build an exact list of targeted writes.
 * This prevents hitting Prisma's default 5-second interactive transaction timeout on remote DBs.
 */
async function buildMigrationPlan(prisma, SeoEntityType) {
  const plan = {
    trekRenames: [], // { id, oldSlug, newSlug }
    treksAlreadyMigrated: [], // string[]
    seoUpdates: [], // { id, label, data }
    regionUpdates: [], // { id, slug, sectionsData }
    pageSectionUpdates: [], // { id, label, contentJson }
    trekSectionUpdates: [], // { id, slug, sectionsData }
    blogUpdates: [], // { id, slug, data }
    faqUpdates: [], // { id, label, answer }
    settingUpdates: [], // { id, key, valueJson }
    navItemUpdates: [], // { id, label, oldUrl, newUrl }
    redirectDestUpdates: [], // { id, sourcePath, oldDest, newDest }
    redirectsToUpsert: [...REDIRECT_RULES],
  };

  const handledSeoIds = new Set();

  // 1. Migrated trekking packages & their SEO metadata (canonical normalized to www + no trailing slash)
  for (const { oldSlug, newSlug } of TREK_SLUG_MOVES) {
    const oldTrek = await prisma.trekkingPackage.findFirst({
      where: { slug: oldSlug, deletedAt: null },
      select: { id: true, slug: true, title: true },
    });
    const newTrek = await prisma.trekkingPackage.findFirst({
      where: { slug: newSlug, deletedAt: null },
      select: { id: true, slug: true, title: true },
    });

    if (oldTrek && newTrek) {
      throw new Error(
        `Conflict: both old slug '${oldSlug}' (${oldTrek.id}) and new slug '${newSlug}' (${newTrek.id}) exist.`
      );
    }

    let targetTrekId = newTrek?.id ?? null;

    if (oldTrek) {
      plan.trekRenames.push({ id: oldTrek.id, oldSlug, newSlug });
      targetTrekId = oldTrek.id;
    } else if (newTrek) {
      plan.treksAlreadyMigrated.push(`${newSlug} (${newTrek.id})`);
    } else {
      console.warn(`[WARN] Trek not found for either '${oldSlug}' or '${newSlug}'.`);
    }

    if (targetTrekId) {
      const seo = await prisma.seoMetadata.findUnique({
        where: {
          entityType_entityId: {
            entityType: SeoEntityType.TREKKING_PACKAGE,
            entityId: targetTrekId,
          },
        },
      });
      if (seo) {
        handledSeoIds.add(seo.id);
        const expectedCanonical = buildCanonicalTrekUrl(newSlug);
        const canonicalChanged = seo.canonicalUrl !== expectedCanonical;
        const jsonLdRes = seo.structuredDataJson
          ? rewriteUrlsInJson(seo.structuredDataJson)
          : { value: seo.structuredDataJson, changed: false };

        if (canonicalChanged || jsonLdRes.changed) {
          plan.seoUpdates.push({
            id: seo.id,
            label: `${newSlug} (canonical=${canonicalChanged}, jsonLd=${jsonLdRes.changed})`,
            data: {
              ...(canonicalChanged ? { canonicalUrl: expectedCanonical } : {}),
              ...(jsonLdRes.changed ? { structuredDataJson: jsonLdRes.value } : {}),
            },
          });
        }
      }
    }
  }

  // 2. All other seo_metadata rows (canonicalUrl & structuredDataJson)
  const allSeoRows = await prisma.seoMetadata.findMany({
    select: {
      id: true,
      entityType: true,
      entityId: true,
      canonicalUrl: true,
      structuredDataJson: true,
    },
  });
  for (const seo of allSeoRows) {
    if (handledSeoIds.has(seo.id)) continue;
    const canonicalRes = seo.canonicalUrl
      ? rewriteUrlsInString(seo.canonicalUrl)
      : { value: seo.canonicalUrl, changed: false };
    const jsonLdRes = seo.structuredDataJson
      ? rewriteUrlsInJson(seo.structuredDataJson)
      : { value: seo.structuredDataJson, changed: false };
    if (canonicalRes.changed || jsonLdRes.changed) {
      plan.seoUpdates.push({
        id: seo.id,
        label: `${seo.entityType}:${seo.entityId} (canonical=${canonicalRes.changed}, jsonLd=${jsonLdRes.changed})`,
        data: {
          ...(canonicalRes.changed ? { canonicalUrl: canonicalRes.value } : {}),
          ...(jsonLdRes.changed ? { structuredDataJson: jsonLdRes.value } : {}),
        },
      });
    }
  }

  // 3. regions.sectionsData
  const regions = await prisma.region.findMany({
    where: { deletedAt: null },
    select: { id: true, slug: true, sectionsData: true },
  });
  for (const region of regions) {
    if (!region.sectionsData) continue;
    const res = rewriteUrlsInJson(region.sectionsData);
    if (res.changed) {
      plan.regionUpdates.push({ id: region.id, slug: region.slug, sectionsData: res.value });
    }
  }

  // 4. page_sections.contentJson
  const pageSections = await prisma.pageSection.findMany({
    select: {
      id: true,
      sectionKey: true,
      contentJson: true,
      page: { select: { slug: true } },
    },
  });
  for (const sec of pageSections) {
    if (!sec.contentJson) continue;
    const res = rewriteUrlsInJson(sec.contentJson);
    if (res.changed) {
      plan.pageSectionUpdates.push({
        id: sec.id,
        label: `${sec.page?.slug ?? 'unknown'}#${sec.sectionKey} (${sec.id})`,
        contentJson: res.value,
      });
    }
  }

  // 5. trekking_packages.sectionsData (e.g., related treks)
  const treks = await prisma.trekkingPackage.findMany({
    where: { deletedAt: null },
    select: { id: true, slug: true, sectionsData: true },
  });
  for (const trek of treks) {
    if (!trek.sectionsData) continue;
    const res = rewriteUrlsInJson(trek.sectionsData);
    if (res.changed) {
      plan.trekSectionUpdates.push({ id: trek.id, slug: trek.slug, sectionsData: res.value });
    }
  }

  // 6. blog_posts (excerpt, contentJson, contentHtmlSanitized)
  const blogPosts = await prisma.blogPost.findMany({
    where: { deletedAt: null },
    select: {
      id: true,
      slug: true,
      excerpt: true,
      contentJson: true,
      contentHtmlSanitized: true,
    },
  });
  for (const post of blogPosts) {
    const excerptRes = post.excerpt
      ? rewriteUrlsInString(post.excerpt)
      : { value: post.excerpt, changed: false };
    const jsonRes = post.contentJson
      ? rewriteUrlsInJson(post.contentJson)
      : { value: post.contentJson, changed: false };
    const htmlRes = post.contentHtmlSanitized
      ? rewriteUrlsInString(post.contentHtmlSanitized)
      : { value: post.contentHtmlSanitized, changed: false };

    if (excerptRes.changed || jsonRes.changed || htmlRes.changed) {
      plan.blogUpdates.push({
        id: post.id,
        slug: post.slug,
        data: {
          ...(excerptRes.changed ? { excerpt: excerptRes.value } : {}),
          ...(jsonRes.changed ? { contentJson: jsonRes.value } : {}),
          ...(htmlRes.changed ? { contentHtmlSanitized: htmlRes.value } : {}),
        },
      });
    }
  }

  // 7. faqs.answer
  const faqs = await prisma.faq.findMany({
    where: { deletedAt: null },
    select: { id: true, question: true, answer: true },
  });
  for (const faq of faqs) {
    const res = rewriteUrlsInString(faq.answer);
    if (res.changed) {
      plan.faqUpdates.push({
        id: faq.id,
        label: `${faq.id} (${faq.question.slice(0, 60)})`,
        answer: res.value,
      });
    }
  }

  // 8. site_settings.valueJson
  const settings = await prisma.siteSetting.findMany({
    select: { id: true, key: true, valueJson: true },
  });
  for (const setting of settings) {
    if (!setting.valueJson) continue;
    const res = rewriteUrlsInJson(setting.valueJson);
    if (res.changed) {
      plan.settingUpdates.push({ id: setting.id, key: setting.key, valueJson: res.value });
    }
  }

  // 9. navigation_items.url
  const navItems = await prisma.navigationItem.findMany({
    select: { id: true, label: true, url: true },
  });
  for (const item of navItems) {
    const res = rewriteUrlsInString(item.url);
    if (res.changed) {
      plan.navItemUpdates.push({ id: item.id, label: item.label, oldUrl: item.url, newUrl: res.value });
    }
  }

  // 10. Existing redirects pointing to an old trek URL (prevents 2-hop redirect chains)
  const existingRedirects = await prisma.redirect.findMany({
    select: { id: true, sourcePath: true, destinationPath: true },
  });
  for (const r of existingRedirects) {
    const res = rewriteUrlsInString(r.destinationPath);
    if (res.changed) {
      plan.redirectDestUpdates.push({
        id: r.id,
        sourcePath: r.sourcePath,
        oldDest: r.destinationPath,
        newDest: res.value,
      });
    }
  }

  return plan;
}

async function applyMigrationPlan(tx, plan, RedirectType) {
  for (const u of plan.trekRenames) {
    await tx.trekkingPackage.update({ where: { id: u.id }, data: { slug: u.newSlug } });
  }
  for (const u of plan.seoUpdates) {
    await tx.seoMetadata.update({ where: { id: u.id }, data: u.data });
  }
  for (const u of plan.regionUpdates) {
    await tx.region.update({ where: { id: u.id }, data: { sectionsData: u.sectionsData } });
  }
  for (const u of plan.pageSectionUpdates) {
    await tx.pageSection.update({ where: { id: u.id }, data: { contentJson: u.contentJson } });
  }
  for (const u of plan.trekSectionUpdates) {
    await tx.trekkingPackage.update({ where: { id: u.id }, data: { sectionsData: u.sectionsData } });
  }
  for (const u of plan.blogUpdates) {
    await tx.blogPost.update({ where: { id: u.id }, data: u.data });
  }
  for (const u of plan.faqUpdates) {
    await tx.faq.update({ where: { id: u.id }, data: { answer: u.answer } });
  }
  for (const u of plan.settingUpdates) {
    await tx.siteSetting.update({ where: { id: u.id }, data: { valueJson: u.valueJson } });
  }
  for (const u of plan.navItemUpdates) {
    await tx.navigationItem.update({ where: { id: u.id }, data: { url: u.newUrl } });
  }
  for (const u of plan.redirectDestUpdates) {
    await tx.redirect.update({ where: { id: u.id }, data: { destinationPath: u.newDest } });
  }
  for (const rule of plan.redirectsToUpsert) {
    await tx.redirect.upsert({
      where: { sourcePath: rule.sourcePath },
      create: {
        sourcePath: rule.sourcePath,
        destinationPath: rule.destinationPath,
        redirectType: RedirectType.PERMANENT_301,
        isActive: true,
      },
      update: {
        destinationPath: rule.destinationPath,
        redirectType: RedirectType.PERMANENT_301,
        isActive: true,
      },
    });
  }

  await tx.activityLog.create({
    data: {
      action: 'migration.url_slugs',
      entityType: 'trekking_package',
      summary: `Migrated ${plan.trekRenames.length} Everest trek slug(s), updated ${plan.seoUpdates.length} SEO, ${plan.regionUpdates.length} region, ${plan.pageSectionUpdates.length} page section, ${plan.blogUpdates.length} blog, ${plan.faqUpdates.length} FAQ, ${plan.settingUpdates.length} setting, and ${plan.navItemUpdates.length} nav item row(s); upserted ${plan.redirectsToUpsert.length} 301 redirect(s).`,
      metadataJson: {
        moves: TREK_SLUG_MOVES,
        counts: {
          trekRenames: plan.trekRenames.length,
          treksAlreadyMigrated: plan.treksAlreadyMigrated.length,
          seoUpdates: plan.seoUpdates.length,
          regionUpdates: plan.regionUpdates.length,
          pageSectionUpdates: plan.pageSectionUpdates.length,
          trekSectionUpdates: plan.trekSectionUpdates.length,
          blogUpdates: plan.blogUpdates.length,
          faqUpdates: plan.faqUpdates.length,
          settingUpdates: plan.settingUpdates.length,
          navItemUpdates: plan.navItemUpdates.length,
          redirectDestUpdates: plan.redirectDestUpdates.length,
          redirectsUpserted: plan.redirectsToUpsert.length,
        },
      },
    },
  });
}

function printPlanSummary(plan) {
  console.log('\nSummary:');
  console.log(`  Treks to rename:             ${plan.trekRenames.length}`);
  for (const u of plan.trekRenames) console.log(`    - ${u.oldSlug} -> ${u.newSlug} (${u.id})`);
  console.log(`  Treks already migrated:      ${plan.treksAlreadyMigrated.length}`);
  for (const s of plan.treksAlreadyMigrated) console.log(`    - ${s}`);
  console.log(`  SEO metadata to update:      ${plan.seoUpdates.length}`);
  for (const u of plan.seoUpdates) console.log(`    - ${u.label}`);
  console.log(`  Region sections to update:   ${plan.regionUpdates.length}`);
  for (const u of plan.regionUpdates) console.log(`    - ${u.slug} (${u.id})`);
  console.log(`  Page sections to update:     ${plan.pageSectionUpdates.length}`);
  for (const u of plan.pageSectionUpdates) console.log(`    - ${u.label}`);
  console.log(`  Trek sections to update:     ${plan.trekSectionUpdates.length}`);
  for (const u of plan.trekSectionUpdates) console.log(`    - ${u.slug} (${u.id})`);
  console.log(`  Blog posts to update:        ${plan.blogUpdates.length}`);
  for (const u of plan.blogUpdates) console.log(`    - ${u.slug} (${u.id})`);
  console.log(`  FAQs to update:              ${plan.faqUpdates.length}`);
  for (const u of plan.faqUpdates) console.log(`    - ${u.label}`);
  console.log(`  Site settings to update:     ${plan.settingUpdates.length}`);
  for (const u of plan.settingUpdates) console.log(`    - ${u.key} (${u.id})`);
  console.log(`  Navigation items to update:  ${plan.navItemUpdates.length}`);
  for (const u of plan.navItemUpdates) console.log(`    - ${u.label}: ${u.oldUrl} -> ${u.newUrl}`);
  console.log(`  Redirect destinations fixed: ${plan.redirectDestUpdates.length}`);
  for (const u of plan.redirectDestUpdates) console.log(`    - ${u.sourcePath}: ${u.oldDest} -> ${u.newDest}`);
  console.log(`  301 redirects to upsert:     ${plan.redirectsToUpsert.length}`);
  for (const r of plan.redirectsToUpsert) console.log(`    - ${r.sourcePath} -> ${r.destinationPath}`);
}

async function main() {
  loadEnvIfPresent();

  if (!process.env.DATABASE_URL) {
    console.error(
      [
        'Error: DATABASE_URL is not set.',
        '',
        'Provide your PostgreSQL connection string before running this script (or configure apps/api/.env):',
        '',
        '  PowerShell:',
        '    $env:DATABASE_URL="postgresql://user:pass@host:5432/dbname"',
        '    node scripts/migrate-url-slugs.mjs --dry-run',
        '    node scripts/migrate-url-slugs.mjs',
      ].join('\n')
    );
    process.exitCode = 1;
    return;
  }

  const DRY_RUN = process.argv.includes('--dry-run');
  const { PrismaClient, RedirectType, SeoEntityType } = await import('@prisma/client');
  const prisma = new PrismaClient();

  try {
    console.log(`=== Namaste Hiking Trek URL Slug Migration (${DRY_RUN ? 'DRY RUN' : 'APPLY'}) ===`);
    const plan = await buildMigrationPlan(prisma, SeoEntityType);
    printPlanSummary(plan);

    if (DRY_RUN) {
      console.log('\nDry run complete (no database writes performed).');
      return;
    }

    await prisma.$transaction(
      async (tx) => {
        await applyMigrationPlan(tx, plan, RedirectType);
      },
      { maxWait: 15000, timeout: 60000 }
    );

    console.log('\nMigration committed successfully (including activity_logs audit entry).');
  } finally {
    await prisma.$disconnect();
  }
}

const isMain = Boolean(process.argv[1] && path.resolve(process.argv[1]) === __filename);
if (isMain) {
  main().catch((err) => {
    console.error('\nMigration failed:', err.message);
    process.exitCode = 1;
  });
}
