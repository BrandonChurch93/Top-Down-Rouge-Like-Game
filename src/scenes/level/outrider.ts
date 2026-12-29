// THE OUTRIDER'S PENNANT, ITS GOLD RIBBON TO THE SAND-KHAN'S STANDARD, AND THE RIBBON'S SNAP, AS THE FIGHT'S BAGS
// SAY THEM (the keeper's row O3222, LOT JP: "THE LAYING IN src/scenes/level IS YOURS; agree the hand with the
// two"; game-plan/boss-cards/LA4-scorched-wastes.md l.157: "a small bronze pennant linked to the Khan's
// sun-disc standard by a thin, harmless gold tether-ribbon that sags between them"; l.151, the call's recovery:
// "golden tether ribbons settle taut to the Outriders"; l.161: "gold ribbon shatters"; game-plan/
// BALANCE-feel.md l.363, row PR15-2: "tether spans actual standard-to-pennant endpoints ... Never freeze
// nominal length after bodies move").
//
// THE HAND, agreed with the knight's painter on Dec 11, 2026 (his words of 6:58 PM MT, the scene's yes; his
// painter: src/world/effects/outrider.ts, answered through the effects' door). Two items of the kind burst,
// each under an Outrider's id:
//  - OUTRIDER_RIBBON, one for each id of the fork's `riders` whose body lives: `x`, `y` its ground point as its
//    own item has it between two ticks, `size` its radius, `x2`, `y2` the standard's foot, `t` how taut;
//  - OUTRIDER_SNAP, one where an id of `riders` fell: `x`, `y` where it fell, `size` its radius, `x2`, `y2` the
//    standard's foot, `t` the share spent of the fallen body's own listing.
// Listed only where a painter of the look answers (no stand-in of the scene's own), under every danger mark
// and every body: "never deals damage from ... tether-ribbons" (l.160), and a harmless thing covers no danger.
//
// THE READINGS OF fight.own, each by name. No rule reads what the scene makes of them; the scene writes nothing:
//  - under the fork's key (src/sim/boss/warlord-la4.ts, OUTRIDER_FORK_KEY, ForkOwn): `riders`, `shut`;
//  - under the role's key (src/sim/boss/warlord.ts, WARLORD_KEY, WarlordOwn): `banner`, `planted`, and
//    `attack`, `phase`, `from`, `until`.
// A bag of another form says nothing and stops nothing.
//
// PICKS, each with its undo:
//  - THE STANDARD'S FOOT (the painter's words): the bag's `banner` while `planted`; else the Khan's own ground
//    point between two ticks, since he holds it up. No Khan in the state and no planted banner: nothing is
//    listed, a ribbon to nowhere is no ribbon. To undo: forkOf, `planted`.
//  - HOW TAUT (the painter's pick, taken; l.157 "sags", l.151 "settle taut"): 0 once the fork is `shut`; 0 in
//    the call's strike; in the call's recovery the share of it run at this picture, by the bag's `from` and
//    `until`; 1 at every other time. ForkOwn holds no tick of the settling and `shut` has none: where the bag's
//    recovery has no length there is no share, and it is 1. To undo: tautOf.
//  - THE SNAP ENDS WITH THE BODY'S LISTING (the painter's pick of 7:12 PM MT: "the snap ends with the body's
//    listing rather than you holding the body longer"): `t` is the share of the dead body's own listing spent
//    (bodies.ts, DeadBody.at and .until), by the clock the dead body is listed by, and the snap is listed at
//    the very pictures that body is. The scene reads no life of the snap from the painter. To undo: a record
//    of the scene's own, kept by another length.
//  - A LIVING BODY is one the state holds that is not `gone` (src/sim/contract/types.ts, Enemy.gone: "True
//    from the tick it died or was removed"). One that left without dying has neither ribbon nor snap.
import { WARLORD_KEY } from '../../sim/boss/warlord';
import type { WarlordAttack, WarlordPhase } from '../../sim/boss/warlord';
import { OUTRIDER_FORK_KEY } from '../../sim/boss/warlord-la4';
import type { BossFight, Json } from '../../sim/contract/index';
import type { WorldItem, WorldPainter } from '../../contracts/world';
import { bendWeight } from './bend';

/** The disc is part of the 305x320 Khan cut. Read its posed transform once
 * for both tethers, including the mirror, flinch and Broken-Flank return. */
