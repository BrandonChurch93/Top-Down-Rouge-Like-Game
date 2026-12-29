// The kinds of things the scene draws, and the looks inside a kind. No PixiJS here: the model and the
// tests read this file. A kind or a look the tables lack throws by name: nothing is ever drawn as nothing.
import { catalogue, dataTableIds, elitePartPlanters, enemyCards, soundCues, fusions, hitFlashMostPerS as planHitFlashMostPerS, levels, proseNumber, settingNumber, settingNumbers, settingWord, settings, weapons } from '../../data/index';
import type { FlashingWord, SoundCueId } from '../../data/index';
import styles from '../../data/ui/styles.json';
import { CAP_ROW_NAMES, hudRowFoot, stepSeconds, ticksOf } from '../../sim/contract/index';
import { stepHz } from '../../sim/contract/ticks';
import { eliteSlotBodies } from '../../sim/director/plan';
import riderRig from '../../world/rider/rig.json';
import type { AnyShape, BossStage, Bounds, CheckpointWhy, DamageClass, Enemy, EnemyAct, EnemyBeat, EnemyForm, EnemyPose, Hazard, NeutralMarkKind, ShownStatus, SimEvent, SolidClass, State, WeaponBeat, WeaponShape } from '../../sim/contract/index';
import type { BossCues, WorldFlags, WorldItem, WorldKind } from '../../contracts/world';
import type { CutPiece } from './wall-clip';
import type { GivePart, GiveWay } from './give-way';

/** The kinds, in no order of drawing (the model sets the order). Each has one row in the draw table (table.ts). */
export const ITEM_KINDS = [
  'ground', 'solid', 'prop', 'arena', 'arenaWall', 'warning', 'hazard', 'gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'swing', 'health', 'rider',
  'shot', 'shape', 'trace', 'spark', 'burst', 'ring', 'number',
] as const;
export type ItemKind = (typeof ITEM_KINDS)[number];

/**
 * The three layers the light pass can take apart (kit/REQUESTS.md R2, l.18: "the field and props; the bodies
 * and effects; after the light: marks, shots, the outline, numbers"; kit/03-METHOD.md l.152: "Marks, enemy
 * shots and the outline pair are drawn after the light and are not changed by it"). A layer here is a CLASS
 * of a kind and no container: the order of the list stays the one order of drawing (model.ts, list), in
 * which the marks lie under every body, the standing things among the bodies by their feet and the knight
 * over lines and bars; three containers would lay every mark over every body (the scene's word on R33,
 * work/reports/scene_builder.md). The view (view.ts, lay) lays the light's node right over the ground, asks
 * the light a tint for every other item of `field` and `bodies`, and asks nothing for an item of `after`.
 * PICKS (R2 names four things after the light and not every kind):
 * - `hazard`, `warning`, `arena`, `ring` are the marks (R33, l.49); `shot` the enemy shots; `number` the numbers.
 * - `health` and `status` are after the light: a bar and a status row are read like a number, in their own
 *   colours. To undo: `bodies` in their two rows here.
 * - `arenaWall` is of the field (a wall of the place, lit as the place is). To undo: its row here.
 * - `gem`, `coin`, `pickup`, `chest` are of the bodies: things on the ground lit as flat cards, as a figure
 *   is (kit/03-METHOD.md l.151). To undo: `field` in their rows; the picture is the same either way, since
 *   both classes take a tint.
 * - `swing`, `shape`, `trace`, `spark`, `burst` are the effects, of the bodies. The light's owner answers
 *   white for them by their kind (his word of Dec 10, 2026, 4:50 PM MT), so a glow is not darkened.
 * - The outline pair is baked into the bodies' pictures (src/world/bodies/regular.ts): it takes the body's
 *   tint, and the scene cannot lay it after the light. Named to the lead as a limit.
 */
export type LightClass = 'field' | 'bodies' | 'after';
export const LIGHT_CLASS: Readonly<Record<ItemKind, LightClass>> = {
  ground: 'field', solid: 'field', prop: 'field', arenaWall: 'field',
  gem: 'bodies', coin: 'bodies', pickup: 'bodies', chest: 'bodies', enemy: 'bodies', rider: 'bodies',
  swing: 'bodies', shape: 'bodies', trace: 'bodies', spark: 'bodies', burst: 'bodies',
  arena: 'after', warning: 'after', hazard: 'after', ring: 'after', shot: 'after', status: 'after', health: 'after', number: 'after',
};
/** The kinds of the danger marks' rows (kit/REQUESTS.md R33, l.49): what the view `marks` shows. */
export const MARK_KINDS: readonly ItemKind[] = ['hazard', 'warning', 'arena', 'ring'];
/** The kinds whose painters lay the outline pair and the contact shadow: what the view `edges` shows. */
export const EDGED_KINDS: readonly ItemKind[] = ['enemy', 'rider'];

/** One colour times another, channel by channel, as a tint multiplies: white changes nothing. */
export function litColour(colour: number, light: number): number {
  if (light === 0xffffff) return colour;
  const r = Math.round((((colour >>> 16) & 255) * ((light >>> 16) & 255)) / 255);
  const g = Math.round((((colour >>> 8) & 255) * ((light >>> 8) & 255)) / 255);
  const b = Math.round(((colour & 255) * (light & 255)) / 255);
  return (r << 16) | (g << 8) | b;
}

/** One colour and another together, channel by channel, each held at full, as an added laying over a flat one gives: nought changes nothing. */
export function litPlus(colour: number, more: number): number {
  if (more === 0) return colour;
  const r = Math.min(255, ((colour >>> 16) & 255) + ((more >>> 16) & 255));
  const g = Math.min(255, ((colour >>> 8) & 255) + ((more >>> 8) & 255));
  const b = Math.min(255, (colour & 255) + (more & 255));
  return (r << 16) | (g << 8) | b;
}

/** Yes or no facts of a thing, as bits of `flags`. */
export const FLAG = {
  /** A body hit a moment ago. */
  flash: 1,
  stunned: 2,
  slowed: 4,
  untargetable: 8,
  carriesGold: 16,
  /** A boss in its opening. */
  open: 32,
  /** A crit, on a damage number. */
  crit: 64,
  /** A big hit, on a damage number: it wears the gold and the larger size (numberLook). */
  big: 512,
  /** A chest the rider touched; an arena ring that is locked. */
  set: 128,
  /** The rider at zero health or under. */
  down: 256,
  /** An elite going off at a boss's warning (eliteGoing): no health mark; the gold cue of his going is an item of its own (RING_GOING). */
  leaving: 1024,
  /** A named elite in veteran trim (veteranFromLevel; kit/REQUESTS.md R46). */
  veteran: 2048,
  /**
   * Reduce Motion is on: on the rider's item (kit/REQUESTS.md R63) and on every item of the kinds spark, ring
   * and burst (the lead's order of Dec 3, 2026, 6:12 PM MT, O817), in every picture drawn while the option is on.
   */
  reduceMotion: 4096,
  /**
   * The knight's capped pulse of a hit, where the flashes are reduced (kit/REQUESTS.md R75; the name and the
   * bit agreed with the knight's painter on Dec 3, 2026): on the rider's item, in the flash's place and for
   * its ticks (model.ts, setFlashing).
   */
  hitTint: 8192,
} as const satisfies WorldFlags;

/**
 * One thing to draw. Places and sizes are in L, on the ground of the rules (x to the right, y down the
 * screen). The fields a kind does not use are 0 or ''.
 */
