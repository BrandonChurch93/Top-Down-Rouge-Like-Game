// Shared helpers of the tools. No dependency: these run before anything is installed.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const at = (...p) => resolve(ROOT, ...p);

export function readJson(rel) {
  return JSON.parse(readFileSync(at(rel), 'utf8'));
}
export function writeJson(rel, value) {
  const file = at(rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
}
export function config() {
  return readJson('config/showcase.json');
}
export function exists(rel) {
  return existsSync(at(rel));
}

// Times are shown in Mountain Time.
const MT = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Boise', month: 'short', day: 'numeric', year: 'numeric',
  hour: 'numeric', minute: '2-digit', hour12: true,
});
export function mt(date = new Date()) {
  return MT.format(date instanceof Date ? date : new Date(date)).replace(/\u202f/g, ' ') + ' MT';
}
export function hours(n) {
  return (Math.round(n * 100) / 100).toFixed(2);
}

// Arguments: --flag, --key value, and bare words.
export function args(argv = process.argv.slice(2)) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) out[key] = true;
      else { out[key] = next; i++; }
    } else out._.push(a);
  }
  return out;
}
