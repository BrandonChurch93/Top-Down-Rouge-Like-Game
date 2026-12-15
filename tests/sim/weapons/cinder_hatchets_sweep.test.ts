// LOT SG (under O3162), the sweep of src/sim/weapons/cinder_hatchets.ts by hand: the changes no test caught,
// each held here by the outcome it moves. No number of the game is typed: every time, length, count and angle
// is read from the data; the counts named below are this test's own and name no value of the game.
//
// Held here (cinder_hatchets.ts by its lines on the head this file is committed over):
//   l.53  `const at = f.state.rider.pos;`: a volley leaves from where the knight is on the tick it leaves, not
//         from where he was a tick before (game-plan/BALANCE-weapons.md l.379, "A fixed fan of hatchets thrown
//         on the facing"; l.129, "All hatchets leave at 0.10 s").
//   l.99  `.filter((q) => q[0] >= ownNumber(f.own, 'attackNo', 0) - 1)`: the slot's list of Quiver's hits (pairs
//         of volley and foe, for `quiver_extra_same_target_cap`, game-plan/BALANCE-build.md l.24) keeps the
//         pairs of this volley and the one before and drops the older, so it does not grow through a ride.
//   l.129 `.sort(byNearThenOld(from))`: of the foes a hatchet meets in one tick's stretch it hits the nearest to
//         where the stretch begins first, so a hatchet with hits for two of three takes the two it comes to
//         first (game-plan/BALANCE-weapons.md l.383, the row's Pierce of 1; l.205 has what a pierce of 1 is in
//         the lance's words, "hits the first foe in its lane and one more behind it").
//   l.131 `strikeProps(f, (b) => inCapsule(b, from.x, from.y, h.x, h.y, h.radius))`: a prop anywhere in the
//         tick's stretch breaks, not only one at the stretch's end (as built: the file's own comment at l.130,
//         "A prop in the hatchet's path breaks"; frame.ts, strikeProps. No line of the plan is cited for it).
import { describe, expect, it } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds, stubField } from '../../../src/sim/contract/index';
import type { FieldModule } from '../../../src/sim/contract/index';
import { DEG, facingAngle, LEFT } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, rideStraight, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow } from './helper';

const ID = 'cinder_hatchets';
const first = checkRows(ID)[0]!;
const count = (r: CheckRow): number => rowSetting('w_hatchets_count', r);
const fanDeg = (r: CheckRow): number => rowSetting('w_hatchets_fan_deg', r);
const pierce = (r: CheckRow): number => rowSetting('w_hatchets_pierce', r);
const windup = settingNumber('w_hatchets_windup_s');
/** A hatchet's way in one tick and its radius, the build at rest. */
const stride = settingNumber('w_hatchets_speed_L_s') * stepSeconds();
const radius = settingNumber('w_hatchets_radius_L');
/** The test's own: the one tick of the throw itself, ridden after the wind-up's ticks. No value of the game. */
const THROW = 1;
/** The test's own: the volleys the Quiver's list is watched over. No value of the game. */
const VOLLEYS = 3;
/** The test's own: where along a hatchet's range the watched body stands, as a share of it. */
const ALONG = 0.5;
/** The test's own, for the three bodies of one stretch: one behind the throw by this share of the radius, */
const BEHIND = 0.5;
/** one ahead in the first stride by this share of the stride, */
const FIRST = 0.25;
/** and one past the first stride's end by this share of the radius. No value of the game. */
const PAST = 0.25;
/** The test's own, of the prop laid by hand in the last describe: its hit points, which nothing reads here (the
 *  field is a stub that answers every strike), and its size, none, so that the prop is a point and the premise
 *  reads the hatchet's radius alone. Neither is a value of the game (the builder lays his prop so,
 *  cinder_hatchets_clauses.test.ts l.468). */
const PROP_HP = 1;
const PROP_SIZE = 0;

describe('the Cinder Hatchets, the sweep of LOT SG: a volley leaves from where the knight is (cinder_hatchets.ts l.53)', () => {
  it('the knight riding: on the tick the volley leaves, each hatchet\'s stretch begins at his place of that tick', () => {
    const fx = weaponFixture(ID, first.rank, first.form);
    run(fx, fx.ctx.ticks(windup) + THROW, rideStraight);
    const rider = fx.state.rider;
    // The premise: he rode on this tick, so his place and his place of the tick before are two.
    expect(Math.hypot(rider.pos.x - rider.prev.x, rider.pos.y - rider.prev.y)).toBeGreaterThan(0);
    const starts: [number, number][] = [];
    for (const s of fx.state.shapes) {
      if (s.weapon === ID && s.shape.kind === 'capsule') starts.push([s.shape.x0, s.shape.y0]);
    }
    expect(starts.length).toBe(count(first));
    for (const [x, y] of starts) {
      expect(x).toBeCloseTo(rider.pos.x);
      expect(y).toBeCloseTo(rider.pos.y);
    }
  });
});