export interface DrawItem extends BossCues {
  kind: ItemKind;
  /** The id the state gives the thing; the scene's own count for a mark of its own; 0 where there is one only. */
  id: number;
  x: number;
  y: number;
  /** A second place: the far end of a capsule or a trace. For the ground: the view's width and height. */
  x2: number;
  y2: number;
  /** The radius, or the outer radius. */
  size: number;
  /** The inner radius of a ring or a sector; the half length of the rider's mount. */
  size2: number;
  /** The direction and the half angle of a sector, in radians (the lead's convention 1 of Dec 2, 2026, 6:34 PM MT). */
  angle: number;
  arc: number;
  facing: 1 | -1;
  /** The row inside the kind: a body's look, a hazard's shape, a gem's tier, a pickup's kind, a ring's cause. */
  look: string;
  /**
   * An enemy's form; a hazard's phase (`tell` or `live`); a chest's source; a damage class where it colours.
   * A status mark: the form of the body it stands on (the lead's ruling of Dec 5, 2026, 7:43 AM MT), but the
   * ice (STATUS_FROZEN), which says '' while the bodies' painter names its ice for that form alone
   * (src/world/bodies/ice.ts, FROZEN_ITEM.form): a need of the bodies' part.
   */
  form: string;
  /** A share from 0 to 1: how far a tell has run, how much of a mark's life is spent. */
  t: number;
  /** A damage number's value; a body's share of health left. */
  value: number;
  flags: number;
  /**
   * The moment of a body, for a painter of src/world/ (src/contracts/world.ts, WorldItem): its speed in L a
   * second, the tick it came on screen, the tick of its last hit, the tick it died. `undefined` where the scene
   * does not know it and on every other kind. The stand-ins read none of them but `deadAt`: a dead body has
   * no stand-in (the burst is the stand-in's death).
   */
  speed: number | undefined;
  /**
   * kind enemy: the way the body moves on the ground in this step (O2633, the giants painter's ask; the
   * lead's ruling of Dec 10, 2026, 2:14 PM MT), in radians as `angle` is: nought to the right, a quarter turn
   * down the screen, not mirrored by `facing`. `undefined` while it stands and on every other kind. ON A DEAD
   * BODY (the lead's sc192 of Dec 10, 2026, 7:20 PM MT): the word its living item said at the last tick the
   * scene saw it alive, `undefined` where that item said none. Read from the step `facing` is reckoned from (bodies.ts, `moves`: Enemy.vel), so it stands on a
   * step an act carries the body as on one it walks, and it is not the way it is told to face.
   * PICK (the name; the contract's word is not written yet): `moveAngle`. To undo: rename it here, in
   * model.ts and in tests/scenes/level/move-way.test.ts (WORD).
   */
  moveAngle: number | undefined;
  /**
   * kind shape, a sector whose `arc` is pi or more (a whole round; row O3674, the lead's scene248 of Dec 13,
   * 2026, 7:56 AM MT; src/contracts/world.ts, WorldItem.firstAngle): the angle the shape had on the first tick
   * the scene listed it (model.ts, SeenShape.firstAngle), the same while the rules turn `angle`. `undefined`
   * on every other shape and every other kind.
   */
  firstAngle: number | undefined;
  since: number | undefined;
  /** kind rider: the tick of his turn before `since` (src/contracts/world.ts, WorldItem.sinceBefore; kit/REQUESTS.md R22). */
  sinceBefore: number | undefined;
  /**
   * kind rider: the tick a whole flip to his facing would have begun for him to stand where he stands now;
   * given wherever `since` is (src/contracts/world.ts, WorldItem.turnFrom).
   */
  turnFrom: number | undefined;
  /**
   * kind rider: the tick a whole swing of his wings to the gait he is in would have begun (src/contracts/
   * world.ts, WorldItem.gaitFrom; the lead's R54, sc51 of Dec 9, 2026, 4:37 PM MT; the knight's painter's count
   * of 4:39 PM MT). Absent until he first sets off, and on every other kind (model.ts, the rider's gait).
   */
  gaitFrom: number | undefined;
  mountId?: string | undefined;
  starterId?: string | undefined;
  swordSweep?: number | undefined;
  swordFacing?: 1 | -1 | undefined;
  swordAim?: { angle: number; reach: number } | undefined;
  bowShot?: { angle: number; pull: number } | undefined;
  bowLaunch?: WorldItem['bowLaunch'];
  falconApproach?: number | undefined;
  snareCatches?: WorldItem['snareCatches'];
  lanceAngle?: number | undefined;
  hornBlast?: WorldItem['hornBlast'];
  lanceRider?: WorldItem | undefined;
  glaivePose?: WorldItem['glaivePose'];
  flailRider?: WorldItem | undefined;
  flailOrbit?: number | undefined;
  flailFacing?: 1 | -1 | undefined;
  flailNear?: WorldItem['flailNear'];
  hatchetGrip?: { x: number; y: number } | undefined;
  hitAt: number | undefined;
  /**
   * kind enemy, a boss, lord, LA2–8 giant or the Hammer Warden: THE TICK OF THE HIT THAT BEGAN THE FLINCH IN COURSE (the lead's order sc42 of
   * Dec 9, 2026, 12:24 PM MT, and his ruling: "a hit inside a flinch in course does not begin it anew"). A
   * tick of the rules as `hitAt` is, begun by the hits `hitAt` counts (none a guard halved, no tick of a
   * status). A flinch is in course on the `boss_flinch_s` (game-plan/ENEMIES-bosses.md l.228) from that
   * hit's tick, that tick the first; a hit on one of those ticks moves `hitAt` and not this; the first hit
   * after them begins the next. Once the flinch has run out it stays the old tick until that hit. Absent
   * where the body was never hit; a dead body's item keeps it as it keeps `hitAt` (bodies.ts, flinchTicks
   * and BodyMoments.hit).
   */
  flinchAt: number | undefined;
  /**
   * kind rider: THE TICK OF HIS LAST WING SWEEP (the lead's row of Dec 7, 2026, 5:29 AM MT, (2): "the riders
   * item says the tick of the last weaponFired of mutation_holy"; the knight's painter's name, a tick as
   * `hitAt` is): the tick of the last sweep of the Wings of Light (WING_LOOK, below: what a sweep is),
   * earlier by the gate's ticks the world has stood since it (model.ts, the wing's clock), so that a
   * painter's `sink.now` less it is the sweep's age on the scene's own clock, the one its light is listed
   * by. Undefined before the first sweep and on every other kind. Told under every word of Flashing.
   */
  sweepAt: number | undefined;
  /**
   * kind shape, a box of a wing sweep (WING_LOOK, WING_SHAPE; row O2121 of work/OWED.md; the lead's fx174
   * (1)(b) of Dec 13, 2026, 6:16 AM MT and his scene242 of 6:45 AM MT, which names the two words): HIS
   * FACING AS DRAWN, 1 or -1 as the rider's item's `facing` says it, and HIS WAY ON THE GROUND, in radians
   * as the block item of the Charge says its `angle` (aim.ts, aimAngle), both OF THE SWEEP'S TICK and the
   * same on every picture the box is listed in: lit under Flashing on, and on its tick and while kept under
   * Reduced and Off. Undefined on every other look and every other kind; a way straight to the right is
   * told as 0, so a painter asks whether the word is there, never whether it is nought. `facing` and
   * `angle` of the box stay what they were (the sense of a sweep; the way of its long side).
   * To undo: the two words, their lines in model.ts (wingSwept, shapes) and their sentences in the contract.
   */
  sweepFacing: 1 | -1 | undefined;
  sweepAngle: number | undefined;
  sweepRider?: WorldItem | undefined;
  stormRider?: WorldItem | undefined;
  deadAt: number | undefined;
  /**
   * A solid prop a lord's ring cleared (kit/addenda/009-a-lords-ring.md): the tick it was cleared. With it
   * `t` is the share of its leaving that is spent. `undefined` on a solid that stands and on every other kind.
   */
  clearedAt: number | undefined;
  /** kind prop: the tick it broke (src/contracts/world.ts, WorldItem.brokenAt). */
  brokenAt: number | undefined;
  /**
   * A raised solid that is a block of the Skylord (skylord-blocks.ts; the floors' builder's ask of Dec 5,
   * 2026, 11:20 AM MT, on the lead's yes of 11:19 AM MT): the first tick a lane ended at it, as the rules
   * hold it in fight.own.skylord (`blocks[n].lanedAt` while it lies, `gone[n].lanedAt` once it is gone).
   * Undefined while no lane has ended at it and on every other thing. The contract's item has no such word
   * yet (a need): its painter reads it from the scene's item.
   */
  lanedAt: number | undefined;
  /**
   * A raised solid (src/contracts/world.ts, WorldItem.what; T49): the rules' word of what it is (src/sim/
   * contract/types.ts, Barrier.what, a word of BARRIER_WHATS), on the standing item, its foot and its kept
   * item once it is gone, where its maker said one. Undefined where none was said and on every other thing.
   * kind shape (the lead's sc47 of Dec 9, 2026, 2:33 PM MT; src/contracts/world.ts, the same sentence: "on
   * kind shape the weapon's word of which of its shapes it is (WeaponShape.what) where the weapon said one"):
   * the rules' word as they said it, on the listed shape and on its kept item; the scene makes none and
   * changes none.
   */
  what: string | undefined;
  /** kinds hazard, warning and shot: the rules' two ticks of the mark (src/contracts/world.ts, WorldItem.liveAt; kit/REQUESTS.md R29). */
  liveAt: number | undefined;
  /**
   * kinds hazard, warning, shot and shape: the tick the mark ends. kind rider (kit/REQUESTS.md R63): the tick
   * at which the safety his last hit began ends, the rules' `rider.safetyUntil` as that hit set it; absent
   * where he was never hit. It comes and goes with `hitAt`.
   */
  endAt: number | undefined;
  /**
   * kind shape, on a kept shape alone (kit/REQUESTS.md R94; src/contracts/world.ts, `keptUntil`): the last
   * tick the scene lists it, whichever length of the scene's keeps it (model.ts, keptAfter). Undefined while
   * the shape is in the rules' list and on every other kind but this one:
   * kind warning, on a land rule's patch in its harmless fade alone (patch-fades.ts; the mapper's row O1898;
   * game-plan/ENEMIES-behaviours.md l.543, the Briar Snag: "0.30 s harmless fade"): the patch is listed on,
   * where and as it stood in its last live picture, from the tick the rules ended it, which stands in
   * `endAt` as before (Hazard.endAt: the first tick the rules list it no more), to the tick before this
   * one: here it is the FIRST tick the scene lists it no more, `endAt` and the ticks of the card's
   * Recovery. So the share of the fade that is spent is `sink.now` less `endAt` over `keptUntil` less
   * `endAt`, as on a kept shape, from 0 at its first picture to under 1 at its last. Undefined on a patch
   * the rules still list, on a patch the rules took off before its `endAt` (dropped: no fade; patch-fades.ts),
   * and on a mark that has no such fade. The contract says the word of the kind warning too
   * (src/contracts/world.ts, WorldItem.keptUntil; the lead's word of Dec 7, 2026, 3:22 AM MT).
   */
  keptUntil: number | undefined;
  /**
   * kind solid, on a solid that stands (STANDING_SOLIDS) alone, while it gives way to what lies behind it
   * (the lead's rulings of Dec 4, 2026, 12:17 PM MT, BUILD-57, point 9 (d): "It is the solid that gives way,
   * never the mark or the body", and 2:18 PM MT): what the solid keeps for that (give-way.ts), the model's
   * own record and not a copy. The scene cuts the picture by it itself (table.ts, layItem): the foot whole,
   * the part over it at each column's strength; a painter reads nothing for it. Absent: the solid is whole.
   * Not a word of src/contracts/world.ts.
   */
  gives: GiveWay | undefined;
  /**
   * kind solid, with `gives`: which of the solid's two items this is. `under`: the solid in its own place of
   * the order. `over`: the part over its foot once more, laid right after the knight where he is behind it.
   */
  givePart: GivePart | undefined;
  /**
   * kind solid, on the edge of a walled map (MAP_WALL, MAP_GATE) alone, while the app names a box of the
   * window under which what stands is drawn thin (model.ts, setCovered, `standing`: the run's clock; the
   * mapper's row O2577): that box on the ground of this picture, in L: left, top, right, foot. The scene cuts
   * the item's pictures by it itself (table.ts, thinInBox); a painter reads nothing for it. The model's own
   * list and not a copy. Absent: no box. Not a word of src/contracts/world.ts.
   */
  thinIn: readonly number[] | undefined;
  /**
   * kind enemy, on a body that left through a gate alone (gate-leaving.ts; the lead's order of Dec 5, 2026,
   * 3:53 AM MT, O1082: "thinning under the gate over his last steps"): the share of his picture the scene
   * takes away, his `t`. The scene thins every part laid for the item by it itself (table.ts, layItem), a
   * stand-in's and a painter's alike: a painter draws him whole and reads nothing for it. Undefined on
   * every other item. Not a word of src/contracts/world.ts.
   */
  thins: number | undefined;
  /**
   * kind enemy, on a body the field's clearing took at a boss's warning alone (bodies.ts, AshBody; the lead's
   * row of Dec 6, 2026, 2:14 PM MT; game-plan/ENEMIES-bosses.md l.67: "each crumples and fades to grey ash
   * in 0.4 s"): the share run of the ash's time, from 0 on the tick of the clearing to under 1. The scene
   * crumples, thins and greys every part laid for the item by it itself (table.ts, layItem, ashBy), a
   * stand-in's and a painter's alike: a painter draws the body as it stood (no `deadAt`: "They do not use
   * their element deaths") and reads nothing for it. Undefined on every other item. Not a word of
   * src/contracts/world.ts.
   */
  ash: number | undefined;
  /**
   * kind enemy, on a figure of a row alone (row-figures.ts; Hazard.figures, src/sim/contract/types.ts; the
   * lead's ruling of Dec 6, 2026, 3:19 PM MT: "washed pale and see-through, no rim, no bar"): how strong the
   * figure is laid, over 0 and under 1. The scene thins every part laid for the item to it and lays the
   * plan's pale neutral over its pictures itself (table.ts, layItem, paleBy): a painter draws the body
   * whole, walking, and reads nothing for it. Undefined on every other item. Not a word of
   * src/contracts/world.ts.
   */
  pale: number | undefined;
  /**
   * kind enemy, a living body: what it does now (src/contracts/world.ts, WorldItem.state; kit/REQUESTS.md R7, R19).
   * kind burst: the id of the mutation line whose circle the rules laid about the fallen body on the tick of
   * its death (`mutation_blight`: the Blight's strike at a death, the manager's BUILD-47, point 4); absent on
   * every other burst (model.ts, lineAbout).
   */
  state: string | undefined;
  /**
   * With `until`, the ticks of what `state` says. Also, with no `state`: kind status of the look
   * STATUS_FROZEN, the ice of a held body (kit/REQUESTS.md R104): the first tick of the hold as the scene saw
   * it, and in `until` the hold's end as the rules hold it (Enemy.stunUntil). No other status mark says either.
   */
  stateSince: number | undefined;
  until: number | undefined;
  card: string | undefined;
  run: number | undefined;
  /**
   * kind enemy, a dead body of a fight alone (an item with `deadAt`; the fight's `enemyId` or one of its
   * `enemyIds`): the word of `state` its living item said at the last tick the scene saw it alive
   * (src/contracts/world.ts at the contract builder's 55453da8, WorldItem.diedIn, l.434; the lead's ct46 and
   * ct47 of Dec 10, 2026). With it `stateSince`, `until` and `card` as that item said them, and `angle` its
   * aim. Undefined where the living item said no state and on every other item.
   */
  diedIn: string | undefined;
  /**
   * kind enemy, a living body of the form `boss`: where its body is, the body's own word (src/sim/contract/
   * types.ts, Enemy.pose: 'air' aloft, 'out' of the view, 'under' the ground), and nothing on the ground; and
   * in `poseSince` the first tick the scene saw the body with the word it has now, the ground's too (the
   * lead's row of Dec 5, 2026, 6:57 PM MT, on the bodies' builder's ask). Undefined on every other item, and
   * `poseSince` in a state the scene was not ticked with. Not yet a word of src/contracts/world.ts.
   */
  pose: EnemyPose | undefined;
  poseSince: number | undefined;
  /**
   * kind enemy: THE TICKS ITS CRANK STILL SPINS (src/contracts/world.ts, WorldItem.spin; the lead's row of
   * Dec 7, 2026, 6:56 AM MT): on the fight's own living body, the rules' count of the Crank Wind on every
   * tick the rules say the crank spins (crank-wind.ts, crankSpinOf). A count of the rules' ticks, no tick
   * of a clock. Undefined where it does not spin, on every other body and on every other kind.
   */
  spin: number | undefined;
  /** kind shape: the kind of its geometry (src/contracts/world.ts, WorldItem.shape; kit/REQUESTS.md R24). */
  shape: string | undefined;
  /** kinds hazard and warning: the kind of the printed footprint it is drawn from (src/contracts/world.ts, WorldItem.mark). */
  mark: string | undefined;
  /** kind ground: a lord's locked ring as it is drawn (src/contracts/world.ts, WorldItem.lordRing). */
  lordRing: { x: number; y: number; r: number } | undefined;
  /**
   * kind solid, a walled map's wall laid from the legal ground (MAP_WALL; model.ts, mapWalls): the state's own
   * legal ground, its four edges in L, null where the way is open (kit/REQUESTS.md R80; the lead's ruling of
   * Dec 4, 2026, 2:56 AM MT: "the state's own field.bounds ... read and not kept, as lordRing is on the
   * ground's item"). The rules' own object: a painter reads it at the picture and keeps none of it.
   * kind ground, and kind solid of the look MAP_GATE (kit/REQUESTS.md R106, the floors' painter's asks): the
   * same object, so the floor's painter knows the legal ground and a gate's painter the wall it stands in.
   * Undefined on every other item, and on every item of a state with no bounds (a wall drawn as it lies
   * among the solids too).
   */
  bounds: Bounds | undefined;
  /**
   * kind enemy: which picture of its body's Bestiary entry the body is drawn as (src/contracts/world.ts,
   * WorldItem.picture; OWED O722): undefined = the first (FIRST_PICTURE). A body that carries the word of its
   * tougher form (Enemy.tougher, read bare; model.ts, pictureOf): the further one (FURTHER_PICTURE). A lord: the fight's phase from the second on. The stand-ins
   * read it not at all (the lead's order of Dec 3, 2026, 8:33 PM MT: "the page draws the first picture
   * until a painter has a further one (no stand-in tint of your own for it)").
   */
  picture: number | undefined;
  /**
   * kind enemy, the scene's own (no field of src/contracts/world.ts; a painter reads `state`, `stateSince`
   * and `until`): the wind-up a stand-in shows by code. `wind` runs from 0 to -1 through a tell (drawn back,
   * `windShare`) and from 1 to 0 through a strike (let go); 0 at every other time and on every other kind.
   * `windX`, `windY`: the locked aim of the attack (Enemy.act.dir).
   * `windPart`: true on the second item of a winding body, which lays its striking part alone, over the
   * rider (model.ts); false on the body's own item and on every other kind.
   */
  wind: number;
  windX: number;
  windY: number;
  windPart: boolean;
  /** Strength of a rear contact's upper-body pass, never its feet or shadow. */
  rearReveal?: number | undefined;
  /**
   * kind hazard, a round mark, a ring or a sector whose hazard carries the walls' clip (src/sim/contract/types.ts,
   * Hazard.clip; the lead's mail of Dec 3, 2026, 5:31 PM MT: "The scene cuts the mark's picture at the same
   * walls"; a sector by the manager's BUILD-36A, src/sim/contract/clip.ts, clipCentre): what is left of it,
   * as pieces about its middle (wall-clip.ts, CutPiece: each a wedge from the way `from` to the way `to`
   * that reaches `r` from the item's place; a sector's lie across its own wedge). The mark is `x`, `y`,
   * `size`, `size2`, `angle` and `arc` as ever; it is seen only inside its own shape and the pieces.
   * Undefined: the mark is whole (no key, or no wall cuts it). The scene's own until the seam carries the
   * field (asked of the contract's builder for src/contracts/world.ts, the lead's YES of Dec 3, 2026, 6:31
   * PM MT); a painter that does not read it paints the mark whole, more than hurts and never less.
   */
  cut: readonly CutPiece[] | undefined;
  /**
   * kinds hazard and warning, a mark made of a hazard whose shape has a hole (the contract's HoledShape;
   * src/contracts/world.ts, WorldItem.hole; kit/REQUESTS.md R81): the hole's rectangle in the item's words,
   * as a box is said (footprint.ts, laneOf): `x`, `y` and `x2`, `y2` the two ends of the capsule that lies in
   * it, `size` its half width, `size2` its half length, `angle` its way. The rules' box as it stands, not
   * cut to the shape. A hole with no length: its middle, and 0 for the three. The mark's own places and
   * sizes stay the whole's or the printed footprint's. A place is in the mark if it is in the shape as the
   * item says it, in a piece of `cut` where that is given, and not in this rectangle.
   * Undefined: the mark is whole. Read at the picture and not kept.
   */
  hole: { x: number; y: number; x2: number; y2: number; size: number; size2: number; angle: number } | undefined;
  /**
   * kind hazard, ON A MARK'S LINE ALONE (the second listing, `line` true): what cuts the line's paint
   * (src/contracts/world.ts, WorldItem.paintCut, `boxes`): the walls of a walled map that the grown mark
   * reaches, each as the scene draws it (model.ts, mapWalls: the wall's own item, its inner side on the
   * bound's line and all of it outside, as deep as the view shows past its face), said as the contract says a
   * capsule: `x`, `y` and `x2`, `y2` its spine's two ends, `size` its radius, `size2` half the spine and the
   * radius, `angle` the spine's way. The lead's ruling of Dec 6, 2026, 12:02 AM MT: "the pale line is cut at
   * a maps wall as the paint is"; its word of 12:04 AM MT: "the boxes go on the LINES item alone, so no pixel
   * of any paint moves" (a wall's picture hides the paint past the bound; the line is listed over the walls
   * and nothing hid it). The contract's clause for it: world.ts, over `line` (the contract's builder's
   * 479bae98: the second listing may carry the map's walls as more boxes that the first does not).
   * ON BOTH LISTINGS: `ring`, a locked ring's fence that the grown mark passes (model.ts, fenceOf); the box
   * of every wall of the clip, as the rules hold it, that reaches the grown mark, on a mark of any shape,
   * with the hazard's clip or without (OWED O3080; model.ts, wallsOf); and with them, on a round mark, a
   * ring or a sector whose hazard carries the walls' clip (kit/REQUESTS.md R128; model.ts, shadowOf):
   * `wedges`, the walls' shadow of the grown mark in few wedges (wall-clip.ts, wallShadow). The line
   * carries the map's walls after the first's boxes.
   * Undefined: where none of these cuts, and on every other kind.
   * The object and its list are the model's own, used again at the next picture: read, never kept.
   */
  paintCut: WorldItem['paintCut'];
  /**
   * kind hazard, a LIVE item whose printed mark is a word of the sweep (src/contracts/world.ts, WorldItem.part,
   * T52; src/sim/contract/marks.ts, sweepTurnOf): the part of the printed fan that hurts on this tick, `angle`
   * its middle and `arc` its half angle, copied from the hazard's own live shape (a sector: `dir`,
   * `halfAngle`); nothing reckoned, nothing laid between two ticks. Undefined in the tell, on every other
   * mark and on every other kind. The object is the model's own, used again at the next picture.
   * T53, the five words more of a mark kept whole (marks.ts, markFrontOf; model.ts, frontPart): a beam's
   * `wide` from the tell's first tick and its `angle` in the strike; a head's `angle` and `arc` in the
   * strike; a band's `angle`, `arc`, `inner` and `outer` (a fan's) or `inner` and `outer` (a ring's) in the
   * strike. A key that is not its word's is absent.
   */
  part: WorldItem['part'];
  /**
   * kind enemy, ON A BOSS'S PART ALONE (the form `part`), living or dead: HOW THE PART STANDS, as the rules
   * say it (src/sim/contract/types.ts, Enemy.stand, T51: `how` one of 'planted', 'held', 'lie'; `since` the
   * tick it came to stand so; `until`, on a lying part alone and once known, the tick it stands again). The
   * lead's order of Dec 6, 2026, 12:48 AM MT: "hand the word on to the painter". On a living part it is the
   * state's own object, read at the picture and not kept; on a dead part (`deadAt`) the word as it stood at
   * the last tick the scene saw the part alive. Undefined on a part whose maker says nothing (its painter
   * shows it as before the word) and on every other item.
   * The contract's key for it: src/contracts/world.ts, WorldItem.stand (the contract's builder's a11d416a,
   * and 6b6654e5 for the dead part: "a dead part's item keeps the word of its last living tick", the scene's
   * no of Dec 6, 2026, 1:08 AM MT to the first reading, for a painter "keeps no memory of how it stood" and
   * a standard that LAY on the step its boss was killed would else be drawn standing, to fall a second
   * time). To undo that half: model.ts, layDead, the one line that hands it on, and the contract's sentence.
   */
  stand: WorldItem['stand'];
  /**
   * kind hazard: THE LINE (kit/REQUESTS.md R123; src/contracts/world.ts, WorldItem.line; the lead's rulings
   * of Dec 4, 2026, 4:36 and 4:57 PM MT): true on a danger mark's SECOND item and on it alone, the one the
   * model lists after the last body's things and before the first health mark (model.ts, list; isLined).
   * Of it a painter paints the mark's pale edge and nothing else. Every other field stands on it as on the
   * first. Undefined on the first listing and on every other kind; there is no false.
   */
  line: true | undefined;
  /**
   * kind shape: OUTSIDE THE CAP. True on a shape of a ground look (GROUND_SHAPE_LOOKS) that is NOT laid in
   * the ground looks' one capped layer (view.ts, isGroundLook): the light of the wing sweep (WING_LOOK,
   * below), which the lead's row of Dec 7, 2026, 5:29 AM MT lists "in the layer under the marks, outside
   * the cap". The scene's own word: no painter reads it. Undefined on every other item; there is no false.
   */
  noCap: true | undefined;
  /**
   * kind warning: THE EVENT IT WARNS OF. On the warning of an event of the level (model.ts, hazard: a mark
   * that deals nothing and has no effect), the director's own word of the event, `own.event` of the hazard
   * as it stands (src/sim/director/index.ts, EVENT_KINDS, markEvent): 'stampede' on the lane, 'ring' on the
   * Ring and on each of its arcs, 'ambush' on a Landing ring. By it the dim and `sink.inMark` know the
   * warning that thins the listed looks as a danger mark does (in-mark.ts, isEventMark; row O2126, the
   * lead's rulings of Dec 8, 2026, 2:32 and 2:55 PM MT). The scene's own word: no painter reads it.
   * Undefined where the hazard says no event, and on every other item.
   */
  event: string | undefined;
  /**
   * kind hazard: THE EDGES OVER THE WEAPONS' SHAPES (the lead's rulings of Dec 6, 2026, 9:57 and 10:03 PM MT,
   * on game-plan/ENEMIES-lords.md l.31: "draw marks above weapon effects, never over the rider"; the fault:
   * the Greatsword's arc drawn over a lord's mark greyed its two lines). True on the item a danger mark is
   * listed with ONCE MORE right after the last of the knight's weapons' shapes (model.ts, list;
   * MARK_EDGES_LISTED), and on it alone. Of it a painter paints the mark's two edge lines, the dark outer
   * and the pale inner, and nothing else: no wash, no fill, no front; less the maker's laid box and the
   * knight's, so that no line crosses a painted body that laid it nor the rider. Every other field stands
   * on it as on the first, and `line` is true on it too: a painter that reads `line` and not this word lays
   * the pale line alone and never the mark a second time.
   * The contract's word for it: src/contracts/world.ts, WorldItem.edges (the contract's builder's 6da2950b),
   * read by the marks' painter before `line` (src/world/marks/paint.ts, edgesOf), who asks the sink's
   * `riderBox()` and `laidBox(maker)` for the two boxes (view.ts). Undefined on every other listing and every
   * other kind; there is no false.
   */
  edges: true | undefined;
  /**
   * kind hazard (R123; src/contracts/world.ts, WorldItem.maker): the id of the body that laid the mark, the
   * `id` of its own item of the kind enemy: the rules' `makerOf(hazard)` (src/sim/contract/maker.ts), which
   * is Hazard.ownerId wherever it names a body, on an enemy's mark and on a boss's and a lord's alike (the
   * lead's order of Dec 6, 2026, 10:03 PM MT, with the edges). On every listing. Undefined on a mark no body
   * made (the field's) and on every other kind.
   */
  maker: number | undefined;
  /**
   * kinds hazard and warning, on a mark of the printed kind `patch` (MARK_PATCH) alone: the discs of its
   * cast, every live patch of the same cast with a printed circle, this one among them, in the order of
   * their ids, each as the place and the radius its own item carries. One cast is one hit of the rules
   * (src/sim/contract/types.ts, Hazard.group: "hazards of one cast share one hit"), so a painter may draw
   * the discs as ONE ground with one edge and no edge inside it (the marks' painter's ask of Dec 5, 2026,
   * 4:30 AM MT; the lead's order of 4:22 AM MT). The same array stands on every item of the cast, on both
   * listings (`line`). Undefined on a patch in its tell, on a patch that is alone (no cast, or no second
   * live disc of it), on a patch whose footprint is no circle and on every other item.
   */
  cast: readonly CastDisc[] | undefined;
  /**
   * kinds hazard and warning (src/contracts/world.ts, WorldItem.board, the contract builder's
   * b124812eeff9a408f5f696062d98d2ece2d6b966; row O2228 of work/OWED.md, the lead's word of Dec 9, 2026,
   * 3:31 AM MT: "the scene hands the boxes of one cast as one board, as the discs of a cast are handed"):
   * on a mark whose hazard's shape is a box and that shares its cast (Hazard.group) with at least one other
   * such mark this picture lists: the boxes of all of them, this one among them, in the order of their ids,
   * each as the state holds it (a middle, a half vector along its way, a half width; in L, not grown). In
   * the tell and live alike. The same array on every item of the board, on both listings (`line`); the
   * scene's own, used again by its next picture. Undefined on a box alone in its cast or with none, on a
   * mark whose hazard's shape is no box and on every other item.
   */
  board: readonly BoardBox[] | undefined;
  /**
   * kinds arena and arenaWall: the ring's gates as the rules hold them (src/sim/contract/types.ts,
   * BossRing.gates, B6 (b): "each at the angle `dir` from the ring's centre and open or barred"), in the
   * rules' own order, for the floors' painter of the wall (its ask of Dec 5, 2026, 4:39 AM MT). While the
   * fight lives: the state's own array of this tick, in the warning too. After the boss's death: the gates
   * as they stood at the last tick the scene saw the ring locked. Undefined where the rules tell none ("a
   * wall with no gate") and on every other kind. A reader reads it and never writes it.
   */
  gates: readonly RingGate[] | undefined;
  /**
   * kind arenaWall alone (src/contracts/world.ts, WorldItem.solids; wall-solids.ts): the solids of the map
   * that keep their place and reach the band of the wall, each the five numbers of its own item, in the
   * field's order. Undefined where none reaches and on every other kind. The scene's own list, used again
   * from picture to picture: a reader reads it and never keeps or writes it.
   */
  solids: readonly { readonly x: number; readonly y: number; readonly size: number; readonly x2: number; readonly y2: number }[] | undefined;
  /**
   * kinds hazard and warning, on an item listed for a hazard of the state (src/contracts/world.ts,
   * WorldItem.seen; src/sim/contract/types.ts, Hazard.seen): 'spent' from the tick the hazard's own word
   * says 'spent' (seenSpent) to the end of its strike: the strike is shown still and hurts no more.
   * Undefined on a hazard that hurts or can hurt still and on every other kind; never 'hurting'.
   */
  seen: 'spent' | undefined;
  /**
   * kind shot (shot-flights.ts; the effects' painter's ask by the mapper's row O1398): the bow's mouth, the
   * place the scene first saw the missile leave from, in L. With it `angle` says the missile's way (in
   * radians as a sector's `dir`; the way of its last step where it stands for a tick) and `flown` the
   * length of the way behind its head in this picture, in L. Undefined, with `flown`, on a missile the
   * scene has seen at no tick yet (a state shown by hand) and on every other kind. A reader reads the
   * place and never writes it.
   * kind burst, look keg_roll (kegs.ts, rollOf): `flown` alone, the L the keg has rolled along its lane in
   * this picture, with `angle` the lane's heading; `from` stays undefined.
   */
  from: { readonly x: number; readonly y: number } | undefined;
  flown: number | undefined;
  mirrorLaunch?: boolean | undefined;
  spit?: WorldItem['spit'];
  hydraFan?: WorldItem['hydraFan'];
  hydraAcid?: boolean | undefined;
  bellLip?: number | undefined;
  hydraPursuit?: WorldItem['hydraPursuit'];
  lashReturn?: WorldItem['lashReturn'];
  /**
   * kind shot (src/contracts/world.ts, WorldItem.by; the lead's ct86 of Dec 10, 2026, 10:04 PM MT): whose
   * missile it is, the word its shooter's own item of the kind enemy says in `look`. Undefined where the
   * rules name no shooter, where the scene never saw a body of that id, and on every other kind; never ''.
   */
  by: string | undefined;
  /**
   * kind shot (src/contracts/world.ts, WorldItem.lineEnd; row O3844, the lead's scene250 of Dec 13, 2026,
   * 5:52 PM MT): where the printed line the missile flies over ends, in L (footprint.ts, lineEndOf).
   * Undefined where the hazard prints no line that is a lane, and on every other kind.
   */
  lineEnd: { x: number; y: number } | undefined;
  /**
   * a breath from the muzzle (src/contracts/world.ts, WorldItem.muzzle; row O3849, the lead's scene254 of Dec
   * 13, 2026, 7:24 PM MT): where the muzzle of the knight's picture of this list is drawn, in L (the rider's
   * painter, muzzleAt). Undefined where it answers none, after the run's end, and on every other item.
   */
  muzzle: WorldItem['muzzle'];
  /**
   * kinds shot and hazard (src/contracts/world.ts, WorldItem.boltPath; bolt-paths.ts): the middle line of a
   * bolt the rules lay as several pieces (src/sim/contract/types.ts, Hazard.pieceOf), x then y in L: the
   * bow's mouth, each joint once, the far tip. The same array on every piece of the thing told on the
   * ground and on its one shot, the scene's own, kept from the tell. Undefined on a thing of one piece, on
   * a bolt the scene never saw told, and on every other kind. A reader reads it and never writes it.
   */
  boltPath: readonly number[] | undefined;
  /**
   * On an item that carries `boltPath` alone (src/contracts/world.ts, WorldItem.boltTold and WorldItem.boltOver;
   * the marks' painter's R-BOLT-1 and R-BOLT-2; bolt-paths.ts): how far the tell of the thing's FIRST piece
   * has run, 0 to 1, as `t` is of that piece's own item, 1 from the tick it is live; and how many of the
   * thing's pieces, from its first and with none skipped, are over. The same two on every item of the thing
   * in one picture. Undefined on every item with no `boltPath`.
   */
  boltTold: number | undefined;
  boltOver: number | undefined;
  /**
   * On the same items (src/contracts/world.ts, WorldItem.boltGround, the contract builder's
   * 92e5f46b137f5758b937ce54fe237152f83aa8de; the marks' painter's ask of Dec 9, 2026, 6:30 PM MT;
   * bolt-paths.ts): the place of `boltPath` at which the first piece still listed on the ground begins,
   * the count of the thing's pieces, from its first and with none skipped, that are listed on the ground no
   * more: over, or flying as the shot. From `boltOver` to the list's places less one; `boltOver` while no
   * piece is the shot. Undefined on every item with no `boltPath`.
   */
  boltGround: number | undefined;
  /**
   * kind warning, the look `entry` alone (src/contracts/world.ts, WorldItem.entryForm, the contract builder's
   * word; the mapper's row O2238): the form the land's card draws the call's marks in, the rules' own word
   * as it stands (src/sim/contract/types.ts, EntryMarks.form), the same on every mark of the call through
   * its tell and its strike. A field of its own: `form` holds the mark's phase. Undefined on a call that
   * names no form (the plain mark), on a call read from a module's bag, and on every other item. A reader
   * reads it and never writes it.
   */
  entryForm: string | undefined;
  /**
   * kinds hazard and warning (src/contracts/world.ts, WorldItem.strikeBeat, the contract builder's word; the
   * mapper's row O2229): the beat of its card's strike the mark strikes on, the hazard's own number as it
   * stands (src/sim/contract/types.ts, Hazard.strikeBeat), counted from one, on every listing of the mark
   * from its tell to its end, its line and its edges with it. Undefined on a hazard that says none, on a
   * shot and on every other item. A reader reads it and never writes it.
   */
  strikeBeat: number | undefined;
  gustLand?: string | undefined;
  lingeringSector?: true | undefined;
  reaveLand?: string | undefined;
  lordMark?: true | undefined;
  huntEntry?: number | undefined;
  huntStride?: boolean | undefined;
  smashLand?: string | undefined;
  dropLand?: string | undefined;
  passingClusters?: number | undefined;
  spillLand?: string | undefined;
  swingLand?: string | undefined;
  contactLand?: string | undefined;
  cinderTop?: number | undefined;
  crestLand?: string | undefined;
  quakeStar?: { x: number; y: number } | undefined;
  glacierEdge?: number | undefined;
  basinArm?: 'stem' | 'back' | 'forth' | undefined;
  liveBox?: BoardBox | undefined;
  liveCapsule?: WorldItem['liveCapsule'];
  rushLand?: string | undefined;
  pounceAngle?: number | undefined;
  undertowPiece?: number | undefined;
  faultSide?: -1 | 1 | undefined;
  /**
   * kind enemy, a living body that is held (src/contracts/world.ts, WorldItem.heldSince, heldUntil, the
   * contract builder's words; kit/REQUESTS.md R212): `heldSince` the first tick of this hold on which the
   * scene saw the body held (bodies.ts, heldSinceOf), the picture's own tick where it saw none before;
   * `heldUntil` the rules' end of the hold (Enemy.stunUntil). Both or neither, with the bit `stunned`; the
   * item then wears the bit `reduceMotion` while the option is on. Undefined on a body nothing holds, on a
   * dead body and on every other item. A reader reads them and never writes them.
   */
  heldSince: number | undefined;
  heldUntil: number | undefined;
  /**
   * kind enemy, a living body: the ticks it has stood held since its `since` (src/contracts/world.ts,
   * WorldItem.heldTicks; row O3617; the lead's ruling pr293): the scene's count (bodies.ts, heldTicksOf),
   * undefined where it is 0 and on every other item.
   */
  heldTicks: number | undefined;
  /**
   * kind shape, a stamp of a trail (TRAIL_STAMP; src/contracts/world.ts, WorldItem.joined, nth; row O2797,
   * the lead's ruling scene239): which of its ends is joined to a neighbour of its run that the rules list
   * on the picture's tick, and its number in its unbroken run from 0 (model.ts, countStamp, stampWords).
   * Undefined on every other item. A reader reads them and never writes them.
   */
  joined: TrailJoin | undefined;
  trailCap?: WorldItem['trailCap'];
  nth: number | undefined;
  /**
   * kind warning, look `trail` alone (src/contracts/world.ts, WorldItem.path; fox-trail.ts): the places the
   * Runner will stand on, in L, nearest first: the rules' own list as it stands (src/sim/boss/runner-la1.ts,
   * fight.own['runner.la1'].trail), handed and not copied. Undefined on every other item. A reader reads it
   * and never writes it.
   */
  path: readonly { readonly x: number; readonly y: number }[] | undefined;
  /**
   * kind warning, the seam's look alone (src/contracts/world.ts, WorldItem.roots; seam-roots.ts): the places
   * the knight has ridden since the first crossing, in L, oldest first: one list while the crossing is
   * ridden, two from the return; the last place of the growing list is his place on this picture. The
   * scene's own lists, written again at the next picture. Undefined before the first crossing and on every
   * other item. A reader reads them and never writes or keeps them.
   */
  roots: readonly (readonly { readonly x: number; readonly y: number }[])[] | undefined;
  graftReturn?: { readonly x: number; readonly y: number } | undefined;
}

/** The four words of a stamp's joined ends (DrawItem.joined): the contract's own (src/contracts/world.ts, WorldItem.joined). */
export type TrailJoin = NonNullable<WorldItem['joined']>;

/** A gate of a boss's ring (DrawItem.gates): the angle of its middle from the ring's centre, and whether it is open. */
export interface RingGate {
  dir: number;
  open: boolean;
}

/** One box of a board (DrawItem.board): a mark's box as the state holds it, the rules' BoxShape less its kind, in L. */
export interface BoardBox {
  x: number;
  y: number;
  hx: number;
  hy: number;
  w: number;
}

/** One disc of a cast (DrawItem.cast): a live patch's printed circle, in L. */
export interface CastDisc {
  recipient?: number;
  x: number;
  y: number;
  r: number;
}

/**
 * The printed kind of a patch (DrawItem.cast). Held as a plain word until the rules' contract lists it
 * among the words of HazardMark.kind (src/sim/contract/types.ts, HAZARD_MARK_KINDS, has no `patch` on this
 * base: the contract's builder writes it, its mail of Dec 5, 2026, 6:16 AM MT); a hazard's printed kind is
 * compared with it as a string, so the scene compiles on both trees. To undo: the type, in this one line.
 */
export const MARK_PATCH: string = 'patch';

/**
 * THE ONE SWITCH of the line (kit/addenda/029-the-pale-line-of-a-danger-mark.md, rule 9: "One named switch in
 * the scene. With it off the scene lists no mark a second time and the picture is as addendum 025 has it. It
 * is on from the round in which the line lands"; rule 13: Brandon's word `no line over the bodies` turns it
 * off, "with no painting and no bake").
 * ON (the lead's rulings of Dec 5, 2026, 3:13 and 3:25 AM MT: "THE FLIP of MARK_LINE_LISTED: YES ... as ONE
 * sha OF ITS OWN (the switch, its red-first test and your stills)"), on the main T46 landed (5c604899): the
 * marks' painter of that tree reads `line` (src/world/marks/paint.ts, lineOf: of the second item it paints
 * the pale edge alone, cut by the maker's `laidBox`; src/contracts/world.ts, WorldItem.line). It was OFF
 * while the painter of the tree did not read the word (rule 12: "Until it lands a mark is as built"), since
 * it would then have painted every such mark whole a second time, over the bodies.
 * To undo (rule 13): this one word; tests/scenes/level/mark-line-on.test.ts holds it ON and
 * mark-line.test.ts holds the listing with the switch either way (SceneModel.markLine, LevelView.markLine).
 * Its cost on a real card is UNKNOWN: no measure of it is in the tree.
 */
export const MARK_LINE_LISTED: boolean = true;

/**
 * THE ONE SWITCH of the edges over the weapons' shapes (DrawItem.edges; the lead's ruling of Dec 6, 2026,
 * 10:03 PM MT: "every danger mark that hurts is listed once more right after the last weapon shape with
 * line true and your word edges true, behind the one switch MARK_EDGES_LISTED").
 * ON (the lead's order of Dec 6, 2026, 11:22 PM MT: "THE FLIP of MARK_EDGES_LISTED ... flip the switch red
 * first ... ONE sha; your flip and his painter ride ONE round, neither alone"), over the marks' painter's
 * MARKS 101 (6fd18d0c) and the contract's 6da2950b: the painter of that tree reads `edges` before `line`
 * and lays of such an item the dark outer and the pale inner edge alone, less the knight's box and the
 * maker's (src/world/marks/paint.ts, edgesOf), which the view's sink answers (view.ts, riderBox and
 * laidBox), a boss's and a lord's mark naming its maker now (model.ts, makerOf). It was OFF while the
 * painter read `line` alone: it would have laid the pale line whole over a boss's own body and over the
 * knight, and game-plan/ENEMIES-lords.md l.31 says "never over the rider".
 * To undo: this one word; with it off the scene lists no such item and every picture is as it was.
 * tests/scenes/level/mark-edges.test.ts holds the listing with the switch either way (SceneModel.markEdges,
 * LevelView.markEdges) and the word as it stands; mark-edges-view.test.ts what the view's sink answers.
 * Its cost on a real card is UNKNOWN: no measure of it is in the tree.
 */
export const MARK_EDGES_LISTED: boolean = true;

/**
 * Whether a land rule's patch that ran out is listed on through its card's harmless fade (patch-fades.ts; the
 * mapper's row O1898; game-plan/ENEMIES-behaviours.md l.543, the Briar Snag: "0.30 s harmless fade"). ON: the
 * patch stands for the card's Recovery after the rules ended it, with `keptUntil` on its item
 * (DrawItem.keptUntil), so that its painter can lay the fade (the marks' painter's row O1883). Until that
 * painter reads the word the patch is laid on as it stood at its last live tick: more is shown than slows,
 * for the ticks of the fade, never less.
 * To undo: this one word; with it off a patch is listed to the end of its live time and no tick more, as
 * before the row. The model reads it (model.ts, SceneModel.patchFade); tests/scenes/level/snag-fade.test.ts
 * holds the listing with the switch either way.
 */
export const PATCH_FADE_LISTED: boolean = true;

/**
 * Whether a mark of the rules is listed a second time as its line (addendum 029, rule 6: "A mark on the
 * ground (the scene's kind `hazard`) whose maker is a body of the enemies' module, and a mark that no body
 * made (a land's own ground effect). A mark made by a giant, a boss or a lord gets no line above the bodies
 * until its maker can be named and its box asked"): a hazard the enemies' module owns, a body's or the
 * field's (src/sim/contract/types.ts, Hazard.owner, and Hazard.ownerId: "or -1 for one of the field"); a
 * giant's, a boss's and a lord's are the boss module's (`owner: 'boss'`) and are not. Holed or whole alike
 * (rule 7). The model asks it of a hazard it lists with the kind `hazard`: a shot in flight and an event's
 * warning are never asked (rule 6). The switch is the model's to read (model.ts, SceneModel.markLine).
 */
export function isLined(h: Hazard): boolean {
  return h.owner === 'enemies';
}

/**
 * The place of a body's picture inside its Bestiary entry, as src/contracts/world.ts counts it (WorldItem.picture:
 * "1 is the base picture, 2 the first of the further pictures as that column lists them"; game-plan/
 * GAME-PLAN-catalogue.md l.218): the first, which an item with no `picture` is, and the one after it, a
 * regular's of the tougher tier and a boss's in its stronger form. An order of the contract, no number of the game.
 */
export const FIRST_PICTURE = 1;
export const FURTHER_PICTURE = FIRST_PICTURE + 1;
/**
 * The level of a land from which its tougher forms come (game-plan/BALANCE.md l.958, the setting
 * `tier2_from_level`; the rules read the same setting, src/sim/enemies/reads.ts). Since Dec 7, 2026 it says
 * the picture of no body (a body's own word does, Enemy.tougher; model.ts, pictureOf): it says from which
 * level the list of a level's bodies holds both pictures of a regular (level-looks.ts).
 */
export function tougherFromLevel(): number {
  return settingNumber('tier2_from_level');
}

