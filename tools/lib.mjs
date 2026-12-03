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

// Times are shown in Mountain Time (HOUSE-RULES 19).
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

// The time this machine started, in ms. A tick after a restart adds no time.
export function bootMs() {
  try {
    const stat = readFileSync('/proc/stat', 'utf8');
    const m = stat.match(/^btime\s+(\d+)/m);
    if (m) return Number(m[1]) * 1000;
  } catch { /* not Linux */ }
  return 0;
}

// The units table of kit/PROGRESS.md: unit, state, rounds, score, lowest of the five.
export function unitsTable() {
  const text = readFileSync(at('kit/PROGRESS.md'), 'utf8');
  const rows = [];
  for (const line of text.split('\n')) {
    const m = line.match(/^\|\s*`([a-z0-9-]+)`\s*\|(.*)\|\s*$/);
    if (!m) continue;
    const cells = m[2].split('|').map((c) => c.trim());
    if (cells.length < 6) continue;
    rows.push({ unit: m[1], state: cells[0], rounds: cells[1], score: cells[2], lowestOfFive: cells[3] });
  }
  return rows;
}
