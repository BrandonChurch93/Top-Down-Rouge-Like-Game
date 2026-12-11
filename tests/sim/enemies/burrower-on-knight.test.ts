/**
 * A BURROWER THAT HAS BROKEN OUT UNDER A KNIGHT WHO STANDS DOES NOT STAND ON IN HIM, IN ITS WALK. A failing
 * test alone: nothing of src/ is touched (row O2807 of work/OWED.md, the enemies' builder's; the keeper's
 * order of Dec 10, 2026, 1:40 PM MT).
 *
 * THE RULING (the lead's wh21, Dec 10, 2026, 1:16 PM MT, (2b), on game-plan/ENEMIES-behaviours.md l.26):
 *   "May an Elite-row body pass through a standing knight: in a walk or a run, NO, by l.26: soft body
 *   circles, a slide sideways before a push, light bodies yield to the mount, heavies block his direct path
 *   and always allow sliding around; a body that crosses his centre and comes out behind him is a fault. ONE
 *   exception in the same line: during the riders hit safety the mount passes through enemy bodies and
 *   heavies do not block, so an overlap in that window is no fault. In a strike whose card carries the body
 *   down a lane, YES, as the card writes it".
 *
 * THE CARD (l.462): "Sample the rider's position when dig starts. `burrower_soil_travel_s` is at most 1.20 s
 * at Run underground toward that point. Underground, body has no contact and ordinary hits miss"; its
 * recovery (l.470): "R3 shakes loose soil and walks". Under the soil the body is no body of the crowd; in
 * its tell, its strike and its recovery the card carries it up where its travel ended. Neither is held here.
 *
 * THE FAULT (my measure of Dec 10, 2026, 1:33 PM MT on the enemies' builder's 1b7666af,
 * work/reports/weapons_helper.md): round a knight who stands the sampled point is the knight himself; the
 * body breaks out on his centre, and from its recovery's end it stands there in its walk (the module's state
 * `move`), above ground, its contact on, at 0.000 L of his centre, and digs no second time (its card digs
 * with the rider 1.80 to 4.00 L away): 1,397 ticks of a watch of 1,584 for a regular, 1,282 for an elite.
 *
 * WHAT IS RIDDEN: the enemies' bed (./driver, the real module, a knight who stands) on the first level of
 * each land whose roster holds a Burrower; that body, regular and elite, set beside his line in the middle
 * of its card's dig band. The watch after its card: the card's own rest between two digs (`digCooldown_s`),
 * in which by its card it only walks.
 *
 * WHAT IS HELD:
 *   1. GREEN today, and to stay green under the cure: it digs, goes under the soil, begins its card and is
 *      back above ground in its walk, each inside the bound.
 *   2. RED today: from there, for its card's rest, on no tick of its walk above ground, outside the knight's
 *      hit safety, does its centre lie inside his body circle.
 *      PICK (the ruling says "crosses his centre" and names no measure of how near that is; l.26 names his
 *      body circle for the crowd's collision, `rider_body_radius_L`): the body's CENTRE inside that circle,
 *      the same as in flanker-round-knight.test.ts. To undo: another radius in `through` below.
 * WHAT IS NOT HELD: where the cure puts the body (slid off him by l.26, or broken out clear of him); the
 * tell, the strike and the recovery; a knight who rides; the real loop; whether it hurts him there.
 *
 * THE VIEW: not a test of the view; the bed stands at a view of 1 BY NAME (./driver VIEW_OF_ONE). No number
 * of the game is typed: the radii, the distances and the times are the data's by name. The loops are bounded.
 */
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import type { DataId, Enemy, EnemyForm } from '../../../src/sim/contract/index';
import { levelId } from '../../../src/sim/index';
import { bodyDef, bodyId } from '../../../src/sim/enemies/bodies';
import { underground } from '../../../src/sim/enemies/burrower';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, besideLine, makeBed } from './driver';
import type { Bed } from './driver';

const ROLE = 'Burrower';
/** The cards of the role by form (ENEMIES-behaviours.md l.464, l.475). */
const CARD_OF: Partial<Record<EnemyForm, string>> = { regular: 'Erupt, Burrower', elite: 'Double Break, elite Burrower' };
/** The state of a body in pursuit, as the module names it: its walk or its run. */
const MOVE = 'move';
/** The level of a land the bed stands on: its first. */
const FIRST = 1;
/** The half of the knight's line the body is set on: the test's own choice of a side. */
const SIDE = 1;
/** The two forms the ruling speaks of: a body of the regular rows and one of the Elite row. */
const FORMS: readonly EnemyForm[] = ['regular', 'elite'];
/** The breaks of the longest card here (the elite's breaks out twice): the bound of the wait for a card's end, in patiences. */
const BREAKS = 2;