export function blankItem(): DrawItem {
  return {
    kind: 'ground', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 0, flags: 0,
    speed: undefined, moveAngle: undefined, firstAngle: undefined, since: undefined, sinceBefore: undefined, turnFrom: undefined, gaitFrom: undefined, hitAt: undefined, flinchAt: undefined, sweepAt: undefined, sweepFacing: undefined, sweepAngle: undefined, deadAt: undefined, clearedAt: undefined, brokenAt: undefined, lanedAt: undefined, what: undefined, liveAt: undefined, endAt: undefined, keptUntil: undefined, thins: undefined, ash: undefined, pale: undefined, gives: undefined, givePart: undefined, thinIn: undefined,
    state: undefined, stateSince: undefined, until: undefined, card: undefined, diedIn: undefined, shape: undefined, mark: undefined, lordRing: undefined, bounds: undefined, picture: undefined,
    pose: undefined, poseSince: undefined, spin: undefined, run: undefined, joined: undefined, nth: undefined,
    wind: 0, windX: 0, windY: 0, windPart: false, cut: undefined, hole: undefined, paintCut: undefined, part: undefined, stand: undefined, line: undefined, noCap: undefined, event: undefined, edges: undefined, maker: undefined, cast: undefined, board: undefined, gates: undefined, solids: undefined, seen: undefined, from: undefined, flown: undefined, by: undefined, lineEnd: undefined, muzzle: undefined, boltPath: undefined, boltTold: undefined, boltOver: undefined, boltGround: undefined, entryForm: undefined, strikeBeat: undefined, heldSince: undefined, heldUntil: undefined, heldTicks: undefined, path: undefined, roots: undefined,
  };
}

/**
 * The picture seam (src/contracts/world.ts): an item of the scene is the item a painter of src/world/ reads,
 * and the scene's kinds are the contract's, one for one. Neither side can move alone: this does not compile
 * when they differ.
 */
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;
export const KINDS_ARE_THE_SEAMS: Same<ItemKind, WorldKind> = true;
export function asWorldItem(it: DrawItem): WorldItem {
  return it;
}

// ---------------------------------------------------------------------------------------------------
// Enemies: the look of a body, by the role the plan's bestiary gives it

/** The stand-in silhouettes. One draw function each, in table.ts. */
export const SILHOUETTES = ['biped', 'beast', 'shield', 'hulk', 'plain'] as const;
export type Silhouette = (typeof SILHOUETTES)[number];

/**
 * A role word of the bestiary (catalogue.json, the column "Kind and role", the word after the colon) to its
 * stand-in silhouette and colour. The four silhouettes of Phase 1 are told apart by shape as well as colour;
 * every other role of the plan wears `plain` until its land is built. PICK (work/PHASE-1-MAP.md gives the
 * scene no look of a body, and the bestiary's column holds a role and no shape): the role word chooses the
 * silhouette, in this one table.
 */
const ROLE_LOOK: Record<string, { silhouette: Silhouette; colour: number; accent: number }> = {
  'Swarmer': { silhouette: 'biped', colour: 0xa8322c, accent: 0xf2ead8 },
  'Pack Flanker': { silhouette: 'beast', colour: 0x6f7f95, accent: 0xaab8cc },
  'Heavy Shieldbearer': { silhouette: 'shield', colour: 0x7b8794, accent: 0xd0d6dd },
  'Named elite': { silhouette: 'shield', colour: 0x4e5a6b, accent: 0xe6c36a },
  'Breaker': { silhouette: 'hulk', colour: 0x6f8f3a, accent: 0x8a6a42 },
  'Skirmisher': { silhouette: 'plain', colour: 0x8a6f3a, accent: 0xf2ead8 },
  'Sapper': { silhouette: 'plain', colour: 0x8f5a2a, accent: 0xf2ead8 },
  'War Banner': { silhouette: 'plain', colour: 0x9a3a6a, accent: 0xf2ead8 },
  'Telegraphed Charger': { silhouette: 'plain', colour: 0x7a4a3a, accent: 0xf2ead8 },
  'Flier': { silhouette: 'plain', colour: 0x5a6a8a, accent: 0xf2ead8 },
  'Plunderer': { silhouette: 'plain', colour: 0x9a8a3a, accent: 0xf2ead8 },
  'Splitter': { silhouette: 'plain', colour: 0x5a8a6a, accent: 0xf2ead8 },
  'Summoner': { silhouette: 'plain', colour: 0x6a4a8a, accent: 0xf2ead8 },
  'Burrower': { silhouette: 'plain', colour: 0x6a5a4a, accent: 0xf2ead8 },
  'Marksman': { silhouette: 'plain', colour: 0x3a6a8a, accent: 0xf2ead8 },
  'Bombardier': { silhouette: 'plain', colour: 0x8a3a3a, accent: 0xf2ead8 },
  'Skylord': { silhouette: 'plain', colour: 0x4a5a9a, accent: 0xf2ead8 },
  'Warlord': { silhouette: 'plain', colour: 0x8a2a4a, accent: 0xf2ead8 },
  'Runner': { silhouette: 'plain', colour: 0xb89a2a, accent: 0xf2ead8 },
  'Lord': { silhouette: 'hulk', colour: 0x3a2a4a, accent: 0xe6c36a },
};

export interface BodyLook {
  /** The body's id of the data. */
  id: string;
  /** Its shown name of the plan, for a reader of the list. */
  name: string;
  silhouette: Silhouette;
  colour: number;
  accent: number;
}

/** A body's id or shown name, written one way: small letters, every run of other marks one underscore. */
export function bodyKey(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

/** The head of the name of a land's group of the bestiary, before the land's code ("Bestiary / LA1: Borderland Keep"). */
const BESTIARY = 'Bestiary / ';
/** How the name of a land's group begins: the bestiary's other groups (its attacks) hold no bodies. */
const BESTIARY_OF_A_LAND = `${BESTIARY}LA`;

function buildBodyLooks(): Map<string, BodyLook> {
  const looks = new Map<string, BodyLook>();
  for (const [groupName, group] of Object.entries(catalogue)) {
    if (!groupName.startsWith(BESTIARY_OF_A_LAND)) continue;
    for (const id of group.order) {
      const row = group.items[id]!;
      const kindAndRole = row['Kind and role']?.raw ?? '';
      const name = row['Shown name']?.raw ?? id;
      const role = (kindAndRole.includes(':') ? kindAndRole.slice(kindAndRole.indexOf(':') + 1) : kindAndRole).replace(/\(.*\)/, '').trim();
      const look = ROLE_LOOK[role];
      if (!look) throw new Error(`The scene's body table has no row for the role "${role}" of the body ${id} (${groupName})`);
      const entry: BodyLook = { id, name, ...look };
      // PICK (src/sim/contract/types.ts l.337, "The body's data id": the contract does not say which id): a body
      // is found by its id of the bestiary (catalogue.json) or by its shown name, written one way by bodyKey.
      looks.set(bodyKey(id), entry);
      if (!looks.has(bodyKey(name))) looks.set(bodyKey(name), entry);
      // The id without its "enemy_<land>_" head, as a card or a roster may name it.
      const short = bodyKey(id).replace(/^enemy_la\d+_/, '');
      if (!looks.has(short)) looks.set(short, entry);
    }
  }
  return looks;
}

let bodyLooks: Map<string, BodyLook> | null = null;
/** The looks already found, by the text as the state writes it: one look-up a body a picture. */
const bodyLookAsWritten = new Map<string, BodyLook>();

/** The id of every body of the bestiary, each once: every look an enemy's row can be asked to draw. */
export function bodyIds(): string[] {
  bodyLooks ??= buildBodyLooks();
  return [...new Set([...bodyLooks.values()].map((l) => l.id))];
}

/**
 * The forms a body of the bestiary can be listed in, by the kind word of its row (the column "Kind and role",
 * game-plan/GAME-PLAN-catalogue.md l.218: the word before the colon), before the two narrowings below.
 * PICK (GAME-PLAN-catalogue.md l.218; src/sim/contract/types.ts l.454, "a lord is form 'boss'"): the data has
 * no table of the forms a body can be listed in, so the kind word is read as the makers of the rules write
 * it: a Regular as itself, as an elite, as a boss's helper and as an event's body; a Named elite and a Giant
 * each in the one form of that name; a Boss and a Lord as the boss and as its part that is a target (`part`,
 * CONTRACT 3, B15: "drawn by its `body`"; src/sim/boss/role.ts, addPart: a part carries its boss's id).
 * To undo: the rows below, or a table of the data in their place.
 *
 * NARROWED TO WHAT THE DATA AND THE MAKERS SAY (the lead's ruling of Dec 9, 2026, 3:57 AM MT, (2): "until the
 * data holds such a table, the forms are read from the rosters and the makers, held by a test"; the trace is
 * in work/reports/scene_builder.md):
 *  - NO `child`. No line of src/sim writes that form: a body another summoned is born by the enemies'
 *    spawnChild (src/sim/enemies/index.ts, childForm) as a `helper` where its parent is one and as a
 *    `regular` else: a Summoner's raise, a Splitter's children, a named elite's summon. A body sent in the
 *    form all the same is drawn as before (PLAIN_FORMS, below); it is only not asked of a painter.
 *    PICK. To undo: the word back on the Regular's row.
 *  - AN ELITE WHERE A SLOT NAMES IT (landBodies, slottedOf): the elite slots of a land name four of its
 *    Regulars and no other (game-plan/ENEMIES-behaviours.md, "Body per clock slot": the letters A to D).
 *  - A PART WHERE A MAKER BEARS ONE (landBodies, PART_BEARERS), AND WHERE A CARD OF THE BODY'S OWN PLANTS ONE
 *    (partPlanters, the data's own names).
 * HELD FROM BOTH SIDES: tests/scenes/level/forms-held.test.ts plays the stored rides and a ride of each land
 * headless and turns red on a pair of body and form the rules put on the field that these rows lack (the
 * manager's BUILD-33, point 3); tests/scenes/level/forms-narrow.test.ts reads the director's slots and the
 * makers' files and turns red on a pair these rows hold that no rule can put there.
 */
const FORMS_OF_KIND: Readonly<Record<string, readonly EnemyForm[]>> = {
  'Regular': ['regular', 'elite', 'helper', 'event'],
  'Named elite': ['namedElite'],
  'Giant': ['giant'],
  'Boss': ['boss', 'part'],
  'Lord': ['boss', 'part'],
};

/** The form of a Regular in an elite slot, and the form of a boss's part. */
const ELITE_FORM: EnemyForm = 'elite';
const PART_FORM: EnemyForm = 'part';

/**
 * THE ROLES WHOSE BOSS BEARS A PART, by the land's code, for the lands whose makers are traced (the lead's
 * ruling of Dec 9, 2026, 3:57 AM MT, (2): "the makers of parts for the six bosses (src/sim), each named by
 * file and line, read and not guessed"). A boss's part is made by addPart alone (src/sim/boss/role.ts). In
 * the first land one maker reaches it: the Warlord's standard (src/sim/boss/warlord.ts, tend, on the seam
 * `standard` that src/sim/boss/warlord-la1.ts gives). The Bombardier's and the Skylord's calls stand behind
 * seams other lands give (`twin`, `landed`), the Warlord's second behind `clapper`; the Breaker, the Marksman,
 * the Runner and the lords call it nowhere. So the Lord of the first land, who has no role, bears none.
 * LANDS 2 TO 8 TRACED (row O2273; Rule 24, my own pick of Dec 9, 2026), each maker by file and line:
 *  - LA3, the Warlord: src/sim/boss/warlord.ts l.1630 on the seam `clapper`, src/sim/boss/warlord-la3.ts l.196.
 *  - LA6, the Bombardier: src/sim/boss/bombardier.ts l.754 on the seam `twin`, src/sim/boss/bombardier-la6.ts l.247.
 *  - LA6, the Skylord: src/sim/boss/skylord.ts l.1276 on the seam `landed`, where its answer holds a
 *    `target` (l.1275); src/sim/boss/skylord-la6.ts l.119 answers one (l.128).
 *  - LA7, the Skylord: NONE. The seam `landed` of src/sim/boss/skylord-la7.ts l.157 answers a life alone
 *    (l.169) and no target, so the call is not reached.
 *  - LA2, LA4, LA5, LA8: no file of a role of these lands gives one of the four seams; no lord's file calls
 *    addPart. No boss and no lord of them bears a part.
 * Held by tests/scenes/level/forms-narrow.test.ts, which reads the same files and is red on a row too wide or
 * too narrow in every land.
 * PICK (the ruling names land 1): a land this table does not name keeps the wide reading, every boss and
 * lord with a part, until its makers are traced. All 8 lands are named now. To undo: the land's row off the
 * table.
 */
const PART_BEARERS: Readonly<Record<string, readonly string[]>> = {
  'LA1': ['Warlord'],
  'LA2': [],
  'LA3': ['Warlord'],
  'LA4': [],
  'LA5': [],
  'LA6': ['Bombardier', 'Skylord'],
  'LA7': [],
  'LA8': [],
};

/**
 * THE BODIES A CARD OF WHOSE OWN PLANTS A PART, by the shown name the elites' cards know them by (rows O2272,
 * O2257). The other hand that makes a part is the elites' plant (src/sim/enemies/elites/play.ts l.829 to
 * l.831: a card with a `prop`; the part carries its holder's body id). One card has one: the Chime Caller's
 * planted Chime-Staff (src/sim/enemies/elites/cards.ts l.1433; game-plan/ENEMIES-elites.md l.538). So that
 * body is listed with a part beside its own form, whatever its kind word.
 * Held by tests/scenes/level/forms-narrow.test.ts, which asks the cards by code (eliteCards, plain and veteran).
 * ASKED OF THE DATA (row O2257; the lead's word pb29 of Dec 10, 2026, and the scene's builder's yes): the
 * names are the data's own, `elitePartPlanters()` (src/data/views.ts, views.elitePlanters; held by
 * tests/data/elite-planters.test.ts), read once at the rows' first reading; no name is typed here. Held by
 * tests/scenes/level/planters-of-the-data.test.ts. To undo: the one name back as a list typed here.
 */
const partPlanters = (): readonly string[] => elitePartPlanters();

/**
 * The shown names of the Regulars an elite slot of the land names, over every level of it (the director's
 * own reading of the plan's two tables, src/sim/director/plan.ts, eliteSlotBodies; the named elites are
 * left out: their kind has its own row).
 */
function slottedOf(code: string): ReadonlySet<string> {
  const out = new Set<string>();
  for (const land of levels) {
    if (land.code !== code) continue;
    for (const row of land.levels) for (const slot of eliteSlotBodies(code, row.level)) if (!slot.named) out.add(slot.name);
  }
  return out;
}

export interface LandBody {
  /** The body's id of the data. */
  id: string;
  /** The code of its land ("LA1"), as its group of the bestiary names it. */
  land: string;
  /** The forms it can be listed in (FORMS_OF_KIND). */
  forms: readonly EnemyForm[];
}

let landBodyRows: LandBody[] | null = null;

/** The bodies of a land's bestiary, each with the forms it can show; with no land, those of every land. */
export function landBodies(land?: string): readonly LandBody[] {
  if (!landBodyRows) {
    const rows: LandBody[] = [];
    const planters = partPlanters();
    for (const [groupName, group] of Object.entries(catalogue)) {
      if (!groupName.startsWith(BESTIARY_OF_A_LAND)) continue;
      const code = groupName.slice(BESTIARY.length).split(':')[0]!.trim();
      let slotted: ReadonlySet<string> | null = null;
      for (const id of group.order) {
        const kindAndRole = group.items[id]!['Kind and role']?.raw ?? '';
        const word = kindAndRole.split(':')[0]!.trim();
        const wide = FORMS_OF_KIND[word];
        if (!wide) throw new Error(`The scene has no forms for the kind "${word}" of the body ${id} (${groupName}): its rows are ${Object.keys(FORMS_OF_KIND).join(', ')}`);
        const role = kindAndRole.split(':')[1]?.trim() ?? '';
        const shown = group.items[id]!['Shown name']?.raw ?? '';
        const bearers = PART_BEARERS[code];
        const forms = wide.filter((form) => {
          if (form === ELITE_FORM) return (slotted ??= slottedOf(code)).has(shown);
          if (form === PART_FORM) return bearers === undefined || bearers.includes(role);
          return true;
        });
        if (planters.includes(shown) && !forms.includes(PART_FORM)) forms.push(PART_FORM);
        rows.push({ id, land: code, forms });
      }
    }
    landBodyRows = rows;
  }
  return land === undefined ? landBodyRows : landBodyRows.filter((b) => b.land === land);
}

/** The look of a body of the data. Throws by name on a body the bestiary does not hold. */
export function bodyLook(body: string): BodyLook {
  const known = bodyLookAsWritten.get(body);
  if (known) return known;
  bodyLooks ??= buildBodyLooks();
  const look = bodyLooks.get(bodyKey(body));
  if (look) bodyLookAsWritten.set(body, look);
  if (!look) throw new Error(`The scene has no look for the body "${body}": it is no id and no shown name of the bestiary in src/data/catalogue.json`);
  return look;
}

/**
 * The forms whose stand-in shows a wind-up by code (the lead's order of Dec 3, 2026, 5:17 AM MT, on the
 * manager's BUILD-24 point 1: a regular and an elite). A giant and a boss lay ground marks and wait for
 * their painted keys.
 * PICK (O665, measured on rides of LA1.8 and LA1.1: a helper's and an event body's tell showed no mark on
 * the floor and no wind-up): a helper and a body of an event stand here too. The plan: "Helpers use their
 * regular moves and tells, never shorter; a helper acting on its own plain card gets a ground mark only
 * where the regular rule gives one" (game-plan/ENEMIES-bosses.md, Helpers), and a regular's tell is "No
 * ground mark for a regular. The wind-up is the warning" (game-plan/ENEMIES-behaviours.md, the Swarmer's
 * Hook). No new look: the same wind-up by code, on a stand-in alone. A child is not measured and stays out.
 * Undo: take the two words out.
 */
export const WIND_UP_FORMS: readonly EnemyForm[] = ['regular', 'elite', 'namedElite', 'helper', 'event'];

/**
 * The share of a tell at which the wound-up pose is reached; it is held from there to the tell's end
 * (game-plan/ENEMIES-animation.md l.47, "reached at 0.8 T and held to T": the setting `tell_last_key_share`).
 */
export function windReachedShare(): number {
  return settingNumber('tell_last_key_share');
}

/** How many times the curve's own measure is halved to find the place of a share of the time: no number of the game. */
const CURVE_HALVINGS = 40;
let lastKeyCurve: { x1: number; y1: number; x2: number; y2: number } | null = null;

/**
 * The travel into the last key of a tell, as the plan's curve gives it (ENEMIES-animation.md l.49, "the
 * travel into the last key uses `ease-out`, cubic-bezier(0, 0, 0.58, 1)", read from the data: the four
 * `tell_last_key_curve_*`): the share of the way done at the share `v` of the time, both 0 to 1. The curve
 * runs from (0, 0) to (1, 1) with its two handles; its time is found by halving, with no clock.
 */
export function lastKeyTravel(v: number): number {
  if (v <= 0) return 0;
  if (v >= 1) return 1;
  lastKeyCurve ??= {
    x1: proseNumber('tell_last_key_curve_x1'), y1: proseNumber('tell_last_key_curve_y1'),
    x2: proseNumber('tell_last_key_curve_x2'), y2: proseNumber('tell_last_key_curve_y2'),
  };
  const c = lastKeyCurve;
  const along = (s: number, h1: number, h2: number): number => 3 * (1 - s) * (1 - s) * s * h1 + 3 * (1 - s) * s * s * h2 + s * s * s;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < CURVE_HALVINGS; i++) {
    const mid = (lo + hi) / 2;
    if (along(mid, c.x1, c.x2) < v) lo = mid; else hi = mid;
  }
  return along((lo + hi) / 2, c.y1, c.y2);
}

/**
 * How far a wind-up has gone, for a stand-in: 0 outside an attack; through a tell from 0 down to -1 (the
 * wound-up pose, reached at windReachedShare() of the tell and held to its end); at the strike's first
 * moment 1 (let go: the cut of game-plan/ENEMIES-animation.md l.54, no in-between) and back to 0 by the
 * strike's end. `at` is the picture's moment in ticks (the tick and the share between two ticks).
 * PICK, game-plan/ENEMIES-animation.md l.46 to l.49: the plan's tell has three keys or more and a curve
 * between each two; a stand-in has no keys, so its one travel from rest to the wound-up pose is read as the
 * travel into the last key and takes that curve (lastKeyTravel). The way back through a strike is the
 * scene's own (the plan gives a strike a cut and no curve): a plain ease-out.
 */
export function windShare(state: string, since: number, until: number, at: number): number {
  if (until <= since || (state !== 'tell' && state !== 'strike')) return 0;
  const u = Math.min(1, Math.max(0, (at - since) / (until - since)));
  if (state === 'strike') return (1 - u) * (1 - u);
  const v = Math.min(1, u / windReachedShare());
  return v === 0 ? 0 : -lastKeyTravel(v);
}

/** Every form of the contract. The draw table has a mark for each (table.ts, FORM_MARK). */
export const ENEMY_FORMS = ['regular', 'elite', 'namedElite', 'giant', 'boss', 'helper', 'event', 'child', 'part'] as const satisfies readonly EnemyForm[];
/** The forms with no mark of a form under the stand-in's body (table.ts, FORM_MARK): the plain body, a summoned child, a part. */
export const PLAIN_FORMS: readonly EnemyForm[] = ['regular', 'child', 'part'];

/** The forms of an elite: the bodies that go off at a boss's warning (eliteGoing). */
export const ELITE_FORMS: readonly EnemyForm[] = ['elite', 'namedElite'];

/**
 * The going of an elite at a boss's warning, in the scene alone: the rules take him off the field at the
 * warning's first tick (the event eliteWithdrawn) and keep his health; the scene draws him from his last
 * place to the nearest edge. No rule reads any of it (the lead's ruling of Dec 2, 2026, 11:06 PM MT).
 * game-plan/ENEMIES-elites.md l.19: "The instant a boss or lord `boss_warning_s` 3.00 s warning begins ...
 * every living elite halts ... and withdraws cleanly off the nearest edge with a gold departure cue". The
 * line gives no length of the halt, no speed and no end, so each of the three is picked here.
 * PICK (ENEMIES-elites.md l.19, "halts"): he stands for `arrival_grace_s`, the grace his arrival has.
 * PICK (ENEMIES-elites.md l.19, "withdraws"): he goes at the Run class, `speed_run` of the riding speed.
 * PICK (ENEMIES-elites.md l.19, "the instant ... warning begins"): he is off by the warning's end, the tick
 * the rules hold for it (BossFight.warningUntil), whichever tick of the warning he is taken at; where the
 * state shows no warning under way, `boss_warning_s` after he was taken.
 */
export function eliteGoing(): { haltS: number; speedLs: number; lastS: number } {
  return {
    haltS: settingNumber('arrival_grace_s'),
    speedLs: settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s'),
    lastS: settingNumber('boss_warning_s'),
  };
}

/**
 * The status marks of a body (kit/REQUESTS.md R62; the lead's ruling of Dec 3, 2026, 9:30 AM MT: "one item a
 * flag right after its body, looks slowed, stunned, gold, each falling back to your stand-in until
 * painted"): the kind `status`, one item for each of these facts a living body carries, so that a painter
 * who is not the body's can take each. The look and the bit of the body's flags it stands for.
 */
export const STATUS_MARKS = [
  { look: 'slowed', flag: FLAG.slowed },
  { look: 'stunned', flag: FLAG.stunned },
  { look: 'gold', flag: FLAG.carriesGold },
] as const;
/**
 * The status marks that lie on the ground UNDER their body: listed right before the body's own item and not
 * after it (the lead's order of Dec 5, 2026, 9:03 AM MT, (1), on the effects painter's O1445: his ring "at
 * the giants heels is drawn OVER the boots because the status item is listed after its body. ASKED: the
 * slowed item listed UNDER its body, as a mark on the ground").
 * PICK (the order names "under its body" and no place among the other bodies): right before its own body,
 * so it lies under him and under every body before him, and over the bodies behind him, as his own picture
 * does. To undo: empty this list.
 */
export const STATUS_UNDER: readonly string[] = ['slowed'];
/**
 * The look of the status item of a frozen body (kit/REQUESTS.md R78; the lead's word of Dec 3, 2026, 12:48 PM
 * MT: "list the frozen body's fact for the bodies' painter ... no new word of the contract if what stands
 * can say it"): the row `status` says it. A body whose rules' `Enemy.shown` holds this word (E14,
 * src/sim/contract/types.ts: written by the weapons while their Freeze stands; a lord's hold writes
 * `stunUntil` alone and no such word) gets one item of this look right after it, as every status mark: the
 * body's id, drawn place, radius, facing and flags. It stands for no bit of the flags.
 * PICK (a Freeze writes the body's `stunUntil` too, src/sim/weapons/frame.ts, freeze and freezeFrom, so a
 * frozen body is a stunned one; no line of the plan says whether the ice and the stun's mark are both
 * shown): one cue for the one fact: on a frozen body the item `frozen` stands in the place of the item
 * `stunned`; FLAG.stunned stays on the body's own item. To undo: the line of model.ts that skips it.
 */
export const STATUS_FROZEN = 'frozen' satisfies ShownStatus;
export type StatusLook = (typeof STATUS_MARKS)[number]['look'] | typeof STATUS_FROZEN;
export const STATUS_LOOKS: readonly StatusLook[] = /* @__PURE__ */ (() => [...STATUS_MARKS.map((m) => m.look), STATUS_FROZEN])();

/**
 * The look of the status item of a body the War Banner's rally stands on (kit/REQUESTS.md R131, ruled by the
 * lead on Dec 4, 2026, 9:58 PM MT: "The scene lists an item of kind `status`, look `rallied`, for a living
 * body whose `rallyUntil` is past now: last of its marks, `until` its `rallyUntil`, `stateSince` the
 * refresh's tick ... listed only when `FX 34` stands"; game-plan/ENEMIES-behaviours.md l.417, "a small ragged
 * pennant above it"). The word is the effects' painter's (src/world/effects/status.ts, RALLIED_LOOK). It is
 * no look of STATUS_LOOKS: the scene has no stand-in for it and lists it only where a painter answers it.
 */
export const STATUS_RALLIED = 'rallied';

/**
 * The look of the status item of a living body whose ice is gone (kit/REQUESTS.md R211, ordered by the lead's
 * mail sc58 of Dec 9, 2026, 8:59 PM MT; kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md l.23, "The ice
 * never leaves a living body in one frame: it breaks and falls away"). The word and the form of the item are
 * the bodies' painter's (src/world/bodies/ice.ts, THAWED_ITEM): one item right after the body and its marks,
 * from the first tick the scene saw `frozen` gone from the Enemy.shown of a body it saw held, for
 * thawTimes().ticks ticks (src/world/bodies/plan.ts): `id` the body's; `x`, `y` the place its ice stood (the
 * body's shown place as the thaw's tick began); `x2`, `y2` its shown place in this picture; `size` its
 * radius; `facing` its; `t` the share of the thaw's life that is spent; `flags` the body's, and
 * FLAG.reduceMotion while the option is on; `stateSince` the thaw's tick and no `until`; `form` '' as the
 * ice's (DrawItem.form). None for a dead body, a body held anew, a body under ground. It is no look of
 * STATUS_LOOKS: the scene has no stand-in for it and lists it only where a painter answers it.
 */
