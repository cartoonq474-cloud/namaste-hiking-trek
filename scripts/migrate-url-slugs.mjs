#!/usr/bin/env node
/**
 * Idempotent, transactional Prisma migration script for updating Everest trek URL slugs
 * in the live PostgreSQL CMS database, rewriting embedded internal links, updating SEO
 * metadata, and upserting PERMANENT_301 redirect records to match vercel.json.
 *
 * URL moves:
 *   1. /treks/everest-base-camp-via-gokyo-lakes -> /treks/everest-base-camp-via-gokyo-lake-trek
 *   2. /treks/gokyo-lakes-and-cho-la-pass       -> /treks/ebc-via-gokyo-lake-and-cho-la-pass-trek
 *
 * Preserves existing route map PNG filenames (`images/maps/*-map.png`).
 *
 * Usage:
 *   node scripts/migrate-url-slugs.mjs --dry-run
 *   node scripts/migrate-url-slugs.mjs
 *   DATABASE_URL="postgres://..." node scripts/migrate-url-slugs.mjs --dry-run
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient, RedirectType, SeoEntityType } from '@prisma/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load apps/api/.env if present, without overriding env vars explicitly passed on the CLI
const envPath = path.resolve(__dirname, '../apps/api/.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

const DRY_RUN = process.argv.includes('--dry-run');

const TREK_SLUG_MOVES = [
  {
    oldSlug: 'everest-base-camp-via-gokyo-lakes',
    newSlug: 'everest-base-camp-via-gokyo-lake-trek',
  },
  {
    oldSlug: 'gokyo-lakes-and-cho-la-pass',
    newSlug: 'ebc-via-gokyo-lake-and-cho-la-pass-trek',
  },
];

const REDIRECT_RULES = [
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

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Replaces `/treks/<oldSlug>` and `treks/<oldSlug>` (plus exact slug values) with the new slug,
 * strictly avoiding `*-map.png` asset filenames and leaving other slugs untouched.
 */
