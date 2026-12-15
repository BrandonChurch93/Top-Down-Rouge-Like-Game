// THE BIRDS THAT WAIT: A FALCON THAT IS NOT IN A DIVE IS IN THE RULES' LIST OF SHAPES.
//
// WHY THIS FILE: the keeper's row O2951, its first thing (the lead's order of Dec 10, 2026; his wb127 of Dec 13,
// 2026, 2:25 AM MT): "the birds are drawn by nothing today", since src/sim/weapons/storm_falcons.ts listed a
// bird only from the tick its dive begins (src/world/effects/falcons.ts, "NOT LAID, AND WHY").
//
// THE PLAN: game-plan/BALANCE-weapons.md l.137 ("Each falcon circles 1.2 L from the knight", "Falcons circle
// the knight; a dive leaves him"), l.766 (`w_falcons_orbit_L`), l.782 ("holds circling when empty");
// game-plan/SOUND.md l.317 ("All the time the weapon is carried"). The contract's word for such a shape:
// src/sim/contract/types.ts, WeaponShape.phase, "'armed' while it waits". The plan names no shape: the shape
// is the PICK of storm_falcons.ts at the line that lays it, as the effects' painter asked it (his line of
// Dec 13, 2026, 2:28 AM MT).
//
// WHAT IS HELD, one clause a test, for every row of the Falcons' check (the ranks and the Storm Eagles) and
// for The Wild Hunt, whose falcons are the same flock (the_wild_hunt.ts, `flock`):
//  1. with nothing in reach, on every tick the weapon is carried the list holds one waiting shape for each
//     bird: the word of each says its number among the flock and the flock's count, every number once;
//  2. a waiting shape is a circle at its bird's perch as the knight stands and faces on that tick, of the
//     strike circle's radius, also after he has turned;
//  3. it says the phase `armed`, no flight and no show; it is from the tick the bird joined and until the
//     tick it is said on;
//  4. a bird keeps one id for its whole wait, and no two birds share one;
//  5. on the tick a bird's dive is born its waiting shape is gone from the list and the others stay, and the
//     dive's shapes hold other ids;
//  6. when the bird is back its waiting shape is listed again from that tick, under an id not seen before;
//  7. the waiting shape's radius is the radius of the dive's own shape;
//  8. (the Falcons alone: a rank adds a bird) when the flock's count changes, every waiting shape is a new
//     one from that tick: a new id and a word of the new count.
//  9. the weapons' door (the contract's `shapeHits`; shape_hits.ts) says of every waiting shape, on every
//     tick: it hits nothing. One rule that is not the weapons' reads the list and asks that door of each shape
//     (src/sim/contract/README.md, row W1: the pop of Fae Glamour): a bird that waits pops nothing.
// That no hit moves by it is held by tests/sim/weapons/hits_before.test.ts (the three flocks are rows of it).
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW): no test here is about the
// view. Every loop is a count of ticks, rows or birds. No number of the game is typed: every length, time and
// count is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { shapeHits } from '../../../src/sim/contract/index';
import type { Vec, WeaponShape } from '../../../src/sim/contract/index';
import { TURN, facingAngle } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, forward, fusionRow, ridden, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const orbit = settingNumber('w_falcons_orbit_L');
const strike = settingNumber('w_falcons_strike_radius_L');
const reach = settingNumber('aim_reach_strongest_L');

/** The counts of a list the tests name, and one tick. No number of the game. */
const NONE = 0;
const ONE = 1;
/** A share of the reach, where a body stands to be dived at. The test's own. */
const HALF = 1 / 2;
/** The decimal places two lengths are held equal to. The test's own. */
const DIGITS = 9;
/** A way forward off both of the field's axes, of length 1. The test's own. */
const SLANT: Vec = { x: 3 / 5, y: 4 / 5 };

/** A flock: the weapon, its rows, the birds of a row, and the ticks of the watch (one dive cooldown of the row). */
interface FlockCase { id: string; rows: CheckRow[]; birds: (r: CheckRow) => number; seconds: (r: CheckRow) => number }
const FLOCKS: FlockCase[] = [
  { id: 'storm_falcons', rows: checkRows('storm_falcons'), birds: (r) => rowSetting('w_falcons_count', r), seconds: (r) => rowSetting('w_falcons_dive_s', r) },
  { id: 'the_wild_hunt', rows: [fusionRow('the_wild_hunt')], birds: () => settingNumber('f_wildhunt_falcons'), seconds: () => settingNumber('f_wildhunt_dive_s') },
];

