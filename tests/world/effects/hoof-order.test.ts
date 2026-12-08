// THE HOOF-DUST IN THE SCENE'S LIST: NONE WHILE HE STANDS, AND UNDER EVERY WARNING (the lead's order of Dec 7, 2026, 11:53 AM MT,
// (4): "red first where a rule can hold it (no kick while he stands by the rules; no kick laid over a warning stronger than
// ruled; nothing past the reach of the piece)"; his ruling of 10:43 AM MT, (b): "the place stays under the marks as ruled; firm
// on bare earth and faint in a deep fill ...: nothing may hide a warning"; the plan, game-plan/boss-cards/LA1-borderland-keep.md
// l.93: "When the horse stops, the puffs stop").
//
// The order of a picture is the order of the scene's list (src/scenes/level/model.ts, l.2: "The list is in the order of
// drawing"), and what the list holds is the scene's: no painter can change either. So this file reads the scene's own list of a
// Keg Lob the RULES begin for the Powder-Badger (the Bombardier of land 1 with its signature Hold Still,
// src/sim/boss/bombardier-la1.ts), the rider riding and then standing, as tests/sim/boss/bombardier-la1.test.ts rides him.
//
// FOUR TESTS. The first says the bed is true. The second says the scene lists the ring on a tick he rides through the tell (an
// EXPECTED FAIL until the scene handed the item; RESTATED Dec 7, 2026 on the scene's hand-in bc2d23c7, which lists it: now
// `it`). The third and the fourth are the two rules themselves: they hold for every ring of the look the list holds, and the
// second and the fourth say that the lists hold one, beside a danger mark. Each rule is shown to bite on lists made by hand.
//
// THE TEST'S RIDER: the stub of the rider moves nobody, so a rider who rides is put at another place before every tick WITH THE
// SPEED the rules would give him, and one who stands is left where he is at no speed (as the scene's own test rides him,
// tests/scenes/level/hoof-dust.test.ts: the scene kicks no dust for a knight whose own item says no speed, src/scenes/level/
// hoof-dust.ts, `rides`; the bed of this file before the restating moved him with no speed, so the scene listed none for it).
// THE TELL: the scene takes a ring of the Keg Lob standing in its phase `tell` for the throw's tell, not the wind-up (the same
// file, `lobTold`): so he rides from the wind-up until a mark of the Badger's stands in its tell, two strides more, then stands.
import { describe, expect, it } from 'vitest';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { holdStill, holdStillOwn } from '../../../src/sim/boss/bombardier-la1';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { HOOF_DUST_LOOK, strideFallsOn } from '../../../src/world/effects/hoof';
import { riderPlan } from '../../../src/world/rider/index';
import RIG from '../../../src/world/rider/rig.json';
import { rideTo, roleFixture, standing, tick, until } from '../../sim/boss/role-helpers';
import type { RoleFixture } from '../../sim/boss/role-helpers';

type F = RoleFixture<BombardierKit>;
type Listed = Pick<DrawItem, 'kind' | 'look'> & { stateSince?: number };
type Seen = { tick: number; still: number; told: boolean; list: Listed[] };

const RING = 'ring';
/** What the kick must lie under: the danger marks of the rules (told and live), every body, the rider. */
const OVER_IT = ['warning', 'hazard', 'enemy', 'rider'];
const isKick = (it0: Listed): boolean => it0.kind === RING && it0.look === HOOF_DUST_LOOK;

/** The lists of the scene from the first tick of a Keg Lob's wind-up: the rider rides until a mark of the Badger's stands in its tell and two strides of his gallop more, then stands two.
 * `speedSaid`: the standing knight is left where he is with his speed still said, so that of the scene's reads the rules' count ALONE says he stands. */
function listsOfALob(speedSaid = false): { rode: Seen[]; stood: Seen[] } {
  const f: F = roleFixture((frame) => bombardier(frame, [holdStill()]), 'Bombardier', false, holdStill().land);
  const model = new SceneModel();
  const none = [].length, two = [f, f].length;
  // one stride of the gallop in ticks: a whole turn of its painted keys at the knight's painter's own rate (no number typed)
  const stride = Math.max(1, Math.floor((RIG.gallop.length / riderPlan().gallopRate) * f.data.stepHz));
  const speed = f.data.number('knight_ride_speed_L_s');
  const stir = (): void => {
    const p = f.state.rider.pos, way = f.state.clock.tick % two === none ? speed : -speed;
    rideTo(f, { x: p.x, y: p.y + way / f.data.stepHz });
    f.state.rider.vel = { x: none, y: way };
  };
  const halt = (): void => { rideTo(f, f.state.rider.pos); f.state.rider.vel = { x: none, y: speedSaid ? speed : none }; };
  const told = (): boolean => standing(f).some((h) => h.phase === 'tell');
  until(f, () => { model.tick(f.state, []); if (bombardierOwn(f.fight).attack === 'lob' && bombardierOwn(f.fight).phase === 'windup') return true; stir(); return false; }, 'the wind-up of the Keg Lob');
  const see = (): Seen => {
    model.tick(f.state, []);
    return { tick: f.state.clock.tick, still: holdStillOwn(f.fight).still, told: told(), list: model.list(f.state, 0).map((it0) => ({ kind: it0.kind, look: it0.look, stateSince: (it0 as unknown as { stateSince?: number }).stateSince })) };
  };
  const rode: Seen[] = [], stood: Seen[] = [];
  // a bound of the test (the level's own length in ticks, as the helpers' `until` bounds itself), no number of the game
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = none; !told(); i++) { if (i >= limit) throw new Error('never reached: a mark of the Keg Lob in its tell'); stir(); tick(f); rode.push(see()); }
  for (let i = 0; i < stride * two; i++) { stir(); tick(f); rode.push(see()); }
  for (let i = 0; i < stride * two; i++) { halt(); tick(f); stood.push(see()); }
  return { rode, stood };
}

