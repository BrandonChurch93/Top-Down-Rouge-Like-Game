// The Skull-Banner Warchief's standard (game-plan/boss-cards/LA1-borderland-keep.md, the section Skull-Banner
// Warchief (Warlord): "a tall standard topped by a horned ox skull, a teal and white banner hanging from a
// crossbar"; "Painted apart: the standard (its own layer, planted or carried)"; "At rest the banner ripples and
// the skull's jaw rattles"). In the rules it is a body of its own (src/sim/boss/warlord.ts, `tend`;
// src/sim/boss/role.ts, `addPart`): a part of the boss, of his look and of the form `part`, a circle about the
// pole's foot, at the banner's place while planted and at his place while he holds it up (the Rallying Roar).
// The scene lays it as an item of its own, and this file paints that item.
//
// WHAT THE ITEM SAYS, AND WHAT IT DOES NOT (src/scenes/level/model.ts): its place, its size (the circle's
// radius), the flash of a hit and whether it is a target now. A part has no word of its state: the item does
// not say whether the standard is planted, held up or lying toppled (asked of the contract's builder through
// the lead, Dec 5, 2026; the lead's answer of 6:31 AM MT: "until then it is drawn standing where the rules put
// it, your pick"). SEEN AT PLAY on Dec 5, 2026 (assets-src/body-la1-warchief-standard/proof/, two sheets of a
// rider's own ride made from main 054cb0ea): the rules topple it and hold it lying through the whole raising
// while it stands upright in the game's frames, and at his death it is gone in one picture. THE WORDS ASKED
// (kit/REQUESTS.md, the row the lead took on Dec 5, 2026, 10:55 PM MT: "a bosss part says how it stands and
// dies with its boss"), which this painter reads from the day an item carries them (`standardMomentOf`,
// `standardPoseAt`). THE WORD'S NAME is the contract's (the contract's builder's mail of Dec 6, 2026, 1:06 AM MT:
// src/contracts/world.ts on agent/contract-t51, `stand` with `how`, `since` and `until`, on an item of the form
// `part`; absent, paint as today). The contract holds it now (src/contracts/world.ts, WorldItem.stand) and
// this painter reads the item's own field; an item's own `state` is not read for it.
//   - `stand.how` 'lie' with `since`, the tick it fell, and `until`, the tick it stands again, from the step
//     the raising begins: it tips over, lies in the toppled key, and is heaved upright for his stamp;
//   - `deadAt`, the tick its boss died, on a part listed as long as its boss: it falls with him and pales with
//     him; with the `stand` it bore last, a standard that lay when he died lies on;
//   - `stand.how` 'held' (he holds it up), 'planted' and no word: it stands. IN HIS FIST it is laid by the Warchief's
//     own painter, behind his body, from the planted keys (./carried.ts), which tells this painter (`tellCarried`):
//     in a picture in which he holds it this painter lays nothing. Where the item says 'held' it lays nothing
//     by that word alone (`standardInHand`): the scene lays the part before him, and his word comes too late.
//     A boss KILLED WITH IT IN HIS HANDS holds it through the freeze of his death, laid by his painter; from the
//     freeze's end it is this painter's, and falls with him (`standardFrozen`).
// NO RULES AND NO SCENE SAY THEM on the tree this was written on (over main 054cb0ea): the tests and the dev
// page hand them, and nothing of it is a claim at play. Without the words, as before:
//   - it STANDS, wherever the rules put it, and its banner ripples through the three planted keys;
//   - its pole is drawn BESIDE the rules' place and not on it (`standardPainter`): the rules plant it on the very
//     spot the Warchief stands on and hold it at his place through the Roar, so a pole drawn on that spot stands
//     through his middle and its banner hides his head (SEEN Dec 5, 2026, on the clips of his fight);
//   - the toppled key (`lie-1` of the part) is painted and in the pack, and no state of the game shows it today;
//   - it is drawn WHOLE while it is no target (the flag `untargetable`): the big bodies' painter fades such a
//     body to the contour's strength (./painter.ts), and the standard is no target for most of a fight (held
//     up, toppled, after it fell in this loop), so that reading would show a pale standard the fight long.
// HIS STRONGER FORM'S STANDARD (the card, l.131: "Stronger form EN10-2, drawn: the standard with three crossbars
// and three banners one above the other"): the part holds it planted, key for key the plain standard's ripple
// (`dreadstand`), and toppled (`dreadlie`, shown by no state of the game today, as `lie`). It shows where the
// item says the stronger picture (src/contracts/world.ts, WorldItem.picture; ./big.ts, STRONGER_PICTURE) and
// the book holds the key; else the plain standard, key by key ("A painter that has no further picture of a
// body draws its first"). The scene gives a part no picture today (src/scenes/level/model.ts, pictureOf: "a
// child and a part say nothing"): asked of the lead with the stronger form's own asking.
// It reads no clock but the sink's, and remembers one word from the Warchief's painting to its own in the same
// picture (`tellCarried`): the same run gives the same pictures.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { settingNumber } from '../../../data/index';
import { buildData } from '../../../sim/contract/data';
import { ticksOf } from '../../../sim/contract/ticks';
import { FLAG } from '../../index';
import { RING_WALL } from '../../floors/look';
import { easeOut } from '../clip';
import { HIT_LOOK, edgeAndShadow, hitLookOf, reducedHitTint } from '../plan';
import { STRONGER_PICTURE, deathShares, deathStrength } from './big';
import type { FrameBook, FrameFacts } from '../regular';
import { SHADOW_FRAME } from '../regular';
import type { PartName } from './plan';
import { bigTimes, hitPulseRgb, landOf, partKeys } from './plan';
import { layShape } from './shape';
import { WARCHIEF_PART } from './warchief';
import skullJson from './skull.json';

/** The part of assets-src/ that holds its keys. Its pack, look and form are the part's own (keys.json). */
export const STANDARD_PART: PartName = 'body-la1-warchief-standard';

/** The clip of the planted standard, as the part names it, and the stronger form's (the three-tier standard). */
const STAND = 'stand';
const STRONGER_STAND = 'dreadstand';
/** The clip of the toppled standard, and the stronger form's. */
const LIE = 'lie';
const STRONGER_LIE = 'dreadlie';
/** The word of an item whose standard lies toppled (the row asked for kit/REQUESTS.md, above). */
const LIES = 'lie';
/** What every key of the stronger form's standard wears before its name (`dreadstand-1`, `dreadlie-1`). */
const STRONGER_KEY = 'dread';

/** A key of the planted standard, the plain one's or the stronger form's: no toppled key. */
export function plantedStandardKey(key: string): boolean {
  const clip = key.slice(0, key.lastIndexOf('-'));
  return clip === STAND || clip === STRONGER_STAND;
}

