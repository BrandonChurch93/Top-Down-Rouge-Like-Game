// How long the scene lists a mutation line's circle of one tick (kit/REQUESTS.md R91, the lead's ruling of
// Dec 4, 2026, 7:51 AM MT, asked by the effects' painter: "the scene lists a mutation line's circle of one
// tick for LIFE_S.burst where it keeps it SHAPE_KEPT_S today, so that the blight's stain on the floor lasts
// as long as the splash on the dying body"). Such a circle is listed on exactly the ticks the burst of a
// death of its tick is; every other shape of a weapon is kept the scene's short time after its last tick, as
// before (kit/REQUESTS.md R24). Every expected count is the scene's own, read by its name; none is typed.
// THE LEAD'S RULING OF Dec 7, 2026, 3:12 AM MT (the effects' painter saw every line's flash shown longer and
// running slower, three bursts of the Storm in one still where two): "keptAfter gives a one-tick circle of a
// line LIFE_S.burst less one again (17, computed)". The death's burst lives the plan's Steel fade since Dec 7
// (kinds.ts, deathBurstTicks), and the circle no longer follows it: the two lives are named apart here. The
// Blight's burst at a death is drawn from the `burst` item and not from the circle's listing (the effects'
// painter's mail of Dec 7, 3:10 AM MT: src/world/effects/mutations.ts, rotBurst), so nothing is cut short;
// what the ruling costs is R91's own sentence: the stain on the floor now ends before the splash does.
import { describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, WeaponShape } from '../../../src/sim/contract/index';
import { deathBurstTicks, riderRadius, shapeCases, SHAPE_KEPT_S } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { copy, madeRun } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of its own). */
const TEST_MS = 60_000;
/** The steps of the made run a test rides: the run's own count (it kills a body every sixth step), no number of the game. */
const STEPS = 60;

/** The Blight line's id as the rules name its shapes (src/sim/weapons/frame.ts, mutationId), and another line's. */
const BLIGHT = 'mutation_blight';
const lines = shapeCases().map(([look]) => look).filter((look) => look.startsWith('mutation_'));
const OTHER_LINE = lines.find((look) => look !== BLIGHT)!;
/** A weapon of the data that is no line. */
const NO_LINE = shapeCases().map(([look]) => look).find((look) => !look.startsWith('mutation_'))!;

/** The ticks a death's burst is listed, its first among them; the ticks a line's circle of one tick is; and the ticks a shape is kept after its last. */
const BURST = deathBurstTicks();
const FLASH = ticksOf(LIFE_S.burst);
const KEPT = ticksOf(SHAPE_KEPT_S);

type Kill = Extract<SimEvent, { type: 'enemyKilled' }>;
const circle = (x: number, y: number, r: number): WeaponShape['shape'] => ({ kind: 'circle', x, y, r });

/** The sorts of shape a ride lays, one a kill in turn; each with the last tick it is to be listed at, from its first and its last of the rules. */
const SORTS: { name: string; weapon: string; span: number; shape: (x: number, y: number, r: number) => WeaponShape['shape']; last: (from: number, until: number) => number }[] = [
  { name: 'the Blight line\'s circle of one tick, at a death', weapon: BLIGHT, span: 0, shape: circle, last: (from) => from + FLASH - 1 },
  { name: 'another line\'s circle of one tick, beside a death', weapon: OTHER_LINE, span: 0, shape: (x, y, r) => circle(x + r, y, r), last: (from) => from + FLASH - 1 },
  { name: 'a circle of one tick of a weapon that is no line', weapon: NO_LINE, span: 0, shape: circle, last: (_from, until) => until + KEPT },
  { name: 'the Blight line\'s sector of one tick', weapon: BLIGHT, span: 0, shape: (x, y, r) => ({ kind: 'sector', x, y, rInner: 0, rOuter: r, dir: 0, halfAngle: 1 }), last: (_from, until) => until + KEPT },
  { name: 'the Blight line\'s circle of two ticks', weapon: BLIGHT, span: 1, shape: circle, last: (_from, until) => until + KEPT },
];

