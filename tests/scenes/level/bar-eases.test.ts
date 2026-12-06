// THE SMALL HEALTH BAR'S LIFT OVER A RAISED POSE: NONE FOR A SHORT POSE, EASED FOR A LONG ONE (the lead's
// ruling of Dec 6, 2026, 4:21 AM MT, on the clip of the Ironclad Captain's strike, out/work/scene/bar/:
// "a lift that lasts a tenth of a second is a twitch at the very instant the eye should be on the weapon; the
// tip over the bar for six frames is no fault. So: (a) NO LIFT for a pose that stands fewer than 20 steps:
// the bar keeps its place and is drawn over the weapon. (b) A lift for a pose of 20 steps or more is kept
// (the Ogre's raised club was the fault it cures), and it EASES: up over 8 steps, down over 8 steps, never in
// one step; the frozen body's lift the same. (c) ... draw only, no step of the game moved").
// RED before this row: the bar stood its gap over him in the very picture he was drawn up to it, so the
// Captain's bar leapt for the six steps of his strike and fell back in one.
// HELD HERE:
//  1. On the demo state, with the real painter of one elite drawing him HIGHER for a count of steps the test
//     chooses (the body's own painter asked with his item laid higher: every picture and the scene's measure
//     see the same body): a raise one step short of the ruling's count moves the bar at no step; a raise of
//     the count and more lifts it by an eighth more a step, holds it clear of him in the middle, and lets it
//     down by an eighth a step, back at its rest on the step the raise ends. The same of a HOLD of the rules
//     (Enemy.stunUntil) in which he is drawn higher, by the hold's own length. At the window itself, by name,
//     and at the data's `field_zoom_start`: the same in L at both, within a device pixel (the rule reads
//     the picture's pixel only through the painter).
//  2. On the stored ride of land 1 with the real painters and packs: a bar leaves its rest for no spell
//     shorter than the ruling's count; within a spell it never moves more in one step than the ease allows;
//     and where he is drawn up to its rest for the count or more within one state of his card, not held, the
//     bar stands clear of him in the middle of it. The ride is made again at the view it was recorded at
//     (stored-ride.ts): not about the view.
// No count and no length is typed: the two counts are the scene's own names of the ruling (kinds.ts), every
// length is read from what the painters lay.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import { paintedHealthBarLiftOver, paintedHealthBarRim } from '../../../src/scenes/level/bodies';
import { BAR_LIFT_EASE_STEPS, BAR_LIFT_POSE_STEPS, ELITE_FORMS, FLAG, bodyLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SceneModel, shareOf } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { ANY, frameInfo, lookFor, register, unregister } from '../../../src/world/index';
import { bodyLines } from '../../../src/world/bodies/index';
import { installField } from '../../../src/world/marks/index';
import { drop, hold } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder, windowPx } from './run';
import type { Pic } from './run';
import { storedRide } from './stored-ride';

/** The limit of the test that rides the real loop, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const RIDE_MS = 240_000;
/** The limit of a test that reads the packs and lays the demo state, in milliseconds (the same rule). */
const TEST_MS = 60_000;
/** The stored ride: land 1's first level, no pick of the rider's. Its elites: the Ironclad Captain, then an elite of the land's roster. */
const RIDE = 'replays/la1-1-none-seed-0.json';
/** The window a ride of each cap row is drawn into (config/showcase.json). */
const WINDOW_OF: Record<string, string> = { computer: 'wide', ipad: 'ipad', phone: 'phoneUpright' };
/** Two lengths are one where they part by less than this share of a L: the sums' own rounding, no length of the game. */
const SAME = 1e-9;
/** The ruling's two counts, by the scene's own names. */
const POSE = BAR_LIFT_POSE_STEPS;
const EASE = BAR_LIFT_EASE_STEPS;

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

/**
 * One step of one elite, every length in L: how far over his feet the bar's middle is; how far over his feet
 * he is drawn in that picture; the mark's half height; whether the rules hold him (a stun, a Freeze); the
 * state of his card.
 */
interface Seen { lift: number; top: number; half: number; held: boolean; act: string; tick: number }

/** The steps of `steps` from `from` on that follow one another tick by tick while `is` holds: the index after the last. */
function runEnd(steps: readonly Seen[], from: number, is: (s: Seen) => boolean): number {
  let to = from;
  // Bound: the steps themselves.
  while (to < steps.length && is(steps[to]!) && (to === from || steps[to]!.tick === steps[to - 1]!.tick + 1)) to++;
  return to;
}

