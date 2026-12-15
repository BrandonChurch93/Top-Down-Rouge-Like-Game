// O1035, THE COUNT AGAIN: the tells of the stored rides begun under the HUD, by card, and the Shield-Wall
// Rally's among them.
//
// The manager's BUILD-44, point 1 (a) (work/manager/BUILD-44.md l.5): "THE RALLY UNDER THE STRIP: NOT BOUND.
// ENEMIES-behaviours.md l.37 binds `Attack attempts` and `the full hurt shape`, and the Rally is neither and
// has none"; "ASK, one line: D's count again on the first landing that holds 6 (a), the elite's entry kept
// off the top edge (it was 42 of 265)". The count it names is the enemies' builder's of Dec 4, 2026, on 7
// stored rides (work/lead/to-manager/mail-28.md l.28): "42 of 3,553 tells began in the strip's band"; "every
// one the Shield-Wall Rally (42 of 265; 31 wholly in the band, 11 partly)". Its script is gone (the enemies'
// builder's mail of Dec 10, 2026, 8:04 AM MT: "count it again by a test alone that prints the figure").
//
// A MEASURE, NO RULE. The Rally under the strip is not bound, so this file holds nothing of the figure: what
// it PRINTS is the measure (the lines that begin `RALLY-STRIP`); what it HOLDS is that the stored rides are
// found, that each ride it plays is the stored ride (of this tree's data set, played from its file on the
// real loop with every real module, its last checkpoint equal to the file's), that the counter read tells in
// it, and that the line it splits "partly" from "wholly" by is the guard's own.
//
// WHAT IS COUNTED: every `attackBeat` whose beat is `tell`, by the name of its attack. The body is read in
// the state after the step that sent the tell.
//   tells   the tells of the card;
//   gone    of them, the body is in the state no more after that step (not placed, counted in no column below);
//   under   some of the body's box lies under the HUD: `underHud` of src/sim/enemies/index.ts, the guard's own
//           measure, asked and not copied;
//   off     of `under`, the whole box lies outside the rectangle shown (`onScreen` of the same file says no):
//           the guard's measure has no upper line, so a body above the view's top is under it too;
//   partly  of `under` and on the screen, the box crosses the strip's lower line;
//   wholly  of `under` and on the screen, the whole box lies above the strip's lower line;
//   part    of `under` and on the screen, the box is clear of the strip and lies under another part of the HUD
//           that lies over the field (the contract's hudOverGround).
// So under = off + partly + wholly + part, card by card.
// PICK (the count of Dec 4 says "the strip's band", "wholly" and "partly" and its script is gone, so its
// measure is UNKNOWN): the box is the body's own (pos and radius, the one `underHud` and `onScreen` read) and
// the strip's lower line is the one `underHud` reads (the view's top and base.hudTop times the zoom). The test
// below holds that this line and the guard's agree on every tell. To undo: another line in `stripLine`.
//
// WHICH RIDES. With no word: the shortest stored ride of this tree's data set, so that the counter is ridden
// on a real file in every whole run at the least cost (the Warlord's stored rides do the like,
// tests/sim/boss/warlord-stored-rides.test.ts). With the word, every one, or the ones named:
//   RALLY_STRIP_RIDES=all npx vitest run tests/sim/enemies/rally-under-strip-count.test.ts
//   RALLY_STRIP_RIDES=judged/a.json,replays/b.json npx vitest run tests/sim/enemies/rally-under-strip-count.test.ts
// A ride of another data set is named in a line of its own and not played: it is no proof of the ride that
// was recorded (src/sim/loop/replay.ts, ReplayDataSetError).
// No number of the game is typed here.
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { ReplayDataSetError } from '../../../src/sim/contract/index';
import type { InputEvent, ReplayFile, State } from '../../../src/sim/contract/index';
import { onScreen, underHud } from '../../../src/sim/enemies/index';
import { buildModules, createSim, refuseReplay } from '../../../src/sim/index';
import { data } from '../integration/bed';

const ROOT = path.resolve(__dirname, '../../..');
const FOLDERS = ['replays', 'judged'];
/** The card BUILD-44 names, by the name its hazards and beats carry (game-plan/ENEMIES-elites.md, the Ironclad Captain's card). */
const RALLY = 'Shield-Wall Rally';
const WORD = 'RALLY_STRIP_RIDES';
const EVERY = 'all';
/**
 * The time limits, in milliseconds: numbers of the test's own patience, none of the game's (the lead's rule
 * of Dec 4, 2026, 1:22 AM MT: at least 60,000 where a test reads a carried file, at least 240,000 where it
 * rides the real loop). A stored ride is a whole level on every real module: the longest of main 57b00891
 * (61,245 steps) took 121 s in a probe on this machine (Dec 10, 2026), and a whole run has made a file many
 * times slower.
 */
const READ_LIST_MS = 60_000;
const STORED_RIDE_MS = 900_000;

interface Stored { name: string; file: ReplayFile; here: boolean }
interface Count { tells: number; gone: number; under: number; off: number; partly: number; wholly: number; part: number }
type Tally = Record<string, Count>;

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

