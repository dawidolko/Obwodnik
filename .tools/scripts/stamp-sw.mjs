/*
 * Finishes the installable-app files in the build output: stamps the build
 * version into the service worker, so every deploy gets a fresh cache name
 * and old caches are cleaned up, adds the list of hashed build files that are
 * kept for offline use, and drops the header comments of the
 * copied scripts, so no source comments reach the browser.
 *
 *   node .tools/scripts/stamp-sw.mjs <output folder>
 *
 * The version is the commit SHA in CI and a timestamp locally.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const folder = process.argv[2];
if (!folder) {
  console.error('Usage: node .tools/scripts/stamp-sw.mjs <output folder>');
  process.exit(1);
}
const version = (process.env.GITHUB_SHA ?? '').slice(0, 12) || Date.now().toString(36);
const worker = join(folder, 'sw.js');
const source = readFileSync(worker, 'utf8');
if (!source.includes('__PWA_VERSION__') || !source.includes("'__PWA_FILES__'")) {
  console.error(`${worker} has no placeholders`);
  process.exit(1);
}
const files = readdirSync(join(folder, '_astro')).map((name) => JSON.stringify(name));
writeFileSync(
  worker,
  source.replace('__PWA_VERSION__', version).replace("'__PWA_FILES__'", files.join(', ')),
);
for (const name of ['sw.js', 'pwa.js', 'theme.js']) {
  const file = join(folder, name);
  if (existsSync(file))
    writeFileSync(file, readFileSync(file, 'utf8').replace(/^\/\*[\s\S]*?\*\/\s*/, ''));
}
console.log(`Stamped ${worker} with version ${version}`);