export const STATUS_THAWED = 'thawed';

/**
 * The swing of a regular's close strike (kit/REQUESTS.md R72; game-plan/ENEMIES-behaviours.md l.84, "One thin
 * crescent at the edge follows the swing"; the seam agreed with the effects' painter on Dec 3, 2026, 12:22
 * PM MT; the line of WorldKind lent by the lead's mail of 1:52 PM MT): one item of the kind `swing` for each
 * living body of these forms whose own act is in this state, right after its body and its status marks.
 * `look` the body's id of the data, `form` its form, `x`, `y` its drawn place, `size` its radius, `angle`
 * the locked aim of the act, `facing` the body's, `state`, `stateSince`, `until` and `card` the act's, `t`
 * the share of the strike that is spent, `flags` the body's. The row has no stand-in: with no painter
 * nothing is laid, as before the kind was (a regular's close strike lays no ground mark and no red on the
 * body, game-plan/LEAD-RULINGS.md l.590, LR467 (1) point 3 and (2)).
 */
export const SWING_FORMS: readonly EnemyForm[] = ['regular'];
export const SWING_STATE: EnemyAct['state'] = 'strike';

/** The forms whose health the scene marks over the body (the boss bar itself is the screens'). */
export const FORMS_WITH_HEALTH: readonly EnemyForm[] = ['elite', 'namedElite', 'giant', 'boss'];

/**
 * Whether the large bar at the top shows the health of the body `id`: such a body bears no small bar over it
 * (the manager's BUILD-37, point 5, as the lead mailed it on Dec 3, 2026, 10:48 PM MT; Brandon's word: "a body
 * whose health the large bar at the top shows bears no small bar over it. That is a boss, a giant and a lord.
 * Elites and named elites keep the small bar; a body with health that no bar at the top shows keeps it too").
 * PICK (the word names the three and no field of the state): the bodies of the fight that stands, as the
 * rules name them, `enemyIds` where bodies share the fight's one bar and `enemyId` else (src/sim/contract/
 * types.ts, BossFight; B10): the bar at the top is that fight's. A giant or a boss in no fight, and a boss's
 * helper, keep the small bar. To undo: by the form alone.
 */
export function barAtTopShows(state: State, id: number): boolean {
  const fight = state.boss;
  if (fight === null) return false;
  return fight.enemyIds !== undefined ? fight.enemyIds.includes(id) : fight.enemyId === id;
}

/**
 * The class of a RAISED solid (src/sim/contract/types.ts, Barrier; Contract 3, S1): a solid another module
 * lays for a time, which blocks and never hurts (the Battlement Gargoyle's fallen block, Castellan Vane's
 * pike rows, a Sand Ridge). It stands in state.field.barriers, and each live one is an item of the kind
 * `solid` with this look (model.ts; the lead's order of Dec 5, 2026, 3:56 AM MT: "A RAISED SOLID IS NOT
 * DRAWN ... a live barrier is an item of the list at its place").
 * It is not in SOLID_CLASSES: that list is read by the floors' painter's test and is not widened here. A
 * painter named for ('solid', BARRIER) is asked as for every item; with none it is drawn by the stand-in
 * of a solid of its shape (table.ts, SHAPED_SOLIDS).
 */
export const BARRIER: SolidClass = 'barrier';

/** Every class of a solid prop of the contract. The draw table has a row for each (table.ts, SOLID_ROW). */
export const SOLID_CLASSES = ['small', 'medium', 'long', 'pillar'] as const satisfies readonly SolidClass[];

/**
 * The classes of a solid that STANDS: one listed among the bodies by its ground anchor, so that a body higher
 * up the screen than the anchor is drawn before it and one lower down after it (R93, the lead's ruling of
 * Dec 4, 2026, 8:47 AM MT, from the floors' sheet O343: "a standing solid is listed among the bodies by its
 * ground anchor (kit/02-SUBJECT.md l.82) in place of under every body"; the kit's line: "everything that
 * stands is sorted by its ground anchor, so a body lower on the screen is drawn over one higher up").
 * PICK (the ruling says "a standing solid" and names no class; game-plan/BALANCE-feel.md l.314 to l.318 draws
 * every interior class as a thing with a height: pillars, stones, towers, walls): every class of a solid
 * prop stands. The two classes of a walled map's edge (MAP_WALL, MAP_GATE) are not in the list: they lie
 * where they lay, under every mark and every body. To undo for a class: drop it from this list.
 */
export const STANDING_SOLIDS: readonly SolidClass[] = SOLID_CLASSES;

/**
 * The ground anchor of a standing solid, in L down the screen: the y its item is sorted among the bodies by.
 * PICK (kit/02-SUBJECT.md l.82 names the anchor and not where a solid's lies; the floors' painter lays a
 * solid's picture "with its ground pivot on the place the rules hold", src/world/floors/solids.ts l.4): the
 * middle of the shape as the rules hold it, as a body's anchor is its place. One number a solid, so a long
 * wall that runs askew is sorted by its middle, not by where a body stands along it. To undo: this function.
 */
export function solidAnchorY(shape: { readonly y: number }): number {
  return shape.y;
}

/**
 * The share of its strength a standing solid's picture is laid at while a danger mark, a living body or the
 * knight lies behind it (BUILD-57, point 9 (a) to (d): "NO PART OF A DANGER MARK IS HIDDEN BY A PROP", "A
 * LIVING BODY IS NEVER HIDDEN WHOLE BY A PROP", "THE KNIGHT IS NEVER HIDDEN BY A PROP", "It is the solid that
 * gives way").
 * PICK (the ruling names the outcome and no share; the plan has one share for a thing that is drawn over a
 * danger mark and must leave it readable, game-plan/BALANCE-weapons.md l.1208 to l.1210: "inside an enemy
 * danger mark, the listed weapons draw at this share of their opacity", `effect_in_mark_alpha`): that
 * setting, by the like rule. To undo: this function.
 */
export function solidSeenThroughShare(): number {
  return settingNumber('effect_in_mark_alpha');
}

/**
 * The share of its opacity a listed weapon's picture is drawn at inside an enemy danger mark and round a
 * drawn enemy missile (kit/REQUESTS.md R88; game-plan/BALANCE-weapons.md l.1210, `effect_in_mark_alpha`:
 * "inside an enemy danger mark, the listed weapons draw at this share of their opacity (after
 * `vfx_brightness_pct`); the mark itself is never dimmed"). The view lays it (view.ts, dim.ts).
 */
export function listedInMarkShare(): number {
  return settingNumber('effect_in_mark_alpha');
}

/**
 * The share of its strength the part of a standing solid over its foot is laid at over the knight while he
 * is behind it (the lead's ruling of Dec 4, 2026, 2:18 PM MT, point 5: "Q2, the share 0.40 above the foot:
 * KEEP for (a) and (b). For (c), the knight: show his cell at 0.40 and at 0.25, side by side; I pick from
 * the sheet").
 * RULED from the sheet (the lead, Dec 4, 2026, 3:53 PM MT, Q1: 0.40): the same share as for a mark and a body.
 */
export function solidOverKnightShare(): number {
  return solidSeenThroughShare();
}

/**
 * How long a standing solid takes to give way and to come back, in seconds (the lead's ruling of Dec 4,
 * 2026, 2:18 PM MT, point 4: "A FADE, in and out, by ticks ... your pick of its length between 0.10 and
 * 0.20 s ... The same under Reduce Motion").
 * PICK (no line of the plan times a prop that gives way; game-plan/GAME-PLAN-settings.md l.104 and l.182
 * have one length over which a thing of the ground fades in, with Reduce Motion and without, "the missing
 * pieces of the edge fade in over the same 0.15 s"): that setting, `mark_preview_close_s`, which lies
 * between the two bounds of the ruling. To undo: this function.
 */
export function solidGivesS(): number {
  return settingNumber('mark_preview_close_s');
}

/**
 * The walls of a walled map as the scene draws them from the legal ground the state holds
 * (state.field.bounds; the lead's order of Dec 3, 2026, 10:42 PM MT, point 4: "the walls drawn from
 * state.field.bounds as a stand-in (a Long solid along each bound, drawn outside the inner face) ... no
 * camera change ... When the field lays walls as solids your WALL_SOLID row takes over"). The plan:
 * game-plan/BALANCE-feel.md l.175 ("the camera clamps so the outer wall stops at camera_wall_overscan_L
 * inside the screen edge. The player always sees the stone parapet clearly and never sees empty void beyond
 * the wall"); l.304 and l.306, the two walled shapes. A STAND-IN for the wall's picture. Where the state
 * holds the legal ground the wall is drawn from it, and the field's own wall (a solid of the class `wall`,
 * as deep as the rules' pick: the walls' seam) is not drawn a second time: BUILD-39, point 1, the lead's mail
 * of Dec 3, 2026, 11:30 PM MT, "The solid's depth is camera_wall_overscan_L; the drawing is another matter".
 * PICK (that mail says how deep the drawing is and not which of the two is drawn): the bounds' drawing
 * alone; a gate of the field's is drawn over it, by the wall's row. To undo: list the field's wall as well.
 * With no legal ground in the state a wall among the solids is drawn as it lies.
 *  - MAP_WALL, MAP_GATE: the contract's two classes of a walled map's edge (src/sim/contract/types.ts,
 *    SolidClass). A wall of the bounds is an item of the kind `solid` with the look MAP_WALL, a middle, a
 *    half spine and a radius, as a Long solid is.
 *  - MAP_WALL_IDS: the item's id by its side (the lesser x, the greater x, the lesser y, the greater y).
 *    PICK (a bound has no id): under zero, where no solid of the field has one. To undo: other numbers.
 *  - mapWallDepthL(shown): how far a wall is drawn out from its inner face, given how far past that face a
 *    window can show. PICK (the plan names the stretch the camera shows past the face and no depth of the
 *    wall): what is shown and one stretch more, so that a shake at the camera's hold, which moves the picture
 *    by less than the stretch in every window of Phase 1 (tests/scenes/level/map-walls.test.ts), shows no
 *    ground past the wall. With no word of what is shown: the stretch itself. To undo: the one stretch more.
 *  - mapWallDepths: the depth of each of the four walls, for the view that stands (BUILD-39, point 1, the
 *    lead's mail of Dec 3, 2026, 11:30 PM MT; kit/addenda/016-the-hold-under-the-strip.md, rule 6: "A wall is
 *    drawn as deep as a window can show past its inner face"). What a window can show past a face:
 *      on the three sides with no strip, the stretch (l.175);
 *      on the top side, the lesser y, the strip's depth and the stretch under it (rule 1; the strip is
 *      State.view.base.hudTop times the zoom, as the camera reads it, src/sim/rider/index.ts);
 *      on an axis where the rectangle is larger than the map and the stretch on both sides, half of what is
 *      over in place of the stretch (rule 3).
 *    PICK (the camera's hold of rule 1 and rule 3 is ordered of the sim and is not on main; today's hold
 *    reads the window on all four sides, src/sim/rider/index.ts heldAtEdge): the surplus of an axis is read
 *    on the window for the three sides with no strip, which is today's hold and never less than the HUD-clear
 *    rectangle's, and on the HUD-clear rectangle, with the strip's depth, for the top side, which is never
 *    less than today's; so nothing is void under either hold. To undo: the window's span for the clear one.
 *    The depth reads the view's size, strip and zoom and never its place: a wall does not change as the
 *    camera moves.
 */
/**
 * The beat the rules send when an escape ends (src/sim/contract/events.ts, ENEMY_BEATS; SOUND.md, E034; the
 * enemies' plunderer.ts, escapes): on a walled field, the tick a body's middle is past a gate's line.
 */
export const BEAT_ESCAPE: EnemyBeat = 'escape';

export const MAP_WALL: SolidClass = 'wall';
export const MAP_GATE: SolidClass = 'gate';
export const MAP_WALL_IDS = { x0: -1, x1: -2, y0: -3, y1: -4 } as const;
export function mapWallDepthL(shownL: number = settingNumber('camera_wall_overscan_L')): number {
  return shownL + settingNumber('camera_wall_overscan_L');
}
/** The depth of each wall of a walled map, by its side (MAP_WALL_IDS' names). */
export interface MapWallDepths { x0: number; x1: number; y0: number; y1: number }
export function mapWallDepths(b: Bounds, view: State['view'], out: MapWallDepths): MapWallDepths {
  const past = settingNumber('camera_wall_overscan_L');
  const strip = view.base.hudTop * view.zoom;
  // Half of what a span has over the map and nothing less than the stretch; an open axis has no map's width.
  const shown = (span: number, lo: number | null, hi: number | null): number =>
    lo === null || hi === null ? past : Math.max(past, (span - (hi - lo)) / 2);
  const acrossX = mapWallDepthL(shown(view.w, b.x0, b.x1));
  out.x0 = acrossX;
  out.x1 = acrossX;
  out.y0 = mapWallDepthL(strip + shown(view.h - strip, b.y0, b.y1));
  out.y1 = mapWallDepthL(shown(view.h, b.y0, b.y1));
  return out;
}

export const DAMAGE_CLASSES = ['Graze', 'Hit', 'Heavy', 'Crushing'] as const satisfies readonly DamageClass[];

let veteranFrom = -1;

/**
 * The level of a land from which its named elites wear the veteran trim (game-plan/ENEMIES-elites.md l.24:
 * "Starting on Level 6 of each land, named elites appear in veteran trim"). The number is read off the plan's
 * own cards: each named elite's card holds a line "Veteran trim from Level N", and they all name one level;
 * where they do not, or none does, this throws by name. PICK (src/data/ holds no setting of that level, and
 * the rules know no veteran: the cards' line is the one place the data carries the number).
 */
export function veteranFromLevel(): number {
  if (veteranFrom < 0) {
    const found = new Set<number>();
    for (const card of enemyCards) {
      for (const label of Object.keys(card.fields)) {
        const m = /^Veteran trim from Level (\d+)/.exec(label);
        if (m) found.add(Number(m[1]));
      }
    }
    if (found.size !== 1) throw new Error(`The named elites' cards name ${found.size} levels for the veteran trim (the line "Veteran trim from Level N"): the scene needs exactly one`);
    veteranFrom = [...found][0]!;
  }
  return veteranFrom;
}

/** The kinds of geometry of a weapon's shape (src/sim/contract/types.ts, AnyShape), and its phases (WeaponShape.phase). */
export const WEAPON_SHAPES = ['circle', 'capsule', 'sector', 'ring', 'box'] as const satisfies readonly AnyShape['kind'][];
export const WEAPON_SHAPE_PHASES = ['tell', 'armed', 'live'] as const satisfies readonly WeaponShape['phase'][];

/**
 * The shield of the Unbroken Charge (game-plan/BALANCE-weapons.md l.1100, "while couched the shield also
 * blocks one enemy hit"; the lead's order of Dec 5, 2026, 2:05 AM MT; the effects' painter's words of 2:08 AM
 * MT, the mapper's row O961): items of the kind `shape`, the fusion's look, the shape `sector`, at the
 * knight, told apart by `state`.
 * - CHARGE_BLOCK, the scene's own: one item from the tick of the rules' beat `block` of the fusion
 *   (src/sim/contract/events.ts, weaponFired) for the ticks a spark lives, following the knight: x, y his
 *   shown place, `angle` his facing in radians, `t` the share of that life gone (0 on the block's tick), and
 *   as every shape `value` the slot, `form` the slot's form, `stateSince` the block's tick. No size and no
 *   arc: the painter's own.
 *   PICK (the painter's words: "for as many ticks as my spark of a guarded hit lives (my own number, by
 *   name)"; no plan line gives the flash a length): the life of the scene's own spark (standin-style.ts,
 *   LIFE_S.spark), the ticks the item of a guarded hit's spark is listed, so the two end on one picture.
 *   To undo: the life handed at model.ts, shapes.
 * - CHARGE_ARMED, the rules': a shape of the rules' list in the phase `armed` ("'armed' while it waits",
 *   src/sim/weapons/frame.ts) is listed as every shape is, but for two things: it is not listed on a
 *   picture where the block's item is ("While `block` is listed `armed` is not"), and it is not kept on
 *   after it left the rules' list ("ends on the first [tick] that is not"). The rules lay no such shape yet:
 *   what says the block would take the next hit lies in the weapon's own bag, which the scene does not
 *   read. A need of the weapons' rules, asked of the lead on Dec 5, 2026.
 */
export const CHARGE_LOOK = 'unbroken_charge';
/** The Knight's Lance: the look of its shapes, the weapon's id (src/sim/weapons/knight_lance.ts). */
export const LANCE_LOOK = 'knight_lance';
/** The Frost Horn: the look of its shapes, the weapon's id (src/sim/weapons/frost_horn.ts), plain and evolved alike. */
export const HORN_LOOK = 'frost_horn';
/** The Blight Curse: the look of its shapes, the weapon's id (src/sim/weapons/blight_curse.ts), plain and evolved alike. */
export const CURSE_LOOK = 'blight_curse';
/** The Saint's Ray: the look of its shapes, the weapon's id (src/sim/weapons/saints_ray.ts), plain and evolved alike. */
export const RAY_LOOK = 'saints_ray';
/** The Spiked Flail: the look of its shapes, the weapon's id (src/sim/weapons/spiked_flail.ts), plain and evolved alike. */
export const FLAIL_LOOK = 'spiked_flail';
/** The Comet Flail: the look of its shapes, the fusion's id (src/sim/weapons/comet_flail.ts). */
export const COMET_LOOK = 'comet_flail';
/** The Fireball: the look of its shapes, the weapon's id (src/sim/weapons/fireball.ts), plain and evolved alike. */
export const FIREBALL_LOOK = 'fireball';
/** The Thunder Bell's name, and so the look of its bolts (src/sim/weapons/thunder_bell.ts). */
export const BELL_LOOK = 'thunder_bell';
export const CHARGE_SHIELD_SHAPE = 'sector' satisfies AnyShape['kind'];
export const CHARGE_ARMED = 'armed' satisfies WeaponShape['phase'];
export const CHARGE_BLOCK = 'block' satisfies WeaponBeat;

/**
 * THE SHATTER OF THE FROSTFIRE MAELSTROM (game-plan/BALANCE-weapons.md l.1115, "a foe still Frozen when it is
 * hit shatters"; game-plan/SOUND.md l.349; the effects' painter's ask of Dec 9, 2026, 8:37 PM MT, mine to
 * answer by the lead's mail sc58 of 8:59 PM MT: "an item listed at that place from the beat's tick, for a
 * short show on the scene's own clock ... look `frostfire_maelstrom`, with a word I can tell it by"). The
 * rules send the weapon's beat `shatter` with the foe's place and lay no shape
 * (src/sim/weapons/frostfire_maelstrom.ts), so the scene lists one item of the kind `shape` for each such
 * beat, as the Charge's block is one (CHARGE_BLOCK): the weapon's look, the shape `circle` with no size (a
 * place; the painter's own size), `state` the beat's own word, `x`, `y` the beat's place (where the foe
 * stood: the event names no body, so the item does not follow one), `x2`, `y2` the knight's shown place as
 * on every circle (R48), `stateSince` the beat's tick, `t` the share of its life gone (0 on the beat's
 * tick), `value` the slot, `form` the slot's form. Its id is one no shape of the rules and no block bears:
 * MAELSTROM_SHATTER_ID_FROM and down, one for each show that stands.
 * PICKS: (1) its life is the scene's own burst's (standin-style.ts, LIFE_S.burst; the painter's words: "the
 * burst's life is the nearest thing you hold"). To undo: the life at model.ts, shapes. (2) It lies over
 * the struck foe but below the danger lines and knight. (3) It is listed
 * only where a painter answers the weapon's look: the scene has no stand-in for it.
 */
export const MAELSTROM_LOOK = 'frostfire_maelstrom';
export const MAELSTROM_SHATTER = 'shatter' satisfies WeaponBeat;
export const MAELSTROM_SHATTER_SHAPE = 'circle' satisfies AnyShape['kind'];
export const MAELSTROM_SHATTER_ID_FROM = -1024;
/** True for the item of the Charge's shield, in either state. */
export function isChargeShield(it: { look: string; shape?: string | undefined }): boolean {
  return it.look === CHARGE_LOOK && it.shape === CHARGE_SHIELD_SHAPE;
}

/**
 * How long the scene lists a weapon's shape on after it left the rules' list, in seconds of the rules' clock.
 * PICK (kit/REQUESTS.md R24, "kept a short named time after `until`", names no length, and no setting of
 * the plan does): 0.1 s, the life of the scene's own trace of a hit, which stood for a weapon's swing until
 * the shapes came. A number of the scene's drawing, not of the game: no rule reads it.
 * One sort of shape is listed longer (kit/REQUESTS.md R91; model.ts, keptAfter): a mutation line's circle of
 * one tick, the ticks of standin-style.ts LIFE_S.burst in all (not the life of a death's burst,
 * deathBurstTicks: the lead's ruling of Dec 7, 2026, 3:12 AM MT).
 */
export const SHAPE_KEPT_S = 0.1;

/** The phase of a weapon's shape that hurts (src/sim/contract/types.ts, WeaponShape.phase). */
export const SHAPE_LIVE = 'live' satisfies WeaponShape['phase'];

/**
 * The knight's weapons' shapes that the scene lists on, after they left the rules' list, FOR AS LONG AS THE
 * RULES TOLD THEM LIVE, each by its look and the kind of its shape (the effects' painter's ask of Dec 6,
 * 2026, 10:38 AM MT, row 2: "[LANCE_LOOK, 'capsule'] kept for the thrust's own live time (8 ticks by the
 * rules' data today, read by its name, not typed)"; the lead's yes of 10:37 AM MT: "the kept length is the
 * shape's own told life (its until less its from), no row of the data typed; the kept lane stays in the
 * world where it lay on its last live step ... and does not turn with him"): the Lance's lane, the jab's
 * and the couched thrust's alike, each its own time.
 * PICK (the two mails name one length two ways: "8 ticks" is the lane's ticks with both ends counted,
 * `until` less `from` and the tick of `from` itself; "its until less its from" alone is one fewer): the
 * ticks it was live, both ends counted, as a shape of one tick is live one tick (src/sim/contract/ticks.ts,
 * "every timer counts from the tick it starts"). To undo: the one sum in model.ts, keptAfter.
 * PICK (the ask names the thrust's LIVE time; the Lance lays its wind-up as a capsule of the same look in
 * the phase `tell`, src/sim/weapons/knight_lance.ts): the row is of a shape in the phase SHAPE_LIVE; the
 * wind-up's capsule is kept the scene's short time, as it was. To undo: drop the phase from keptAfter.
 */
export const SHAPES_KEPT_THEIR_LIFE: readonly (readonly [look: string, shape: AnyShape['kind']])[] = [
  [LANCE_LOOK, 'capsule'],
];

/** True for a weapon's shape of that look and kind that is kept on for as long as it was live (SHAPES_KEPT_THEIR_LIFE). */
export function isShapeKeptItsLife(look: string, shape: string | undefined): boolean {
  return SHAPES_KEPT_THEIR_LIFE.some(([l, k]) => l === look && k === shape);
}

/**
 * The longest whole life, in ticks, of a weapon's shape that is a SHORT SHOW of the rules: one the scene lets
 * run out on its own clock where the world stands (model.ts, shapes; the effects' painter's ask of Dec 6,
 * 2026, 1:13 AM MT, ruled by the lead at 1:12 AM MT: "the scene lets a short show of the rules run out on its
 * own clock while the hand is open"). A longer shape is a thing that stands in the world (a snare, a pool, a
 * burning path) and stands with it.
 * PICK (the ruling says "short" and names no length; game-plan/BALANCE-feel.md l.537, `card_input_delay_s`,
 * "Guard delay before level-up card buttons accept input"): the time a hand takes no pick in, at the plan's
 * start value, so a show this short has always run out whole before a hand can close and nothing of it is
 * left to come back. The data's value is read, never the player's own choice of the setting: no setting of
 * the player's changes what is drawn. To undo: another named length here.
 */
export function shortShowTicks(): number {
  return ticksOf(settingNumber('card_input_delay_s'));
}

/**
 * WHEN A SHOW OF THE RULES RUNS OUT ON THE SCENE'S OWN CLOCK UNDER A STOPPED WORLD (the lead's order of Dec
 * 7, 2026, 2:23 AM MT, on the weapons builder's measure: the Frost Horn's gust, live from tick 12733 to
 * 12747, ran its look out under a hand opened on tick 12737, and when the world went on the rules listed it
 * ten ticks more, where it still struck, with no picture: "a look of a shape stands by the WORLD's ticks
 * while the world stands under a hand, a pause or a chest, and goes on from where it stood"). The three
 * words:
 *  - `always`: as it stood before the order (the ruling of Dec 6, 2026, 1:12 AM MT): every show runs out
 *    by the gate's ticks from the step the world stops, and does not come back;
 *  - `spent`: a show WITH LIFE LEFT in the world (its `until` ahead of the world's tick) stands with the
 *    world and goes on from where it stood; one ON ITS LAST TICK when the world stops runs out by the
 *    gate's ticks, and so does every show after a run's END;
 *  - `never`: no show runs out but after a run's end: one on its last tick hangs for the whole stand.
 * PICK (the order says "a look of a shape stands" and names no show on its last tick; the rulings of Dec 6,
 * 2026, 2:10 and 2:34 AM MT, T51, src/sim/contract/types.ts at WeaponShape.show: "a show of ONE step ...
 * could not be told from a standing thing's first step by its ticks alone, so it hung through the stand";
 * the order's fault is a look gone while its shape still strikes): `spent`. A show on its last tick is
 * listed by the rules no more when the world goes on and strikes no more, so nothing of it is left to "go
 * on from where it stood", and running it out keeps the cure of T51 whole (a burst of one step does not hang
 * behind the cards). And after a run's end the world never goes on (the order names a hand, a pause and a
 * chest; the lead's ruling of Dec 6, 2026, 6:08 PM MT has every mark run out after the end). To undo: the
 * word below; `never` is the order to the letter, `always` the state before it.
 */
export const SHOW_RUNS_OUT = { always: 'always', spent: 'spent', never: 'never' } as const;
export type ShowRunsOut = (typeof SHOW_RUNS_OUT)[keyof typeof SHOW_RUNS_OUT];
export const SHOW_RUNS_OUT_WHEN: ShowRunsOut = SHOW_RUNS_OUT.spent;

/**
 * THE RUNE STONES' TWO LINES (the effects' painter's ask of Dec 6, 2026, 2:47 AM MT, in the scene's order by
 * the lead's mail of 3:15 AM MT):
 * (A) "On the rules' event `weaponFired` whose weapon is `rune_stones` and beat `bounce` ...: one item `ring`
 *     of a new look `stoneBounce` at e.pos for the scene's spark life, with the stone's new way as `angle`
 *     if at hand."
 * (B) "For a weapon's shape with `flight` whose shape is a circle: ... `angle` = atan2(dy, dx) and `size2` =
 *     the step's length in L (0 = not told)."
 * PICKS: (1) the look is NOT one of RING_LOOKS (the effects' own list is held equal to that one by
 * tests/world/effects/rings.test.ts, and a word added on one side alone turns it red): it is a look of its
 * own on the kind `ring`, as RING_GOING and RING_COMING are; a painter is named for it by
 * ('ring', RING_STONE_BOUNCE). To undo: the word into RING_LOOK_WORDS on the day the effects' list has it.
 * (2) The stone's new way is the event's own `way` where the rules tell one (T55; src/sim/contract/events.ts,
 * weaponFired.way, which came of this need): `angle` that way and `size2` WAY_TOLD; where the event tells none
 * (a return on a lone target), `angle` 0 and `size2` WAY_NOT_TOLD: the scene does not guess which of the
 * stones in flight bounced. `stateSince` is the rules' tick of the bounce. (3) It is listed among the scene's own marks, where every ring that
 * is no take's is (over the knight). (4) Its size is the scene's loose length, a spark's.
 */
