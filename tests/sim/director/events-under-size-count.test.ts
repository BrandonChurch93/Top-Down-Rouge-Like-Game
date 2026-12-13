// O1041, THE FIGURE OWED: on the stored rides, how many events were born under the low end of their size, by kind.
//
// The lead's en93, point 3 (Dec 12, 2026, 4:09 PM MT): "ONE FIGURE OWED, no hurry: on the stored rides, how
// many events were born under the low end of their size, by kind." The manager's ruling BUILD-47 (b) (Dec 4,
// 2026): "An event with room for a part is told by the part that is born, its mark that part's alone"; the
// director's marked pick beside it (src/sim/director/index.ts, runEvents): "a part of one body or more is
// told". BALANCE.md l.325 to l.327 give each event its size (`ev_<kind>_size`, "from" to "to") and no least
// part of it. This file counts how often the pick was met in the rides that are stored.
//
// A MEASURE, NO RULE. Nothing of the figure is held: what this file PRINTS is the measure (the lines that
// begin `EVENT-SIZE`); what it HOLDS is that the stored rides are found, that each ride it plays is the stored
// ride (of this tree's data set, played from its file on the real loop with every real module, its last
// checkpoint equal to the file's), that the counter read an event in the rides together, and that the counter
// is no yes-sayer of its own columns (below).
//
// WHAT IS COUNTED, kind by kind (the director's three: EVENT_KINDS), on every step of a ride:
//   told       the events of the kind that were told (`eventStarted` of the kind);
//   toldUnder  of them, told with a size under the low end (`ev_<kind>_size`, "from"): the room under the
//              event's cap was less than the size drawn. For an event that waits for its landing the size is
//              its entry's in the director's own list (Pending.size); for a flock that forms at once (a
//              stampede on a level that has met the flock) it is the bodies of the form `event` born on that
//              step;
//   landed     the events of the kind that landed (an entry gone from the list on or after its tick, Pending.at);
//   bornUnder  of them, landed with fewer bodies of the form `event` born on that step than the low end;
//   bornNone   of `bornUnder`, with none;
//   cut        of `landed`, with fewer bodies born than the size told (the cap was asked again at the landing);
//   dropped    the events of the kind whose entry left the list before its tick (the director's dropPending: a
//              warning taken back, no body born); an entry dropped on the very tick it would land reads as
//              landed with none born, which the state cannot tell apart.
// So toldUnder <= told, bornNone <= bornUnder <= landed, cut <= landed, kind by kind (held).
// A step on which bodies of the form `event` were born for more than one cause (two landings, or a landing
// and a flock) is counted `mixed` and none of its landings stands in bornUnder, bornNone or cut: the bodies
// cannot be told apart by what the state holds.
// PICK (the lead's line says "born under the low end" and not whether the size told or the bodies landed is
// meant): both are printed, each in its own column. To undo: one column.
//
// WHICH RIDES. With no word: none. With the word, every one of this tree's data set, or the ones named:
//   EVENT_SIZE_RIDES=all npx vitest run tests/sim/director/events-under-size-count.test.ts
//   EVENT_SIZE_RIDES=judged/a.json,replays/b.json npx vitest run tests/sim/director/events-under-size-count.test.ts
// A ride of another data set is named in a line of its own and not played: it is no proof of the ride that
// was recorded (src/sim/loop/replay.ts, ReplayDataSetError).
// PICK (the lead's line asks one figure, and names no test that a whole run must ride): with no word no ride
// is played, so a whole run pays nothing for this measure and a head whose movers wait for a new record of
// the stored rides gains no red from it; the figure is read by the word. To undo: with no word the shortest
// ride, as tests/sim/enemies/rally-under-strip-count.test.ts plays it.
// THE VIEW: a stored ride carries its own start; this file lays no bed and reads no view of the data. Where
// the data on disk is not the MANIFEST's (field_zoom_start turned to 1.00 for a measure), the runner's setup
// (tests/capture/not-judged.setup.ts) skips every case of this file from its first reading of a stored ride's
// file, with NOT JUDGED and the reason printed: no ride is played there and none is counted. "Of this tree's
// data set" is by the loop's refusal (refuseReplay), which reads the MANIFEST's hash and not the disk.
// No number of the game is typed here.
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { ReplayDataSetError } from '../../../src/sim/contract/index';
import type { InputEvent, ReplayFile, State } from '../../../src/sim/contract/index';
import { EVENT_KINDS } from '../../../src/sim/director/index';
import { buildModules, createSim, refuseReplay } from '../../../src/sim/index';
import { data } from '../integration/bed';

const ROOT = path.resolve(__dirname, '../../..');
const FOLDERS = ['replays', 'judged'];
const WORD = 'EVENT_SIZE_RIDES';
const EVERY = 'all';
/**
 * The time limits, in milliseconds: numbers of the test's own patience, none of the game's (the lead's rule
 * of Dec 4, 2026, 1:22 AM MT: at least 60,000 where a test reads a carried file, at least 240,000 where it
 * rides the real loop). A stored ride is a whole level on every real module.
 */