/**
 * The Warchief's painter tells that it has laid the standard in his fist in this picture (./carried.ts): the
 * part's painter, where it is laid after him, lays nothing in the same picture (laid before him it goes by
 * its item's own word, `standardInHand`). What is remembered is that one word,
 * from his painting to the part's in the same picture (`sink.now`), as the ice remembers its body (../ice.ts).
 */
let carried: { now: number; look: string } | null = null;
export function tellCarried(sink: WorldSink, look: string): void {
  carried = { now: sink.now ?? 0, look };
}
/** The Warchief's painter says that it holds no standard in this painting: a word of an earlier painting at the same moment does not stand. */
export function forgetCarried(look: string): void {
  if (carried !== null && carried.look === look) carried = null;
}
/** True where the boss of the look `look` was painted holding the standard in this picture. */
export function toldCarried(sink: WorldSink, look: string): boolean {
  return carried !== null && carried.look === look && carried.now === (sink.now ?? 0);
}

/** The word of a part its boss holds in his hands (src/contracts/world.ts, WorldItem.stand; src/sim/boss/warlord.ts, sayStand). */
const HELD = 'held';
/**
 * True where the item's own word says the standard is IN HIS HANDS: `stand.how` 'held' on a LIVING part.
 * A dead part is read by `standardFrozen` below.
 * WHY THE ITEM'S WORD AND NOT HIS ALONE: the scene lays a part that stands inside its boss's body circle
 * right BEFORE him (src/scenes/level/model.ts, heldParts; on main since de2507cb0), so his word
 * (`tellCarried`) comes after the part is laid, and both standards were drawn through the whole Roar (SEEN
 * Dec 6, 2026, on a clip of his fight made from main 7e5612b0). The rules write 'held' from the tick the tell
 * of a Roar or of a Muster Line begins to the tick its strike ends, the very ticks his keys hold it
 * (./carried.ts, FIST; ./warchief.ts, PLAIN). His word still stands for an item that carries no `stand`.
 * To undo: the one line of `standardPainter` that asks this.
 */
export function standardInHand(item: Pick<WorldItem, 'stand' | 'deadAt'>): boolean {
  return item.stand?.how === HELD && item.deadAt === undefined;
}

/**
 * A BOSS KILLED WITH THE STANDARD IN HIS HANDS: THE FREEZE IS HIS TO LAY. True for a DEAD part whose item still
 * says the 'held' it bore last, through the ticks of its boss's hitstop (`death.hitstop`, his own clips' time).
 * THE PLAN: game-plan/ENEMIES-bosses.md l.223, "a tiny freeze", which holds the picture of the blow; in that
 * picture the standard is in his fist. So through those ticks this painter lays NOTHING and leaves its item to
 * his painter (`leaveStandard`), which lays the one standard: in his fist, as on the tick he died, where his dead
 * item says the word of his last state (src/contracts/world.ts, `diedIn`; ./warchief.ts, poseAt; ./carried.ts,
 * layCarried, THE FREEZE); and where it says none (a scene that lays no such word) standing upright where the
 * rules held it, laid with the part's own item by `layStandard`, the picture this painter laid there itself
 * before this row. From the hitstop's end the part's painter lays it again: upright, then falling with him
 * (`standardPoseAt`).
 * HISTORY (the row O1729 of work/OWED.md, Dec 9, 2026): the scene laid no state on a dead item, so through the
 * hitstop he showed no key that holds the standard, while the part's dead item still said 'held': FOUND by
 * reading, for those ticks no one drew the standard, and at their end it stood beside him out of nothing. Cured
 * then by the part's painter laying a dead boss's standard from the tick he died, standing; a fresh eye still
 * faulted a standard he held overhead standing on the ground beside him on the tick he dies. The scene's head
 * 441f48b3 lays the word of his last state on his dead item, and this row (the lead's word of Dec 10, 2026,
 * 6:35 PM MT) gives the freeze to his fist.
 * WHAT A FRESH EYE WOULD STILL FAULT: on the tick the freeze ends the standard goes from his fist to the ground
 * beside him in one picture, the picture in which his own key goes from the Roar's to his death's first. PICK
 * (mine, RULE 24): it reads as the blow landing; a drop painted through some ticks would need the place of his
 * fist handed from his painter to this one, not built.
 * To undo: the lines of `standardPainter` that ask this, and ./carried.ts, THE FREEZE.
 */
export function standardFrozen(body: Pick<StandardBody, 'death'>, item: Pick<WorldItem, 'stand' | 'deadAt'>, now: number): boolean {
  return item.deadAt !== undefined && item.stand?.how === HELD && Math.max(now - item.deadAt, 0) < body.death.hitstop;
}

/**
 * THE WORD A DEAD PART LEAVES ITS BOSS, of one death (the look and the tick he died), from the part's painting to
 * his: `item`, the part's own item, where the standard is his to lay in that picture (`standardFrozen`); null
 * where the part's painter laid it itself (a part that stood planted or lay when he died; and every picture
 * from the hitstop's end), so that he lays none beside it.
 * WHY IT LIVES FROM PICTURE TO PICTURE and is not bound to one moment as `carried` is: the freeze is one
 * picture held (the part's pose reads the tick he died, not the moment asked), so the word of the picture
 * before says the same as this picture's would. The scene lists the dead part BEFORE him
 * (tests/world/bodies/big/carried-death-scene.test.ts: "the dead are listed in the order they left"), so he
 * reads this picture's word; a painting that laid him first would read the picture before's, and a moment
 * painted again and again (a paused game) reads the same word each time.
 * NOT ANSWERED, and said: laid with him FIRST, the first picture of a death in which his item says no word
 * holds no standard (no word is left yet). No scene lays that order (the test named above fails if one does).
 * One word at a time, as `carried`: two bosses of one look dying together is not built for.
 */
let left: { look: string; deadAt: number; item: WorldItem | null } | null = null;
export function leaveStandard(item: WorldItem, his: boolean): void {
  // (a copy: the scene keeps its items from picture to picture and writes them anew, src/scenes/level/model.ts,
  // and this word may be read in a later picture; made through the ticks of a hitstop alone)
  if (item.deadAt !== undefined) left = { look: item.look, deadAt: item.deadAt, item: his ? { ...item } : null };
}
/** What the dead part of this boss left him of this death: its item (his to lay), null (the part laid it itself), undefined (no word). */
export function leftStandard(boss: Pick<WorldItem, 'look' | 'deadAt'>): WorldItem | null | undefined {
  return left !== null && left.look === boss.look && left.deadAt === boss.deadAt ? left.item : undefined;
}
/** No word of any painting stands: a test's and a sheet's own, between two deaths it lays by hand at one tick. */
export function forgetStandard(): void {
  carried = null;
  left = null;
}

