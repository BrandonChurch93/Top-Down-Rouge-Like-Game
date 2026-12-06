// How high a big painted body is ever drawn above its ground point: ONE number a body, the same for every pose,
// for the scene to lift a health bar above (the lead's order, Dec 3, 2026, 2:35 PM MT: a raised cleaver, club or
// falchion stands above the class's drawn length of game-plan/BALANCE-feel.md l.233 to l.242, and the bar lay on
// it). In L above the item's place, the ground point the painter hangs every key on.
//
// The frames' own reach is read pixel by pixel from the part by src/world/bodies/big/tops.mjs and kept in
// tops.json: for each key the corners of its frames, each how high a frame reaches and how far to a side (the
// key, its outline pair, its flash shape and, for an elite, its rim).
// PICK (the lead's word of Dec 3, 2:45 PM MT: "the number holds the code's stretch and lean too"; and of Dec 4,
// 9:30 PM MT, the mapper's row O1101: "the one top of your kept test is tightened to each bodys tallest key"):
// the painter draws a key taller or lower by a share of the plan's squash limit and leans it about the feet by
// a share of the plan's tilt limit (`enemy_squash_height_share`, `enemy_facing_tilt_deg`: game-plan/
// ENEMIES-animation.md, section 3, read by codeMotionOfBig), and the share is its key's: a body that stands
// breathes by a share of the limit and does not lean; a strike takes both limits whole on its first tick; a tell
// sinks as it loads, so its last key, the raised weapon, is never drawn as tall as it is painted (`keyMotion`,
// from the shares of src/world/bodies/big/big.ts and elite.ts, read here by name). A corner `up` above the feet and `out` to a
// side, stretched by s and leaned by a, stands up * s * cos(a) + out * sin(a) high. The number is the highest
// any corner of any key stands under its own key's most: no pose of the painter, at any tick, draws a pixel
// above it. Before O1101 it was the tallest frame of the whole part with the widest, both under the whole limits.
import topsJson from './tops.json';
import { BIG_SHARES } from './big';
import { ELITE_SHARES } from './elite';
import { easeOut } from '../clip';
import { codeMotionOfBig } from './plan';
import type { PartName } from './plan';

/** What tops.json keeps of a part: the reach of its frames as painted, in pixels of the part and in L. */
export interface PartReach {
  readonly look: string;
  readonly form: string;
  readonly frames: number;
  readonly topPx: number;
  readonly topFrame: string;
  readonly sidePx: number;
  readonly sideFrame: string;
  readonly topL: number;
  readonly sideL: number;
  /** Each key's corners, `[up, out]` in L, the highest first. */
  readonly keys: Readonly<Record<string, readonly (readonly number[])[]>>;
  readonly framesSha256: string;
}
export function partReach(part: PartName): PartReach {
  return topsJson.parts[part];
}

/**
 * One row of what the painters give a key: its height changed by `up` of the squash limit at the most (under 0:
 * never drawn as tall as it is painted) while it leans by `lean` of the tilt limit at the most. A key has more
 * than one row where the two are tied: a hit throws a body back and lower at once, so the farther it leans the
 * lower it stands. Every pose of the key lies under one of its rows.
 */
export interface KeyMotion {
  readonly up: number;
  readonly lean: number;
}

/** The share of the two painters that gives a key more: the giants' and the elites' laws are one law today, and a part's top holds either. */
const most = (share: keyof typeof BIG_SHARES): number => Math.max(BIG_SHARES[share], ELITE_SHARES[share]);
/** The share of the two painters that sinks a key less. */
const least = (share: keyof typeof BIG_SHARES): number => Math.min(BIG_SHARES[share], ELITE_SHARES[share]);

/** A key's clip and its place in it, from 0: `hook-tell-3` is the third key of `hook-tell`. */
function placeOf(key: string): { clip: string; at: number } {
  const cut = key.lastIndexOf('-');
  return { clip: key.slice(0, cut), at: Number(key.slice(cut + 1)) - 1 };
}

const TURN = 2 * Math.PI;
/**
 * The most of the sine through key `at` of `keys` even keys of a loop that bobs `bobs` times a round: the code's
 * breath and bob are a sine of the clip's time, and a key is shown through its own even share of it.
 */
