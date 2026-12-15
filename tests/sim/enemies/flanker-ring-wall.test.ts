/**
 * A PACK FLANKER SEEKS HIS SIDE POINT NO FARTHER OUT THAN HIS CIRCLE MAY STAND INSIDE THE WALL OF A LOCKED
 * RING. Written by the contract's builder on the enemies builder's YES BY PATH (his en128 of Dec 13, 2026,
 * 4:42 AM MT), by the lead's pb129 of Dec 13, 2026, 4:42 AM MT; the failing test first, the cure over it.
 *
 * THE RULING (the lead's pb129, (1) and (2)): "A helper who stands beyond the wall of a locked ring is a foe
 * the knight cannot come to"; "where the side point of l.125 lies beyond the wall of a locked ring, the
 * flanker seeks it no further out than his own circle may stand inside the wall (the point brought straight
 * toward the rings middle until his circle touches the wall from inside)". The plan's lines he reads
 * together: game-plan/ENEMIES-bosses.md l.84 ("Ours is a solid wall ... The boss cannot leave the ring
 * either"), l.85 and l.108 (helpers enter through the wall); game-plan/ENEMIES-behaviours.md l.125 (the
 * side point, `flanker_side_offset_L` off the knight; "grounded").
 *
 * THE FAULT (MEASURED Dec 13, 2026, on 740581bc: tests/sim/weapons/steel_pulse_loop.test.ts, the clause of
 * the wall's own bed, red; the weapons builder's probe of it: 11 helper Pack Flankers stood beyond their
 * wall line, 10 of them beyond the ring's radius): the walk round the knight (the lead's wh21) stops no
 * flanker short of his side point, and with the knight pressed on the wall that point lies beyond it.
 *
 * WHAT IS RIDDEN: the enemies' bed (./driver, the real module, a knight who stands) on the first level of
 * each land; a fight's locked ring laid so that the knight stands pressed on its wall on the side of the
 * land's Pack Flanker, a helper; the helper set whole inside, half the ring's radius from its middle along
 * the knight's line. The watch is the arrival's grace and `despawn_far_delay_s`.
 *
 * WHAT IS HELD:
 *   1. The bed asks something (green before the cure and after): the side point lies beyond the helper's
 *      wall line; and with NO ring the same helper, set the same, comes beyond where that line would be.
 *   2. RED before the cure: with the ring locked, on no tick of the watch does the helper's circle lie
 *      beyond the wall. Touching the wall's line is inside (./hand.ts, insideRing).
 * WHAT IS NOT HELD: a helper that is not yet inside (the entry through the wall stays as built); a push; a
 * card's travel; a knight who rides; any other role with a goal of its own; the real loop.
 *
 * THE VIEW: not a test of the view; the bed stands at a view of 1 BY NAME (./driver VIEW_OF_ONE). No number
 * of the game is typed: the radii, the offset and the times are the data's by name. The loops are bounded.
 */
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { BossFight, DataId, Enemy, Vec } from '../../../src/sim/contract/index';
import { levelId } from '../../../src/sim/index';
import { bodyDef, bodyId } from '../../../src/sim/enemies/bodies';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, besideLine, makeBed, wayOf } from './driver';
import type { Bed } from './driver';

const ROLE = 'Pack Flanker';
/** The form of a body a boss calls in. */
const HELPER = 'helper';
/** The level of a land the bed stands on: its first. */
const FIRST = 1;
/** Half of a length: where the helper is set, between the ring's middle and its wall. */
const HALF = 1 / 2;
/** What the rounding may leave of a circle beyond a line, in L: a bound of the arithmetic (as src/sim/enemies/clip.ts has it), no number of the game. */
const ROUNDING = 1e-9;

/** Each land's Pack Flanker: the first body of its roster the module gives that role. */
const FLANKERS = ((): { land: string; number: number; name: string; body: DataId }[] => {
  const probe = makeBed(undefined, VIEW_OF_ONE);
  const out: { land: string; number: number; name: string; body: DataId }[] = [];
  for (const roster of probe.data.tables.rosters) {
    for (const b of roster.bodies) {
      if (b.fields['Stats']?.classes?.['health']?.class === 'Elite') continue;
      const body = bodyId(probe.data, roster.code, b.name);
      if (bodyDef(probe.data, body, HELPER).role !== ROLE) continue;
      out.push({ land: roster.code, number: roster.number, name: b.name, body });
      break;
    }
  }
  return out;
})();

