/**
 * THE PACK FLANKER ON ITS WAY TO ITS SIDE DOES NOT WALK THROUGH A KNIGHT WHO STANDS. A failing test alone:
 * nothing of src/ is touched. Lent by the enemies' builder (his mail of Dec 10, 2026, 11:48 AM MT: "the
 * failing test alone in a NEW file under tests/sim/enemies/, if the plan forbids what you measure").
 *
 * THE RULING (the lead's wh21, Dec 10, 2026, 1:16 PM MT, on game-plan/ENEMIES-behaviours.md l.26, l.27 and
 * l.125 to l.144):
 *   (2a) "A Pack Flanker has a goal of his own by l.125: the point led by the riders velocity, approached
 *     from 0.85 L on his assigned side; within 1.70 L he seeks the attack or runs on toward that side ...
 *     Where a flanker built today walks on to the centre of a standing knight, that is against l.125 itself:
 *     a row of its own for the enemies builder, a failing test first." And of the word of 8:47 AM (the chase
 *     ends at touch): "that word changes nothing of a flankers approach and stops no flanker short of his
 *     side point."
 *   (2b) "May an Elite-row body pass through a standing knight: in a walk or a run, NO, by l.26: soft body
 *     circles, a slide sideways before a push, light bodies yield to the mount, heavies block his direct path
 *     and always allow sliding around; a body that crosses his centre and comes out behind him is a fault.
 *     ONE exception in the same line: during the riders hit safety the mount passes through enemy bodies ...
 *     In a strike whose card carries the body down a lane, YES, as the card writes it: the Cut-in and the
 *     Crossing Pair travel 1.50 L and only a solid obstacle ends the travel (l.133, l.144)".
 *
 * THE FAULT (my measure of Dec 10, 2026, 11:53 AM MT on 1b7666af, work/reports/weapons_helper.md): a Pack
 * Flanker set on the far half of a knight who stands walks to its side point straight across him, its centre
 * to 0.007 L of his, inside his body circle for 13 to 14 ticks a passage; the regular and the elite of every
 * land.
 *
 * WHAT IS RIDDEN: the enemies' bed (./driver, the real module, a knight who stands) on the first level of
 * each land; the land's Pack Flanker, regular and elite, set square to his line on the half that is not its
 * own, twice `flank_near_L` from him; the watch is the arrival's grace and `despawn_far_delay_s`.
 *
 * WHAT IS HELD:
 *   1. RED today: on no tick of its pursuit (a walk or a run: the module's state `move`), outside the
 *      knight's hit safety, does its centre lie inside his body circle.
 *      PICK (the ruling says "crosses his centre" and names no measure of how near a crossing is; l.26 names
 *      his body circle for the crowd's collision, `rider_body_radius_L`): the body's CENTRE inside that
 *      circle is the crossing. It is the least that can be asked: two soft circles may still overlap by their
 *      rims. To undo: another radius in `through` below.
 *      THE WALK OUT (the clause turned on the cure's head 9b595cec by the enemies' builder's pick, his mail
 *      of Dec 10, 2026, 5:00 PM MT; the ruling's (2b): "In a strike whose card carries the body down a lane,
 *      YES, as the card writes it"): a card's travel may leave the body inside his circle, and it stands
 *      there its recovery (l.134 and l.141, the landed feet). A pursuit that BEGINS there is a walk out and
 *      no crossing: on each of its ticks inside the circle the centre lies farther from his than the tick
 *      before, and once it is out it is never inside again. Every other tick inside is the crossing, as
 *      before. His measure on that head, STATED: the LA7 Gloam Hound, regular, alone; its Cut-in carries it
 *      to 0.185 L past his centre and ticks 170 to 175 are its walk out, square to the line to him.
 *   2. GREEN today, and to stay green under the cure (the ruling's "stops no flanker short of his side
 *      point"): in the same watch it comes to its assigned half and begins a card there.
 * WHAT IS NOT HELD: the strike, the tell and the recovery (the card carries the body, l.133, l.144); how far
 * round him its way goes, and by which side; how long a walk out takes; a knight who rides; the real loop.
 *
 * THE VIEW: not a test of the view; the bed stands at a view of 1 BY NAME (./driver VIEW_OF_ONE). No number
 * of the game is typed: the radii, the distances and the times are the data's by name. The loops are bounded.
 */
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { DataId, Enemy, EnemyForm } from '../../../src/sim/contract/index';
import { levelId } from '../../../src/sim/index';
import { bodyDef, bodyId } from '../../../src/sim/enemies/bodies';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, besideLine, halfOfLine, makeBed } from './driver';
import type { Bed } from './driver';

const ROLE = 'Pack Flanker';
/** The state of a body in pursuit, as the module names it: its walk or its run. */
const MOVE = 'move';
/** The level of a land the bed stands on: its first. */
const FIRST = 1;
/** The two forms the ruling speaks of: a body of the Light row and one of the Elite row. */
const FORMS: readonly EnemyForm[] = ['regular', 'elite'];