/**
 * The side a lying standard fell to, by its own word: 1 to the right, -1 to the left, as `facing` names the
 * sides; null where the item names none (it falls to the side it faces, as before the word was).
 * THE WORD: `fall` of the item's `stand` (src/contracts/world.ts, WorldItem.stand.fall; the lead's ruling of
 * Dec 6, 2026, 3:05 PM MT, "a sign of the side the standard falls to"; the card,
 * game-plan/boss-cards/LA1-borderland-keep.md l.151: the standard never falls on the rider). The rules write it
 * on the tick `how` becomes 'lie' and keep it while it lies, and do NOT turn the item's facing: a standing
 * standard stands where the facing put it, and where it lies is the painter's (`standardPainter`, WHERE IT
 * FALLS). Read on a lying part alone: a part that stands or is held has no side to fall to.
 * The contract holds the word from main 6315bbcc (round T54): it is read plainly, through no type of my own.
 */
export function standardFallSide(item: Pick<WorldItem, 'stand'>): 1 | -1 | null {
  const stand = item.stand;
  return stand?.how === LIES && (stand.fall === 1 || stand.fall === -1) ? stand.fall : null;
}

/** A key of the part that the stronger form alone shows: no key of the plain standard. */
export function strongerStandardKey(key: string): boolean {
  return key.startsWith(STRONGER_KEY);
}

export interface StandardBody {
  /** The boss's id in the data: the item's `look` (a part is drawn by its boss's body, role.ts). */
  readonly id: string;
  readonly part: string;
  /** The radius of the target circle the keys were painted for, in L: a standard the rules made a larger target is drawn larger by the same share. */
  readonly radiusL: number;
  /** The keys of the ripple in the order they are shown, from 1. */
  readonly ripple: readonly number[];
  /** How long each key of the ripple stands, in ticks. */
  readonly hold: number;
  /** The share of the shared shadow's frame it wears. */
  readonly shadowShare: number;
  /** The part holds the stronger form's planted standard, key for key the plain one's. */
  readonly stronger: boolean;
  /** The part holds the toppled key. */
  readonly lies: boolean;
  /** The ticks it takes to tip over, and to be heaved up again. */
  readonly fall: number;
  /** Its boss's death, in ticks: the hitstop; from its end, the tick it begins to tilt and the tick it is down; the whole fall and fade; the tick of the fall it begins to pale with him (./big.ts, deathShares). */
  readonly death: { readonly hitstop: number; readonly tiltFrom: number; readonly down: number; readonly fall: number; readonly fadeFrom: number };
  /** How strong it is drawn `u` ticks into its boss's fall: as he is (./big.ts, deathStrength). */
  readonly strengthAt: (u: number) => number;
}

/**
 * The ripple: out and back, so the cloth never jumps from its last key to its first. `keys` painted keys give
 * 1, 2, ... keys, ... 2 (three keys: 1, 2, 3, 2).
 */
export function rippleOf(keys: number): readonly number[] {
  const out: number[] = [];
  for (let k = 1; k <= keys; k++) out.push(k);
  for (let k = keys - 1; k > 1; k--) out.push(k);
  return out;
}

/**
 * The standard as it is drawn.
 *  - Its size: the data's radius of the planted standard (`warchief.standard_radius_L`, the circle the rules
 *    test about the pole's foot, src/sim/boss/warlord-la1.ts) is the size the keys are drawn at as painted; the
 *    keys are cut at the Warchief's own scale (assets-src/body-la1-warchief-standard/RECIPE.md).
 *  - Its ripple. PICK (the card: "At rest the banner ripples and the skull's jaw rattles", no rate): each key
 *    stands the longest a boss's picture may stand still (`boss_max_still_s`, the time the Warchief's own rest
 *    gives each of its keys). To undo: another time here.
 *  - Its shadow. PICK (game-plan/BALANCE-feel.md l.222 gives the one shadow of every enemy and no size for a
 *    thing that is no body): as wide as its target circle. To undo: another share here.
 *  - Its fall and its rising. PICK (the card, l.152: "1, the standard topples, the skull bouncing"; "3, back to
 *    the rider, heaving the pole up with both arms"; no time for either): each takes `boss_flinch_s`, "the
 *    plan's one time of a body off its feet", the time the Warchief's own raising gives the stamp that plants
 *    it (./warchief.ts, heaveClip). To undo: another time here.
 *  - Its death, by its boss's own times and the count of his painted death keys (`boss`, his part). PICK (the
 *    card, l.138: "Death: 1, the scimitar drops; 2, it clutches the pole; 3, the standard tilts and falls with
 *    it; 4, a short dark-red spray, the banner settling last"; three keys are painted, the fourth an effect):
 *    it stands through his first key, tilts from his second, and is down on the tick his last key shows, where
 *    he lies. A boss of two keys: it tilts through the first; of one: it is down at once.
 */
export function standardBody(part: PartName, boss: PartName = WARCHIEF_PART): StandardBody {
  const keys = partKeys(part);
  const radiusL = buildData().number('warchief.standard_radius_L');
  const further = keys.clips[STRONGER_STAND];
  if (further !== undefined && further !== keys.clips[STAND]) throw new Error(`The part ${part} holds ${further} keys of the clip ${STRONGER_STAND}; the stronger form's standard ripples through the plain one's ${keys.clips[STAND] ?? 0} of ${STAND}`);
  if (keys.clips[STRONGER_LIE] !== undefined && keys.clips[STRONGER_LIE] !== keys.clips[LIE]) throw new Error(`The part ${part} holds ${keys.clips[STRONGER_LIE]} keys of the clip ${STRONGER_LIE}; the stronger form's standard lies in the plain one's ${keys.clips[LIE] ?? 0} of ${LIE}`);
  const times = bigTimes(landOf(keys.look));
  const dying = { times, deathKeys: partKeys(boss).clips['death'] ?? 0 };
  const n = Math.max(dying.deathKeys, 1), stand = deathShares(dying)[0];
  return {
    id: keys.look,
    part,
    radiusL,
    ripple: rippleOf(keys.clips[STAND] ?? 0),
    hold: times.hold,
    shadowShare: (2 * radiusL) / edgeAndShadow().shadowWL,
    stronger: further !== undefined,
    lies: (keys.clips[LIE] ?? 0) > 0,
    fall: ticksOf(settingNumber('boss_flinch_s')),
    death: { hitstop: times.deathHitstop, tiltFrom: n > 2 ? stand : 0, down: (n - 1) * stand, fall: times.deathFall, fadeFrom: deathShares(dying)[1] },
    strengthAt: (u) => deathStrength(dying, u),
  };
}