export const RUNE_STONES_LOOK = 'rune_stones';
export const RUNE_STONES_BOUNCE = 'bounce' satisfies WeaponBeat;
export const RING_STONE_BOUNCE = 'stoneBounce';

/**
 * A RUNE STONE THAT IS SPENT IS LISTED ON FOR THE TIME OF ITS OWN CUE (row O2866 of the keeper's list, "A RUNE
 * STONE LET GO FADES WHERE IT STANDS WITH NO TRACE"; the effects' painter's ask of Dec 12, 2026, 6:17 PM MT: "a
 * circle of the look `rune_stones` that the rules list no more is listed on, with `endAt` and `keptUntil` as
 * now, for the ticks of the plan's own time of a stone spent, read by name from src/data ..., in place of the
 * scene's short time SHAPE_KEPT_S"). The plan's sound of a stone's end is "A small stone crumbling to grit: a
 * soft dry crunch and a short sift of sand" (game-plan/sound/cues.tsv, the cue named here); its picture was
 * listed the scene's short time (kit/FAULTS.md: picture and sound out of step). The painter reads the kept
 * time off the item (`keptUntil` less `endAt`) and types none; no new word is on the item.
 * PICK (rule 24; the plan names no other time for a stone's end): the length of the cue the data lays on the
 * weapon's beat `end` (src/data/sound-triggers.json; RUNE_STONES_END), as the shuffle dust reads its step's
 * cue (SHUFFLE_STEP_CUE). To undo: the one line of model.ts, keptAfter.
 * PICK (the ask names the look `rune_stones` alone; the data lays the same cue on the evolved stones' end): the
 * circle of this look alone; every other shape is kept as it was. To undo: isSpentStone.
 */
export const RUNE_STONES_END = 'end' satisfies WeaponBeat;
export const STONE_SPENT_CUE = 'W040' satisfies SoundCueId;
/** How many ticks a spent stone is listed on: the length of its cue in the data's sound list. */
export function stoneSpentTicks(): number {
  return ticksOf(Number(soundCues[STONE_SPENT_CUE].length_s));
}
/** True for a weapon's shape that is a Rune Stone: the circle of the stones' look (STONE_SPENT_CUE). */
export function isSpentStone(look: string, shape: string | undefined): boolean {
  return look === RUNE_STONES_LOOK && shape === 'circle';
}

/**
 * THE OGRE'S SHUFFLE DUST (the effects' painter's row of Dec 7, 2026, 7:10 AM MT, by the lead's rulings of
 * 5:57 AM and 6:47 AM MT: "under the marks and under the bodies"; card game-plan/boss-cards/
 * LA1-borderland-keep.md l.37: "It turns to face the rider on heavy shuffle steps, one step for every 30
 * degrees ... every step kicks a puff of dust"):
 * "on each tick the rules say the event `bossBeat` with moment `B016` for the fight's body ..., the scene
 * says ONE item of that step and keeps it for the life of that cue (the cue B016's `length_s` of the sound
 * list in src/data, in ticks; no number typed), then drops it. The item says: (1) x, y: his ground point ON
 * THE STEP'S TICK, never moved after ...; (2) r: his body radius; (3) his bearing to the rider on that tick;
 * (4) way: the sign of his turn on that tick (+1 as the angle grows, the rules' own sign) ...; (5) from: the
 * step's tick ... More than one lives at once ...: each its own item. Under Reduce Motion and with Flashing
 * off: the same item, unchanged ... The item's kind and the look's name are yours".
 * THE ITEM: kind `ring`, look `shuffleDust`, a look of its own on the kind and in no list of the effects'
 * (as RING_STONE_BOUNCE is; a painter is named for it by ('ring', RING_SHUFFLE_DUST)): `x`, `y` his place
 * of the step's tick; `size` his radius; `angle` his bearing to the rider on that tick, as atan2(dy, dx) on
 * the state's ground; `facing` the sign of his turn on that tick, 1 as the angle grows (clockwise as the
 * player sees it, the word's own sense on a shape), -1 the other way; `stateSince` the step's tick; `t` the
 * share of its life gone; `id` its own; `flags` 0, under Reduce motion too.
 * The cue is named by its id of the plan's sound list, as the rules name the moment (src/sim/boss/
 * breaker-la1.ts, `sayMoment(ctx, boss, 'B016')`): an id, no measure, held a cue of the data by its type.
 * PICKS, each with what undoes it:
 *  (a) THE SIGN. The event tells no way and the scene reads no bag for it: the sign is reckoned from the
 *      places of the state, his bearing to the rider on the step's tick less the bearing of their places of
 *      the tick before (Enemy.prev, Rider.prev), brought into the half turn; no turn at all reads 1. The
 *      rules count the same turn tick by tick and step when its sum reaches the stride, so the tick's turn
 *      has the step's sign (tests/scenes/level/shuffle-dust.test.ts holds the two equal on a real ride). A
 *      need of the contract stands (the report): the step's way as a word of the event. To undo: model.ts,
 *      onEvent, bossBeat.
 *  (b) WHOSE STEP: any body the rules say the moment for (the data pairs the cue with the Ogre alone); a
 *      body that is not on the field on that tick lays none.
 *  (c) THE CLOCK: the gate's count, as every mark of the scene's own ages (Effect.born): where the world
 *      stands the puff settles on. `stateSince` is the rules' tick of the step, as the stone's bounce says its.
 *  (d) THE ORDER among what lies there: after the Level Up ring and before the knight's weapons' shapes
 *      that lie under the marks (the Pyre Nova's ring, the wing's light): his fire over the dust. To undo:
 *      move the one line of model.ts, list.
 *  (e) THE STAND-IN, where no painter is named: the stone bounce's own, a harmless ring of dashes in a
 *      spark's white. No new colour and no new length.
 */
export const RING_SHUFFLE_DUST = 'shuffleDust';
export const SHUFFLE_STEP_CUE = 'B016' satisfies SoundCueId;
/** How many ticks a puff of the shuffle dust is listed: the length of the step's cue in the data's sound list. */
export function shuffleDustTicks(): number {
  return ticksOf(Number(soundCues[SHUFFLE_STEP_CUE].length_s));
}
/**
 * THE BADGER'S HOOF DUST (the lead's row of Dec 7, 2026, 12:39 PM MT, on the effects' painter's word of 12:30
 * PM MT; game-plan/boss-cards/LA1-borderland-keep.md l.93, "Through each throw's tell its nose and whiskers
 * twitch toward the rider's hoofbeats, and a small ring of hoof-dust puffs under the horse with every stride.
 * When the horse stops, the puffs stop"):
 * "a ring of the look hoofDust for each stride of the gallop that falls while a tell of the Keg Lob is on and
 * the knight is not still; the stride by the exported pair of the effects painter, strideFallsOn(tick) and
 * strideTicks() of src/world/effects/hoof.ts ..., no formula copied; the still knight read through the reader
 * of the boss builder, holdStillOwn(fight), never the bag by its key ...; x, y his ground place on that step,
 * never moved; size his radius; facing that of his item; stateSince the step of the stride; listed under the
 * danger marks and the bodies, over the floor, as shuffleDust; NONE born from the step he stands."
 * THE ITEM: kind `ring`, look `hoofDust`, a look of its own on the kind and in no list of the effects' (as
 * RING_SHUFFLE_DUST is; a painter is named for it by ('ring', RING_HOOF_DUST)): `x`, `y` the knight's place of
 * the stride's tick; `size` his radius; `facing` the facing his own item says on that tick; `stateSince` the
 * stride's tick; `t` the share gone of one stride of the gallop (strideTicks(), the item's life); `id` its
 * own; `flags` 0, under Reduce motion too. What decides a stride is born is hoof-dust.ts, with its PICKS.
 */
export const RING_HOOF_DUST = 'hoofDust';
/**
 * THE MOTH'S DUST CLOUD (the keeper's row O338; the effects' painter's ask of Dec 12, 2026, 11:56 PM MT, row
 * O3531, set right Dec 13, 12:38 AM MT; game-plan/boss-cards/LA7-gloaming-glade.md l.137, "a soft grey dust
 * cloud hangs where the ring was for `deathshead.cloud_life_s` = 3.0 s", l.138, "Then it fans the cloud away
 * with its wings", l.140, "the cloud never moves, never slows the knight, and never hides a mark"):
 * THE ITEM: kind `ring`, look `dustCloud`, a look of its own on the kind (a painter is named for it by
 * ('ring', RING_DUST_CLOUD)); one for each cloud the rules keep (src/sim/boss/skylord-la7.ts, DustOwn.clouds).
 *  - WHILE IT HANGS: `state` the word `hangs`; `id` its own, held for the cloud's whole time; `x`, `y` its
 *    middle and `size` its radius, never moved; `stateSince` the tick it burst; `t` the share gone of
 *    `deathshead.cloud_life_s`, 1 at the most; `until` the tick it drifts away at.
 *  - WHILE THE MOTH IS LOST AT IT: the same item with NO `until`. The rules hold that cloud past its time,
 *    "until the Moth fans it away" (skylord-la7.ts, the PICK at `tick`): its end is not known, and `t`
 *    stands at 1 once its time has run.
 *    `value` is the tick that search began at, as the scene saw it (dust-cloud.ts, the PICK 3 there; the
 *    effects' painter's ask of Dec 13, 2026, 1:26 AM MT: a cloud that thins in the last share of its life
 *    comes back from that tick on, not in one picture); 0 on a cloud the Moth is not lost at and where the
 *    scene was told of no search.
 *  - FANNED AWAY: `state` the word `fanned`, the same `id`, `x`, `y` and `size`; `stateSince` the tick the
 *    rules took it out (the tick they say the moment of the cue `moth_wings_fan`, B317); `angle` the way
 *    from the Moth's middle to the cloud's middle on that tick, in radians as atan2(dy, dx) on the state's
 *    ground, with `size2` WAY_TOLD (WAY_NOT_TOLD and `angle` 0 where the state holds no body of the fight
 *    on that tick); `t` the share gone of that cue's length in the data's sound list; then dropped.
 *  - A cloud whose time ran is dropped on the tick the rules take it out; no item tells that end (`t` came
 *    to 1 and `until` named the tick).
 *  - `flags`: the bit of Reduce motion while the option is on, as every ring but the two dusts above (the
 *    painter's word of 12:38 AM MT: "under Reduce Motion still puffs, a soft coming and going").
 *  - WHERE: over the floor and what lies flat on it, under every danger mark, shadow, missile, body and the
 *    knight (l.140; the todo of tests/sim/boss/skylord-la7.test.ts, "any mark inside the cloud is drawn on
 *    top of the haze").
 *  - WITH NO PAINTER OF THE LOOK BY A LINE OF ITS OWN NOTHING IS LISTED, as a fight's grounds are asked
 *    (model.ts, fightGrounds; the lead's word of Dec 8, 2026, 5:37 AM MT: "do not build a stand-in look").
 * THE PICKS OF THE ITEM (the card and the ask name none of these; each with its undo, each marked here):
 *  PICK (a). HOW LONG THE FANNED ITEM IS LISTED (l.138 gives the fan no length; the painter asks "its END told
 *      (life or fan `moth_wings_fan`...)"): the length of the cue B317 in the data's sound list, as the
 *      shuffle dust takes its step's cue. To undo: dustFanTicks().
 *  PICK (b). THE WAY OF THE FAN in `angle` (the ask: "bearing in `angle`", of nothing named): from the Moth to the
 *      cloud, the way its wings blow the dust. To undo: the one line of model.ts at the fan.
 *  PICK (c). THE END BY ITS TIME IS NO ITEM (the ask leaves "a state or own item" to the scene): the hanging item
 *      says its end before it comes (`until`, `t`), so nothing is listed after it. To undo: an effect at
 *      the drop, as the fan's.
 *  PICK (d). THE LOST CLOUD SAYS NO `until` (no line names how a painter knows a cloud is held past its time):
 *      absent, not a tick that has gone by. To undo: the one condition of model.ts, dustCloudsHang.
 *  PICK (e). AMONG THE FLOOR'S OWN THINGS (no line orders it with a splash, the Level Up ring or the two dusts):
 *      after them, before the knight's weapons' shapes that lie under the marks, which are marks of his
 *      and so "on top of the haze". To undo: move the two lines of model.ts, list.
 */
export const RING_DUST_CLOUD = 'dustCloud';
export const DUST_CLOUD_HANGS = 'hangs';
export const DUST_CLOUD_FANNED = 'fanned';
export const DUST_FAN_CUE = 'B317' satisfies SoundCueId;
/** How many ticks a cloud of the Moth's dust hangs: `deathshead.cloud_life_s` (the rules reckon its end the same way, skylord-la7.ts, landed). */
export function dustCloudTicks(): number {
  return ticksOf(settingNumber('deathshead.cloud_life_s'));
}
/** How many ticks a fanned cloud is listed: the length of the fan's cue in the data's sound list (PICK (a)). */
export function dustFanTicks(): number {
  return ticksOf(Number(soundCues[DUST_FAN_CUE].length_s));
}
/**
 * WHETHER `angle` TELLS A WAY, in `size2` of a ring of the look `stoneBounce` (src/contracts/world.ts, the
 * sentence at that look: "`size2` 1 where `angle` is told, `size2` 0 and `angle` 0 where it is not. So a
 * painter reads `size2` before `angle`"): the contract's two words, no number of the game.
 */
export const WAY_TOLD = 1;
export const WAY_NOT_TOLD = 0;

/**
 * WHEN A SMALL HEALTH BAR IS LIFTED OVER A RAISED POSE, AND HOW (the lead's ruling of Dec 6, 2026, 4:21 AM MT,
 * on the clip of the Ironclad Captain's strike: "a lift that lasts a tenth of a second is a twitch at the
 * very instant the eye should be on the weapon; the tip over the bar for six frames is no fault. So: (a) NO
 * LIFT for a pose that stands fewer than 20 steps: the bar keeps its place and is drawn over the weapon. (b)
 * A lift for a pose of 20 steps or more is kept (the Ogre's raised club was the fault it cures), and it
 * EASES: up over 8 steps, down over 8 steps, never in one step; the frozen body's lift the same").
 * The two counts are the ruling's own, in steps of the rules, read from the data by their names
 * (kit/addenda/039; the settings `bar_lift_pose_steps` and `bar_lift_ease_steps`, in the data since round
 * T52; the data builder's row of Dec 6, 2026, 11:23 AM MT). The PICK that typed them here is gone.
 */
export const BAR_LIFT_POSE_STEPS = settingNumber('bar_lift_pose_steps');
export const BAR_LIFT_EASE_STEPS = settingNumber('bar_lift_ease_steps');

/**
 * The role word of a lord's fight (src/sim/contract/types.ts, BossFight.role: "a lord fills 'lord'"; the
 * events bossWarning and ringLocked carry it): a word of the rules' contract, which names it in prose alone.
 */
export const LORD_ROLE = 'lord';

/**
 * The stage the scene draws a fight in (src/sim/contract/types.ts, BossStage: "'break' is a lord's phase
 * break ... 'dying' runs for lord_death_s after victory locks"; the lead's order of Dec 4, 2026, 8:04 PM MT:
 * "a lord in a break or dying must draw as the fight draws: the ring kept at its place, the arena item in the
 * fight's form"). The lords' frame writes the two behind its switch (src/sim/boss/lords/seam.ts,
 * LORD_WRITES_BREAK_AND_DYING_STAGES), which is on: the state says 'break' and 'dying', and the scene draws
 * both as 'fight'. What a break or a death shows of its own is the fight's pose and the lords' moments, not the ring.
 */
export function drawnStage(stage: BossStage): 'warning' | 'fight' | 'dead' {
  return stage === 'break' || stage === 'dying' ? 'fight' : stage;
}

/** The four shapes of the contract. */
export const HAZARD_SHAPES = ['circle', 'capsule', 'sector', 'ring'] as const;
export type HazardShape = (typeof HAZARD_SHAPES)[number];

const HAZARD_LOOKS: Record<string, Record<string, string>> = {};
for (const shape of HAZARD_SHAPES) {
  HAZARD_LOOKS[shape] = {};
  for (const cls of DAMAGE_CLASSES) HAZARD_LOOKS[shape]![cls] = `${shape}.${cls}`;
}

/**
 * The look of an entry mark of a boss's call: where one of the called comes in (kit/REQUESTS.md R27). A word
 * of its own, so that a painter tells it from an event's mark, whose look is its shape.
 */
export const WARNING_ENTRY = 'entry';

/**
 * The look the scene lays an entry mark with: the word of its own again. It was a circle's from the lead's
 * order of Dec 3, 2026, 7:50 AM MT (a stop-gap: the marks' painter had no case for `entry` and the picture
 * threw in the Giant Boar Raider's War Cry) until the painter's case stood on main (src/world/marks/paint.ts,
 * ENTRY_LOOK, read on main 2b954df4).
 */
export const ENTRY_MARK_LOOK: string = WARNING_ENTRY;

/**
 * The look of the mark of a hazard whose effect is solid (the manager's BUILD-30, point 2 (f); the lead's
 * order of Dec 3, 2026, 10:41 AM MT): the tell of a thing that will stand solid and hurts nobody, "neutral
 * broken tan bracket ... No arrows, red fill or glow" (game-plan/ENEMIES-behaviours.md l.562), with none of
 * danger's shapes (game-plan/LEAD-RULINGS.md l.377, LR290: no flat fill, no closed loop). A word of its own,
 * so that a painter tells it from an event's mark, which is painted as a danger mark. The item says its
 * geometry in `shape`, with the fields of that geometry as a hazard's item has them.
 * PICK (src/contracts/world.ts, WorldItem: the seam has no word for it yet): the look `solid` on the row
 * `warning`. To undo: this word and its case in table.ts.
 */
export const WARNING_SOLID = 'solid';

/**
 * The look of the mark of a hazard that has an effect and is no solid (the lead's ruling of Dec 3, 2026,
 * 11:34 AM MT, on a fault seen on main's built page: the Sapper's Dead Fuse and the Captain's Shield-Wall
 * Rally, both effect none, were painted as crimson danger circles, because they wore their shape's look, the
 * look of an event's warning, which is an approved danger family): "No hazard with an effect is listed under
 * a danger look (the contract's own word, src/sim/contract/types.ts l.776 to l.778): effect none goes under a
 * look `neutral` on `warning`, its geometry in `shape`, as `solid` has; an event's warning (no effect, raw 0)
 * keeps its shape's look; a slow hazard gets a look of its own when its first maker writes one, never a
 * danger look." The item says its geometry in `shape`, with the fields of that geometry as a hazard's item
 * has them.
 * PICK (the ruling above names no look for a slow hazard before its maker writes one, and forbids a danger
 * look): until then a slow hazard is listed under `neutral` too. To undo: isPlainNeutral below.
 * The plan gives some of these marks a look of their own ("a neutral broken spark at the death point",
 * game-plan/ENEMIES-behaviours.md l.302; the bone-gold aura, game-plan/ENEMIES-elites.md l.568). A hazard
 * names its mark since kit/REQUESTS.md R71 (src/sim/contract/types.ts, Hazard.mark and NEUTRAL_MARK_KINDS),
 * and the scene hands the printed word on in the item's `mark` (model.ts, hazard: `it.mark = printed.kind`);
 * it reads neither the attack's name nor the bag. Where a maker writes no word yet (the lead's mail of Dec 5,
 * 2026, 4:22 AM MT: the `aura` is the elites' builder's to write, the `spark` the enemies' builder's),
 * `neutral` is one look for all of them, as before.
 */
export const WARNING_NEUTRAL = 'neutral';

/** The contract's word of a broken neutral aura about a body (src/sim/contract/types.ts, NEUTRAL_MARK_KINDS), as the item's `mark` carries it. */
export const AURA_MARK = 'aura' satisfies NeutralMarkKind;

/**
 * THE GAP BETWEEN AN AURA'S LINE, WHERE IT BEGINS, AND THE SMALL BAR OF THE BODY IT STANDS ABOUT, in L (the
 * lead's rulings of Dec 6, 2026, 9:58 AM MT: "the Rally's aura rim begins clear of the boss's bar by a named
 * gap; the bar stays", and of 10:23 AM MT on the sheet of both ways: "THE GAP 0.10 L: YOUR PICK YES, as a
 * NAMED value of the scene's in one place with its PICK line (not typed where it is used), the same in L in
 * every window"). The scene writes the bar's farthest corner from the aura's middle and this gap as the
 * item's `size2` (model.ts, auraBegins; src/contracts/world.ts, WorldItem.size2 on an aura: the radius the
 * whole of the line stands outside when it begins); the line's breadth is the painter's alone.
 * PICK (no line of the plan names a gap between a harmless cue and a body's bar; game-plan/ENEMIES-elites.md
 * l.43 gives the aura its radius and its time alone): a tenth of a L, the gap of way A on that sheet (MEASURED
 * there from the drawn pictures: 9, 10 and 13 px on the computer, the upright phone and the iPad). To undo:
 * this one value; 0 lays the line against the bar's corner.
 */
export const AURA_BAR_GAP_L = 0.1;

/**
 * Every look of the row `warning`: the four shapes of an event's mark, the entry mark, a solid's mark, the
 * mark of every other hazard with an effect.
 */
export const WARNING_LOOKS: readonly string[] = [...HAZARD_SHAPES, WARNING_ENTRY, WARNING_SOLID, WARNING_NEUTRAL];

/**
 * The looks of the row `warning` that a painter paints in a danger family: an event's warning, by its shape
 * (the approved event marks). No hazard with an effect is listed under one of them (WARNING_NEUTRAL).
 */
export const WARNING_DANGER_LOOKS: readonly string[] = HAZARD_SHAPES;

/**
 * The word of a hazard's effect that makes it solid for a time and hurts nobody. The contract of this
 * branch's base has the effects `none` and `slow` (src/sim/contract/types.ts, Hazard.effect); `solid` is the
 * contract owner's next (the manager's BUILD-30, point 2), so it is read here as a word and no type is bent.
 */
export const EFFECT_SOLID = 'solid';

/**
 * True for a hazard that is no danger mark and is drawn in the neutral family: one that deals nothing
 * (Hazard.raw 0, revision 1 of the contract; BALANCE.md l.325 to l.327), or one with an effect ("a hazard
 * with `effect` never hurts: step 10 skips it, and it is no danger mark", src/sim/contract/types.ts, H4 and
 * H5), whatever its raw says (the lead's order of Dec 3, 2026, 10:41 AM MT: "neutral is read from the effect
 * too").
 * Every effect reads so, `slow` with them: the contract's own word (types.ts, H4 and H5, "it is no danger
 * mark"; the lead's reading of Dec 3, 2026, 11:02 AM MT: no pick).
 */
export function isNeutralHazard(h: Hazard): boolean {
  return h.raw === 0 || h.effect !== undefined;
}

/**
 * True for a hazard with an effect that has no look of its own: every effect but solid (WARNING_NEUTRAL; a
 * slow hazard with them, a PICK said there). Such a hazard is listed under the look `neutral`.
 */
export function isPlainNeutral(h: Hazard): boolean {
  return h.effect !== undefined && !isSolidHazard(h);
}

/**
 * Whether the tell of a patch that hurts nobody is listed OVER its own maker while he stands on it (the
 * keeper's row O1730; the lead's ruling of Dec 12, 2026, 6:58 PM MT: "a fault; owner the scene builder").
 * game-plan/ENEMIES-elites.md l.111: the Alpha Dire Wolf's Briar Snag is laid "at the final completed lunge
 * stop", where he stands, a "warned neutral amber root patch", 0.90 L across under a body 0.86 L across: as
 * a `warning` among the marks it lay under his body for its whole tell, and the first a player saw of it was
 * when he stepped off.
 * ON: such a tell is listed once, not among the marks but after every body (model.ts, list: right before the
 * lines of the danger marks, so under them, under every health mark, under the knight and all after him),
 * the same item with the same fields; a painter lays it as before, over the body. From its first live tick
 * it is listed among the marks again, as every patch is.
 * To undo: this one word; with it off the list is as it was (SceneModel.tellOverMaker reads it; a test turns
 * it by name). tests/scenes/level/snag-over-maker.test.ts holds it.
 */
export const TELL_OVER_ITS_MAKER: boolean = true;

/**
 * True for a hazard whose tell its own maker hides (TELL_OVER_ITS_MAKER): in its tell, of the enemies'
 * module, with an effect that is no solid (isPlainNeutral: it hurts nobody), a whole circle, and the body
 * that made it (Hazard.ownerId) still among the enemies with his circle touching it.
 * PICK (the row names the wolf on his own snag): the maker alone, no other body; his circle of the rules
 * (Enemy.radius) at his place of the tick, not his picture's box, which the model does not know; a circle
 * alone, the one shape a body lays under itself today. To undo each: the clause of its name below.
 */
export function isTellUnderItsMaker(h: Hazard, enemies: readonly Enemy[]): boolean {
  if (h.phase !== 'tell' || h.owner !== 'enemies' || !isPlainNeutral(h)) return false;
  const s = h.shape;
  if (s.kind !== 'circle') return false;
  for (const e of enemies) if (e.id === h.ownerId) return Math.hypot(e.pos.x - s.x, e.pos.y - s.y) < e.radius + s.r;
  return false;
}

/** True for a hazard whose effect is solid (EFFECT_SOLID). */
export function isSolidHazard(h: Hazard): boolean {
  const effect: string | undefined = h.effect;
  return effect === EFFECT_SOLID;
}

/**
 * The order the danger marks are painted in: the word of `mark_draw_order`
 * (game-plan/GAME-PLAN-settings.md l.166: "the one that lands last is painted first, the one that lands
 * soonest is painted last, on top. Ties keep the order the attacks began in"), read from the data. The
 * model throws by name on a word it has no rule for.
 */
export const MARK_DRAW_ORDER: string = settingWord('mark_draw_order');

/**
 * How the washes of danger marks that lie over each other are painted: the word of `mark_overlap_paint`
 * (game-plan/GAME-PLAN-settings.md l.167: "The wash stacks once"), read from the data. The view throws by
 * name on a word it has no rule for.
 */
export const MARK_OVERLAP_PAINT: string = settingWord('mark_overlap_paint');

let washCap = -1;

/**
 * The most washes of danger marks one pixel carries: `mark_overlap_wash_cap` (GAME-PLAN-settings.md l.167,
 * "Floor under three or more also carries it twice, never more"). A whole number of 1 or more.
 */
export function markWashCap(): number {
  if (washCap < 0) {
    const cap = settingNumber('mark_overlap_wash_cap');
    if (!Number.isInteger(cap) || cap < 1) throw new Error(`mark_overlap_wash_cap is a whole number of 1 or more, got ${cap}`);
    washCap = cap;
  }
  return washCap;
}

