/**
 * THE GUARD OF THE WALL OF A LOCKED RING, EVERY KIND THAT PURSUES (the lead's pb131 (3), Dec 13, 2026,
 * 5:04 AM MT: "a guard test, tests alone, of every kind that pursues inside a locked ring, pressed as his
 * test presses the flanker: no circle beyond the wall on any tick; owner the enemies builder, read by floor
 * reader 9 ... If it is red for another kind, the hold moves to the common stride by ONE cure and the
 * flankers own hold goes out with it: never two holds").
 *
 * "His test" is the contract builder's ./flanker-ring-wall.test.ts, on the lead's pb129: "A helper who
 * stands beyond the wall of a locked ring is a foe the knight cannot come to" (ENEMIES-bosses.md l.84, "Ours
 * is a solid wall ... The boss cannot leave the ring either"; l.85 and l.108, helpers enter through the
 * wall). This file presses every other kind the same way and holds no cure: it is tests alone.
 *
 * WHAT IS RIDDEN: the enemies' bed (./driver, the real module, a knight who stands) on the first level of
 * each land; for every body of that land's roster that is no elite, a helper, and for each half of the
 * knight's line: a fight's locked ring laid so that the knight stands
 * pressed on its wall on that half; the helper set whole inside, half the ring's radius from its middle
 * along the knight's line. The watch is the arrival's grace and `despawn_far_delay_s`, as his.
 *
 * WHAT IS HELD:
 *   1. Every land of the data is ridden, and every body of its roster that is no elite; a Pack Flanker among them.
 *   2. Of each kind, on each half: he is set whole inside, and on no tick of the watch does his circle lie
 *      beyond the wall. Touching the wall's line is inside (src/sim/enemies/hand.ts, insideRing). The failure names the
 *      first tick, how far, and what he was at before that step and after it (the pursuit, or a card).
 *   3. THE BED ASKS SOMETHING: a kind that did not walk on a tick of a watch was asked nothing there; it is
 *      counted and said in the output, always, by land, kind and half; and in every land EVERY kind walked
 *      on a half at the least: a bed gone lame for one kind is red.
 * WHAT IS NOT HELD: a helper that is not yet inside (the entry through the wall stays as built); a push; a
 * knight who rides; the real loop. A card's travel is not set apart: a circle a card carries beyond the wall
 * turns clause 2 red as a walk does, and the failure says which it was.
 *
 * PICK (the lead's pb131 (3) says "every kind that pursues" and names no list): every body of a land's
 * roster in a helper's form, the fliers with them, each body and not one for its role; a kind is asked
 * where it walked. To undo: narrow KINDS.
 * PICK (the same line; ENEMIES-bosses.md l.85 and l.108 speak of the helpers a fight calls in): no elite is
 * ridden: the roster's bodies of the Elite health class are left out, as the beds of this folder leave them
 * out of a kind's list (./burrower-on-knight.test.ts, ./flanker-round-knight.test.ts); an elite inside a
 * ring is not held here. To undo: the one line of KINDS that passes them by.
 * PICK (pb131 (3), "pressed as his test presses the flanker"; his test presses on the flanker's own half):
 * both halves of the knight's line for every kind, the flanker too. To undo: SIDES to the one half.
 * PICK (the same line names no floor of the bed): the floor of the kinds that walk in a land is ALL of its
 * kinds, a Pack Flanker among them; a land where one kind walked on neither half is red, never a lower
 * floor. To undo: the clause of the floor.
 *
 * THE VIEW: not a test of the view; the bed stands at a view of 1 BY NAME (./driver VIEW_OF_ONE). No number
 * of the game is typed: the radii and the times are the data's by name. The loops are bounded.
 */
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import type { BossFight, DataId, Enemy, Vec } from '../../../src/sim/contract/index';
import { levelId } from '../../../src/sim/index';
import { bodyDef, bodyId } from '../../../src/sim/enemies/bodies';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, besideLine, makeBed, wayOf } from './driver';
import type { Bed } from './driver';

const FLANKER = 'Pack Flanker';
/** The form of a body a boss calls in. */
const HELPER = 'helper';
/** The level of a land the bed stands on: its first. */
const FIRST = 1;
/** Half of a length: where the helper is set, between the ring's middle and its wall. */
const HALF = 1 / 2;
/** The two halves of the knight's line (./driver besideLine). */
const SIDES = [1, -1] as const;
/** What the rounding may leave of a circle beyond a line, in L: a bound of the arithmetic (the same as ROUNDING of src/sim/enemies/clip.ts), no number of the game. */
const ROUNDING = 1e-9;

interface Kind { land: string; number: number; role: string; name: string; body: DataId }

/** Each land's kinds: every body of its roster as a helper; no elite (the PICK above). */
const KINDS = ((): Kind[] => {
  const probe = makeBed(undefined, VIEW_OF_ONE);
  const out: Kind[] = [];
  for (const roster of probe.data.tables.rosters) {
    for (const b of roster.bodies) {
      if (b.fields['Stats']?.classes?.['health']?.class === 'Elite') continue;
      const body = bodyId(probe.data, roster.code, b.name);
      out.push({ land: roster.code, number: roster.number, role: bodyDef(probe.data, body, HELPER).role, name: b.name, body });
    }
  }
  return out;
})();

const LANDS = ((): { land: string; kinds: Kind[] }[] => {
  const out: { land: string; kinds: Kind[] }[] = [];
  for (const k of KINDS) {
    const known = out.find((l) => l.land === k.land);
    if (known) known.kinds.push(k);
    else out.push({ land: k.land, kinds: [k] });
  }
  return out;
})();