/** What skull.json keeps of a form of the planted standard: the key whose jaw hangs lowest and how high its under edge stands. */
interface SkullForm { readonly key: string; readonly underPx: number; readonly underL: number }
const SKULL: { readonly plain: SkullForm; readonly stronger: SkullForm | null } = skullJson;

/**
 * THE SKULL'S UNDER EDGE on the planted standard, in L above the item's place (the foot of the pole, the ground
 * point its keys hang on): where the ox skull ends, its lower jaw's under edge. The card
 * (game-plan/boss-cards/LA1-borderland-keep.md l.148): "the planted standard is a target with its own small bar
 * under the skull". Asked by the scene builder (Dec 12, 2026, 5:49 AM MT, row O121), who lays the bar; the
 * bar's place and its gap are the scene's, this is the one length of the picture it needs.
 * The length is read from the planted keys pixel by pixel by ./skull.mjs into ./skull.json (never by hand), as
 * a top is (./tops.mjs). It is the same for every key of the ripple: the LOWEST under edge of the form's keys
 * (the jaw hangs open in some and shut in others), so a mark laid under it lies under the jaw in every key and
 * does not hop with the cloth. The planted standard stands as painted, by no squash and no lean (the painter
 * below), so the picture's length is the drawn one.
 * `size`, where given, is the item's size: a standard the rules made a larger target is drawn larger by that
 * share (standardPainter, `scale`; bigTopL of ./index.ts the same), and so is this length.
 * `strong` asks the stronger form's planted standard (`dreadstand`), whose skull sits higher over three
 * crossbars; where the part holds none it is the plain one's, as the painter draws the plain key there. The
 * scene gives a part no stronger picture today (the head of this file), so the plain length is the one shown.
 * It says nothing of the toppled standard, which is no target while it lies.
 */
export function standardSkullUnderL(size?: number, strong = false): number {
  const radius = buildData().number('warchief.standard_radius_L');
  const scale = size !== undefined && size > 0 && radius > 0 ? size / radius : 1;
  const form = strong && SKULL.stronger !== null ? SKULL.stronger : SKULL.plain;
  return form.underL * scale;
}

/**
 * The key the standard shows at the moment `now`: `stand-<n>`, or `dreadstand-<n>` of the same ripple where
 * `strong` asks the stronger form's standard and the part holds it; null where the part holds no planted key.
 */
export function standardKeyAt(body: StandardBody, now: number, strong = false): string | null {
  const n = body.ripple.length;
  if (n === 0) return null;
  const step = body.hold > 0 ? Math.floor(Math.max(0, now) / body.hold) : 0;
  return `${strong && body.stronger ? STRONGER_STAND : STAND}-${body.ripple[step % n]!}`;
}

/** The toppled key: `lie-1`, or `dreadlie-1` where `strong` asks the stronger form's standard and the part holds it. */
export function standardLieKey(body: StandardBody, strong = false): string {
  return `${strong && body.stronger ? STRONGER_LIE : LIE}-1`;
}

/**
 * How much larger than painted the toppled key is laid: the share by which the planted key stands taller over
 * its foot than the toppled key reaches from its foot, by the book's own facts of the two frames.
 * WHY (MEASURED on the part's keys, Dec 6, 2026: the planted pole stands 721 px over its foot and the toppled one
 * reaches 527 px from it, both cut from the one kept sheet by the sheet's one factor; the skull's bone is as much
 * smaller): the toppled standard was painted smaller than the planted one. Laid as painted, the standard lost a
 * quarter of its length on the tick it landed and won it back on the tick it was heaved up.
 * PICK (the card, game-plan/boss-cards/LA1-borderland-keep.md l.152: "1, the standard topples, the skull
 * bouncing": one thing that falls, not two things of two sizes): the toppled key is laid so that it reaches as
 * far from its foot as the planted key stands tall, about its foot. To undo: this function answers 1, and it is
 * laid as painted.
 * WHAT IT COSTS (MEASURED on public/assets/la1/pack.json, Dec 6, 2026): laid so, the toppled key is 1.368 times
 * as large as painted. In his ring at the wide window (64.92 px a L, a ride of LA1.6) that is 0.90 of the px its
 * frame holds: still drawn down. It is drawn UP from its frame wherever his ring is shown at more than 72.0 px a
 * L; the iPad and the phones are not ridden (UNKNOWN). The whole cure is the key cut again at the planted key's
 * scale, which the kept sheet holds the px for: then this function answers 1 of itself and nothing is drawn up.
 * NOT CURED BY THIS: the stronger form's toppled key (`dreadlie-1`, in no pack: further.json) lies off its foot
 * on its canvas and is to be cut again before a player sees it; the rule is asked of it all the same.
 * CUT AGAIN SINCE (Dec 6, 2026: `lie-1` of `original/t2_standard.png`, by the planted figure of its own sheet):
 * MEASURED on the key, it reaches 721 px from its foot, as the planted key stands over its own; the px and the
 * cost named above are of the key before it. What this function answers of the keys as cut is held to 1 by the
 * bound of tests/world/bodies/big/standard.test.ts, THE TOPPLED KEY AS IT IS CUT.
 * 1 where the book lacks either frame or a frame has no length.
 */
export function standardLieScale(body: StandardBody, frames: FrameBook, strong = false): number {
  const up = frames(`${body.part}/${strong && body.stronger ? STRONGER_STAND : STAND}-${body.ripple[0] ?? 1}`);
  const lie = frames(`${body.part}/${standardLieKey(body, strong)}`);
  if (!up || !lie) return 1;
  const tall = up.hL * up.ay, long = lie.wL * (1 - lie.ax);
  return tall > 0 && long > 0 ? tall / long : 1;
}

/**
 * THE WALL: how far it is from the item's place to the ring's wall on the side the standard fell to, in L, by the
 * item's own word; null where the item says none (no wall is within its reach, or the word is not written yet).
 * WHY (the floor reader's line of Dec 6, 2026, 5:38 PM MT, by the lead's ruling of 4:55 PM MT, the card
 * game-plan/boss-cards/LA1-borderland-keep.md l.151 first): where the other side would lay the pole over the
 * rider, the standard falls away from him, and a standard planted near the wall then lies out through it.
 * THE WORD IS ASKED AND NOT WRITTEN YET: `room` of the item's `stand`, beside `fall` (the row asked of the lead
 * for kit/REQUESTS.md). No rules and no scene write it today, so every standard answers null here.
 * A TYPE OF MY OWN UNTIL THE CONTRACT HOLDS THE WORD: `RoomWord` and the one cast that reads through it, as
 * `fall` was until main 6315bbcc held it. Read on a lying part alone; a word that is no length of 0 or more is no word.
 */
type RoomWord = { readonly how?: string; readonly room?: unknown };
export function standardRoom(item: Pick<WorldItem, 'stand'>): number | null {
  const stand = item.stand as RoomWord | undefined;
  const room = stand?.how === LIES ? stand.room : undefined;
  return typeof room === 'number' && Number.isFinite(room) && room >= 0 ? room : null;
}

