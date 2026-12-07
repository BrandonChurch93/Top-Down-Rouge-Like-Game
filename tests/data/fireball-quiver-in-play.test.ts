// The Fireball's rule of words `w_fireball_quiver_rule` ("one child blast per extra"; game-plan/
// BALANCE-weapons.md l.346: "before evolving, each Quiver extra throws one more ball at the next densest spot
// at `quiver_extra_hit_share`; after evolving, each extra adds one child blast on a diagonal"), measured in
// play on the Fireball itself. The weapons' test of the fusion holds it for the Comet Flail
// (tests/sim/weapons/fusions.test.ts, "each Quiver extra hurls one more ball ..."); no test of
// tests/sim/weapons/fireball.test.ts names the Quiver. This test writes the plan's sentence out for itself and
// counts what one cast lands on still foes, at every rank of the Quiver (`relic_quiver`: the extras a rank
// gives; `quiver_extra_hit_share`: the share of that rank).
//
// THE CAP OF THE QUIVER'S HITS ON ONE FOE (the lead's ruling of Dec 7, 2026, 11:58 AM MT, on game-plan/
// BALANCE-build.md l.24, "On a single target, `quiver_extra_same_target_cap` = 1 Quiver hit per weapon cycle, in
// spawn order; unused extras can still hit other enemies": "THE CAP HOLDS FOR THE FIREBALL, before and after
// evolving. Of the Quivers extras of one cast a foe takes at most ONE hit at the share"): where these beds held
// one hit at the share for EACH extra on one foe, they hold the cap (the lead's order, (3): "holds the build
// and not the plan at l.94 to l.104 and l.133 to l.157").
//
// THREE BEDS, each laid from lengths the data gives:
//   one lone foe (before evolving): it takes one ball whole and, of the extras, the cap at the share;
//   two foes mirrored about the knight (before evolving): each takes of the extras no more than the cap, and
//     the foe the whole ball did not take is not left out: the next densest spot is its own, as near as the
//     first's;
//   a cross of five foes that one spot of the grid alone holds whole (after evolving): the foe at its middle
//     takes every blast of the row (`w_fireball_blasts_evolved`) whole and, of the extras, the cap at the share.
// NOT measured: WHERE on a diagonal a child stands (the plan names no order; the weapons' PICK, fireball.ts
// l.76); a critical hit (laid out of the bed). THE QUIVER IS THE GAME'S OWN: the bed carries the relic
// `relic_quiver` at a rank and the game makes the build's figures from it (src/sim/weapons/stats.ts); the
// extras and the share this test expects are read from the plan's two rows, apart from that. No number of the
// game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../src/data/index';
import { weapons } from '../../src/sim/weapons/index';
import { checkRows, rowSetting, run, still, weaponFixture } from '../sim/weapons/helper';
import type { CheckRow, WeaponFixture } from '../sim/weapons/helper';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These run the weapon's own loop.
const RUNS_THE_LOOP_MS = 240_000;

const RULE = 'w_fireball_quiver_rule';
const ID = 'fireball';
const QUIVER = 'relic_quiver';
const PER_CENT = 100;
const S = settings as unknown as Record<string, { value: unknown } | undefined>;
const reach = settingNumber('aim_reach_densest_L');
const grid = settingNumber('aim_densest_grid_L');
/** The Quiver's hits one foe takes of one cast (BALANCE-build.md l.24). */
const cap = settingNumber('quiver_extra_same_target_cap');
/** A place on the search's grid, half the reach from the knight. */
const HALF = grid * Math.round(reach / 2 / grid);

/** The Quiver's ranks: the extras each gives and the share of an extra's hit, as the plan's two rows give them. */
function quiverRanks(): { label: string; rank: number; extras: number; share: number }[] {
  const extras = S[QUIVER]?.value as Record<string, number>;
  const shares = S['quiver_extra_hit_share']?.value as number[];
  const labels = Object.keys(extras);
  if (labels.length === 0 || labels.length !== shares.length) throw new Error('The Quiver\'s ranks and its shares are not one for one');
  return labels.map((label, i) => ({ label, rank: i + 1, extras: extras[label]!, share: shares[i]! / PER_CENT }));
}

const radiusOf = (r: CheckRow) => rowSetting('w_fireball_radius_L', r);
const damageOf = (r: CheckRow) => rowSetting('w_fireball_damage', r);
const evolved = (r: CheckRow) => r.form !== 'base';

/** A Fireball of the row, and the Quiver carried at `quiverRank`; rank 0 is no Quiver. The game makes the build's figures. */
function bed(r: CheckRow, quiverRank: number): WeaponFixture {
  const fx = weaponFixture(ID, r.rank, r.form);
  if (quiverRank > 0) fx.state.build.relics = [{ item: QUIVER, rank: quiverRank, form: 'base', since: fx.state.clock.tick, own: {} }];
  weapons.rebuild(fx.state, fx.ctx);
  // no critical hit in the count: another rule's ("Critical hits per blast per foe", l.358), laid out of the bed
  // as the weapons' own beds lay it (tests/sim/weapons/helper.ts, weaponFixture)
  fx.state.build.derived.critChancePct = 0;
  return fx;
}
/** One cast and no second: to the tick after its blasts end, which is before the cooldown is over. */
function oneCast(fx: WeaponFixture, r: CheckRow): void {
  const cast = fx.ctx.ticks(settingNumber('w_fireball_windup_s')) + fx.ctx.ticks(settingNumber('w_fireball_lob_s')) + fx.ctx.ticks(settingNumber('w_fireball_hit_s')) + 1;
  expect(cast).toBeLessThan(fx.ctx.ticks(rowSetting('w_fireball_cooldown_s', r)));
  run(fx, cast);
}
/** What a foe took: the blasts whole, the blasts at the share, and whatever else. */
function took(fx: WeaponFixture, id: number, r: CheckRow, share: number): { whole: number; atShare: number; other: number } {
  const near = (a: number, b: number) => Math.abs(a - b) <= Number.EPSILON * damageOf(r) * PER_CENT;
  const mine = fx.hits.filter((h) => h.enemyId === id);
  const whole = mine.filter((h) => near(h.amount, damageOf(r))).length;
  const atShare = share < 1 ? mine.filter((h) => near(h.amount, damageOf(r) * share)).length : 0;
  return { whole, atShare, other: mine.length - whole - atShare };
}

