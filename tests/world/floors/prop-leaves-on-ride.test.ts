// A PAINTED PROP LEAVES BY THE SCENE'S SHOW, ON A RIDE OF THE REAL LOOP (row O248 of work/OWED.md: "a painted
// prop leaves by the same show", which stood waiting on "what the prop's item carries"; the keeper's pairing
// of Dec 10, 2026, 11:11 AM MT, by the lead's fb31 of 11:09 AM MT: "the failing test first").
//
// Both halves stand on main, each held by its own test on a bed laid by hand:
//   the scene's: a prop that broke stays on the list for a named time with the tick it broke and the share
//     of the show that is spent (src/scenes/level/broken-props.ts; tests/scenes/level/broken-props.test.ts,
//     on the demo state, the prop taken out of the list by hand, a painter that lays nothing);
//   the floors': a broken prop is its bursting frame, then its wreck, which fades (src/world/floors/things.ts,
//     breakAt; tests/world/floors/props.test.ts, an item frozen by hand).
// NO TEST HELD THE JOIN: a prop the RULES break on a ride as played, listed by the scene and laid by the
// floors' painter, step by step of its show. This file does, on a stored ride of land 1's first level.
//
// WHAT IS HELD, for every prop the rules break on the ride (a prop the state's list held at the tick before
// and holds no more: the scene's own reading, broken-props.ts), at every step from its break until its show
// is over:
//   a. at the last step it stood, it was listed whole and laid as its standing picture;
//   b. from the tick it broke, for BROKEN_SHOW_TICKS ticks of the rules and no longer, it is listed with that
//      tick and a share under one that never falls, wherever its place is in the picture (the scene lists
//      nothing that lies outside it: model.ts, `seen`; a place between the picture's edge and the scene's
//      margin about it is not judged); in the tick it broke it is there (no step unseen);
//   c. at each of those steps the painter lays ONE picture, a frame the packs hold, of the thing's two break
//      frames: the bursting one first, whole, then the wreck, never back; the wreck never grows stronger and
//      ends weaker than it began;
//   d. after the show it is listed no more;
//   e. the test bites: every look of a prop that the floors give break frames breaks on this ride, and a whole
//      show of EACH such look is followed from its first step to its last.
// NOT HELD HERE, said so: no pixel is drawn; the shade under the break (a shape under Node, where no texture
// stands) is not read; the picture between two ticks (the list at a share of a tick) is the scene's own test.
// The ride is made again at the view it was recorded at, read from the ride itself (stored-ride.ts): not
// about the view. `PROP_LEAVES=all` prints the tally. No number of the game and no name of a frame is typed.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { BROKEN_SHOW_TICKS } from '../../../src/scenes/level/broken-props';
import { propLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel, shareOf } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { frameInfo } from '../../../src/world/index';
import { THINGS, registerThings, unregisterThings } from '../../../src/world/floors/things';
import type { Thing } from '../../../src/world/floors/things';
import { drop, hold } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';
import { copy, recorder, windowPx } from '../../scenes/level/run';
import { storedRide } from '../../scenes/level/stored-ride';
import { RIDE_MS } from './limits';

/**
 * The ride. PICK (replays/README.md: the ride of land 1's first level that ends in a defeat before the first
 * boss is the shortest stored ride of that level; MEASURED Dec 10, 2026: both looks of a prop break on it):
 * the short one, for the cost of a whole run. To undo: name another file here.
 */
const RIDE = 'replays/la1-1-death.json';
/** The window a ride of each cap row is drawn into (config/showcase.json). */
const WINDOW_OF: Record<string, string> = { computer: 'wide', ipad: 'ipad', phone: 'phoneUpright' };
const PACKS = ['la1', 'common'].map((name) => JSON.parse(readFileSync(`public/assets/${name}/pack.json`, 'utf8')) as PackJson);
/** The props the floors give break frames (things.json, made by assets-src/props-la1/make.py). */
const BREAKABLE: readonly Thing[] = THINGS.filter((t) => t.kind === 'prop' && (t.breaks?.length ?? 0) > 0);

interface Seen {
  tick: number; listed: boolean; brokenAt: number | undefined; t: number; frames: string[]; alphas: number[];
  /** Its place is in the picture (the camera's own box, no margin). */
  inView: boolean;
  /** How far its place is from the picture's middle, in half widths and half heights of the picture. */
  off: [number, number];
}
interface Show { id: number; look: string; at: number; x: number; y: number; stoodAs: string[] | undefined; steps: Seen[] }

