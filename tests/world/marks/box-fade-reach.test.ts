// WHETHER ANY MARK OF THE GAME REACHES THE LOOP OF `boxFade` AT THE END OF `edgesLess` (the keeper's row O2684;
// lent by the marks' painter, his yes of Dec 10, 2026, 9:04 AM MT: "does any mark of the game reach the loop
// of boxFade(boxes, length, steps) at the end of edgesLess in src/world/marks/paint.ts ... MEASURED over the
// stored rides in replays/ (every item the scene lists, laid by the marks' own door as the world calls it,
// with a count kept on boxFade): which looks and forms reach the loop, how often, the first ride and step of
// each; or that none does").
//
// THE LOOP: `edgesLess` lays a mark's two edge lines by the fading box (edge-fade.ts, fadedLine) where it
// can, and returns. Where it cannot, or no box reaches the mark, it walks `boxFade(boxes, length, steps)`.
// With no box that walk is the one whole laying, cut by nothing (box-fade.ts: "No box: the one whole
// laying"); with a box it is the flat steps of before the cure (numbers.ts, EDGE_FADE: "Flat steps are left
// in two places alone"). So two counts are kept on `boxFade`, by a wrap of the function itself (nothing of
// src is changed): every call, and the calls WITH A BOX, which are the steps the row asks of.
//
// THE WAY: every stored ride of replays/ is made again by the real rules at the view it was recorded at
// (tests/scenes/level/stored-ride.ts); at every step the scene's model lists the picture, and every item of
// it that is listed as a mark's edges (kinds.ts, DrawItem.edges: the one listing `edgesOf` lays) is laid by
// the painter the game installs (src/world/marks/index.ts, installMarks) through the scene's own laying
// (table.ts, layItem).
//
// THE BOXES ARE THE TEST'S STAND-INS, NOT THE VIEW'S. In the game the sink's boxes are those of the pictures
// the view laid (view.ts, laid-box.ts), which this test does not build: no pack is read and no view made.
// PICK: each body the scene lists (the kind `enemy`) and the knight have the box the scene's own model takes
// for a body's picture (model.ts, bodyBox: as high over the feet as the class is drawn, bodies.ts
// drawnHeightL, and as wide, about the feet); the knight's no narrower than his mount is long. No box of a
// health mark is given. So the counts are of THESE boxes: which marks the loop is reached for by the laid
// pictures' own boxes is not measured here. To undo: the function `boxOf` below.
// The window is the first of Phase 1 (its pixels to an L give the lines their breadth, and so the fade its
// length).
//
// HELD: the rides list marks' edges and the painter is asked of them (the test stands on marks); the wrap
// counts a walk that is known to be made (the control: `edgesLess` asked with no step, which is the cut of
// before the fade, with a box on the mark); the looks and forms that reach the steps over the stored rides
// are those of REACHED below; and no painter of the marks threw on the test's sink (index.ts,
// painterFaults). The counts, and the first ride and step of each, are printed, a line a ride; they move
// when the rides are recorded anew and are held by no expect.
// No number of the game is typed: the rides, the window, the bodies' sizes and the marks are the data's and
// the rules' own.
import { readdirSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { LaidBox } from '../../../src/contracts/world';
import { drawnHeightL } from '../../../src/scenes/level/bodies';
import { isKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import type { PictureSink } from '../../../src/scenes/level/table';
import { ANY, unregister } from '../../../src/world/index';
import { MARK_ROWS, installMarks, painterFaults } from '../../../src/world/marks/index';
import { edgesLess } from '../../../src/world/marks/paint';
import { PHASE_1_WINDOWS, windowPx } from '../../scenes/level/run';
import { storedRide } from '../../scenes/level/stored-ride';
import { READ_LIMIT_MS, RIDE_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The count kept on `boxFade`: every call, and the calls with a box (the steps). */
const seen = vi.hoisted(() => ({ calls: 0, withBox: 0 }));
vi.mock('../../../src/world/marks/box-fade', async (original) => {
  const real = await original<typeof import('../../../src/world/marks/box-fade')>();
  const boxFade: typeof real.boxFade = (boxes, length, steps) => {
    seen.calls += 1;
    if (boxes.length > 0) seen.withBox += 1;
    return real.boxFade(boxes, length, steps);
  };
  return { ...real, boxFade };
});

const REPLAYS = 'replays';
/** The window whose pixels give the lines their breadth: the first of Phase 1. */
const WINDOW = PHASE_1_WINDOWS[0];
/** How many parts a ride is walked in, each a test of its own under the ride's limit: the test's own. */
const PARTS = 4;

/**
 * THE LOOKS AND FORMS THAT REACH THE STEPS OF `boxFade` OVER THE STORED RIDES, each `<kind> <look> <form>`,
 * sorted: what this test measured on main 57b00891 with the boxes above. A ride recorded anew that brings
 * another is a finding for the marks' painter, not a fault of the rules.
 */
const REACHED: readonly string[] = ['hazard sector.Hit live'];

beforeAll(() => {
  expect(installMarks()).toBe(MARK_ROWS.length);
});
afterAll(() => {
  for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
});

/** The stand-in box of a body's picture, and of the knight's (the file's head, PICK). */
function boxOf(it: DrawItem): LaidBox {
  const high = drawnHeightL(it.size);
  const half = isKnight(it) ? Math.max(high / 2, it.size2) : high / 2;
  return { x0: it.x - half, y0: it.y - high, x1: it.x + half, y1: it.y };
}

/** A sink that keeps nothing of what is laid and answers the boxes of one picture. */
function sinkOf(list: readonly DrawItem[], now: number, pixelL: number): PictureSink {
  const knight = list.find(isKnight);
  const rider = knight ? boxOf(knight) : null;
  const bodies = list.filter((it) => it.kind === 'enemy');
  const cover = bodies.map(boxOf);
  return {
    add: () => undefined,
    picture: () => undefined,
    now,
    pixelL,
    riderBox: () => rider,
    coverBox: (i) => cover[i] ?? null,
    laidBox: (id) => {
      const at = bodies.findIndex((b) => b.id === id);
      return at < 0 ? null : cover[at]!;
    },
  };
}

interface Reach { asked: number; calls: number; withBox: number; first: string }
const nameOf = (it: DrawItem): string => `${it.kind} ${it.look} ${it.form}`;

/** One ride in hand, walked a part at a time; what it met, by the mark's name. */
interface Walk { ride: ReturnType<typeof storedRide>; model: SceneModel; step: number; edges: number; met: Map<string, Reach> }
const walks = new Map<string, Walk>();
const total = new Map<string, Reach>();
let edgesInAll = 0;

function walk(name: string, part: number): Walk {
  let w = walks.get(name);
  if (!w) {
    w = { ride: storedRide(`${REPLAYS}/${name}`), model: new SceneModel(), step: 0, edges: 0, met: new Map() };
    walks.set(name, w);
  }
  const { file, sim, inputsAt } = w.ride;
  const state = sim.state;
  const px = windowPx(WINDOW);
  const until = part === PARTS ? file.steps : Math.floor((file.steps * part) / PARTS);
  for (; w.step < until; w.step++) {
    const report = sim.step(inputsAt(state.run.gateTick));
    w.model.tick(state, report.events);
    const list = w.model.list(state, 0);
    let sink: PictureSink | null = null;
    for (const it of list) {
      if (it.edges !== true) continue;
      sink ??= sinkOf(list, state.clock.tick, 1 / Math.max(px.width / state.view.w, px.height / state.view.h));
      const before = { calls: seen.calls, withBox: seen.withBox };
      layItem(it, sink);
      w.edges += 1;
      const key = nameOf(it);
      let r = w.met.get(key);
      if (!r) {
        r = { asked: 0, calls: 0, withBox: 0, first: '' };
        w.met.set(key, r);
      }
      r.asked += 1;
      r.calls += seen.calls - before.calls;
      if (seen.withBox > before.withBox) {
        if (r.withBox === 0) r.first = `step ${w.step}, the mark ${it.id} of the attack "${state.hazards.find((h) => h.id === it.id)?.attack ?? 'of no hazard of the state'}"`;
        r.withBox += seen.withBox - before.withBox;
      }
    }
  }
  return w;
}

describe('the loop of boxFade at the end of edgesLess, over the stored rides (O2684)', () => {
  const rides = readdirSync(REPLAYS).filter((name) => name.endsWith('.json')).sort();

  it('there are stored rides to play', () => {
    expect(rides.length).toBeGreaterThan(0);
  });

  it('the control: the wrap counts a walk with a box, where edgesLess is asked with no step and a box lies on the mark', () => {
    const w = walk(rides[0]!, 0);
    const state = w.ride.sim.state;
    const px = windowPx(WINDOW);
    // The first mark's edges the first ride lists, found by riding on from its start.
    let item: DrawItem | undefined;
    let list: readonly DrawItem[] = [];
    for (; w.step < w.ride.file.steps && !item; w.step++) {
      const report = w.ride.sim.step(w.ride.inputsAt(state.run.gateTick));
      w.model.tick(state, report.events);
      list = w.model.list(state, 0);
      item = list.find((it) => it.edges === true);
    }
    expect(item, 'the first ride lists a mark as its edges').toBeDefined();
    const sink = sinkOf(list, state.clock.tick, 1 / Math.max(px.width / state.view.w, px.height / state.view.h));
    const on: LaidBox = { x0: item!.x - item!.size, y0: item!.y - item!.size, x1: item!.x + item!.size, y1: item!.y + item!.size };
    const before = { calls: seen.calls, withBox: seen.withBox };
    edgesLess(item!, sink, [on], 0);
    expect(seen.calls - before.calls).toBe(1);
    expect(seen.withBox - before.withBox).toBe(1);
    // And with no box the walk is counted as a call and not as one with a box.
    edgesLess(item!, sink, [], 0);
    expect(seen.calls - before.calls).toBe(2);
    expect(seen.withBox - before.withBox).toBe(1);
    // The steps the control rode are not walked a second time: the ride starts anew below.
    walks.delete(rides[0]!);
  }, RIDE_LIMIT_MS);

  for (const name of rides) {
    for (let part = 1; part <= PARTS; part++) {
      it(`the stored ride ${name}, part ${part} of ${PARTS}: every mark's edges laid by the marks' painter, the walks of boxFade counted`, () => {
        const w = walk(name, part);
        if (part < PARTS) return;
        expect(w.step).toBe(w.ride.file.steps);
        edgesInAll += w.edges;
        const lines: string[] = [];
        for (const [key, r] of [...w.met].sort((a, b) => a[0].localeCompare(b[0]))) {
          lines.push(`  ${key}: asked ${r.asked}, walks of boxFade ${r.calls}, with a box ${r.withBox}${r.first ? `, first at ${r.first}` : ''}`);
          const t = total.get(key);
          if (!t) total.set(key, { ...r, first: r.first ? `${name} ${r.first}` : '' });
          else {
            t.asked += r.asked;
            t.calls += r.calls;
            t.withBox += r.withBox;
            if (!t.first && r.first) t.first = `${name} ${r.first}`;
          }
        }
        console.log(`O2684 ${name}: ${w.ride.file.steps} steps, ${w.edges} marks' edges laid\n${lines.join('\n')}`);
        walks.delete(name);
      }, RIDE_LIMIT_MS);
    }
  }

  it('over all the stored rides: the rides list marks\' edges, and the looks and forms that reach the steps of boxFade are those named', () => {
    expect(edgesInAll).toBeGreaterThan(0);
    // No painter of the marks threw on the test's sink: a throw is caught by the row's guard, which lays nothing and walks nothing.
    expect(painterFaults()).toEqual([]);
    const reached = [...total].filter(([, r]) => r.withBox > 0).map(([key]) => key).sort();
    console.log(`O2684 all rides: ${edgesInAll} marks' edges laid; reach the steps of boxFade: ${reached.length === 0 ? 'NONE' : reached.map((key) => `${key} (${total.get(key)!.withBox} walks, first ${total.get(key)!.first})`).join('; ')}`);
    expect(reached).toEqual([...REACHED].sort());
  });
});
