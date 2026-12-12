// THE LINES OF src/sim/weapons/pyre_nova.ts THAT A ONE-LINE CHANGE LEFT GREEN, EACH HELD HERE BY A TEST OF ITS
// OWN (the keeper's lot PV, his mail of Dec 11, 2026, 11:56 PM MT: "every one-line change of a rule ... for
// the live ones write the tests that hold them, tests alone"). Tests alone: no line of src is changed.
// Found by 102 one-line changes of pyre_nova.ts l.23 to l.84, each ridden against the 24 test files that went
// red with a throw laid in the weapon's step and in `bandAt` (of 91 ridden so, each alone): 96 were caught, 6
// were not. Three of the 6 are held here (l.23, l.36, l.63), each on a bed the data does not hold as it stands
// and that says so in its name: as the data stands the three lines give the same either way. Three change no
// outcome and are named in the builder's record with the reason of each (l.60, l.66, l.72).
// The plan by file and line (the words stand in the plan):
//   game-plan/BALANCE-weapons.md l.130 (the row `pyre` of the timing table: the radius the ring grows from,
//     `w_pyre_ring_from_L`; the second ring's time after the first, `w_pyre_second_ring_after_s`),
//     l.438 (`w_pyre_radius_cap_L`), l.79 (`weapon_anim_scale_rule`).
//   game-plan/BALANCE-build.md l.35 (the period and `cooldown_min_s`), l.36 (Area).
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); no test here reads the view.
// Every loop is a count of ticks or rows. No number of the game is typed: every length, time and count is read
// from the data; a setting or a word of the plan's prose moved in memory is put back in `finally`.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber, settings, views } from '../../../src/data/index';
import type { Setting } from '../../../src/data/index';
import { bandAt } from '../../../src/sim/weapons/pyre_nova';
import { checkRows, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'pyre_nova';
const rows = checkRows(ID);
/** l.130, the notes' column: the radius the ring grows from, and the second ring's time after the first. */
const fromL = proseNumber('w_pyre_ring_from_L');
const secondS = proseNumber('w_pyre_second_ring_after_s');
const SECOND = 'w_pyre_second_ring_after_s';

/** The test's own nudge either side of a limit, a share of a length; a half; twice. No number of the game. */
const HAIR = 1 / 16;
const HALF = 1 / 2;
const TWICE = 2;
/** The decimal places two lengths are held equal to. The test's own. */
const DIGITS = 9;
/** One tick of the weapons' step; the ticks a ride is watched past a change of the rate. The test's own counts. */
const A_TICK = 1;
const SPARE = 2;
/** An attack of one ring. A count, no number of the game. */
const ONE_RING = 1;
/** Nought: no offset across, the least an inner edge may be. The test's own. */
const NOUGHT = 0;

/** The times the plan gives a fixture, in ticks, read from the data and the fixture's rate, never from the weapon (as `laid` of pyre_nova_anim_scale.test.ts). */
interface Times { gap: number; wind: number; span: number; scale: number }
function laid(fx: WeaponFixture, r: CheckRow): Times {
  const period = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_pyre_cooldown_s', r) / fx.state.build.derived.attackRateMult);
  const anim = settingNumber('w_pyre_anim_s');
  const scale = period < anim ? period / anim : 1;
  return { scale, gap: fx.ctx.ticks(period), wind: fx.ctx.ticks(settingNumber('w_pyre_windup_s') * scale), span: fx.ctx.ticks(settingNumber('w_pyre_hit_s') * scale) };
}

/** The last radius of a fixture (BALANCE-build.md l.36; BALANCE-weapons.md l.438), read from the data and the fixture's build (as `lastOf` of pyre_nova_anim_scale.test.ts). */
function lastOf(fx: WeaponFixture, r: CheckRow): number {
  const base = rowSetting('w_pyre_radius_L', r);
  const window = fx.state.view.base;
  const hold = Math.max(base, settingNumber('area_local_short_side_share') * Math.min(window.w, window.h));
  return Math.min(base * fx.state.build.derived.areaMult, hold, settingNumber('w_pyre_radius_cap_L'));
}

/** The outer edges of the rings the weapon lists on the tick last run. */
const outers = (fx: WeaponFixture): number[] => fx.state.shapes.flatMap((s) => (s.weapon === ID && s.shape.kind === 'ring' ? [s.shape.rOuter] : []));
/** The ticks the tells listed on the tick last run stand from, in rising order, each once. */
const tellStarts = (fx: WeaponFixture): number[] => [...new Set(fx.state.shapes.flatMap((s) => (s.weapon === ID && s.phase === 'tell' ? [s.from] : [])))].sort((a, b) => a - b);
/** The hits of a body that are no status's. */
const landed = (fx: WeaponFixture, id: number): number => fx.hits.filter((h) => h.enemyId === id && h.kind !== 'status').length;

/** A setting that is one number, moved in memory for one asking and put back. */
function moved<T>(name: string, to: number, ask: () => T): T {
  const s = (settings as Record<string, Setting | undefined>)[name];
  if (!s || typeof s.value !== 'number') throw new Error(`The data holds no one number ${name}`);
  const kept = s.value;
  s.value = to;
  try {
    return ask();
  } finally {
    s.value = kept;
  }
}

/** A value of the plan's prose that is one number, moved in memory for one asking and put back. */
function movedWord<T>(name: string, to: number, ask: () => T): T {
  const p = (views.prose as unknown as Record<string, { value?: number } | undefined>)[name];
  if (!p || typeof p.value !== 'number') throw new Error(`The plan's prose holds no one number ${name}`);
  const kept = p.value;
  p.value = to;
  try {
    return ask();
  } finally {
    p.value = kept;
  }
}

describe('pyre_nova.ts, the ring: the lines a one-line change left green (BALANCE-weapons.md l.130, l.438, l.79)', () => {
  for (const r of rows) {
    it(`${r.label}, BALANCE-weapons.md l.438 ("whatever Area gives") and pyre_nova.ts l.23, \`w_pyre_radius_cap_L\` moved in memory to half of \`w_pyre_ring_from_L\`: every tick of the first ring's growth lists every ring's outer edge on the moved cap and never past it, and a body between the moved cap and \`w_pyre_ring_from_L\` is not hit`, () => {
      const cap = fromL * HALF;
      // The premise: the moved cap lies under the radius the ring grows from, and under the row's own radius.
      expect(cap * (1 + HAIR)).toBeLessThan(fromL);
      expect(cap).toBeLessThan(rowSetting('w_pyre_radius_L', r));
      moved('w_pyre_radius_cap_L', cap, () => {
        const fx = weaponFixture(ID, r.rank, r.form);
        const t = laid(fx, r);
        const away = (cap + fromL) * HALF;
        const foe = still(fx, away, NOUGHT);
        // The premise: the body's near edge lies past the moved cap.
        expect(away - foe.hurtRadius).toBeGreaterThan(cap * (1 + HAIR));
        run(fx, t.wind);
        expect(outers(fx)).toEqual([]);
        for (let i = 0; i < t.span; i++) {
          run(fx, A_TICK);
          const shown = outers(fx);
          // The first ring grows on this tick; on the row of more rings a later ring may grow beside it.
          expect(shown.length, `tick ${i} of the growth`).toBeGreaterThanOrEqual(ONE_RING);
          for (const outer of shown) expect(outer, `tick ${i} of the growth`).toBeCloseTo(cap, DIGITS);
        }
        expect(landed(fx, foe.id)).toBe(0);
      });
    });
  }

  it('pyre_nova.ts l.23 (`bandAt`, "reaching the last radius on the span\'s last tick"), a last radius of half of `w_pyre_ring_from_L`: on every tick of the row\'s hit span the outer edge stands on the last radius and the inner edge inside it and never under nought', () => {
    const fx = weaponFixture(ID, rows[0]!.rank, rows[0]!.form);
    const span = fx.ctx.ticks(settingNumber('w_pyre_hit_s'));
    const last = fromL * HALF;
    expect(span).toBeGreaterThan(A_TICK);
    for (let into = 0; into < span; into++) {
      const { inner, outer } = bandAt(last, into, span);
      expect(outer, `tick ${into}`).toBeCloseTo(last, DIGITS);
      expect(inner, `tick ${into}`).toBeLessThanOrEqual(outer);
      expect(inner, `tick ${into}`).toBeGreaterThanOrEqual(NOUGHT);
    }
  });

  for (const r of rows.filter((row) => row.form === 'evolved')) {
    it(`${r.label}, BALANCE-weapons.md l.130 ("the second ring starts 0.50 s after the first") and pyre_nova.ts l.36, \`${SECOND}\` moved in memory to twice its own: the second ring's tell stands from that many ticks after the first ring's, and from no sooner`, () => {
      const after = secondS * TWICE;
      // The premise: the row holds a ring after the first.
      expect(settingNumber('w_pyre_rings_evolved')).toBeGreaterThan(ONE_RING);
      // The premise: the moved time is no other word of the row `pyre` of l.130.
      expect(after).not.toBe(fromL);
      movedWord(SECOND, after, () => {
        const fx = weaponFixture(ID, r.rank, r.form);
        const t = laid(fx, r);
        expect(t.scale).toBe(1);
        const first = fx.state.clock.tick;
        const second = first + fx.ctx.ticks(after);
        // The premise: the second ring's clock starts before the next attack's.
        expect(second).toBeLessThan(first + t.gap);
        const starts = new Set<number>();
        for (let i = first; i <= second; i++) {
          run(fx, A_TICK);
          for (const s of tellStarts(fx)) starts.add(s);
        }
        expect([...starts].sort((a, b) => a - b)).toEqual([first, second]);
      });
    });
  }

  for (const r of rows) {
    it(`${r.label}, BALANCE-weapons.md l.79 and pyre_nova.ts l.63, the rate laid by hand past every build (the PICK of pyre_nova_anim_scale.test.ts) WHILE THE FIRST RING GROWS, so that its scaled wind-up and growth are already over: on the ticks after, no ring is listed past the last radius`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const own = laid(fx, r);
      expect(own.scale).toBe(1);
      const last = lastOf(fx, r);
      const elapsed = own.wind + Math.floor(own.span * HALF);
      run(fx, elapsed);
      // The premise: the first ring is listed and grows; the next attack starts on none of the ticks watched.
      expect(outers(fx).length).toBe(1);
      expect(elapsed + SPARE).toBeLessThan(own.gap);
      fx.state.build.derived.attackRateMult = rowSetting('w_pyre_cooldown_s', r) / settingNumber('cooldown_min_s');
      const fast = laid(fx, r);
      // The premise: under the laid rate the times are scaled, and the first ring's scaled wind-up and growth are over.
      expect(fast.scale).toBeLessThan(1);
      expect(elapsed).toBeGreaterThanOrEqual(fast.wind + fast.span);
      expect(lastOf(fx, r)).toBe(last);
      for (let i = 0; i < SPARE; i++) {
        run(fx, A_TICK);
        for (const outer of outers(fx)) expect(outer, `tick ${i} after the rate was laid`).toBeLessThanOrEqual(last * (1 + HAIR));
      }
    });
  }
});