const stored: Stored[] = FOLDERS.flatMap((folder) => {
  const full = path.join(ROOT, folder);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full).filter((n) => n.endsWith('.json')).sort().map((n) => {
    const file = JSON.parse(fs.readFileSync(path.join(full, n), 'utf8')) as ReplayFile;
    return { name: `${folder}/${n}`, file, here: ofThisDataSet(file) };
  });
});
const here = stored.filter((s) => s.here);
const asked = (process.env[WORD] ?? '').split(',').map((s) => s.trim()).filter((s) => s !== '');
/** The rides this run plays: every one of this data set, the ones named, or the shortest. */
const rides: Stored[] = asked.includes(EVERY)
  ? here
  : asked.length > 0
    ? here.filter((s) => asked.includes(s.name))
    : [...here].sort((a, b) => a.file.steps - b.file.steps || a.name.localeCompare(b.name)).slice(0, 1);

const none = (): Count => ({ tells: 0, gone: 0, under: 0, off: 0, partly: 0, wholly: 0, part: 0 });
const COLUMNS = Object.keys(none()) as (keyof Count)[];
function add(into: Tally, from: Tally): void {
  for (const [attack, c] of Object.entries(from)) {
    const t = (into[attack] ??= none());
    for (const k of COLUMNS) t[k] += c[k];
  }
}
const sum = (t: Tally): Count => Object.values(t).reduce((a, c) => { for (const k of COLUMNS) a[k] += c[k]; return a; }, none());
const words = (c: Count): string => COLUMNS.map((k) => `${k} ${c[k]}`).join(', ');

/** The lower line of the top strip on the ground, as `underHud` reads it; null in a view with no strip. */
function stripLine(state: State): number | null {
  const v = state.view;
  const strip = v.base.hudTop * v.zoom;
  return strip > 0 ? v.y - v.h / 2 + strip : null;
}

interface Played { tally: Tally; equal: boolean; disagree: number; steps: number }

/** One stored ride from its file, on the real loop with every real module; every tell counted. */
function play(file: ReplayFile): Played {
  const byTick = new Map<number, InputEvent[]>();
  for (const input of file.inputs) {
    const list = byTick.get(input.tick);
    if (list === undefined) byTick.set(input.tick, [input]);
    else list.push(input);
  }
  const sim = createSim(file.start, file.seed, file.capRow, buildModules(), { data, buildCommit: file.buildCommit });
  const tally: Tally = {};
  let disagree = 0;
  for (let played = 0; played < file.steps; played += 1) {
    const report = sim.step(byTick.get(played) ?? []);
    for (const ev of report.events) {
      if (ev.type !== 'attackBeat' || ev.beat !== 'tell') continue;
      const c = (tally[ev.attack] ??= none());
      c.tells += 1;
      const e = sim.state.enemies.find((b) => b.id === ev.id);
      if (e === undefined) { c.gone += 1; continue; }
      const under = underHud(sim.state, e.pos, e.radius);
      const line = stripLine(sim.state);
      const top = e.pos.y - e.radius;
      const foot = e.pos.y + e.radius;
      // The line read here and the guard's: a box whose top is above the line is under the HUD by the guard.
      if (line !== null && top < line && !under) disagree += 1;
      if (!under) continue;
      c.under += 1;
      if (!onScreen(sim.state, e)) c.off += 1;
      else if (line !== null && top < line) { if (foot <= line) c.wholly += 1; else c.partly += 1; }
      else c.part += 1;
    }
  }
  const last = sim.state.log.checkpoints.at(-1);
  const kept = file.checkpoints.at(-1);
  return { tally, equal: last !== undefined && kept !== undefined && last.hash === kept.hash, disagree, steps: file.steps };
}

/** The lines of one tally: the whole, the Rally's, and every card with a tell under the HUD. */
function print(head: string, tally: Tally): void {
  console.log(`RALLY-STRIP ${head} | every card: ${words(sum(tally))}`);
  console.log(`RALLY-STRIP ${head} | ${RALLY}: ${words(tally[RALLY] ?? none())}`);
  for (const attack of Object.keys(tally).sort()) {
    if (attack !== RALLY && tally[attack]!.under > 0) console.log(`RALLY-STRIP ${head} | ${attack}: ${words(tally[attack]!)}`);
  }
}

describe('O1035, a measure: the tells of the stored rides begun under the HUD, the Shield-Wall Rally\'s among them', () => {
  const total: Tally = {};
  let counted = 0;

  afterAll(() => {
    for (const s of stored) if (!s.here) console.log(`RALLY-STRIP ${s.name} | of another data set: not played, not counted`);
    print(`THE SUM of ${counted} of ${stored.length} stored rides`, total);
  });

  it('the stored rides are found, and the rides named by the word are among those of this tree\'s data set', () => {
    expect(stored.length).toBeGreaterThan(0);
    const named = asked.filter((a) => a !== EVERY);
    expect(named.filter((a) => !here.some((s) => s.name === a))).toEqual([]);
  }, READ_LIST_MS);

  it.each(rides.map((s) => [s.name, s] as const))('%s: played from its file to its last checkpoint, equal to the file\'s; its tells are counted and printed', (name, s) => {
    const p = play(s.file);
    add(total, p.tally);
    counted += 1;
    print(`${name}, ${p.steps} steps`, p.tally);
    expect(p.equal, 'the last checkpoint of the ride played against the file\'s').toBe(true);
    expect(sum(p.tally).tells, 'the tells the counter read in the ride').toBeGreaterThan(0);
    expect(p.disagree, 'tells whose box is above the strip\'s line as read here and not under the HUD by the guard').toBe(0);
    for (const c of Object.values(p.tally)) expect(c.off + c.partly + c.wholly + c.part).toBe(c.under);
  }, STORED_RIDE_MS);
});