/** The look of an event's warning mark: its shape. Throws by name on a shape the contract does not have. */
export function warningLook(shape: string): HazardShape {
  if ((HAZARD_SHAPES as readonly string[]).includes(shape)) return shape as HazardShape;
  throw new Error(`The scene has no row for a warning mark of the shape "${shape}": its rows are ${HAZARD_SHAPES.join(', ')}`);
}

/** The look of a hazard: its shape and its damage class, "<shape>.<class>". Throws by name on either unknown. */
export function hazardLook(shape: string, cls: string): string {
  const look = HAZARD_LOOKS[shape]?.[cls];
  if (!look) throw new Error(`The scene has no row for a hazard of the shape "${shape}" and the class "${cls}"`);
  return look;
}

/** The two halves of a hazard's look. */
export function hazardLookParts(look: string): { shape: HazardShape; cls: DamageClass } {
  const dot = look.indexOf('.');
  return { shape: look.slice(0, dot) as HazardShape, cls: look.slice(dot + 1) as DamageClass };
}

// ---------------------------------------------------------------------------------------------------
// The things on the ground

/** How many tiers a gem has: one more than the breaks of gem_tier_breaks. */
export function gemTiers(): number {
  return settingNumbers('gem_tier_breaks').length + 1;
}

/** The look of a gem of a tier. Throws on a tier the data does not make. */
export function gemLook(tier: number): string {
  if (!Number.isInteger(tier) || tier < 0 || tier >= gemTiers()) throw new Error(`The scene has no gem of tier ${tier}: gem_tier_breaks makes tiers 0 to ${gemTiers() - 1}`);
  return `tier${tier}`;
}

/** The colour of a gem's edge: the plan's own (gem_edge_rgb), as a number. */
export function gemEdgeColour(fallback: number): number {
  const m = /^#([0-9a-fA-F]{6})$/.exec(settingWord('gem_edge_rgb'));
  return m ? parseInt(m[1]!, 16) : fallback;
}

/**
 * How far a shot in flight is drawn above its ground point, in L (game-plan/BALANCE-feel.md l.198: "Shots in
 * flight are drawn lifted above their ground shadow by `shot_flight_height_L` ... The shadow marks the ground
 * point"). The item of a shot says the ground point (the rules' place): the lift is the drawing's, up the
 * screen, and the round the listed weapons give way in is about the drawn missile (the same file, l.206).
 * PICK (game-plan/BALANCE-feel.md l.204, "the shot appears at the painted muzzle of the S1 key ... and its
 * height eases to the flight height within its first `shot_settle_L` of travel": no painter names a muzzle
 * yet, and a hazard says no place it was loosed from): a shot is at the flight height from its first picture
 * to its last, with no easing. To undo: this function's readers take a height by the travel.
 */
export function shotLiftL(): number {
  return settingNumber('shot_flight_height_L');
}

/**
 * The shadow of a shot in flight, on its ground point (game-plan/BALANCE-feel.md l.200: "on the centre of the
 * collision disk, as wide as the disk and half as tall (`shot_shadow_w_share`, `shot_shadow_h_share`) ...
 * Colour the plan's contact-shadow colour ... strength `shot_shadow_alpha`"): its width and height as shares
 * of the disk's, its colour as a number and its strength. The soft edge (`shot_shadow_feather_L`) is the
 * painted shot's: a stand-in's shadow has a hard edge.
 */
export function shotShadow(): { wShare: number; hShare: number; colour: number; alpha: number } {
  const m = /^#([0-9a-fA-F]{6})$/.exec(settingWord('contact_shadow_rgb'));
  if (!m) throw new Error(`The scene reads no colour from contact_shadow_rgb: "${settingWord('contact_shadow_rgb')}"`);
  return { wShare: settingNumber('shot_shadow_w_share'), hShare: settingNumber('shot_shadow_h_share'), colour: parseInt(m[1]!, 16), alpha: settingNumber('shot_shadow_alpha') };
}

/**
 * The grey a body cleared at a boss's warning turns to (DrawItem.ash; game-plan/ENEMIES-bosses.md l.67, "fades
 * to grey ash"), as a number.
 * PICK (l.67 names the ash grey and gives it no value, and no line of the plan holds a colour named for ash):
 * the plan's one pale neutral grey, the inside of a harmless cue (`neutral_cue_inner_rgb`,
 * game-plan/GAME-PLAN-settings.md; "neutral, not the danger colour"), so that the clearing "reads as the
 * boss's arrival and not as a kill by the rider". To undo: the setting's name below.
 */
export function ashColour(): number {
  const m = /^#([0-9a-fA-F]{6})$/.exec(settingWord('neutral_cue_inner_rgb'));
  if (!m) throw new Error(`The scene reads no colour from neutral_cue_inner_rgb: "${settingWord('neutral_cue_inner_rgb')}"`);
  return parseInt(m[1]!, 16);
}

/** The looks of gold on the ground. */
export const COIN_LOOKS = ['coin', 'pouch', 'purse'] as const;

/**
 * The look of loose gold by what it holds: a purse from the setting `purse` up, a pouch from `pouch` up,
 * else a coin. PICK (src/sim/contract/types.ts l.420: a coin's `line` is an open word and many lines pay
 * the same object): the look reads the amount against the plan's three objects, never the line.
 */
export function coinLook(gold: number): 'coin' | 'pouch' | 'purse' {
  if (gold >= settingNumber('purse')) return 'purse';
  if (gold >= settingNumber('pouch')) return 'pouch';
  return 'coin';
}

/** The pickup kinds the scene can draw (GAME-PLAN-systems.md l.118 to l.129; the words are the field module's). */
export const PICKUP_LOOKS = ['food', 'horn', 'keg', 'phial'] as const;
export type PickupLook = (typeof PICKUP_LOOKS)[number];

export function pickupLook(kind: string): PickupLook {
  if ((PICKUP_LOOKS as readonly string[]).includes(kind)) return kind as PickupLook;
  throw new Error(`The scene has no look for the pickup "${kind}": its rows are ${PICKUP_LOOKS.join(', ')}`);
}

/** The prop kinds the scene can draw (the field module's words: a standard breakable, a food breakable). */
export const PROP_LOOKS = ['standard', 'food'] as const;
export type PropLook = (typeof PROP_LOOKS)[number];

export function propLook(kind: string): PropLook {
  if ((PROP_LOOKS as readonly string[]).includes(kind)) return kind as PropLook;
  throw new Error(`The scene has no look for the prop "${kind}": its rows are ${PROP_LOOKS.join(', ')}`);
}

/** The sources of a chest the scene can draw: the contract's ChestSource words (revision 1 adds `war`). */
export const CHEST_SOURCES = ['elite', 'boss', 'war'] as const;

/** What a ring of the scene's own marks. */
const RING_LOOK_WORDS = ['pickup', 'gem', 'heal', 'level', 'chest', 'revive', 'reviveFloor'] as const;
/**
 * The look of a revive's paint on the floor (the lead's order of Dec 3, 2026, 1:52 PM MT: "They are floor
 * paint: laid under every body"; the effects' painter's word of 1:58 PM MT): a second item of the event
 * `revived`, with the place, the size, the time and the following of `revive`, listed with the ground's own
 * things, under every body and the knight. `revive` stays where it was, over him.
 */
export const RING_REVIVE = 'revive';
export const RING_REVIVE_FLOOR = 'reviveFloor';
export type RingLook = (typeof RING_LOOK_WORDS)[number];
/**
 * The rings of a take: a gem's and a pickup's (the event `pickupCollected`). They are listed under the knight
 * and over every enemy and its marks; every other ring stays among the scene's marks, over him (the lead's
 * ruling of Dec 4, 2026, 2:15 AM MT, model.ts, list).
 */
export const RINGS_OF_A_TAKE: readonly RingLook[] = ['gem', 'pickup'];
/**
 * The rings that lie on the ground under the marks: the Level Up ring (the event `levelEarned`; the lead's
 * ruling of Dec 6, 2026, 1:12 AM MT, on the effects' painter's ask: "THE RING UNDER THE BODIES, hard inner
 * edge and soft outer: YES ... the ring is an item on the ground under every body and above the floor; a
 * danger mark is never covered by it (it lies under every hazard's fill, as the War Banner's rally does)").
 * Its kind and look are what they were, `ring` and `level`: its place in the list alone moved (model.ts,
 * list), from over the knight to the floor, under every hazard's fill and under every body.
 */
export const RINGS_UNDER_THE_MARKS: readonly RingLook[] = ['level'];
/**
 * The list as other parts read it, typed by its own words (RingLook). It stood widened to plain words while
 * the effects' painter's test compared each word of it with `riderHit` (strict tsc refuses the comparison
 * of a list whose type cannot hold the word, TS2367); that test names the word no more
 * (tests/world/effects/rings.test.ts), so the narrow type is back.
 */
export const RING_LOOKS: readonly RingLook[] = RING_LOOK_WORDS;

/**
 * The look, on the kind `ring`, of the gold cue of an elite going off at a boss's warning (kit/REQUESTS.md
 * R36): an item of its own, so that a painter can take it. Its forms are the elites' (ELITE_FORMS).
 */
export const RING_GOING = 'going';

/**
 * The look, on the kind `ring`, of the gold cue of an elite that comes on through an edge of the view: an
 * item of its own, as the going's is (kit/REQUESTS.md R67; asked by the marks' painter, Dec 3, 2026, 9:57 AM
 * MT; the lead's ruling of 10:31 AM MT: at three events, not one). The plan's three:
 * game-plan/ENEMIES-elites.md l.18, "Each elite enters from an unblocked camera edge ... with a gold edge
 * arrow", and a chest elite that fell behind "re-enters at the nearest clear camera edge ... a fresh gold
 * edge arrow and fresh `arrival_grace_s`"; game-plan/ENEMIES-bosses.md l.71, after a middle boss "they come
 * back ... each through the screen edge nearest where it left with an edge cue". Its forms are the elites'
 * (ELITE_FORMS).
 * PICK (the three have one event between them, eliteArrived and eliteReturned, and the re-entry none; the
 * rules write all three alike on the body, Enemy.onScreenTick -1 with the whole of him outside the view,
 * src/sim/enemies/index.ts): the scene reads the body and no event: an elite the rules have not yet on
 * screen has a cue, to the end of the arrival that follows. One that the model first sees on screen has
 * none. To undo: model.ts, the loop that calls comingWay.
 */
export const RING_COMING = 'coming';

/**
 * How long the cue of an elite coming on lasts once he is on screen, in seconds.
 * PICK (ENEMIES-bosses.md l.71 gives the cue no length; ENEMIES-elites.md l.18 has an elite's arrival "over
 * `arrival_grace_s` 0.40 s", fresh at a re-entry, and l.71 has a returned one wait that long before it may
 * attack): the cue's share `t` is 0 until the rules say he is on screen (Enemy.onScreenTick), then runs 0
 * to 1 over `arrival_grace_s`; at 1 the item is gone. To undo: this function.
 */
export function eliteComingS(): number {
  return settingNumber('arrival_grace_s');
}

/**
 * How far outside the view a returning elite's cue is listed from, in L, over his radius: the margin the
 * rules bring him back at (src/sim/director/index.ts: `spawn_ring_margin_L` and his radius beyond the edge).
 */
export function eliteComingFromL(): number {
  return settingNumber('spawn_ring_margin_L');
}

/**
 * The plan's border for a marker on the edge of the view, as its two insets in L of the ground
 * (game-plan/BALANCE-feel.md l.405, the HUD-safe edge-marker boundary: "an inner rectangle inset 0.50 L
 * from left, right, and bottom edges and 0.30 L below the bottom of the top HUD strip"): `sides`, inside the
 * left, the right and the foot edge; `underStrip`, under the foot of the top strip.
 * Read where the other markers read them (src/ui/edge-marker.ts, hudSafe: the data's two names), so that the
 * chest's marker and the gold cue of an elite coming on stand on one border (the lead's ruling of Dec 9,
 * 2026, 4:55 AM MT: "Whether you call it or read the two numbers where it reads them is yours; copy no
 * figure"). PICK: the two numbers read here and not hudSafe called, since no file of the scene reads the
 * HUD's (src/ui/ reads the scene's); tests/scenes/level/coming-border.test.ts holds the cue's place to
 * hudSafe's own rectangle in the four windows. To undo: hudSafe called in model.ts.
 */
export function edgeMarkerInsetsL(): { sides: number; underStrip: number } {
  return { sides: proseNumber('edge_marker_inset_sides_bottom_L'), underStrip: proseNumber('edge_marker_inset_below_top_hud_L') };
}

/** The word of the contract for a run that is live (src/sim/contract/types.ts, RunPhase). */
const RUN_LIVE: State['run']['phase'] = 'live';
/**
 * THE TOP STRIP THAT STANDS ON THE SCREEN NOW: its foot in L at 1.00x from the window's top (row O592; the
 * lead's ruling of Dec 5, 2026, 3:53 AM MT; src/sim/contract/types.ts, ViewSize.hudRow; state.ts,
 * hudRowFoot: "a reader that draws under a fight's bar reads base.hudTop"). In the field, where no boss's
 * block hangs under the row, the row's foot; where a fight's bar stands, the block's. A reader lays it
 * under the view's top times the zoom that stands. A window that says no row has the one strip, the block.
 * PICK (the State names no screen; which bar the app shows is the app's, src/ui/flow.ts): the block stands
 * while the rules hold a boss, at every stage of his, and while the run is no more live (the clear's bar);
 * else the row. Reason: where the two differ the block is the deeper, so a wrong word on its side holds a
 * cue clear of more of the window and never of less. NOT KNOWN HERE: the Runner's got-away notice, a
 * moment of the bar's screen with no boss held; its fact is the app's and not on the State (the app's
 * builder's word of Dec 12, 2026, 6:09 AM MT), so for its time the row is read. To undo: return
 * state.view.base.hudTop.
 */
export function stripStandingL(state: State): number {
  return state.boss === null && state.run.phase === RUN_LIVE ? hudRowFoot(state) : state.view.base.hudTop;
}

/**
 * The looks, on the kind `shape`, of the knight's weapons' shapes that lie on the ground: a trail, a smoke.
 * The model lists them under the bodies; every other shape over them (kit/REQUESTS.md R60; the lead's
 * ruling of Dec 3, 2026, 9:02 AM MT: "a shape that lies on the ground (looks mutation_fire and censer) is
 * listed UNDER the bodies"). Each is the id the rules give the shape (WeaponShape.weapon): a weapon's id of
 * the data, a mutation line's id (tests/scenes/level/weapon-shapes.test.ts holds each to the rules' own).
 * The holy line's two bars lie on the ground beside the knight and are listed with them (the lead's request
 * of Dec 3, 2026, 11:02 AM MT, the effects' painter's ask: "mutation_holy listed with R60's ground looks,
 * under the bodies and the knight ... its upper wing lies on his body").
 * The blight line's puff with them (kit/REQUESTS.md R84; the lead's mail of Dec 4, 2026, 3:40 AM MT, the
 * effects' painter's ask: "mutation_blight is listed with the ground looks ... so that the blight puff lies
 * in your one capped layer"): outside that layer the puff over a smoke stood over the cap of
 * game-plan/BALANCE-weapons.md l.1211 ("never draw above this opacity anywhere"). It is then listed under
 * the bodies and the knight, as every look of this list is.
 * The Iron Snares' snare and the Plague Mire's pool with them (the effects' painter's ask of Dec 9, 2026,
 * 7:43 AM MT: "two looks listed with the ground looks by the look alone ... each lists one kind of shape and
 * no other, both forms ... SO THAT each lies under the bodies in the ground looks' one capped layer"). The
 * plan's line of the cap names both (game-plan/BALANCE-weapons.md l.1211: "ground effects (Censer smoke,
 * Plague Mire pools, snares, Fireball scorch) never draw above this opacity anywhere"). The rules say each
 * by one circle and nothing else, in the plain form and the evolved (src/sim/weapons/iron_snares.ts,
 * `snare<n>`; src/sim/weapons/plague_mire.ts, `pool<n>`; tests/scenes/level/ground-snares-pools.test.ts
 * reads them off the weapons). NOT of this list: the fusion `stormward_snares` (his words: "NOT IN THIS ASK");
 * it lies on the ground by its look and its shape's word (GROUND_LOOKS_WHERE_NO_WORD, below).
 * The two stand at the END of the list: the tests take its first looks by their place.
 */
export const GROUND_SHAPE_LOOKS: readonly string[] = ['mutation_fire', 'censer', 'mutation_holy', 'mutation_blight', 'iron_snares', 'plague_mire'];

/**
 * THE STAMP OF A TRAIL (row O2797; the lead's ruling scene239 of Dec 13, 2026, 5:15 AM MT): the look and the
 * shape of the one trail the rules lay by stamps, the Fire line's (src/sim/weapons/mutation.ts, fire: "A
 * stamp every stampS of valid travel, joined to the last by one swept capsule; a stop breaks the join").
 * Its items say `joined` and `nth` (DrawItem.joined). To undo: a look no shape has here, and no item says them.
 */
export const TRAIL_STAMP: readonly [look: string, shape: string] = ['mutation_fire', 'capsule'];

/** True for a weapon's shape of the look and the shape of a trail's stamp (TRAIL_STAMP). */
export function isTrailStamp(look: string, shape: string | undefined): boolean {
  return look === TRAIL_STAMP[0] && shape === TRAIL_STAMP[1];
}

/** The head of a mutation line's id as the rules name its shapes and its damage (src/sim/weapons/frame.ts, mutationId). */
const MUTATION_HEAD = 'mutation_';

/** True for the id of a mutation line as the rules name its shapes (WeaponShape.weapon, `mutation_<line>`). */
export function isMutationLine(weapon: string): boolean {
  return weapon.startsWith(MUTATION_HEAD);
}

/**
 * Every look and form a weapon's shape can be listed with (WeaponShape.weapon and .form): each weapon of the
 * data plain and evolved, each fusion, each mutation line (the rules list a line's shape as `base`).
 * PICK (src/sim/contract/types.ts l.371, "weapon: DataId"; the data names no list of the weapons that lay a
 * shape): every weapon, fusion and line is taken to lay one. One that lays none keeps the stand-in on the
 * list until a painter is named for it; to undo, the three lists below.
 */
export function shapeCases(): [string, string][] {
  const out: [string, string][] = [];
  for (const id of Object.keys(weapons)) out.push([id, 'base'], [id, 'evolved']);
  for (const id of Object.keys(fusions)) out.push([id, 'fusion']);
  for (const line of dataTableIds('mutations')) out.push([`${MUTATION_HEAD}${line}`, 'base']);
  return out;
}

/** The looks of a weapon's hit line (the kind `trace`): the number of its slot, as the model writes it. */
export function traceLooks(): string[] {
  return Array.from({ length: settingNumbers('slot_counts')[0]! }, (_, slot) => String(slot));
}

/**
 * THE WING SWEEP (the lead's two rows of Dec 7, 2026, 5:29 AM MT, ruled on the effects' painter's film, offer
 * A: "the light rides and turns with the knight while the wing is open"):
 *  (1) "the two boxes of the look mutation_holy are listed on after they leave the rules list, not for
 *      SHAPE_KEPT_S but to the step the knights wing begins to close: the steps of the riders cue of the wing
 *      less its closing share, read by name from the riders rig wing ..., counted from the tick of the rules
 *      event weaponFired whose weapon is mutation_holy, on the scenes own clock as a short show; on each step
 *      each box is listed anew as the rules would lay it on that step: at the knights shown place, across his
 *      way of that step, as CHARGE_BLOCK follows him; stateSince the sweeps tick; t the share of that life
 *      gone; in the layer under the marks, outside the cap."
 *  (2) "the riders item says the tick of the last weaponFired of mutation_holy" (DrawItem.sweepAt).
 *  "Under Reduced and Off nothing of this is listed (the paint whole, no light laid: his words)."
 * TURNED IN ONE THING (row O2121; the lead's fx174 (1) of Dec 13, 2026, 6:16 AM MT): the boxes no longer
 * ride and turn with the knight. (a) "with Flashing on the two boxes of the look mutation_holy are listed
 * through their life WHERE THE RULES LAID THEM ON THE SWEEPS TICK, from the knights place and way of that
 * tick, the same on every picture of that life, and no longer anew from his shown place across his way of
 * each step". (b) Each box says his facing and his way of the sweep's tick besides, in both listings
 * (DrawItem.sweepFacing, sweepAngle; his scene242 of 6:45 AM MT). All else of (1) and (2) stands.
 * The look is the Holy line's id as the rules name its shapes (src/sim/weapons/frame.ts, mutationId), made
 * of the word the rider's rig knows the line by; the shape is the kind of the wings' geometry
 * (src/sim/weapons/mutation.ts, holy: `shapeBox`, a box a side for one tick).
 *
 * PICKS, each with what undoes it (no plan line names the light: game-plan/BALANCE-build.md l.159 gives the
 * wings their rule alone):
 *  (a) WHAT A SWEEP IS. The rules fire `weaponFired` of this line at the Radiant Glory's flash too
 *      (mutation.ts, holy, the third stage), which lays circles and opens no wing. A sweep is that event on
 *      a tick on which the rules list a BOX of the look begun on that tick. To undo: model.ts, wingSwept.
 *  (b) THE LIFE, in whole steps: the first whole step the knight's painter lays the closing picture on
 *      (wingOpenSteps, below). The light is listed on every step before it and on none from it on; `until`
 *      is that step, so `t` is the contract's own share (now less `stateSince` over `until` less
 *      `stateSince`), 0 on the sweep's tick and under 1 on its last picture.
 *  (c) THE CLOCK: the gate's count, as the flash of the Charge's block is aged (model.ts, shapes): where the
 *      world stands the light runs out, and its ticks and the rider's `sweepAt` are earlier by what the
 *      world has stood since the sweep, so that light and wing run out together. To undo (the light and the
 *      wing then stand with the world and go on from where they stood): model.ts, wingOff, return 0.
 *  (d) UNDER REDUCED AND OFF the two boxes are listed as before the row: on their tick and the scene's short
 *      kept time, where the rules laid them, in the ground looks' capped layer. `sweepAt` is told all the
 *      same: what the knight's wing does under those words is its painter's (sink.flashing).
 *  (e) THE LAYER: where the Pyre Nova's ring lies (SHAPES_UNDER_THE_MARKS), after it. The look stays a
 *      ground look (GROUND_SHAPE_LOOKS) for every other reading; its item says `noCap`.
 */
export const WING_LOOK = `${MUTATION_HEAD}${riderRig.wing.word}`;
export const WING_SHAPE = 'box' satisfies AnyShape['kind'];
/** True for a weapon's shape of the wing sweep: a box of the Holy line (WING_LOOK, WING_SHAPE). */
export function isWingBox(look: string, shape: string | undefined): boolean {
  return look === WING_LOOK && shape === WING_SHAPE;
}

/**
 * How many steps the knight's wing is open after a sweep, read by name from the rider's rig
 * (src/world/rider/rig.json, `wing`: `cueS`, the cue's length in seconds, and `beat`, its states each with
 * its share of the cue; the knight's painter's words of Dec 7, 2026, 5:43 AM MT: "the cue's steps times (1
 * less the share of the LAST entry of `wing.beat`) ... the painter lays the closing picture from the first
 * whole step after it"): the first whole step the closing picture is laid on, summed as the painter sums
 * it (src/world/rider/index.ts, wingState: a state lasts while the steps since the sweep are under the
 * running sum of share times cue). No number of the game: the painter's rig, read, never typed.
 */
export function wingOpenSteps(): number {
  const cue = riderRig.wing.cueS * stepHz();
  const beat = riderRig.wing.beat as [state: string, share: number][];
  let to = 0;
  for (let i = 0; i < beat.length - 1; i++) to += beat[i]![1] * cue;
  return Math.ceil(to);
}

/**
 * How many ticks a whole swing of the knight's wings from one gait to the other takes, read by name from the
 * rider's rig (src/world/rider/rig.json, `wing.raised.swingS`, seconds; the knight's painter's words of Dec 9,
 * 2026, 4:39 PM MT: "read as `swingS ?? 0`"): nought where the rig names none. Read at each change of gait,
 * never kept. It need not be whole. No number of the game: the painter's rig, read, never typed.
 */
export function gaitSwingSteps(): number {
  return ((riderRig.wing.raised as { swingS?: number }).swingS ?? 0) * stepHz();
}

/** The Cathedral of Dawn: the look of its shapes, the fusion's id (src/sim/weapons/cathedral_of_dawn.ts). */
export const CATHEDRAL_LOOK = 'cathedral_of_dawn';

/**
 * The knight's weapons' shapes that lie on the ground by their look AND the kind of their shape, where the
 * look alone does not say it (GROUND_SHAPE_LOOKS holds the looks that lie on the ground whatever their
 * shape). Written as SHAPES_UNDER_THE_KNIGHT is.
 * THE CATHEDRAL OF DAWN'S SMOKE (the keeper's row O2110; the lead's order of Dec 8, 2026, 12:09 PM MT, term
 * (a): "known apart by what the rules say, the look and the kind of the shape, as SHAPES_UNDER_THE_KNIGHT
 * pairs them ..., by no guess from a size or a place"): the fusion says its smoke as a circle that goes with
 * the knight and every beam of its star, and every tell of one, as a box (cathedral_of_dawn.ts: `show(f,
 * 'smoke', circle)`, `flash(f, 'beam…', shapeBox)`, `show(f, 'tell…', shapeBox)`), all by the one look. The
 * circle lies with the ground looks: under the bodies, in the ground looks' one layer under their one cap
 * (game-plan/BALANCE-weapons.md l.1211, "never draw above this opacity anywhere"), by their stand-in (term
 * (d)), and inside a danger mark as they lie; never in the Censer's smoke's own layer (isSmokeLook is the
 * Censer's alone; kit/addenda/049, rule 3). The boxes stayed over the bodies as they were (term (b)); since the
 * sweep of Dec 10, 2026 they lie under the knight and over every enemy (SHAPES_UNDER_THE_KNIGHT).
 * tests/scenes/level/cathedral-ground.test.ts reads the kinds from the rules' own shapes. To undo: an empty
 * list.
 */
export const SHAPES_ON_THE_GROUND: readonly (readonly [look: string, shape: AnyShape['kind']])[] = [
  [CATHEDRAL_LOOK, 'circle'],
];

/**
 * The knight's weapons' looks whose shape lies on the ground where it says NO word of its own, and over the
 * bodies where it says one (WeaponShape.what; DrawItem.what).
 * THE STORMWARD SNARES (the effects' painter's need of Dec 9, 2026, 3:19 PM MT; the lead's sc47 of 2:33 PM):
 * the fusion says its snares and its bolts by the one look and as the one kind of shape, a circle
 * (src/sim/weapons/iron_snares.ts, `snare<n>`; src/sim/weapons/stormward_snares.ts, `bolt<n>`), so neither
 * the look nor the kind tells them apart. The bolt says a word, the snare none. The snare lies as the Iron
 * Snares' snare does: under the bodies, in the ground looks' one layer under their one cap
 * (game-plan/BALANCE-weapons.md l.1211, "snares"), by their stand-in; the bolt stays over the bodies as the
 * Thunder Bell's. tests/scenes/level/shape-what.test.ts reads both from the rules' own shapes.
 * PICK (Rule 24; his words name the one word of the bolt): ANY word keeps a shape of the look over the
 * bodies, so that a new shape of the fusion that says what it is is not laid under the cap unasked. To undo:
 * the look off this list; the snares then lie over the bodies again.
 */
