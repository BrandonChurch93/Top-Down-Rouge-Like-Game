// The guard of the rides made outside the players' way, part 3 (b) (the lead's ruling of Dec 5, 2026,
// 1:24 AM MT, decision 283): the walk of the tools, the dev pages, the riders, the art's scripts and the
// measures, against THE ONE LIST of outside-rides.list.ts. A file that makes a sim not from a replay's whole
// start nor through a door of the app's chain, or that writes a fight done, the wave's clock, the boss's
// state, a health or a place by hand, is red until it is listed with its reason and its owner; a row whose
// file no longer does what the row says is red too, so the list stays true. The walk READS the files as
// text: it makes no sim and rides nothing. What it cannot see is said at `seen`.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { CARRIED_FILE_MS, readText } from './helpers';
import { APP_DOORS, BARE_MAKERS, BEDS, LOOP_MAKER, NAMED_FOLDERS, ROWS, WHOLE_ROOTS } from './outside-rides.list';
import type { Row, Sets } from './outside-rides.list';

/** This file reads the files of the walk themselves: carried files. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

const ROOT = join(import.meta.dirname, '..', '..', '..');
/** A file of code, or a page that may hold a script. */
const CODE = /\.(?:ts|tsx|mts|mjs|cjs|js|html)$/;
const SKIP = new Set(['node_modules', '.git']);
const ORDER: readonly Sets[] = ['start', 'bare', 'fights', 'wave', 'boss', 'health', 'place'];
/** Where the list is, and whose: a red line of the walk says it, since the owner who meets it does not know this folder. */
const LIST = 'tests/sim/cards/outside-rides.list.ts';
const LIST_OWNER = 'the list is SIGNS A\'s (cards_chests_builder): mail it the row, or the line to change';

/** Every file of code under a folder, as paths from the root. */
function filesUnder(rel: string): string[] {
  return readdirSync(join(ROOT, rel)).filter((name) => !SKIP.has(name)).flatMap((name) => {
    const at = `${rel}/${name}`;
    return statSync(join(ROOT, at)).isDirectory() ? filesUnder(at) : CODE.test(name) ? [at] : [];
  });
}
/** Every folder of one of the names under a folder: the folder itself, not what is under it. */
function foldersNamed(rel: string, named: readonly string[]): string[] {
  return readdirSync(join(ROOT, rel)).filter((name) => !SKIP.has(name) && statSync(join(ROOT, `${rel}/${name}`)).isDirectory())
    .flatMap((name) => (named.includes(name) ? [`${rel}/${name}`] : foldersNamed(`${rel}/${name}`, named)));
}
const walked = [...WHOLE_ROOTS.flatMap((root) => filesUnder(root)), ...NAMED_FOLDERS.flatMap((f) => foldersNamed(f.under, f.named).flatMap((folder) => filesUnder(folder)))].sort();

