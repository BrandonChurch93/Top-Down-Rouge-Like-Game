// AN ENEMY'S SHOT IN FLIGHT (the kind `shot`), THE CROSSBOWMAN'S QUARREL AND THE SIGHT GLINT ON HIS W3.
// The lead's order of Dec 5, 2026, 2:20 AM MT: "the Crossbowmans QUARREL IN FLIGHT and the SIGHT GLINT on his
// W3, a sheet first from kept pieces and code ... laid from the release point the knights painter writes in
// L, the quarrel at the bows height over its true ground place with its small shadow; no take without my
// word". The sheets were made by the dev page (dev/dev.ts, quarrelsHere), which hands this painter the facts
// the scene's item does not carry today (how far the shot has flown, its way, where the bow's front end lies).
// IN THE GAME from the lead's ruling of Dec 5, 2026, 6:15 AM MT ("YES, build arrowed ... Built in your own
// part with what the scene hands a shot today; the three facts of the seam keep their place in the scenes T48
// and nothing of yours waits on them"): `shotPainter` at the end of this file, named by index.ts for the kind
// `shot`. This file stood as dev/quarrel.ts until then; dev/quarrel.ts hands its names on.
//
// What the plan says of its look:
//   game-plan/BALANCE-feel.md l.196 to l.207, "The shot in flight" (LR474 (8)): lifted above its ground
//     shadow by `shot_flight_height_L`; the shadow on the centre of the collision disk, `shot_shadow_w_share`
//     of it wide and `shot_shadow_h_share` tall, the contact shadow's colour at `shot_shadow_alpha`, soft by
//     `shot_shadow_feather_L`; two lines by code round the missile, a dark rim `shot_rim_dark_L` in the
//     palette's rim colour (doubled under `highlight_enemy_attacks`) and inside it a bright line
//     `shot_rim_bright_L` in the palette's bright colour, both outside the missile's own outline; "The painted
//     missile itself carries no danger colour"; the tail `shot_tail_len_L` behind it in the palette's core
//     colour, `shot_tail_alpha` at the missile falling to nothing, as wide as the missile at its start and a
//     third of that at its end, no rim; "Nothing in the shot pulses or flashes"; a missile at most
//     `shot_body_max_len_L` long; "the shot appears at the painted muzzle of the S1 key, over the weapon's
//     ground point, and its height eases to the flight height within its first `shot_settle_L` of travel";
//     "`vfx_brightness_pct` and `graphics_quality` never dim or thin a shot".
//   game-plan/ENEMIES-behaviours.md l.246 (Single Bolt, Skirmisher): "W3 holds the straight aiming silhouette,
//     sight glint at the origin"; l.247: "Shoot at height visually but use a small ground shadow as the centre
//     of the collision disk"; l.249: "Paint one bolt body and one glint; shadow and flight are moved by the
//     game" (the body and the glint are laid here BY CODE for the sheet: no take without the lead's word).
//
// Every painter is a function of its item, of the facts it is handed and of the sink: no clock of the
// wall, no random number, no memory. No length, speed or time of the game is typed here: every figure below
// is a share (of the plan's own lengths, read by name) or a colour of the missile's own paint.
import type { WorldItem, WorldPainter, WorldShape, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { paintNumbers } from '../marks/numbers';
import { edgeAndShadow } from '../bodies/plan';
import type { FrameBook } from './steel';
import { LEG_KNIFE } from './strays';
import { SHATTER_CARD, shatterShards } from '../marks/shatter-shards';
import { marksmanFlight } from './marksman-flight';
import { bossFlight, bossPiece } from './boss-flight';
import { solarOrb } from './solar-orb';
import { iceFlight } from './ice-flight';
import { armillaryFlight } from './armillary';
import { triOrb } from './tri-orb';

const TURN = Math.PI * 2;

/** What the scene's item of a shot does not say today (src/scenes/level/model.ts, hazard: the head, the place it was, the disk's radius): the page reads them off the state it shows. */
export interface QuarrelFacts {
  /** How far the shot's ground point has flown from its release, in L. */
  travelled: number;
  /** Its way on the ground, in radians (the item's own two places give none where they meet). */
  way: number;
  /**
   * The release point of the bow, from the shot's ground point at its release: `forward` L before the bowman
   * and `up` L over the ground (the bodies' painter's key in L). Absent: a shot of no weapon, born at the
   * flight height. THE LEAD'S RULING B of Dec 5, 2026, 4:27 AM MT: "laid from the release point turned about
   * the bow's hub by the aim, 0 px of slide": the point is turned with the shot's way about the upright line
   * over the bowman's ground point, so the quarrel is born `forward` along its OWN way and never beside it.
   */
  muzzle?: { forward: number; up: number };
  /**
   * A bolt of several pieces: the line it flies, where the item carries one and the head stands on it
   * (`boltLine`). `travelled` is then the length from the mouth ALONG that line. Absent: a thing of one piece.
   */
  line?: BoltLine;
}

/**
 * THE LINE OF A BOLT OF SEVERAL PIECES as this painter reads it (src/contracts/world.ts of the contract's
 * 1a9e8d12, WorldItem.boltPath: "the middle line of the one drawn thing as places on the ground in L ... x
 * then y, in the order the bolt flies it: the bow's mouth ..., then each joint once, then the bolt's far
 * tip ... the way flown ALONG the path from its first place to the head of the picture stays `flown`"; the
 * scene's 2533cafe: ONE shot for the whole bolt). Piece `k` runs from the place `k` to the place `k + 1`:
 * its way, its length, and `from[k]` the length of the line before it.
 */
export interface BoltLine {
  readonly x: readonly number[];
  readonly y: readonly number[];
  readonly way: readonly number[];
  readonly long: readonly number[];
  readonly from: readonly number[];
}

/** The places of a list, x then y: how many numbers a place is (the contract's word, no number of the game). */
const PLACE = 2;

/**
 * The line of a shot's item, or null: an item with no list, a list that is no list of places (no array, an
 * odd count, a thing that is no number), a line of ONE piece (it is drawn as today: world.ts, "Absent: a
 * thing of one piece, as today"), a piece of no length. It reads the item, keeps nothing and never throws.
 * The field is read by the contract's own type (src/contracts/world.ts, WorldItem.boltPath), with no cast and no
 * key of this file's: tests/sim/contract/world-bolt-path.test.ts holds that no painter reads it off the type.
 * What it finds there it still takes as it comes (a scene may hand anything): a list that is no list lays nothing.
 */
export function boltLine(item: WorldItem): BoltLine | null {
  const list: unknown = item.boltPath;
  if (!Array.isArray(list) || list.length < PLACE * 3 || list.length % PLACE !== 0) return null;
  for (const v of list as unknown[]) if (typeof v !== 'number' || !Number.isFinite(v)) return null;
  const path = list as readonly number[];
  const x: number[] = [], y: number[] = [], way: number[] = [], long: number[] = [], from: number[] = [];
  let before = 0;
  for (let k = 0; k * PLACE < path.length; k++) { x.push(path[k * PLACE]!); y.push(path[k * PLACE + 1]!); }
  for (let k = 0; k + 1 < x.length; k++) {
    const dx = x[k + 1]! - x[k]!, dy = y[k + 1]! - y[k]!, l = Math.hypot(dx, dy);
    if (!(l > 0)) return null;
    way.push(Math.atan2(dy, dx)); long.push(l); from.push(before);
    before += l;
  }
  return { x, y, way, long, from };
}

/** The place on a bolt's line `s` L from its mouth; before the mouth and past the tip the outer pieces run on straight. */
export function lineAt(line: BoltLine, s: number): { x: number; y: number; piece: number } {
  let k = 0;
  while (k + 1 < line.long.length && s >= line.from[k + 1]!) k++;
  const d = s - line.from[k]!;
  return { x: line.x[k]! + Math.cos(line.way[k]!) * d, y: line.y[k]! + Math.sin(line.way[k]!) * d, piece: k };
}

// PICK (the keeper's row O1499, "the quarrels three faults at 300 (ruled built as arrowed)", the lead's mail of Dec 5, 2026, 6:15 AM MT;
// game-plan/BALANCE-feel.md l.203 gives the missile's most length and the fit and names no look of an arrow at 300 percent): the quarrel stays as
// built, an arrow; its three faults stand on Phase 3's look list and nothing of them is cured before it. Undone by a redraw of QUARREL's shares
// below, a failing test first.
// PICKS Q1 to Q7 of the sheet, each with the plan's line above:
export const QUARREL = {
  /** Q1 (BALANCE-feel.md l.203 "a painted missile is at most `shot_body_max_len_L` long"): the quarrel's own length, tip to nock, as a share of that most. */
  len: 1,
  /** Q1: its parts as shares of that length (the head, the vanes; the shaft runs the whole of it under both), and their widths as shares of the collision disk's radius (the item's size). */
  /** The arrow of the approved picture (references/approved, FX6-1_m2: a shaft, a broad head, vanes as broad as the head), with the shaft as thick as the rule of the fit asks: with a shaft of 0.5 the disk's side points stood 4.0 px from the shot's paint where the rule allows 3.2 (BALANCE-feel.md l.203, `shot_fit_tolerance_L`; MEASURED on the wide still of Dec 5 by assets-src/fx-quarrel/sheet_proof.py). */
  headLen: 0.32,
  headWide: 1.25,
  vaneLen: 0.3,
  vaneWide: 1.15,
  /**
   * PICK S3, THE SHAFT (the lead's ruling of Dec 5, 2026, 10:07 AM MT: "YES, 0.8 of the disks radius for every arrowed
   * shot, ONE figure (QUARREL.shaftWide) ... at 0.9 the shaft nears the heads breadth and reads as a bar: not taken";
   * the rule: game-plan/BALANCE-feel.md l.203, `shot_fit_tolerance_L`). MEASURED on drawn stills, sixteen ways, four
   * windows (assets-src/fx-quarrel/ways16_measure.py, proof/ways16-quarrelmaster-measured.json): at 0.7 the
   * Quarrelmaster's bolt stood 3.61 px from the shot's paint where 3.2 are allowed (wide, the way of 135 degrees);
   * at 0.8 the worst is 3.0. The Crossbowman's quarrel passes at both.
   * A ROW FOR THE DAY IT COMES, NOT SHOWN: a shot of a larger disk than the Quarrelmaster's (none in land 1) would fail
   * this share of the radius again; it is measured on sixteen ways when such a shot is built.
   */
  shaftWide: 0.8,
  /** Q2 (l.201 "The painted missile itself carries no danger colour"): dark ash for the shaft, dark iron for the head, tanned hide for the vanes: paint of the missile, colours of no palette of danger, and DARK, so that the missile stands as a shape inside the palette's bright line (a pale head is lost in it: seen on the first still of Dec 5). */
  shaft: 0x3a2c20,
  head: 0x565c64,
  vane: 0x7a6748,
  /** Q3 (l.201 "Both lie outside the missile's own outline"): a line is the missile's own shapes laid once more, pushed out this many times evenly round a turn (a grown shape with round corners, whatever the shape). */
  rimCopies: 8,
  /** Q3 for the painted piece: its white outline laid this many times round a turn for a line (a line of 2 to 6 px: sixteen leave no notch at a tip). */
  maskCopies: 16,
  /** Q4 (l.202 "as wide as the missile at its start and a third of that at its end ... falling to nothing"): the tail in this many pieces, each narrower and fainter than the one before it. */
  tailPieces: 9,
  tailEndWide: 1 / 3,
  /**
   * Q4b, THE TAIL OF A BOLT OF SEVERAL PIECES AT A JOINT (PICK; BALANCE-feel.md l.202 says "behind the missile"
   * and nothing of a line that bends; the lead's ruling of Dec 6, 2026, 1:00 PM MT, point 5: one thing along the
   * list). The tail lies ON the line and turns each joint ABOUT THE BEND'S INNER CORNER with one round part (a
   * `sector` whose two sides are the end edges of the straight parts it joins: no place painted twice, no hole
   * between them). A bend is turned so up to this angle: at it the round's reach from the inner corner is just the
   * line's own corner; past it the round would cut inside the line. A sharper bend, and a joint whose two pieces
   * are not each twice as long as the turn takes of them, is left as straight parts that meet at the joint.
   * To undo: 0 (no joint is turned).
   */
  tailTurnMost: (2 * Math.PI) / 3,
  /** Q5 (l.200 "soft edge `shot_shadow_feather_L`"): the shadow as this many discs over each other across the soft edge, whose paint together is `shot_shadow_alpha` in the middle. */
  shadowDiscs: 3,
} as const;

// PICKS G1 to G4 of the sight's glint:
export const GLINT = {
  /** G1 (ENEMIES-behaviours.md l.246 "W3 holds the straight aiming silhouette, sight glint at the origin"): two thin diamonds across each other and a small heart, each arm this many of the shot's disk radii long and this share of that wide. */
  arm: 1.5,
  thin: 0.22,
  heart: 0.3,
  /** G2: pale steel, as the quarrel's head; no colour of danger (a regular's wind-up is the warning and he has no mark, l.244). */
  colour: 0xf2f4f5,
  /** G3 (kit/FAULTS.md "flicker or pop"; BALANCE-feel.md l.202 "Nothing ... pulses or flashes"): it opens over this share of W3 from nothing to its whole size and then STANDS until the release; it never blinks, turns or breathes. */
  openOver: 1 / 3,
  /** G4 (Brandon's pick of Dec 4: the dark outline alone on bodies; BALANCE-feel.md l.214): under it the same shapes in the bodies' dark edge colour, grown by the bodies' whole dark edge, so that it stands on a pale floor. */
  edgeAlpha: 0.85,
  /**
   * G5, THE GLINT STANDS OVER THE HEAD OF THE NOCKED QUARREL, NEVER ON IT (PICK of Dec 11, 2026; the knight painter's finding of 5:56 AM MT, seen in the
   * game: the star laid on the sight covered the crimson head, the body's own cue of danger, game-plan/ENEMIES-rosters.md l.67 to l.69, through the whole of W3,
   * and at its first size read as a hit's spark). The sight's place is the head's middle (the part's release.json) and stays the bodies' painter's; what is
   * laid there is mine. So the star's heart stands straight up the picture from the sight, its lowest dark paint `lift` of the shot's disk radius over
   * the sight, and the star's arms and heart are `size` of their first size, as thick as they were: a twinkle on the steel, the red under it in full view. Up the picture whichever way he faces,
   * so the mirrored body needs no word. Its arm down is cut at the heart: nothing of it reaches down to the head.
   * To undo: `look` 'centred' (the star on the sight, as it stood until this pick).
   */
  lift: 0.25,
  size: 0.75,
  /** The look in force: `perched` the game's; `centred` as it stood until G5 and `none` for a sheet's stills alone (dev/dev.ts, glintAs sets and resets it; the game never does). */
  look: 'perched' as GlintLook,
} as const;
export type GlintLook = 'perched' | 'centred' | 'none';

/** The frames of the part `fx-quarrel` (assets-src/fx-quarrel/part.json): the painted quarrel, pointing along +x, and its outline in white. */
export const PAINTED = 'fx-quarrel/quarrel', MASK = 'fx-quarrel/quarrel-mask';
const WHITE = 0xffffff;
/**
 * How the two lines stand round the painted quarrel, a word of the sheet: `hugged`, round its outline alone (the
 * plan's plain words); `fitted`, round its outline and as a ring where the shaft is thin, so that the rule of the fit
 * holds (the lead's ruling A: "the lines carry the fit where the shaft is thin"); `code`, the code's own arrow (the
 * sheet of 4:24 AM, the stand-in where no piece is cut).
 */
export type QuarrelLook = 'hugged' | 'fitted' | 'code' | 'stout' | 'stoutfitted' | 'arrowed' | 'arrowedwide';
/**
 * THE STOUT QUARREL (the lead's ruling of Dec 5, 2026, 5:11 AM MT: "ONE MORE ROUND OF TAKES ... a STOUT quarrel, as a
 * crossbow's bolt is ... So the two lines, which follow the piece's own outline, draw an arrow and not a pill, and the
 * fit holds with NO ring at mid-shaft: measure it"). Look `stout`: the stout piece, hugged, no ring; `stoutfitted`: the
 * same with the ring, for the measure's sake. A trial part of the sheets' own pack (`fx-quarrel-stout`), not of the game.
 * DROPPED by the lead's ruling of Dec 5, 2026, 5:45 AM MT ("the stout one is not plainly better ... nothing of them goes
 * into a pack"): no pack holds these frames, and the two looks fall back to the code arrow. Kept as the record of the sheet.
 */
export const STOUT = 'fx-quarrel-stout/quarrel', STOUT_MASK = 'fx-quarrel-stout/quarrel-mask';
/**
 * Look `arrowed`, A SHEET (the lead's ruling of Dec 5, 2026, 5:45 AM MT: "YES, a sheet first ...: the painted quarrel laid
 * INSIDE the code arrow's own two lines, the grey fill giving way to the paint, the lines keeping the arrow's corners. No
 * take"; the stout takes are dropped, so the piece is the kept slim one). The two lines stand as the code arrow's own
 * corners; inside them the arrow's own dark paint, and over it the painted quarrel at its true size, so that no floor
 * shows between the piece and its lines. `arrowedwide`: the same with the piece laid as broad as the arrow itself (its
 * breadth alone grown; a stretched picture, shown to be judged). Plan: BALANCE-feel.md l.201 ("Both lie outside the
 * missile's own outline").
 */
const isArrowed = (l: QuarrelLook): boolean => l === 'arrowed' || l === 'arrowedwide';

/**
 * WHOSE MISSILE IS WHICH PIECE (src/contracts/world.ts, WorldItem.by, the lead's ct86 of Dec 10, 2026: "on kind
 * `shot` the item says which missile it is ... the id of the data of the body that loosed the missile"): the body's
 * id of the data, as the scene writes it, and the pack's frame its missile is. A body that is not named here
 * looses the quarrel, as every shot did before the word (the Crossbowman's own; for any other shooter a stand-in,
 * said: kit/FAULTS.md, "one thing reads as another").
 * The Fox Plunder-Rider, the Runner of land 1's level 6 (kit card R2, Knife Flick: "three knives fanned between
 * its fingers ... the knives fly"): the painted knife the leg lays before the release (strays.ts, LEG_KNIFE; the
 * kept take 1 of assets-src/fx-knife), so that the knife of the leg is the knife of the lane.
 */
/** The frames of the three missiles of the lead's fx141 (Dec 11, 2026, 10:20 PM MT), each the one piece of its own part (assets-src/fx-thorn, fx-hexbolt, fx-spit: part.json). */
export const THORN = 'fx-thorn/thorn';
export const HEXBOLT = 'fx-hexbolt/hexbolt';
export const SPIT = 'fx-spit/spit';
/** The frames of the four missiles of the lead's fx146 (Dec 12, 2026, 12:29 AM MT), each the one piece of its own part (assets-src/fx-javelin, fx-cinder, fx-wispbolt, fx-chime: part.json). */
export const JAVELIN = 'fx-javelin/javelin';
export const CINDER = 'fx-cinder/cinder';
export const WISPBOLT = 'fx-wispbolt/wispbolt';
export const CHIME = 'fx-chime/chime';
/**
 * Beside the knife, by the lead's fx141 ("YOUR THREE PICKS STAND as working looks under the guard: the thorn take 1
 * (the arrow), the hex bolt take 2 (the shard), the spit take 1 (the bile). Cut and build them"): the Thorn
 * Archer's thorn arrow and the Elder Briar Witch's hex bolt of land 2, the Venom Toad's spit of land 3. WORKING
 * LOOKS, none called finished. Where the pack holds no piece of a body named here its shot stays the arrow
 * (shotPainter), so a name here costs a game without the piece nothing.
 * And by the lead's fx146 ("Your four picks stand as working looks under the guard: the javelin take 2, the icicle
 * spear; the cinder take 1, the coal; the lantern bolt take 1, the flame; the Cantors bolt take 2, the banded
 * lozenge ... Cut them and build them"): the missiles of the regular Skirmishers of Lands 5 to 8
 * (game-plan/ENEMIES-rosters.md l.515, l.627, l.741, l.855; ENEMIES-behaviours.md l.692 to l.695). The Sun-Cult
 * Archer of Land 4 shoots an arrow and is not named: the quarrel's arrow is his.
 */
export const THROWN: Readonly<Record<string, string>> = {
  enemy_la1_fox_plunder_rider: LEG_KNIFE,
  enemy_la2_thorn_archer: THORN,
  enemy_la2_elder_briar_witch: HEXBOLT,
  enemy_la3_venom_toad: SPIT,
  enemy_la5_rime_javelineer: JAVELIN,
  enemy_la6_cinder_acolyte: CINDER,
  enemy_la7_will_o_wisp: WISPBOLT,
  enemy_la8_choir_cantor: CHIME,
  // Reuse the lands' painted missiles for frost splinters and needles, cinder orbs,
  // armillary motes and sceptre rays. The Lantern Courtier fires actual arrows.
  enemy_la5_frost_giant_jarl: JAVELIN,
  enemy_la5_blizzard_caller: JAVELIN,
  enemy_la6_brimstone_warlock: CINDER,
  enemy_la7_armillary_countess: WISPBOLT,
  enemy_la8_arbiter_of_rays: CHIME,
};

/**
 * THE KNIFE'S OWN FIGURE, for the two lines (PICKS K1 to K4; BALANCE-feel.md l.201, "Both lie outside the
 * missile's own outline"). The lines are laid about these parts, as about the arrow's, and the painted knife lies
 * over them at its own size.
 * K1: each part is a stretch of the knife's length and a share of its breadth, tip at 1, MEASURED on the kept
 * piece (assets-src/fx-knife/pieces/knife.png, its painted box 1878 by 366 px, Dec 11, 2026, between 5:08 and 5:11 PM MT): the
 * pommel's ring to 0.115 of the length and 0.71 of the breadth; the grip to 0.38 at 0.59; the guard to 0.425 at
 * 0.98; the blade broad (0.99) to about 0.62, and from there narrowing to its point. The blade's small notch behind
 * its shoulders (0.43 to 0.47, 0.70 broad) is laid as blade: the knife's own dark paint shows in it, a pixel and a
 * half in the wide window. The point is one triangle: the painted blade bellies out of it by at most 0.08 of the
 * breadth a side (under a pixel in the wide window), and the picture lies over the line there.
 * K2: the pieces are laid no longer than the plan's most (l.203, `shot_body_max_len_L`) and as broad as the
 * frame says the knife is; nothing of them is a share of the disk. THE FIT (l.203) then holds for the Runner's
 * disk (kit card R2, `wide_L`, halved) by the knife's own breadth and the two lines; held by
 * tests/world/effects/shot-knife.test.ts on sixteen ways. A ROW FOR THE DAY IT COMES: a thrower of a broader disk
 * than the Runner's would fail it and is measured when such a body is built.
 * K3: one dark iron under the picture (the arrow's head's own): paint of the missile, of no palette of danger,
 * seen only where the picture's outline stands inside these parts.
 * K4: THE KNIFE DOES NOT TURN OVER IN FLIGHT. It flies point first along its way, as the leg lays it before the
 * release (strays.ts) and as the plan's shot does (l.202, "Nothing in the shot pulses or flashes"); the card says
 * "the knives fly" and no more. To undo: a turn by the way flown, in `knifeParts`.
 */
export const KNIFE = {
  steel: 0x565c64,
  /** from, to (shares of the length, the butt at 0, the point at 1), breadth (a share of the knife's own). */
  ring: [0, 0.115, 0.71],
  grip: [0.115, 0.38, 0.59],
  guard: [0.38, 0.425, 0.98],
  blade: [0.425, 0.62, 0.99],
  point: [0.62, 1, 0.99],
} as const;

/** One part of a thrown piece's figure: its shape, its stretch of the length (the butt at 0, the point at 1) and its breadth as a share of the piece's own; `byDisk`: its breadth is the arrow's shaft's instead (QUARREL.shaftWide of the disk's radius), where that is the broader. */
export interface FigurePart { shape: 'box' | 'tri' | 'disc'; from: number; to: number; wide: number; byDisk?: boolean }
/** A thrown piece's figure: the parts the two lines are laid about, the one dark paint under the picture, and how broad the tail begins (a share of the piece's breadth: the breadth of the figure's butt). */
export interface Figure { dark: number; tail: number; parts: readonly FigurePart[] }
/**
 * THE FIGURE OF EVERY THROWN PIECE, by its frame (BALANCE-feel.md l.201, "Both lie outside the missile's own
 * outline"): the knife's as K1 to K4 say, and the three of fx141. PICKS T1 to T5, mine by rule 24 (1):
 * T1: each figure follows the outline the cut MEASURED on the kept piece in twenty stretches of its length
 * (assets-src/<part>/pieces/index.json, `outline`: assets-src/fx-thorn/cut.py); held slice by slice by
 * tests/world/effects/shot-thrown.test.ts. Why: lines laid about the code arrow (the quarrel's figure) would
 * stand off a leaf, a cage of briar and a glob by a third of their breadth and cut through the bile's head.
 * T2, THE THORN: its leaves a box and their taper, its shaft and its point BY THE DISK (the lead's ruling of
 * Dec 5, 2026, 10:07 AM MT, QUARREL.shaftWide: "for every arrowed shot, ONE figure"): the painted shaft is a
 * fifth of the leaves' breadth and no fit holds about it. SAID AS A FAULT: the dark under the picture then shows
 * as a shaft broader than the painted one (kit/FAULTS.md, "does not match the approved picture"; no cure by
 * paint but a stouter thorn, a new take).
 * T3, THE HEX BOLT: tuft, the briar cage at the piece's full breadth, the body, the point one triangle.
 * T4, THE SPIT: the trailing bile two boxes, the glob A ROUND of two radii (its length's half and the piece's
 * breadth), which the lines follow as rounds. THE DISK SITS UNDER THE PIECE'S MIDDLE as the plan says for every
 * missile (l.203), so the glob's head leads the disk by a quarter of the length; the rule of the fit holds by the
 * tail's breadth and the lines there (held on sixteen ways by the test). To undo: an anchor of the glob's own
 * middle in the part.json, and the plan's word first (a missile no longer under its disk's middle).
 * T5, THE PAINT under each picture, MEASURED on the kept piece's own paint (Dec 11, 2026, 10:30 PM MT, alpha over
 * 127): the bolt's and the bile's the mean of the darkest fifth of it; the thorn's the mean of ALL of it, its
 * bark. Why the thorn's is not dark: its shaft is laid broader than painted (T2), and SEEN on the first stills
 * (10:45 PM MT) under the arrow's dark ash (QUARREL.shaft) the whole thorn read as one black bar with the painted
 * shaft lost in it; in its own bark the bar is the thorn's wood and the painted lines show on it. Paint of the
 * missile, of no palette of danger (held by the test for every palette of the marks).
 * THE FOUR OF fx146, PICKS T6 to T10, mine by rule 24 (1); each figure follows the outline its cut MEASURED (T1),
 * each share is of the piece's breadth with its clear margin, and each paint is the mean of the darkest fifth of
 * the kept piece's own paint (T5's measure, Dec 12, 2026, 12:37 AM MT):
 * T6, THE JAVELIN: the tuft of fur a box at the piece's breadth and its neck, the haft a box, the head of ice its
 * shoulder and one triangle to the point. No part is by the disk: the haft is two thirds of the breadth and the
 * fit holds by it and the lines (held on sixteen ways by the test).
 * T7, THE CINDER: the flame behind the coal three boxes that widen toward it, the coal A ROUND of two radii as
 * the spit's glob is (T4), under the piece's leading half; the disk sits under the piece's middle (l.203).
 * T8, THE LANTERN BOLT: the two tatters a box and the flame's broad root a box at the piece's breadth, its body
 * a box, its tip one triangle.
 * T9, THE CANTOR'S BOLT: ONE ROUND of two radii, the piece's half length and the lozenge's half breadth, and its
 * middle band of bronze a box, the one place the piece is at its full breadth. Why a round and no steps of boxes:
 * the lozenge narrows evenly to both ends, and lines laid about steps would stand round it as a stair where it
 * is smooth; the round stands off its two points by less than a third of its half breadth.
 * T10, THE TAIL begins as broad as each piece's own butt as MEASURED in the first stretch of its outline (the
 * tuft, the flame's thin end, the tatters, the lozenge's end), never broader than the figure's butt.
 */
export const FIGURES: Readonly<Record<string, Figure>> = {
  [LEG_KNIFE]: {
    dark: KNIFE.steel, tail: 1,
    parts: ([['box', KNIFE.ring], ['box', KNIFE.grip], ['box', KNIFE.guard], ['box', KNIFE.blade], ['tri', KNIFE.point]] as const).map(([shape, p]) => ({ shape, from: p[0], to: p[1], wide: p[2] })),
  },
  [THORN]: {
    dark: 0x6a4220, tail: 1,
    parts: [
      { shape: 'box', from: 0, to: 0.2, wide: 1 },
      { shape: 'tri', from: 0.2, to: 0.35, wide: 0.9 },
      { shape: 'box', from: 0.2, to: 0.8, wide: 0.24, byDisk: true },
      { shape: 'tri', from: 0.8, to: 1, wide: 0.55, byDisk: true },
    ],
  },
  [HEXBOLT]: {
    dark: 0x23140a, tail: 0.55,
    parts: [
      { shape: 'box', from: 0, to: 0.15, wide: 0.55 },
      { shape: 'box', from: 0.15, to: 0.3, wide: 0.8 },
      { shape: 'box', from: 0.3, to: 0.4, wide: 1 },
      { shape: 'box', from: 0.4, to: 0.6, wide: 0.68 },
      { shape: 'tri', from: 0.6, to: 1, wide: 0.68 },
    ],
  },
  [SPIT]: {
    dark: 0x2e2502, tail: 0.38,
    parts: [
      { shape: 'box', from: 0, to: 0.25, wide: 0.38 },
      { shape: 'box', from: 0.25, to: 0.55, wide: 0.5 },
      { shape: 'disc', from: 0.5, to: 1, wide: 1 },
    ],
  },
  [JAVELIN]: {
    dark: 0x1a110a, tail: 0.7,
    parts: [
      { shape: 'box', from: 0, to: 0.25, wide: 0.96 },
      { shape: 'box', from: 0.25, to: 0.3, wide: 0.76 },
      { shape: 'box', from: 0.3, to: 0.55, wide: 0.67 },
      { shape: 'box', from: 0.55, to: 0.65, wide: 0.84 },
      { shape: 'tri', from: 0.65, to: 1, wide: 0.84 },
    ],
  },
  [CINDER]: {
    dark: 0x1b0a02, tail: 0.3,
    parts: [
      { shape: 'box', from: 0, to: 0.2, wide: 0.38 },
      { shape: 'box', from: 0.2, to: 0.4, wide: 0.55 },
      { shape: 'box', from: 0.4, to: 0.6, wide: 0.76 },
      { shape: 'disc', from: 0.55, to: 1, wide: 0.97 },
    ],
  },
  [WISPBOLT]: {
    dark: 0x121520, tail: 0.6,
    parts: [
      { shape: 'box', from: 0, to: 0.1, wide: 0.8 },
      { shape: 'box', from: 0.1, to: 0.4, wide: 0.96 },
      { shape: 'box', from: 0.4, to: 0.65, wide: 0.84 },
      { shape: 'tri', from: 0.65, to: 1, wide: 0.7 },
    ],
  },
  [CHIME]: {
    dark: 0x1c1518, tail: 0.3,
    parts: [
      { shape: 'disc', from: 0, to: 1, wide: 0.86 },
      { shape: 'box', from: 0.45, to: 0.55, wide: 0.96 },
    ],
  },
};
const isStout = (l: QuarrelLook): boolean => l === 'stout' || l === 'stoutfitted';

function clamp01(v: number): number { return v < 0 ? 0 : v > 1 ? 1 : v; }
/** Ease out and in, even at both ends: no jump of the height at the bow and none where the flight settles. */
function ease(t: number): number { const c = clamp01(t); return c * c * (3 - 2 * c); }

interface Part { shape: WorldShape; at: number; long: number; wide: number; colour: number }

/** One part of the missile on its axis: `at` its middle along the axis from the missile's middle, in L. */
function lay(sink: WorldSink, p: Part, mx: number, my: number, cos: number, sin: number, rot: number, colour: number, alpha: number, grow: number, copies: number): void {
  const x = mx + cos * p.at, y = my + sin * p.at;
  if (!(grow > 0)) { sink.add(p.shape, x, y, p.long, p.wide, rot, colour, alpha); return; }
  if (p.shape === 'box') { sink.add('box', x, y, p.long + 2 * grow, p.wide + 2 * grow, rot, colour, alpha); return; }
  // a round's two sizes are its radii (FIGURES, T4): its line is the round grown by the line's breadth
  if (p.shape === 'disc') { sink.add('disc', x, y, p.long + grow, p.wide + grow, rot, colour, alpha); return; }
  for (let i = 0; i < copies; i++) {
    const a = (i / copies) * TURN;
    sink.add(p.shape, x + Math.cos(a) * grow, y + Math.sin(a) * grow, p.long, p.wide, rot, colour, alpha);
  }
}

/**
 * Where the missile's middle is drawn for a shot whose ground point is (x, y): over it by the height, and
 * before it along its own way by what is left of the bow's length, both eased over the first `shot_settle_L`
 * of the flight.
 */
export function drawnAt(x: number, y: number, facts: QuarrelFacts): { x: number; y: number; height: number; lead: number; side: number } {
  const flight = settingNumber('shot_flight_height_L');
  const settle = settingNumber('shot_settle_L');
  const e = settle > 0 ? ease(facts.travelled / settle) : 1;
  const m = facts.muzzle;
  const height = m ? m.up + (flight - m.up) * e : flight;
  // what is left of the bow's own length, along the shot's way: never across it (`side` is 0 and is said, for the sheet's measure)
  const lead = m ? m.forward * (1 - e) : 0;
  return { x: x + Math.cos(facts.way) * lead, y: y + Math.sin(facts.way) * lead - height, height, lead, side: 0 };
}

/** THE SHADOW of a shot, on its ground point: what can hit, side to side (BALANCE-feel.md l.200). */
function layShadow(item: WorldItem, sink: WorldSink): void {
  const r = item.size;
  const es = edgeAndShadow();
  const sw = r * settingNumber('shot_shadow_w_share'), sh = r * settingNumber('shot_shadow_h_share');
  const feather = settingNumber('shot_shadow_feather_L');
  const each = 1 - Math.pow(1 - clamp01(settingNumber('shot_shadow_alpha')), 1 / QUARREL.shadowDiscs);
  for (let i = 0; i < QUARREL.shadowDiscs; i++) {
    const g = feather * (0.5 - i / (QUARREL.shadowDiscs - 1));
    sink.add('disc', item.x, item.y, Math.max(0, sw + g), Math.max(0, sh + g), 0, es.shadowRgb, each);
  }
}

/** The two lines' widths in L for this picture: by whole device pixels where the sink says one (the rulings in `quarrelPainter`). */
function lineWidths(sink: WorldSink, highlight: boolean): { bright: number; dark: number } {
  const px = sink.pixelL && sink.pixelL > 0 ? sink.pixelL : 0;
  const whole = (l: number, least: number): number => (px > 0 ? Math.max(least, Math.round(l / px)) * px : l);
  const plainDark = whole(settingNumber('shot_rim_dark_L'), 2);
  const bright = px > 0 ? Math.max(whole(settingNumber('shot_rim_bright_L'), 1), plainDark) : settingNumber('shot_rim_bright_L');
  return { bright, dark: whole(settingNumber('shot_rim_dark_L') * (highlight ? 2 : 1), 2) };
}

/**
 * THE TAIL ALONG A BOLT'S LINE (QUARREL.tailTurnMost). The same pieces as the straight tail, each as broad and
 * as faint as there, laid on the line back from where the tail begins: the nock's place on the line, `len / 2`
 * behind the head; or, while the missile stands across a joint (the scene turns it to its new piece's way at
 * once, about its middle: its nock is then off the line it flew), that joint, which lies on the missile's own
 * axis. `ox`, `oy`: from a place of the line on the ground to where it is drawn (the missile's lift).
 * A joint the tail lies across is turned by one `sector` about the bend's inner corner, of the breadth and the
 * paint of the tail's piece that holds the joint; the straight parts each side end on its two sides. While the
 * tail's FIRST stretch is shorter than the turn takes, the round part stands whole and the straight part before
 * it is not laid: the round then reaches past the tail's beginning by less than the turn takes, under the
 * missile's back half. At the tail's far end a joint is turned only while the whole turn lies inside the reach.
 */
function bentTail(sink: WorldSink, line: BoltLine, flown: number, ox: number, oy: number, len: number, wide: number, tailLen: number, tailA: number, colour: number): void {
  const pieces = QUARREL.tailPieces, each = tailLen / pieces, last = line.long.length - 1;
  let start = flown - len / 2;
  for (let k = 1; k <= last; k++) if (line.from[k]! < flown && line.from[k]! > start) start = line.from[k]!;
  const end = start - tailLen;
  const wideOf = (i: number): number => wide * (1 - (1 - QUARREL.tailEndWide) * ((i + 0.5) / pieces));
  const paintOf = (i: number): number => tailA * (1 - (i + 0.5) / pieces);
  // the joints the tail lies across: the bend, the tail's piece that holds the joint, and what the turn takes of each side
  const bend: number[] = [], holds: number[] = [], pull: number[] = [];
  for (let k = 0; k <= last; k++) {
    bend.push(0); holds.push(-1); pull.push(0);
    if (k === 0 || !(line.from[k]! <= start && line.from[k]! > end)) continue;
    const b = Math.atan2(Math.sin(line.way[k]! - line.way[k - 1]!), Math.cos(line.way[k]! - line.way[k - 1]!));
    if (b === 0 || Math.abs(b) > QUARREL.tailTurnMost) continue;
    const most = wide * Math.tan(Math.abs(b) / 2);
    if (line.long[k - 1]! < most || line.long[k]! < most) continue;
    const i = Math.min(pieces - 1, Math.floor((start - line.from[k]!) / each));
    const takes = (wideOf(i) / 2) * Math.tan(Math.abs(b) / 2);
    // a joint so near the tail's far end that the turn would reach past it is not turned: no paint beyond the plan's length
    if (line.from[k]! - takes < end) continue;
    bend[k] = b; holds[k] = i; pull[k] = takes;
  }
  for (let i = 0; i < pieces; i++) {
    const hi = start - each * i, lo = hi - each;
    for (let k = last; k >= 0; k--) {
      const a = Math.max(lo, k === 0 ? Number.NEGATIVE_INFINITY : line.from[k]! + pull[k]!);
      const b = Math.min(hi, k === last ? Number.POSITIVE_INFINITY : line.from[k + 1]! - pull[k + 1]!);
      if (!(b > a)) continue;
      const d = (a + b) / 2 - line.from[k]!;
      sink.add('box', line.x[k]! + Math.cos(line.way[k]!) * d + ox, line.y[k]! + Math.sin(line.way[k]!) * d + oy, b - a, wideOf(i), line.way[k]!, colour, paintOf(i));
    }
    for (let k = 1; k <= last; k++) {
      if (holds[k] !== i) continue;
      // the inner corner: beside the joint toward the inside of the bend, on the line that halves it
      const side = Math.sign(bend[k]!), w = wideOf(i);
      const nx = -side * (Math.sin(line.way[k - 1]!) + Math.sin(line.way[k]!)), ny = side * (Math.cos(line.way[k - 1]!) + Math.cos(line.way[k]!));
      const reach = w / 2 / (2 * Math.cos(bend[k]! / 2) ** 2);
      sink.add('sector', line.x[k]! + nx * reach + ox, line.y[k]! + ny * reach + oy, w, w, Math.atan2(-ny, -nx), colour, paintOf(i), Math.abs(bend[k]!) / 2, 0);
    }
  }
}

/**
 * The quarrel in flight over a shot's item (the kind `shot`: x, y the head's ground point, size the disk's
 * radius). `facts`: what the item does not say; null for an item: nothing is laid for it.
 */
/**
 * THE TAIL of a shot (BALANCE-feel.md l.202), under its lines: from the missile's back end back, never behind the
 * place it left; `len` the missile's length, `wide` its breadth at its start. Along the line of a bolt of several
 * pieces where the facts carry one (bentTail), else straight behind the missile.
 */
function layTail(item: WorldItem, sink: WorldSink, f: QuarrelFacts, at: { x: number; y: number }, len: number, wide: number, colour: number): void {
  const tailLen = Math.min(settingNumber('shot_tail_len_L'), Math.max(0, f.travelled));
  const tailA = clamp01(settingNumber('shot_tail_alpha'));
  if (!(tailLen > 0) || !(tailA > 0)) return;
  if (f.line) { bentTail(sink, f.line, f.travelled, at.x - item.x, at.y - item.y, len, wide, tailLen, tailA, colour); return; }
  const cos = Math.cos(f.way), sin = Math.sin(f.way);
  const piece = tailLen / QUARREL.tailPieces;
  for (let i = 0; i < QUARREL.tailPieces; i++) {
    const mid = (i + 0.5) / QUARREL.tailPieces;
    const d = len / 2 + piece * (i + 0.5);
    sink.add('box', at.x - cos * d, at.y - sin * d, piece, wide * (1 - (1 - QUARREL.tailEndWide) * mid), f.way, colour, tailA * (1 - mid));
  }
}

export function quarrelPainter(facts: (item: WorldItem) => QuarrelFacts | null, book?: FrameBook, look: () => QuarrelLook = () => 'fitted'): WorldPainter {
  return (item, sink): void => {
    const f = facts(item);
    const r = item.size;
    if (!f || !(r > 0)) return;
    const n = paintNumbers(sink.highlightAttacks, sink.markPalette);
    layShadow(item, sink);
    // THE MISSILE, lifted
    const at = drawnAt(item.x, item.y, f);
    const cos = Math.cos(f.way), sin = Math.sin(f.way);
    const len = settingNumber('shot_body_max_len_L') * QUARREL.len;
    const headLen = len * QUARREL.headLen, vaneLen = len * QUARREL.vaneLen;
    // THE PAINTED QUARREL (the lead's ruling A of Dec 5, 2026, 4:27 AM MT: "the missile is PAINTED and the code lays two
    // lines and a tail round it"): the piece of assets-src/fx-quarrel where the book holds it and its outline; the
    // code's own arrow below stands in only where it does not.
    const PIECE = isStout(look()) ? STOUT : PAINTED, PIECE_MASK = isStout(look()) ? STOUT_MASK : MASK;
    const painted = look() !== 'code' && book ? book(PIECE) : null, mask = painted && book ? book(PIECE_MASK) : null;
    // Both bow and crossbow points lead the disk. Stop the painted point
    // against cover without moving the damage shadow.
    if (item.lineEnd && (item.by === 'enemy_la4_sun_cult_archer' ||
        (item.state === 'singleBolt' && item.by === 'enemy_la1_brigand_crossbowman'))) {
      const room = (item.lineEnd.x - item.x) * cos + (item.lineEnd.y - item.y) * sin;
      const tip = painted ? painted.wL * (1 - (painted.ax ?? .5)) : len / 2;
      const back = Math.max(0, at.lead + tip - room);
      at.x -= cos * back;
      at.y -= sin * back;
    }
    const arrowed = isArrowed(look()) && !!painted;
    const wide = painted && mask && !arrowed ? painted.hL : r * Math.max(QUARREL.headWide, QUARREL.vaneWide);
    const parts: Part[] = [
      { shape: 'box', at: -headLen / 2, long: len - headLen, wide: r * QUARREL.shaftWide, colour: QUARREL.shaft },
      { shape: 'tri', at: -len / 2 + vaneLen / 2, long: vaneLen, wide: r * QUARREL.vaneWide, colour: QUARREL.vane },
      { shape: 'tri', at: len / 2 - headLen / 2, long: headLen, wide: r * QUARREL.headWide, colour: QUARREL.head },
    ];
    // the tail first, under the lines: from the nock back, never behind the bow it left
    layTail(item, sink, f, at, len, wide, n.palette.core);
    // the two lines, by a whole number of device pixels where the sink says one: the dark never under two
    // THE LEAD'S RULING C (the same mail): "the bright line one pixel wider on the iPad and the phones; it departs
    // from shot_rim_bright_L by that pixel in three windows". As a rule with no figure typed: the bright line is never
    // fewer whole pixels than the PLAIN dark rim (not the doubled one of `highlight_enemy_attacks`). MEASURED on the
    // sheet of Dec 5: 2 and 2 px in the wide window (unmoved), 3 over 2 in the other three (there the bright becomes 3).
    const px = sink.pixelL && sink.pixelL > 0 ? sink.pixelL : 0;
    const { bright, dark } = lineWidths(sink, n.highlight);
    if (painted && mask && !arrowed) {
      // the quarrel's own outline, tinted, pushed out evenly round a turn: a line that hugs the painted missile
      const hug = (colour: number, grow: number): void => {
        for (let i = 0; i < QUARREL.maskCopies; i++) {
          const a = (i / QUARREL.maskCopies) * TURN;
          sink.picture(PIECE_MASK, at.x + Math.cos(a) * grow, at.y + Math.sin(a) * grow, mask.wL, mask.hL, f.way, colour, 1, mask.ax, mask.ay);
        }
      };
      // THE FIT (l.203 "every point of [the disk] lies within `shot_fit_tolerance_L` of a drawn pixel of the shot
      // (missile or lines)"): the painted quarrel is slim, so its hugging lines leave the disk's sides bare. Under the
      // look `fitted` the same two lines also stand as a ring about the missile's middle, the least ring that carries
      // the fit: its outer edge `shot_fit_tolerance_L` inside the disk's.
      // MEASURED on the stills of Dec 5, 4:48 AM MT with the edge at exactly that place: the disk's farthest pixel read 3.0
      // to 4.0 px from paint in the wide window where 3.2 are allowed (a still is read by its pixels' middles: half a
      // pixel is lost at each end). So the ring's outer edge stands one whole device pixel farther out than the rule's
      // least: the fit then holds on the drawn picture and not only in the sums.
      const ringOut = r - settingNumber('shot_fit_tolerance_L') + (px > 0 ? px : 0);
      const ring = (look() === 'fitted' || look() === 'stoutfitted') && ringOut > bright + dark;
      if (ring) sink.add('annulus', at.x, at.y, ringOut, ringOut, 0, n.palette.rim, 1, (ringOut - dark) / ringOut);
      hug(n.palette.rim, bright + dark);
      if (ring) sink.add('annulus', at.x, at.y, ringOut - dark, ringOut - dark, 0, n.palette.bright, 1, (ringOut - dark - bright) / (ringOut - dark));
      hug(n.palette.bright, bright);
      sink.picture(PIECE, at.x, at.y, painted.wL, painted.hL, f.way, WHITE, 1, painted.ax, painted.ay);
      return;
    }
    for (const p of parts) lay(sink, p, at.x, at.y, cos, sin, f.way, n.palette.rim, 1, bright + dark, QUARREL.rimCopies);
    for (const p of parts) lay(sink, p, at.x, at.y, cos, sin, f.way, n.palette.bright, 1, bright, QUARREL.rimCopies);
    for (const p of parts) lay(sink, p, at.x, at.y, cos, sin, f.way, p.colour, 1, 0, 0);
    if (arrowed && painted) sink.picture(PIECE, at.x, at.y, painted.wL, look() === 'arrowedwide' ? wide : painted.hL, f.way, WHITE, 1, painted.ax, painted.ay);
    if (item.by === 'enemy_la7_lantern_courtier' && (item.card === 'M1' || item.card === 'M2' || item.card === 'M4')) {
      // Carry the nocked wisp on the actual arrow, never on its trail.
      const flame = arrowed && book?.(WISPBOLT);
      if (flame) {
        // The painted flame occupies the front half of the cut. Lay its
        // dark feathers back along the shaft, inside the existing lines.
        const width = 2 * headLen, offset = (len - width) / 2;
        sink.picture(WISPBOLT, at.x + cos * offset, at.y + sin * offset,
          width, Math.min(r * QUARREL.shaftWide, width * flame.hL / flame.wL), f.way, WHITE, 1, .5, .5);
        return;
      }
      const head = (len - headLen) / 2;
      const x = at.x + head * cos, y = at.y + head * sin;
      sink.add('diamond', x, y, headLen, r * .84, f.way, 0xffb339, 1);
      sink.add('diamond', x, y, headLen * .62, r * .46, f.way, 0xffffd6, 1);
    }
    if (item.by === 'enemy_la4_jackal_sun_archer' && (item.card === 'M1' || item.card === 'M4')) {
      // Fire inside the existing head and shaft, not a longer hit or a second trail.
      const head = (len - headLen) / 2;
      const x = at.x + head * cos, y = at.y + head * sin;
      sink.add('tri', x, y, headLen, r * QUARREL.headWide, f.way, 0xed7619, 1);
      sink.add('tri', x - cos * headLen * .18, y - sin * headLen * .18,
        headLen * .96, r * .72, f.way + Math.PI, 0xffd048, 1);
      sink.add('disc', x - cos * headLen * .14, y - sin * headLen * .14,
        headLen * .31, r * .21, f.way, 0xfff5bf, 1);
    }
  };
}

/**
 * The sight's glint: laid for the sight at (x, y) of the picture (the body's painter hands the sight's own place
 * over the bowman's ground point), `share` of W3 gone (under 0 or over 1: nothing), `r` the radius of the disk of
 * his shot. It stands over that place, never on it (GLINT, G5).
 */
export function sightGlint(sink: WorldSink, x: number, y: number, share: number, r: number): void {
  if (!(share >= 0) || share > 1 || !(r > 0)) return;
  const open = GLINT.openOver > 0 ? ease(share / GLINT.openOver) : 1;
  if (!(open > 0)) return;
  const es = edgeAndShadow();
  const g = es.darkInsideL + es.darkOutsideL;
  if (GLINT.look === 'none') return;
  if (GLINT.look === 'perched') {
    // G5: the heart straight up the picture from the sight; the arm across whole, the arm up whole, the arm down cut at the heart's lower edge
    const whole = r * GLINT.heart * GLINT.size, cy = y - (r * GLINT.lift + g + whole);
    // the arms as thick as the first star's own: the picture is drawn without softened edges, and a thinner arm would starve to nothing short of its tip
    const arm = r * GLINT.arm * GLINT.size * open, thin = r * GLINT.arm * GLINT.thin * open, heart = whole * open;
    const tall = arm + heart, my = cy - (arm - heart) / 2;
    // 'diamond' is 0.72 of its scale wide and 1 tall (src/scenes/level/shapes.ts): its long way is its y
    sink.add('diamond', x, cy, thin + 2 * g, 2 * arm + 2 * g, TURN / 4, es.darkRgb, GLINT.edgeAlpha);
    sink.add('diamond', x, my, thin + 2 * g, tall + 2 * g, 0, es.darkRgb, GLINT.edgeAlpha);
    sink.add('disc', x, cy, heart + g, heart + g, 0, es.darkRgb, GLINT.edgeAlpha);
    sink.add('diamond', x, cy, thin, 2 * arm, TURN / 4, GLINT.colour, 1);
    sink.add('diamond', x, my, thin, tall, 0, GLINT.colour, 1);
    sink.add('disc', x, cy, heart, heart, 0, GLINT.colour, 1);
    return;
  }
  const arm = r * GLINT.arm * open, thin = arm * GLINT.thin, heart = r * GLINT.heart * open;
  // 'diamond' is 0.72 of its scale wide and 1 tall (src/scenes/level/shapes.ts): its long way is its y
  sink.add('diamond', x, y, thin + 2 * g, 2 * arm + 2 * g, 0, es.darkRgb, GLINT.edgeAlpha);
  sink.add('diamond', x, y, thin + 2 * g, 2 * arm + 2 * g, TURN / 4, es.darkRgb, GLINT.edgeAlpha);
  sink.add('disc', x, y, heart + g, heart + g, 0, es.darkRgb, GLINT.edgeAlpha);
  sink.add('diamond', x, y, thin, 2 * arm, 0, GLINT.colour, 1);
  sink.add('diamond', x, y, thin, 2 * arm, TURN / 4, GLINT.colour, 1);
  sink.add('disc', x, y, heart, heart, 0, GLINT.colour, 1);
}

// ---------------------------------------------------------------------------------------------------
// IN THE GAME: the painter of the kind `shot` (index.ts).

/**
 * The facts of a shot read from the scene's item ALONE (src/contracts/world.ts, the kind `shot`: `from` the
 * bow's mouth, `flown` the length of the way behind its head, and with them `angle` the missile's way, also
 * where it stands for a tick; src/scenes/level/model.ts fills the three from its own memory of the flight).
 * Null: a shot whose way cannot be told. The painter keeps nothing between two pictures: the memory it had of
 * a shot's way and of the place it was first seen (PICKS S1 and S2 of the first build) went when the scene's
 * item came to say both.
 *
 * PICK S1 (BALANCE-feel.md l.202 "behind the missile"): where the scene has seen the missile, its way is
 * the scene's word and its tail is never longer than the way it has flown. On an item the scene has seen at
 * no tick (neither `from` nor `flown`: a state shown by hand) the way is the line from the place it was to
 * its head and the tail is whole; where those two places meet as well, no way is told and the shot is drawn
 * round (`roundShot`).
 * Without a measured muzzle the shot starts at flight height over its ground point.
 * WHICH missile it is the item says since the contract's
 * ct86 (WorldItem.by): use the shooter's painted piece where the pack holds it (THROWN, FIGURES,
 * thrownShot). Unlisted shooters and missing pieces keep the arrow.
 */
export function shotFacts(item: WorldItem): QuarrelFacts | null {
  if (item.from !== undefined && item.flown !== undefined) {
    // Keep Single Bolt starts at the feet in the simulation. Project the
    // painted S1 stock (body-la1-brigand-crossbowman/release.json) along
    // the locked ray, leaving the shadow on the swept disc.
    if (item.by === 'enemy_la1_brigand_crossbowman' && item.state === 'singleBolt')
      return { travelled: item.flown, way: item.angle, muzzle: { forward: .3604, up: .3753 } };
    // EN16-4 S1: the bronze bow socket is at (172, 68) on the 192 × 186
    // cut. Include boltBendLA4's initial reach and lift before turning
    // the release along the locked ray. The shadow stays at the feet.
    if (item.by === 'enemy_la4_sun_cult_archer' && item.state === 'singleBolt')
      return { travelled: item.flown, way: item.angle, muzzle: {
        forward: .805161 * (76 / 192 + .045), up: .8346 * (118 / 186 + .018),
      } };
    // Cinder Acolyte S1: the open palm at (165, 76) on the 175 × 192
    // release cut, including boltBendLA6's first reach and lift.
    if (item.by === 'enemy_la6_cinder_acolyte' && item.state === 'singleBolt')
      return { travelled: item.flown, way: item.angle, muzzle: {
        forward: .7109375 * (77.5 / 175 + .072), up: .8346 * (116 / 192 + .018),
      } };
    // Cinder Bead: the strike rail ends at (253,61) on the 320x268
    // Arbalester cut. The first disk is one bolt radius beyond his hurt
    // circle on the locked ray. Only lift the bolt, not its shadow.
    if (item.by === 'enemy_la6_ruin_arbalester' && item.card === 'M2') {
      const offset = settingNumber('enemy_boss_hurt_radius_L') + item.size;
      return { travelled: item.flown, way: item.angle, muzzle: {
        forward: 0, up: 1.75 * (268 - 61) / 268 + Math.sin(item.angle) * offset,
      } };
    }
    // Sun-Fan S1: the horn bow's grip is 1 L above the feet and .30 L
    // beyond the first swept centre. Settle onto each ray, not the rider.
    if (item.by === 'enemy_la4_jackal_sun_archer' && item.card === 'M1')
      return { travelled: item.flown, way: item.angle, muzzle: { forward: .30, up: 1 } };
    // The reflected pair leaves a floor mark, not the raised bow.
    if (item.by === 'enemy_la5_frostbow_draugr' && item.look === 'capsule.Graze')
      return { travelled: item.flown, way: item.angle, muzzle: { forward: 0, up: 0 } };
    // The first swept disc is inset one radius from the gold lip. Start
    // the painted bolt on the flare and ease up without moving its shadow.
    if (item.mirrorLaunch) return {
      travelled: item.flown, way: item.angle, muzzle: { forward: -item.size, up: 0 },
    };
    // PICK S4: the list is this shot's line only where the head stands on it at the length the scene says, within
    // the collision disk's own radius; else (a list of another thing, a length counted otherwise) the tail is straight.
    const line = boltLine(item);
    const head = line ? lineAt(line, item.flown) : null;
    if (line && head && Math.hypot(head.x - item.x, head.y - item.y) <= item.size) return { travelled: item.flown, way: item.angle, line };
    return { travelled: item.flown, way: item.angle };
  }
  const dx = item.x - item.x2, dy = item.y - item.y2;
  if (dx === 0 && dy === 0) return null;
  return { travelled: Number.POSITIVE_INFINITY, way: Math.atan2(dy, dx) };
}

/**
 * A shot whose way is not told yet (PICK S1): its shadow, and at the flight height the collision disk itself as
 * the missile's dark iron with the two lines as its edge, so the rule of the fit holds by itself (l.203).
 */
export function roundShot(item: WorldItem, sink: WorldSink): void {
  const r = item.size;
  if (!(r > 0)) return;
  const n = paintNumbers(sink.highlightAttacks, sink.markPalette);
  layShadow(item, sink);
  const y = item.y - settingNumber('shot_flight_height_L');
  const { bright, dark } = lineWidths(sink, n.highlight);
  sink.add('disc', item.x, y, r, r, 0, n.palette.rim, 1);
  sink.add('disc', item.x, y, Math.max(0, r - dark), Math.max(0, r - dark), 0, n.palette.bright, 1);
  sink.add('disc', item.x, y, Math.max(0, r - dark - bright), Math.max(0, r - dark - bright), 0, QUARREL.head, 1);
}

/**
 * THE GAME'S PAINTER OF AN ENEMY'S SHOT (the lead's ruling of Dec 5, 2026, 6:15 AM MT: "YES, build arrowed.
 * Why: it reads as an arrow where fitted reads as a pill; it keeps the paint inside the two lines and free of
 * danger colour; the fit and the gauge pass in the four windows"): the look `arrowed` of `quarrelPainter`,
 * the code arrow's own two lines and tail with the painted quarrel inside them where the pack holds the piece
 * (`fx-quarrel/quarrel`), the arrow's own dark paint alone where it does not. It reads the item and the
 * sink and keeps nothing between two pictures (`facts` below is set and read within one call).
 */
export function shotPainter(book?: FrameBook): WorldPainter {
  let facts: QuarrelFacts | null = null;
  const arrow = quarrelPainter(() => facts, book, () => 'arrowed');
  const flight = { drawnAt, layShadow, layTail, lineWidths, heldBack };
  const missiles = { THORN, SPIT, JAVELIN, LEG_KNIFE, CHIME, CINDER };
  return (item, sink): void => {
    if (item.card === SHATTER_CARD && item.form === 'live') return shatterShards(item, sink);
    facts = shotFacts(item);
    if (iceFlight(item, sink, facts, flight) || triOrb(item, sink, facts, flight) ||
        armillaryFlight(item, sink, facts, flight)) return;
    if (solarOrb(item, sink, facts, flight)) return;
    if (!facts) { roundShot(item, sink); return; }
    if (bossFlight(item, sink, facts, flight)) return;
    // WHOSE MISSILE (THROWN): the piece of the body the scene names in `by`, where the pack holds it; else the arrow
    const name = bossPiece(item, missiles) ?? marksmanFlight(item, missiles) ?? thrownBy(item);
    const piece = name !== null && book ? book(name) : null;
    if (name !== null && piece && FIGURES[name]) thrownShot(item, sink, facts, name, piece, FIGURES[name]!);
    else arrow(item, sink);
  };
}

/** The frame of the missile the item's shooter throws (THROWN), or null: no word `by` on the item, or a body that is not named there. */
export function thrownBy(item: WorldItem): string | null {
  const by = item.by;
  return typeof by === 'string' && Object.prototype.hasOwnProperty.call(THROWN, by) ? THROWN[by]! : null;
}

/**
 * A thrown piece's figure about its middle (FIGURES; the knife's K1 and K2): each part by its stretch of the
 * length `len` and its share of the breadth `wide`; a part `byDisk` is as broad as the arrow's shaft for a disk of
 * radius `r` where that is the broader; a round by its two radii.
 */
function figureParts(fig: Figure, len: number, wide: number, r: number): Part[] {
  return fig.parts.map((p) => {
    const across = p.byDisk ? Math.max(p.wide * wide, r * QUARREL.shaftWide) : p.wide * wide;
    const at = ((p.from + p.to) / 2 - 1 / 2) * len, long = (p.to - p.from) * len;
    return p.shape === 'disc' ? { shape: 'disc' as WorldShape, at, long: long / 2, wide: across / 2, colour: fig.dark } : { shape: p.shape as WorldShape, at, long, wide: across, colour: fig.dark };
  });
}

/**
 * A THROWN KNIFE IN ITS LANE (THROWN, KNIFE): a shot as the plan lays every shot (BALANCE-feel.md l.196 to l.207),
 * with the knife in the arrow's place. Its shadow on the ground point; lifted by the flight height, turned along
 * its way; the tail from its butt back, as broad as the knife; the two lines about the knife's own figure, the
 * dark rim under the bright line, by whole device pixels as about the arrow (lineWidths); the figure's dark iron;
 * and over all the painted knife at the size its frame says, untinted: the piece and the size the leg lays on
 * the tick before the release (strays.ts, flickLeg), so the knife is one knife from the fingers to the wall.
 * ITS WAY IS NOT ONE: the leg carries it from the hand to the lanes' locked root along the leg's own way, and on
 * the release it lies along its lane; where the Fox has ridden on through the tell the two ways stand far apart
 * and the knife turns in one tick (SEEN Dec 11, 2026, between 5:23 PM and 5:28 PM MT, on the first flick of the dev page's ride of the
 * Fox's level, ticks 14526 and 14527: assets-src/fx-knife/proof/). Left as built: the root is the rules'
 * (src/sim/boss/runner.ts, startFlick: "the knives leave the locked root and not the place the Fox has run to").
 * It reads the item, the facts and the sink and keeps nothing.
 */
export function knifeShot(item: WorldItem, sink: WorldSink, f: QuarrelFacts, name: string, piece: { wL: number; hL: number; ax?: number; ay?: number }): void {
  thrownShot(item, sink, f, name, piece, FIGURES[LEG_KNIFE]!);
}

/**
 * ANY THROWN PIECE IN ITS LANE (THROWN, FIGURES): what `knifeShot` says of the knife, for the figure handed in.
 * The tail begins as broad as the figure's butt (`tail`; BALANCE-feel.md l.202, "as wide as the missile at its
 * start"). It reads the item, the facts and the sink and keeps nothing.
 */
export function thrownShot(item: WorldItem, sink: WorldSink, f: QuarrelFacts, name: string, piece: { wL: number; hL: number; ax?: number; ay?: number }, fig: Figure): void {
  const r = item.size;
  if (!(r > 0)) return;
  const n = paintNumbers(sink.highlightAttacks, sink.markPalette);
  layShadow(item, sink);
  const at0 = drawnAt(item.x, item.y, f);
  const cos = Math.cos(f.way), sin = Math.sin(f.way);
  const len = Math.min(piece.wL, settingNumber('shot_body_max_len_L'));
  const parts = figureParts(fig, len, piece.hL, r);
  // HELD AT ITS LINE'S END (the keeper's row O2569; the scene's word `lineEnd`, row O3844, the lead's scene250 of Dec 13, 2026, 5:52 PM MT).
  // PICK (game-plan/BALANCE-feel.md l.203 lays the disk under the missile's middle, "so its tip leads the disk by `0.14 L` at most", and is
  // silent on a missile whose printed line ends before its tip; the contract's word, WorldItem.lineEnd: "By it a painter may end the missile's picture where the
  // told line ends"): the piece is drawn back along its way, whole, so that its foremost painted place stands on the end of its line and no
  // farther; the shadow stays on the ground point (l.198 "The shadow marks the ground point"; l.200 "the shadow is what can hit"). What it
  // costs: over the last stretch of a line the disk leads the piece's middle by as much, and the fit of l.203 is not held there. A working
  // look. To undo: `back` is 0.
  const back = heldBack(item, at0, cos, sin, Math.max(len / 2, piece.wL * (1 - (piece.ax ?? 0.5))));
  const at = back > 0 ? { x: at0.x - cos * back, y: at0.y - sin * back } : at0;
  layTail(item, sink, back > 0 ? { ...f, travelled: Math.max(0, f.travelled - back) } : f, at, len, piece.hL * fig.tail, n.palette.core);
  const { bright, dark } = lineWidths(sink, n.highlight);
  for (const p of parts) lay(sink, p, at.x, at.y, cos, sin, f.way, n.palette.rim, 1, bright + dark, QUARREL.rimCopies);
  for (const p of parts) lay(sink, p, at.x, at.y, cos, sin, f.way, n.palette.bright, 1, bright, QUARREL.rimCopies);
  for (const p of parts) lay(sink, p, at.x, at.y, cos, sin, f.way, p.colour, 1, 0, 0);
  sink.picture(name, at.x, at.y, piece.wL, piece.hL, f.way, WHITE, 1, piece.ax, piece.ay);
  if (name === SPIT && item.by === 'enemy_la3_fen_hydra_spawn' && (item.card === 'M1' || item.card === 'M2' || item.card === 'M4')) {
    // Carry the pink lower-lip drop through the fan, pursuit and wall. Keep the
    // shared spit cut's dark edge, its shadow and its clipped flight point.
    const x = at.x + cos * len * .25, y = at.y + sin * len * .25;
    const h = piece.hL;
    sink.add('box', at.x - cos * len * .08, at.y - sin * len * .08,
      len * .65, h * .27, f.way, 0xc12d70, 1);
    sink.add('disc', x, y, len * .215, h * .43, f.way, 0xb31b60, 1);
    sink.add('disc', x, y - h * .04, len * .18, h * .34, f.way, 0xff65af, 1);
    sink.add('disc', x - h * .09, y - h * .17, h * .13, h * .08, -.5, 0xffe6ef, 1);
  }
}

/**
 * How far a thrown piece is drawn back along its way so that its foremost painted place, `lead` L before its drawn
 * middle, stands no farther than the end of its line (thrownShot, HELD AT ITS LINE'S END): 0 where the item says no
 * end, where the end lies at that place or beyond it, and where it lies behind the middle (a state the rules do not
 * lay). `at`: the drawn middle and its height over the ground.
 * `lineEnd` is the contract's own word (src/contracts/world.ts, WorldItem.lineEnd; the scene builder's row O3844), read
 * as it is typed there. The narrow cast it was read through while the word lay in another head (THE DEBT of the lead's
 * fx200a, Dec 13, 2026) is out since both heads lie under one tree (the join 68c0a5c63adc5dcf80df24f87b32cc6b1189daa4).
 */
function heldBack(item: WorldItem, at: { x: number; y: number; height: number }, cos: number, sin: number, lead: number): number {
  const end = item.lineEnd;
  if (!end) return 0;
  // the way left from the ground place under the drawn middle to the line's end, along the missile's way
  const left = (end.x - at.x) * cos + (end.y - (at.y + at.height)) * sin;
  return left >= 0 && left < lead ? lead - left : 0;
}
