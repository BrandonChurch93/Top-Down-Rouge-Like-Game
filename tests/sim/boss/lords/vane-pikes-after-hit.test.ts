// V3 Pike Wall when its tips LAND (game-plan/ENEMIES-lords.md l.83 to l.92; the lead's rule of Dec 5, 2026,
// 9:42 AM MT: "the rows stand whether or not the tips landed; the props are laid from the cards two segments
// and not from what is left unspent"). A made scene: Castellan Vane at the tell of V3, the knight on a row's
// spine from the tell, the real rider's step 10 and the field's own barriers (src/sim/field/barriers.ts) in
// the place of the stub's, which notes nobody as passing.
//
// One clause, one test:
//   1. the Heavy lands once;
//   2. both rows stand from the lock to the recovery's end;
//   3. the segment under the rider is not solid to the rider until he has left its footprint once, and is
//      solid to him after;
//   4. every other body is blocked from the lock (a body OUTSIDE the footprint at the lock: the lead's word
//      of 10:05 AM MT; a foe that lies in the footprint at the raise is noted as passing as the field has it);
//   5. the moments propsRise and propsSink are said once each;
//   6. propsRise is said on the lock's tick and on no later step of the strike (the second fault).
//
// Nothing of the game is typed here: the card's numbers are the plan's own lines (plan-lords.ts), the sizes
// are settings.
import { describe, expect, it, vi } from 'vitest';
import { RIDER_PASSING, placeFree, solidGap, solidsOf, stopsGround } from '../../../../src/sim/contract/index';
import type { Barrier, Vec } from '../../../../src/sim/contract/index';
import { barriersStep } from '../../../../src/sim/field/barriers';
import { field } from '../../../../src/sim/field/index';
import { enter, events, hazards, lordFixture, own, regular, rideTo, tick, toPhase, view } from './helpers';
import type { LordFixture } from './helpers';
import { take } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const V3 = 'V3. Pike Wall, Castellan Vane';
const [gap] = take(V3, 'When', 'leaving a NUM L gap at the center');
const [strikeS, stampS] = take(V3, 'Strike', '^NUM s, Heavy once at NUM s when the pike tips breach inside the two NUM L wide segments');
const [recoveryS] = take(V3, 'Recovery', '^NUM s\\.');

const barriers = (f: LordFixture): Barrier[] => f.state.field.barriers ?? [];
const beats = (f: LordFixture, moment: string): number => events(f, 'bossBeat').filter((e) => e.moment === moment).length;
const pikes = (f: LordFixture) => view(f).props.filter((p) => p.kind === 'pikes');
const body = (f: LordFixture): number => f.data.number('rider_body_radius_L');

/**
 * One world tick of the scene: the lord's step 6, the rider's step 10 and the clean-up (helpers.ts, tick),
 * and then the field's own step 15 of its barriers, which takes out of `passing` who is once clear.
 */
function step(f: LordFixture): void {
  tick(f);
  barriersStep(f.state, f.ctx);
}