export const GROUND_LOOKS_WHERE_NO_WORD: readonly string[] = ['stormward_snares'];

/**
 * THE SNARE THAT HAS SPRUNG LEAVES THE GROUND (the effects' painter's ask of Dec 9, 2026, 6:32 PM MT, sent
 * direct by the lead's fx29 of 6:26 PM MT: "a snare springs because a body stands in it and the scene lays
 * the snare in the ground looks' layer under the bodies, so the shut trap, its burst and the Maw's pull lie
 * under the foe it bit"; "a shape of the look iron_snares whose state is neither `tell` nor `armed` ... listed
 * OVER the bodies, as before your ground row; the waiting snare stays on the ground"; "The same would hold
 * for a Stormward snare with no word once it springs"). The looks whose snare it is; the phases a snare
 * waits in are the rules' (src/sim/weapons/iron_snares.ts: a tell until it arms, armed after; once sprung it
 * says neither).
 * Over the bodies it is in no capped layer: the plan's most of a ground effect (game-plan/BALANCE-weapons.md
 * l.1211, "snares") is held by its painter itself (his word; tests/world/effects/snares.test.ts).
 * PICK (Rule 24; his pick taken): by the state the item carries, so that a snare kept after it left the
 * rules' list lies where it last lay. To undo: empty this list; a sprung snare lies on the ground again.
 */
export const SNARES_SPRUNG_OVER_THE_BODIES: readonly string[] = ['iron_snares', 'stormward_snares'];
/** The phases a snare waits in on the ground (WeaponShape.phase). */
export const SNARE_WAITS: readonly string[] = ['tell', 'armed'] satisfies readonly WeaponShape['phase'][];

/** True for a snare of those looks, a shape that says no word, in a state that is none of its waiting ones. */
export function isSprungSnare(look: string, what: string | undefined, state: string): boolean {
  return what === undefined && SNARES_SPRUNG_OVER_THE_BODIES.includes(look) && !SNARE_WAITS.includes(state);
}

/**
 * True for a weapon's shape that lies on the ground: by its look alone (GROUND_SHAPE_LOOKS), by its look
 * and the kind of its shape (SHAPES_ON_THE_GROUND), or by its look where the shape says no word
 * (GROUND_LOOKS_WHERE_NO_WORD). The kind and the word are the rules' own (WeaponShape.shape.kind,
 * WeaponShape.what), as the item keeps them (DrawItem.shape, DrawItem.what); asked without a kind, by the
 * look alone, a look of the pairs and a look of the words is no ground look. Asked with the state the item
 * carries, a snare that has sprung is none (isSprungSnare); asked without, the answer is the look's.
 */
export function isGroundShape(look: string, kind?: string, what?: string, state?: string): boolean {
  // Radiant Glory strikes the bodies themselves. Only the flank boxes sweep the ground.
  if (look === WING_LOOK && kind === 'circle') return false;
  if (state !== undefined && isSprungSnare(look, what, state)) return false;
  if (GROUND_SHAPE_LOOKS.includes(look)) return true;
  if (kind === undefined) return false;
  if (what === undefined && GROUND_LOOKS_WHERE_NO_WORD.includes(look)) return true;
  for (const [l, k] of SHAPES_ON_THE_GROUND) if (l === look && k === kind) return true;
  return false;
}

/**
 * Where the list lays a foe's spark and the burst of its death (model.ts, SceneModel.sparksLie; the lead's fx57,
 * row (b), of Dec 10, 2026, 7:06 AM MT, as the effects' painter gives it at 7:07 AM MT: "the spark and the
 * death burst of a foe take the place in the order of the body they are of, by its place on the ground").
 *  - withBody: among the bodies and the solids that stand, by the ground place (model.ts, list). As ordered.
 *  - underKnight: after every body and its marks, right before the knight: the effects' painter's second pick,
 *    which "stays in the row as the fallback".
 *  - onTop: after the knight and all that is laid over him, as it was before the order. The undo.
 * A word of the list, no number of the game.
 */
export const SPARKS_LIE = { withBody: 'withBody', underKnight: 'underKnight', onTop: 'onTop' } as const;
export type SparksLie = (typeof SPARKS_LIE)[keyof typeof SPARKS_LIE];

/**
 * The knight's weapons' shapes that are listed under the knight and over every enemy and its marks, each by
 * its look and the kind of its shape (kit/REQUESTS.md R124; the lead's order of Dec 4, 2026, 5:29 PM MT:
 * "THE KNIGHT'S PICTURE IS DRAWN OVER HIS OWN STEEL PULSE AND HIS OWN FROST BREATH ... the pulse's circle
 * (the look of mutation_steel that the painter steelPulse draws) and the breath's sector (mutation_frost,
 * frostBreath) are listed in the pass that ... already holds for the rings of a take"; "NOT in the row: any
 * other look of his weapons"). The pulse's CAPSULE (the bundle of a pushed body) is not of the row (the
 * lead's ruling of 5:34 PM MT, point 2: "It stays as (iii) of 4:00 PM says"). It rests on that word and on
 * no plan line. To undo: an empty list.
 *
 * AND THE LANCE'S BEAM (the lead's order of Dec 5, 2026, 10:01 PM MT, (a), after Brandon's word of 9:31 PM
 * MT: "the Lances beam laid under the knight where it would cross his picture: build it now"): the Lance's
 * capsule, its thrust and its tell, live and kept alike. The rules root the lane at his place on the ground
 * (src/sim/weapons/knight_lance.ts) and lay it the way he rides, of any angle: ridden up the screen it runs
 * through his whole picture, and listed over him it hid him. Under him it is seen wherever his picture is
 * not, and it stays over every enemy and its marks.
 * PICK (the order names the Lance; no plan line): the Unbroken Charge's capsule with it (its couched lane and
 * its thrust: the fusion's lane is the Lance's own, rooted at the same place the same way,
 * src/sim/weapons/unbroken_charge.ts). The Sunder's burst and the Charge's wave are circles at the lane's far
 * end and stay over him. To undo: drop the row.
 *
 * AND THE FROST HORN'S CONE (the lead's ruling of Dec 5, 2026, 11:55 PM MT: "Frost Horns cone joins the shapes
 * under the knight in T51, yes"): the Horn's sector, plain and evolved (one look), live and kept alike. The
 * rules root the cone at his place on the ground (src/sim/weapons/frost_horn.ts) about the way he rides:
 * ridden up the screen it lay over his whole picture. It rests on that word and on no plan line. To undo:
 * drop the row.
 *
 * AND THE BLIGHT CURSE'S THREAD (the effects' painter's ask of Dec 10, 2026, 2:28 AM MT, seen by him in the
 * built game, LA1.1, the computer: "the Blight Curse's thread is drawn through the knight whenever the foe it
 * strikes stands up the screen from him ... the vine runs from the hooves across horse and rider"): the
 * curse's capsule, plain and evolved (one look). A cast's first thread is rooted at his place on the ground
 * (src/sim/weapons/blight_curse.ts, thread: a capsule of no radius, live on the tick of its strike).
 * PICK (Rule 24: the order of the scene's own list; no plan line; the painter's own pick): the pair, and so
 * a jump from foe to foe and a return (both ends on one body) with it: the rules' shape does not say which a
 * thread is, and where one of those crosses him it goes under him too. It stays over every enemy and its
 * marks. To undo: drop the row.
 *
 * AND FOUR PAIRS OF THE EFFECTS' PAINTER'S SWEEP (his mail of Dec 10, 2026, 3:40 AM MT, by the lead's order
 * of 2:38 AM MT: "The effects painter now sweeps every weapon and evolution that roots a shape at the place
 * of the knight and names each further pair to you direct: take them"), each seen by him in the built game,
 * Borderland Keep level 1, the computer and the upright phone, drawn over the horse and the rider:
 *   the Saint's Ray's box: the beam, plain and evolved (one look), from the knight (src/sim/weapons/
 *   saints_ray.ts), and its tell, a box of the same look (his pick: "it goes under him with the beam").
 *   the Cathedral of Dawn's box: the beams of its star from the knight and their tells
 *   (src/sim/weapons/cathedral_of_dawn.ts). Its smoke's circle stays on the ground (SHAPES_ON_THE_GROUND).
 *   This moves term (b) of the lead's order of Dec 8, 2026, 12:09 PM MT on row O2110 ("the beams and their
 *   tells keep their place over the bodies"): they stay over every enemy and its marks and go under the
 *   knight, by his later order (tests/scenes/level/cathedral-ground.test.ts).
 *   the Spiked Flail's circle: the ball, plain and evolved (one look; src/sim/weapons/spiked_flail.ts). The
 *   painter lays the chain from the knight's place to the ball with that one item, so the chain crossed him.
 *   the Comet Flail's circle: the ball, as the Flail's (src/sim/weapons/comet_flail.ts).
 *   PICK (the rules' shape says no word that tells the fusion's ball from its fireball's blast, a circle of
 *   the same look, tell and live: src/sim/weapons/fireball.ts, burst): the pair, and so the blast with it.
 *   Where a blast lies across him he is drawn over it; it stays over every enemy and its marks. To undo:
 *   drop the row, or a word on the ball's shape from the weapons' builder (WeaponShape.what).
 *   the Fireball's circle: its own blast, tell and live (src/sim/weapons/fireball.ts, burst), laid by the
 *   same painters as the Comet's. The effects' painter's pick (his mail of Dec 10, 2026, 4:27 AM MT: where it
 *   lands on the knight it hides him, as the Comet's did), ordered by the lead (sc167, 4:45 AM MT, point 2:
 *   "listed in SHAPES_UNDER_THE_KNIGHT as the Comets is").
 *   the Thunder Bell's circle: the bolt's strike at the struck place, live (src/sim/weapons/thunder_bell.ts
 *   l.105, `bolt<n>`). Seen by the effects' painter in the built game (his mail of Dec 10, 2026, 6:08 AM MT,
 *   the iPad and the sideways phone): drawn over the horse and the rider where the struck foe stands at the
 *   knight. Ordered by the lead (fx54, 6:07 AM MT, as the painter gives it: "the pair thunder_bell and
 *   circle is listed in SHAPES_UNDER_THE_KNIGHT ... under the knight and over every enemy and its marks").
 *   the Storm line's circle: the scan that sparked, at the knight's place, on its one tick
 *   (src/sim/weapons/mutation.ts l.451, `sparks@<tick>`). Seen by the effects' painter in the built game (his
 *   mail of Dec 10, 2026, 7:07 AM MT, the iPad: 124 scans of one ride, each listed after the knight). Ordered
 *   by the lead (fx57, 7:06 AM MT, as the painter gives it: "the pair mutation_storm with circle goes under
 *   the knight and over the enemies, as mutation_steel with circle and mutation_frost with sector lie in
 *   SHAPES_UNDER_THE_KNIGHT"), a working pick under the guard. The line's arc and its jumps are capsules of
 *   the same look and are not of this row: they stay over the knight.
 *   The Stormward Snares' shapes carry their own look and are not of this row.
 *   the Rune Stones' circle: the stone in flight (src/sim/weapons/rune_stones.ts, `stone<n>`), with its
 *   trace, which its painter lays behind the stone inside the same item (src/world/effects/stones.ts). Row
 *   O2865 of work/OWED.md, found by the effects' painter on Dec 10, 2026: the trace ran across the tip of the
 *   knight's bar, which is listed right after his item (tests/scenes/level/bar-over-knight.test.ts). The
 *   scene builder's pick (Rule 24; no plan line orders a stone among the layers): it lies as the Flail's and
 *   the Comet's balls lie (tests/scenes/level/stone-under-knight.test.ts). To undo: drop the row.
 * As every shape of this row, the striking parts of winding bodies and the enemy shots lie over them. They
 * rest on that word and on no plan line. To undo: drop a row.
 */
export const SHAPES_UNDER_THE_KNIGHT: readonly (readonly [look: string, shape: AnyShape['kind']])[] = [
  ['mutation_steel', 'circle'],
  ['mutation_frost', 'sector'],
  [LANCE_LOOK, 'capsule'],
  [CHARGE_LOOK, 'capsule'],
  [HORN_LOOK, 'sector'],
  [CURSE_LOOK, 'capsule'],
  [RAY_LOOK, 'box'],
  [CATHEDRAL_LOOK, 'box'],
  [FLAIL_LOOK, 'circle'],
  [COMET_LOOK, 'circle'],
  [FIREBALL_LOOK, 'circle'],
  [BELL_LOOK, 'circle'],
  ['mutation_storm', 'circle'],
  [RUNE_STONES_LOOK, 'circle'],
];

/**
 * The knight's weapon's shape that is laid from the mount's muzzle, by its look and the kind of its shape
 * (kit/REQUESTS.md R112 and R122; BUILD-56, point 4: "the frost breath is the mount's and leaves the
 * muzzle"): the breath's sector, the second row of SHAPES_UNDER_THE_KNIGHT. Its item names the muzzle's
 * point in its second place (model.ts, list).
 */
export const BREATH_FROM_THE_MUZZLE: readonly [look: string, shape: 'sector'] = ['mutation_frost', 'sector'];

/** The Pyre Nova: the look of its shapes, the weapon's id (src/sim/weapons/pyre_nova.ts), plain and evolved alike. */
export const PYRE_LOOK = 'pyre_nova';

/**
 * The knight's weapons' shapes that lie ON THE GROUND UNDER THE DANGER MARKS, each by its look and the kind
 * of its shape (the effects' painter's ask of Dec 6, 2026, 2:18 AM MT, next in the scene's order by the
 * lead's mail of 3:15 AM MT: the Pyre Nova's ring "ON THE GROUND ... after the floor and before the first
 * mark's fill, so under every hazard's fill and under every body, the knight's too"): the Pyre Nova's ring,
 * the band the rules show for its whole growth (pyre_nova.ts, `show`), plain and evolved alike (one look),
 * live and kept alike. It is listed where the Level Up ring is (RINGS_UNDER_THE_MARKS): no danger mark is
 * ever under it.
 * It is NOT of the ground looks' one capped layer (GROUND_SHAPE_LOOKS; view.ts, isGroundLook): that layer
 * lies over the marks, and the ask is under them.
 * PICK (no plan line names the ring's place: game-plan/BALANCE-weapons.md l.422 to l.465 gives its rules and
 * l.1211 the ground effects' cap): the ask as it is worded; the row is the look WITH its kind, so a shape of
 * another kind under that look (the rules lay none) stays over the bodies as every other shape. To undo:
 * drop the row.
 * THE FROSTFIRE MAELSTROM'S RINGS, the second row (the keeper's row O2692; the lead's sc172 of Dec 10, 2026,
 * 7:54 AM MT, on a finding of the effects' painter: "the pair frostfire_maelstrom with its ring joins
 * SHAPES_UNDER_THE_MARKS, where the own ring of the Pyre Nova lies (BALANCE-weapons.md l.1114, read by me);
 * the circle of the shatter stays over the foe. Today a young ring is drawn over the knight and hides his
 * horse"): the rings the rules show as `ice` and `fire` (src/sim/weapons/frostfire_maelstrom.ts), live and
 * kept alike. Until that word the fusion's ring was not asked and not moved.
 * PICK (the order names the ring and the shatter's circle): the tell's circle of the same look (the rules'
 * `tell@`) is a circle and stays over the bodies, as the Pyre Nova's tell does. To undo: drop the row.
 */
export const SHAPES_UNDER_THE_MARKS: readonly (readonly [look: string, shape: AnyShape['kind']])[] = [
  [PYRE_LOOK, 'ring'],
  [MAELSTROM_LOOK, 'ring'],
];

/** The Wild Hunt: the look of its shapes, the weapon's id (src/sim/weapons/the_wild_hunt.ts). */
export const HUNT_LOOK = 'the_wild_hunt';
/**
 * The Wild Hunt's word of the shape that marks a body (WeaponShape.what; the weapons' builder's 14e03ea5,
 * src/sim/weapons/shape_hits.ts, MARK, as the effects' painter quotes it: "one a marked body, r his
 * hurtRadius, phase live, no flight, hits nothing").
 * PICK (his file with the word is not under this tree): the word by its name here. To undo: his MARK
 * imported in its place on the day it is.
 */
export const HUNT_MARK = 'mark';
/**
 * THE WEAPONS' SHAPES ON THE GROUND UNDER THE MARKS THAT ARE TOLD BY THEIR WORD TOO (the effects' painter's
 * ask of Dec 9, 2026, 10:19 PM MT: "the circle of the_wild_hunt whose `what` is 'mark' ... listed ON THE
 * GROUND UNDER THE DANGER MARKS AND THE BODIES, where the Pyre Nova's ring is ... the falcon's dive is a
 * circle of the same look that says no word and must stay where it is, so the row needs the word"; why:
 * "a ring of four arcs at the foe's feet ... listed as every other shape it lies over the foe's body"):
 * the Wild Hunt's mark, live and kept alike, where the rows of SHAPES_UNDER_THE_MARKS lie.
 * PICKS: (1) a list of its own beside SHAPES_UNDER_THE_MARKS, whose rows read no word, so the Pyre Nova's
 * ring stays of the place whatever it says. (2) among the shapes of that place in the rules' own order
 * (state.shapes), no order of the two looks named. To undo: drop the row.
 */
export const SHAPES_UNDER_THE_MARKS_BY_WORD: readonly (readonly [look: string, shape: AnyShape['kind'], what: string])[] = [
  [HUNT_LOOK, 'circle', HUNT_MARK],
];

/** The Greatsword: the look of its shapes, the weapon's id (src/sim/weapons/greatsword.ts), plain and evolved alike. */
export const SWORD_LOOK = 'greatsword';

/**
 * The word of a weapon's shape listed ONCE MORE as its reach on the ground (the item's `state`; the first
 * listing keeps the rules' phase). It is a shape of the knight's weapon and no mark: no reader of danger
 * reads it (the lead's bound of Dec 6, 2026, 10:37 AM MT).
 */
export const SHAPE_REACH = 'reach';

/**
 * The rules' phase of a weapon's shape that warns and cannot hit yet (src/sim/contract/types.ts,
 * WeaponShape.phase), as the item's `state` says it. A shape in it has no reach twin (model.ts, shapes).
 */
export const SHAPE_TELL = 'tell' satisfies WeaponShape['phase'];

/**
 * The knight's weapons' shapes that are listed A SECOND TIME, ON THE GROUND UNDER THE DANGER MARKS, each by
 * its look and the kind of its shape (the effects' painter's ask of Dec 6, 2026, 10:38 AM MT, row 1, on the
 * lead's ruling of the reach sheet: "Brandon could not tell where his weapons hit"; the lead's yes of 10:37
 * AM MT): the Greatsword's sector, plain and evolved alike (one look), live and kept alike. The first
 * listing stays where it is, over the bodies ("the cut's arc stays over the bodies"); the second lies where
 * the Pyre Nova's ring does (SHAPES_UNDER_THE_MARKS) and carries the first's every word but `state`, which
 * says SHAPE_REACH. It is listed on the pictures the first is listed on and on no other.
 * PICK (no plan line names a reach on the ground for the sword: game-plan/BALANCE-weapons.md gives its
 * rules alone): the ask as it is worded; the row is the look WITH its kind. To undo: drop the row.
 *
 * AND THE LANCE'S LANE (the lead's row of Dec 6, 2026, 12:16 PM MT, for the short round after T53, with the
 * effects' painter: "the kept band of the Lance ... lies OVER the bodies in the lane and greys them; it goes
 * on the ground under the bodies and the marks, as the reach of the Greatsword is listed; the live thrust
 * stays where it is"): the Lance's capsule, plain and evolved alike (one look), live and kept alike, as the
 * sword's sector is. The first listing stays under the knight and over the enemies (SHAPES_UNDER_THE_KNIGHT);
 * the second carries its every word but `state` and lies where it lay on its last live tick for the kept
 * steps, as the first does (the lead's bound of 10:35 AM MT: the band "does NOT turn or travel with him").
 * Which of the two the band is laid for is the painter's (src/world/effects/weapons.ts).
 * PICK (the row names the Lance; no plan line): the Unbroken Charge's capsule is NOT of the row, though it
 * is under the knight with the Lance's: no band is ruled for the fusion's lane. To undo: its row here.
 */
export const SHAPES_REACH_UNDER_THE_MARKS: readonly (readonly [look: string, shape: AnyShape['kind']])[] = [
  [SWORD_LOOK, 'sector'],
  [LANCE_LOOK, 'capsule'],
];

/** True for a weapon's shape of that look and kind that is listed once more as its reach under the marks (SHAPES_REACH_UNDER_THE_MARKS). */
export function isShapeReachUnderTheMarks(look: string, shape: string | undefined): boolean {
  for (const [l, s] of SHAPES_REACH_UNDER_THE_MARKS) if (l === look && s === shape) return true;
  return false;
}

/** True for a weapon's shape of that look and kind that is listed on the ground under the marks (SHAPES_UNDER_THE_MARKS). */
export function isShapeUnderTheMarks(look: string, shape: string | undefined, what?: string): boolean {
  for (const [l, s] of SHAPES_UNDER_THE_MARKS) if (l === look && s === shape) return true;
  for (const [l, s, w] of SHAPES_UNDER_THE_MARKS_BY_WORD) if (l === look && s === shape && w === what) return true;
  return false;
}

/** True for a weapon's shape of that look and kind that is listed under the knight (SHAPES_UNDER_THE_KNIGHT). */
export function isShapeUnderTheKnight(look: string, shape: string | undefined): boolean {
  for (const [l, s] of SHAPES_UNDER_THE_KNIGHT) if (l === look && s === shape) return true;
  return false;
}

/**
 * THE QUIET MARK OF HIS FACING (Brandon's word of Dec 5, 2026, 9:31 PM MT: "I have no way to know where my
 * attack is coming from"; the lead's order of 10:01 PM MT, (c): "THE QUIET MARK: the marks painter builds the
 * painter of the blade (clear of his picture, the tone of his contact shadow, still, under every body and
 * danger mark; addendum 036) ... you lay it from the rules told facing"; ruled at 10:08 PM MT: "one item,
 * kind warning, look facing, the knights shown place, the angle of rider.dir, his radius; under the first
 * danger mark and every body; one switch FACING_MARK: YES").
 * ONE item of the kind `warning` and the look FACING_MARK_LOOK, the form '': x, y the knight's shown place
 * of that picture, `angle` the way his forward weapons go in radians (aim.ts: 0 to the right, a quarter turn
 * down the screen), `size` his radius, the id FACING_MARK_ID, no flag, and nothing else. It is listed over
 * the floor and what lies flat on it as a foot, and before the first danger mark, every warning of another
 * look and everything that stands or lies loose (model.ts, list). A body's contact shadow is painted inside
 * the body's own item, so the mark lies under those shadows.
 * Listed ONLY where a painter of that very look answers (the marks' painter registers it by its own look):
 * with none the picture is as it was, and no stand-in is drawn for it. As the roar's gust (roar-gust.ts) it
 * is the scene's own item of the row `warning` and no look of WARNING_LOOKS: it is no danger mark, has no
 * card, is never listed a second time as a line, and nothing of the dim, the cut or the cover reads it (each
 * reads the kind `hazard`).
 * FACING_MARK is the one switch: false lists none. To undo: false.
 */
export const FACING_MARK = true;
export const FACING_MARK_LOOK = 'facing';
export const FACING_MARK_ID = 0;

/**
 * The most opacity the ground looks are drawn at, all of them together (kit/REQUESTS.md R70, the lead's
 * pick of one cap; game-plan/BALANCE-weapons.md l.1211, `weapon_ground_alpha_max`: ground effects "never
 * draw above this opacity anywhere, so a ground danger mark under them reads"). A share above 0, 1 at most.
 */
export function groundAlphaMax(): number {
  const most = settingNumber('weapon_ground_alpha_max');
  if (!(most > 0) || most > 1) throw new Error(`The most opacity of a ground effect is a share above 0 and 1 at most, got ${most}`);
  return most;
}

/** The whole of a screen's channel in steps: a picture is shown in 8 bits a channel. A fact of the screen, no number of the game. */
export const CHANNEL_WHOLE = 255;

/**
 * The strength the ground looks' one layer is shown at (view.ts, GROUND_LAYER): the most (groundAlphaMax)
 * brought down to a whole step of a screen's channel. By the letter of game-plan/BALANCE-weapons.md l.1211
 * ("never draw above this opacity anywhere") and the lead's order of Dec 3, 2026, 4:28 PM MT ("90 of 255 IS
 * above. The ground layer is shown so that the greatest on bare floor reads 89 of 255 or less (a floor, not
 * a round ...)"): a layer shown at the cap itself hides the cap's share of a whole channel, which is no
 * whole number of steps, and the screen rounds it, on some pixels up; at the floor it hides a whole number
 * of steps on every pixel, and that number is not over the cap.
 */
export function groundShownAt(): number {
  return Math.floor(groundAlphaMax() * CHANNEL_WHOLE) / CHANNEL_WHOLE;
}

/**
 * THE CENSER'S SMOKE OUTSIDE A MARK (kit/addenda/022, rule 1, and 049, rules 1 and 5; the lead's order of
 * Dec 8, 2026, 11:17 AM MT: "look censer, base and Thurible, not mutation_holy"). The look its smoke is listed
 * by: the Censer's id of the data, in both its forms (GROUND_SHAPE_LOOKS holds it).
 */
export const SMOKE_LOOK = 'censer';

/** True for the look of the Censer's smoke. */
export function isSmokeLook(look: string): boolean {
  return look === SMOKE_LOOK;
}

/**
 * The most the Censer's smoke is drawn at where no danger mark as painted lies under it
 * (`censer_smoke_alpha_max_outside_mark`). A share above 0, 1 at most.
 */
export function smokeAlphaMax(): number {
  const most = settingNumber('censer_smoke_alpha_max_outside_mark');
  if (!(most > 0) || most > 1) throw new Error(`The most opacity of the Censer's smoke outside a mark is a share above 0 and 1 at most, got ${most}`);
  return most;
}

/**
 * The strength the smoke's own layer is shown at (view.ts, SMOKE_LAYER): its most brought down to a whole
 * step of a screen's channel, as the ground looks' is (groundShownAt) and for its reason.
 */
export function smokeShownAt(): number {
  return Math.floor(smokeAlphaMax() * CHANNEL_WHOLE) / CHANNEL_WHOLE;
}

/**
 * The strength the ground looks' texture is drawn at INTO the smoke's, where a smoke's layer stands (the
 * lead's word of Dec 8, 2026, 11:31 AM MT on rule 4 of addendum 022: "nest them ... so that the others alone
 * stand at 0.35, the smoke alone at 0.45, and the two together never over 0.45"): the ground looks' most over
 * the strength the smoke's texture is shown at, brought down to a whole step of a channel. The two strengths
 * one after the other are then at or under the ground looks' most on every pixel.
 * Where the smoke's setting is not over the ground looks' most the share is the whole, and the other ground
 * looks stand under the smoke's setting while a smoke stands: never over either.
 */
export function groundUnderSmokeAt(): number {
  return Math.min(1, Math.floor((groundAlphaMax() / smokeShownAt()) * CHANNEL_WHOLE) / CHANNEL_WHOLE);
}