/** The ticks of a watch: the arrival's grace and the time a far body is given before it is taken off. */
const watch = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
const from = (at: Vec, to: Vec): number => hypot(to.x - at.x, to.y - at.y);

interface Scene { bed: Bed; e: Enemy; ring: NonNullable<BossFight['ring']>; sidePoint: Vec }

/**
 * A bed on the land's first level, the knight standing; a ring of the fight's radius laid so that he stands
 * pressed on its wall (his body circle on it) on the helper's side of his line; the helper whole inside. With
 * `locked` false no fight is laid at all: the same places, and no wall.
 */
function scene(f: (typeof FLANKERS)[number], locked: boolean): Scene {
  const bed = makeBed(undefined, VIEW_OF_ONE, levelId({ land: f.number, level: FIRST }));
  const rider = bed.state.rider;
  rider.vel = { x: 0, y: 0 };
  const e = bed.put(f.body, HELPER, { ...rider.pos });
  const side = e.ai['side'] as number;
  const r = settingNumber('boss_arena_radius_L');
  // The ring's middle: from the knight, away from the helper's side, the radius less his own body circle.
  const middle = besideLine(bed.state, -side, r - bed.data.number('rider_body_radius_L'));
  const ring = { x: middle.x, y: middle.y, r, locked: true };
  const way = wayOf(bed.state);
  const at = { x: ring.x + way.x * r * HALF, y: ring.y + way.y * r * HALF };
  e.pos = { ...at };
  e.prev = { ...at };
  if (locked) {
    const tick = bed.state.clock.tick;
    bed.state.boss = { fight: 0, last: false, card: '', enemyId: -1, stage: 'fight', warningUntil: tick, ring, open: false, openUntil: tick, own: {} };
  }
  return { bed, e, ring, sidePoint: besideLine(bed.state, side, proseNumber('flanker_side_offset_L')) };
}

/** How far a circle at a place reaches beyond the ring's wall; 0 or under: inside it, touching counted inside. */
const beyond = (s: Scene, at: Vec): number => from(s.ring, at) + s.e.radius - s.ring.r;

describe('a Pack Flanker in a locked ring seeks his side point no farther out than the wall lets his circle stand (ENEMIES-bosses.md l.84; ENEMIES-behaviours.md l.125; the lead\'s pb129)', () => {
  it('every land of the data has a Pack Flanker, and each is ridden as a helper', () => {
    const probe = makeBed(undefined, VIEW_OF_ONE);
    expect(FLANKERS.length).toBe(probe.data.tables.rosters.length);
  }, RIDE_LIMIT_MS);

  it.each(FLANKERS)('$land $name: the bed asks something: his side point lies beyond his wall line, and with no ring he comes beyond it', (f) => {
    const s = scene(f, false);
    expect(s.bed.state.boss).toBeNull();
    expect(beyond(s, s.e.pos), 'he is set whole inside').toBeLessThan(0);
    expect(beyond(s, s.sidePoint), 'the side point lies beyond his wall line').toBeGreaterThan(ROUNDING);
    let most = beyond(s, s.e.pos);
    for (let i = 0; i < watch(s.bed) && !s.e.gone; i++) {
      s.bed.step();
      most = Math.max(most, beyond(s, s.e.pos));
    }
    expect(most, 'with no wall he comes beyond where its line would be').toBeGreaterThan(ROUNDING);
  }, RIDE_LIMIT_MS);

  it.each(FLANKERS)('$land $name: with the ring locked, on no tick does his circle lie beyond the wall', (f) => {
    const s = scene(f, true);
    expect(beyond(s, s.e.pos), 'he is set whole inside').toBeLessThan(0);
    expect(beyond(s, s.sidePoint), 'the side point lies beyond his wall line').toBeGreaterThan(ROUNDING);
    const out: number[] = [];
    let most = beyond(s, s.e.pos);
    let moved = 0;
    for (let i = 0; i < watch(s.bed) && !s.e.gone; i++) {
      const was = { ...s.e.pos };
      s.bed.step();
      if (from(was, s.e.pos) > 0) moved += 1;
      most = Math.max(most, beyond(s, s.e.pos));
      if (beyond(s, s.e.pos) > ROUNDING) out.push(s.bed.state.clock.tick);
    }
    // The clause is asked of something: he walked in the watch.
    expect(moved).toBeGreaterThan(0);
    expect(out, `his circle lay beyond the wall on ${out.length} ticks, at most ${most} L beyond it`).toEqual([]);
  }, RIDE_LIMIT_MS);
});