function crest(at: number, keys: number, bobs: number): number {
  const from = (TURN * bobs * at) / keys, to = (TURN * bobs * (at + 1)) / keys;
  const peak = TURN / 4 + TURN * Math.ceil((from - TURN / 4) / TURN);
  return peak <= to ? 1 : Math.max(Math.sin(from), Math.sin(to));
}

/**
 * The rows of a body thrown back by a hit while it stands `up` tall at the most: the recoil leans it by up to
 * `back` of the tilt limit and lowers it by the same share of the squash limit (big.ts, `recoiled`; elite.ts),
 * so up to half the recoil's lean it stands `up` at the most, and past that half lower by that half.
 */
function thrown(up: number, back: number): readonly KeyMotion[] {
  return [{ up, lean: back / 2 }, { up: up - back / 2, lean: back }];
}

/**
 * The most the key `key` is stretched and leaned, as shares of the plan's two limits: the laws of bigPoseAt
 * (big.ts) and elitePoseAt (elite.ts) read key by key. `keys`: how many keys the part holds of the key's clip,
 * which is the count its body gives the clip's clock (giant.ts, flanker.ts, heavy.ts, charger.ts, ogre.ts and
 * named.ts split a rest, a walk, a flinch, a hit and an elite's strike evenly over the part's keys). `elite`:
 * the part is drawn by the elites' painter.
 * A clip that neither painter names here (a giant's strike, a crouch, a travel, a state of a body's own) takes
 * both limits whole: a strike does on its first tick, and a giant's strike may show any key its body names.
 * tests/world/bodies/big/top.test.ts walks both painters through every state of every body, hit and not, and
 * fails where a pose lies under no row of its key.
 */
export function keyMotion(key: string, keys: number, elite = false): readonly KeyMotion[] {
  const { clip, at } = placeOf(key);
  switch (clip) {
    // the death lies as painted
    case 'death': return [{ up: 0, lean: 0 }];
    // a body that stands breathes once a round and does not lean; no hit shows on these keys (the flinch's or the hit's do)
    case 'rest': case 'idle': return [{ up: most('breath') * Math.max(crest(at, keys, 1), 0), lean: 0 }];
    // a walk bobs twice a stride and leans where it goes
    case 'move': return [{ up: most('breath') * Math.max(crest(at, keys, 2), 0), lean: most('walkLean') }];
    // a gait of a body's own may show a key more than once in a stride: the whole bob
    case 'pace': return [{ up: most('breath'), lean: most('walkLean') }];
    // the opening breathes: its first key the breath in; a second key, where painted, the breath out, never taller than painted
    case 'open': return thrown(at >= 1 ? 0 : most('breath'), most('recoil'));
    // each key of the entry lands tall by the breath's share
    case 'entry': return thrown(most('breath'), most('recoil'));
    // a giant's flinch and an elite's hit are the recoil itself, easing out through the clip's even keys: a key is
    // thrown back no farther than at its first tick and stands no taller than at its last
    case 'flinch': case 'hit': {
      const back = clip === 'hit' ? 1 : most('recoil');
      return [{ up: -back * (1 - easeOut((at + 1) / keys)), lean: back * (1 - easeOut(at / keys)) }];
    }
    // an elite lands tall and upright
    case 'arrival': return [{ up: 1, lean: 0 }];
    default:
  }
  // A tell sinks by the load's share as it loads, key by key (src/world/bodies/clip.ts, tellLoad: through key k
  // of n the load stands between k / (n - 1) and (k + 1) / (n - 1), and whole from the last key on), and leans
  // by the load. A hit throws it back and lower at once, so a key leaned past its own load stands lower than
  // at that load. The last key trembles round the whole load and is never nearer its painted height than the
  // tremble's share.
  if (clip.endsWith('-tell')) {
    if (at >= keys - 1) return [{ up: -(least('load') - most('tremble')), lean: 1 }];
    const from = at / (keys - 1), to = (at + 1) / (keys - 1);
    return [{ up: 0 - least('load') * from, lean: to }, { up: 0 - least('load') * to, lean: 1 }];
  }
  // a recovery hunches and is never taller than painted
  if (clip.endsWith('-recovery')) return [{ up: 0, lean: 1 }];
  // an elite's strike snaps tall on its first tick and eases out through its even keys (elite.ts, named.ts)
  if (elite && clip.endsWith('-strike')) return [{ up: 1 - easeOut(at / keys), lean: 1 }];
  // A giant's strike, a crouch, a travel, a state of a body's own: both limits whole. A giant's strike shows the
  // keys its body names in the order its body names (flanker.ts: a lunge's travel; ogre.ts: the run of a charge),
  // so a later key may stand on the strike's first tick, and a long key shakes on to the whole limit (big.ts).
  return [{ up: 1, lean: 1 }];
}

