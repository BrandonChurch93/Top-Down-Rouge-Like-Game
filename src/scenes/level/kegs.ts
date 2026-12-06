// THE POWDER-BADGER'S GREAT BARREL AND THE BLAST OF A KEG (the lead's row of Dec 5, 2026, 4:11 PM MT, the
// effects' sheet 40): "on its strike ONE item of the kind burst, look great_burst (id the rings, x and y the
// rings middle, size the rings radius, t the share of its life spent); from the tick the Badger lets the
// barrel go until the strike ONE item of the kind burst, look great_barrel (t the share of the tell spent),
// IN THE BODIES DEPTH ORDER BY ITS FOOT; each keg inside the ring that goes off with it gets its own
// keg_blast item on that tick". And his word of 4:18 PM MT (the boss roles' builder, read from
// src/sim/boss/bombardier.ts): a keg the barrel sets off is heard "as that kegs OWN attackBeat, beat strike,
// with its own hazard id and attack name, before its told liveAt; there is NO event that says set off by
// the barrel", so a keg's blast is laid at every keg's strike and no keg is asked who lit it.
//
// THE PLAN (game-plan/ENEMIES-bosses.md): l.377, Card Bo1, Strike: "each keg lands at the end of its fill
// and bursts"; l.388, Card Bo2: the rolling keg "bursts at the end of the lane (Heavy in the end ring)";
// l.399, Card Bo3: "all four burst together"; l.409 to l.411, Card Bo4: "one Landing ring ... around the
// spot where the barrel is set", "Wind-up, 0.8 s: it unshoulders the great barrel with both arms, sets it
// down and slaps the lid; then it runs away at Run", "Strike, 0.2 s: the barrel bursts. Heavy. Any of its
// other kegs or ground kegs inside the ring go off with it."
//
// WHAT THE SCENE READS, and nothing of the fight's bag: the hazards of the state (the name of their attack,
// which the Bombardier writes from its kit's card, src/sim/boss/bombardier.ts, `attack: card.name`; their
// shape, their phase, their two ticks) and the rules' event attackBeat with the beat `strike`. The names and
// the wind-up's time are the kit cards' own, read from the data.
//
// PICKS (each easy to undo, each on a line the row or the plan leaves open):
//  - THE TICK HE LETS IT GO is the tick the card's Wind-up ends, counted from the tick the tell began (l.410
//    names the wind-up's time and the rules run him from that tick: bombardier.ts, `act`, "tick >= own.from +
//    ctx.ticks(kit.barrel.windupS)"). No event says it. To undo: greatBarrelStandsFrom.
//  - A KEG is a round mark of the cards Bo1, Bo2 or Bo3 (the Fuse Roll's lane is a band and no keg's ring; its
//    end ring is round and is one). A land's signature that lays a ring under another name is not taken for a
//    keg: no line of the plan names its burst. To undo: isKegRing.
//  - THE STANDING BARREL AMONG THE BODIES: laid right before the first living body that stands as low as its
//    spot or lower, as a solid that stands is by its anchor (model.ts, the PICKS at the bodies' order: at one
//    height the body lies over it; a body that winds up or is aloft lies over it wherever it stands; the dead
//    lie under it and the knight over it, each by an order of its own).
//  - THE LIFE OF A BURST is the effects' painter's (src/world/effects/index.ts, kegBlastLifeTicks and
//    greatBurstLifeTicks: "The ticks the scene lists ... for"). ON THE MAIN THIS WAS BUILT ON THE PAINTER'S
//    FILE DOES NOT CARRY THEM YET (they stand on agent/world-effects): the module is asked for them by name,
//    and until it answers the life is the strike's own ticks as the card names them. No painter of these
//    looks answers on that main, so nothing is listed there; the day the painters land, their lives land
//    with them and no line here moves. To undo: import the two by name.
//  - Each of the items is listed only where a painter of its look answers (lookFor): the stand-in has no
//    picture of a keg, and a burst with no painter would be laid as a death's burst.
//
// THE KEG IN THE AIR AND THE KEG SET ON THE GROUND (l.379, Card Bo1: "Also to be drawn: the keg in flight,
// tumbling"; l.398, Card Bo3: "it drops the ground keg and the three kegs from its frame around itself, one
// each side"; the lead's ruling of Dec 5, 2026, 8:21 AM MT: "the lob and the blast are built on kept pieces
// once the scene hands the items"). The effects' painter's words (src/world/effects/kegs.ts on his branch,
// kegPainter): "`keg_lob`: x, y the ring's middle, x2, y2 where his body stood at the lock, size the ring's
// radius, t the share of the tell that is spent. `keg_set`: x, y where it stands."
// PICKS:
//  - A KEG IN THE AIR is each ring of the Keg Lob (Bo1) while it is told: l.375 has each ring laid "where the
//    rider is at the moment of its throw" and filled "as the keg's shadow grows in the ring", so the tell is
//    the flight. WHERE HIS BODY STOOD is the place of the hazard's owner on the tick the scene first saw the
//    ring (the scene's own memory: a hazard names no such place); a ring first seen with no owner in the
//    state flies from its own middle. It is laid over every body (it is in the air), with the scene's own
//    marks and under the numbers. To undo: isLobRing and the two lines of model.ts that list it.
//  - A KEG SET ON THE GROUND is each ring of the Powder Ring (Bo3) while it is told, FROM THE TELL'S FIRST
//    TICK: the card's wind-up is "0.8 s inside the tell" in a note of the data and no named number, and the
//    rules run no clock of it (bombardier.ts has no wind-up of the ring), so no tick says when a keg leaves
//    the frame. It is laid among the bodies by its foot, as the Great Barrel is. To undo: kegStandsFrom.
//    The end ring of a Fuse Roll (Bo2) holds no keg before the rolling one arrives: none is set there.
import { ticksOf } from '../../sim/contract/index';
import type { AttackBeat, Hazard } from '../../sim/contract/index';
import { kitCard, kitCardDurationS, kitCardNumber } from '../../data/index';
import * as effectsOfTheWorld from '../../world/effects/index';