describe('the Cinder Hatchets, the sweep of LOT SG: the list of Quiver\'s hits drops the old volleys (cinder_hatchets.ts l.99)', () => {
  it('with Quiver, a still body on the first extra\'s line: after the volleys watched the slot holds no pair older than the volley before the last', () => {
    const fx = weaponFixture(ID, first.rank, first.form);
    // Quiver at its last rank, the build made again by the game's own rebuild (as the builder's clauses lay a relic).
    fx.state.build.relics.push({ item: 'relic_quiver', rank: settingNumber('rank_cap'), form: 'base', since: fx.state.clock.tick, own: {} });
    weapons.rebuild(fx.state, fx.ctx);
    fx.state.build.derived.critChancePct = 0;
    fx.state.build.mutation = {};
    expect(fx.state.build.derived.extraCount).toBeGreaterThan(0);
    // The first extra flies one spacing of the fan outside its left edge (BALANCE-build.md l.24).
    const spacing = fanDeg(first) / (count(first) - 1);
    const a = facingAngle(fx.state) + LEFT * (fanDeg(first) / 2 + spacing) * DEG;
    const far = settingNumber('w_hatchets_range_L') * ALONG;
    still(fx, cos(a) * far, sin(a) * far);
    run(fx, fx.ctx.ticks(rowSetting('w_hatchets_cooldown_s', first)) * VOLLEYS);
    const volley = fx.slot.own['attackNo'] as number;
    expect(volley).toBe(VOLLEYS);
    const pairs = fx.slot.own['quiver'] as [number, number][];
    expect(pairs.length).toBeGreaterThan(0);
    for (const [shot] of pairs) expect(shot).toBeGreaterThanOrEqual(volley - 1);
  });
});

describe('the Cinder Hatchets, the sweep of LOT SG: a hatchet hits the foes of one stretch from its start on (cinder_hatchets.ts l.129)', () => {
  it('three still bodies in the first stretch of the left edge\'s hatchet: the two nearest the throw are hit, the third is not', () => {
    const fx = weaponFixture(ID, first.rank, first.form);
    const a = facingAngle(fx.state) + LEFT * (fanDeg(first) / 2) * DEG;
    const on = (along: number) => still(fx, cos(a) * along, sin(a) * along);
    const behind = on(-radius * BEHIND);
    const ahead = on(stride * FIRST);
    const past = on(stride + radius * PAST);
    const nearer = [behind, ahead];
    // The premise: a hatchet has hits for the two nearer bodies and no more, and the third is nearer to the
    // stretch's end than either while they are nearer to its start.
    expect(1 + pierce(first) + fx.state.build.derived.extraPierce).toBe(nearer.length);
    expect(radius * PAST).toBeLessThan(stride * (1 - FIRST));
    expect(radius * BEHIND).toBeLessThan(stride + radius * PAST);
    run(fx, fx.ctx.ticks(windup) + THROW);
    const hitsOn = (id: number) => fx.hits.filter((h) => h.enemyId === id).length;
    for (const e of nearer) expect(hitsOn(e.id)).toBe(count(first));
    expect(hitsOn(past.id)).toBe(0);
  });
});

describe('the Cinder Hatchets, the sweep of LOT SG: a prop anywhere in a hatchet\'s stretch breaks (cinder_hatchets.ts l.131)', () => {
  it('a prop behind the throw, inside the radius of the first stretch and past the radius of every hatchet\'s first end, is given to the field', () => {
    const given: number[] = [];
    const field: FieldModule = {
      ...stubField,
      hitProp(_state, _ctx, id) {
        given.push(id);
        return true;
      },
    };
    const fx = weaponFixture(ID, first.rank, first.form, { modules: { field } });
    const facing = facingAngle(fx.state);
    const back = radius * BEHIND;
    const half = (fanDeg(first) / 2) * DEG;
    // The premise: the prop stands inside a hatchet's radius of the throw and outside it of the first stretch's
    // end, for the hatchets of the fan's two edges too (they end nearest to it).
    expect(back).toBeLessThan(radius);
    expect(Math.hypot(stride * cos(half) + back, stride * sin(half))).toBeGreaterThan(radius);
    const at = fx.state.rider.pos;
    const id = fx.state.nextId.prop++;
    fx.state.field.props.push({ id, pos: { x: at.x - cos(facing) * back, y: at.y - sin(facing) * back }, kind: 'standard', hp: PROP_HP, radius: PROP_SIZE });
    run(fx, fx.ctx.ticks(windup) + THROW);
    expect(given).toContain(id);
  });
});