/**
 * THE MEASURE OF THE LYING POLE AT THE WALL: of the toppled key as the painter lays it (its foot on the rim of
 * the item's circle on the side it fell to, as long from its foot as `standardLieScale` makes it, at the size
 * the item is drawn), how much lies inside the wall. `footL` the foot's distance from the item's place and
 * `reachL` the key's reach from its foot, both along the line it lies on; `insideL` what of that reach lies
 * before the wall and `share` the same as a share of the reach, 0 to 1. No wall said (`standardRoom`): whole.
 * IT CUTS NOTHING. The sink cuts a picture from its foot alone (`cutFoot` of WorldSink.picture), and the pole's
 * foot is the end that stays; a cut of the far end is asked of the lead with the word. The painter below lays
 * the key whole until both stand.
 * THE CUT IS UPRIGHT ON THE SCREEN, at the wall's place on the pole's own line: the ring is a circle, so over
 * the height of the key (the skull, the banner) the true wall curves away from that line by a little.
 */
export function standardLieInside(body: StandardBody, frames: FrameBook, item: Pick<WorldItem, 'stand' | 'size'>, strong = false): { footL: number; reachL: number; insideL: number; share: number } {
  const scale = body.radiusL > 0 && item.size > 0 ? item.size / body.radiusL : 1;
  const lie = frames(`${body.part}/${standardLieKey(body, strong)}`);
  const footL = body.radiusL * scale;
  const reachL = lie ? Math.max(0, lie.wL * (1 - lie.ax)) * scale * standardLieScale(body, frames, strong) : 0;
  const room = standardRoom(item);
  if (room === null || reachL <= 0 || room >= footL + reachL) return { footL, reachL, insideL: reachL, share: 1 };
  const insideL = Math.max(0, room - footL);
  return { footL, reachL, insideL, share: insideL / reachL };
}

/**
 * THE TIPS OF THE WALL'S STAKES: how high over the stakes' foot line the pole comes to rest on them, in L, read
 * from the wall's own pictures in the book (src/world/floors/look.ts, RING_WALL: the part, the stakes' frames,
 * how many); null where the book lacks one of them (no pack of the wall: the standard lies as with no wall).
 * PICK (the lead's ruling of Dec 6, 2026, 6:36 PM MT: "until the pole rests on the tips of the stakes"; the
 * wall's stakes are twelve pictures of unequal heights, each sunk into the ground by a share of
 * RING_WALL.sinkL that a hash picks, src/world/floors/ring-wall.ts, 3: the tips are uneven by design): the
 * MIDDLE of the tips, the stakes' mean height over their feet less half the deepest sink. The pole is laid over
 * the wall (the scene lists the wall's item before every body), so it lies among the tips: over the shorter
 * stakes by a little, across the tips of the taller ones. To undo: the tallest stake, and it hovers over most.
 */
export function standardTipsL(frames: FrameBook): number | null {
  let sum = 0;
  for (let i = 0; i < RING_WALL.stakes; i++) {
    const f = frames(`${RING_WALL.part}/${RING_WALL.frames.stake}${i}`);
    if (!f) return null;
    sum += f.hL * f.ay;
  }
  const tips = sum / RING_WALL.stakes - RING_WALL.sinkL / 2;
  return tips > 0 ? tips : null;
}

/**
 * WHERE IT RESTS AT THE WALL (the lead's ruling of Dec 6, 2026, 6:36 PM MT, on the fourth panel of the look
 * `proof/... standard at the wall of the ring ...`: "no cut; where the lying key would cross the line of the
 * wall, the planted key tips toward the wall only until the pole rests on the tips of the stakes, cloth and
 * skull over the wall ... Elsewhere the lying key as today"): the turn from upright, in radians, at which the
 * standard comes to rest; null where it lies in the toppled key as today: no wall said (`standardRoom`), the
 * lying key would not cross the wall's line (`standardLieInside`, share 1), or the book holds no stake.
 *  - The pole turns about its foot on the rim of the side it fell to (as the lying key's foot stands), `d` =
 *    room - foot from the wall's line, and the tips stand `standardTipsL` over that line: it passes over the
 *    tips where tan(turn) = d / tips.
 *  - A wall so far that the pole's tip comes down before it reaches over the tips (the pole shorter than the
 *    line from its foot to the tips): the tip leans against the stakes, sin(turn) = d / the pole's length. The
 *    two meet where the pole is exactly that long: no jump.
 *  - The wall at its foot or nearer: 0, it cannot tip (the rules keep the standard's circle off the wall, so
 *    this is asked of no standard at play).
 * IT STILL FALLS AWAY FROM THE RIDER (the card, game-plan/boss-cards/LA1-borderland-keep.md l.151): this answers
 * HOW FAR it turns and never TO WHICH SIDE. The side is the rules' word (`standardFallSide`: away from him), the
 * room is the room on that side, and the painter turns the pole to that side alone. Where the wall is on the
 * RIDER'S side, the word names the other side and the standard lies there whole, in the toppled key, as today.
 * WHAT ONE NUMBER CANNOT SAY (the room is measured on the pole's own line): the ring is a circle. High on the
 * ring the wall leans in over that line and stands nearer the pole over its height; low on the ring a stake
 * hangs down the screen (ring-wall.ts, 2) and its tip is under its foot. UNKNOWN how either looks: judged on
 * the game's own frames once the scene writes the word.
 */
export function standardRestTurn(body: StandardBody, frames: FrameBook, item: Pick<WorldItem, 'stand' | 'size'>, strong = false): number | null {
  const room = standardRoom(item);
  if (room === null) return null;
  const { footL, reachL } = standardLieInside(body, frames, item, strong);
  if (reachL <= 0 || room >= footL + reachL) return null;
  const tips = standardTipsL(frames);
  if (tips === null) return null;
  const d = room - footL;
  if (d <= 0) return 0;
  return reachL * reachL >= d * d + tips * tips ? Math.atan2(d, tips) : Math.asin(Math.min(1, d / reachL));
}

/** A quarter turn: the pole from upright to the ground. */
const QUARTER = Math.PI / 2;
/**
 * How far the lying pole lifts off the ground when the skull bounces, as a share of the quarter turn. PICK (the
 * card names the bounce and no size): a twentieth, the skull's end of the pole lifted by less than the skull is
 * tall. To undo: 0, and it lies still from the tick it lands.
 */
const BOUNCE_SHARE = 1 / 20;

