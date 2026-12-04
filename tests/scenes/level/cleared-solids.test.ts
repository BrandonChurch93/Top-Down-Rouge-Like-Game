// A solid prop that a lord's ring cleared leaves the picture in a short show made by code
// (kit/addenda/009-a-lords-ring.md, rules 2 and 3; the lead's mails of Dec 3, 2026, 3:06 and 3:08 AM MT): from
// the tick it was cleared (`clearedAt` on its entry of state.field.solids) it is drawn beneath every danger
// mark, sinks to its foot and fades over the show's length, then is listed no more. It is not drawn in a
// colour of danger, and it adds no flash, no ring, no burst, no sound and no new picture.
// Every expected number is read from the scene's own named length, from the state or worked out here.
import { afterEach, describe, expect, it } from 'vitest';
import type { Solid, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel, clearedAtOf } from '../../../src/scenes/level/model';
import { CLEARED_SHOW_TICKS } from '../../../src/scenes/level/standin-style';
import { layItem } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';
import type { Part } from './run';

/** The marks of a danger: no solid may lie over one. */
const DANGER_KINDS: readonly DrawItem['kind'][] = ['hazard', 'warning', 'shot', 'arena'];
/** The layers of a solid's stand-in as it leaves: its shadow, its rim, its stone, its top. A count of the drawing, no number of the game. */
const LAYERS = 4;
/** Shares of a tick a picture is asked at. */
const ALPHAS = [0, 0.25, 0.5, 0.75] as const;

function begin(window: string = PHASE_1_WINDOWS[0]): { model: SceneModel; state: State; solids: Solid[] } {
  const state = demoScene(aspectOf(window)).state;
  const solids = state.field.solids!;
  expect(solids.length).toBeGreaterThan(1);
  // No body in an act: a strike that ends while the ticks below go by takes its swing and its striking part
  // off the list (swing.test.ts, wind-up.test.ts), and this test counts the kinds a solid's leaving adds.
  for (const e of state.enemies) delete e.act;
  return { model: new SceneModel(), state, solids };
}

/** The field's stamp, as the lead's mail gives it: the tick on the entry of the list. */
function clear(solid: Solid, tick: number): void {
  (solid as Solid & { clearedAt?: number }).clearedAt = tick;
}

function step(model: SceneModel, state: State): void {
  state.clock.tick++;
  model.tick(state, []);
}

function parts(item: DrawItem): Part[] {
  const rec = recorder();
  expect(layItem(item, rec.sink)).toBe(false);
  expect(rec.pictures).toEqual([]);
  return rec.parts;
}

let painted = false;
afterEach(() => {
  if (painted) unregister('solid', ANY, ANY);
  painted = false;
});

