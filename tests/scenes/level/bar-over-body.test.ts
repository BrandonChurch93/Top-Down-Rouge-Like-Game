// THE SMALL HEALTH BAR SITS RIGHT OVER THE BODY AS IT IS DRAWN (the lead's ruling of Dec 6, 2026, 12:57 AM MT,
// point 3, forwarded whole by the elites' builder at 2:10 AM MT: "The elite's bar a body's height over his
// head: a row of the scene builder for T51 (the bar sits a few pixels over the top of his drawn body at every
// view)"). SEEN by the elites' builder on his stills: the Ironclad Captain's bar lay over the hounds beside
// him and read as theirs; the Houndmaster's stood most of a body over his head.
// WHY IT STOOD THERE: the bar was lifted over the ONE top of a body, its highest over all its poses (BUILD-37,
// point 5): a blade or a whip raised in one key of one attack. He walks and stands far under that.
// WHAT IS HELD HERE, on the stored ride of land 1 with the real painters of the bodies and of the mark and the
// packs as they are committed, at every step an elite's bar is listed:
//  - the mark's lower edge is never nearer his body AS DRAWN IN THAT PICTURE than the mark's own gap (so the
//    cure of BUILD-37 stands: the bar lies on no raised weapon);
//  - while he walks and stands the mark's lower edge is, at the top of his stride, exactly that gap over him;
//  - the bar holds still: it is at its rest, or it is pushed up by a body drawn higher than he walks, right
//    over that body, and nothing else moves it;
//  - the gap is a few pixels of the window: more than one, less than the mark is tall.
// No length is typed: each is the scene's own name, read from what the painters lay, or the window's.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { ReplayFile } from '../../../src/sim/index';
import { paintedHealthBarLiftOver } from '../../../src/scenes/level/bodies';
import { ELITE_FORMS, bodyLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel, shareOf } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { ANY, frameInfo, lookFor, register, unregister } from '../../../src/world/index';
import { bodyLines } from '../../../src/world/bodies/index';
import { installField } from '../../../src/world/marks/index';
import { drop, hold } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';
import { copy, recorder, windowPx } from './run';
import type { Pic } from './run';

/** The limit of the test that rides the real loop, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const RIDE_MS = 240_000;
/** The stored ride: land 1's first level, no pick of the rider's. Its elites: the Ironclad Captain, then an elite of the land's roster. */
const RIDE = 'replays/la1-1-none-seed-0.json';
/** The window a ride of each cap row is drawn into (config/showcase.json). */
const WINDOW_OF: Record<string, string> = { computer: 'wide', ipad: 'ipad', phone: 'phoneUpright' };
/** Two lengths are one where they part by less than this share of a L: the sums' own rounding, no length of the game. */
const SAME = 1e-9;
/** The steps an elite is watched walking before the ride may stop: a second of the rules. */
const WALKED = ticksOf(1);

const PACKS = ['la1', 'common'].map((name) => JSON.parse(readFileSync(`public/assets/${name}/pack.json`, 'utf8')) as PackJson);

/** The highest and the lowest the pictures of a painter reach on the ground (y runs down), each frame turned about its anchor. */
function reach(pictures: readonly Pic[]): { top: number; low: number } {
  let top = Infinity, low = -Infinity;
  for (const p of pictures) {
    const ax = p.ax ?? 0.5, ay = p.ay ?? 0.5, sx = Math.abs(p.sx), sy = Math.abs(p.sy);
    const left = -sx * (p.sx < 0 ? 1 - ax : ax), up = -sy * (p.sy < 0 ? 1 - ay : ay);
    for (const lx of [left, left + sx]) for (const ly of [up, up + sy]) {
      const y = p.y + lx * Math.sin(p.rot) + ly * Math.cos(p.rot);
      top = Math.min(top, y);
      low = Math.max(low, y);
    }
  }
  return { top, low };
}

/** What a painter lays of an item at the moment and the pixel of a picture. */
function laid(item: DrawItem, now: number, pixelL: number): { top: number; low: number; pictures: number } {
  const rec = recorder();
  layItem(item, Object.assign(rec.sink, { now, pixelL }));
  return { ...reach(rec.pictures), pictures: rec.pictures.length };
}

/** One step of one elite: how far over his feet the bar's middle is, how far the mark's lower edge is over his body as drawn, and the picture's pixel. */
interface Seen { lift: number; over: number; half: number; pixelL: number; walks: boolean }
interface Elite { form: string; look: string; radius: number; steps: Seen[]; acts: Set<string> }