/** How the standard is shown at a moment. */
export interface StandardPose {
  /** It shows the toppled key; else a planted key of the ripple. */
  readonly lying: boolean;
  /** The tick whose key of the ripple a planted standard shows. */
  readonly at: number;
  /** The turn about the pole's foot in radians: toward the side it faces above 0, lifted off the ground under 0. */
  readonly turn: number;
  /** How strong it is drawn, 0 to 1. */
  readonly alpha: number;
  /** The share of its shadow it casts: whole upright, none on the ground. */
  readonly shadow: number;
  /**
   * How far its foot has gone from the rim of the side it faces to the rim of the side it fell to, 0 to 1: said
   * by a standard that rests at the wall alone (`standardRestTurn`). Absent: by its turn, the share of the
   * quarter turn it has turned, the whole way where it lies.
   */
  readonly slid?: number;
}

/** What the pose reads: how the part stands (`state`: the word's `how`), since when, until when, and the tick its boss died. */
export type StandardMoment = Pick<WorldItem, 'state' | 'stateSince' | 'until' | 'deadAt'>;

/**
 * What the pose reads of an item: its `stand` and its `deadAt`. `stand` is the contract's word of how a boss's
 * part stands (WorldItem.stand, on an item of the form `part`; see the head of this file): 'planted' it stands in
 * the ground by itself; 'held' its boss carries it or holds it up; 'lie' it is toppled and lies. `since`, the
 * tick it came to stand so; `until`, on a lying part once the heave has begun, the tick it stands again. An
 * item's own `state` is not the part's word and is not read.
 */
export function standardMomentOf(item: WorldItem): StandardMoment {
  const stand = item.stand;
  return stand === undefined ? { deadAt: item.deadAt } : { state: stand.how, stateSince: stand.since, until: stand.until, deadAt: item.deadAt };
}

/** The planted standard turned by `turn` from upright, toward the ground. */
const turned = (at: number, turn: number): StandardPose => ({ lying: false, at, turn, alpha: 1, shadow: 1 - turn / QUARTER });

/**
 * A living standard at the moment `now`.
 *  - No word that it lies (or a part without the toppled key): it stands, rippling.
 *  - `state` 'lie': from `stateSince` it tips over about its foot through `body.fall`, slow at first as a
 *    falling thing is, then lies in the toppled key and the skull bounces once through as long again (quick up,
 *    slow to settle). No `stateSince`: it lies.
 *  - `until`, the tick it stands again: it stands upright through the last `body.fall` before it, the ticks the
 *    Warchief shows the key that plants it (./warchief.ts, heaveClip), and is heaved up from the ground
 *    through the `body.fall` before that, quick at first as a heaved thing is. No `until`: it lies until the
 *    word changes.
 *  - `rest`, the turn at which it comes to rest on the wall's stakes (`standardRestTurn`; null: no wall in its
 *    way, all of the above as it stands): it tips by the same fall until it has turned that far, and rests
 *    there in the planted key, never in the toppled one. The skull bounces once off the stakes, as off the
 *    ground, and never past upright. PICK (mine): AT REST THE CLOTH HOLDS STILL, the key of the tick it landed,
 *    as the toppled key is one still picture: a leaning standard whose cloth ripples reads as one that stands.
 *    To undo: `at` = `now` in `rested`. Its foot goes to the rim of the side it fell to by the share of the
 *    rest it has turned (`slid`), so at rest the pole leans away from the item's place as the lying key lies,
 *    and the bounce moves no foot. It is heaved up from the rest through the same ticks, and no `stateSince`:
 *    it rests.
 */
function living(body: StandardBody, item: StandardMoment, now: number, rest: number | null = null): StandardPose {
  if (item.state !== LIES || !body.lies) return turned(now, 0);
  const fall = body.fall, down: StandardPose = { lying: true, at: now, turn: 0, alpha: 1, shadow: 0 };
  /** Leaning toward the wall, its foot `slid` of the way to the rim of the side it fell to. */
  const leant = (at: number, turn: number, slid: number): StandardPose => ({ ...turned(at, turn), slid });
  const whole = rest !== null && rest > 0 ? 1 : 0;
  if (item.until !== undefined) {
    if (now >= item.until - fall) return turned(now, 0);
    if (now >= item.until - 2 * fall) {
      const up = 1 - easeOut((now - (item.until - 2 * fall)) / fall);
      return rest === null ? turned(now, QUARTER * up) : leant(now, rest * up, whole * up);
    }
  }
  if (item.stateSince === undefined) return rest === null ? down : leant(0, rest, whole);
  const t = now - item.stateSince;
  if (t <= 0) return turned(now, 0);
  const tipped = QUARTER * (t / fall) * (t / fall);
  if (rest !== null) {
    if (tipped < rest) return leant(now, tipped, tipped / rest);
    // landed on the stakes: the cloth of the tick it landed, the skull's one bounce
    const land = fall * Math.sqrt(rest / QUARTER), b = t - land;
    const lift = b > 0 && b < fall ? QUARTER * BOUNCE_SHARE * Math.sin(Math.PI * Math.sqrt(b / fall)) : 0;
    return leant(item.stateSince + Math.ceil(land), Math.max(0, rest - lift), whole);
  }
  if (t < fall) return turned(now, tipped);
  const b = t - fall;
  return b > 0 && b < fall ? { ...down, turn: -QUARTER * BOUNCE_SHARE * Math.sin(Math.PI * Math.sqrt(b / fall)) } : down;
}

/**
 * The standard at the moment `now`; null where nothing of it is drawn (its boss's fall is spent).
 * A DEAD BOSS'S STANDARD (`deadAt`): through the hitstop the picture of the tick he died, held ("a tiny
 * freeze", game-plan/ENEMIES-bosses.md l.223; ./big.ts). Then, where it stood (planted or in his hands): upright
 * through his first key, tilting from `death.tiltFrom`, down at `death.down`, the skull bouncing; where it lay
 * already, it lies on, and no one raises it. It is as strong as he is (./big.ts, deathStrength) and gone with
 * him.
 * `rest`: the turn at which a LYING standard rests on the wall's stakes (`standardRestTurn`; null or left out:
 * no wall in its way). Where it rested when he died, it rests on. NOT CURED: a standard that STOOD when he died
 * falls to the side it faces with no word of the wall (the room is read on a lying part alone), and may lie
 * out through it; the cure is the same word on a planted part of a dead boss, asked of the lead.
 */