describe('the Fireball and the Quiver: one more blast for each extra, at the Quiver\'s share', () => {
  const before = checkRows(ID).filter((r) => !evolved(r));
  const after = checkRows(ID).filter(evolved);

  it('the plan gives the rule as words, the Quiver gives every rank an extra at a share under the whole, and the check holds rows before and after evolving', () => {
    expect(typeof S[RULE]?.value).toBe('string');
    for (const q of quiverRanks()) {
      expect(q.extras, q.label).toBeGreaterThan(0);
      expect(q.share, q.label).toBeGreaterThan(0);
      expect(q.share, q.label).toBeLessThan(1);
    }
    expect(before.length).toBeGreaterThan(0);
    expect(after.length).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  for (const r of before) {
    it(`${r.label}, before evolving: a lone foe takes one ball whole and, of the extras, the Quiver's cap at the share; without the Quiver one ball and no more`, () => {
      const bare = bed(r, 0);
      const alone = still(bare, HALF, 0);
      oneCast(bare, r);
      expect(took(bare, alone.id, r, 1)).toEqual({ whole: 1, atShare: 0, other: 0 });
      for (const q of quiverRanks()) {
        const fx = bed(r, q.rank);
        const foe = still(fx, HALF, 0);
        oneCast(fx, r);
        expect(took(fx, foe.id, r, q.share), `${q.label}: ${q.extras} extras at ${q.share}`).toEqual({ whole: 1, atShare: Math.min(q.extras, cap), other: 0 });
      }
    }, RUNS_THE_LOOP_MS);

    it(`${r.label}, before evolving: of two foes mirrored about the knight, the one the whole ball did not take takes a ball at the share`, () => {
      // no blast holds both: they stand further apart than two radii
      expect(2 * HALF).toBeGreaterThan(2 * radiusOf(r));
      for (const q of quiverRanks()) {
        const fx = bed(r, q.rank);
        const a = still(fx, HALF, 0);
        const b = still(fx, -HALF, 0);
        oneCast(fx, r);
        const ta = took(fx, a.id, r, q.share), tb = took(fx, b.id, r, q.share);
        const told = `${q.label}: ${JSON.stringify([ta, tb])}`;
        expect(ta.whole + tb.whole, told).toBe(1);
        // of the extras each foe takes no more than the cap, and the two together as many as the cap leaves
        expect(Math.max(ta.atShare, tb.atShare), told).toBeLessThanOrEqual(cap);
        expect(ta.atShare + tb.atShare, told).toBe(Math.min(q.extras, cap + cap));
        expect(ta.other + tb.other, told).toBe(0);
        const spared = ta.whole === 0 ? ta : tb;
        expect(spared.atShare, told).toBeGreaterThan(0);
      }
      // without the Quiver the other foe takes nothing
      const bare = bed(r, 0);
      const a = still(bare, HALF, 0);
      const b = still(bare, -HALF, 0);
      oneCast(bare, r);
      expect(took(bare, a.id, r, 1).whole + took(bare, b.id, r, 1).whole).toBe(1);
      expect(bare.hits.length).toBe(1);
    }, RUNS_THE_LOOP_MS);
  }

  for (const r of after) {
    it(`${r.label}, after evolving: the foe at the middle of the blasts takes each blast of the row whole and, of the extras, the Quiver's cap at the share`, () => {
      const blasts = rowSetting('w_fireball_blasts', r);
      const offset = settingNumber('w_fireball_child_offset_L');
      const radius = radiusOf(r);
      // every child blast holds the middle: a child stands nearer the middle than a blast is wide
      expect(offset).toBeLessThan(radius);
      // the cross: four arms so far from the middle that no other spot of the grid holds all five
      const arm = radius - grid / 4;
      expect(arm + grid).toBeGreaterThan(radius);
      const lay = (fx: WeaponFixture) => {
        const middle = still(fx, HALF, 0);
        for (const [dx, dy] of [[arm, 0], [-arm, 0], [0, arm], [0, -arm]] as const) still(fx, HALF + dx, dy);
        return middle;
      };
      const bare = bed(r, 0);
      const m0 = lay(bare);
      oneCast(bare, r);
      expect(took(bare, m0.id, r, 1)).toEqual({ whole: blasts, atShare: 0, other: 0 });
      for (const q of quiverRanks()) {
        const fx = bed(r, q.rank);
        const middle = lay(fx);
        oneCast(fx, r);
        expect(took(fx, middle.id, r, q.share), `${q.label}: ${q.extras} extras at ${q.share}`).toEqual({ whole: blasts, atShare: Math.min(q.extras, cap), other: 0 });
      }
    }, RUNS_THE_LOOP_MS);
  }
});
