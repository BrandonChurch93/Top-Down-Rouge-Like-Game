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
//  2. On two stored rides of land 1 with the real painters and packs, EACH TO ITS END: a bar leaves its rest
//     for no spell shorter than the ruling's count; within a spell it never moves more in one step than the
//     ease allows; and where his pose reaches its rest for the count or more within one state of his card,
//     not held, the bar stands clear of him as drawn in the middle of it. The rides are made again at the
//     view they were recorded at (stored-ride.ts): not about the view.
//     A POSE IS READ WITH THE HIT OFF HIS ITEM (found Dec 6, 2026, 6:30 AM MT, on the four stored rides: the
//     Captain's raised tell stands a hair over the bar's edge, a hit's recoil draws him under it for some
//     steps, and the rule, asking his painter WITH the hit, saw the pose it had foreseen end unforeseen: the
//     bar fell 10 to 16 px in ONE step in 22 of 35 raised tells, the twitch the ruling forbids). The first
//     ride takes no pick (one weapon); the second takes every pick, its weapons strike him through his
//     tells, and the test says so of itself (it bites only where a hit landed on an elite inside a pose of
//     the count or more). RED before the cure on both rides (the first at tick 8587, the second at 6181):
//     this clause used to stop at the first short and long pose of the first ride and never met a hit.
//     EVERY BODY WHOSE BAR LIFTS is held by it, not the Captain alone (the lead's word of 6:30 AM MT): every
//     body of a form with health that the list lays a small bar over, on both rides, whatever its form.
// No count and no length is typed: the two counts are the scene's own names of the ruling (kinds.ts), every
// length is read from what the painters lay.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import { paintedHealthBarLiftOver, paintedHealthBarRim } from '../../../src/scenes/level/bodies';
import { BAR_LIFT_EASE_STEPS, BAR_LIFT_POSE_STEPS, ELITE_FORMS, FLAG, FORMS_WITH_HEALTH, bodyLook } from '../../../src/scenes/level/kinds';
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
/** The stored ride of the same level with every pick taken: its weapons strike the Captain through his raised tells. */
const RIDE_STRUCK = 'replays/la1-1-all-seed-0.json';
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
 * state of his card; `pose`: how far over his feet his pose reaches there, the same picture with the hit off
 * his item (no recoil); `hit`: whether a hit landed on him at this tick.
 */
