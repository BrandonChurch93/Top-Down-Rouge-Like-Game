#!/usr/bin/env node
// What a ride of the tests left out at run time, file by file, beside the round before (row O3503; the lead's
// word by mail pr235 (c), Dec 12, 2026, 10:13 PM MT: "NO SILENT SKIP FROM NOW: ... the whole test of a cut
// prints how many tests skipped themselves at run time, file by file, beside the count of the round before,
// and a rise is said aloud in the line on the cut").
//
//   node tools/skipped.mjs <report.json> [<report.json> ...]            prints the counts; exit code 0
//   node tools/skipped.mjs --check <report.json> [...]                  the same; exit code 1 on a rise, of a
//                                                                       count or of the files that rode no test
//   node tools/skipped.mjs --write --head <sha> <report.json> [...]     writes the kept table from these reports
//
// WHAT IS READ: the runner's own report of a ride (vitest's json reporter: `--reporter=json
// --outputFile.json=<file>`), one file or the files of the parts of a whole test; the test files the reports
// name, as text, for the places where a skip is written (tools/skips.mjs); and the kept table.
// WHAT IS COUNTED: a test the runner reports as `skipped`. One that stands under a written `.skip` (its own
// title, or the title of a group round it, is a place `it.skip`, `test.skip`, `describe.skip` or `suite.skip`
// of its file) was left out by its writer, and is counted apart as WRITTEN. Every other skipped test left
// itself out when the ride ran (a `.skipIf` or `.runIf` whose question the seat answered so, or the test's own
// `ctx.skip()`): AT RUN TIME. A skipped test whose place cannot be told by its title is counted at run time,
// so that the tool errs on the side that is said aloud. A `todo` is no skip and is not counted.
// WHAT A RISE IS: a file whose count at run time is greater than the kept table's for it. A file the table
// does not name had none in the round before. A file of the table that no report names is not judged (it rode
// in another part) and is counted as such.
// A FILE THAT RODE NO TEST AT ALL (each of its tests skipped, or none made) is named in a line of its own (row
// O3505: seven such files rode in the whole test of the ninth cut, six behind a word of the environment). The
// kept table holds their names, and one that the table does not name is said aloud as NEW and is a rise too:
// a file that makes no test, or whose every test is left out as written, raises no count.
// It judges no skip: whether one is right is its owner's and the lead's (the kept list of places,
// tests/tools/skips.list.ts, holds who answers for each). It writes one file, with --write alone.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { SKIPS, skipsIn } from './skips.mjs';

/** What the tool reads and writes, and how it names things. */
export const SKIPPED = {
  /** The kept table of the round before, from the root of the repo. */
  kept: 'tests/tools/skipped.kept.json',
  /** The runner's word for a test it did not ride. */
  status: 'skipped',
  /** The kind of place that is written and asks nothing of the seat. */
  written: 'skip',
};

/** What the kept table says it is, at its top. */
export const KEPT_WORDS = 'The tests that left themselves out at run time in the whole test of the round before, by file: written by `node tools/skipped.mjs --write --head <sha> <report.json> ...` from the runner\'s own reports once a round is main, never by hand. `ridden` counts the test files of those reports; a file not named here had none.';

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * A test file's path from the root of the repo, from the whole path the runner writes.
 * @param {string} name @param {string | null} [root] the root of the clone that wrote the report, where it is known
 */
export function fileOf(name, root = null) {
  const path = String(name).replace(/\\/g, '/');
  if (root !== null && path.startsWith(`${root.replace(/\\/g, '/')}/`)) return path.slice(root.length + 1);
  const at = path.indexOf(`/${SKIPS.folder}/`);
  return at < 0 ? path : path.slice(at + 1);
}

/**
 * The skipped tests of one report, by file.
 * @param {{ testResults?: { name: string, assertionResults?: { status: string, title?: string, ancestorTitles?: string[] }[] }[] }} report
 * @param {{ root?: string | null, placesOf?: (file: string) => { how: string, name: string }[] | null }} [m]
 *   placesOf: the places of a test file (skipsIn of its text), or null where the file cannot be read
 * @returns {{ file: string, tests: number, atRunTime: number, written: number }[]} every file of the report, sorted
 */