const READ_LIST_MS = 60_000;
const STORED_RIDE_MS = 900_000;

type Kind = (typeof EVENT_KINDS)[number];
interface Stored { name: string; file: ReplayFile; here: boolean }
interface Count { told: number; toldUnder: number; landed: number; bornUnder: number; bornNone: number; cut: number; dropped: number; mixed: number }
type Tally = Record<Kind, Count>;
/** What this file reads of an entry of the director's own list (src/sim/director/index.ts, Pending). */
interface Entry { kind: Kind; at: number; size: number }

/** Whether a file is a ride of this tree's data set; any other refusal of the loop's (another format) is thrown on. */
function ofThisDataSet(file: ReplayFile): boolean {
  try {
    refuseReplay(file, data);
    return true;
  } catch (e) {
    if (e instanceof ReplayDataSetError) return false;
    throw e;
  }
}

const byName = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
const stored: Stored[] = FOLDERS.flatMap((folder) => {
  const full = path.join(ROOT, folder);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full).filter((n) => n.endsWith('.json')).sort(byName).map((n) => {
    const file = JSON.parse(fs.readFileSync(path.join(full, n), 'utf8')) as ReplayFile;
    return { name: `${folder}/${n}`, file, here: ofThisDataSet(file) };
  });
});
const here = stored.filter((s) => s.here);
const asked = (process.env[WORD] ?? '').split(',').map((s) => s.trim()).filter((s) => s !== '');
/** The rides this run plays: every one of this data set, the ones named, or none. */
const rides: Stored[] = asked.includes(EVERY) ? here : here.filter((s) => asked.includes(s.name));

const none = (): Count => ({ told: 0, toldUnder: 0, landed: 0, bornUnder: 0, bornNone: 0, cut: 0, dropped: 0, mixed: 0 });
const COLUMNS = Object.keys(none()) as (keyof Count)[];
const blank = (): Tally => Object.fromEntries(EVENT_KINDS.map((k) => [k, none()])) as Tally;
function add(into: Tally, from: Tally): void {
  for (const kind of EVENT_KINDS) for (const k of COLUMNS) into[kind][k] += from[kind][k];
}
const words = (c: Count): string => COLUMNS.map((k) => `${k} ${c[k]}`).join(', ');

/** The low end and the high end of a kind's size, read from the data (BALANCE.md l.325 to l.327). */
function sizeOf(kind: Kind): { from: number; to: number } {
  return data.tables.settings[`ev_${kind}_size`]!.value as { from: number; to: number };
}

/** The entries of the director's own list of events between their warning and their landing. */
function entries(state: State): Entry[] {
  const own = state.director.own as unknown as { pending: Entry[] };
  return own.pending.map((p) => ({ kind: p.kind, at: p.at, size: p.size }));
}
const same = (a: Entry, b: Entry): boolean => a.kind === b.kind && a.at === b.at;

interface Played { tally: Tally; equal: boolean; steps: number; sizes: Record<Kind, number[]> }

/** One stored ride from its file, on the real loop with every real module; every event counted. */
function play(file: ReplayFile): Played {
  const byTick = new Map<number, InputEvent[]>();
  for (const input of file.inputs) {
    const list = byTick.get(input.tick);
    if (list === undefined) byTick.set(input.tick, [input]);
    else list.push(input);
  }
  const sim = createSim(file.start, file.seed, file.capRow, buildModules(), { data, buildCommit: file.buildCommit });
  const tally = blank();
  const sizes = Object.fromEntries(EVENT_KINDS.map((k) => [k, [] as number[]])) as Record<Kind, number[]>;
  const seen = new Set<number>();
  let before = entries(sim.state);
  for (let played = 0; played < file.steps; played += 1) {
    const report = sim.step(byTick.get(played) ?? []);
    const after = entries(sim.state);
    // The bodies of the form `event` that this step brought.
    let born = 0;
    for (const e of sim.state.enemies) {
      if (e.form !== 'event' || seen.has(e.id)) continue;
      seen.add(e.id);
      born += 1;
    }
    // The entries this step added (told, waiting for their landing) and the ones it took away: landed where
    // their tick has come (the loop moves the clock before the modules step, src/sim/loop/sim.ts, so the tick
    // read here is the one the director read), dropped where it has not.
    const tick = sim.state.clock.tick;
    const added = after.filter((a) => !before.some((b) => same(a, b)));
    const left = before.filter((b) => !after.some((a) => same(a, b)));
    const landed = left.filter((p) => p.at <= tick);
    for (const p of left) if (p.at > tick) tally[p.kind].dropped += 1;
    // The kinds told on this step with no entry added: a flock that formed at once.
    const flocks: Kind[] = [];
    for (const ev of report.events) {
      if (ev.type !== 'eventStarted') continue;
      const kind = EVENT_KINDS.find((k) => k === ev.kind);
      if (kind === undefined) continue;
      tally[kind].told += 1;
      const entry = added.find((a) => a.kind === kind);
      if (entry === undefined) flocks.push(kind);
      else {
        sizes[kind].push(entry.size);
        if (entry.size < sizeOf(kind).from) tally[kind].toldUnder += 1;
      }
    }
    const causes = landed.length + flocks.length;
    for (const kind of flocks) {
      if (causes > 1) { tally[kind].mixed += 1; continue; }
      sizes[kind].push(born);
      if (born < sizeOf(kind).from) tally[kind].toldUnder += 1;
    }
    for (const p of landed) {
      tally[p.kind].landed += 1;
      if (causes > 1) { tally[p.kind].mixed += 1; continue; }
      if (born < sizeOf(p.kind).from) tally[p.kind].bornUnder += 1;
      if (born === 0) tally[p.kind].bornNone += 1;
      if (born < p.size) tally[p.kind].cut += 1;
    }
    before = after;
  }
  const last = sim.state.log.checkpoints.at(-1);
  const kept = file.checkpoints.at(-1);
  return { tally, equal: last !== undefined && kept !== undefined && last.hash === kept.hash, steps: file.steps, sizes };
}

