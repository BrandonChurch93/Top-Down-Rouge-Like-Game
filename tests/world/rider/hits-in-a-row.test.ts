// THE KNIGHT UNDER A PACK: HIT AFTER HIT, EACH ON THE TICK THE SAFETY OF THE ONE BEFORE ENDS (the mapper's row
// O1412, its fourth fault as the knight's painter wrote it on the game's own stills of Dec 4, 2026: "the band is
// gone before the safety is; under a pack the next hit lands as the safety ends and he is white again every half
// second"; the keeper's PICK 1586 of Dec 12, 2026, 6:41 PM MT: "the ride it owes, as a line another seat can run:
// the file, alone"). The stills of that day held ONE hit and the half second after it. This file rides what they
// did not: a row of hits, by the scene's own model and the rider's own painter, and the stored rides of level 1 of
// land 1 in the upright phone by the rules.
// It reads no picture and no pack and opens no page: the tree alone.
// WHAT IS HELD
//   on a made state, a hit of the rules' own event on the tick every safety ends, as a pack gives them at the
//   soonest (tests/world/rider/hurt.test.ts makes its one hit so):
//     - with Flashing on the scene's rider carries the flash on the flash's ticks after EACH hit and on no other
//       tick of the row, at the last hit as at the first;
//     - the hurt's outline stands on every tick of the row, bare on no tick between two hits, and is gone on the
//       tick the last safety ends (the first half of the fault: cured since, and held here through a row);
//     - with Flashing on he begins a flash in no second more often than the data's most for the word
//       (kinds.ts, hitFlashMostPerS; game-plan/GAME-PLAN-settings.md l.353);
//     - with Flashing reduced he carries the capped tint on those same ticks and never the flash; with Flashing off
//       neither; the outline stands under both as under on.
//   on every stored ride of level 1 of land 1 in the upright phone that the tree holds (none is named by hand: a
//   ride named by hand stands only as long as the tree keeps it), the first ten minutes of each, by the rules:
//     - no hit lands before the safety of the one before has ended; after every hit the flash lies on the flash's
//       steps and no more, and the outline on every tick of that hit's safety;
//     - he is hit in one of them at the least (a guard against a green for nothing).
// WHAT IS NOT HELD: how a row of flashes reads to an eye (a picture's matter: a strip of the game's own stills); how
// often his capped tint may begin in a second with Flashing reduced (the ruling of the bodies' flashes names "a
// body"; whether it binds the knight is the lead's word, asked); any ride of another level or another window.
// No number of the game is typed here.
import { readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { hitFlashMostPerS } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { FLAG } from '../../../src/world/index';
import { SAFETY_RING, riderPainter, riderPlan } from '../../../src/world/rider/index';
import type { FrameBook } from '../../../src/world/rider/index';
import { PHASE_1_WINDOWS, aspectOf, copy, windowPx } from '../../scenes/level/run';
import { storedRide } from '../../scenes/level/stored-ride';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. A test of a stored ride plays ten minutes of it by the rules, with the scene's model on every step.
const LIMIT_MS = 480_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
/** The hits of the made row: the test's own count, no number of the game; enough to run past a second. */
const HITS = 5;
/** The lead's rule of the list: a fault a player would meet in the first ten minutes outranks every other row. */
const FIRST_TEN_S = 600;
/** PICK (the painter's, rule 24, this test's own; no number of the game): WHICH STORED RIDES THIS FILE RIDES: every
 * stored ride of level 1 of land 1 in the upright phone that the tree holds, read from judged/ by the names
 * judged/README.md lists. No line of the plan nor of kit/ says which stored rides a body's test rides (silent). A
 * ride named by hand stands only as long as the tree keeps it: main's ninth took twelve stored rides out of judged/,
 * among them the one this file named until Dec 13, 2026 (the sheets' builder's word of 1:26 AM MT that day, on his
 * join). UNDO: name the rides by hand here again, as this file did until that day. */
const HELD = readdirSync('judged').filter((f) => /^la1-1-none-seed-\d+-phone-upright\.json$/.test(f)).sort().map((f) => `judged/${f}`);
/** The rides this file rides: all of them. */
const RIDES: string[] = HELD;
/** The hits on him in the first ten minutes of each ride ridden, by the ride's name. */
const hitsOf = new Map<string, number>();
const WINDOW_OF: Record<string, string> = { computer: 'wide', ipad: 'ipad', phone: 'phoneUpright' };

/** The rules' safety after a hit that is not the lord's, in ticks, as the rules count it. */
const safety = ticksOf(settingNumber('safety_after_hit_s'));
const flashTicks = riderPlan().flashTicks;
const TINT = FLAG.hitTint ?? 0;

const riderOf = (model: SceneModel, state: State): WorldItem =>
  copy(model.list(state, 0)).find((it) => it.kind === 'rider' && it.form !== SAFETY_RING)! as unknown as WorldItem;

/** How many pictures of the outline the painter lays for the item at a time (the flash's own left out by `flags` 0). */
function outline(item: WorldItem, now: number): number {
  let n = 0;
  // A whole key's white shape is made at the draw (`shapeOf`; no pack holds its `flash-` frame since the lead's
  // ruling of Dec 4, 2026, 11:03 PM MT): a shape counts as the stored frame it was.
  const sink: WorldSink = { now, add: () => { throw new Error('the painted rider lays no stand-in shape'); }, picture: (f) => { if (f.split('/')[1]!.startsWith('flash-')) n++; }, shapeOf: () => { n++; } };
  riderPainter(every)({ ...item, flags: 0 }, sink);
  return n;
}

interface Tick { now: number; flash: boolean; tint: boolean; band: number }
interface Row { ticks: Tick[]; hits: number[]; end: number }

/**
 * A row of HITS hits on a made state under the word of Flashing, each after the first on the tick the safety of
 * the one before ends: every tick from the first hit to the tick the last safety ends, that tick with it.
 */
function rowUnder(word: string): Row {
  const model = new SceneModel();
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  model.setFlashing(word);
  const step = (hit: boolean): WorldItem => {
    state.clock.tick++;
    if (hit) state.rider.safetyUntil = state.clock.tick + safety;
    const events: SimEvent[] = hit ? [{ type: 'riderHit', class: 'Hit', raw: 1, taken: 1, attack: 'contact', from: -1, tick: state.clock.tick }] : [];
    model.tick(state, events);
    return riderOf(model, state);
  };
  for (let i = 0; i < flashTicks + 1; i++) step(false);
  let item = step(true);
  const hits = [state.clock.tick];
  let end = item.endAt ?? state.clock.tick + safety;
  const ticks: Tick[] = [];
  // Bound: the row's own length, a safety a hit, and the tick it ends.
  for (let n = 0; n <= HITS * safety; n++) {
    const now = state.clock.tick;
    ticks.push({ now, flash: (item.flags & FLAG.flash) !== 0, tint: (item.flags & TINT) !== 0, band: outline(item, now) });
    if (now === end) break;
    const hit = now + 1 === end && hits.length < HITS;
    item = step(hit);
    if (hit) { hits.push(state.clock.tick); end = item.endAt ?? state.clock.tick + safety; }
  }
  return { ticks, hits, end };
}

describe('the knight under a pack, a hit on the tick every safety ends: the scene\'s own item, the rider\'s own painter', () => {
  it('makes the row it says: as many hits as asked, a safety apart, read to the tick the last safety ends', () => {
    const row = rowUnder('on');
    expect(safety).toBeGreaterThan(flashTicks);
    expect(flashTicks).toBeGreaterThan(0);
    expect(row.hits.length).toBe(HITS);
    for (let k = 1; k < row.hits.length; k++) expect(row.hits[k]! - row.hits[k - 1]!).toBe(safety);
    expect(row.ticks[0]!.now).toBe(row.hits[0]);
    expect(row.ticks[row.ticks.length - 1]!.now).toBe(row.end);
    expect(row.end).toBe(row.hits[HITS - 1]! + safety);
    expect(row.ticks.length).toBe(HITS * safety + 1);
    // the row runs past a second, so that a count in a second is a count of this row
    expect(row.end - row.hits[0]!).toBeGreaterThan(ticksOf(1));
  });

  it('with Flashing on carries the flash on the flash\'s ticks after each hit and on no other tick of the row, at the last hit as at the first', () => {
    const row = rowUnder('on');
    for (const t of row.ticks) {
      const since = t.now === row.end ? safety : (t.now - row.hits[0]!) % safety;
      expect(t.flash, `tick ${since} after a hit, ${t.now - row.hits[0]!} of the row`).toBe(since < flashTicks);
      expect(t.tint, 'no capped tint with Flashing on').toBe(false);
    }
  });

  it('keeps the hurt\'s outline on every tick of the row, bare on no tick between two hits, and gone on the tick the last safety ends', () => {
    const row = rowUnder('on');
    for (const t of row.ticks) {
      if (t.now === row.end) expect(t.band, 'the tick the last safety ends').toBe(0);
      else expect(t.band, `tick ${t.now - row.hits[0]!} of the row`).toBeGreaterThan(0);
    }
  });

  it('with Flashing on begins a flash in no second of the row more often than the data\'s most for the word', () => {
    const row = rowUnder('on');
    const most = hitFlashMostPerS('on');
    expect(most).toBeGreaterThan(0);
    const begins = row.ticks.filter((t, i) => t.flash && !(i > 0 && row.ticks[i - 1]!.flash)).map((t) => t.now);
    expect(begins.length).toBe(HITS);
    const second = ticksOf(1);
    for (const from of row.ticks.map((t) => t.now)) {
      const inIt = begins.filter((b) => b >= from && b < from + second).length;
      expect(inIt, `the second from tick ${from - row.hits[0]!} of the row`).toBeLessThanOrEqual(most);
    }
  });

  it('with Flashing reduced carries the capped tint on those same ticks and never the flash; with Flashing off neither; the outline stands under both as under on', () => {
    expect(TINT, 'the world names the bit of the capped tint').toBeGreaterThan(0);
    const on = rowUnder('on'), reduced = rowUnder('reduced'), off = rowUnder('off');
    expect(reduced.ticks.length).toBe(on.ticks.length);
    expect(off.ticks.length).toBe(on.ticks.length);
    on.ticks.forEach((t, i) => {
      const r = reduced.ticks[i]!, o = off.ticks[i]!;
      expect(r.flash, `reduced, tick ${i} of the row`).toBe(false);
      expect(r.tint, `reduced, tick ${i} of the row`).toBe(t.flash);
      expect(o.flash, `off, tick ${i} of the row`).toBe(false);
      expect(o.tint, `off, tick ${i} of the row`).toBe(false);
      expect(r.band > 0, `reduced, tick ${i} of the row`).toBe(t.band > 0);
      expect(o.band > 0, `off, tick ${i} of the row`).toBe(t.band > 0);
    });
  });
});

describe('the knight\'s hits in the first ten minutes of a stored ride of level 1 of land 1: the rules\' own ride', () => {
  it('rides every stored ride of level 1 of land 1 in the upright phone that the tree holds, at least one, and names none by hand', () => {
    expect(HELD.length, 'judged/ holds a stored ride of level 1 of land 1 in the upright phone').toBeGreaterThan(0);
    expect(RIDES, 'the rides ridden against the rides judged/ holds').toEqual(HELD);
  });
  it.each(RIDES)('%s: no hit lands before the safety of the one before has ended; after every hit the flash lies on the flash\'s steps and no more, and the outline on every tick of that hit\'s safety', (ride) => {
    const { file, sim, inputsAt } = storedRide(ride);
    const win = windowPx(WINDOW_OF[file.capRow]!);
    const model = new SceneModel();
    model.setScreen(win.width, win.height);
    interface Hit { tick: number; until: number; flashSteps: number; band: Map<number, number> }
    const hits: Hit[] = [];
    // Bound: the ride's own length and the first ten minutes of it.
    const steps = Math.min(file.steps, ticksOf(FIRST_TEN_S));
    for (let n = 0; n < steps; n++) {
      const report = sim.step(inputsAt(sim.state.run.gateTick));
      model.tick(sim.state, report.events);
      const now = sim.state.clock.tick;
      for (const e of report.events) if (e.type === 'riderHit') hits.push({ tick: now, until: sim.state.rider.safetyUntil, flashSteps: 0, band: new Map() });
      const last = hits[hits.length - 1];
      if (!last || now > last.until) continue;
      const item = riderOf(model, sim.state);
      if ((item.flags & FLAG.flash) !== 0) last.flashSteps++;
      if (now < last.until) last.band.set(now, outline(item, now));
    }
    hitsOf.set(ride, hits.length);
    hits.forEach((h, k) => {
      expect(h.until, `hit ${k}: the rules began a safety`).toBeGreaterThan(h.tick);
      if (k > 0) expect(h.tick, `hit ${k} against the safety of the one before`).toBeGreaterThanOrEqual(hits[k - 1]!.until);
      expect(h.flashSteps, `hit ${k}: the steps he carries the flash`).toBe(flashTicks);
      for (let t = h.tick; t < h.until; t++) expect(h.band.get(t) ?? 0, `hit ${k}, tick ${t - h.tick} of its safety`).toBeGreaterThan(0);
    });
  });

  it('he is hit in the first ten minutes of one of those rides at the least: a guard against a green for nothing', () => {
    expect([...hitsOf.keys()], 'every ride was ridden before this clause').toEqual(RIDES);
    const most = Math.max(...hitsOf.values());
    expect(most, `the hits on him by ride: ${[...hitsOf].map(([r, n]) => `${r} ${n}`).join(', ')}`).toBeGreaterThan(0);
  });
});