/** Each land's Pack Flanker: the first body of its roster the module gives that role, in each form. */
const FLANKERS = ((): { land: string; number: number; name: string; body: DataId; form: EnemyForm }[] => {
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
const inPursuit = (e: Enemy): boolean => e.ai['st'] === MOVE;
/** The knight's hit safety is on (l.26: "during the riders hit safety the mount passes through enemy bodies"). */
const safe = (bed: Bed): boolean => bed.state.clock.tick < bed.state.rider.safetyUntil;
/** The crossing, by the PICK above: the body's centre inside the knight's body circle. */
const through = (bed: Bed, e: Enemy): boolean => gap(bed, e) < bed.data.number('rider_body_radius_L');
/** The ticks of a watch: the arrival's grace and the time a far body is given before it is taken off. */
const watch = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(settingNumber('despawn_far_delay_s'));

/** A bed on the land's first level, the knight standing, its Pack Flanker square to his line on the half that is not its own. */
function bedWith(f: (typeof FLANKERS)[number]): { bed: Bed; e: Enemy; side: number } {
  const bed = makeBed(undefined, VIEW_OF_ONE, levelId({ land: f.number, level: FIRST }));
  const rider = bed.state.rider;
  rider.vel = { x: 0, y: 0 };
  const e = bed.put(f.body, f.form, { ...rider.pos });
  const side = e.ai['side'] as number;
  const at = besideLine(bed.state, -side, proseNumber('flank_near_L') + proseNumber('flank_near_L'));
  e.pos = { ...at };
  e.prev = { ...at };
  return { bed, e, side };
}

describe('the Pack Flanker goes to its side of a knight who stands and not through him (ENEMIES-behaviours.md l.26, l.125; the lead\'s wh21)', () => {
  it('every land of the data has a Pack Flanker, and each is ridden regular and elite', () => {
    const probe = makeBed(undefined, VIEW_OF_ONE);
    expect(FLANKERS.length).toBe(probe.data.tables.rosters.length * FORMS.length);
  }, RIDE_LIMIT_MS);

  it.each(FLANKERS)('$land $name, $form: set on the far half, it comes to its own half and begins a card there (the cure stops it nowhere short)', (f) => {
    const { bed, e, side } = bedWith(f);
    expect(halfOfLine(bed.state, e.pos)).toBe(-side);
    let began = false;
    for (let i = 0; i < watch(bed) && !began && !e.gone; i++) {
      bed.step();
      began = !inPursuit(e);
    }
    expect(began, 'a card begins in the watch').toBe(true);
    expect(halfOfLine(bed.state, e.pos), 'it begins on its assigned half').toBe(side);
  }, RIDE_LIMIT_MS);

  it.each(FLANKERS)('$land $name, $form: on no tick of its walk or run is its centre inside the knight\'s body circle, but on its walk out from where a card\'s travel left it', (f) => {
    const { bed, e } = bedWith(f);
    let pursued = 0;
    const inside: number[] = [];
    // The walk out: the ticks of it, and those of them that came no farther from his centre than the tick before.
    const out: number[] = [];
    const notOut: number[] = [];
    let leaving = false;
    let nearest = gap(bed, e);
    for (let i = 0; i < watch(bed) && !e.gone; i++) {
      const before = gap(bed, e);
      const wasInside = through(bed, e);
      const wasPursuit = inPursuit(e);
      bed.step();
      if (!inPursuit(e)) {
        leaving = false;
        continue;
      }
      // A pursuit that begins inside his circle, where the card's travel left the body.
      if (!wasPursuit && wasInside) leaving = true;
      if (safe(bed)) continue;
      pursued += 1;
      nearest = Math.min(nearest, gap(bed, e));
      if (!through(bed, e)) {
        // Out: never inside again in this pursuit.
        leaving = false;
        continue;
      }
      if (!leaving) inside.push(bed.state.clock.tick);
      else {
        out.push(bed.state.clock.tick);
        if (!(gap(bed, e) > before)) notOut.push(bed.state.clock.tick);
      }
    }
    // The clause is asked of something: the body was in pursuit in the watch.
    expect(pursued).toBeGreaterThan(0);
    expect(inside, `its centre was inside his body circle (${bed.data.number('rider_body_radius_L')} L) on ${inside.length} ticks of ${pursued} in pursuit, nearest ${nearest.toFixed(3)} L`).toEqual([]);
    expect(notOut, `on ${notOut.length} of the ${out.length} ticks of its walk out it came no farther from his centre than the tick before`).toEqual([]);
    if (out.length > 0) console.log(`${f.land} ${f.name}, ${f.form}: a walk out from where its card left it, ticks ${out[0]} to ${out[out.length - 1]} (${out.length}), each farther from his centre than the one before`);
  }, RIDE_LIMIT_MS);
});