export function skippedOf(report, { root = null, placesOf = () => null } = {}) {
  const rows = [];
  for (const f of report?.testResults ?? []) {
    const file = fileOf(f.name, root);
    const tests = f.assertionResults ?? [];
    const skipped = tests.filter((t) => t.status === SKIPPED.status);
    let written = 0;
    if (skipped.length > 0) {
      const names = new Set((placesOf(file) ?? []).filter((p) => p.how.endsWith(`.${SKIPPED.written}`)).map((p) => p.name));
      written = skipped.filter((t) => names.has(t.title ?? '') || (t.ancestorTitles ?? []).some((a) => names.has(a))).length;
    }
    rows.push({ file, tests: tests.length, atRunTime: skipped.length - written, written });
  }
  return rows.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
}

/**
 * The rows of several reports as one: the parts of a whole test. A file two reports name is a fault, and
 * its first reading stands.
 * @param {{ file: string, tests: number, atRunTime: number, written: number }[][]} parts
 */
export function joined(parts) {
  const by = new Map();
  const faults = [];
  for (const rows of parts) for (const r of rows) {
    if (by.has(r.file)) faults.push(`${r.file} stands in two reports: its first reading is counted`);
    else by.set(r.file, r);
  }
  return { rows: [...by.values()].sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0)), faults };
}

/** A file in which the runner rode no test at all: every test skipped, or none made. @param {{ tests: number, atRunTime: number, written: number }} r */
const rodeNone = (r) => r.tests === r.atRunTime + r.written;

/** The kept table as it is written from a ride's rows. */
export function keptOf(rows, head) {
  return {
    what: KEPT_WORDS,
    head,
    ridden: rows.length,
    files: Object.fromEntries(rows.filter((r) => r.atRunTime > 0).map((r) => [r.file, r.atRunTime])),
    none: rows.filter(rodeNone).map((r) => r.file),
  };
}

/**
 * A ride's rows beside the round before: the lines to print, and whether a count rose.
 * @param {{ file: string, tests: number, atRunTime: number, written: number }[]} rows
 * @param {{ head?: string | null, ridden?: number, files?: Record<string, number>, none?: string[] } | null} kept null: no table
 * @returns {{ lines: string[], rises: { file: string, now: number, before: number }[], none: string[], fresh: string[], atRunTime: number, written: number }}
 *   none: the files in which no test rode at all; fresh: those of them the kept table does not name
 */
export function besideOf(rows, kept) {
  const lines = [];
  const before = kept?.files ?? null;
  const was = (file) => (before === null ? null : before[file] ?? 0);
  const rises = [];
  const sum = (key) => rows.reduce((n, r) => n + r[key], 0);
  for (const r of rows) {
    if (r.atRunTime === 0 && (was(r.file) ?? 0) === 0) continue;
    const b = was(r.file);
    const rose = b !== null && r.atRunTime > b;
    if (rose) rises.push({ file: r.file, now: r.atRunTime, before: b });
    lines.push(`${r.file}: ${r.atRunTime} of ${plural(r.tests, 'test')} skipped at run time; the round before: ${b === null ? 'UNKNOWN' : b}${rose ? ` — A RISE of ${r.atRunTime - b}` : b !== null && r.atRunTime < b ? ` — ${b - r.atRunTime} fewer` : ''}`);
  }
  const here = new Set(rows.map((r) => r.file));
  const away = before === null ? [] : Object.keys(before).filter((f) => !here.has(f)).sort();
  const beforeHere = before === null ? null : rows.reduce((n, r) => n + (before[r.file] ?? 0), 0);
  const files = rows.filter((r) => r.atRunTime > 0).length;
  lines.push(`${plural(sum('atRunTime'), 'test')} skipped at run time in ${plural(files, 'file')} of the ${plural(rows.length, 'test file')} of this ride; the round before${kept?.head ? ` (${kept.head})` : ''}: ${beforeHere === null ? 'UNKNOWN, no kept table' : `${beforeHere} in the same files`}; skipped as written (.skip): ${sum('written')}`);
  if (away.length > 0) lines.push(`${plural(away.length, 'file')} of the kept table rode in no report given here and ${away.length === 1 ? 'is' : 'are'} not judged (${away.reduce((n, f) => n + before[f], 0)} skipped there in the round before)`);
  // Row O3505: a file in which the runner rode no test at all (every test skipped, or none made) is named, each time.
  const none = rows.filter(rodeNone);
  const noneBefore = Array.isArray(kept?.none) ? new Set(kept.none) : null;
  const fresh = noneBefore === null ? [] : none.filter((r) => !noneBefore.has(r.file)).map((r) => r.file);
  if (none.length > 0) lines.push(`${plural(none.length, 'test file')} of this ride rode NO TEST AT ALL: ${none.map((r) => `${r.file} (${r.tests === 0 ? 'no test made' : `${r.tests} skipped`})`).join('; ')}`);
  if (fresh.length > 0) lines.push(`A RISE: ${plural(fresh.length, 'test file')} rode no test at all and did not stand so in the round before: ${fresh.join('; ')}`);
  lines.push(rises.length === 0 ? (before === null ? 'NO ROUND BEFORE TO READ BESIDE: no rise can be said' : 'no rise') : `A RISE in ${plural(rises.length, 'file')}, ${rises.reduce((n, r) => n + r.now - r.before, 0)} more than the round before: ${rises.map((r) => `${r.file} ${r.before} to ${r.now}`).join('; ')}`);
  return { lines, rises, none: none.map((r) => r.file), fresh, atRunTime: sum('atRunTime'), written: sum('written') };
}