function run(f: LordFixture, holds: () => boolean, what: string): void {
  const limit = f.ctx.ticks(f.data.number('lord_level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (holds()) return;
    step(f);
  }
  throw new Error(`never reached: ${what}`);
}

/** The place on a row's spine where the knight stands from the tell: a step past the gap, on the gate's right. */
function spine(f: LordFixture): Vec {
  const ring = f.state.boss!.ring!;
  return { x: ring.x + gap! / 2 + 1, y: ring.y };
}

/** Vane at the first tick of V3's tell, the field's own raise and lower in the scene. `at`: where the knight stands. */
function scene(at: (f: LordFixture) => Vec): LordFixture {
  const f = lordFixture({ rider: true });
  const real = f.ctx.modules.field as { raise?: typeof field.raise; lower?: typeof field.lower };
  real.raise = field.raise;
  real.lower = field.lower;
  enter(f);
  toPhase(f, 2);
  expect(own(f)).toMatchObject({ phase: 2, step: 'tell', card: 'V3' });
  rideTo(f, at(f));
  return f;
}

/** The scene of the fault: the knight on a row's spine from the tell. */
const struck = (): LordFixture => scene(spine);
/** Its twin with nobody under the tips: the knight in the clean middle. */
const clean = (): LordFixture => scene((f) => ({ x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y }));

/** Run the scene to the lock: the tick after the tips breach. Gives the tick the strike began at. */
function toLock(f: LordFixture): number {
  run(f, () => own(f).step === 'strike' && own(f).card === 'V3', 'the strike of V3');
  const began = f.state.clock.tick;
  for (let i = 0; i <= f.ctx.ticks(stampS!); i++) step(f);
  expect(f.state.clock.tick - began).toBe(f.ctx.ticks(stampS!) + 1);
  return began;
}

/** The row's barrier the knight's place lies under, and the other one. */
function rowsAt(f: LordFixture, p: Vec): { under: Barrier; other: Barrier } {
  const rows = barriers(f);
  expect(rows).toHaveLength(2);
  const under = rows.find((b) => solidGap(b.shape, p.x, p.y, body(f)) < 0);
  const other = rows.find((b) => b !== under);
  if (!under || !other) throw new Error('the place lies under no row, or under both');
  return { under, other };
}

describe('V3 Pike Wall when its tips land on the knight (the lead\'s rule of Dec 5, 2026, 9:42 AM MT)', () => {
  it('1. the Heavy lands once', () => {
    const f = struck();
    run(f, () => own(f).step === 'recovery' && own(f).card === 'V3', 'the recovery of V3');
    expect(events(f, 'riderHit')).toMatchObject([{ class: 'Heavy', attack: 'Pike Wall' }]);
    run(f, () => own(f).step === 'tell', 'the next tell');
    expect(events(f, 'riderHit')).toHaveLength(1);
  });

  it('2. both rows stand from the lock to the recovery\'s end, as they do when the tips land on nobody', () => {
    const f = struck();
    const twin = clean();
    // The card's two segments, as the tell drew them.
    const told = hazards(f).map((h) => h.shape);
    expect(told).toHaveLength(2);
    const began = toLock(f);
    expect(toLock(twin)).toBe(began);
    expect(events(f, 'riderHit')).toHaveLength(1);
    expect(events(twin, 'riderHit')).toHaveLength(0);
    // At the lock: two rows, each one of the card's two segments, each a barrier of the field.
    expect(pikes(f)).toHaveLength(2);
    // A segment is told as its rectangle (the contract's box: the keeper's row O823); a row that blocks is
    // a solid of the field, a capsule and no box (types.ts, SolidShape): the capsule that lies in its
    // segment's rectangle, as wide as it and drawn in at both ends (the lords' geometry.ts, lane).
    pikes(f).forEach((p, i) => {
      const box = told[i]!;
      const row = p.shape;
      if (box.kind !== 'box' || row.kind !== 'capsule') throw new Error(`a segment is told as a ${box.kind} and its row stands as a ${row.kind}`);
      const half = Math.hypot(box.hx, box.hy);
      expect(half).toBeGreaterThanOrEqual(box.w);
      const part = (half - box.w) / half;
      expect(row.r).toBeCloseTo(box.w);
      expect(row.x0).toBeCloseTo(box.x - box.hx * part);
      expect(row.y0).toBeCloseTo(box.y - box.hy * part);
      expect(row.x1).toBeCloseTo(box.x + box.hx * part);
      expect(row.y1).toBeCloseTo(box.y + box.hy * part);
    });
    expect(pikes(f).every((p) => p.solid && p.barrier !== undefined)).toBe(true);
    expect(barriers(f).map((b) => b.id).sort()).toEqual(pikes(f).map((p) => p.barrier!).sort());
    // The same rows, the same ticks and the same solids as the twin's.
    expect(pikes(f).map(({ barrier: _b, ...row }) => row)).toEqual(pikes(twin).map(({ barrier: _b, ...row }) => row));
    expect(barriers(f).map((b) => b.shape)).toEqual(barriers(twin).map((b) => b.shape));
    // No tip is left to hurt.
    expect(hazards(f)).toHaveLength(0);
    // They stand on every tick to the recovery's end, and are gone with it.
    const end = began + f.ctx.ticks(strikeS!) + f.ctx.ticks(recoveryS!);
    expect(pikes(f).every((p) => p.until === end)).toBe(true);
    while (f.state.clock.tick < end - 1) {
      step(f);
      expect(pikes(f)).toHaveLength(2);
      expect(barriers(f)).toHaveLength(2);
      expect(solidsOf(f.state)).toHaveLength(2);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'V3' });
    step(f);
    expect(f.state.clock.tick).toBe(end);
    expect(own(f).step).not.toBe('recovery');
    expect(pikes(f)).toHaveLength(0);
    expect(barriers(f)).toHaveLength(0);
    expect(solidsOf(f.state)).toHaveLength(0);
  });

  it('3. the segment under the rider is not solid to him until he has left its footprint once, and is solid to him after', () => {
    const f = struck();
    const at = spine(f);
    toLock(f);
    // "do not move or pin the rider" (l.88): he stands where he stood.
    expect(f.state.rider.pos).toEqual(at);
    const { under, other } = rowsAt(f, at);
    const passes = (b: Barrier): boolean => barriers(f).find((x) => x.id === b.id)?.passing?.includes(RIDER_PASSING) ?? false;
    expect(passes(under)).toBe(true);
    expect(passes(other)).toBe(false);
    // He stays under it: it stays non-solid to him, and he is not moved.
    step(f);
    step(f);
    expect(passes(under)).toBe(true);
    expect(f.state.rider.pos).toEqual(at);
    // He leaves its footprint once (the clean middle): from then on it is solid to him.
    const ring = f.state.boss!.ring!;
    rideTo(f, { x: ring.x, y: ring.y });
    expect(placeFree(barriers(f), ring.x, ring.y, body(f))).toBe(true);
    step(f);
    expect(passes(under)).toBe(false);
    expect(passes(other)).toBe(false);
    // ... and stays so where he comes under it again: the place he stood at is not free to him.
    rideTo(f, at);
    step(f);
    expect(passes(under)).toBe(false);
    // The card is still under way and its rows stand.
    expect(own(f).card).toBe('V3');
    expect(['strike', 'recovery']).toContain(own(f).step);
    expect(pikes(f)).toHaveLength(2);
    const solidToHim = solidsOf(f.state).filter((s) => stopsGround(s) && !(s as Barrier).passing?.includes(RIDER_PASSING));
    expect(solidToHim).toHaveLength(2);
    expect(placeFree(solidToHim, at.x, at.y, body(f))).toBe(false);
  });

  it('4. every other body is blocked from the lock', () => {
    const f = struck();
    const at = spine(f);
    const ring = f.state.boss!.ring!;
    // A body outside both footprints at the lock: in the clean middle.
    const foe = regular(f, { x: ring.x, y: ring.y });
    toLock(f);
    const rows = barriers(f);
    expect(rows).toHaveLength(2);
    for (const b of rows) expect(solidGap(b.shape, foe.pos.x, foe.pos.y, foe.radius)).toBeGreaterThanOrEqual(0);
    // Both rows are solids of the level that stop the ground, and nobody but the knight passes one.
    const solids = solidsOf(f.state);
    expect(solids.map((s) => s.id).sort()).toEqual(rows.map((b) => b.id).sort());
    for (const s of solids) expect(stopsGround(s)).toBe(true);
    expect(rows.flatMap((b) => b.passing ?? [])).toEqual([RIDER_PASSING]);
    // The body may enter neither row: the place the knight stands at, and its mirror on the other row.
    expect(placeFree(solids, at.x, at.y, foe.radius)).toBe(false);
    expect(placeFree(solids, ring.x - (at.x - ring.x), at.y, foe.radius)).toBe(false);
    // ... on every tick to the recovery's end.
    while (own(f).step === 'strike' || own(f).step === 'recovery') {
      expect(placeFree(solidsOf(f.state), at.x, at.y, foe.radius)).toBe(false);
      expect(barriers(f).some((b) => b.passing?.includes(foe.id))).toBe(false);
      step(f);
    }
  });

  it('5. the moments propsRise and propsSink are said once each', () => {
    const f = struck();
    toLock(f);
    expect(beats(f, 'propsRise')).toBe(1);
    expect(beats(f, 'propsSink')).toBe(0);
    run(f, () => own(f).step !== 'strike' && own(f).step !== 'recovery', 'the recovery ends');
    expect(beats(f, 'propsRise')).toBe(1);
    expect(beats(f, 'propsSink')).toBe(1);
    run(f, () => own(f).step === 'tell', 'the next tell');
    expect(beats(f, 'propsRise')).toBe(1);
    expect(beats(f, 'propsSink')).toBe(1);
  });

  it('6. propsRise is said on the lock\'s tick and on no later step of the strike', () => {
    const f = struck();
    const began = toLock(f);
    const lock = f.state.clock.tick;
    // Said on the lock's own tick: not before it (the twin's test of the unhit rows holds the same), once at it.
    expect(beats(f, 'propsRise')).toBe(1);
    const end = began + f.ctx.ticks(strikeS!);
    // The strike has steps left after the lock: the fault said the moment on each of them.
    expect(end - lock).toBeGreaterThan(1);
    while (f.state.clock.tick < end) {
      step(f);
      expect(beats(f, 'propsRise')).toBe(1);
    }
    expect(own(f).step).toBe('recovery');
  });
});
