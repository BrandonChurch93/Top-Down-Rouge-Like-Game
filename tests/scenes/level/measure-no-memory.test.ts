// A body's painter asked OUTSIDE the draw leaves the draw as it was (the lead's order of Dec 6, 2026, 3:15 AM
// MT, point 3: "hold it by a test before the cut: one stored ride drawn twice, once with the measuring asks
// and once without, the draw lists equal step for step for every painter the ride meets").
// Since the bar over a painted body rests over the body AS DRAWN (bar-over-body.test.ts), the scene asks a
// body's painter on a sink that measures (measure.ts, drawnTopOver; told by measuresTop): for the rest of a
// look, with an item that is no body of the state and with moments that are not the picture's, and in every
// picture for each body under a bar. A painter that kept anything from one asking to the next (a pose by a
// body's id, a moment last seen) would then draw another picture than it drew before.
// What is held: the stored ride of land 1 is ridden twice on the real rules with the packs' own painters, each
// ride with painters made anew. In the first every measuring ask is REFUSED before it reaches the painter (the
// scene then stands its bars over the one top, as before the bar's row); in the second every one is passed
// on. At every step every body of the list is handed to its painter as the view hands it (the picture's
// moment and pixel), and what the painter lays is the same in both rides, part for part, as is the body's
// item itself. The bars' own items are left out: their lift is what the measuring is for.
// The first ride is the one without the asks, so nothing a painter might keep outside its own closure (a
// module's word) has been written by an ask before it. No number of the game is typed.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { ReplayFile } from '../../../src/sim/index';
import type { WorldSink } from '../../../src/contracts/world';
import { FORMS_WITH_HEALTH } from '../../../src/scenes/level/kinds';
import { measuresTop } from '../../../src/scenes/level/measure';
import { SceneModel, shareOf } from '../../../src/scenes/level/model';
import { ANY, frameInfo, lookFor, register, unregister } from '../../../src/world/index';
import { bodyLines } from '../../../src/world/bodies/index';
import { installField } from '../../../src/world/marks/index';
import { drop, hold } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';
import { windowPx } from './run';

/**
 * The limit of the test, in milliseconds: it rides the real loop twice and paints every body of every step
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop; a time of
 * its own, no figure of the game).
 */
const RIDE_MS = 900_000;
/** The stored ride: land 1's first level to its end (two elites, a named elite and the lord are met under a bar). */
const RIDE = 'replays/la1-1-none-seed-0.json';
/** The window a ride of a cap row was recorded in (config/showcase.json's names). */
const WINDOW_OF: Record<string, string> = { computer: 'wide', ipad: 'ipad', phone: 'phoneUpright' };
const PACKS = ['la1', 'common'].map((name) => JSON.parse(readFileSync(`public/assets/${name}/pack.json`, 'utf8')) as PackJson);

/** A sink that folds what is laid into it, in the order it is laid, into one digest a step. */
class Fold implements WorldSink {
  now = 0;
  pixelL = 0;
  laid = 0;
  private words: string[] = [];
  private readonly figures: number[] = [];

  add(shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number): void {
    this.words.push(shape);
    this.figures.push(x, y, sx, sy, rot, colour, alpha, p0 ?? NaN, p1 ?? NaN);
    this.laid++;
  }

  picture(frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax?: number, ay?: number, add?: boolean, cutFoot?: number): void {
    this.words.push(frame);
    this.figures.push(x, y, sx, sy, rot, tint, alpha, ax ?? NaN, ay ?? NaN, add === true ? 1 : 0, cutFoot ?? NaN);
    this.laid++;
  }

  /** A word or a figure of the list itself, folded with what is laid. */
  say(word: string, ...figures: number[]): void {
    this.words.push(word);
    this.figures.push(...figures);
  }

  /** The digest of everything since the last call. */
  take(): string {
    const hash = createHash('sha1');
    hash.update(this.words.join('\n'));
    hash.update(new Uint8Array(new Float64Array(this.figures).buffer));
    this.words = [];
    this.figures.length = 0;
    return hash.digest('hex');
  }
}

interface Ridden {
  /** The digest of every step's bodies as their painters laid them. */
  steps: string[];
  /** The measuring asks the scene made, and those that reached a painter. */
  asked: number;
  passed: number;
  /** The looks (look and form) a measuring ask was made of, and those a painter of the packs drew in the draw. */
  measured: Set<string>;
  painted: Set<string>;
  /** The parts laid in all the draws. */
  laid: number;
  /** The bars listed in all the pictures. */
  bars: number;
}

