#!/usr/bin/env node
/**
 * Syncs the shared header and footer partials into all content HTML pages.
 *
 * Usage:
 *   node scripts/sync-layout.mjs          # Update all content HTML files in-place
 *   node scripts/sync-layout.mjs --check  # Verify all files are in sync (exits 1 if not)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const HEADER_START = '<!-- SITE_HEADER_START -->';
const HEADER_END = '<!-- SITE_HEADER_END -->';
const FOOTER_START = '<!-- SITE_FOOTER_START -->';
const FOOTER_END = '<!-- SITE_FOOTER_END -->';

const SKIP_DIRS = new Set(['.git', '.github', 'node_modules', 'scratch', 'partials', 'scripts']);
const SKIP_FILES = new Set(['scratch_ace.html']);

/**
 * Recursively collects all target .html files under `dir`.
 */
function collectHtmlFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectHtmlFiles(fullPath, out);
    } else if (entry.name.endsWith('.html') && !SKIP_FILES.has(entry.name)) {
      out.push(fullPath);
    }
  }
  return out;
}

/**
 * Computes the relative prefix ("", "../", "../../", ...) from an HTML file back to repo root.
 */
function getRootPrefix(filePath) {
  const relDir = path.relative(ROOT_DIR, path.dirname(filePath));
  if (!relDir || relDir === '.') return '';
  const depth = relDir.split(path.sep).filter(Boolean).length;
  return '../'.repeat(depth);
}

/**
 * Replaces a marked region (or falls back to matching the raw tag on first migration).
 */
function replaceSection(html, startMarker, endMarker, fallbackRegex, renderedBlock) {
  const wrapped = `${startMarker}\n${renderedBlock.trimEnd()}\n  ${endMarker}`;
  const markerRegex = new RegExp(
    `${escapeRegExp(startMarker)}[\\s\\S]*?${escapeRegExp(endMarker)}`,
    'm'
  );
  if (markerRegex.test(html)) {
    return { html: html.replace(markerRegex, () => wrapped), found: true };
  }
  if (fallbackRegex.test(html)) {
    return { html: html.replace(fallbackRegex, () => wrapped), found: true };
  }
  return { html, found: false };
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Ensures core header/footer interaction scripts are loaded before </body>.
 */
function ensureShellScripts(html, rootPrefix) {
  let updated = html;
  const requiredScripts = [
    'js/header-scroll.js',
    'js/mega-menu.js',
    'js/footer-interactions.js',
  ];

  const missingTags = requiredScripts
    .filter((scriptPath) => !updated.includes(scriptPath))
    .map((scriptPath) => `  <script src="${rootPrefix}${scriptPath}"></script>`);

  if (missingTags.length > 0 && /<\/body>/i.test(updated)) {
    updated = updated.replace(/<\/body>/i, `${missingTags.join('\n')}\n</body>`);
  }
  return updated;
}

function main() {
  const isCheck = process.argv.includes('--check');

  const headerTemplate = fs.readFileSync(path.join(ROOT_DIR, 'partials', 'header.html'), 'utf8');
  const footerTemplate = fs.readFileSync(path.join(ROOT_DIR, 'partials', 'footer.html'), 'utf8');

  const htmlFiles = collectHtmlFiles(ROOT_DIR).sort();
  let scanned = 0;
  let skippedRedirects = 0;
  let updatedCount = 0;
  const outOfSync = [];
  const missingShell = [];

  for (const filePath of htmlFiles) {
    const raw = fs.readFileSync(filePath, 'utf8');
    if (/http-equiv=["']refresh["']/i.test(raw)) {
      skippedRedirects++;
      continue;
    }

    scanned++;
    const usesCRLF = raw.includes('\r\n');
    const normalized = usesCRLF ? raw.replace(/\r\n/g, '\n') : raw;
    const rootPrefix = getRootPrefix(filePath);

    const renderedHeader = headerTemplate.replace(/\{\{ROOT\}\}/g, rootPrefix);
    const renderedFooter = footerTemplate.replace(/\{\{ROOT\}\}/g, rootPrefix);

    const headerResult = replaceSection(
      normalized,
      HEADER_START,
      HEADER_END,
      /<header class="main-header">[\s\S]*?<\/header>/,
      renderedHeader
    );

    const footerResult = replaceSection(
      headerResult.html,
      FOOTER_START,
      FOOTER_END,
      /<footer class="site-luxury-footer">[\s\S]*?<\/footer>/,
      renderedFooter
    );

    if (!headerResult.found || !footerResult.found) {
      missingShell.push({
        file: path.relative(ROOT_DIR, filePath),
        headerFound: headerResult.found,
        footerFound: footerResult.found,
      });
      continue;
    }

    const withScripts = ensureShellScripts(footerResult.html, rootPrefix);
    const finalContent = usesCRLF ? withScripts.replace(/\n/g, '\r\n') : withScripts;

    if (finalContent !== raw) {
      const rel = path.relative(ROOT_DIR, filePath);
      if (isCheck) {
        outOfSync.push(rel);
      } else {
        fs.writeFileSync(filePath, finalContent, 'utf8');
        updatedCount++;
      }
    }
  }

  if (missingShell.length > 0) {
    console.error('Pages missing <header class="main-header"> or <footer class="site-luxury-footer">:');
    console.error(JSON.stringify(missingShell, null, 2));
    process.exit(1);
  }

  if (isCheck) {
    if (outOfSync.length > 0) {
      console.error(`${outOfSync.length} file(s) out of sync with partials/:`);
      for (const f of outOfSync) console.error(`  - ${f}`);
      process.exit(1);
    }
    console.log(`OK: All ${scanned} content pages (${skippedRedirects} redirect stubs skipped) are in sync.`);
    return;
  }

  console.log(
    `Synced ${updatedCount} of ${scanned} content pages (${skippedRedirects} redirect stubs skipped).`
  );
}

main();