/** The lines of one tally: a line a kind, with the kind's size by the data and the sizes that were told. */
function print(head: string, tally: Tally, sizes: Record<Kind, number[]>): void {
  for (const kind of EVENT_KINDS) {
    const range = sizeOf(kind);
    const told = [...sizes[kind]].sort((a, b) => a - b);
    console.log(`EVENT-SIZE ${head} | ${kind} (size ${range.from} to ${range.to}): ${words(tally[kind])}; sizes told: ${told.length > 0 ? told.join(' ') : 'none'}`);
  }
}

describe('O1041, a measure: the events of the stored rides told or born under the low end of their size, by kind', () => {
  const total = blank();
  const every = Object.fromEntries(EVENT_KINDS.map((k) => [k, [] as number[]])) as Record<Kind, number[]>;
  let counted = 0;

  afterAll(() => {
    for (const s of stored) if (!s.here) console.log(`EVENT-SIZE ${s.name} | of another data set: not played, not counted`);
    if (counted === 0) console.log(`EVENT-SIZE no ride played: ${stored.length} stored, ${here.length} of this tree's data set, the word ${WORD} ${asked.length > 0 ? 'given' : 'not given'}`);
    else print(`THE SUM of ${counted} of ${stored.length} stored rides`, total, every);
  });

  it('the stored rides are found, and the rides named by the word are among those of this tree\'s data set', () => {
    expect(stored.length).toBeGreaterThan(0);
    const named = asked.filter((a) => a !== EVERY);
    expect(named.filter((a) => !here.some((s) => s.name === a))).toEqual([]);
  }, READ_LIST_MS);

  it('every kind has a size in the data with a low end of one body or more, not above its high end', () => {
    for (const kind of EVENT_KINDS) {
      const range = sizeOf(kind);
      expect(range.from, kind).toBeGreaterThan(0);
      expect(range.to, kind).toBeGreaterThanOrEqual(range.from);
    }
  }, READ_LIST_MS);

  it.each(rides.map((s) => [s.name, s] as const))('%s: played from its file to its last checkpoint, equal to the file\'s; its events are counted and printed', (name, s) => {
    const p = play(s.file);
    add(total, p.tally);
    for (const kind of EVENT_KINDS) every[kind].push(...p.sizes[kind]);
    counted += 1;
    print(`${name}, ${p.steps} steps`, p.tally, p.sizes);
    expect(p.equal, 'the last checkpoint of the ride played against the file\'s').toBe(true);
    for (const kind of EVENT_KINDS) {
      const c = p.tally[kind];
      expect(c.toldUnder, `${kind}: told under the low end, of the told`).toBeLessThanOrEqual(c.told);
      expect(c.bornUnder, `${kind}: born under the low end, of the landed`).toBeLessThanOrEqual(c.landed);
      expect(c.bornNone, `${kind}: born none, of the born under`).toBeLessThanOrEqual(c.bornUnder);
      expect(c.cut, `${kind}: cut at the landing, of the landed`).toBeLessThanOrEqual(c.landed);
      // A size told is never above the high end of the kind, and never none: the pick's own words.
      for (const size of p.sizes[kind]) {
        expect(size, `${kind}: a size told`).toBeGreaterThan(0);
        expect(size, `${kind}: a size told`).toBeLessThanOrEqual(sizeOf(kind).to);
      }
    }
  }, STORED_RIDE_MS);

  it('where every ride of this tree\'s data set is played, the rides told an event between them: the counter read something', () => {
    if (!asked.includes(EVERY) || here.length === 0) return;
    expect(counted).toBe(here.length);
    expect(EVENT_KINDS.reduce((n, k) => n + total[k].told, 0)).toBeGreaterThan(0);
  }, READ_LIST_MS);
});