/** Each land's Burrower: the first body of its roster the module gives that role, in each form. */
const BURROWERS = ((): { land: string; number: number; name: string; body: DataId; form: EnemyForm }[] => {
  const probe = makeBed(undefined, VIEW_OF_ONE);
  const out: { land: string; number: number; name: string; body: DataId; form: EnemyForm }[] = [];
  for (const roster of probe.data.tables.rosters) {
    for (const b of roster.bodies) {
      if (b.fields['Stats']?.classes?.['health']?.class === 'Elite') continue;
      const body = bodyId(probe.data, roster.code, b.name);
      if (bodyDef(probe.data, body, 'regular').role !== ROLE) continue;
      for (const form of FORMS) out.push({ land: roster.code, number: roster.number, name: b.name, body, form });
      break;
    }
  }
  return out;
})();

const gap = (bed: Bed, e: Enemy): number => hypot(e.pos.x - bed.state.rider.pos.x, e.pos.y - bed.state.rider.pos.y);
/** In its walk above ground: in pursuit, and not under the soil. */
const walking = (e: Enemy): boolean => e.ai['st'] === MOVE && !underground(e);
/** The knight's hit safety is on (l.26: "during the riders hit safety the mount passes through enemy bodies"). */
const safe = (bed: Bed): boolean => bed.state.clock.tick < bed.state.rider.safetyUntil;
/** The crossing, by the PICK above: the body's centre inside the knight's body circle. */
const through = (bed: Bed, e: Enemy): boolean => gap(bed, e) < bed.data.number('rider_body_radius_L');
/** The ticks a wait is given: the arrival's grace and the time a far body is given before it is taken off. */
const patience = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(settingNumber('despawn_far_delay_s'));

/** A bed on the land's first level, the knight standing, its Burrower beside his line in the middle of its card's dig band. */
function bedWith(f: (typeof BURROWERS)[number]): { bed: Bed; e: Enemy; card: string } {
  const bed = makeBed(undefined, VIEW_OF_ONE, levelId({ land: f.number, level: FIRST }));
  const rider = bed.state.rider;
  rider.vel = { x: 0, y: 0 };
  const card = CARD_OF[f.form]!;
  const e = bed.put(f.body, f.form, { ...rider.pos });
  const at = besideLine(bed.state, SIDE, (num(card, 'digFrom_L') + num(card, 'digTo_L')) / 2);
  e.pos = { ...at };
  e.prev = { ...at };
  return { bed, e, card };
}

/** Step until `done`, for at most `bound` ticks; true when it came. */
function until(bed: Bed, e: Enemy, bound: number, done: () => boolean): boolean {
  for (let i = 0; i < bound && !e.gone; i++) {
    bed.step();
    if (done()) return true;
  }
  return false;
}

/** The body brought through its dig, its travel and its card, to the first tick of its walk above ground after it. */
function afterItsCard(bed: Bed, e: Enemy): { under: boolean; began: boolean; back: boolean } {
  const under = until(bed, e, patience(bed), () => underground(e));
  const began = until(bed, e, patience(bed), () => e.ai['st'] !== MOVE);
  const back = until(bed, e, BREAKS * patience(bed), () => walking(e));
  return { under, began, back };
}

describe('a Burrower that broke out under a knight who stands does not stand on in him in its walk (ENEMIES-behaviours.md l.26, l.462; the lead\'s wh21 (2b))', () => {
  it('a land of the data has a Burrower, and each is ridden regular and elite', () => {
    expect(BURROWERS.length).toBeGreaterThan(0);
    expect(BURROWERS.length % FORMS.length).toBe(0);
  }, RIDE_LIMIT_MS);

  it.each(BURROWERS)('$land $name, $form: set in its dig band, it goes under the soil, begins its card and walks again above ground (the cure takes none of it away)', (f) => {
    const { bed, e } = bedWith(f);
    expect(afterItsCard(bed, e)).toEqual({ under: true, began: true, back: true });
  }, RIDE_LIMIT_MS);

  it.each(BURROWERS)('$land $name, $form: after its card, on no tick of its walk above ground is its centre inside the knight\'s body circle', (f) => {
    const { bed, e, card } = bedWith(f);
    expect(afterItsCard(bed, e).back).toBe(true);
    const rest = bed.ctx.ticks(num(card, 'digCooldown_s'));
    let walked = 0;
    const inside: number[] = [];
    let nearest = gap(bed, e);
    for (let i = 0; i < rest && !e.gone; i++) {
      if (walking(e) && !safe(bed)) {
        walked += 1;
        nearest = Math.min(nearest, gap(bed, e));
        if (through(bed, e)) inside.push(bed.state.clock.tick);
      }
      bed.step();
    }
    // The clause is asked of something: the body walked above ground in the watch.
    expect(walked).toBeGreaterThan(0);
    expect(inside.length, `its centre was inside his body circle (${bed.data.number('rider_body_radius_L')} L) on ${inside.length} ticks of ${walked} of its walk above ground, the first at tick ${inside[0]}, nearest ${nearest.toFixed(3)} L`).toBe(0);
  }, RIDE_LIMIT_MS);
});
