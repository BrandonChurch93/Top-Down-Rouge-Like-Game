// Row O789, its gap as floor reader 9 named it (his mail to the keeper of 8:00 AM MT, Dec 10, 2026):
// `page-rows.test.ts` holds `still.mjs` alone; the other tools of `src/world/bodies/dev` that start a run of
// the dev page were held by no test. This file holds every one of them: each start of a run is handed the cap
// row of its window by `pageRowOf` of `rows.mjs` (the game's own rule, src/app/core.ts `capRowOfWindow`,
// LR515 (d) of game-plan/LEAD-RULINGS.md), and no tool types a cap row itself. Tests alone, by the yes of the
// bodies' builder (his mail of 11:28 AM MT, Dec 10, 2026); a source is read, nothing is run and no pack opened.
import { describe, expect, it, vi } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { CAP_ROW_NAMES } from '../../../src/sim/contract/types';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const DIR = 'src/world/bodies/dev';
const TABLE = 'rows.mjs';
const WINDOWS = Object.entries((JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { windows: Record<string, unknown> }).windows)
  .filter(([, w]) => typeof w === 'object').map(([name]) => name);

/** A tool's source without its comments: a line that is a comment whole, and the tail of a line after ` // `. */
function code(src: string): string {
  return src.split('\n').map((line) => (/^\s*(\/\/|\/\*|\*)/.test(line) ? '' : line.replace(/\s\/\/\s.*$/, ''))).join('\n');
}

/** The place after the bracket that closes the one opened at `open`; words in quotes are stepped over. */
function closeOf(src: string, open: number): number {
  const pairs: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
  const stack: string[] = [];
  for (let i = open; i < src.length; i++) {
    const c = src[i]!;
    if (c === '\'' || c === '"' || c === '`') {
      for (i++; i < src.length && src[i] !== c; i++) if (src[i] === '\\') i++;
    } else if (pairs[c] !== undefined) stack.push(pairs[c]!);
    else if (c === stack[stack.length - 1]) {
      stack.pop();
      if (stack.length === 0) return i + 1;
    }
  }
  return -1;
}

/** The parts of a list between its outer brackets, cut at the commas that lie in no inner bracket. */
function partsOf(list: string): string[] {
  const out: string[] = [];
  let from = 1;
  for (let i = 1; i < list.length - 1; i++) {
    const c = list[i]!;
    if (c === '(' || c === '[' || c === '{' || c === '\'' || c === '"' || c === '`') i = closeOfOrQuote(list, i) - 1;
    else if (c === ',') { out.push(list.slice(from, i).trim()); from = i + 1; }
  }
  out.push(list.slice(from, list.length - 1).trim());
  return out;
}
function closeOfOrQuote(src: string, at: number): number {
  const c = src[at]!;
  if (c === '\'' || c === '"' || c === '`') {
    let i = at + 1;
    for (; i < src.length && src[i] !== c; i++) if (src[i] === '\\') i++;
    return i + 1;
  }
  const end = closeOf(src, at);
  return end < 0 ? src.length : end;
}

const lineOf = (src: string, at: number): number => src.slice(0, at).split('\n').length;

interface Start { line: number; handed: string | null }

/**
 * Every start of a run a tool's source holds, with the words it hands as the row. Two forms are known: a call in
 * the page, `startRun(x, ...)` inside `evaluate(([..., x, ...]) => { ... }, [..., handed, ...])`, where the row is
 * the part of the list handed at the place of `x`; and a call by name, `say('startRun', handed, ...)`. A start of
 * another form is given back with `handed: null`, which no rule below lets through.
 */