export function sunDisc(khan: WorldItem, paint: WorldPainter, now: number) {
  let disc: { x: number; y: number } | undefined;
  paint(khan, {
    now, add() {},
    picture(key, x, y, w, h, angle, _tint, _alpha, ax = .5, ay = 1, _add, _cut, bend) {
      if (!key.includes('/' + khan.look)) return;
      const dread = key.startsWith('field-la4-dread/');
      const [px, py]: [number, number] = key.endsWith('_open') ? [266, 67]
        : key.endsWith('_strike') ? (dread ? [257, 54] : [259, 52])
        : key.endsWith('_tell') ? (dread ? [241, 39] : [244, 40])
        : dread ? [262, 40] : [266, 39];
      const u = (px / 305 - ax) * w, v = (py / 320 - ay) * h;
      const mix = bend ? bendWeight(bend, v) : 0;
      const c = Math.cos(angle), s = Math.sin(angle);
      disc = { x: x + u*c - v*s + mix*(bend?.dx ?? 0), y: y + u*s + v*c + mix*(bend?.dy ?? 0) };
    },
  });
  return disc;
}

/** The kind the two are listed under (the lead's ruling of Dec 5, 2026, 8:36 AM MT, as the kegs': "the kind is `burst` or `spark`"). */
export const OUTRIDER_KIND = 'burst';
/** The pennant with its ribbon, and the ribbon's snap: the knight's painter's two looks. */
export const OUTRIDER_RIBBON = 'outrider_ribbon';
export const OUTRIDER_SNAP = 'outrider_snap';

/** What the Warlord's bag says in its Call to Arms (warlord.ts, WarlordOwn: `attack`, `phase`). */
const CALL: { readonly attack: WarlordAttack; readonly strike: WarlordPhase; readonly recovery: WarlordPhase } = { attack: 'call', strike: 'strike', recovery: 'recovery' };

/** The fork at a picture: its Outriders' ids (the bag's own list, read and not kept), whether the banner is planted and where, how taut the ribbons are. */
export interface ForkNow { riders: readonly Json[]; planted: boolean; x: number; y: number; taut: number }

type Bag = { readonly [key: string]: Json };
const bagOf = (value: Json | undefined): Bag | null => (value !== undefined && value !== null && typeof value === 'object' && !Array.isArray(value) ? value : null);
const clamp01 = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);

/** How taut the ribbons are at the picture `share` of the way from the tick before `now` to `now` (HOW TAUT, above). */
function tautOf(bag: Bag, fork: Bag, now: number, share: number): number {
  // The role releases W2 after the fork's tick; a kill on this frame is already too late.
  if (fork['shut'] === true || (bag['attack'] === 'roar' && bag['phase'] === 'strike')) return 0;
  if (bag['attack'] !== CALL.attack) return 1;
  if (bag['phase'] === CALL.strike) return 0;
  if (bag['phase'] !== CALL.recovery) return 1;
  const from = bag['from'];
  const until = bag['until'];
  if (typeof from !== 'number' || typeof until !== 'number' || !(until > from)) return 1;
  return clamp01((now - 1 + share - from) / (until - from));
}

const forkNow: ForkNow = { riders: [], planted: false, x: 0, y: 0, taut: 0 };

/**
 * What the fight's two bags say of the fork at this picture; null where they say none (no fight, another
 * role, a land with no fork, no Outrider named, a bag of another form). The answer is the reader's own and is
 * used again at its next call.
 */
export function forkOf(fight: BossFight | null, now: number, share: number): ForkNow | null {
  // LA4.9 retains the final fight through the clear. Its planted coordinates
  // outlive the sun-disc: neither a tether nor a snap can still tie to it.
  if (fight === null || fight.stage === 'dead') return null;
  const fork = bagOf(fight.own[OUTRIDER_FORK_KEY]);
  const bag = bagOf(fight.own[WARLORD_KEY]);
  if (fork === null || bag === null) return null;
  const riders = fork['riders'];
  if (!Array.isArray(riders) || riders.length === 0) return null;
  const banner = bagOf(bag['banner']);
  const x = banner === null ? undefined : banner['x'];
  const y = banner === null ? undefined : banner['y'];
  forkNow.riders = riders;
  forkNow.planted = bag['planted'] === true && typeof x === 'number' && typeof y === 'number';
  forkNow.x = typeof x === 'number' ? x : 0;
  forkNow.y = typeof y === 'number' ? y : 0;
  forkNow.taut = tautOf(bag, fork, now, share);
  return forkNow;
}

/**
 * The share of a fallen body's listing spent at a picture, by the listing's own clock (model.ts, the bodies
 * that died: a dead body is listed while `now` and the picture's share together are short of its `until`):
 * nought at the first picture of its fall, a whole where the body is listed no more.
 */
export function snapShare(at: number, until: number, now: number, share: number): number {
  return until > at ? clamp01((now + share - at) / (until - at)) : 1;
}
