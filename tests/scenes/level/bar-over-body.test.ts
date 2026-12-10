// THE SMALL HEALTH BAR SITS RIGHT OVER THE BODY AS IT IS DRAWN (the lead's ruling of Dec 6, 2026, 12:57 AM MT,
// point 3, forwarded whole by the elites' builder at 2:10 AM MT: "The elite's bar a body's height over his
// head: a row of the scene builder for T51 (the bar sits a few pixels over the top of his drawn body at every
// view)"). SEEN by the elites' builder on his stills: the Ironclad Captain's bar lay over the hounds beside
// him and read as theirs; the Houndmaster's stood most of a body over his head.
// WHY IT STOOD THERE: the bar was lifted over the ONE top of a body, its highest over all its poses (BUILD-37,
// point 5): a blade or a whip raised in one key of one attack. He walks and stands far under that.
// WHAT IS HELD HERE, on the stored ride of land 1 with the real painters of the bodies and of the mark and the
// packs as they are committed, at every step an elite's bar is listed:
//  - while he walks and stands the mark's lower edge is over his body AS DRAWN IN THAT PICTURE, always, by
//    the width of the mark's own dark rim or more and by more than a device pixel. In a pose drawn up to it
//    the mark is lifted only where the pose stands long, and eased (the lead's ruling of Dec 6, 2026, 4:21
//    AM MT: "NO LIFT for a pose that stands fewer than 20 steps: the bar keeps its place and is drawn over
//    the weapon"; tests/scenes/level/bar-eases.test.ts holds that, and that the cure of BUILD-37 stands in
//    the middle of a long pose);
//  - while he walks and stands the mark's lower edge is, at the top of his stride, the mark's own gap over
//    him or less, and never as near as a device pixel;
//  - the bar holds still while he does nothing: every picture of his walk and his rest at one view has it at
//    one height; it leaves that height only where a pose is drawn up to it;
//  - the gap is a few pixels of the window: more than one, less than the mark is tall.
// AT EVERY VIEW (the ruling's own words; the rule reads the view, so one test more at the closer view): the
// demo state's elites in the three windows of Phase 1, at the window itself and at the data's
// `field_zoom_start`: the same gap in L at both, more than a device pixel at both, never on the body.
// ASKED ONCE: the body's painter is asked for his rest once, and once a picture after that for his top there.
// No length is typed: each is the scene's own name, read from what the painters lay, or the window's.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import { paintedHealthBarLiftOver, paintedHealthBarRim } from '../../../src/scenes/level/bodies';
import { ELITE_FORMS, bodyLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { measuresTop } from '../../../src/scenes/level/measure';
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
interface Seen { lift: number; over: number; half: number; pixelL: number; walks: boolean; step: number; tick: number }
/** `still`: the steps he walked (no act, no stun). */
interface Elite { form: string; look: string; radius: number; steps: Seen[]; acts: Set<string>; still: number }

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
    // Not about the view: the stored ride is made again at the view it was recorded at, read from the ride itself (stored-ride.ts);
    // a ride laid at another view is another ride (the taps no longer meet their screens).
    const { file, sim, inputsAt } = storedRide(RIDE);
    const win = windowPx(WINDOW_OF[file.capRow]!);
    const model = new SceneModel();
    model.setScreen(win.width, win.height);
    const elites = new Map<number, Elite>();
    /** The ride may stop: an elite of every form with a bar has walked a second under it, and one has told, struck and recovered. */
    const enough = (): boolean => {
      const all = [...elites.values()];
      // A second of his walk. The stored ride begins at the data's closer start and its view widens step by step for a
      // long while (field_zoom_rate): the bar's rest is one length of the ground at every view, so every step is read.
      const walked = (form: string): boolean => all.some((e) => e.form === form && e.still >= WALKED);
      return ELITE_FORMS.every(walked) && all.some((e) => ['tell', 'strike', 'recover'].every((state) => e.acts.has(state)));
    };
    // The loop is bound by the ride's own length.
    for (let n = 0; n < file.steps && !enough(); n++) {
      const report = sim.step(inputsAt(sim.state.run.gateTick));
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
        if (!elite) { elite = { form: e.form, look, radius: e.radius, steps: [], acts: new Set(), still: 0 }; elites.set(e.id, elite); }
        const act = e.act ? e.act.state : '';
        elite.acts.add(act);
        // y runs down: the mark's lower edge is over the body's top by the body's top less the edge.
        // He walks: no act of his card, and not held by a stun (a frozen body is a stunned one, and the ice of a
        // Freeze is drawn over him: MEASURED on this ride, the Boar Raider's bar stood 31.7 px higher over his ice).
        const walks = (act === '' || act === 'move') && e.stunUntil <= sim.state.clock.tick;
        elite.steps.push({ lift: body.y - bar.y, over: drawn.top - mark.low, half: mark.low - bar.y, pixelL, walks, step: sim.state.run.gateTick, tick: sim.state.clock.tick });
        if (walks) elite.still++;
      }
    }
    expect(enough(), 'the ride holds an elite of every form walking a second under a bar, and one that tells, strikes and recovers').toBe(true);
    const said: string[] = [];
    /** The forms whose bar was read for holding still (a second of a walk). */
    const heldStill = new Set<string>();
    for (const [id, elite] of elites) {
      const name = `${elite.look} (${elite.form})`;
      const half = elite.steps[0]!.half;
      // The mark's own gap: its lower edge over the top it is lifted over (bodies.ts, paintedHealthBarLiftOver, and the painted mark's half height).
      const gap = paintedHealthBarLiftOver(0, elite.radius) - half;
      expect(gap, name).toBeGreaterThan(0);
      const walking = elite.steps.filter((s) => s.walks);
      for (const s of elite.steps) {
        expect(s.half, name).toBeCloseTo(half, 9);
        // While he walks and stands: never on his body as drawn, nor nearer than the mark's own dark rim is wide.
        // (In a pose: bar-eases.test.ts, by the ruling of 4:21 AM MT.)
        if (s.walks) {
          expect(s.over, `${name}, step ${s.step}`).toBeGreaterThan(paintedHealthBarRim(elite.radius) - SAME);
          expect(s.over / s.pixelL, `${name}, step ${s.step}`).toBeGreaterThan(1);
        }
        // A few pixels of the window: more than one, less than the mark is tall.
        expect(gap / s.pixelL, name).toBeGreaterThan(1);
        expect(gap, name).toBeLessThan(half * 2);
      }
      if (walking.length < WALKED) continue;
      // RED before this row: he walked most of a body under his bar. At the top of his stride the mark is about its
      // gap over him (his rest is measured on a body of no id at whole steps, and the painters shift a stride by
      // the id): nearer than the mark is tall, and never as near as a device pixel.
      const least = walking.reduce((a, b) => (b.over < a.over ? b : a));
      expect(least.over, `${name}: the least the mark stands over him as he walks`).toBeLessThan(half * 2);
      expect(least.over / least.pixelL, `${name}: the least the mark stands over him as he walks, in device pixels`).toBeGreaterThan(1);
      // It holds still: over the whole ride, at every view it passes (the rest is one length of the ground), the bar is at its rest, or right over a body drawn up to it.
      if (elite.still >= WALKED) heldStill.add(elite.form);
      let pushed = 0;
      let highest: Seen | undefined;
      for (const steps of [elite.steps]) {
        const rest = Math.min(...steps.map((s) => s.lift));
        for (const s of steps) {
          if (s.lift - rest <= SAME) continue;
          pushed++;
          if (!highest || s.lift > highest.lift) highest = s;
          // Only a pose moves it: no picture of his walk or his rest.
          expect(s.walks, `${name}, step ${s.step}: the bar left its rest while he did nothing`).toBe(false);
        }
      }
      if (process.env['BAR_SAY']) {
        const px = (l: number, s: Seen): string => (l / s.pixelL).toFixed(1);
        const far = walking.reduce((a, b) => (b.over > a.over ? b : a)), near = walking.reduce((a, b) => (b.over < a.over ? b : a));
        said.push(`${name}: radius ${elite.radius} L, ${elite.steps.length} steps (${walking.length} walking, acts ${[...elite.acts].join('/')}), gap ${gap.toFixed(3)} L; walking the mark stands ${px(near.over, near)} to ${px(far.over, far)} px over him (the body ${id}; steps ${near.step} and ${far.step}, the world's ticks ${near.tick} and ${far.tick}); nearest of all steps ${px(Math.min(...elite.steps.map((s) => s.over)), near)} px; pushed off its rest on ${pushed} steps${highest ? `, the most ${px(highest.lift - Math.min(...elite.steps.map((s) => s.lift)), highest)} px at step ${highest.step}, the world's tick ${highest.tick}` : ''}`);
      }
    }
    expect([...heldStill].sort(), 'every form with a bar was read for holding still').toEqual([...ELITE_FORMS].sort());
    if (said.length > 0) console.log(said.join('\n'));
  }, RIDE_MS);

  it('at every view: in each window of Phase 1, at the window itself and at the data\'s `field_zoom_start`, the demo state\'s elites stand under their bars by the mark\'s gap or more, the gap the same length of the ground and more than a device pixel', () => {
    for (const name of PHASE_1_WINDOWS) {
      const win = windowPx(name);
      const gaps: number[] = [];
      // The window itself, by name, and the view the data starts a ride at: the closer view where the data says so.
      for (const zoom of [ZOOM_NONE, settingNumber('field_zoom_start')]) {
        const dev = demoScene(aspectOf(name), undefined, zoom);
        expect(dev.state.view.zoom, name).toBe(zoom);
        const model = new SceneModel();
        model.setScreen(win.width, win.height);
        model.tick(dev.state, dev.events);
        const list = copy(model.list(dev.state, 0));
        const cam = model.camera;
        const pixelL = 1 / Math.max(win.width / cam.w, win.height / cam.h);
        const now = dev.state.clock.tick + shareOf(dev.state, 0);
        const forms = new Set<string>();
        /** The painted mark's half height, by the radius of its body. */
        const halves = new Map<number, number>();
        const half = (r: number): number => halves.get(r)!;
        for (const e of dev.state.enemies) {
          if (e.gone || !ELITE_FORMS.includes(e.form)) continue;
          const bar = list.find((o) => o.kind === 'health' && o.id === e.id);
          const body = list.find((o) => o.kind === 'enemy' && o.id === e.id && o.windPart !== true);
          if (!bar || !body) continue;
          const where = `${name}, view ${zoom}, ${body.look}`;
          const drawn = laid(body, now, pixelL);
          const mark = laid(bar, now, pixelL);
          expect(drawn.pictures, where).toBeGreaterThan(0);
          expect(mark.pictures, where).toBeGreaterThan(0);
          const gap = paintedHealthBarLiftOver(0, e.radius) - (mark.low - bar.y);
          expect(drawn.top - mark.low, where).toBeGreaterThan(paintedHealthBarRim(e.radius) - SAME);
          expect((drawn.top - mark.low) / pixelL, where).toBeGreaterThan(1);
          // Not a body over his head: the mark's lower edge is nearer his top than he is tall.
          expect(drawn.top - mark.low, where).toBeLessThan(drawn.low - drawn.top);
          expect(gap / pixelL, where).toBeGreaterThan(1);
          expect(gap, where).toBeLessThan((mark.low - bar.y) * 2);
          gaps.push(gap / e.radius);
          halves.set(e.radius, mark.low - bar.y);
          forms.add(e.form);
        }
        expect([...forms].sort(), `${name}, view ${zoom}: an elite of each form with a bar`).toEqual([...ELITE_FORMS].sort());
        // They walk a second of the rules, a step a picture (the loop's bound): at the top of his stride each is
        // the mark's gap under his bar and no farther. RED before this row at both views: most of a body.
        const least = new Map<number, number>();
        const lifts = new Map<number, number>();
        for (let t = 0; t < WALKED; t++) {
          for (const e of dev.state.enemies) if (!e.gone && ELITE_FORMS.includes(e.form)) e.vel = { x: e.radius, y: 0 };
          dev.state.clock.tick++;
          model.tick(dev.state, []);
          const walked = copy(model.list(dev.state, 0));
          const then = dev.state.clock.tick + shareOf(dev.state, 0);
          for (const e of dev.state.enemies) {
            const bar = walked.find((o) => o.kind === 'health' && o.id === e.id);
            const body = walked.find((o) => o.kind === 'enemy' && o.id === e.id && o.windPart !== true);
            if (!bar || !body || !ELITE_FORMS.includes(e.form)) continue;
            const over = laid(body, then, pixelL).top - laid(bar, then, pixelL).low;
            least.set(e.id, Math.min(least.get(e.id) ?? Infinity, over));
            // The bar holds still over his walk: one height over his feet in every picture of the second.
            const lift = body.y - bar.y;
            expect(lift, `${name}, view ${zoom}, ${body.look}, step ${t}`).toBeCloseTo(lifts.get(e.id) ?? lift, 9);
            lifts.set(e.id, lift);
          }
        }
        expect(least.size, `${name}, view ${zoom}`).toBeGreaterThan(1);
        for (const [id, over] of least) {
          const e = dev.state.enemies.find((b) => b.id === id)!;
          const where = `${name}, view ${zoom}, ${bodyLook(e.body).id}: the least the mark stands over him in a second of his walk`;
          const gap = paintedHealthBarLiftOver(0, e.radius) - half(e.radius);
          // About the gap: nearer than the mark is tall and more than a device pixel. His rest is measured on a body
          // of no id at whole steps, and this body's stride may peak a part of a step off it (the painters shift a
          // stride by the id).
          expect(gap, where).toBeGreaterThan(0);
          expect(over, where).toBeLessThan(half(e.radius) * 2);
          expect(over / pixelL, where).toBeGreaterThan(1);
        }
      }
      // One length of the ground at both views: a share of the body's radius, the same for every elite.
      for (const g of gaps) expect(g, name).toBeCloseTo(gaps[0]!, 9);
    }
  }, TEST_MS);

  it('asks the body\'s painter for his rest once and not again, and once a picture for his top in it: on a measuring sink, the draw\'s sink asked as before', () => {
    const name = PHASE_1_WINDOWS[0];
    const dev = demoScene(aspectOf(name), undefined, ZOOM_NONE);
    const elite = dev.state.enemies.find((e) => !e.gone && ELITE_FORMS.includes(e.form))!;
    expect(elite).toBeDefined();
    const look = bodyLook(elite.body).id;
    const real = lookFor('enemy', look, elite.form)!;
    expect(real).not.toBeNull();
    const win = windowPx(name);
    let measures = 0;
    let moments: number[] = [];
    try {
      // The real painter, counted: a painter of its own (another function), so his rest is measured anew for it.
      register('enemy', look, elite.form, (item, sink) => {
        if (measuresTop(sink)) { measures++; if (item.id === elite.id) moments.push(sink.now ?? NaN); }
        real(item, sink);
      });
      const model = new SceneModel();
      // The game lifts the bar where a pose is drawn up into it: the other way is the dev page's clip's alone (dev/bar-clip.mjs).
      expect(model.barHeldDev).toBe(false);
      model.setScreen(win.width, win.height);
      model.tick(dev.state, dev.events);
      const alike = dev.state.enemies.filter((e) => !e.gone && e.form === elite.form && bodyLook(e.body).id === look);
      const first = copy(model.list(dev.state, 0));
      const bars = first.filter((o) => o.kind === 'health' && alike.some((e) => e.id === o.id)).length;
      expect(bars).toBeGreaterThan(0);
      const rest = measures - bars;
      // His rest: a second walking and a second standing, a step of the rules each.
      expect(rest).toBe(ticksOf(1) * 2);
      // His top in the picture: at the picture's own moment, the one the view hands every painter.
      expect(moments).toContain(dev.state.clock.tick + shareOf(dev.state, 0));
      measures = 0;
      moments = [];
      const again = copy(model.list(dev.state, 0));
      expect(measures).toBe(bars);
      // The same state listed twice gives the same bars: nothing is remembered from picture to picture.
      expect(again.filter((o) => o.kind === 'health')).toEqual(first.filter((o) => o.kind === 'health'));
    } finally {
      register('enemy', look, elite.form, real);
    }
  }, TEST_MS);
});