interface Seen { lift: number; top: number; half: number; held: boolean; act: string; tick: number; pose: number; hit: boolean }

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

  it("the ruling's two counts are the data's own, read by their names (kit/addenda/039: `bar_lift_pose_steps`, `bar_lift_ease_steps`)", () => {
    expect(POSE).toBe(settingNumber('bar_lift_pose_steps'));
    expect(EASE).toBe(settingNumber('bar_lift_ease_steps'));
    expect(Number.isInteger(POSE) && Number.isInteger(EASE) && EASE > 0 && POSE >= EASE).toBe(true);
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
            steps.push({ lift: body.y - bar.y, top: body.y - drawn.top, half: mark.low - bar.y, held: false, act: '', tick: dev.state.clock.tick, pose: body.y - drawn.top, hit: false });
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

  // THE CASE OF A STORED RIDE. Its body stands UNTURNED in a named function, so that the case of one ride can be
  // flagged below: no expect of it is weakened and none is taken out.
  const barOnStoredRide = (ride: string, struck: boolean): void => {
    // Not about the view: the stored ride is made again at the view it was recorded at, read from the ride itself (stored-ride.ts).
    const { file, sim, inputsAt } = storedRide(ride);
    const win = windowPx(WINDOW_OF[file.capRow]!);
    const model = new SceneModel();
    model.setScreen(win.width, win.height);
    interface Elite { look: string; form: string; radius: number; steps: Seen[] }
    const elites = new Map<number, Elite>();
    /** The whole poses of fewer steps than the count, and those of the count or more; the hits that landed inside one of the latter. */
    let short = 0, long = 0, hits = 0;
    /** The poses of an elite: the runs of steps his pose (the hit off his item) reaches his bar's rest in, within one state of his card and not held, with a step of his before and after. */
    const poses = (elite: Elite): { from: number; to: number }[] => {
      const rest = Math.min(...elite.steps.map((s) => s.lift));
      const rim = paintedHealthBarRim(elite.radius);
      const up = (s: Seen): boolean => rest - s.half - s.pose < rim;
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
      hits = 0;
      for (const elite of elites.values()) for (const p of poses(elite)) {
        if (p.to - p.from < POSE) short++;
        else {
          long++;
          hits += elite.steps.slice(p.from, p.to).filter((s) => s.hit).length;
        }
      }
    };
    // The loop is bound by the ride's own length.
    for (let n = 0; n < file.steps; n++) {
      const before = sim.state.clock.tick;
      const report = sim.step(inputsAt(sim.state.run.gateTick));
      model.tick(sim.state, report.events);
      // A step the world stood at (a hand, a chest, a pause) is no step of a pose: the picture is the one before.
      if (sim.state.clock.tick === before) continue;
      // Every body of a form that bears health: each the list lays a small bar over is followed (a body whose
      // health the bar at the top shows bears none, bar-top.test.ts, and is passed by below).
      const living = sim.state.enemies.filter((e) => !e.gone && FORMS_WITH_HEALTH.includes(e.form));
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
        // His pose: the same picture with the hit off his item (a hit's recoil is no pose of his card).
        const pose = laid({ ...body, hitAt: undefined }, now, pixelL);
        elite.steps.push({ lift: body.y - bar.y, top: body.y - drawn.top, half: mark.low - bar.y, held: e.stunUntil > sim.state.clock.tick, act: e.act ? e.act.state : '', tick: sim.state.clock.tick, pose: body.y - pose.top, hit: body.hitAt === sim.state.clock.tick });
      }
    }
    count();
    expect(short, 'the ride holds a whole pose shorter than the count that reaches the bar\'s rest').toBeGreaterThan(0);
    expect(long, 'the ride holds a whole pose of the count or more that reaches the bar\'s rest').toBeGreaterThan(0);
    // The second ride bites: a hit landed on an elite inside a pose of the count or more.
    if (struck) expect(hits, 'the ride holds a hit that landed inside a pose of the count or more').toBeGreaterThan(0);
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
        for (let j = Math.max(0, i - POSE); j <= Math.min(steps.length - 1, i + 1 + POSE); j++) most = Math.max(most, paintedHealthBarLiftOver(Math.max(steps[j]!.top, steps[j]!.pose), elite.radius) - rest);
        expect(moved, `${name}, tick ${steps[i]!.tick} to the next: the bar moved ${moved} L in one step, the most lift about it ${most} L`).toBeLessThan((most * 2) / EASE + SAME);
      }
      if (process.env['BAR_SAY']) said.push(`${ride}, ${name}: ${steps.length} steps, ${poses(elite).length} whole poses at the bar's rest (${poses(elite).filter((p) => p.to - p.from < POSE).length} short), ${spells} whole spells off the rest, the shortest ${shortest} steps`);
    }
    if (said.length > 0) console.log(said.join('\n'));
  };
  it.each([[RIDE, false]] as const)('on the stored ride %s of land 1, to its end: an elite\'s bar leaves its rest for no spell shorter than the ruling\'s count, never moves more in a step than the ease allows, and stands clear of a pose that reaches it for the count or more (a hit lands inside such a pose: %s)', (ride, struck) => barOnStoredRide(ride, struck), RIDE_MS);
  // THE FLAG (the lead's lb287 of Dec 14, 2026, 4:42 AM MT: FLAGGED, NOT BENT, as the third red of the renewal;
  // row O3885 of the mappers' list). On the road of the tenth the capture's builder stored replays/ anew once
  // (648f2ac6), and a ride stored anew under the name it had is another ride: the ride of RIDE_STRUCK made on the
  // rules and the data of the cut holds no hit on an elite inside a pose of the count or more, so the one expect
  // "the ride holds a hit that landed inside a pose of the count or more" finds 0. THE GAME DOES NOT LACK THE
  // THING, by one src and two rides: this same case is green on the ride of the old bytes (sha256 9fb5f06d) at
  // the tip of the cut 1abebc64, whose src is the src of this head (the control of lb287 (1), on the landing
  // builder's seat, Dec 14, 2026, 4:43:54 to 4:45:01 AM MT, exit 0, 4 passed and 1 skipped: STATED to this file
  // by the sandbox prober). The case of the ride RIDE asks no hit by its own word and shows nothing of it.
  // THE LOSS, named (the lead's lb288 (2) of Dec 14, 2026, 4:47 AM MT): until the cure NO stored ride holds that
  // ask; what else holds the bar at such a hit is not read and is claimed by no one. And an expected fail is
  // content with any red and ends at its first: on this ride a red of an expect BEFORE that one (the painters'
  // look found, the two counts of poses the ride must hold) would pass unseen, and the asks of the bar itself
  // BEHIND it are not reached; all of them stand on the ride RIDE alone while the flag stands. THE CURE is not
  // on the road of the tenth: the pick of the ride for that ask made anew on the landed main, by the rule of
  // its picks, so that the ride holds such a hit, and this flag lifted in that same head. The flag turns red
  // by itself the day this body passes again.
  it.fails('EXPECTED FAIL (lb287 of the lead, Dec 14, 2026, 4:42 AM MT, row O3885: at the renewal of the rides on the road of the tenth this ride was stored anew under the name it had, and the ride stored anew holds no hit on an elite inside a pose of the count or more; the pick of the ride for that ask is made anew on the landed main): on the stored ride replays/la1-1-all-seed-0.json of land 1, to its end: an elite\'s bar leaves its rest for no spell shorter than the ruling\'s count, never moves more in a step than the ease allows, and stands clear of a pose that reaches it for the count or more (a hit lands inside such a pose: true)', () => barOnStoredRide(RIDE_STRUCK, true), RIDE_MS);

  // A MEASURE, with BAR_SAY alone (the lead's order of Dec 6, 2026, 4:58 AM MT: "one strip of the Captain's
  // bar step by step through one long pose and one short pose at true size, and the held body met on a real
  // ride or said plainly not met"): every stored ride of replays/ to its end, each at the view it was
  // recorded at; of every elite, the runs of steps he is drawn up to his bar's rest in (by the state of his
  // card, held or not) with the most the bar is off its rest in each, and the steps the rules hold him. What
  // is met is written to out/work/scene/bar/ride-poses.json for tests/scenes/level/dev/bar-strip.py; nothing is held here but
  // that the measure saw an elite.
  it.skipIf(!process.env['BAR_SAY'])('a measure: the poses at the bar\'s rest and the held steps of every elite on every stored ride', () => {
    const out: Record<string, unknown>[] = [];
    let seen = 0, heldSteps = 0;
    for (const name of readdirSync('replays').filter((f) => f.endsWith('.json')).sort()) {
      const { file, sim, inputsAt, view } = storedRide(`replays/${name}`);
      const window = WINDOW_OF[file.capRow]!;
      const win = windowPx(window);
      const model = new SceneModel();
      model.setScreen(win.width, win.height);
      interface Step extends Seen { step: number; px: number; py: number; pxPerL: number; card: string }
      const elites = new Map<number, { look: string; form: string; radius: number; steps: Step[] }>();
      // The loop is bound by the ride's own length.
      for (let n = 0; n < file.steps; n++) {
        const before = sim.state.clock.tick;
        const report = sim.step(inputsAt(sim.state.run.gateTick));
        model.tick(sim.state, report.events);
        if (sim.state.clock.tick === before) continue;
        const living = sim.state.enemies.filter((e) => !e.gone && ELITE_FORMS.includes(e.form));
        if (living.length === 0) continue;
        const list = copy(model.list(sim.state, 0));
        const cam = model.camera;
        const pxPerL = Math.max(win.width / cam.w, win.height / cam.h);
        const now = sim.state.clock.tick + shareOf(sim.state, 0);
        for (const e of living) {
          const bar = list.find((o) => o.kind === 'health' && o.id === e.id);
          const body = list.find((o) => o.kind === 'enemy' && o.id === e.id && o.windPart !== true);
          if (!bar || !body) continue;
          const look = bodyLook(e.body).id;
          if (!lookFor('enemy', look, e.form)) continue;
          const drawn = laid(body, now, 1 / pxPerL);
          const mark = laid(bar, now, 1 / pxPerL);
          let elite = elites.get(e.id);
          if (!elite) { elite = { look, form: e.form, radius: e.radius, steps: [] }; elites.set(e.id, elite); }
          const held = e.stunUntil > sim.state.clock.tick;
          if (held) heldSteps++;
          elite.steps.push({ lift: body.y - bar.y, top: body.y - drawn.top, half: mark.low - bar.y, held, pose: body.y - laid({ ...body, hitAt: undefined }, now, 1 / pxPerL).top, hit: body.hitAt === sim.state.clock.tick, act: e.act ? e.act.state : '', tick: sim.state.clock.tick, step: sim.state.run.gateTick, px: (body.x - cam.x) * pxPerL + win.width / 2, py: (body.y - cam.y) * pxPerL + win.height / 2, pxPerL, card: e.act ? e.act.card : '' });
        }
      }
      for (const [id, elite] of elites) {
        seen++;
        const steps = elite.steps;
        const rest = Math.min(...steps.map((s) => s.lift));
        const rim = paintedHealthBarRim(elite.radius);
        const up = (s: Seen): boolean => rest - s.half - s.pose < rim;
        const runs: Record<string, unknown>[] = [];
        // Bound: the elite's steps.
        for (let i = 0; i < steps.length; i++) {
          const first = steps[i]!;
          if (!up(first) && !first.held) continue;
          const same = (s: Seen): boolean => (up(s) || s.held) && s.held === first.held && s.act === first.act;
          const to = runEnd(steps, i, same);
          const run = steps.slice(i, to);
          runs.push({ from: first.tick, to: run[run.length - 1]!.tick, steps: run.length, state: first.act, card: first.card, held: first.held, drawnUp: run.filter(up).length, hits: run.filter((s) => s.hit).length, mostLiftL: Math.max(...run.map((s) => s.lift - rest)), mostLiftPx: Math.max(...run.map((s) => (s.lift - rest) * s.pxPerL)), track: run.length >= POSE || first.held || first.act !== '' || run.some((s) => s.lift - rest > SAME) ? steps.slice(Math.max(0, i - EASE), Math.min(steps.length, to + EASE)).map((s) => ({ tick: s.tick, step: s.step, px: s.px, py: s.py, pxPerL: s.pxPerL, liftPx: (s.lift - rest) * s.pxPerL, restPx: rest * s.pxPerL, up: up(s), hit: s.hit, state: s.act, held: s.held })) : undefined });
          i = to - 1;
        }
        out.push({ ride: name, view, window, width: win.width, height: win.height, id, look: elite.look, form: elite.form, radiusL: elite.radius, steps: steps.length, heldSteps: steps.filter((s) => s.held).length, runs });
        console.log(`${name} (${window}, view ${view}): ${elite.look} (${elite.form}) ${id}: ${steps.length} steps, held ${steps.filter((s) => s.held).length}; ${runs.length} runs at the bar's rest or held: ${runs.map((r) => `${String(r['from'])}+${String(r['steps'])} ${String(r['state']) || 'no act'}${r['held'] ? ' HELD' : ''} lift ${(r['mostLiftPx'] as number).toFixed(1)} px`).join('; ')}`);
      }
    }
    mkdirSync('out/work/scene/bar', { recursive: true });
    writeFileSync('out/work/scene/bar/ride-poses.json', JSON.stringify({ pose: POSE, ease: EASE, stepHz: settingNumber('sim_step_hz'), heldSteps, elites: out }, null, 1) + '\n');
    console.log(`stored rides: ${seen} elites seen, ${heldSteps} steps of an elite held by the rules`);
    expect(seen).toBeGreaterThan(0);
  }, RIDE_MS * 4);
});