/** The ride made again; every prop the rules break is followed from its break to the end of its show. */
function follow(path: string): { shows: Show[]; steps: number } {
  const { file, sim, inputsAt } = storedRide(path);
  const win = windowPx(WINDOW_OF[file.capRow]!);
  const model = new SceneModel();
  model.setScreen(win.width, win.height);
  const laid = (o: DrawItem): { frames: string[]; alphas: number[] } => {
    const cam = model.camera;
    const rec = recorder();
    layItem(o, Object.assign(rec.sink, { now: sim.state.clock.tick + shareOf(sim.state, 0), pixelL: 1 / Math.max(win.width / cam.w, win.height / cam.h) }));
    return { frames: rec.pictures.map((p) => p.frame), alphas: rec.pictures.map((p) => p.alpha) };
  };
  const props = (): DrawItem[] => (copy(model.list(sim.state, 0)) as DrawItem[]).filter((o) => o.kind === 'prop');
  const shows: Show[] = [];
  const open: Show[] = [];
  /** What each standing prop was laid as at the step before (read only while a prop can break: every step). */
  let stood = new Map<number, string[]>();
  let was = new Map(sim.state.field.props.map((p) => [p.id, { x: p.pos.x, y: p.pos.y, look: propLook(p.kind) }]));
  let tick = sim.state.clock.tick;
  // The loop is bound by the ride's own length.
  for (let n = 0; n < file.steps; n++) {
    const report = sim.step(inputsAt(sim.state.run.gateTick));
    model.tick(sim.state, report.events);
    const now = sim.state.clock.tick;
    const here = new Map(sim.state.field.props.map((p) => [p.id, { x: p.pos.x, y: p.pos.y, look: propLook(p.kind) }]));
    const cam = model.camera;
    const inView = (x: number, y: number): boolean => Math.abs(x - cam.x) <= cam.w / 2 && Math.abs(y - cam.y) <= cam.h / 2;
    const list = props();
    // the scene's own reading: two ticks that follow each other
    if (now === tick + 1) {
      for (const [id, p] of was) {
        if (here.has(id)) continue;
        const show: Show = { id, look: p.look, at: now, x: p.x, y: p.y, stoodAs: stood.get(id), steps: [] };
        shows.push(show);
        open.push(show);
      }
    }
    for (let k = open.length - 1; k >= 0; k--) {
      const show = open[k]!;
      const o = list.find((p) => p.id === show.id);
      const got = o ? laid(o) : { frames: [], alphas: [] };
      show.steps.push({ tick: now, listed: o !== undefined, brokenAt: o?.brokenAt, t: o?.t ?? 0, frames: got.frames, alphas: got.alphas, inView: inView(show.x, show.y), off: [(show.x - cam.x) / (cam.w / 2), (show.y - cam.y) / (cam.h / 2)] });
      // one tick past the show: it is read once more as gone, and followed no longer
      if (now - show.at >= BROKEN_SHOW_TICKS) open.splice(k, 1);
    }
    stood = new Map();
    for (const o of list) if (o.brokenAt === undefined) stood.set(o.id, laid(o).frames);
    was = here;
    tick = now;
  }
  return { shows, steps: file.steps };
}

/**
 * Clause a. of every show, apart from the ride: the props that broke, each read at the last step it stood, and what
 * it was laid as there held against its standing picture (row O3999 of work/OWED.md: the clause is asked only of a
 * prop the scene listed at that step, `stoodAs`; it stood inside the walk of the shows, behind that word).
 */
function stoodWhole(shows: readonly Pick<Show, 'id' | 'look' | 'at' | 'stoodAs'>[], things: readonly Thing[]): { broke: number; looked: number; faults: string[] } {
  const faults: string[] = [];
  let looked = 0;
  for (const s of shows) {
    const thing = things.find((t) => t.look === s.look);
    if (!thing || s.stoodAs === undefined) continue;
    looked++;
    // a. whole at the last step it stood
    if (s.stoodAs.length !== 1 || s.stoodAs[0] !== thing.frame) faults.push(`prop ${s.id} "${s.look}" broken at tick ${s.at}: at the step before it was laid as [${s.stoodAs.join(', ')}], not its standing picture`);
  }
  if (looked === 0) faults.push(`clause a. looked at none of the ${shows.length} props that broke: none was read at the step before`);
  return { broke: shows.length, looked, faults };
}

