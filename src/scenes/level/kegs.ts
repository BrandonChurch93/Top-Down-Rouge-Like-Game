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
//
// THE ROLLING KEG (l.386 to l.388, Card Bo2: "the keg rolls along the lane at Run; it hurts what it touches
// (Hit) and bursts at the end of the lane"; the effects' painter's words, kegPainter: "`keg_roll`: x, y the
// front point of the rules' leading band, angle the lane's heading, `flown` the L it has rolled").
// WHAT IS READ, and nothing of the fight's bag: the Fuse Roll's own hazard, which carries the card's rectangle
// from the lane's start to its end in its printed mark (bombardier.ts, startRoll: `mark: { kind: 'lane',
// shape: laneBox(lane, wide) }`) and, live, the leading band as its shape (role.ts, leadingBand).
// PICKS, a STAND-IN for the contract's own words (src/sim/contract/types.ts, Hazard.mouth and Hazard.flown
// of T49, which the Bombardier does not write for its keg yet: a NEED, in the report):
//  - THE LANE is the printed mark's box: its start the box's back end, its heading the box's long way. A Fuse
//    Roll's hazard that prints no lane's box has no rolling keg here.
//  - THE FRONT POINT is on the lane's middle line as far from its start as what hurts reaches along the
//    heading (the farthest point of the live shape that way), never before the start nor past the end. No
//    clock of the roll is counted here: the shape is the rules' word of where the keg is.
//  - BEFORE IT ROLLS (the tell) no keg is listed: the picture of the keg in his paws is his body's.
//  - BETWEEN TWO TICKS the front lies between the front of the tick before and this tick's (model.ts keeps
//    the one before; before its first tick the keg is at the lane's start), never ahead of the rules' front.
//  - ON THE GROUND AMONG THE BODIES by its front point, as the Great Barrel by its spot.
//  To undo, the day the Bombardier writes the two words: rollOf alone (the start = `mouth`, the L = `flown`).
//
// THE CENSER HAULED BACK (Land 8's builder's ask of Dec 10, 2026, 4:08 PM MT, by the lead's ld8ae as he quotes
// it: "the censer's own picture travels back along it over the leading band (a stand-in until Land 8's
// pictures come)"; game-plan/boss-cards/LA8-dawnreach-terrace.md l.112, "the chain lies along the lane's
// middle ... from his hand to the censer, and the lane refills from its far end back toward him", and l.113,
// "the censer is hauled back along the lane at Run and its leading edge hurts (Hit)").
// WHAT IS READ: the haul-back's own hazard, by the signature's name of the Smoke-Chain Bearer (the data's
// bossSignature; src/sim/boss/bombardier-la8.ts writes it as the hazard's attack), in the Fuse Roll's own
// form: its printed mark the lane's box said from its far end toward him, live the leading band (STATED by
// Land 8's builder at his f6ac300dbbda9c3092c9112135fbb4a942895dea, MEASURED by him on 132 live ticks).
// PICKS:
//  - THE SAME ITEM AS THE ROLLING KEG (KEG_ROLL), headed toward him: the censer's own picture is the picture
//    of what bowled down that lane, so the effects' painter names nothing new, and Land 8's picture of the
//    censer takes both at once. To undo: a look of its own in model.ts, layRoll.
//  - TOLD, IT LIES AT THE LANE'S FAR END (`lies`): the card has the censer there with the chain to it while
//    the lane refills, and a censer gone for the tell and back for the haul would read as a fault. The Fuse
//    Roll's keg is not listed while told, as before. To undo: `lies` false.
//  - A SNAG clears the hazard while it is told (l.113): the item goes with it; what the censer does then is
//    his body's picture.
//
// THE CHAIN (the keeper's row O2857; l.112, "the chain lies along the lane's middle, a thin dark line from his
// hand to the censer"; the effects' painter's ask of Dec 10, 2026, 5:22 PM MT: "kind burst, look `keg_chain`
// ...; x, y = the censer's ground point (the same point your keg_roll item of the haul stands on ...); x2, y2
// = his ground point (the chain's root); nothing else read ...; listed from the bowl's burst at the lane's
// end until the haul ends or a snag clears it; laid on the ground under the bodies and over the lane's mark").
// ONE ITEM (KEG_CHAIN) under the haul's hazard's number, for as long as the censer's item of the haul is
// listed: told and live. PICKS:
//  - LISTED WHILE THE HAUL'S OWN HAZARD STANDS, and from nothing else: the scene reads no tick of the bowl's
//    burst; the haul's tell begins there by the card (l.112). To undo: another reading in model.ts, haulChains.
//  - HIS GROUND POINT is the place of the body the hazard names (Hazard.ownerId; makerOf), shown between two
//    ticks as his own item is, where the state holds him: the chain is in his hand, and stays in it where he
//    is moved. Where the hazard names nobody, or he is gone: the lane's end toward him. To undo: the lane's
//    end always.
//  - THE ORDER: right over the kegs' shadows, so over every mark's fill and under the knight's weapons'
//    shapes on the ground, the loose things, every body and the censer. To undo: move the one call in
//    model.ts, list.
//  - ONLY WHERE A PAINTER OF THE LOOK ANSWERS, as the rolling keg: no stand-in of the scene's own.
import { ticksOf } from '../../sim/contract/index';
import type { AttackBeat, Hazard } from '../../sim/contract/index';
import { bossSignature, kitCard, kitCardDurationS, kitCardNumber } from '../../data/index';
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
/** The rolling keg of the Fuse Roll (the effects' painter's fourth look). */
export const KEG_ROLL = 'keg_roll';
/** The chain from the Smoke-Chain Bearer's hand to the censer of his haul (the effects' painter's fifth look; THE CHAIN, above). */
export const KEG_CHAIN = 'keg_chain';

