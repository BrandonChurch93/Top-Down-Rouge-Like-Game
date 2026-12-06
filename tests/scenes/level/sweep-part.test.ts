// A SWEPT FAN SAYS THE PART THAT HURTS (T52, src/contracts/world.ts, WorldItem.part; the contract's rule of a
// swept fan, src/sim/contract/marks.ts, sweepStrays; the lead's word of Dec 6, 2026, 8:02 AM MT: "your
// readers ride with it or after it, never before").
// WHAT IS HELD: a LIVE hazard whose printed mark says a word of the sweep (`sweep`, `sweep.against`: read from
// the contract's list by sweepTurnOf, none typed here) hands on, beside the whole printed fan (the item's
// places, sizes, `angle` and `arc`), the part of it that hurts on that tick in `part`: `angle` the middle and
// `arc` the half angle of the hazard's own live shape (Hazard.shape, a sector: `dir`, `halfAngle`), copied,
// nothing reckoned and nothing laid between two ticks. Absent in the tell, on a live fan of every other
// word, and on every other item of the picture; the part of the next picture is the next tick's; two swept
// fans in one picture say each its own.
// Every number is read from the data or from the made state; the lengths and angles are the test's own, in
// the knight's radii and in shares of a turn, and are no number of the game.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { WorldItem } from '../../../src/contracts/world';
import { DANGER_MARK_KINDS, addHazard, markFrontOf, sweepStrays, sweepTurnOf } from '../../../src/sim/contract/index';
import type { Hazard, HazardMark, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
const R = settingNumber('rider_body_radius_L');
/** The made fans, in the knight's radii, in shares of a half turn and in ticks: the test's own. */
const AT = { inner: 1, outer: 6, step: 14, half: 1 / 3, part: 1 / 12, grown: 1 / 6, span: 30 } as const;

/** The words of the sweep, as the contract's list holds them: every word whose turn is not nought. */
const SWEEPS = DANGER_MARK_KINDS.filter((k) => sweepTurnOf(k) !== 0);
/** Every other word of the list that carries no part of its own (T53: a word with a front does, held by mark-fronts.test.ts). */
const OTHERS = DANGER_MARK_KINDS.filter((k) => sweepTurnOf(k) === 0 && markFrontOf(k) === null);

interface Fan { word: HazardMark['kind']; live: boolean; /** The half angle of the part that hurts, as a share of a half turn. */ part?: number }
interface Made { state: State; model: SceneModel; fans: Hazard[] }

/** The part of an item as a painter reads it (src/contracts/world.ts, WorldItem.part). */
const partOf = (o: DrawItem): WorldItem['part'] => (o as unknown as WorldItem).part;

/** A state whose only hazards are the made fans: each a whole printed sector with its word, live (a part of it hurts) or in its tell. */
function made(fans: readonly Fan[]): Made {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const state = dev.state;
  state.hazards = [];
  const tick = state.clock.tick;
  const { x, y } = state.rider.pos;
  const out: Hazard[] = [];
  fans.forEach((f, i) => {
    const whole = { kind: 'sector' as const, x: x + i * AT.step * R, y, rInner: AT.inner * R, rOuter: AT.outer * R, dir: 0, halfAngle: Math.PI * AT.half };
    // The part that hurts: from the fan's growing side, the side the word's turn begins on (its maker's; any part inside the fan serves).
    const half = Math.PI * (f.part ?? AT.part);
    const turn = sweepTurnOf(f.word) === -1 ? -1 : 1;
    const hurts = { ...whole, dir: whole.dir - turn * (whole.halfAngle - half), halfAngle: half };
    out.push(addHazard(state, {
      ownerId: -1, owner: 'enemies', attack: 'a swept fan of the test', class: 'Hit', phase: f.live ? 'live' : 'tell',
      shape: f.live ? hurts : { ...whole }, liveAt: f.live ? tick : tick + AT.span, endAt: tick + AT.span * 2, once: false, own: {}, tellAt: tick - AT.span,
      mark: { kind: f.word, shape: { ...whole }, from: tick - AT.span },
    }));
  });
  const model = new SceneModel();
  model.tick(state, []);
  return { state, model, fans: out };
}

function itemsOf(list: readonly DrawItem[], h: Hazard): DrawItem[] {
  return list.filter((o) => (o.kind === 'hazard' || o.kind === 'warning') && o.id === h.id);
}
const sectorOf = (h: Hazard): { dir: number; halfAngle: number; x: number; y: number; rOuter: number; rInner: number } => {
  const s = h.shape;
  if (s.kind !== 'sector') throw new Error(`the made hazard ${h.id} is no sector`);
  return s;
};

describe('a swept fan says the part that hurts (WorldItem.part)', () => {
  it('the contract names words of the sweep, and the made fans break none of its rule', () => {
    expect(SWEEPS.length).toBeGreaterThan(0);
    for (const word of SWEEPS) for (const live of [true, false]) {
      const m = made([{ word, live }]);
      expect(sweepStrays(m.fans[0]!), `${word}, live ${live}`).toEqual([]);
    }
  }, TEST_MS);

  it('a live fan of each word of the sweep hands on the whole printed fan and, in `part`, the middle and half angle of the shape that hurts', () => {
    for (const word of SWEEPS) {
      const m = made([{ word, live: true }]);
      const h = m.fans[0]!;
      const hurts = sectorOf(h);
      const whole = h.mark!.shape as ReturnType<typeof sectorOf>;
      expect(hurts.halfAngle).toBeLessThan(whole.halfAngle);
      const items = itemsOf(m.model.list(m.state, 0), h);
      expect(items.length, word).toBeGreaterThan(0);
      for (const item of items) {
        expect(item.mark, word).toBe(word);
        // The item is the printed fan's own, whole.
        expect([item.x, item.y, item.size, item.size2, item.angle, item.arc], word).toEqual([whole.x, whole.y, whole.rOuter, whole.rInner, whole.dir, whole.halfAngle]);
        // The part is the shape that hurts, copied.
        expect(partOf(item), word).toEqual({ angle: hurts.dir, arc: hurts.halfAngle });
      }
    }
  }, TEST_MS);

  it('nothing is laid between two ticks: the part of a picture a share of a step on is the same', () => {
    for (const word of SWEEPS) {
      const m = made([{ word, live: true }]);
      const hurts = sectorOf(m.fans[0]!);
      for (const share of [0, 1 / 2, 1]) for (const item of itemsOf(m.model.list(m.state, share), m.fans[0]!)) expect(partOf(item), `${word} at ${share}`).toEqual({ angle: hurts.dir, arc: hurts.halfAngle });
    }
  }, TEST_MS);

  it('in the tell a swept fan carries none', () => {
    for (const word of SWEEPS) {
      const m = made([{ word, live: false }]);
      const items = itemsOf(m.model.list(m.state, 0), m.fans[0]!);
      expect(items.length, word).toBeGreaterThan(0);
      for (const item of items) { expect(item.mark, word).toBe(word); expect(partOf(item), word).toBeUndefined(); }
    }
  }, TEST_MS);

  it('a live fan of every other word carries none, and no other item of the picture carries one', () => {
    // A word whose printed shape may be a sector as the scene lays it: every other word is tried, and one the scene refuses as a sector is passed over by name.
    let tried = 0;
    for (const word of OTHERS) {
      let m: Made;
      let list: readonly DrawItem[];
      try { m = made([{ word, live: true }]); list = m.model.list(m.state, 0); } catch { continue; }
      tried += 1;
      for (const item of itemsOf(list, m.fans[0]!)) expect(partOf(item), word).toBeUndefined();
    }
    expect(tried, 'a word that is no sweep was laid as a sector').toBeGreaterThan(0);
    const m = made([{ word: SWEEPS[0]!, live: true }]);
    for (const o of m.model.list(m.state, 0)) if (!((o.kind === 'hazard' || o.kind === 'warning') && o.id === m.fans[0]!.id)) expect(partOf(o), `${o.kind} ${o.id}`).toBeUndefined();
  }, TEST_MS);

  it('the part of the next picture is the next tick\'s: grown with the shape, and gone with the fan', () => {
    const word = SWEEPS[0]!;
    const m = made([{ word, live: true }]);
    const h = m.fans[0]!;
    const before = { ...partOf(itemsOf(m.model.list(m.state, 0), h)[0]!)! };
    // The rules grow the part (its maker's): the hazard's own shape, a tick on.
    const s = sectorOf(h);
    const turn = sweepTurnOf(word) === -1 ? -1 : 1;
    const whole = h.mark!.shape as ReturnType<typeof sectorOf>;
    s.halfAngle = Math.PI * AT.grown;
    s.dir = whole.dir - turn * (whole.halfAngle - s.halfAngle);
    expect(sweepStrays(h)).toEqual([]);
    m.state.clock.tick += 1;
    m.model.tick(m.state, []);
    const after = partOf(itemsOf(m.model.list(m.state, 0), h)[0]!)!;
    expect(after).toEqual({ angle: s.dir, arc: s.halfAngle });
    expect(after).not.toEqual(before);
    // The fan gone: no item of the next picture carries a part (the pool).
    m.state.hazards = [];
    m.state.clock.tick += 1;
    m.model.tick(m.state, []);
    for (const o of m.model.list(m.state, 0)) expect(partOf(o), `${o.kind} ${o.id}`).toBeUndefined();
  }, TEST_MS);

  it('two swept fans in one picture say each its own part', () => {
    const fans: Fan[] = SWEEPS.flatMap((word) => [{ word, live: true, part: AT.part }, { word, live: true, part: AT.grown }]);
    const m = made(fans);
    const list = m.model.list(m.state, 0);
    const seen: WorldItem['part'][] = [];
    for (const h of m.fans) {
      const hurts = sectorOf(h);
      const items = itemsOf(list, h);
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) expect(partOf(item)).toEqual({ angle: hurts.dir, arc: hurts.halfAngle });
      seen.push(partOf(items[0]!));
    }
    // No object is shared by two fans.
    expect(new Set(seen).size).toBe(m.fans.length);
  }, TEST_MS);
});