export function standardPoseAt(body: StandardBody, item: StandardMoment, now: number, rest: number | null = null): StandardPose | null {
  if (item.deadAt === undefined) return living(body, item, now, rest);
  const dead = item.deadAt, d = body.death, t = Math.max(now - dead, 0);
  const lay = item.state === LIES && body.lies;
  if (t < d.hitstop) return living(body, { ...item, deadAt: undefined }, dead, rest);
  const u = t - d.hitstop, alpha = body.strengthAt(u);
  if (u >= d.fall || alpha <= 0) return null;
  if (lay) return { ...living(body, { state: item.state, stateSince: item.stateSince, until: undefined, deadAt: undefined }, dead + u, rest), alpha };
  if (!body.lies || u < d.tiltFrom) return { ...turned(dead, 0), alpha };
  if (u < d.down) { const p = (u - d.tiltFrom) / (d.down - d.tiltFrom); return { ...turned(dead, QUARTER * p * p), alpha }; }
  // down: the fall's end and the bounce, as a living standard's from the tick it landed
  return { ...living(body, { state: LIES, stateSince: -body.fall, until: undefined, deadAt: undefined }, u - d.down), alpha };
}

/** Whether some whole turn past `target` lies in the span from `lo` to `hi`, in radians. */
function turnsThrough(lo: number, hi: number, target: number): boolean {
  const whole = 2 * Math.PI;
  return target + Math.ceil((lo - target) / whole) * whole <= hi;
}

/**
 * The box, about the pole's foot, of a frame turned about its anchor through every angle from `from` to `to`
 * (radians, the painter's sense: a turn above 0 carries the top toward the side it faces): how far the picture
 * reaches left, right, up and down of the foot over the whole sweep, in L at facing 1. Each corner of the frame
 * goes along an arc about the anchor; the arc's furthest point on an axis is its end, or the axis itself where
 * the arc crosses it.
 */
function sweptBox(f: FrameFacts, from: number, to: number): { minX: number; maxX: number; minY: number; maxY: number } {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const cx of [-f.wL * f.ax, f.wL * (1 - f.ax)]) {
    for (const cy of [-f.hL * f.ay, f.hL * (1 - f.ay)]) {
      const r = Math.hypot(cx, cy), lo = Math.atan2(cy, cx) + from, hi = Math.atan2(cy, cx) + to;
      maxX = Math.max(maxX, turnsThrough(lo, hi, 0) ? r : Math.max(r * Math.cos(lo), r * Math.cos(hi)));
      minX = Math.min(minX, turnsThrough(lo, hi, Math.PI) ? -r : Math.min(r * Math.cos(lo), r * Math.cos(hi)));
      maxY = Math.max(maxY, turnsThrough(lo, hi, Math.PI / 2) ? r : Math.max(r * Math.sin(lo), r * Math.sin(hi)));
      minY = Math.min(minY, turnsThrough(lo, hi, -Math.PI / 2) ? -r : Math.min(r * Math.sin(lo), r * Math.sin(hi)));
    }
  }
  return { minX, maxX, minY, maxY };
}

/**
 * The box of the standard's own picture through its boss's death, about the ITEM's place at facing 1, in L at
 * the size it was painted for, each side a length of 0 or more; and the ticks that death is drawn (the hitstop
 * and the fall, its boss's own: `death`). Null while the book holds no key of it (its pack is not entered).
 * WHAT IS IN IT, by `standardPoseAt` and the painter below: every planted key of the ripple, upright and turned
 * about the pole's foot through the whole quarter turn (it tilts and falls with him; where it was tipping or
 * being heaved up on the tick he died it is held so through the hitstop), and the toppled key, at the size it is
 * laid (standardLieScale), lying and lifted by the skull's bounce. The foot stands on the rim of the item's circle on the side it faces, as the painter
 * lays it. AND THE SAME FALL TO THE OTHER SIDE of the item's place: a standard that lay when its boss was killed
 * lies on the side its own word names (`standardFallSide`), which need not be the side it faces, from the rim of
 * its circle on that side (`standardPainter`, WHERE IT FALLS); so the box reaches as far to the side it does not
 * face as to the side it faces, and the asker need not know the sign.
 * PICK (the big bodies' box is one key's, ./index.ts bigDeathBoxL: "one box answers every death of a body"; the
 * standard's death has no key of its own, it is a turn of the keys it lives in): one box that holds every
 * picture its painter can lay in a death, so the asker need not know whether it stood or lay.
 * PICK (the same as its top's, ./index.ts TOP_LINES: "the plain standard's top, as painted, for both forms"): the
 * plain standard's keys; the stronger form's taller standard reaches past this box. To undo: hand `strong` on.
 * NOT IN THE BOX: its baked edge and its shadow; and the standard in his fist through the hitstop of a boss
 * killed with it in his hands, which is his painter's to lay (`standardFrozen`) as his own pose of the blow is
 * no part of his box (./index.ts, bigDeathBoxL: "the box is the first death key's").
 */
export function standardDeathBox(body: StandardBody, frames: FrameBook): { left: number; right: number; up: number; down: number; ticks: number } | null {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, any = false;
  const take = (key: string, from: number, to: number, grow = 1): void => {
    const f = frames(`${body.part}/${key}`);
    if (!f) return;
    const b = sweptBox({ wL: f.wL * grow, hL: f.hL * grow, ax: f.ax, ay: f.ay }, from, to);
    minX = Math.min(minX, b.minX); maxX = Math.max(maxX, b.maxX); minY = Math.min(minY, b.minY); maxY = Math.max(maxY, b.maxY);
    any = true;
  };
  for (const n of new Set(body.ripple)) take(`${STAND}-${n}`, 0, QUARTER);
  if (body.lies) take(standardLieKey(body), -QUARTER * BOUNCE_SHARE, 0, standardLieScale(body, frames));
  if (!any) return null;
  // the foot stands the painted radius to the side it faces from the item's place (the painter below)
  // and the fall to the other side (`standardFallSide`): the mirror of the whole about the item's place, the foot on the other rim
  const side = (l: number): number => Math.max(0, l);
  const out = side(Math.max(maxX, -minX) + body.radiusL);
  return { left: out, right: out, up: side(-minY), down: side(maxY), ticks: body.death.hitstop + body.death.fall };
}

const WHITE = 0xffffff;