describe('the small health bar\'s lift over a raised pose', () => {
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

  it('on the demo state, at the window itself and at the data\'s closer start: a raise one step short of the ruling\'s count moves the bar at no step; a raise of the count is eased up an eighth a step, stands clear of him in its middle, and is eased down to its rest', () => {
    const name = PHASE_1_WINDOWS[0];
    const win = windowPx(name);
    /** The rises of the long raise, step by step, in L: one list a view; and the longest device pixel of the pictures read. */
    const shares: number[][] = [];
    let pixel = 0;
    // The window itself, by name, and the view the data starts a ride at.
    for (const zoom of [ZOOM_NONE, settingNumber('field_zoom_start')]) {
      // A raise of his own (no card, not held), and a hold of the rules in which he is drawn higher (the ice of a Freeze): each short and long.
      for (const [long, held] of [[false, false], [true, false], [false, true], [true, true]] as const) {
        const dev = demoScene(aspectOf(name), undefined, zoom);
        expect(dev.state.view.zoom).toBe(zoom);
        const elite = dev.state.enemies.find((e) => !e.gone && ELITE_FORMS.includes(e.form))!;
        expect(elite).toBeDefined();
        // He does nothing of a card and nothing holds him: his raise is the test's alone.
        delete elite.act;
        elite.stunUntil = dev.state.clock.tick;
        const look = bodyLook(elite.body).id;
        const real = lookFor('enemy', look, elite.form)!;
        expect(real).not.toBeNull();
        const where = `view ${zoom}, ${look}, ${held ? 'a hold' : 'a raise'} of ${long ? 'the count' : 'one step under the count'}`;
        // The raise: his own radius higher, from a step after the bed's rest has been read, for `count` steps.
        const count = long ? POSE : POSE - 1;
        const from = dev.state.clock.tick + POSE + EASE;
        const until = from + count;
        const raised = (now: number): boolean => now >= from && now < until;
        try {
          register('enemy', look, elite.form, (item, sink) => {
            // Held: he is drawn higher by the hold's own bit of his item, at whatever moment he is asked.
            if (item.id !== elite.id || !(held ? (item.flags & FLAG.stunned) !== 0 : raised(sink.now ?? NaN))) real(item, sink);
            else real({ ...item, y: item.y - elite.radius }, sink);
          });
          const model = new SceneModel();
          model.setScreen(win.width, win.height);
          model.tick(dev.state, dev.events);
          const steps: Seen[] = [];
          // Bound: the raise and the same count of steps before and after it.
          for (let t = dev.state.clock.tick; t < until + POSE + EASE; t++) {
            const list = copy(model.list(dev.state, 0));
            const cam = model.camera;
            const pixelL = 1 / Math.max(win.width / cam.w, win.height / cam.h);
            pixel = Math.max(pixel, pixelL);
            const now = dev.state.clock.tick + shareOf(dev.state, 0);
            const bar = list.find((o) => o.kind === 'health' && o.id === elite.id)!;
            const body = list.find((o) => o.kind === 'enemy' && o.id === elite.id && o.windPart !== true)!;
            expect(bar, where).toBeDefined();
            expect(body, where).toBeDefined();
            const drawn = laid(body, now, pixelL);
            const mark = laid(bar, now, pixelL);
            expect(drawn.pictures, where).toBeGreaterThan(0);
            expect(mark.pictures, where).toBeGreaterThan(0);
            steps.push({ lift: body.y - bar.y, top: body.y - drawn.top, half: mark.low - bar.y, held: false, act: '', tick: dev.state.clock.tick });
            dev.state.clock.tick++;
            // The hold is laid on its first tick, with the rules' own end of it.
            if (held && dev.state.clock.tick === from) elite.stunUntil = until;
            model.tick(dev.state, []);
          }
          const rest = steps[0]!.lift;
          const rim = paintedHealthBarRim(elite.radius);
          const at = (tick: number): Seen => steps.find((s) => s.tick === tick)!;
          // The test bites: raised, he is drawn up to the bar's rest; before and after he is clear under it.
          for (const s of steps) {
            const clear = rest - s.half - s.top;
            if (raised(s.tick)) expect(clear, `${where}, tick ${s.tick}: raised, he reaches the bar's rest`).toBeLessThan(rim);
            else {
              expect(clear, `${where}, tick ${s.tick}: not raised, he is clear under the bar`).toBeGreaterThan(rim - SAME);
              // Outside the raise the bar is at its rest: nothing rises before it, nothing is left after it.
              expect(s.lift, `${where}, tick ${s.tick}: the bar at its rest outside the raise`).toBeCloseTo(rest, 9);
            }
          }
          if (!long) {
            // (a) A pose that stands fewer steps than the count: the bar keeps its place, at every step.
            for (const s of steps) expect(s.lift, `${where}, tick ${s.tick}: the bar keeps its place`).toBeCloseTo(rest, 9);
            continue;
          }
          // (b) The count or more: what the bar must rise to stand its gap over him as drawn, the least and the most over the raise.
          const needs = steps.filter((s) => raised(s.tick)).map((s) => paintedHealthBarLiftOver(s.top, elite.radius) - rest);
          const least = Math.min(...needs), most = Math.max(...needs);
          expect(least, where).toBeGreaterThan(0);
          const rises: number[] = [];
          for (let k = 1; k <= count; k++) {
            const s = at(from + k - 1);
            const rise = s.lift - rest;
            // Up an eighth a step from the raise's first step, down an eighth a step to its last, whole between.
            const share = Math.min(1, k / EASE, (count - k + 1) / EASE);
            expect(rise, `${where}, step ${k} of the raise: no less than its share ${share} of the least lift`).toBeGreaterThan(share * least - SAME);
            expect(rise, `${where}, step ${k} of the raise: no more than its share ${share} of the most lift`).toBeLessThan(share * most + SAME);
            // In the middle the bar is clear of him as drawn, by the mark's own rim or more: the cure of BUILD-37 stands.
            if (share === 1) expect(s.lift - s.half - s.top, `${where}, step ${k} of the raise: clear of him`).toBeGreaterThan(rim - SAME);
            rises.push(rise);
          }
          shares.push(rises);
        } finally {
          register('enemy', look, elite.form, real);
        }
      }
    }
    // One length of the ground at both views, step by step, within a device pixel of the picture (his painter lays him by the picture's pixel).
    // Two long cases a view (the raise, the hold), in one order.
    const half = shares.length / 2;
    expect(half).toBeGreaterThan(1);
    shares.slice(0, half).forEach((first, c) => {
      const second = shares[half + c]!;
      expect(second.length).toBe(first.length);
      first.forEach((share, k) => expect(Math.abs(second[k]! - share), `case ${c}, step ${k + 1} of the raise`).toBeLessThan(pixel));
    });
  }, TEST_MS);

  it('on the stored ride of land 1: an elite\'s bar leaves its rest for no spell shorter than the ruling\'s count, never moves more in a step than the ease allows, and stands clear of a pose that reaches it for the count or more', () => {
    // Not about the view: the stored ride is made again at the view it was recorded at, read from the ride itself (stored-ride.ts).
    const { file, sim, inputsAt } = storedRide(RIDE);
    const win = windowPx(WINDOW_OF[file.capRow]!);
    const model = new SceneModel();
    model.setScreen(win.width, win.height);
    interface Elite { look: string; form: string; radius: number; steps: Seen[] }
    const elites = new Map<number, Elite>();
    /** A whole pose of fewer steps than the count, and one of the count or more, were seen: the ride may stop. */
    let short = 0, long = 0;
    /** The poses of an elite: the runs of steps he is drawn up to his bar's rest in, within one state of his card and not held, with a step of his before and after. */
    const poses = (elite: Elite): { from: number; to: number }[] => {
      const rest = Math.min(...elite.steps.map((s) => s.lift));
      const rim = paintedHealthBarRim(elite.radius);
      const up = (s: Seen): boolean => rest - s.half - s.top < rim;
      const out: { from: number; to: number }[] = [];
      // Bound: the elite's steps.
      for (let i = 0; i < elite.steps.length; i++) {
        if (!up(elite.steps[i]!)) continue;
        const to = runEnd(elite.steps, i, up);
        const run = elite.steps.slice(i, to);
        const whole = i > 0 && to < elite.steps.length && elite.steps[i - 1]!.tick + 1 === run[0]!.tick && elite.steps[to]!.tick === run[run.length - 1]!.tick + 1;
        if (whole && run.every((s) => !s.held && s.act === run[0]!.act)) out.push({ from: i, to });
        i = to - 1;
      }
      return out;
    };
    const count = (): void => {
      short = 0;
      long = 0;
      for (const elite of elites.values()) for (const p of poses(elite)) if (p.to - p.from < POSE) short++; else long++;
    };
    // The loop is bound by the ride's own length.
    for (let n = 0; n < file.steps && (short === 0 || long === 0); n++) {
      const before = sim.state.clock.tick;
      const report = sim.step(inputsAt(sim.state.run.gateTick));
      model.tick(sim.state, report.events);
      // A step the world stood at (a hand, a chest, a pause) is no step of a pose: the picture is the one before.
      if (sim.state.clock.tick === before) continue;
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
        let elite = elites.get(e.id);
        if (!elite) { elite = { look, form: e.form, radius: e.radius, steps: [] }; elites.set(e.id, elite); }
        elite.steps.push({ lift: body.y - bar.y, top: body.y - drawn.top, half: mark.low - bar.y, held: e.stunUntil > sim.state.clock.tick, act: e.act ? e.act.state : '', tick: sim.state.clock.tick });
      }
      // Counted a second of the rules apart: the poses are read whole at the end.
      if (n % (POSE * EASE) === 0) count();
    }
    count();
    expect(short, 'the ride holds a whole pose shorter than the count that reaches the bar\'s rest').toBeGreaterThan(0);
    expect(long, 'the ride holds a whole pose of the count or more that reaches the bar\'s rest').toBeGreaterThan(0);
    const said: string[] = [];
    for (const elite of elites.values()) {
      const name = `${elite.look} (${elite.form})`;
      const steps = elite.steps;
      const rest = Math.min(...steps.map((s) => s.lift));
      const rim = paintedHealthBarRim(elite.radius);
      const off = (s: Seen): boolean => s.lift - rest > SAME;
      const next = (i: number): boolean => i + 1 < steps.length && steps[i + 1]!.tick === steps[i]!.tick + 1;
      // (a) A pose shorter than the count: the bar keeps its place through all of it.
      for (const p of poses(elite)) {
        const run = steps.slice(p.from, p.to);
        if (run.length < POSE) {
          for (const s of run) expect(s.lift - rest, `${name}, tick ${s.tick}: a pose of ${run.length} steps moved the bar`).toBeLessThan(SAME);
        } else {
          // (b) The count or more: clear of him as drawn, an ease from both its ends.
          run.forEach((s, k) => {
            if (k + 1 >= EASE && run.length - k >= EASE) expect(s.lift - s.half - s.top, `${name}, tick ${s.tick}: step ${k + 1} of a pose of ${run.length} steps, the bar clear of him`).toBeGreaterThan(rim - SAME);
          });
        }
      }
      // The spells the bar is off its rest, each with a step of his before and after it.
      let spells = 0, shortest = Infinity;
      for (let i = 0; i < steps.length; i++) {
        if (!off(steps[i]!)) continue;
        const to = runEnd(steps, i, off);
        const whole = i > 0 && to < steps.length && steps[i - 1]!.tick + 1 === steps[i]!.tick && steps[to]!.tick === steps[to - 1]!.tick + 1;
        if (whole) {
          spells++;
          shortest = Math.min(shortest, to - i);
          // No twitch: a bar that leaves its rest stays off it for the count or more.
          expect(to - i, `${name}, ticks ${steps[i]!.tick} to ${steps[to - 1]!.tick}: the bar left its rest for fewer steps than the count`).toBeGreaterThanOrEqual(POSE);
        }
        i = to - 1;
      }
      // Never in one step: from a step to the next the bar moves no more than an ease's share of the most it
      // must rise for him about then (his top as drawn within the count of steps on either side), up and down
      // together: twice an eighth.
      for (let i = 0; i < steps.length; i++) {
        if (!next(i)) continue;
        const moved = Math.abs(steps[i + 1]!.lift - steps[i]!.lift);
        if (moved <= SAME) continue;
        let most = 0;
        // Bound: the count of steps on either side.
        for (let j = Math.max(0, i - POSE); j <= Math.min(steps.length - 1, i + 1 + POSE); j++) most = Math.max(most, paintedHealthBarLiftOver(steps[j]!.top, elite.radius) - rest);
        expect(moved, `${name}, tick ${steps[i]!.tick} to the next: the bar moved ${moved} L in one step, the most lift about it ${most} L`).toBeLessThan((most * 2) / EASE + SAME);
      }
      if (process.env['BAR_SAY']) said.push(`${name}: ${steps.length} steps, ${poses(elite).length} whole poses at the bar's rest (${poses(elite).filter((p) => p.to - p.from < POSE).length} short), ${spells} whole spells off the rest, the shortest ${shortest} steps`);
    }
    if (said.length > 0) console.log(said.join('\n'));
  }, RIDE_MS);
});