/** The stored ride ridden whole with painters made anew; `refuse`: a measuring ask is turned away before the painter. */
function ridden(refuse: boolean): Ridden {
  const out: Ridden = { steps: [], asked: 0, passed: 0, measured: new Set(), painted: new Set(), laid: 0, bars: 0 };
  for (const p of PACKS) hold(p);
  for (const l of bodyLines()) {
    const real = l.painter(frameInfo);
    register('enemy', l.look, l.form, (item, sink) => {
      if (measuresTop(sink)) {
        out.asked++;
        out.measured.add(`${l.look}|${l.form}`);
        if (refuse) return;
        out.passed++;
      }
      real(item, sink);
    });
  }
  expect(installField()).toBe(true);
  const file = JSON.parse(readFileSync(RIDE, 'utf8')) as ReplayFile;
  // Not about the view: the ride is laid at the window itself, by name, as it was recorded.
  const sim = createSim({ ...file.start, fieldZoomStart: ZOOM_NONE }, file.seed, file.capRow, buildModules());
  const byTick = new Map<number, ReplayFile['inputs']>();
  for (const input of file.inputs) {
    const list = byTick.get(input.tick);
    if (list) list.push(input);
    else byTick.set(input.tick, [input]);
  }
  const win = windowPx(WINDOW_OF[file.capRow]!);
  const model = new SceneModel();
  model.setScreen(win.width, win.height);
  const fold = new Fold();
  // The loop is bound by the ride's own length.
  for (let n = 0; n < file.steps && sim.state.run.end === null; n++) {
    const report = sim.step(byTick.get(sim.state.run.gateTick) ?? []);
    model.tick(sim.state, report.events);
    const list = model.list(sim.state, 0);
    const cam = model.camera;
    fold.now = sim.state.clock.tick + shareOf(sim.state, 0);
    fold.pixelL = 1 / Math.max(win.width / cam.w, win.height / cam.h);
    for (const it of list) {
      if (it.kind === 'health') { out.bars++; continue; }
      if (it.kind !== 'enemy') continue;
      fold.say(`${it.look}|${it.form}|${it.state ?? ''}`, it.id, it.x, it.y, it.size, it.t, it.angle, it.flags);
      const painter = lookFor('enemy', it.look, it.form);
      if (!painter) continue;
      const before = fold.laid;
      painter(it, fold);
      if (fold.laid > before) out.painted.add(`${it.look}|${it.form}`);
    }
    out.steps.push(fold.take());
  }
  out.laid = fold.laid;
  release();
  return out;
}

function release(): void {
  for (const l of bodyLines()) unregister('enemy', l.look, l.form);
  unregister('number', ANY, ANY);
  unregister('health', ANY, ANY);
  for (const p of PACKS) drop(p);
}

describe('a body\'s painter asked outside the draw', () => {
  afterEach(release);

  it('draws the stored ride of land 1 the same, step for step and part for part, with the measuring asks and without them', () => {
    // FIRST the ride without them: no ask has reached a painter of this process before it.
    const without = ridden(true);
    const withAsks = ridden(false);
    // The two rides are the one ride, and it was drawn: every step, the packs' painters laying the bodies.
    expect(without.steps.length).toBeGreaterThan(0);
    expect(withAsks.steps.length).toBe(without.steps.length);
    expect(without.laid).toBeGreaterThan(0);
    expect(withAsks.laid).toBe(without.laid);
    expect(withAsks.bars).toBe(without.bars);
    expect(without.bars).toBeGreaterThan(0);
    // The asks were made in both and reached a painter in the second alone (RED CONTROL of the bed: a ride in
    // which nothing was asked would hold nothing).
    expect(without.asked).toBeGreaterThan(0);
    expect(without.passed).toBe(0);
    expect(withAsks.passed).toBe(withAsks.asked);
    expect(withAsks.passed).toBeGreaterThan(0);
    // Every form that carries a bar and was painted in the ride was asked of.
    const forms = new Set([...withAsks.measured].map((key) => key.split('|')[1]!));
    for (const key of withAsks.painted) {
      const form = key.split('|')[1]!;
      if ((FORMS_WITH_HEALTH as readonly string[]).includes(form)) expect(forms, key).toContain(form);
    }
    expect([...withAsks.painted].sort()).toEqual([...without.painted].sort());
    // Step for step: the first step that differs is named.
    let differs = -1;
    for (let n = 0; n < without.steps.length && differs < 0; n++) if (without.steps[n] !== withAsks.steps[n]) differs = n;
    expect(differs, `the first step the draw differs at, of ${without.steps.length}`).toBe(-1);
    if (process.env['MEASURE_SAY']) console.log(`${RIDE}: ${without.steps.length} steps drawn twice, ${without.laid} parts laid in each; ${without.bars} bars; measuring asks ${withAsks.asked} (all passed on) and ${without.asked} (all refused); looks asked of: ${[...withAsks.measured].sort().join(', ')}; looks painted: ${withAsks.painted.size}`);
  }, RIDE_MS);
});