describe('a solid prop a lord\'s ring cleared', () => {
  it('reads the tick from the entry of the list, and none from a solid that stands', () => {
    const { state, solids } = begin();
    for (const so of solids) expect(clearedAtOf(so)).toBeUndefined();
    clear(solids[0]!, state.clock.tick);
    expect(clearedAtOf(solids[0]!)).toBe(state.clock.tick);
    expect(clearedAtOf(solids[1]!)).toBeUndefined();
  });

  it('is listed for the show\'s length from the tick it was cleared, with the share spent, and then no more; the others stand as they stood', () => {
    for (const window of PHASE_1_WINDOWS) {
      const { model, state, solids } = begin(window);
      step(model, state);
      const before = copy(model.list(state, 0)).filter((item) => item.kind === 'solid');
      expect(before.length).toBeGreaterThan(1);
      for (const item of before) expect([item.clearedAt, item.t]).toEqual([undefined, 0]);
      // The first solid in the picture is cleared at the next tick.
      const gone = solids.find((so) => so.id === before[0]!.id)!;
      step(model, state);
      const at = state.clock.tick;
      clear(gone, at);
      let listed = 0;
      let last = -1;
      for (let k = 0; k <= CLEARED_SHOW_TICKS + 1; k++) {
        for (const alpha of ALPHAS) {
          const now = copy(model.list(state, alpha)).filter((item) => item.kind === 'solid');
          const item = now.find((o) => o.id === gone.id);
          const age = state.clock.tick + alpha - at;
          if (age < CLEARED_SHOW_TICKS) {
            expect(item).toBeDefined();
            expect(item!.clearedAt).toBe(at);
            expect(item!.t).toBe(age / CLEARED_SHOW_TICKS);
            expect(item!.t).toBeGreaterThan(last);
            last = item!.t;
            expect([item!.x, item!.y, item!.size, item!.look]).toEqual([before[0]!.x, before[0]!.y, before[0]!.size, before[0]!.look]);
            listed++;
          } else {
            expect(item).toBeUndefined();
          }
          // Every other solid is what it was.
          expect(now.filter((o) => o.id !== gone.id)).toEqual(before.slice(1));
        }
        step(model, state);
      }
      expect(listed).toBe(CLEARED_SHOW_TICKS * ALPHAS.length);
      expect(last).toBeLessThan(1);
    }
  });

  it('lies beneath every danger mark at every tick of its leaving, and adds no mark and no sound of the scene\'s', () => {
    const { model, state, solids } = begin();
    step(model, state);
    const kindsBefore = copy(model.list(state, 0)).map((item) => item.kind);
    // A body's status marks lie right after it (R62) and a solid that stands lies among the bodies by its
    // anchor (R93; solid-anchor.test.ts), on the ground only while it leaves: both move in the order of the
    // kinds and are counted; the others are held to their order.
    const others = (kind: string): boolean => kind !== 'status' && kind !== 'solid';
    const solidsIn = (list: string[]): number => list.filter((kind) => kind === 'solid').length;
    expect(kindsBefore.some((kind) => DANGER_KINDS.includes(kind))).toBe(true);
    for (const so of solids) clear(so, state.clock.tick);
    for (let k = 0; k < CLEARED_SHOW_TICKS; k++) {
      for (const alpha of ALPHAS) {
        const kinds = copy(model.list(state, alpha)).map((item) => item.kind);
        const lastSolid = kinds.lastIndexOf('solid');
        const firstDanger = kinds.findIndex((kind) => DANGER_KINDS.includes(kind));
        expect(lastSolid).toBeGreaterThanOrEqual(0);
        expect(firstDanger).toBeGreaterThan(lastSolid);
        // No flash, no ring, no burst, no spark, no number: the list holds the kinds it held, each as often.
        expect(kinds.filter(others)).toEqual(kindsBefore.filter(others));
        expect(solidsIn(kinds)).toBe(solidsIn(kindsBefore));
        expect(kinds.length).toBe(kindsBefore.length);
      }
      step(model, state);
      expect(model.takeSignals()).toEqual([]);
    }
    // After the show the solids are gone from the list and nothing else is.
    expect(copy(model.list(state, 0)).map((item) => item.kind)).toEqual(kindsBefore.filter((kind) => kind !== 'solid'));
  });

  it('sinks to its foot and fades as a stand-in: its own colours and shapes, the foot in its place, the top coming down, all of it thinner at every tick', () => {
    const { model, state, solids } = begin();
    step(model, state);
    const standing = copy(model.list(state, 0)).filter((item) => item.kind === 'solid');
    const looks = new Set(standing.map((item) => item.look));
    expect(looks.size).toBeGreaterThan(1);
    for (const so of solids) clear(so, state.clock.tick);
    for (const stood of standing) {
      const whole = parts(stood);
      const colours = new Set(whole.map((p) => p.colour));
      const shapes = new Set(whole.map((p) => p.shape));
      // The foot: the part of a standing solid that is as wide as the solid itself, at its own place.
      const footOf = (list: Part[]): Part => list.find((p) => (p.shape === 'disc' || p.shape === 'half') && p.sx === stood.size && p.alpha === Math.max(...list.filter((q) => q.sx === stood.size).map((q) => q.alpha)))!;
      const foot = footOf(whole);
      expect(foot).toBeDefined();
      let before: Part[] | null = null;
      let t = -1;
      for (let k = 0; k < CLEARED_SHOW_TICKS; k++) {
        const item = { ...stood, clearedAt: state.clock.tick, t: k / CLEARED_SHOW_TICKS };
        const now = parts(item);
        expect(item.t).toBeGreaterThan(t);
        t = item.t;
        expect(now.length).toBeGreaterThan(0);
        for (const p of now) {
          // Nothing it did not wear standing: no colour of danger, no ring, no flash.
          expect(colours.has(p.colour)).toBe(true);
          expect(shapes.has(p.shape)).toBe(true);
          expect(p.shape).not.toBe('edge');
          expect(p.alpha).toBeLessThanOrEqual(1 - item.t);
          // Nothing of it reaches higher up the screen than it did standing.
          expect(p.y - p.sy).toBeGreaterThanOrEqual(Math.min(...whole.map((q) => q.y - q.sy)));
        }
        // The foot keeps its place and its size.
        const f = footOf(now);
        expect([f.x, f.y, f.sx, f.sy, f.colour]).toEqual([foot.x, foot.y, foot.sx, foot.sy, foot.colour]);
        if (before) {
          expect(now.length).toBe(before.length);
          now.forEach((p, i) => {
            const was = before![i]!;
            // Thinner than a tick ago, never higher up, never larger.
            expect(p.alpha).toBeLessThan(was.alpha);
            expect(p.sx).toBeLessThanOrEqual(was.sx);
            expect(p.sy).toBeLessThanOrEqual(was.sy);
          });
          // The top, the last part laid, comes down towards the foot and draws in.
          const top = now[now.length - 1]!;
          const topWas = before[before.length - 1]!;
          expect(top.y).toBeGreaterThan(topWas.y);
          expect(top.sy).toBeLessThan(topWas.sy);
          // It never comes below the stone it lies on: the same part of the layer under it, a layer being a
          // fourth of the parts (the shadow, the rim, the stone, the top).
          expect(now.length % LAYERS).toBe(0);
          const under = now[now.length - 1 - now.length / LAYERS]!;
          expect([top.x, top.shape]).toEqual([under.x, under.shape]);
          expect(top.y).toBeLessThanOrEqual(under.y);
        }
        before = now;
      }
    }
  });

  it('hands a painter the item with the tick and the share, and lays nothing of its own', () => {
    const asked: DrawItem[] = [];
    register('solid', ANY, ANY, (item) => { asked.push({ ...(item as DrawItem) }); });
    painted = true;
    const { model, state, solids } = begin();
    step(model, state);
    clear(solids[0]!, state.clock.tick);
    step(model, state);
    const list = copy(model.list(state, 0.5)).filter((item) => item.kind === 'solid');
    // The model asks a standing solid's painter once more, into a sink that lays nothing, to measure its
    // picture (measure.ts, boxOf: tests/scenes/level/solid-gives-way.test.ts): counted from here, the laying.
    asked.length = 0;
    for (const item of list) {
      const rec = recorder();
      expect(layItem(item, rec.sink)).toBe(true);
      expect(rec.parts).toEqual([]);
    }
    const cleared = asked.filter((item) => item.clearedAt !== undefined);
    expect(cleared.length).toBe(list.some((item) => item.id === solids[0]!.id) ? 1 : 0);
    expect(asked.length).toBe(list.length);
    for (const item of cleared) {
      expect(item.clearedAt).toBe(state.clock.tick - 1);
      expect(item.t).toBe((1 + 0.5) / CLEARED_SHOW_TICKS);
    }
    expect(asked.length).toBeGreaterThan(cleared.length);
  });
});
