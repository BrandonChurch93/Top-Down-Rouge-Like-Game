// THE GREATSWORD'S CUTS, EVERY ONE OF THEM, AT EVERY ATTACK SPEED, IN PLAY (the starting weapon).
// The plan (game-plan/BALANCE-weapons.md l.124, the timing table's row of the Greatsword): "Cut 1 (left
// side) sweeps from (arc minus 10) deg left of facing to 10 deg right, hit from 0.12 to 0.27 s; cut 2 (right
// side) mirrors it, hit from 0.40 to 0.55 s. Evolved: the third cut is a full circle starting on the facing
// and turning clockwise, hit from 0.70 to 0.95 s, end 1.05 s."; l.79, `weapon_anim_scale_rule`: "the attack
// animation (wind-up, hit span, end) keeps its authored length unless the period is shorter than the end
// time; then every timing of that attack is multiplied by period divided by the end time."
//
// WHY THIS FILE: tests/data/anim-scale-all-weapons.test.ts asks the rule of every weapon by THE FIRST HIT on
// a still foe, which on the Greatsword is cut 1. The times of cut 2 and of the Evolved circle, and the end
// of every cut's window, were asked at the authored length only (tests/sim/weapons/greatsword.test.ts: the
// order of the two cuts). A rider with attack speed has a period shorter than the end time on the upper
// ranks, and there the later cuts are the ones the rule moves most.
//
// WHAT IS ASKED, of every row of the plan's check (ranks 1 to 5 and the Evolved row), at the plain speed and
// at speeds that make the period three quarters, a half and a quarter of the attack's end time, over three
// attacks, with a still foe on the knight's left, one on his right and one behind him:
//   1. the foe on the left takes cut 1 on the tick the cut's window opens, the foe on the right cut 2 on the
//      tick its window opens, in every attack; the foe behind takes no side cut;
//   2. on the Evolved row all three take the circle on the tick its window opens, in every attack; on the
//      other rows nobody takes a third cut;
//   3. a window's end: a foe that comes into a cut's place on the window's last tick is hit on that tick; a
//      foe that comes on the tick after is not hit by that cut in that attack.
// Every tick asked is the attack's start plus ctx.ticks(the plan's time x the scale), the scale as l.79
// says it: 1, or the period divided by the end time when the period is the shorter.
//
// WHAT STANDS ON A PICK OF THE WEAPON'S OWNER, said plainly: (a) the first attack starts on the first tick
// the weapon is carried (src/sim/weapons/frame.ts, the PICK over `cycle`, BALANCE-weapons.md l.71), and an
// attack starts every ctx.ticks(period) after; (b) the circle's whole round is live for its whole window
// (src/sim/weapons/greatsword.ts, the PICK on l.124), so the foe on either side and behind is hit on the
// window's first tick; (c) a side cut's whole arc is live for its whole window.
// NOT asked: the damage, the Bleed, the tells, the facing kept through a turn, the reach.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber, settings } from '../../src/data/index';
import type { ProseValueName } from '../../src/data/index';
import { leftOf, rightOf } from '../../src/sim/contract/index';
import type { Enemy } from '../../src/sim/contract/index';
import { DEG } from '../../src/sim/weapons/frame';
import { weapons } from '../../src/sim/weapons/index';
import { checkRows, forward, rowSetting, run, still, weaponFixture } from '../sim/weapons/helper';
import type { CheckRow, WeaponFixture } from '../sim/weapons/helper';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These run the weapons' own loop.
const RUNS_THE_LOOP_MS = 240_000;

const ID = 'greatsword';
const KEY = 'w_greatsword';
const rows = checkRows(ID);
/** The attacks one ride runs: a count of this test, no number of the game. */
const ATTACKS = 3;
/** The attack speeds tried make the period this share of the end time; the first is the plain speed. */
const SHARES_OF_END = [null, 3 / 4, 1 / 2, 1 / 4] as const;