function startsOf(source: string): Start[] {
  const src = code(source);
  const out: Start[] = [];
  for (const m of src.matchAll(/startRun/g)) {
    const at = m.index;
    const byName = /say\(\s*'$/.exec(src.slice(0, at));
    if (byName !== null) {
      const open = at - byName[0].length + 'say'.length;
      const parts = partsOf(src.slice(open, closeOf(src, open)));
      out.push({ line: lineOf(src, at), handed: parts[1] ?? null });
      continue;
    }
    const first = /^startRun\(\s*([^,)]*)/.exec(src.slice(at))?.[1]?.trim();
    const ev = src.lastIndexOf('evaluate(', at);
    const open = ev + 'evaluate'.length;
    const end = ev < 0 ? -1 : closeOf(src, open);
    if (first === undefined || end < at) { out.push({ line: lineOf(src, at), handed: null }); continue; }
    const call = src.slice(open, end);
    const takes = /^\(\s*(?:async\s*)?\(\s*(\[[^\]]*\])\s*\)\s*=>/.exec(call)?.[1];
    const listAt = call.lastIndexOf('[');
    const list = listAt < 0 ? null : call.slice(listAt, closeOf(call, listAt));
    const place = takes === undefined ? -1 : partsOf(takes).indexOf(first);
    const handed = list === null || place < 0 || !/^\s*\)$/.test(call.slice(listAt + list.length)) ? null : partsOf(list)[place] ?? null;
    out.push({ line: lineOf(src, at), handed });
  }
  return out;
}

/** What is wrong with a tool's starts, a line each; none where every start rides the row of `pageRowOf`. */
function faultsOf(name: string, source: string): string[] {
  const src = code(source);
  const faults: string[] = [];
  const starts = startsOf(source);
  if (starts.length === 0) return faults;
  if (!/import\s*\{[^}]*\bpageRowOf\b[^}]*\}\s*from\s*'\.\/rows\.mjs'/.test(src)) faults.push(`${name}: starts a run and does not import pageRowOf from ./${TABLE}`);
  const bound = [...src.matchAll(/\b(?:const|let|var)\s+row\s*=\s*([^;\n]+)/g)];
  for (const s of starts) {
    if (s.handed === null) faults.push(`${name} l.${s.line}: a start whose row this test cannot follow to the list handed to the page`);
    else if (/^pageRowOf\(\w+\)$/.test(s.handed)) continue;
    else if (s.handed !== 'row') faults.push(`${name} l.${s.line}: the row handed is \`${s.handed}\`, not the row of pageRowOf`);
    else if (bound.length === 0) faults.push(`${name} l.${s.line}: hands \`row\`, which the tool never sets`);
  }
  for (const b of bound) if (!b[1]!.includes('pageRowOf(')) faults.push(`${name} l.${lineOf(src, b.index)}: \`row\` is set without pageRowOf: \`${b[1]!.trim()}\``);
  const typed = CAP_ROW_NAMES.filter((row) => !WINDOWS.includes(row)).filter((row) => new RegExp(`['"\`]${row}['"\`]`).test(src));
  for (const row of typed) faults.push(`${name}: types the cap row '${row}' itself`);
  return faults;
}

const TOOLS = readdirSync(DIR).filter((f) => f.endsWith('.mjs') && f !== TABLE).sort()
  .map((name) => ({ name, source: readFileSync(`${DIR}/${name}`, 'utf8') }));
const STARTERS = TOOLS.filter((t) => code(t.source).includes('startRun'));
/**
 * The tools that start no run, which the clause of the typed cap row reads.
 * ROW O3353 (the lead's pm308 (6) of Dec 12, 2026, 4:04 AM MT: "a test that finds nothing to look at says so and
 * fails"; his bod215 of 6:11 AM MT): with no such tool read, that clause passed having looked at 0 tools.
 */
function othersOf<T>(tools: readonly T[], starters: readonly T[]): T[] {
  const others = tools.filter((t) => !starters.includes(t));
  if (others.length === 0) throw new Error(`NOT RUN FOR THE TREE: no tool of ${DIR} that starts no run is read`);
  return others;
}