/**
 * The painter.
 * WHERE THE POLE IS DRAWN. PICK (the card: he "plants the standard with a stamp"; the approved EN5-2 and the
 * entry's two planted keys hold the pole upright in front of his boots, the skull's middle 0.43 to 0.53 L before
 * the mark of his feet, MEASURED on entry-3 and entry-4; his tells clench the far fist before his chest about
 * a post that is not drawn): the pole's foot stands on the rim of the item's own circle (its `size`, the
 * circle the rules test about the standard, `warchief.standard_radius_L`), on the side the item faces, and the
 * picture is mirrored with it, as the key that carried it in was. A standing body faces the rider
 * (src/scenes/level/bodies.ts), as the Warchief does, so the pole stands before him and inside its own
 * target. WHAT A FRESH EYE WOULD FAULT: a planted pole that changes sides when the knight rides past it; the
 * cure is the rules' word, the part told to face (Enemy.facing) the way he faced when he planted it, asked of
 * the lead. To undo: `side` 0 below, and the pole stands on the rules' place again.
 * WHERE IT FALLS (`standardFallSide`): to the side its own word names, else to the side it faces.
 * PICK (mine; SEEN Dec 6, 2026, on the game's frames with the sign handed by the dev page: with the foot kept on
 * the facing's rim and the pole fallen the other way, the pole lay across the item's place, under the Warchief
 * who comes to stand there and heave it, behind him): a LYING standard is the picture of one that faces the side
 * it fell to, whole, its foot on THAT rim of its circle, so the pole always lies away from the item's place, as
 * his heave keys are painted. The part's facing is not turned and nothing jumps: the foot slides from the
 * facing's rim to the fall's as the pole turns down, by the share of the quarter turn it has turned, and back
 * as it is heaved up. AT THE WALL (`standardRestTurn`): where the lying key would cross the wall's line it never
 * lies; the planted key tips to the same side until the pole rests on the stakes' tips, its foot on that side's
 * rim there, and is heaved up from the rest. PICK (mine): the planted key keeps the mirror of its facing while it tips and while it is
 * heaved up, and the toppled key alone is mirrored to the side it fell; so no picture of a standing standard
 * ever flips on the tick it is struck or on the tick it stands again, and the one change of picture is the
 * change of key at the ground, as before. To undo: `to` = `side` below.
 */
export function standardPainter(body: StandardBody, frames: FrameBook): WorldPainter {
  const lay = layStandard(body, frames);
  return (item: WorldItem, sink: WorldSink): void => {
    const now = sink.now ?? 0;
    // in his fist: the Warchief's painter has laid it behind his body in this picture (./carried.ts);
    // in his hands by the rules' own word: laid by him, whichever of the two the scene lays first.
    if (item.deadAt === undefined && (toldCarried(sink, item.look) || standardInHand(item))) return;
    // a dead boss's standard that was in his hands: his to lay through the freeze (`standardFrozen`), this item left to him
    const his = standardFrozen(body, item, now);
    leaveStandard(item, his);
    if (!his) lay(item, sink);
  };
}

/**
 * What lays the standard of an item as it stands, tilts, falls and lies (`standardPainter` above, with its
 * picks), asking no one whether it is in a fist: the part's painter where the standard is its own to lay, and
 * the Warchief's (./carried.ts, THE FREEZE) for the part's item through the freeze of his death where his dead
 * item says no word of his last state.
 */
export function layStandard(body: StandardBody, frames: FrameBook): WorldPainter {
  const look = edgeAndShadow(), tint = reducedHitTint(), pulse = hitPulseRgb();
  return (item: WorldItem, sink: WorldSink): void => {
    const now = sink.now ?? 0;
    // at the wall (`standardRestTurn`): how far it turns before it rests on the stakes; null where no wall is in its way
    const rest = standardRestTurn(body, frames, item, item.picture === STRONGER_PICTURE && frames(`${body.part}/${standardLieKey(body, true)}`) !== null);
    const pose = standardPoseAt(body, standardMomentOf(item), now, rest);
    if (pose === null) return;
    const plain = pose.lying ? standardLieKey(body) : standardKeyAt(body, pose.at);
    if (plain === null) return;
    // the stronger form's standard where the item says the stronger picture and the book holds its key: else the plain one's key
    const further = item.picture !== STRONGER_PICTURE ? null : pose.lying ? standardLieKey(body, true) : standardKeyAt(body, pose.at, true);
    const key = further !== null && frames(`${body.part}/${further}`) ? further : plain;
    const f = frames(`${body.part}/${key}`);
    if (!f) return;
    const scale = body.radiusL > 0 && item.size > 0 ? item.size / body.radiusL : 1;
    const side = item.facing < 0 ? -1 : 1;
    // the side it falls to, and how far down it is: none of the way upright, the whole way on the ground
    const to = standardFallSide(item) ?? side, down = pose.slid ?? (pose.lying ? 1 : Math.min(1, Math.abs(pose.turn) / QUARTER));
    // the foot: on the rim of the side it faces while it stands, on the rim of the side it fell to while it lies, between them by the turn
    const x = item.x + (side + (to - side) * down) * body.radiusL * scale;
    // the toppled key, laid as long as the planted one stands tall (standardLieScale): the key, its edge and its shape alike
    const grow = pose.lying ? scale * standardLieScale(body, frames, key !== plain) : scale;
    // the mirror of the key it shows: the toppled key lies to the side it fell, a planted key keeps its facing's
    const mirror = pose.lying ? to : side;
    // the turn about the pole's foot (the key's anchor), toward the side it falls to, as the big bodies lean (./painter.ts)
    const rot = pose.turn === 0 ? 0 : pose.turn * to;
    const shadow = pose.shadow > 0 ? frames(SHADOW_FRAME) : null;
    if (shadow) sink.picture(SHADOW_FRAME, x, item.y, shadow.wL * body.shadowShare * scale, shadow.hL * body.shadowShare * scale, 0, look.shadowRgb, look.shadowAlpha * pose.shadow * pose.alpha, shadow.ax, shadow.ay);
    sink.picture(`${body.part}/${key}`, x, item.y, f.wL * grow * mirror, f.hL * grow, rot, WHITE, pose.alpha, f.ax, f.ay);
    const edge = frames(`${body.part}/edge-${key}`);
    if (edge) sink.picture(`${body.part}/edge-${key}`, x, item.y, edge.wL * grow * mirror, edge.hL * grow, rot, WHITE, pose.alpha, edge.ax, edge.ay);
    // the hit, as the big bodies' painter lays it (./painter.ts): the white shape; under `reduced` the tint for its own time; under `off` nothing.
    // PICK (the giants painter's, RULE 24; the lead's bod277a (5), his default, the keeper's row O3803): the part is
    // of no capped form, so with Flashing on its white is laid at the strength the bodies' plan holds for it
    // (../plan.ts, HIT_LOOK.onAlpha: the lead's fx192), read here and typed nowhere in this folder. A working look,
    // not approved. THE OTHER COURSE, not taken here: the boss's capped pulse for the part (a later head of its own).
    // To undo: the `1` again in the place of HIT_LOOK.onAlpha in the line below.
    if ((item.flags & FLAG.flash) !== 0) {
      const hit = hitLookOf(sink.flashing);
      const shown = hit === 'white' || (hit === 'tint' && (item.hitAt === undefined || now - item.hitAt < tint.ticks));
      if (shown) layShape(sink, frames, body.part, key, f, (p) => [p.wL * grow * mirror, p.hL * grow], x, item.y, rot, hit === 'tint' ? tint.rgb : pulse, (hit === 'tint' ? tint.alpha : HIT_LOOK.onAlpha) * pose.alpha);
    }
  };
}