const sideCuts = settingNumber(`${KEY}_cuts`);
const hasCircle = (r: CheckRow) => r.form === 'evolved' && settings[`${KEY}_circle_cut_evolved`].value === true;
/** The window of cut `n` (from 1), in seconds at the authored length (the data's views of l.124). */
const windowOf = (n: number) => ({ from: proseNumber(`${KEY}_cut${n}_hit_from_s` as ProseValueName), to: proseNumber(`${KEY}_cut${n}_hit_to_s` as ProseValueName) });
const endOf = (r: CheckRow) => (hasCircle(r) ? proseNumber(`${KEY}_cut3_end_s`) : settingNumber(`${KEY}_anim_s`));
const rateOf = (r: CheckRow, share: number | null) => (share === null ? 1 : rowSetting(`${KEY}_cooldown_s`, r) / (endOf(r) * share));
const periodOf = (r: CheckRow, rate: number) => Math.max(settingNumber('cooldown_min_s'), rowSetting(`${KEY}_cooldown_s`, r) / rate);
/** The plan's sentence (l.79): 1 unless the period is shorter than the end time, then the period divided by the end time. */
const scaleOf = (r: CheckRow, rate: number) => (periodOf(r, rate) < endOf(r) ? periodOf(r, rate) / endOf(r) : 1);

type Side = 'left' | 'right' | 'behind';
const SIDES: Side[] = ['left', 'right', 'behind'];

/** The direction of a side from the knight: half the row's arc to his left or his right, or straight behind him. */
function angleOf(fx: WeaponFixture, r: CheckRow, side: Side): number {
  const f = forward(fx);
  const facing = Math.atan2(f.y, f.x);
  const half = (rowSetting(`${KEY}_arc_deg`, r) / 2) * DEG;
  // A quarter turn to a side is the contract's; half the arc is that share of it.
  const quarter = Math.PI / 2;
  if (side === 'left') return facing + ((leftOf(facing) - facing) * half) / quarter;
  if (side === 'right') return facing + ((rightOf(facing) - facing) * half) / quarter;
  return facing + Math.PI;
}

function put(fx: WeaponFixture, r: CheckRow, side: Side): Enemy {
  const a = angleOf(fx, r, side);
  const reach = rowSetting(`${KEY}_radius_L`, r) / 2;
  return still(fx, Math.cos(a) * reach, Math.sin(a) * reach);
}

/** The cuts that reach a side, by number from 1: its own side cut (cut 1 the left, cut 2 the right), and the circle where the row has it. */
function cutsOn(r: CheckRow, side: Side): number[] {
  const own = side === 'left' ? [1] : side === 'right' ? [sideCuts] : [];
  return hasCircle(r) ? [...own, sideCuts + 1] : own;
}

interface Ride { fx: WeaponFixture; start: number; period: number; scale: number }
function bed(r: CheckRow, rate: number): Ride {
  const fx = weaponFixture(ID, r.rank, r.form);
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.attackRateMult = rate;
  return { fx, start: fx.state.clock.tick, period: fx.ctx.ticks(periodOf(r, rate)), scale: scaleOf(r, rate) };
}
/** The ticks a foe took a cut or the circle on (a tick of the Bleed is none). */
const cutsTaken = (b: Ride, e: Enemy) => b.fx.hits.filter((h) => h.enemyId === e.id && h.kind !== 'status').map((h) => h.tick);
/** The tick the window of cut `n` opens in attack `k` (from 0), and the first tick after it. */
const opens = (b: Ride, n: number, k: number) => b.start + k * b.period + b.fx.ctx.ticks(windowOf(n).from * b.scale);
const closes = (b: Ride, n: number, k: number) => b.start + k * b.period + b.fx.ctx.ticks(windowOf(n).to * b.scale);