/** @param {string[]} argv @param {string} [root] the root of the repo: where the test files and the kept table lie */
export async function main(argv, root = resolve(import.meta.dirname, '..')) {
  const say = (words) => process.stdout.write(`skipped: ${words}\n`);
  const usage = 'the script takes the runner\'s reports of a ride (vitest --reporter=json): node tools/skipped.mjs [--check] <report.json> [...], or --write --head <sha> <report.json> [...]';
  const words = [...argv];
  const flag = (w) => { const at = words.indexOf(w); if (at < 0) return false; words.splice(at, 1); return true; };
  const check = flag('--check');
  const write = flag('--write');
  let head = null;
  const at = words.indexOf('--head');
  if (at >= 0) { head = words[at + 1] ?? null; words.splice(at, 2); }
  if (words.length === 0 || words.some((w) => w.startsWith('--')) || (check && write) || (write && !/^[0-9a-f]{40}$/.test(head ?? '')) || (!write && head !== null)) {
    say(`${usage}${write ? '; --write wants --head with the full sha of the round' : ''}`);
    return 1;
  }
  const placesOf = (file) => { const p = join(root, file); return existsSync(p) ? skipsIn(readFileSync(p, 'utf8'), file) : null; };
  const parts = [];
  for (const w of words) {
    let report;
    try { report = JSON.parse(readFileSync(resolve(w), 'utf8')); } catch (e) { say(`RED: ${w} cannot be read as a report: ${String(e.message).split('\n')[0]}`); return 1; }
    if (!Array.isArray(report?.testResults)) { say(`RED: ${w} is no report of the runner (no testResults)`); return 1; }
    parts.push(skippedOf(report, { root, placesOf }));
  }
  const { rows, faults } = joined(parts);
  for (const f of faults) say(`RED: ${f}`);
  if (write) {
    if (faults.length > 0) return 1;
    writeFileSync(join(root, SKIPPED.kept), `${JSON.stringify(keptOf(rows, head), null, 2)}\n`);
    say(`${SKIPPED.kept} written for ${head}: ${plural(rows.length, 'test file')} ridden, ${plural(rows.filter((r) => r.atRunTime > 0).length, 'file')} with a test skipped at run time`);
    return 0;
  }
  const file = join(root, SKIPPED.kept);
  const kept = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
  const beside = besideOf(rows, kept !== null && kept.head ? kept : null);
  for (const l of beside.lines) say(l);
  return faults.length > 0 || (check && (beside.rises.length > 0 || beside.fresh.length > 0)) ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.exitCode = await main(process.argv.slice(2));