/**
 * The highest a corner `topL` up and `sideL` to a side is drawn, its height changed by up to `squashShare` and
 * leaned about the feet by up to `tiltRad`: the most of topL * s * cos(a) + sideL * sin(a). It grows with the
 * stretch; with the lean it grows up to the angle at which the corner stands straight over the feet.
 */
export function drawnTopL(topL: number, sideL: number, squashShare: number, tiltRad: number): number {
  const tall = topL * (1 + squashShare);
  const lean = Math.min(tiltRad, Math.atan2(sideL, tall));
  return tall * Math.cos(lean) + sideL * Math.sin(lean);
}

/** How many keys the part holds of each clip. */
function countsOf(reach: PartReach): Map<string, number> {
  const counts = new Map<string, number>();
  for (const key of Object.keys(reach.keys)) {
    const { clip, at } = placeOf(key);
    counts.set(clip, Math.max(counts.get(clip) ?? 0, at + 1));
  }
  return counts;
}

/** The part is an elite's: its sheet holds his arrival, which the elites' painter alone lays. */
const eliteOf = (counts: ReadonlyMap<string, number>): boolean => counts.has('arrival');

/** The highest the corners of a key stand under the key's rows. */
function topOf(corners: readonly (readonly number[])[], rows: readonly KeyMotion[]): number {
  const m = codeMotionOfBig();
  let top = 0;
  for (const row of rows) for (const corner of corners) top = Math.max(top, drawnTopL(corner[0]!, corner[1]!, m.squashShare * row.up, m.tiltRad * row.lean));
  return top;
}

/** The highest the key `key` of a part is ever drawn, in L above the ground point; undefined for a key the part does not hold. */
export function keyTopL(part: PartName, key: string): number | undefined {
  const reach = partReach(part), corners = reach.keys[key];
  if (!corners) return undefined;
  const counts = countsOf(reach);
  return topOf(corners, keyMotion(key, counts.get(placeOf(key).clip)!, eliteOf(counts)));
}

/**
 * The highest any key of a part stands with BOTH of the plan's limits whole, in L above its ground point: the
 * top of a body whose painter shows a key outside its own clip (./badger.ts: the entry's grin in a recovery, a
 * rest key in another), so that the motion `keyMotion` gives a key by its clip's name is not what the key is
 * drawn with. Never under `partTopL` of the same keys. `keep`, where given, says which keys count: a part that
 * holds the keys of a stronger form beside the plain form's gives the plain form's top by it (./index.ts).
 */
export function partWholeTopL(part: PartName, keep: (key: string) => boolean = () => true): number {
  let top = 0;
  for (const [key, corners] of Object.entries(partReach(part).keys)) if (keep(key)) top = Math.max(top, topOf(corners, [{ up: 1, lean: 1 }]));
  return top;
}

/**
 * The highest the kept keys of a part are painted, with no motion of the code, in L above its ground point: the
 * top of a thing the code neither stretches nor leans (./standard.ts). Over every key it is the part's `topL`.
 */
export function partPaintedTopL(part: PartName, keep: (key: string) => boolean = () => true): number {
  let top = 0;
  for (const [key, corners] of Object.entries(partReach(part).keys)) if (keep(key)) for (const corner of corners) top = Math.max(top, corner[0]!);
  return top;
}

/** The one number of a part: its highest drawn top over every key and every pose, in L above its ground point. */
export function partTopL(part: PartName): number {
  const reach = partReach(part), counts = countsOf(reach), elite = eliteOf(counts);
  let top = 0;
  for (const [key, corners] of Object.entries(reach.keys)) top = Math.max(top, topOf(corners, keyMotion(key, counts.get(placeOf(key).clip)!, elite)));
  return top;
}