describe('the Greatsword: every cut lands on its own tick at every attack speed, in play', () => {
  it('the plan gives two side cuts and a circle to the Evolved row; the sides stand clear of the other side\'s cut', () => {
    expect(rows.length).toBeGreaterThan(1);
    expect(rows.filter(hasCircle).length).toBe(1);
    for (const r of rows) {
      const arc = rowSetting(`${KEY}_arc_deg`, r);
      const over = settingNumber(`${KEY}_overlap_deg`) / 2;
      // Half the arc to a side lies inside that side's cut and past the other cut's reach over the facing.
      expect(arc / 2).toBeGreaterThan(over);
      expect(arc / 2).toBeLessThan(arc - over);
      // Straight behind lies in neither side cut.
      expect((arc - over) * DEG).toBeLessThan(Math.PI);
      // The windows follow one another inside the attack.
      for (let n = 1; n <= sideCuts + (hasCircle(r) ? 1 : 0); n++) {
        expect(windowOf(n).from).toBeLessThan(windowOf(n).to);
        expect(windowOf(n).to).toBeLessThanOrEqual(endOf(r));
        if (n > 1) expect(windowOf(n).from).toBeGreaterThanOrEqual(windowOf(n - 1).to);
      }
    }
  }, RUNS_THE_LOOP_MS);

  const seen: string[] = [];
  for (const r of rows) {
    for (const share of SHARES_OF_END) {
      const rate = rateOf(r, share);
      const label = `${r.label}, ${share === null ? 'the plain speed' : `the period ${share} of the end time`}`;

      it(`${label}: the left foe takes cut 1, the right foe cut 2${hasCircle(r) ? ', all three the circle' : ', the foe behind nothing'}, each on the tick its window opens, in every attack`, () => {
        const b = bed(r, rate);
        // The share makes the period shorter than the end, unless the plan's shortest period holds it longer.
        if (share !== null && periodOf(r, rate) === rowSetting(`${KEY}_cooldown_s`, r) / rate) expect(b.scale).toBeLessThan(1);
        const foes = SIDES.map((side) => ({ side, e: put(b.fx, r, side) }));
        run(b.fx, b.period * ATTACKS);
        for (const { side, e } of foes) {
          const want: number[] = [];
          for (let k = 0; k < ATTACKS; k++) for (const n of cutsOn(r, side)) want.push(opens(b, n, k));
          expect(cutsTaken(b, e), `${label}: the foe ${side}, attacks starting every ${b.period} ticks from ${b.start}, scale ${b.scale}`).toEqual(want);
        }
        seen.push(`${r.label} x${rate.toFixed(3)}: period ${b.period} ticks, scale ${b.scale.toFixed(3)}, cuts open ${[1, sideCuts, ...(hasCircle(r) ? [sideCuts + 1] : [])].map((n) => opens(b, n, 0) - b.start).join('/')}`);
      }, RUNS_THE_LOOP_MS);

      it(`${label}: a foe that comes on a window's last tick is hit on it; one that comes the tick after is not hit by that cut`, () => {
        for (const side of SIDES) {
          for (const n of cutsOn(r, side)) {
            for (const late of [false, true]) {
              const b = bed(r, rate);
              const comes = closes(b, n, 0) - (late ? 0 : 1);
              let e: Enemy | null = null;
              run(b.fx, b.period, (fx) => { if (fx.state.clock.tick === comes) e = put(b.fx, r, side); });
              expect(e, `${label}: cut ${n}, the foe ${side} was to come on tick ${comes}`).not.toBeNull();
              // The cuts that reach it and open after it came are still to hit it in this attack (the circle after a side cut).
              const after = cutsOn(r, side).filter((m) => m > n).map((m) => opens(b, m, 0));
              const want = late ? after : [comes, ...after];
              expect(cutsTaken(b, e!), `${label}: cut ${n} (window ${opens(b, n, 0)} to ${closes(b, n, 0) - 1}), the foe ${side} that came on tick ${comes}`).toEqual(want);
            }
          }
        }
      }, RUNS_THE_LOOP_MS);
    }
  }

  it('says what it measured', () => {
    expect(seen.length).toBe(rows.length * SHARES_OF_END.length);
    console.log(`[greatsword-cuts] ${ATTACKS} attacks a ride; ${seen.join('; ')}`);
  }, RUNS_THE_LOOP_MS);
});