// THE SHADOW OF THE KEG IN THE AIR (the lead's ruling of Dec 7, 2026, 4:20 PM MT, on the scene's finding of
// 4:19 PM MT: "the keg's shadow an item of its own, laid under the bodies with the ring, and the keg in the
// air over them"; game-plan/ENEMIES-bosses.md l.375: "Each fill closes inward as the keg's shadow grows in
// the ring": a thing of the ring, on the ground). The fault it cures: the keg's item lies over every body
// and its painter laid the shadow in the same call, so the shadow darkened a body that stood on or in front
// of the ring's middle. The foot's habit (wall-foot.ts): the same item listed once more with a form, flat,
// under the bodies. The effects' painter's yes of 4:24 PM MT: "Kind burst, look keg_lob, form `shadow`, the
// same id, x, y, x2, y2, size, t; over the danger marks, under every body"; on that form his painter lays
// the soft disc alone, on any other the keg, its fuse and its light and no disc.
// The keg set on the ground and the rolling keg keep their discs in their own call: each is laid among the
// bodies by its foot, as a body with its shadow is.
/** The form of the second item of a keg in the air: its shadow on the ring's middle (the effects' painter's word). */
export const KEG_SHADOW_FORM = 'shadow';

/** Whether an item is the shadow of a keg in the air: the keg's item listed once more, under the bodies. */
export function isKegShadow(it: { readonly kind: string; readonly look: string; readonly form: string }): boolean {
  return it.kind === KEG_KIND && it.look === KEG_LOB && it.form === KEG_SHADOW_FORM;
}

/** True for a look of this file's bursts: listed only where its painter answers (the PICK above). */
export function isKegLook(look: string): boolean {
  return look === KEG_BLAST || look === GREAT_BURST || look === GREAT_BARREL || look === KEG_LOB || look === KEG_SET || look === KEG_ROLL;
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

/** The rolling keg as its hazard says it (rollOf): the lane's start, the unit of its heading and the heading, its length and half width, whether it rolls, whether it lies at the lane's start while told (the censer hauled back), and how far along the lane its front is. */
export interface KegRoll { x0: number; y0: number; ux: number; uy: number; heading: number; length: number; half: number; rolls: boolean; lies: boolean; flown: number; hauled: boolean }

const rollNow: KegRoll = { x0: 0, y0: 0, ux: 1, uy: 0, heading: 0, length: 0, half: 0, rolls: false, lies: false, flown: 0, hauled: false };
let rollName: string | null = null;
let haulName: string | null = null;
/** The Bestiary's id of the Smoke-Chain Bearer (game-plan/ENEMIES-bosses.md l.815), whose signature hauls the censer back. */
export const HAUL_BOSS = 'enemy_la8_smoke_chain_bearer';

/**
 * The rolling keg of a Fuse Roll's own hazard, or the censer of a haul-back's (the PICKS above), or null:
 * another hazard, or one that prints no lane's box. Told and not yet live it stands at the lane's start and
 * does not roll; the censer alone is listed there (`lies`). The answer is the
 * reader's own and is used again at its next call.
 */
export function rollOf(h: Hazard): KegRoll | null {
  if (h.owner !== 'boss' || h.phase === 'spent') return null;
  rollName ??= kitCard('Bo2').name;
  haulName ??= bossSignature(HAUL_BOSS).name;
  const hauled = h.attack === haulName;
  if (h.attack !== rollName && !hauled) return null;
  const m = h.mark;
  if (m === undefined || m.kind !== 'lane' || m.shape.kind !== 'box') return null;
  const box = m.shape;
  const half = Math.hypot(box.hx, box.hy);
  if (!(half > 0)) return null;
  const ux = box.hx / half;
  const uy = box.hy / half;
  const x0 = box.x - box.hx;
  const y0 = box.y - box.hy;
  const s = h.shape;
  // How far along the heading what hurts reaches: the farthest point of the shape that way.
  let reach: number;
  switch (s.kind) {
    case 'capsule': reach = Math.max(s.x0 * ux + s.y0 * uy, s.x1 * ux + s.y1 * uy) + s.r; break;
    case 'circle': reach = s.x * ux + s.y * uy + s.r; break;
    case 'box': {
      const long = Math.hypot(s.hx, s.hy);
      reach = s.x * ux + s.y * uy + Math.abs(s.hx * ux + s.hy * uy) + (long > 0 ? (s.w * Math.abs(s.hx * uy - s.hy * ux)) / long : s.w);
      break;
    }
    default: return null;
  }
  rollNow.x0 = x0; rollNow.y0 = y0; rollNow.ux = ux; rollNow.uy = uy;
  rollNow.heading = Math.atan2(uy, ux);
  rollNow.length = half + half;
  rollNow.half = box.w;
  rollNow.rolls = h.phase === 'live';
  rollNow.lies = hauled && !rollNow.rolls;
  rollNow.hauled = hauled;
  rollNow.flown = rollNow.rolls ? Math.min(half + half, Math.max(0, reach - (x0 * ux + y0 * uy))) : 0;
  return rollNow;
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
