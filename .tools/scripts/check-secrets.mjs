/*
 * Scans the tracked files for accidentally committed credentials.
 *
 *   node .tools/scripts/check-secrets.mjs
 *
 * The repository is public, so the failure this guards against is a key or a
 * local path pasted into a tracked file and pushed. Only tracked files are
 * checked, and a match is echoed with its first characters only, so the scan
 * itself never copies a key into a CI log.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const patterns = [
  { name: 'API key with a secret prefix', regex: /\bsk-[A-Za-z0-9-]{20,}\b/ },
  { name: 'GitHub token', regex: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/ },
  { name: 'AWS access key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Google API key', regex: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: 'Private key block', regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'Local home folder', regex: /\/(?:Users|home)\/(?!runner\b)[a-z][\w.-]+\// },
];

const skipExtensions = /\.(png|jpe?g|gif|webp|avif|ico|woff2?|ttf|eot|pdf|zip|gz|mp4|webm|lock)$/i;
const selfPath = '.tools/scripts/check-secrets.mjs';

const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
  .split('\n')
  .filter(Boolean)
  .filter((file) => !skipExtensions.test(file) && file !== selfPath);

const findings = [];
for (const file of files) {
  let contents;
  try {
    contents = readFileSync(file, 'utf8');
  } catch {
    continue;
  }
  for (const pattern of patterns) {
    const match = pattern.regex.exec(contents);
    if (!match) continue;
    const line = contents.slice(0, match.index).split('\n').length;
    findings.push({ file, line, name: pattern.name, sample: match[0] });
  }
}

if (findings.length === 0) {
  console.log(`No credentials found in ${files.length} tracked files.`);
  process.exit(0);
}

console.error('Possible credentials found in tracked files:\n');
for (const finding of findings) {
  console.error(
    `  ${finding.file}:${finding.line}  ${finding.name} (${finding.sample.slice(0, 8)}…)`,
  );
}
console.error('\nMove the value into .env or a GitHub Actions secret, and rotate the key.');
process.exit(1);