/** The kind the three are listed under (the lead's ruling of Dec 5, 2026, 8:36 AM MT: "the kind is `burst` or `spark`, NEVER `shot` or `hazard`"). */
export const KEG_KIND = 'burst';
/** The blast of a keg, the Great Barrel standing on its spot, and its burst: the looks the effects' painter names. */
export const KEG_BLAST = 'keg_blast';
export const GREAT_BARREL = 'great_barrel';
export const GREAT_BURST = 'great_burst';
/** The keg in the air and the keg set on the ground (the effects' painter's two other looks). */
export const KEG_LOB = 'keg_lob';
export const KEG_SET = 'keg_set';

/** True for a look of this file's bursts: listed only where its painter answers (the PICK above). */
export function isKegLook(look: string): boolean {
  return look === KEG_BLAST || look === GREAT_BURST || look === GREAT_BARREL || look === KEG_LOB || look === KEG_SET;
}

/** The rules' beat a strike is said with (src/sim/contract/events.ts, ATTACK_BEATS). */
export const BEAT_STRIKE: AttackBeat = 'strike';

/** The name the Great Barrel's hazard carries: the kit card's own. */
export function greatBarrelAttack(): string {
  return kitCard('Bo4').name;
}

/** The names a keg's hazard carries: the Keg Lob's, the Fuse Roll's and the Powder Ring's cards. */
export function kegAttacks(): readonly string[] {
  return [kitCard('Bo1').name, kitCard('Bo2').name, kitCard('Bo3').name];
}

/** True for the Great Barrel's ring: a round mark under the card's name. */
export function isGreatBarrel(h: Hazard): boolean {
  return h.owner === 'boss' && h.shape.kind === 'circle' && h.attack === greatBarrelAttack();
}

/** True for a keg's ring: a round mark under one of the three cards' names (the PICK above). */
export function isKegRing(h: Hazard): boolean {
  return h.owner === 'boss' && h.shape.kind === 'circle' && kegAttacks().includes(h.attack);
}

/** True for a ring of the Keg Lob: a keg is in the air over it while it is told (the PICK above). */
export function isLobRing(h: Hazard): boolean {
  return h.owner === 'boss' && h.shape.kind === 'circle' && h.attack === kitCard('Bo1').name;
}

/** The look of the keg that stands on a told ring's middle among the bodies, or null: the Great Barrel, a keg of the Powder Ring, none. */
export function standingKegOf(h: Hazard): typeof GREAT_BARREL | typeof KEG_SET | null {
  if (h.owner !== 'boss' || h.shape.kind !== 'circle') return null;
  return h.attack === greatBarrelAttack() ? GREAT_BARREL : h.attack === kitCard('Bo3').name ? KEG_SET : null;
}

/** The tick a standing keg of the look stands from, where its tell began at `began` (the PICKS above). */
export function kegStandsFrom(look: typeof GREAT_BARREL | typeof KEG_SET, began: number): number {
  return look === GREAT_BARREL ? greatBarrelStandsFrom(began) : began;
}

/** The look of the burst a strike of this hazard lays, or null: the Great Barrel's, a keg's, none. */
export function burstOf(h: Hazard): typeof GREAT_BURST | typeof KEG_BLAST | null {
  return isGreatBarrel(h) ? GREAT_BURST : isKegRing(h) ? KEG_BLAST : null;
}

/** The tick the barrel stands alone from: `began`, the tick its tell began, and the card's Wind-up after it (the PICK above). */
export function greatBarrelStandsFrom(began: number): number {
  return began + ticksOf(kitCardDurationS('Bo4', 'Wind-up'));
}

/** A count of ticks the painters' module names, or null where it names none (the PICK above, the life of a burst). */
function namedTicks(name: string): number | null {
  const named = (effectsOfTheWorld as unknown as Record<string, unknown>)[name];
  if (typeof named !== 'function') return null;
  const ticks: unknown = (named as () => unknown)();
  return typeof ticks === 'number' && ticks > 0 ? ticks : null;
}

/** The ticks a burst of the look is listed for: the painter's own; until its file names them, the strike's ticks of the card. */
export function burstLifeTicks(look: typeof GREAT_BURST | typeof KEG_BLAST): number {
  if (look === GREAT_BURST) return namedTicks('greatBurstLifeTicks') ?? Math.max(1, ticksOf(kitCardDurationS('Bo4', 'Strike')));
  return namedTicks('kegBlastLifeTicks') ?? Math.max(1, ticksOf(kitCardNumber('Bo1', 'Strike', 'time_s')));
}