/** The ticks of a watch: the arrival's grace and the time a far body is given before it is taken off. */
const watch = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
const from = (at: Vec, to: Vec): number => hypot(to.x - at.x, to.y - at.y);
/** What a body is at: the module's own word of its state (the pursuit is 'move'), or none where a hand keeps another. */
const doing = (e: Enemy): string => String(e.ai['st'] ?? 'none');

interface Scene { bed: Bed; e: Enemy; ring: NonNullable<BossFight['ring']> }

/**
 * A bed on the land's first level, the knight standing; a locked ring of the fight's radius laid so that he
 * stands pressed on its wall (his body circle on it) on the half `side` of his line; the helper whole inside.
 */
function scene(k: Kind, side: number): Scene {
  const bed = makeBed(undefined, VIEW_OF_ONE, levelId({ land: k.number, level: FIRST }));
  const rider = bed.state.rider;
  rider.vel = { x: 0, y: 0 };
  const e = bed.put(k.body, HELPER, { ...rider.pos });
  const r = settingNumber('boss_arena_radius_L');
  // The ring's middle: from the knight, away from the half, the radius less his own body circle.
  const middle = besideLine(bed.state, -side, r - bed.data.number('rider_body_radius_L'));
  const ring = { x: middle.x, y: middle.y, r, locked: true };
  const way = wayOf(bed.state);
  const at = { x: ring.x + way.x * r * HALF, y: ring.y + way.y * r * HALF };
  e.pos = { ...at };
  e.prev = { ...at };
  const tick = bed.state.clock.tick;
  bed.state.boss = { fight: 0, last: false, card: '', enemyId: -1, stage: 'fight', warningUntil: tick, ring, open: false, openUntil: tick, own: {} };
  return { bed, e, ring };
}

/** How far a circle at a place reaches beyond the ring's wall; 0 or under: inside it, touching counted inside. */
const beyond = (s: Scene, at: Vec): number => from(s.ring, at) + s.e.radius - s.ring.r;

interface Ride { kind: Kind; side: number; setInside: boolean; walked: number; out: number; most: number; first: string }

/** One watch of one kind on one half. */
function ride(k: Kind, side: number): Ride {
  const s = scene(k, side);
  const got: Ride = { kind: k, side, setInside: beyond(s, s.e.pos) < 0, walked: 0, out: 0, most: beyond(s, s.e.pos), first: '' };
  for (let i = 0; i < watch(s.bed) && !s.e.gone; i++) {
    const was = { ...s.e.pos };
    const before = doing(s.e);
    s.bed.step();
    if (from(was, s.e.pos) > 0) got.walked += 1;
    const b = beyond(s, s.e.pos);
    got.most = Math.max(got.most, b);
    if (b > ROUNDING) {
      got.out += 1;
      if (got.first === '') got.first = `first on tick ${s.bed.state.clock.tick}, ${b} L beyond it, from '${before}' to '${doing(s.e)}'`;
    }
  }
  return got;
}

/** The rides of a land, ridden once and kept: every kind on both halves. */
const kept = new Map<string, Ride[]>();
function ridesOf(land: { land: string; kinds: Kind[] }): Ride[] {
  let rides = kept.get(land.land);
  if (!rides) {
    rides = land.kinds.flatMap((k) => SIDES.map((side) => ride(k, side)));
    kept.set(land.land, rides);
  }
  return rides;
}

const named = (r: Ride): string => `${r.kind.land} ${r.kind.name} (${r.kind.role}), the half ${r.side}`;

describe('no kind that pursues inside a locked ring comes with its circle beyond the wall (ENEMIES-bosses.md l.84; the lead\'s pb129 and pb131 (3))', () => {
  it('every land of the data is ridden, each with a Pack Flanker among its kinds', () => {
    const probe = makeBed(undefined, VIEW_OF_ONE);
    expect(LANDS.length).toBe(probe.data.tables.rosters.length);
    for (const land of LANDS) expect(land.kinds.some((k) => k.role === FLANKER), `${land.land} holds a Pack Flanker`).toBe(true);
  }, RIDE_LIMIT_MS);

  it.each(LANDS)('$land: THE BED ASKS SOMETHING: every kind walked on a half at the least, and each ride that did not is said', (land) => {
    const rides = ridesOf(land);
    const walked = land.kinds.filter((k) => rides.some((r) => r.kind === k && r.walked > 0));
    const still = rides.filter((r) => r.walked === 0);
    console.log(`RING WALL ${land.land}: ${land.kinds.length} kinds, ${rides.length} rides; walked: ${walked.map((k) => `${k.name} (${k.role})`).join(', ') || 'none'}; ` +
      `asked nothing (no step in the watch): ${still.length}${still.length ? `: ${still.map(named).join('; ')}` : ''}`);
    expect(walked.some((k) => k.role === FLANKER), 'the Pack Flanker walked').toBe(true);
    expect(land.kinds.filter((k) => !walked.includes(k)).map((k) => `${k.land} ${k.name} (${k.role})`), 'the kinds that walked on neither half').toEqual([]);
  }, RIDE_LIMIT_MS);

  it.each(LANDS)('$land: every kind is set whole inside, and on no tick does its circle lie beyond the wall', (land) => {
    const rides = ridesOf(land);
    expect(rides.filter((r) => !r.setInside).map(named), 'set whole inside').toEqual([]);
    const beyondIt = rides.filter((r) => r.out > 0).map((r) => `${named(r)}: beyond the wall on ${r.out} ticks, at most ${r.most} L; ${r.first}`);
    expect(beyondIt).toEqual([]);
  }, RIDE_LIMIT_MS);
});
