// The last tick a kept shape is listed, said on its item (kit/REQUESTS.md R94; src/contracts/world.ts,
// `keptUntil`: "kind shape, on a kept shape alone: the last tick the scene lists it. `endAt` is the last tick
// it was in the RULES' list ... Never before `endAt` ... Absent while the shape is in the rules' list, and on
// every other kind"). The expected tick is the last tick the ride itself found the item listed at: read from
// the made list, never typed, whichever length of the scene's the shape is kept by (R91's burst-long keeping
// of a line's circle of one tick, the scene's short time for every other shape).
import { describe, expect, it } from 'vitest';
import type { SimEvent, WeaponShape } from '../../../src/sim/contract/index';
import { riderRadius, shapeCases } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { copy, madeRun } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of its own). */
const TEST_MS = 60_000;
/** The steps of the made run a test rides: the run's own count (it kills a body every sixth step), no number of the game. */
const STEPS = 60;

const lines = shapeCases().map(([look]) => look).filter((look) => look.startsWith('mutation_'));
/** A mutation line of the data, and a weapon of the data that is no line. */
const LINE = lines[0]!;
const NO_LINE = shapeCases().map(([look]) => look).find((look) => !look.startsWith('mutation_'))!;

type Kill = Extract<SimEvent, { type: 'enemyKilled' }>;
/** The sorts of shape the ride lays, a kill in turn: a line's circle of one tick (kept a burst's life), and two kept the scene's short time. */
const SORTS: { name: string; weapon: string; span: number }[] = [
  { name: 'a line\'s circle of one tick', weapon: LINE, span: 0 },
  { name: 'a circle of one tick of a weapon that is no line', weapon: NO_LINE, span: 0 },
  { name: 'a line\'s circle of two ticks', weapon: LINE, span: 1 },
];

interface At { tick: number; endAt: number | undefined; keptUntil: number | undefined }
interface Laid { sort: number; shape: WeaponShape; at: At[] }

/** The made run ridden, a shape of the next sort laid at each kill: each shape with what its item said at every tick it was listed, and whether any item of another kind said `keptUntil`. */
function ride(): { laid: Laid[]; lastTick: number; others: number } {
  const run = madeRun();
  const model = new SceneModel();
  const state = run.dev.state;
  const laid: Laid[] = [];
  const r = riderRadius();
  let others = 0;
  for (let n = 0; n < STEPS; n++) {
    const events = run.step();
    const tick = state.clock.tick;
    for (const e of events) {
      if (e.type !== 'enemyKilled') continue;
      const kill: Kill = e;
      const sort = laid.length % SORTS.length;
      const s = SORTS[sort]!;
      laid.push({ sort, at: [], shape: { id: laid.length, slot: -1, weapon: s.weapon, form: 'base', from: tick, until: tick + s.span, phase: 'live', shape: { kind: 'circle', x: kill.pos.x, y: kill.pos.y, r } } });
    }
    // The rules write the list whole on every tick: a shape is on it from its first tick to its last.
    state.shapes = laid.map((l) => l.shape).filter((sh) => sh.from <= tick && tick <= sh.until);
    model.tick(state, events);
    const list = copy(model.list(state, 0.5));
    for (const it of list) if (it.kind !== 'shape' && it.keptUntil !== undefined) others++;
    for (const l of laid) {
      const item = list.find((it) => it.kind === 'shape' && it.id === l.shape.id);
      if (item) l.at.push({ tick, endAt: item.endAt, keptUntil: item.keptUntil });
    }
  }
  return { laid, lastTick: state.clock.tick, others };
}

describe('the last tick a kept shape is listed, on its item (R94)', () => {
  it('a kept shape says `keptUntil`, the very last tick the scene lists it, at every tick it is kept, whichever length keeps it; a shape in the rules\' list says none, and no other kind does', () => {
    const { laid, lastTick, others } = ride();
    const whole = new Set<number>();
    const lengths = new Set<number>();
    for (const l of laid) {
      const s = SORTS[l.sort]!;
      const inList = l.at.filter((a) => a.tick <= l.shape.until);
      const kept = l.at.filter((a) => a.tick > l.shape.until);
      // While it is in the rules' list: neither tick is said.
      for (const a of inList) expect([a.endAt, a.keptUntil], `${s.name}, in the list at ${a.tick}`).toEqual([undefined, undefined]);
      const last = l.at[l.at.length - 1]!.tick;
      // One whose kept time is not over at the ride's end is not judged.
      if (last >= lastTick) continue;
      whole.add(l.sort);
      expect(kept.length, s.name).toBeGreaterThan(0);
      for (const a of kept) {
        expect(a.endAt, `${s.name}, kept at ${a.tick}`).toBe(l.shape.until);
        expect(a.keptUntil, `${s.name}, kept at ${a.tick}`).toBe(last);
        expect(a.keptUntil!, s.name).toBeGreaterThanOrEqual(a.endAt!);
      }
      lengths.add(last - l.shape.until);
    }
    expect(whole.size).toBe(SORTS.length);
    // RED CONTROL: the ride holds both lengths of keeping, so the tick is no one length added by a reader.
    expect(lengths.size).toBeGreaterThan(1);
    expect(others).toBe(0);
  }, TEST_MS);
});