/** The text without its comments: a whole-line or trailing `//`, and a block that opens at a line's start. */
const code = (text: string) => text.replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, '').replace(/(^|\s)\/\/.*$/gm, '$1');
const call = (names: readonly string[]) => new RegExp(`\\b(?:${names.join('|')})!?\\s*\\(`, 'g');
/** A replay's whole start, as it was recorded or a copy of it: `file.start`, `structuredClone(replay.start)`. */
const WHOLE_START = /^(?:structuredClone\()?\w+(?:\.\w+)*\.start\)?$/;
const WRITES: Record<Exclude<Sets, 'start' | 'bare'>, RegExp> = {
  fights: /\bfightsDone\s*(?:=(?!=)|\.push\(|\.splice\(|\.length\s*=(?!=))/,
  wave: /\bclock\.wave\s*(?:=(?!=)|[+\-*]=|\+\+|--)/,
  boss: /\b(?:state|st)\.boss\s*=(?!=)/,
  health: /\.hp\s*(?:=(?!=)|[+\-*]=)/,
  place: /\.pos(?:\.[xy])?\s*(?:=(?!=)|[+\-*]=)/,
};

/** The first word handed to a call that opens at `from` (the index after its bracket), without its spaces. */
function firstHanded(text: string, from: number): string {
  let depth = 0;
  for (let i = from; i < text.length; i++) {
    const c = text[i]!;
    if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) { if (depth === 0) return text.slice(from, i).replace(/\s+/g, ''); depth--; }
    else if (c === ',' && depth === 0) return text.slice(from, i).replace(/\s+/g, '');
  }
  return text.slice(from).replace(/\s+/g, '');
}
/** The text of the outermost block a place stands in, up to the place; the whole text before it where it stands in none. */
function blockBefore(text: string, at: number): string {
  let depth = 0;
  let opened = 0;
  for (let i = 0; i < at; i++) {
    const c = text[i]!;
    if (c === '{') { if (depth === 0) opened = i; depth++; }
    else if (c === '}' && depth > 0) depth--;
  }
  return text.slice(depth === 0 ? 0 : opened, at);
}

/**
 * What a text does that a player's ride does not. What the walk cannot see, STATED: a start changed under
 * another name before it is handed (`const s = file.start; s.view = ...`); a state written through a name
 * other than these five (a push onto state.enemies, a hazard laid); a file that only calls another file's
 * maker (it is the maker that is listed); and a replay that was itself recorded by a tool of this list
 * (that is part 2 of the guard, playersRide(replay), the capture's builder's).
 */
function seen(text: string): Sets[] {
  const t = code(text);
  const found = new Set<Sets>();
  const doors = call(APP_DOORS);
  for (const m of t.matchAll(call([LOOP_MAKER]))) {
    const start = firstHanded(t, m.index + m[0].length);
    doors.lastIndex = 0;
    if (!WHOLE_START.test(start) && !doors.test(blockBefore(t, m.index))) found.add('start');
  }
  if (call(BARE_MAKERS).test(t)) found.add('bare');
  for (const [name, write] of Object.entries(WRITES) as [Sets, RegExp][]) if (write.test(t)) found.add(name);
  return ORDER.filter((s) => found.has(s));
}

const outside = walked.map((file) => ({ file, sets: seen(readText(file)) })).filter((f) => f.sets.length > 0);
const inWalk = (file: string) => walked.includes(file);

describe('the reader of a text: what it sees and what it lets by', () => {
  const made = (start: string) => `const run = sim.${LOOP_MAKER}(${start}, replay.seed, replay.capRow, sim.buildModules(), { data });`;
  it('a sim made from a replay\'s whole start, or from a copy of it, is a player\'s', () => {
    expect(seen(made('replay.start'))).toEqual([]);
    expect(seen(made('structuredClone(file.start)'))).toEqual([]);
    expect(seen(`run = ${LOOP_MAKER}!(committed.ride.start, seed, row, buildModules());`)).toEqual([]);
  });
  it('a sim made of a start of the tool\'s own is not: a changed start, a first ride\'s start with a view by hand', () => {
    expect(seen(`const start = { ...file.start, view };\n${made('start')}`)).toEqual(['start']);
    expect(seen(made('structuredClone(start)'))).toEqual(['start']);
    expect(seen(made('{ ...firstRideStart(), view: viewOf(width / height) }'))).toEqual(['start']);
    expect(seen(made('asRecorded ? file.start : { ...file.start, view }'))).toEqual(['start']);
  });
  it.each(APP_DOORS)('a start made through %s in the same block is the app\'s chain; through it in another block is not', (door) => {
    const through = `const view = ${door}(rules, cfg, name);\n  ${made('structuredClone(start)')}`;
    expect(seen(`export function ride(rules) {\n  ${through}\n}`)).toEqual([]);
    expect(seen(through)).toEqual([]);
    expect(seen(`function a() {\n  return ${door}(rules, cfg, name);\n}\nfunction b() {\n  ${made('start')}\n}`)).toEqual(['start']);
  });
  it.each(BARE_MAKERS)('a state made bare by %s is seen', (maker) => {
    expect(seen(`const { state } = ${maker}({ start: { view } });`)).toEqual(['bare']);
  });
  it('each write by hand is seen by its name, and a reading is not a write', () => {
    expect(seen('run.state.fightsDone = [];')).toEqual(['fights']);
    expect(seen('state.fightsDone.push(i);')).toEqual(['fights']);
    expect(seen('state.clock.wave = tick;')).toEqual(['wave']);
    expect(seen('state.boss = { fight };')).toEqual(['boss']);
    expect(seen('boss.hp = boss.maxHp;')).toEqual(['health']);
    expect(seen('state.rider.pos = { x, y };')).toEqual(['place']);
    expect(seen('e.pos.x += step;')).toEqual(['place']);
    expect(seen('if (state.boss === null || e.hp <= low || e.hp === seen.hp || state.clock.wave >= t || state.fightsDone.length === n) return e.pos.x - v.x;')).toEqual([]);
    expect(seen('const boss = state.boss; const at = { pos: e.pos, hp: e.hp, wave: state.clock.wave };')).toEqual([]);
  });
  it('a comment is not read', () => {
    expect(seen(`// ${made('start')}\n  // state.clock.wave = tick;\n/**\n * state.boss = null;\n */\nconst a = 1; // e.hp = 0;`)).toEqual([]);
  });
  it('every name the reader gives is one of the list\'s, in the list\'s order', () => {
    expect(seen(`${made('start')} ${BARE_MAKERS[0]}(); a.fightsDone = []; a.clock.wave = t; state.boss = null; e.hp = h; e.pos = p;`)).toEqual(ORDER);
  });
});

describe('the walk against the one list', () => {
  it('the walk goes through every root and every named folder of the ruling', () => {
    for (const root of WHOLE_ROOTS) expect(walked.filter((file) => file.startsWith(`${root}/`)).length, root).toBeGreaterThan(0);
    for (const f of NAMED_FOLDERS) for (const name of f.named) expect(walked.filter((file) => file.startsWith(`${f.under}/`) && file.includes(`/${name}/`)).length, `${f.under}/**/${name}`).toBeGreaterThan(0);
  });
  it('no file stands twice in the list, and a row of the walk is a file of the walk, a bed is not', () => {
    const all = [...ROWS, ...BEDS].map((row) => row.file);
    expect(all.filter((file, i) => all.indexOf(file) !== i)).toEqual([]);
    expect(ROWS.filter((row) => !inWalk(row.file)).map((row) => row.file)).toEqual([]);
    expect(BEDS.filter((row) => inWalk(row.file)).map((row) => row.file)).toEqual([]);
  });
  it('a file of the walk that makes a sim outside the players\' way, or sets a state by hand, is listed: a new one is red until it is', () => {
    const listed = new Set(ROWS.map((row) => row.file));
    expect(outside.filter((f) => !listed.has(f.file)).map((f) => `${f.file}: ${f.sets.join(', ')}: a ride outside the players' way with no row in ${LIST}; add its row there, with its owner and its reason (${LIST_OWNER})`)).toEqual([]);
  });
  it('a row is taken out when its file does so no more: no row of a file the walk finds nothing in', () => {
    const found = new Set(outside.map((f) => f.file));
    expect(ROWS.filter((row) => !found.has(row.file)).map((row) => `${row.file}: it rides the players' way now, or is gone, and still has a row in ${LIST}; take its row out there (${LIST_OWNER})`)).toEqual([]);
  });
  const rows: readonly Row[] = [...ROWS, ...BEDS];
  it('the list holds rows of the walk and the beds of the ruling', () => {
    expect(ROWS.length).toBeGreaterThan(0);
    expect(BEDS.length).toBeGreaterThan(0);
  });
  it.each(rows.map((row) => [row.file, row] as const))('%s is there, does what its row says, and has its owner and its reason', (file, row) => {
    expect(existsSync(join(ROOT, file)), `${file} is gone and still has a row in ${LIST}; take its row out there (${LIST_OWNER})`).toBe(true);
    expect(seen(readText(file)), `${file}: what it sets by hand is no longer what its row in ${LIST} says; change the row's \`sets\` there to what is received (${LIST_OWNER})`).toEqual(row.sets);
    expect(row.sets.length).toBeGreaterThan(0);
    expect(row.owner.trim()).not.toBe('');
    expect(row.reason.trim()).not.toBe('');
  });
});