/** NONE WHILE HE STANDS: no ring of the kick is born on a tick the rules counted him standing. `still`: the rules' count on each tick. */
function noneBornStanding(list: readonly Listed[], still: ReadonlyMap<number, number>): boolean {
  return list.every((it0) => !isKick(it0) || !((still.get(it0.stateSince ?? -1) ?? 0) > 0));
}
/** UNDER EVERY WARNING AND EVERY BODY: every ring of the kick is listed before every danger mark, every body and the rider. */
function underTheMarks(list: readonly Listed[]): boolean {
  return list.every((kick, i) => !isKick(kick) || list.every((other, j) => !OVER_IT.includes(other.kind) || j > i));
}

describe('the hoof-dust in the scene\'s list', () => {
  it('the bed is true: the rules begin a Keg Lob; while he rides they count no standing tick and a mark of the Badger\'s stands; when he stands they count every tick; the scene lists the rider throughout', () => {
    const { rode, stood } = listsOfALob();
    expect(rode.length).toBeGreaterThan(1);
    for (const s of rode) expect(s.still, `tick ${s.tick}`).toBe(0);
    expect(rode.some((s) => s.told)).toBe(true);
    // he stands from the first tick left where he was: the count rises tick by tick
    expect(stood[stood.length - 1]!.still).toBeGreaterThan(stood.length / [stood, stood].length);
    for (const s of [...rode, ...stood]) expect(s.list.filter((it0) => it0.kind === 'rider'), `tick ${s.tick}`).toHaveLength(1);
  });

  it('the scene lists a ring of the kick on a tick he rides through the Keg Lob\'s tell (the EXPECTED FAIL of before the scene\'s hand-in, now held), born on a tick the rules counted him riding', () => {
    const { rode } = listsOfALob();
    expect(rode.some((s) => s.told && s.list.some(isKick))).toBe(true);
    // none before a mark stood in its tell
    for (const s of rode) if (!rode.some((o) => o.tick <= s.tick && o.told)) expect(s.list.some(isKick), `tick ${s.tick}`).toBe(false);
  });

  it('NO KICK WHILE HE STANDS BY THE RULES: on every tick, no ring of the kick the scene lists was born on a tick the rules counted him standing; at no speed, and with his speed still said (the rules\' count alone)', () => {
    for (const speedSaid of [false, true]) {
      const { rode, stood } = listsOfALob(speedSaid);
      const still = new Map<number, number>([...rode, ...stood].map((s) => [s.tick, s.still]));
      for (const s of stood) expect(s.still, `tick ${s.tick}`).toBeGreaterThan([].length);
      // the rule has something to refuse: a stride of the gallop's count falls on a tick he stands while a mark stands in its tell
      expect(stood.some((s) => s.told && strideFallsOn(s.tick)), `speed said ${speedSaid}`).toBe(true);
      for (const s of [...rode, ...stood]) expect(noneBornStanding(s.list, still), `tick ${s.tick}, speed said ${speedSaid}`).toBe(true);
    }
  });

  it('NO KICK OVER A WARNING: on every tick the scene lists it, the kick lies under every danger mark, every body and the rider; and a list holds the kick and a danger mark together', () => {
    const { rode, stood } = listsOfALob();
    for (const s of [...rode, ...stood]) expect(underTheMarks(s.list), `tick ${s.tick}`).toBe(true);
    expect([...rode, ...stood].some((s) => s.list.some(isKick) && s.list.some((o) => o.kind === 'warning' || o.kind === 'hazard'))).toBe(true);
  });

  it('the rules bite: lists made by hand', () => {
    const kick = (stateSince: number): Listed => ({ kind: RING, look: HOOF_DUST_LOOK, stateSince });
    const mark: Listed = { kind: 'warning', look: 'circle' }, live: Listed = { kind: 'hazard', look: 'circle.Heavy' };
    const body: Listed = { kind: 'enemy', look: 'any' }, rider: Listed = { kind: 'rider', look: 'any' }, floor: Listed = { kind: 'ground', look: 'any' };
    const other: Listed = { kind: RING, look: 'another', stateSince: 3 };
    // he rode on ticks 1 and 2 and stood from tick 3
    const still = new Map<number, number>([[1, 0], [2, 0], [3, 1], [4, 2]]);
    // right: over the floor, under the mark, the live mark, the body and the rider; born while he rode, still seen while he stands
    expect(underTheMarks([floor, kick(2), mark, live, body, rider])).toBe(true);
    expect(noneBornStanding([floor, kick(1), kick(2), mark, body, rider], still)).toBe(true);
    // none listed: nothing to hold
    expect(underTheMarks([floor, mark, body, rider])).toBe(true);
    expect(noneBornStanding([floor, mark, body, rider], still)).toBe(true);
    // wrong: over a warning; over a live mark; over a body; over the rider
    expect(underTheMarks([floor, mark, kick(2), body, rider])).toBe(false);
    expect(underTheMarks([floor, live, kick(2), body, rider])).toBe(false);
    expect(underTheMarks([floor, mark, body, kick(2), rider])).toBe(false);
    expect(underTheMarks([floor, mark, body, rider, kick(2)])).toBe(false);
    // wrong: born on a tick he stood
    expect(noneBornStanding([floor, kick(3), mark, body, rider], still)).toBe(false);
    expect(noneBornStanding([floor, kick(2), kick(4), mark, body, rider], still)).toBe(false);
    // another ring of the scene is held by neither
    expect(underTheMarks([floor, mark, other, body, rider])).toBe(true);
    expect(noneBornStanding([floor, other, mark, body, rider], still)).toBe(true);
  });
});