/** The word of a waiting shape: the bird's number among the flock (from nought) and the flock's count. */
const WORD = /^perch (\d+) of (\d+)$/;
interface Wait { shape: WeaponShape; bird: number; of: number }
/** The waiting shapes of the weapon in the list as it stands, in the order of the birds. */
function waits(fx: WeaponFixture, id: string): Wait[] {
  const out: Wait[] = [];
  for (const shape of fx.state.shapes) {
    if (shape.weapon !== id) continue;
    const m = WORD.exec(shape.what ?? '');
    if (m) out.push({ shape, bird: Number(m[ONE]), of: Number(m[ONE + ONE]) });
  }
  return out.sort((a, b) => a.bird - b.bird);
}
/** The weapon's other shapes in the list: its dives, its tells and what else it lays. */
const others = (fx: WeaponFixture, id: string): WeaponShape[] => fx.state.shapes.filter((s) => s.weapon === id && !WORD.test(s.what ?? ''));
/** The tick the last `run` of one tick fired on. */
const fired = (fx: WeaponFixture): number => fx.state.clock.tick - ONE;
/** The perch of the bird `k` of `n` as the knight stands and faces now (BALANCE-weapons.md l.766; storm_falcons.ts, `perch`). */
const perchOf = (fx: WeaponFixture, k: number, n: number): Vec => {
  const a = facingAngle(fx.state) + (k * TURN) / n;
  return { x: fx.state.rider.pos.x + orbit * cos(a), y: fx.state.rider.pos.y + orbit * sin(a) };
};
/** A still body ahead of the knight, in reach. */
const foeInReach = (fx: WeaponFixture) => {
  const way = forward(fx);
  return still(fx, way.x * reach * HALF, way.y * reach * HALF);
};
/** The numbers nought to n - 1. */
const upTo = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

for (const flockCase of FLOCKS) {
  const { id } = flockCase;
  describe(`${id}.ts: a bird that is not in a dive is in the list of shapes (BALANCE-weapons.md l.137, l.766, l.782; SOUND.md l.317; the PICK of storm_falcons.ts)`, () => {
    it('the check holds rows, and every row holds a bird', () => {
      expect(flockCase.rows.length).toBeGreaterThan(NONE);
      for (const r of flockCase.rows) expect(flockCase.birds(r)).toBeGreaterThan(NONE);
    });

    for (const r of flockCase.rows) {
      const n = flockCase.birds(r);
      const bed = (): { fx: WeaponFixture; watch: number } => {
        const fx = weaponFixture(id, r.rank, r.form);
        return { fx, watch: fx.ctx.ticks(flockCase.seconds(r)) };
      };

      it(`${r.label}, 1: nothing in reach: on every tick one waiting shape for each of its ${n} birds, its word the bird's number of the count, every number once`, () => {
        const { fx, watch } = bed();
        expect(watch).toBeGreaterThan(NONE);
        for (let t = NONE; t < watch; t++) {
          run(fx, ONE);
          const w = waits(fx, id);
          expect(w.map((x) => x.bird)).toEqual(upTo(n));
          expect(w.every((x) => x.of === n)).toBe(true);
          expect(others(fx, id)).toEqual([]);
        }
      });

      it(`${r.label}, 2: a waiting shape is a circle at its bird's perch as the knight stands and faces on that tick, of the strike circle's radius, also after he has turned`, () => {
        const { fx, watch } = bed();
        const look = (): void => {
          run(fx, ONE);
          const w = waits(fx, id);
          expect(w.length).toBe(n);
          for (const x of w) {
            const s = x.shape.shape;
            expect(s.kind).toBe('circle');
            if (s.kind !== 'circle') continue;
            const p = perchOf(fx, x.bird, n);
            expect(s.x).toBeCloseTo(p.x, DIGITS);
            expect(s.y).toBeCloseTo(p.y, DIGITS);
            expect(s.r).toBeCloseTo(strike, DIGITS);
          }
        };
        for (let t = NONE; t < watch; t++) look();
        const before = waits(fx, id).map((x) => x.shape.shape);
        ridden(fx, SLANT.x, SLANT.y);
        for (let t = NONE; t < watch; t++) look();
        // The case bites: the turn moved a perch.
        expect(waits(fx, id).map((x) => x.shape.shape)).not.toEqual(before);
      });

      it(`${r.label}, 3: a waiting shape says the phase armed, no flight and no show; from the tick the bird joined, until the tick it is said on`, () => {
        const { fx, watch } = bed();
        run(fx, ONE);
        const joined = fired(fx);
        for (let t = NONE; t < watch; t++) {
          const w = waits(fx, id);
          expect(w.length).toBe(n);
          for (const x of w) {
            expect(x.shape.phase).toBe('armed');
            expect('flight' in x.shape).toBe(false);
            expect('show' in x.shape).toBe(false);
            expect('sinceTurn' in x.shape).toBe(false);
            expect(x.shape.from).toBe(joined);
            expect(x.shape.until).toBe(fired(fx));
          }
          run(fx, ONE);
        }
      });

      it(`${r.label}, 4: a bird keeps one id for its whole wait, and no two birds share one`, () => {
        const { fx, watch } = bed();
        run(fx, ONE);
        const first = waits(fx, id).map((x) => x.shape.id);
        expect(first.length).toBe(n);
        expect(new Set(first).size).toBe(n);
        for (let t = NONE; t < watch; t++) {
          run(fx, ONE);
          expect(waits(fx, id).map((x) => x.shape.id)).toEqual(first);
        }
      });

      it(`${r.label}, 5: on the tick a bird's dive is born its waiting shape is gone and the others stay; the dive's shapes hold other ids`, () => {
        const { fx } = bed();
        run(fx, ONE);
        const first = waits(fx, id);
        expect(first.length).toBe(n);
        foeInReach(fx);
        run(fx, ONE);
        const now = waits(fx, id);
        const dive = others(fx, id);
        // The case is the one named: a dive was born on this tick.
        expect(dive.length).toBeGreaterThan(NONE);
        expect(dive.every((s) => s.from === fired(fx))).toBe(true);
        expect(now.length).toBe(n - ONE);
        const stayed = first.filter((x) => now.some((y) => y.bird === x.bird));
        expect(now.map((x) => x.shape.id)).toEqual(stayed.map((x) => x.shape.id));
        const waitIds = first.map((x) => x.shape.id);
        expect(dive.filter((s) => waitIds.includes(s.id))).toEqual([]);
      });

      it(`${r.label}, 6 and 7: the bird that dived is back: its waiting shape is listed again from that tick under an id not seen before; its radius is the radius of the dive's own shape`, () => {
        const { fx, watch } = bed();
        run(fx, ONE);
        const first = waits(fx, id);
        const foe = foeInReach(fx);
        run(fx, ONE);
        const away = first.filter((x) => !waits(fx, id).some((y) => y.bird === x.bird));
        expect(away.length).toBe(ONE);
        const bird = away[NONE]!.bird;
        const diveRadius = others(fx, id).map((s) => s.shape).filter((s) => s.kind === 'circle').map((s) => (s.kind === 'circle' ? s.r : NONE));
        expect(diveRadius.length).toBeGreaterThan(NONE);
        // The foe is taken off the field, so no later dive is born: the bird comes back and waits.
        const seen = new Set<number>(first.map((x) => x.shape.id));
        let back: Wait | undefined;
        for (let t = NONE; t < watch + watch && back === undefined; t++) {
          foe.gone = true;
          run(fx, ONE);
          back = waits(fx, id).find((x) => x.bird === bird);
          if (back === undefined) for (const x of waits(fx, id)) seen.add(x.shape.id);
        }
        expect(back).toBeDefined();
        expect(back!.shape.from).toBe(fired(fx));
        expect(seen.has(back!.shape.id)).toBe(false);
        expect(waits(fx, id).length).toBe(n);
        for (const radius of diveRadius) expect(back!.shape.shape.kind === 'circle' ? back!.shape.shape.r : NONE).toBe(radius);
      });

      it(`${r.label}, 9: the weapons' door says of every waiting shape on every tick: it hits nothing (the contract's \`shapeHits\`), a foe in reach and dives flying or none`, () => {
        const { fx, watch } = bed();
        let asked = NONE;
        for (let t = NONE; t < watch + watch; t++) {
          // Half the watch with nothing in reach, half with a body the birds dive at.
          if (t === watch) foeInReach(fx);
          run(fx, ONE);
          for (const x of waits(fx, id)) {
            asked += ONE;
            expect(shapeHits(fx.state, fx.ctx, x.shape), `the bird ${x.bird} at tick ${fired(fx)}`).toBe(false);
          }
        }
        expect(asked).toBeGreaterThan(watch);
      });
    }
  });
}