function rewriteUrlsInString(input) {
  if (typeof input !== 'string' || !input) return { value: input, changed: false };
  let out = input;

  for (const { oldSlug, newSlug } of TREK_SLUG_MOVES) {
    // Exact slug value
    if (out === oldSlug) {
      out = newSlug;
      continue;
    }

    // URL path occurrences: /treks/<oldSlug> or treks/<oldSlug> (and /trek/<oldSlug> or trek/<oldSlug>)
    // Negative lookahead prevents matching `-map.png` or longer hyphenated slugs.
    const urlPattern = new RegExp(
      `((?:https?:\\/\\/[^\\s"'<>]+)?\\/?treks?\\/)${escapeRegExp(oldSlug)}(?![a-z0-9-])`,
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
 * Recursively rewrites URLs inside JSON values while preserving `*-map.png` references.
 */
function rewriteUrlsInJson(node) {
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

const prisma = new PrismaClient();

async function runMigration(tx) {
  const summary = {
    treksRenamed: [],
    treksSkippedAlreadyMigrated: [],
    seoUpdated: [],
    regionsUpdated: [],
    pageSectionsUpdated: [],
    trekSectionsUpdated: [],
    navigationItemsUpdated: [],
    redirectsUpserted: [],
  };

  // 1. Rename trekking_packages.slug and update their seo_metadata
  for (const { oldSlug, newSlug } of TREK_SLUG_MOVES) {
    const oldTrek = await tx.trekkingPackage.findFirst({
      where: { slug: oldSlug, deletedAt: null },
      select: { id: true, slug: true, title: true },
    });
    const newTrek = await tx.trekkingPackage.findFirst({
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
      summary.treksRenamed.push(`${oldSlug} -> ${newSlug} (${oldTrek.id})`);
      targetTrekId = oldTrek.id;
      if (!DRY_RUN) {
        await tx.trekkingPackage.update({
          where: { id: oldTrek.id },
          data: { slug: newSlug },
        });
      }
    } else if (newTrek) {
      summary.treksSkippedAlreadyMigrated.push(`${newSlug} (${newTrek.id})`);
    } else {
      console.warn(`[WARN] Trek not found for either '${oldSlug}' or '${newSlug}'.`);
    }

    if (targetTrekId) {
      const seo = await tx.seoMetadata.findUnique({
        where: {
          entityType_entityId: {
            entityType: SeoEntityType.TREKKING_PACKAGE,
            entityId: targetTrekId,
          },
        },
      });
      if (seo) {
        const canonicalRes = seo.canonicalUrl
          ? rewriteUrlsInString(seo.canonicalUrl)
          : { value: seo.canonicalUrl, changed: false };
        const jsonLdRes = seo.structuredDataJson
          ? rewriteUrlsInJson(seo.structuredDataJson)
          : { value: seo.structuredDataJson, changed: false };

        if (canonicalRes.changed || jsonLdRes.changed) {
          summary.seoUpdated.push(
            `${newSlug} (canonical=${canonicalRes.changed}, jsonLd=${jsonLdRes.changed})`
          );
          if (!DRY_RUN) {
            await tx.seoMetadata.update({
              where: { id: seo.id },
              data: {
                ...(canonicalRes.changed ? { canonicalUrl: canonicalRes.value } : {}),
                ...(jsonLdRes.changed ? { structuredDataJson: jsonLdRes.value } : {}),
              },
            });
          }
        }
      }
    }
  }

  // 2. Rewrite embedded URLs in regions.sectionsData
  const regions = await tx.region.findMany({
    where: { deletedAt: null },
    select: { id: true, slug: true, sectionsData: true },
  });
  for (const region of regions) {
    if (!region.sectionsData) continue;
    const res = rewriteUrlsInJson(region.sectionsData);
    if (res.changed) {
      summary.regionsUpdated.push(`${region.slug} (${region.id})`);
      if (!DRY_RUN) {
        await tx.region.update({
          where: { id: region.id },
          data: { sectionsData: res.value },
        });
      }
    }
  }

  // 3. Rewrite embedded URLs in page_sections.contentJson
  const pageSections = await tx.pageSection.findMany({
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
      summary.pageSectionsUpdated.push(`${sec.page?.slug ?? 'unknown'}#${sec.sectionKey} (${sec.id})`);
      if (!DRY_RUN) {
        await tx.pageSection.update({
          where: { id: sec.id },
          data: { contentJson: res.value },
        });
      }
    }
  }

  // 4. Rewrite embedded URLs in trekking_packages.sectionsData (e.g., related treks)
  const treks = await tx.trekkingPackage.findMany({
    where: { deletedAt: null },
    select: { id: true, slug: true, sectionsData: true },
  });
  for (const trek of treks) {
    if (!trek.sectionsData) continue;
    const res = rewriteUrlsInJson(trek.sectionsData);
    if (res.changed) {
      summary.trekSectionsUpdated.push(`${trek.slug} (${trek.id})`);
      if (!DRY_RUN) {
        await tx.trekkingPackage.update({
          where: { id: trek.id },
          data: { sectionsData: res.value },
        });
      }
    }
  }

  // 5. Rewrite navigation_items.url
  const navItems = await tx.navigationItem.findMany({
    select: { id: true, label: true, url: true },
  });
  for (const item of navItems) {
    const res = rewriteUrlsInString(item.url);
    if (res.changed) {
      summary.navigationItemsUpdated.push(`${item.label}: ${item.url} -> ${res.value}`);
      if (!DRY_RUN) {
        await tx.navigationItem.update({
          where: { id: item.id },
          data: { url: res.value },
        });
      }
    }
  }

  // 6. Upsert PERMANENT_301 redirects
  for (const rule of REDIRECT_RULES) {
    summary.redirectsUpserted.push(`${rule.sourcePath} -> ${rule.destinationPath}`);
    if (!DRY_RUN) {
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
  }

  return summary;
}

async function main() {
  console.log(`=== Namaste Hiking Trek URL Slug Migration (${DRY_RUN ? 'DRY RUN' : 'APPLY'}) ===`);

  const summary = DRY_RUN
    ? await runMigration(prisma)
    : await prisma.$transaction((tx) => runMigration(tx));

  console.log('\nSummary:');
  console.log(`  Treks renamed:             ${summary.treksRenamed.length}`);
  for (const s of summary.treksRenamed) console.log(`    - ${s}`);
  console.log(`  Treks already migrated:    ${summary.treksSkippedAlreadyMigrated.length}`);
  for (const s of summary.treksSkippedAlreadyMigrated) console.log(`    - ${s}`);
  console.log(`  SEO metadata updated:      ${summary.seoUpdated.length}`);
  for (const s of summary.seoUpdated) console.log(`    - ${s}`);
  console.log(`  Region sections updated:   ${summary.regionsUpdated.length}`);
  for (const s of summary.regionsUpdated) console.log(`    - ${s}`);
  console.log(`  Page sections updated:     ${summary.pageSectionsUpdated.length}`);
  for (const s of summary.pageSectionsUpdated) console.log(`    - ${s}`);
  console.log(`  Trek sections updated:     ${summary.trekSectionsUpdated.length}`);
  for (const s of summary.trekSectionsUpdated) console.log(`    - ${s}`);
  console.log(`  Navigation items updated:  ${summary.navigationItemsUpdated.length}`);
  for (const s of summary.navigationItemsUpdated) console.log(`    - ${s}`);
  console.log(`  301 redirects upserted:    ${summary.redirectsUpserted.length}`);
  for (const s of summary.redirectsUpserted) console.log(`    - ${s}`);

  console.log(`\n${DRY_RUN ? 'Dry run complete (no database writes performed).' : 'Migration committed successfully.'}`);
}

main()
  .catch((err) => {
    console.error('\nMigration failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