/**
 * Clause e. again, apart from the ride (row O3888 of work/OWED.md): of the shows that were followed whole, each
 * named by its look, the looks of the things that have none. The ask that stood here counted the whole shows of
 * ANY look against the count of the looks, so whole shows of one look alone passed it.
 */
function looksNotFollowedWhole(whole: readonly string[], things: readonly Thing[]): string[] {
  return things.filter((t) => !whole.includes(t.look)).map((t) => t.look);
}

describe('a prop the rules break on a stored ride of land 1\'s first level leaves by the scene\'s show, laid by the floors\' painter (O248)', () => {
  beforeAll(() => {
    for (const p of PACKS) hold(p);
    registerThings();
  });
  afterAll(() => {
    unregisterThings();
    for (const p of PACKS) drop(p);
  });

  it('whole at the step before; then its bursting picture and its wreck that fades, one held picture a step, for the scene\'s named time and no longer', { timeout: RIDE_MS }, () => {
    const { shows, steps } = follow(RIDE);
    if (process.env.PROP_LEAVES === 'all') {
      console.log(`PROP LEAVES: ${RIDE}: ${steps} steps, ${shows.length} props broke, the show ${BROKEN_SHOW_TICKS} ticks`);
      for (const s of shows) console.log(`PROP LEAVES:   id ${s.id} "${s.look}" at tick ${s.at}: ${s.steps.map((x) => (x.listed ? `${x.frames.length}@${x.alphas.map((a) => a.toFixed(2)).join('/')}` : x.tick - s.at >= BROKEN_SHOW_TICKS ? 'gone' : x.inView ? 'UNSEEN' : `out(${x.off.map((v) => v.toFixed(2)).join(',')})`)).join(' ')}`);
    }
    // e. the test bites
    expect(BREAKABLE.length).toBeGreaterThan(0);
    for (const thing of BREAKABLE) expect(shows.filter((s) => s.look === thing.look).length, `breaks of the prop "${thing.look}" on the ride`).toBeGreaterThan(0);
    // a. whole at the last step it stood: of every show, before the walk of its steps (its faults are the list's first)
    const stood = stoodWhole(shows, BREAKABLE);
    // printed on every ride, both counts (row O3999): how many broke, and of how many clause a. was asked
    console.log(`PROP LEAVES: ${RIDE}: ${stood.broke} props broke; clause a. (whole at the step before) looked at ${stood.looked} of them`);
    const faults: string[] = stood.faults;
    /** The look of each show that was followed whole. */
    const followed: string[] = [];
    for (const s of shows) {
      const who = `prop ${s.id} "${s.look}" broken at tick ${s.at}`;
      const thing = BREAKABLE.find((t) => t.look === s.look);
      if (!thing) { faults.push(`${who}: no thing of the floors with break frames answers for its look`); continue; }
      const [burst, wreck] = thing.breaks!;
      let last = -1;
      let wrecked = false;
      const wreckAlphas: number[] = [];
      let bursts = 0;
      for (const x of s.steps) {
        const at = `${who}, tick ${x.tick}`;
        const spent = x.tick - s.at;
        // d. after the show it is gone
        if (spent >= BROKEN_SHOW_TICKS) { if (x.listed) faults.push(`${at}: still listed after its show`); continue; }
        // b. listed for the named time, with the tick it broke and a share under one that never falls
        if (!x.listed) { if (x.inView) faults.push(`${at}: in the picture and not listed, ${spent} ticks into its show`); continue; }
        if (x.brokenAt !== s.at) faults.push(`${at}: listed with brokenAt ${x.brokenAt}`);
        if (!(x.t >= 0 && x.t < 1) || x.t < last) faults.push(`${at}: its share ${x.t} after ${last}`);
        last = x.t;
        // c. one picture, held, of the two; the burst first and whole, then the wreck, never back
        if (x.frames.length !== 1) { faults.push(`${at}: ${x.frames.length} pictures laid`); continue; }
        const frame = x.frames[0]!;
        const alpha = x.alphas[0]!;
        if (frameInfo(frame) === null) faults.push(`${at}: ${frame} is held by no pack`);
        if (frame === burst) {
          bursts++;
          if (wrecked) faults.push(`${at}: the bursting picture after the wreck`);
          if (alpha !== 1) faults.push(`${at}: the bursting picture at strength ${alpha}`);
        } else if (frame === wreck) {
          wrecked = true;
          if (!(alpha > 0 && alpha <= 1)) faults.push(`${at}: the wreck at strength ${alpha}`);
          if (wreckAlphas.length > 0 && alpha > wreckAlphas[wreckAlphas.length - 1]!) faults.push(`${at}: the wreck grows stronger, ${alpha}`);
          wreckAlphas.push(alpha);
        } else faults.push(`${at}: ${frame} is neither of its break frames`);
      }
      // the whole show was followed and listed (a prop that breaks in the ride's last ticks, or whose place
      // leaves the picture in its show, is not: said, not a fault)
      const whole = s.steps.length > 0 && s.steps[s.steps.length - 1]!.tick - s.at >= BROKEN_SHOW_TICKS && s.steps.every((x) => x.listed || x.tick - s.at >= BROKEN_SHOW_TICKS);
      if (!whole) continue;
      followed.push(s.look);
      if (bursts === 0) faults.push(`${who}: its bursting picture was never laid`);
      if (wreckAlphas.length === 0) faults.push(`${who}: its wreck was never laid`);
      else if (!(wreckAlphas[wreckAlphas.length - 1]! < wreckAlphas[0]!)) faults.push(`${who}: its wreck does not fade (${wreckAlphas[0]} to ${wreckAlphas[wreckAlphas.length - 1]})`);
    }
    expect(faults).toEqual([]);
    // printed on every ride (row O3888): the whole shows that were followed, by look
    console.log(`PROP LEAVES: ${RIDE}: whole shows followed, by look: ${BREAKABLE.map((t) => `"${t.look}" ${followed.filter((l) => l === t.look).length}`).join(', ')}`);
    // e. again: a whole show of EACH look was followed from its first step to its last
    expect(looksNotFollowedWhole(followed, BREAKABLE), 'the looks of which no whole show was followed').toEqual([]);
  });

  // THE CONTROL (row O3888 of work/OWED.md; the lead's lb291 (8)): the last expect of the case above counted the
  // whole shows of ANY look against the count of the looks, so whole shows of ONE look alone passed it, where
  // clause e. of WHAT IS HELD in the head of this file says EACH look; CURED: looksNotFollowedWhole names every
  // look that has no whole show. WHO NEEDS IT: that clause e. Made here, of no ride: as many whole shows as there
  // are looks that break, every one of them of the first look.
  it('THE CONTROL (row O3888): of whole shows of one look alone, as many as the looks that break, every other look is named and no pass', () => {
    expect(BREAKABLE.length).toBeGreaterThan(0);
    const first = BREAKABLE[0]!.look;
    const others = BREAKABLE.filter((t) => t.look !== first).map((t) => t.look);
    expect(others.length).toBeGreaterThan(0);
    const made = BREAKABLE.map(() => first);
    expect(looksNotFollowedWhole(made, BREAKABLE)).toEqual(others);
  });

  // THE CONTROL (row O3999 of work/OWED.md; a find of the floors' builder's own sweep of his tests' teeth, Dec 14,
  // 2026, by reads): clause a. is asked only of a prop the scene listed at the step before it broke; were none
  // listed there, the clause passed with not one prop looked at; CURED: stoodWhole asks that it looked at one.
  // WHO NEEDS IT: clause a. of WHAT IS HELD in the
  // head of this file, "at the last step it stood, it was listed whole and laid as its standing picture", held
  // "for every prop the rules break on the ride". Made here, of no ride: a prop of each look that breaks, none
  // read at the step before.
  it('THE CONTROL (row O3999): of props that broke and none read at the step before, clause a. is a fault and no pass', () => {
    const made = BREAKABLE.map((t, id) => ({ id, look: t.look, at: 1, stoodAs: undefined }));
    expect(made.length).toBeGreaterThan(0);
    const got = stoodWhole(made, BREAKABLE);
    expect([got.broke, got.looked]).toEqual([made.length, 0]);
    expect(got.faults).toEqual([expect.stringContaining('clause a. looked at none')]);
  });
});