describe('every tool of the bodies\' dev page starts its run in the cap row of its window (row O789)', () => {
  it('reads more tools than the one `page-rows.test.ts` holds, and that one among them', () => {
    expect(STARTERS.length).toBeGreaterThan(1);
    expect(STARTERS.map((t) => t.name)).toContain('still.mjs');
  });
  it('follows every start of every tool to the row it is handed (none is skipped as unread)', () => {
    for (const t of STARTERS) {
      const starts = startsOf(t.source);
      expect(starts.length, t.name).toBe(code(t.source).match(/startRun/g)!.length);
      expect(starts.filter((s) => s.handed === null).map((s) => `${t.name} l.${s.line}`), t.name).toEqual([]);
    }
  });
  it('hands each start the row of pageRowOf, and types no cap row in a tool', () => {
    expect(STARTERS.flatMap((t) => faultsOf(t.name, t.source))).toEqual([]);
  });
  it('types no cap row in a tool that starts no run either', () => {
    const others = othersOf(TOOLS, STARTERS);
    const typed = CAP_ROW_NAMES.filter((row) => !WINDOWS.includes(row));
    expect(typed.length).toBeGreaterThan(0);
    expect(others.flatMap((t) => typed.filter((row) => new RegExp(`['"\`]${row}['"\`]\\s*[,)\\]]`).test(code(t.source))).map((row) => `${t.name}: '${row}'`))).toEqual([]);
  });
  it('is NOT RUN FOR THE TREE where no tool that starts no run is read (row O3353), and gives those tools where there are some', () => {
    expect(othersOf(['a.mjs', 'b.mjs'], ['a.mjs'])).toEqual(['b.mjs']);
    expect(() => othersOf(['a.mjs'], ['a.mjs'])).toThrow(`NOT RUN FOR THE TREE: no tool of ${DIR} that starts no run is read`);
    expect(() => othersOf([], [])).toThrow(`NOT RUN FOR THE TREE: no tool of ${DIR} that starts no run is read`);
  });
  it('refuses a made tool that goes round the table (red controls, each by the same reading)', () => {
    const head = 'import { pageRowOf } from \'./rows.mjs\';\n';
    const page = (takes: string, first: string, list: string): string => `await page.evaluate((${takes}) => { window.bodiesDev.startRun(${first}, s, false); }, ${list});\n`;
    const row = CAP_ROW_NAMES.find((r) => !WINDOWS.includes(r))!;
    expect(faultsOf('good.mjs', `${head}const row = pageRowOf(name);\n${page('[s, r]', 'r', '[seed, row]')}`)).toEqual([]);
    expect(faultsOf('good-2.mjs', `${head}${page('[s, row]', 'row', '[seed, pageRowOf(name)]')}`)).toEqual([]);
    expect(faultsOf('good-3.mjs', `${head}const row = pageRowOf(WINDOW);\nawait say('startRun', row, SEED, true);\n`)).toEqual([]);
    expect(faultsOf('typed-in-the-start.mjs', `${head}${page('[s]', `'${row}'`, '[seed]')}`)).not.toEqual([]);
    expect(faultsOf('typed-in-the-list.mjs', `${head}${page('[s, r]', 'r', `[seed, '${row}']`)}`)).not.toEqual([]);
    expect(faultsOf('typed-in-the-name.mjs', `${head}const row = '${row}';\n${page('[s, r]', 'r', '[seed, row]')}`)).not.toEqual([]);
    expect(faultsOf('typed-by-name.mjs', `${head}await say('startRun', '${row}', SEED, true);\n`)).not.toEqual([]);
    expect(faultsOf('another-name.mjs', `${head}const mine = other(name);\n${page('[s, r]', 'r', '[seed, mine]')}`)).not.toEqual([]);
    expect(faultsOf('no-table.mjs', `const row = pageRowOf(name);\n${page('[s, r]', 'r', '[seed, row]')}`)).not.toEqual([]);
    expect(faultsOf('no-list.mjs', `${head}const row = pageRowOf(name);\nwindow.bodiesDev.startRun(row, seed, false);\n`)).not.toEqual([]);
  });
});