describe('the small health bar over a painted body', () => {
  beforeAll(() => {
    for (const p of PACKS) hold(p);
    for (const l of bodyLines()) register('enemy', l.look, l.form, l.painter(frameInfo));
    expect(installField()).toBe(true);
  }, RIDE_MS);
  afterAll(() => {
    for (const l of bodyLines()) unregister('enemy', l.look, l.form);
    unregister('number', ANY, ANY);
    unregister('health', ANY, ANY);
    for (const p of PACKS) drop(p);
  });

  it('on the stored ride of land 1: an elite\'s bar is never on his body as drawn, sits its own gap over him at the top of his stride, holds still while he walks, and is moved by nothing but a body drawn higher', () => {
    const file = JSON.parse(readFileSync(RIDE, 'utf8')) as ReplayFile;
    const sim = createSim(file.start, file.seed, file.capRow, buildModules());
    const byTick = new Map<number, ReplayFile['inputs']>();
    for (const input of file.inputs) {
      const list = byTick.get(input.tick);
      if (list) list.push(input);
      else byTick.set(input.tick, [input]);
    }
    const win = windowPx(WINDOW_OF[file.capRow]!);
    const model = new SceneModel();
    model.setScreen(win.width, win.height);
    const elites = new Map<number, Elite>();
    /** The ride may stop: an elite of every form with a bar has walked a second under it, and one has told, struck and recovered. */
    const enough = (): boolean => {
      const all = [...elites.values()];
      const walked = (form: string): boolean => all.some((e) => e.form === form && e.steps.filter((s) => s.walks).length >= WALKED);
      return ELITE_FORMS.every(walked) && all.some((e) => ['tell', 'strike', 'recover'].every((state) => e.acts.has(state)));
    };
    // The loop is bound by the ride's own length.
    for (let n = 0; n < file.steps && !enough(); n++) {
      const report = sim.step(byTick.get(sim.state.run.gateTick) ?? []);
      model.tick(sim.state, report.events);
      const living = sim.state.enemies.filter((e) => !e.gone && ELITE_FORMS.includes(e.form));
      if (living.length === 0) continue;
      const list = copy(model.list(sim.state, 0));
      const cam = model.camera;
      const pixelL = 1 / Math.max(win.width / cam.w, win.height / cam.h);
      const now = sim.state.clock.tick + shareOf(sim.state, 0);
      for (const e of living) {
        const bar = list.find((o) => o.kind === 'health' && o.id === e.id);
        const body = list.find((o) => o.kind === 'enemy' && o.id === e.id && o.windPart !== true);
        if (!bar || !body) continue;
        const look = bodyLook(e.body).id;
        // The test bites: the body and the mark are the painters', not stand-ins.
        expect(lookFor('enemy', look, e.form), look).not.toBeNull();
        const drawn = laid(body, now, pixelL);
        const mark = laid(bar, now, pixelL);
        expect(drawn.pictures, `${look}, step ${n}: the body lays pictures`).toBeGreaterThan(0);
        expect(mark.pictures, `${look}, step ${n}: the mark lays pictures`).toBeGreaterThan(0);
        let elite = elites.get(e.id);
        if (!elite) { elite = { form: e.form, look, radius: e.radius, steps: [], acts: new Set() }; elites.set(e.id, elite); }
        const act = e.act ? e.act.state : '';
        elite.acts.add(act);
        // y runs down: the mark's lower edge is over the body's top by the body's top less the edge.
        elite.steps.push({ lift: body.y - bar.y, over: drawn.top - mark.low, half: mark.low - bar.y, pixelL, walks: act === '' || act === 'move' });
      }
    }
    expect(enough(), 'the ride holds an elite of every form walking under a bar, and one that tells, strikes and recovers').toBe(true);
    const said: string[] = [];
    for (const elite of elites.values()) {
      const name = `${elite.look} (${elite.form})`;
      const half = elite.steps[0]!.half;
      // The mark's own gap: its lower edge over the top it is lifted over (bodies.ts, paintedHealthBarLiftOver, and the painted mark's half height).
      const gap = paintedHealthBarLiftOver(0, elite.radius) - half;
      expect(gap, name).toBeGreaterThan(0);
      const walking = elite.steps.filter((s) => s.walks);
      for (const s of elite.steps) {
        expect(s.half, name).toBeCloseTo(half, 9);
        // Never on his body as drawn: the cure of BUILD-37 stands.
        expect(s.over, name).toBeGreaterThan(gap - SAME);
        // A few pixels of the window: more than one, less than the mark is tall.
        expect(gap / s.pixelL, name).toBeGreaterThan(1);
        expect(gap, name).toBeLessThan(half * 2);
      }
      if (walking.length < WALKED) continue;
      // RED before this row: he walked most of a body under his bar. At the top of his stride the mark is its gap over him.
      expect(Math.min(...walking.map((s) => s.over)), `${name}: the least the mark stands over him as he walks`).toBeCloseTo(gap, 6);
      // It holds still: among the pictures of one pixel (one view) the bar is at its rest, or right over a body drawn higher.
      const views = new Map<number, Seen[]>();
      for (const s of elite.steps) views.set(s.pixelL, [...(views.get(s.pixelL) ?? []), s]);
      const most = [...views.values()].reduce((a, b) => (b.length > a.length ? b : a));
      expect(most.filter((s) => s.walks).length, `${name}: steps walked at one view`).toBeGreaterThan(1);
      let pushed = 0;
      for (const steps of views.values()) {
        const rest = Math.min(...steps.map((s) => s.lift));
        for (const s of steps) {
          if (s.lift - rest <= SAME) continue;
          pushed++;
          expect(s.over, `${name}: a bar off its rest is right over the body that pushed it`).toBeCloseTo(gap, 6);
        }
      }
      if (process.env['BAR_SAY']) {
        const px = (l: number, s: Seen): string => (l / s.pixelL).toFixed(1);
        const far = walking.reduce((a, b) => (b.over > a.over ? b : a)), near = walking.reduce((a, b) => (b.over < a.over ? b : a));
        said.push(`${name}: radius ${elite.radius} L, ${elite.steps.length} steps (${walking.length} walking, acts ${[...elite.acts].join('/')}), ${views.size} views; gap ${gap.toFixed(3)} L; walking the mark stands ${px(near.over, near)} to ${px(far.over, far)} px over him; pushed off its rest on ${pushed} steps`);
      }
    }
    if (said.length > 0) console.log(said.join('\n'));
  }, RIDE_MS);
});