/**
 * The share of what a part of the Censer's smoke asks that its second laying is laid at, inside a mark, in
 * the ground looks' layer (view.ts, endRun; rule 2 of addendum 022: inside a mark "the smoke there at 0.18 at
 * most", the smoke's most times `effect_in_mark_alpha`). The share of R88 (listedInMarkShare) brought down so
 * that a part that asks the smoke's most reaches the screen at that product's floor on a screen's channel:
 * the product is no whole number of steps, and the share itself read one step over it on the pixels
 * (MEASURED on the dev page, dev/smoke-cap.mjs, Dec 8, 2026: 46 of 255 where 45.9 is the most). What the
 * ground looks' texture reaches the screen at while a smoke's stands is groundUnderSmokeAt() times
 * smokeShownAt(), and a part of that layer is laid at its strength over groundAlphaMax(). Never over R88's share.
 */
export function smokeInMarkShare(): number {
  const most = smokeAlphaMax();
  const share = listedInMarkShare();
  const onScreen = Math.floor(most * share * CHANNEL_WHOLE) / CHANNEL_WHOLE;
  const reach = groundUnderSmokeAt() * smokeShownAt();
  return Math.min(share, (onScreen * groundAlphaMax()) / (most * reach));
}

// ---------------------------------------------------------------------------------------------------
// Sizes read from the data

/**
 * The reach at which a pickup is taken: the measure every loose thing's stand-in is sized by. PICK
 * (src/sim/contract/types.ts l.407 to l.442: a gem, a coin, a pickup and a chest on the ground hold a place
 * and no size; game-plan/BALANCE-feel.md l.193 gives the one length the plan ties to them).
 */
export function pickupSize(): number {
  return settingNumber('pickup_collect_radius_L');
}

/** The opening of an escape gate along its wall (game-plan/BALANCE-feel.md l.307, l.541). */
export function gateWidthL(): number {
  return settingNumber('escape_gate_width_L');
}

/** The rider's body radius. */
export function riderRadius(): number {
  return settingNumber('rider_body_radius_L');
}

/**
 * Half the mount's length. L is the mount's length, rump to muzzle (game-plan/BALANCE-feel.md, section 1,
 * "Horse body 1 L"): the unit itself, so one half of one, and no setting.
 */
export const MOUNT_HALF_LENGTH_L = 1 / 2;

/**
 * THE NUMBERS' STACK (the lead's ruling of Dec 5, 2026, 2:55 PM MT, on the second eye's four crops of numbers
 * laid over one another in a crowd): "(a) a number born where its laid box would meet the box of a number not
 * yet half faded is laid above that number, clear of its box by 2 px; (b) at most two such steps, so a stack
 * of three; where the third place is taken as well, the OLDEST of that stack lets go at once and the new one
 * takes the lowest free place; (c) no number moves after it is born (no sliding) and none is summed with
 * another ...; (d) where a big hit and a plain hit contest a place, the plain one is the one let go; (e) a
 * number never climbs into the HUDs top strip: there it is laid beside, not above."
 * PICK (the three numbers are the ruling's own and no row of the plan holds them: game-plan/BALANCE-feel.md
 * l.153 to l.161 give a figure its floors and no place among other figures; game-plan/GAME-PLAN-settings.md
 * l.38 says which hits get one): named here, each once, until the plan has rows for them (a need of the
 * plan, in the report). To undo: the three lines.
 *  - NUMBER_CLEAR_PX: "clear of its box by 2 px", read as pixels of the canvas (the stills the ruling was made
 *    on are measured in them), so half as many points on a screen of two pixels a point.
 *  - NUMBER_STEPS_MOST: "at most two such steps, so a stack of three".
 *  - NUMBER_HALF_FADED: "not yet half faded", the share of the strength a figure is laid with at its birth
 *    under which it is met by nothing.
 */
export const NUMBER_CLEAR_PX = 2;
export const NUMBER_STEPS_MOST = 2;
export const NUMBER_HALF_FADED = 1 / 2;

/**
 * The three words of the setting damage_numbers (game-plan/GAME-PLAN-settings.md l.38: "`off` hides hit
 * numbers; `big_hits` shows crits, Smite hits, evolved hits and boss hits only; `all` shows every hit"), and
 * the three as a list: a word handed to the scene is one of them (model.ts, setDamageNumbers).
 */
export const DAMAGE_NUMBERS = { off: 'off', bigHits: 'big_hits', all: 'all' } as const;
export const DAMAGE_NUMBERS_WORDS: readonly string[] = [DAMAGE_NUMBERS.off, DAMAGE_NUMBERS.bigHits, DAMAGE_NUMBERS.all];

/** Which hits get a damage number where the player's word was never handed: the start of the setting damage_numbers (GAME-PLAN-settings.md l.38), `off`, `big_hits` or `all`. */
export function damageNumbersWord(): string {
  return settingWord('damage_numbers');
}

/**
 * The word of a hit no weapon of the rider dealt (src/sim/contract/events.ts, enemyHit: "a hit no weapon of
 * the rider dealt (the Sapper's blast, the Dead Fuse) says `source: 'enemy'`; such a hit is credited to no
 * weapon, whatever `weapon` holds"). Such a hit lists no trace from the knight and jolts nothing; the body's
 * flash and the spark stay (kit/REQUESTS.md R109; the lead's order of Dec 4, 2026, 11:51 AM MT).
 */
export const HIT_BY_ENEMY = 'enemy' satisfies NonNullable<Extract<SimEvent, { type: 'enemyHit' }>['source']>;

/**
 * Whether a hit no weapon of the rider dealt gets a damage number where the setting would give a weapon's
 * hit of its kind one.
 * PICK (game-plan/GAME-PLAN-settings.md l.38 names the hits of the rider's weapons, "crits, evolved-weapon
 * hits and boss hits", and no hit one foe deals another; the lead's order of Dec 4, 2026, 11:51 AM MT: "The
 * number waits on the manager's word (my pick to it: none in any setting); build it so that one line
 * switches it"): none, in every word of the setting. To undo: `true` here, and such a hit is numbered as a
 * weapon's hit of its kind is; nothing else reads the pick (hitNumbered below).
 */
export const ENEMY_HIT_NUMBERED: boolean = false;

/**
 * Whether a hit gets a damage number: `word` the setting damage_numbers, `big` whether the hit is a big one
 * (isBigHit), `byEnemy` whether no weapon of the rider dealt it (HIT_BY_ENEMY).
 */
export function hitNumbered(word: string, big: boolean, byEnemy: boolean): boolean {
  if (!DAMAGE_NUMBERS_WORDS.includes(word)) throw new Error(`The scene has no rule for damage_numbers "${word}"`);
  if (byEnemy && !ENEMY_HIT_NUMBERED) return false;
  return word === DAMAGE_NUMBERS.all || (word === DAMAGE_NUMBERS.bigHits && big);
}

/**
 * The way a spark says where a foe's blow (a hit by HIT_BY_ENEMY) has no side to tell: its event names no
 * place it came from, or names the struck place itself. Where the event names a place of its own
 * (src/sim/contract/events.ts, enemyHit, `from`; kit/REQUESTS.md R113), the spark's way is the way from that
 * place to the struck place and this is not read (model.ts, case enemyHit).
 * PICK (kit/REQUESTS.md R15 gives the spark "the direction of the blow", which for a hit of the knight's is
 * the way from the knight): the way 0, one way for every such spark, and not the way from the knight, who
 * dealt nothing. To undo: blowAngle in its place (model.ts, case enemyHit).
 */
export const NO_BLOW_ANGLE = 0;

/**
 * The forms whose body is a boss's for a hit's number: a boss's and a giant's (src/sim/contract/types.ts
 * l.367, EnemyForm, holds no form of a lord's own).
 */
export const BOSS_HIT_FORMS: readonly EnemyForm[] = ['boss', 'giant'];

/** What the scene knows of a hit: the event's crit, the form of the weapon that dealt it, the body it landed on. */
export interface HitFacts {
  crit: boolean;
  /** The hit was a Smite's: the event's `smite` (src/sim/contract/events.ts, enemyHit; absent is no). */
  smite: boolean;
  /** The form of the weapon in the build ('base', 'evolved', 'fusion'), or null for a hit of no weapon of the build. */
  weaponForm: string | null;
  /** The form of the body hit, or null for a body the state no longer holds. */
  bodyForm: EnemyForm | null;
  /** Whether the body is the fight's own (State.boss.enemyId): a boss's, a giant's or a lord's. */
  fightsBody: boolean;
}

/**
 * Whether a hit is a big hit (game-plan/GAME-PLAN-settings.md l.38, `big_hits`: "shows crits, Smite hits,
 * evolved hits and boss hits only"). One set, for two things: the hits that `big_hits` shows and the hits
 * that take the big face are the same (the manager's check of Dec 2, 2026, 10:43 PM MT, B7). A crit; a hit
 * of a weapon past its base form; a boss hit, which is a hit on a boss's, a giant's or a lord's body: a body
 * of the forms above, or the fight's own body whatever its form. A Smite hit is one the event says is a
 * Smite's (enemyHit.smite).
 */
export function isBigHit(h: HitFacts): boolean {
  if (h.crit || h.smite) return true;
  if (h.weaponForm !== null && h.weaponForm !== 'base') return true;
  return h.fightsBody || (h.bodyForm !== null && BOSS_HIT_FORMS.includes(h.bodyForm));
}

/** The look of the spark of a hit a guard halved (model.ts and table.ts): the shield's, in place of the plain one. */
export const SPARK_GUARD = 'guard';

/**
 * The look of the spark of a hit that took the Smite bonus (kit/REQUESTS.md R76; the lead's ruling of Dec 3,
 * 2026, 12:37 PM MT: "the spark of a hit whose event says smite is listed with the look smite"): the event's
 * `smite` (src/sim/contract/events.ts, enemyHit). Its rays are the effects' painter's.
 * PICK (game-plan/ENEMIES-behaviours.md l.163 orders the shield spark on a blocked front hit; no line says
 * which spark a hit shows that a guard halved and that is a Smite's too): the guard's, as before this look;
 * `smite` stands where the look was none. To undo: the order of the two in model.ts, onEvent, enemyHit.
 */
export const SPARK_SMITE = 'smite';
/** The looks of a hit's spark as the model writes them: none, the guard's, the Smite's. */
export const SPARK_LOOKS: readonly string[] = ['', SPARK_GUARD, SPARK_SMITE];

/**
 * The two colours of a damage number, as numbers: a big hit's gold and the others' light. The starting look
 * of research/round7/compose/look/hud/RULES.md rule 44 (l.96): "big hits in `value` in gold, the other damage
 * numbers in `small`". The gold is the face of the HUD's gold numerals (the style `number_gold`) and the
 * light the face of its style `small`, both read from src/data/ui/styles.json. PICK
 * (research/round7/compose/dk/README.md l.48 and l.55: a number in the field does not grow with Text size,
 * so its two sizes are those of the roles that stay, `mark`, 16, 16, 22 and 34, and `hud`, 14, 14, 18 and
 * 26, which are the sizes of `value` and `small`, the roles that grow, l.41 and l.38; the manager's ruling
 * of Dec 2, 2026, 10:43 PM MT, C): the two faces come from the styles; the two sizes are to be read from
 * the data under names of the field's own when the data holds them, and until then they stay the scene's
 * own ratios of the pickup's collect radius (standin-style.ts, RATIO.digitBig and RATIO.digit), which stay
 * with Text size too. The window's family, which those sizes go by, is not told to the scene: a need.
 */
export function numberColours(): { big: number; plain: number } {
  const st = styles as unknown as { styles: Record<string, { treatment?: string }>; treatments: Record<string, { color?: string }> };
  const face = (style: string): number => {
    const treatment = st.styles[style]?.treatment;
    const m = /^#([0-9a-fA-F]{6})$/.exec((treatment !== undefined ? st.treatments[treatment]?.color : undefined) ?? '');
    if (!m) throw new Error(`The style "${style}" of src/data/ui/styles.json has no plain colour for a damage number`);
    return parseInt(m[1]!, 16);
  };
  return { big: face('number_gold'), plain: face('small') };
}

/** The seconds of the cross-fade that stands for the zoom's ease under Reduce motion (game-plan/GAME-PLAN-settings.md l.101). */
export function cutFadeS(): number {
  return proseNumber('reduce_motion_boss_camera_crossfade_s');
}

/**
 * The name of the most the field's zoom moves in a second (kit/addenda/031; the rider's rule,
 * src/sim/rider/field-zoom.ts, reads the same name guarded).
 */
export const FIELD_ZOOM_RATE = 'field_zoom_rate_per_s';

/**
 * The most the field's zoom moves in one tick: `field_zoom_rate_per_s` times the step's seconds (kit/addenda/031,
 * rule 8; the lead's YES of Dec 5, 2026, 1:01 PM MT). A change of the rules' zoom no larger than this is a drift
 * of the field and no step: Reduce motion's cross-fade is not laid over it (model.ts, the cut).
 * READ GUARDED, as the rider's rule reads it: a data that holds no such name has no such rule, and this is 0,
 * under which the cut's detector is the one of before the rule, to the bit. A name that is no number throws.
 * `table`: the settings read; the data's own unless a test hands another.
 */
export function fieldDriftPerTick(table: Readonly<Record<string, { readonly kind: string; readonly value: unknown } | undefined>> = settings): number {
  const s = table[FIELD_ZOOM_RATE];
  if (s === undefined) return 0;
  if (s.kind !== 'number' || typeof s.value !== 'number') throw new Error(`setting ${FIELD_ZOOM_RATE} is not a number in src/data/settings.json`);
  return s.value * stepSeconds();
}

/** The most bodies of any cap row, for a pool's first size (the cap rows of the plan, read from the data). */
export function largestCap(): number {
  let most = 0;
  for (const name of CAP_ROW_NAMES) most = Math.max(most, settingNumber(`cap_${name}`), settingNumber(`cap_event_${name}`));
  return most;
}

// ---------------------------------------------------------------------------------------------------
// Floors of the screen

/**
 * The least width of a mark's line, in points of the screen: the plan's floor of a danger mark's border
 * (game-plan/BALANCE-feel.md l.93 and l.159, "min 2.0 pt"), held at every zoom of the camera.
 */
export function lineFloorPt(): number {
  return settingNumber('danger_border_min_pt');
}

/**
 * The least height of a damage number's digit, in points of the screen. PICK (game-plan/BALANCE-feel.md
 * l.153 to l.161: the plan names floors for a danger mark's border, an overhead status icon and a HUD chip,
 * and none for a damage number): a digit takes the floor of the smallest mark shown over an enemy, the
 * overhead status icon's.
 */
export function numberFloorPt(): number {
  return settingNumber('status_icon_min_pt');
}

// ---------------------------------------------------------------------------------------------------
// A hit's flash

/**
 * The seconds the knight's flash lasts at a hit: "0.05 s local warm-white hit pulse"
 * (game-plan/GAME-PLAN-settings.md l.96; the data's `flash_hit_pulse_s`), read by its name (the lead's order
 * of Dec 3, 2026, 10:25 AM MT; before it a stand-in's own length stood here).
 * PICK (l.96 names the pulse of a hit and not whose; l.97 gives the enemies their own `HitFlash`): the
 * knight's flash is that pulse. To undo: this function.
 */
export function riderFlashS(): number {
  return proseNumber('flash_hit_pulse_s');
}

/**
 * The three words of the player's `flashing` (game-plan/GAME-PLAN-settings.md l.36: "`on`, `reduced`,
 * `off`"): the first is the setting's start, read from the data; the other two are the plan's words.
 */
export const FLASHING = { on: settingWord('flashing'), reduced: 'reduced', off: 'off' } as const;
/** The three, as a list: a word handed to the scene is one of them (model.ts, setFlashing). */
export const FLASHING_WORDS: readonly string[] = [FLASHING.on, FLASHING.reduced, FLASHING.off];

/**
 * The words of the rider's item's `state` (model.ts, the rider; the lead's ruling of Dec 3, 2026, 12:37 PM
 * MT; the manager's BUILD-31, 2 (e) and 3 (c)): `risen` while the safety of a rise runs (`until` the tick it
 * ends), `down` from the end of a run by death (`stateSince` that tick). Absent at every other time.
 * PICK of the two words, agreed with the knight's painter by mail: the plan names the aura
 * (game-plan/SCREENS-run.md l.1130) and the fall, and no word of a list.
 */
export const RIDER_STATE = { risen: 'risen', down: 'down' } as const;

/**
 * The two words of the `form` of an item of kind `rider` (kit/REQUESTS.md R85 and R86; the lead's ruling of
 * Dec 4, 2026, 3:45 AM MT: "YES to the item"; the contract's word is `RiderItemForm` of src/contracts/world.ts,
 * which says the same two): `own`, the empty word, on the knight's own item, the one item of every picture;
 * `safetyRing` on ONE ITEM MORE, the ring of his safety on the floor, listed for as long as his own item says
 * the state RIDER_STATE.risen and at no other time.
 *
 * What the ring's item carries, each the knight's own item's of the same picture: `x`, `y`, `size`, `size2`,
 * `facing`, `flags`, `state`, `stateSince` and `until`; its `id` is his. Every other field is as an item
 * begins (blankItem). It is listed among the floor paint, where the look RING_REVIVE_FLOOR is listed: over the
 * ground's things and the weapons' ground shapes, under the gems, the gold, every body and the knight
 * (model.ts). The picture is his painter's; the scene's stand-in lays nothing for it (table.ts).
 * STAND-IN OF A TYPE: the words are typed here until the contract's `RiderItemForm` is on main
 * (agent/contract-knight); then this list is held to that type.
 */
export const RIDER_FORM = { own: '', safetyRing: 'safetyRing' } as const;

/**
 * Whether an item is the knight's own: of kind `rider` and not the ring of his safety. A reader that wants
 * the knight asks this, never the kind alone (the contract's word on R86).
 */
export function isKnight(it: { readonly kind: string; readonly form: string }): boolean {
  return it.kind === 'rider' && it.form !== RIDER_FORM.safetyRing;
}

/**
 * The ticks the burst at a death lives (not the kept circle of a mutation line's one tick, which keeps the
 * stand-in's figure: model.ts, keptAfter): the plan's Steel fall, "`steel_blood_fade_s` 0.50 s; no pools, stains or limbs"
 * (game-plan/ENEMIES-behaviours.md l.63, the table of the falls, the row Steel, the column Remnant), read by
 * the data's name (the lead's ruling of Dec 7, 2026, 12:31 AM MT: "the sprays life is read from the datas name
 * and not typed"; before it the stand-in's own LIFE_S.burst stood here, which stays the stand-in's figure in
 * the chest ring's sum). The effects' painter imports it (his word of 1:02 AM: the item's `t` alone times his
 * picture, and he reckons the shares of the cut, the fan and the spray inside it himself).
 * ONE LIFE FOR EVERY DEATH: a regular's, an elite's, a giant's, a part's, a child's, a helper's, a lord's and a
 * boss's burst live the same ticks; the scene lays one burst a record `enemyKilled` and reads no form for it.
 * PICK (game-plan/ENEMIES-behaviours.md l.59, "Use the killing hit's element", and l.64 to l.68, the other
 * five elements' remnants of 1.00 s to 2.00 s): the record of a death names no element (src/sim/contract/
 * events.ts, enemyKilled), so every burst lives the Steel row's figure, the one the tree's painter draws. To
 * undo: this function.
 */
export function deathBurstTicks(): number {
  return ticksOf(settingNumber('steel_blood_fade_s'));
}

/**
 * The seconds a hit body's flash lasts: "enemies play 0.05 s `HitFlash`" (game-plan/GAME-PLAN-settings.md
 * l.97; the same in game-plan/ENEMIES-animation.md l.112, which the data build holds equal to it).
 */
export function hitFlashS(): number {
  return proseNumber('HitFlash_s');
}

/**
 * The most times one body begins a flash in a second, by the word of the player's `flashing` (the manager's
 * BUILD-55, by the lead's mail of Dec 4, 2026, 9:56 AM MT: "WITH FLASHING ON A BODY BEGINS A FLASH AT MOST
 * THREE TIMES IN ANY ONE SECOND; with Flashing reduced once a second, as picked; with Flashing off never",
 * game-plan/GAME-PLAN-settings.md l.353; the Smite has no case of its own).
 *  - `on`: the plan's own most, "avoid >3 flashes/s over 20% screen" (l.353).
 *  - `reduced`: the cap the same row of the plan gives its other pulse, the boss warning's, "(up to 1/s)"
 *    (l.96): the pick the ruling keeps.
 *  - `off`: none.
 * The three are the data's own, a number to a word of the setting (src/data, hitFlashMostPerS: the data
 * builder's mail of Dec 6, 2026, 10:14 PM MT; before it the first was read here from the plan's cell by a
 * pattern).
 * No word handed: the setting's start, as the model shows it (model.ts, setFlashing).
 * PICK (the ruling gives the count in a second and not how the flashes lie in it): an even rest, the second
 * shared out among the count (model.ts, flashEvery), as the one flash a second was laid before the ruling.
 * It is stricter than the ruling's letter: two hits nearer than a share show one flash, where the letter
 * would let a body spend its three at once and then wear its colours for the rest of the second. To undo:
 * the one line of model.ts, case enemyHit, that asks the rest. A body hit over and over wears its own
 * colours between two flashes; every hit still leaves its trace, its spark and its number.
 */
export function hitFlashMostPerS(word: string = FLASHING.on): number {
  // a word that is none of the setting's: the setting's start, as before the data named the three
  return planHitFlashMostPerS((FLASHING_WORDS.includes(word) ? word : FLASHING.on) as FlashingWord);
}

/**
 * The colour of the pulse a foe's body shows when a hit lands on it (kit/addenda/047, rule 1: "The pulse a
 * foe's body shows at a hit is drawn in `HitFlash_rgb`"; rule 2: "Every painter that lays the pulse reads the
 * colour from the data, and none types it: ... and the scene's stand-ins"), as the number a stand-in lays.
 * The stand-in knight's own flash at a hit is laid in it too (the mapper's row O2515; table.ts, rider; rule 4:
 * "The knight is not ruled here. His own flash at a hit stays as it is built until a sheet of his shows it in
 * this colour").
 */
export function hitFlashColour(): number {
  const m = /^#([0-9a-fA-F]{6})$/.exec(settingWord('HitFlash_rgb'));
  if (!m) throw new Error(`The scene reads no colour from HitFlash_rgb: "${settingWord('HitFlash_rgb')}"`);
  return parseInt(m[1]!, 16);
}

// ---------------------------------------------------------------------------------------------------
// The shake (game-plan/BALANCE-feel.md l.177)

/** A percent is a hundredth, and a degree a share of the half turn: units, no numbers of the game. */
const PERCENT = 100;
const HALF_TURN_DEG = 180;

/** The shake's numbers, each from the plan's line: amounts in L, the roll in radians, the trauma a share of the ceiling. */
export interface ShakeNumbers {
  /** The player's slider, as a share from 0 to 1 (`screen_shake_pct`). */
  share: number;
  /** The slider's whole, as the setting writes it (its start, the top of its range: model.ts, setScreenShake). */
  wholePct: number;
  /** The slider's share under Reduce motion (game-plan/BALANCE-feel.md l.178, `reduce_motion_screen_shake_pct`). */
  reduceShare: number;
  /** The ceiling at 100%: the most the picture moves, in L, and rolls, in radians. */
  maxL: number;
  maxRad: number;
  /** The decay's length, in seconds. */
  decayS: number;
  /** The most trauma: a share of the ceiling. */
  traumaMax: number;
  /**
   * A light weapon hit, from and to; the rider's hit; a boss's slam or crush, from and to: a Heavy or
   * Crushing hit on the knight (game-plan/SOUND.md l.259, row M012; riderHitShakeL). In L.
   */
  lightMinL: number;
  lightMaxL: number;
  riderHitL: number;
  slamMinL: number;
  slamMaxL: number;
}

export function shakeNumbers(): ShakeNumbers {
  return {
    share: settingNumber('screen_shake_pct') / PERCENT,
    wholePct: settingNumber('screen_shake_pct'),
    reduceShare: proseNumber('reduce_motion_screen_shake_pct') / PERCENT,
    maxL: settingNumber('camera_shake_max_L'),
    maxRad: (settingNumber('camera_shake_max_deg') * Math.PI) / HALF_TURN_DEG,
    decayS: settingNumber('camera_shake_decay_s'),
    traumaMax: proseNumber('camera_shake_trauma_max'),
    lightMinL: proseNumber('camera_shake_light_hit_min_L'),
    lightMaxL: proseNumber('camera_shake_light_hit_max_L'),
    riderHitL: proseNumber('camera_shake_rider_hit_L'),
    slamMinL: proseNumber('camera_shake_boss_slam_min_L'),
    slamMaxL: proseNumber('camera_shake_boss_slam_max_L'),
  };
}

/**
 * The amount of a hit that lands on the knight, in L, by the hit's class, whoever deals it (the manager's
 * order of Dec 2, 2026, 10:03 PM MT). game-plan/SOUND.md l.259, row M012: "when the hit is of class Heavy
 * (20%) or Crushing (35%), such as a boss slam; the shake is 0.20 to 0.28 L"; game-plan/BALANCE-feel.md l.177
 * gives the rider's hit `0.14 L`. PICK (SOUND.md l.259 names the range for the two classes and not which
 * class takes which end): a `Graze` and a `Hit` the rider's amount, a `Heavy` the range's low end, a
 * `Crushing` its high end. The larger of two jolts stands (model.ts, jolt). A strike that turns live shakes
 * nothing of its own, a boss's of any class too (the lead's ruling of Dec 6, 2026, 9:55 PM MT): the amounts
 * are of a hit, and a strike that hits nobody leaves the mark the rider is reading where it is.
 */
export function riderHitShakeL(n: ShakeNumbers, cls: DamageClass): number {
  return cls === 'Crushing' ? n.slamMaxL : cls === 'Heavy' ? n.slamMinL : n.riderHitL;
}

// ---------------------------------------------------------------------------------------------------
// A boss's ring

/** The width of the ring's band, outside its wall, in L (game-plan/BALANCE-feel.md l.132). */
export function arenaBandL(): number {
  return proseNumber('boss_arena_band_L');
}

/** The strength of the band in the boss's warning, as a share of its whole (game-plan/ENEMIES-bosses.md l.78). */
export function arenaWarningShare(): number {
  return proseNumber('boss_arena_warning_band_strength_share');
}

/** The seconds the wall takes to rise at the end of the warning (game-plan/ENEMIES-bosses.md l.83). */
export function arenaWallRisesS(): number {
  return proseNumber('boss_arena_wall_rises_s');
}

/** The seconds the band takes to fade when the boss dies (game-plan/ENEMIES-bosses.md l.86). */
export function arenaBandFadesS(): number {
  return proseNumber('boss_arena_band_fades_s');
}

/**
 * The gate's tick at which the run ended, by the rules' own log: the last checkpoint written for the end
 * (src/sim/contract/types.ts, Checkpoint and CheckpointWhy; src/sim/field/index.ts, endRun). Undefined
 * where the run lives or the log holds none.
 */
export function endGateTick(state: State): number | undefined {
  if (state.run.end === null) return undefined;
  const points = state.log.checkpoints;
  for (let i = points.length - 1; i >= 0; i--) if (points[i]!.why === END_CHECKPOINT) return points[i]!.gateTick;
  return undefined;
}
/** The word of the checkpoint a run's end writes. */
export const END_CHECKPOINT = 'end' satisfies CheckpointWhy;