describe('storm_falcons.ts: a rank adds a bird: every waiting shape is a new one from that tick (SOUND.md l.316, "a rank adds a falcon ... a new bird joins the circle")', () => {
  const rows = checkRows('storm_falcons').filter((r) => r.form === 'base');
  const birds = (r: CheckRow) => rowSetting('w_falcons_count', r);
  const steps = rows.slice(ONE).map((r, i) => ({ from: rows[i]!, to: r })).filter((s) => birds(s.to) !== birds(s.from));

  it('the check holds a rank that changes the count of birds', () => {
    expect(steps.length).toBeGreaterThan(NONE);
  });

  for (const s of steps) {
    it(`8: from ${s.from.label} to ${s.to.label}: ${birds(s.from)} birds become ${birds(s.to)}: every waiting shape is new, from that tick, its word of the new count`, () => {
      const fx = weaponFixture('storm_falcons', s.from.rank, s.from.form);
      run(fx, ONE);
      run(fx, ONE);
      const before = waits(fx, 'storm_falcons');
      expect(before.length).toBe(birds(s.from));
      fx.state.build.weapons[NONE]!.rank = s.to.rank;
      weapons.rebuild(fx.state, fx.ctx);
      run(fx, ONE);
      const after = waits(fx, 'storm_falcons');
      expect(after.map((x) => x.bird)).toEqual(upTo(birds(s.to)));
      expect(after.every((x) => x.of === birds(s.to))).toBe(true);
      expect(after.every((x) => x.shape.from === fired(fx))).toBe(true);
      const old = before.map((x) => x.shape.id);
      expect(after.filter((x) => old.includes(x.shape.id))).toEqual([]);
    });
  }
});