interface Laid { sort: number; shape: WeaponShape; kill: Kill; listed: number[]; ended: number[]; burst: number[] }

/** The made run ridden, a shape of the next sort laid at each kill; gives each with the ticks its item was listed at, those of them it was listed as gone from the rules' list (`endAt`), and the ticks the death's burst was listed at. */
function ride(): { laid: Laid[]; lastTick: number } {
  const run = madeRun();
  const model = new SceneModel();
  const state = run.dev.state;
  const laid: Laid[] = [];
  const r = riderRadius();
  for (let n = 0; n < STEPS; n++) {
    const events = run.step();
    const tick = state.clock.tick;
    for (const e of events) {
      if (e.type !== 'enemyKilled') continue;
      const sort = laid.length % SORTS.length;
      const s = SORTS[sort]!;
      laid.push({ sort, kill: e, listed: [], ended: [], burst: [], shape: { id: laid.length, slot: -1, weapon: s.weapon, form: 'base', from: tick, until: tick + s.span, phase: 'live', shape: s.shape(e.pos.x, e.pos.y, r) } });
    }
    // The rules write the list whole on every tick: a shape is on it from its first tick to its last.
    state.shapes = laid.map((l) => l.shape).filter((sh) => sh.from <= tick && tick <= sh.until);
    model.tick(state, events);
    const list = copy(model.list(state, 0.5));
    for (const l of laid) {
      const item = list.find((it) => it.kind === 'shape' && it.id === l.shape.id);
      if (item) {
        l.listed.push(tick);
        if (item.endAt !== undefined) l.ended.push(tick);
      }
      if (list.some((it) => it.kind === 'burst' && it.x === l.kill.pos.x && it.y === l.kill.pos.y)) l.burst.push(tick);
    }
  }
  return { laid, lastTick: state.clock.tick };
}

/** Every whole number from `a` to `b`, both among them. */
const span = (a: number, b: number): number[] => Array.from({ length: b - a + 1 }, (_, i) => a + i);

describe('how long a mutation line\'s circle of one tick is listed (R91)', () => {
  it('names real ids of the data, and a line\'s flash outlasts the scene\'s short keeping', () => {
    expect(lines).toContain(BLIGHT);
    expect(OTHER_LINE).toBeDefined();
    expect(NO_LINE).toBeDefined();
    expect(FLASH - 1).toBeGreaterThan(KEPT);
  }, TEST_MS);

  it('a line\'s circle of one tick is listed the flash\'s own life in all, from its tick, whatever the life of the burst of a death of its tick; every other shape the scene\'s short time after its last tick', () => {
    const { laid, lastTick } = ride();
    const whole = new Set<number>();
    for (const l of laid) {
      const s = SORTS[l.sort]!;
      const last = s.last(l.shape.from, l.shape.until);
      // One whose time, or whose death's burst, is not over at the ride's end is not judged.
      if (Math.max(last, l.kill.tick + BURST - 1) >= lastTick) continue;
      whole.add(l.sort);
      expect(l.listed, `${s.name} (the kill ${l.shape.id})`).toEqual(span(l.shape.from, last));
      expect(l.ended, `${s.name}: listed as gone from the rules' list after its last tick there`).toEqual(span(l.shape.until + 1, last));
      // The splash on the dying body: a burst's life from the tick of the death.
      expect(l.burst).toEqual(span(l.kill.tick, l.kill.tick + BURST - 1));
      if (s.weapon !== NO_LINE && s.span === 0 && l.shape.shape.kind === 'circle') expect(l.listed.length, `${s.name}: the flash's own life`).toBe(FLASH);
    }
    expect(whole.size).toBe(SORTS.length);
  }, TEST_MS);
});
