// The picture seam: the contract between the scene of a level (src/scenes/level/) and the painted world
// (src/world/). Types only. It is the lead's: a change goes through the lead, as with src/sim/contract/.
//
// The scene makes, for every picture, a list of the things to draw. For each thing it asks the register of
// src/world/ `lookFor(kind, look, form)`. A painter answered lays that thing's parts in the place of the
// scene's stand-in; null answered, the stand-in is laid as before and still flags itself. With nothing
// registered the level draws as it did before the seam.
//
// A painter is a plain function of the item and the sink. It keeps no memory a picture depends on and reads
// no clock of the machine (tests/no-clock.test.ts): what moves, moves by `sink.now`, so the same run gives
// the same pictures at any picture rate, live or in a replay.
import type { Texture } from 'pixi.js';
import type { HartHinge } from '../world/hart-hinge';
import type { CrewPose } from '../world/platform-crew';
import type { EttinSide } from '../world/ettin-side';
import type { EmptyBanner } from '../world/empty-banner';
import type { CutLoosePose } from '../world/cut-loose';
import type { BloomCue } from '../world/backdraft-bloom';
import type { GlamourCopy } from '../world/bodies/glamour-copy';
import type { LateFoot, SplitSource } from '../world/split-source';

/** Transient cues for the particular combatant on screen, never part of a save. */
export interface BossCues {
  /** A locked Lure Bolt waiting at the string between M2 flights. */
  lureNocked?: true | undefined;
  /** Courtier's nocked arrows, in locked world bearings, excluding empty slots. */
  courtierFan?: readonly number[] | undefined;
  /** An independently moving ambusher or called guard, not a scripted crossing or offspring. */
  fieldRecruit?: boolean | undefined;
  /** Free field movement at the last living tick. Zero includes a hover; dead speed stays zero. */
  lastMoveSpeed?: number | undefined;
  lastMoveHeldTicks?: number | undefined;
  /** Splitter offspring only: ticks since the freeze-adjusted birth, held at death or clearing. */
  splitterAge?: number | undefined;
  splitSource?: (SplitSource & { height: number }) | undefined;
  lateBrood?: boolean | undefined;
  /** Keep the residue at the locked footfall when the child starts to walk. */
  lateFoot?: LateFoot | undefined;
  glamour?: GlamourCopy | undefined;
  /** Stance of a rallied regular, scaled about the planted foot. */
  rallyRise?: number | undefined;
  /** A Banner of Ruin still sustaining at least one living ally. */
  litStandard?: true | undefined;
  /** Height of a newly raised swarm body during its contact grace. */
  raiseRise?: number | undefined;
  /** Still above ground and vulnerable, before the travelling ridge. */
  digProgress?: number | undefined;
  /** The Chime Caller is recovering without a staff, not recalling an intact one. */
  chimeBroken?: true | undefined;
  /** Last locked foot of the intact staff, after the final pulse unplants it. */
  chimeRecall?: { x: number; y: number } | undefined;
  /** Actual launches in this lob, excluding throws cancelled before release. */
  lobThrown?: number | undefined;
  /** A blow from the rider's current position can interrupt the Matriarch. */
  breathFlank?: boolean | undefined;
  /** Zero-based lock in the current Tri-Orb Barrage. */
  orbIndex?: number | undefined;
  /** Distance along this wand's warning to the locked crossing. */
  hexCrossL?: number | undefined;
  /** Veteran Judicator's second act, not the cardinal cross. */
  starTurn?: boolean | undefined;
  /** Crossfire: a partner's blast reaches this Warden. Only the tell marks the feet. */
  forgeRim?: 'tell' | 'blast' | 'both' | undefined;
  /** Phase II Hung Chain: neither weapon is active during the heel turn. */
  hungChain?: 'censer' | 'lance' | undefined;
  hungDisk?: { readonly x: number; readonly y: number; readonly r: number } | undefined;
  censerOut?: boolean | undefined;
  /** Progress through the stationary, crossable refill only. */
  snagWindow?: number | undefined;
  snagRoot?: { x: number; y: number } | undefined;
  /** Great Roc S2: the column is no longer in the claws. */
  drumOut?: boolean | undefined;
  /** Plain Boggart: its only slab is still a solid on the floor. */
  stonePlanted?: boolean | undefined;
  rocGust?: number | undefined;
  /** Passable length of each Great Roc sand stream, in angular order. */
  rocReach?: readonly number[] | undefined;
  /** LA8: the statue head belongs to the falling or landed obstacle, not the carrier. */
  seraphHeadOut?: boolean | undefined;
  hartHinge?: HartHinge | undefined;
  wolfCount?: 1 | 2 | undefined;
  huntHand?: 'held' | 'interrupt' | undefined;
  /** Weapon contact radius for the offered glove, not the movement radius. */
  huntReach?: number | undefined;
  /** Bearing to the wolf currently taking the Thane's order, not the rider. */
  huntAim?: number | undefined;
  sandPlunge?: 'dig' | 'collapse' | 'breach' | undefined;
  platformCrew?: CrewPose | undefined;
  /** Locked platform javelin bearings in the Bull's rail order, not the rider's current bearing. */
  platformLines?: readonly number[] | undefined;
  ettinSide?: EttinSide | undefined;
  emptyBanner?: EmptyBanner | undefined;
  cutLoose?: CutLoosePose | undefined;
  groove?: 'glow' | 'flare' | 'fused' | undefined;
  thornTie?: { x: number; y: number } | undefined;
  /** Cut tick while the Huntmistress still owes the rest of her burst. */
  thornSnap?: number | undefined;
  plantedStilts?: { x0: number; y0: number; x1: number; y1: number } | undefined;
  /** Ground contact of a glancing Ogre charge, distinct from the locked aim. */
  pillarImpact?: { x: number; y: number } | undefined;
  /** Heading of a live Keep Stampede contact beyond the told strip. */
  rushFront?: number | undefined;
  /** Fraction of the Ferryman's trench-earned opening, absent on self-blasts. */
  rackVent?: number | undefined;
  /** Column Crush shattered a cooled plate, not the ordinary open haul. */
  armourBreak?: true | undefined;
  /** Painted sun-disc on Outrider ribbons and shards; x2/y2 remain the standard's foot. */
  khanDisc?: { x: number; y: number } | undefined;
  ribbonTautAtBreak?: number | undefined;
  arbiterAngles?: number | undefined;
  /** Actual M2 launch tick, independent of the next halo preview. */
  arbiterRelease?: number | undefined;
  arbiterWall?: readonly number[] | undefined;
  horizonBarrage?: readonly number[] | undefined;
  /** D5: only the remaining clipped diagonals, indexed by firing beat. */
  crossedCaps?: Partial<Record<1 | 2, { axis: number; live: boolean }>> | undefined;
  /** D6: each fitted glass waits, pours, then disappears with its own disk. */
  sandGlasses?: { near?: 'tell' | 'live'; far?: 'tell' | 'live' } | undefined;
  /** The one-hit cap has cleared both pairs before First Light's strike ends. */
  firstLightSpent?: true | undefined;
  /** R8's surviving dotted bearing, from the locked floor rather than the rider. */
  terraceBearing?: number | undefined;
  /** First Light's second pair can be previewing or starting its tell at zero progress. */
  firstLightPreview?: boolean | undefined;
  /** Antler Rush has lifted its central hit; only the fork tips are live. */
  antlerFork?: true | undefined;
  backdraftBloom?: BloomCue | undefined;
  /** All buds trampled, but the Duchess still owes the next rest. */
  wiltOwed?: boolean | undefined;
  /** Two bits per compass side, clockwise from north, for guards actually on post. */
  hostPosts?: number | undefined;
  /** Hierarch's staff: swing or call progress; loose only during the earned stand. */
  astrolabe?: { phase: 'call' | 'align' | 'loose'; t: number } | undefined;
}

/**
 * The forms of an item of kind rider (see WorldItem.form).
 * '': the knight's own item, as it was before this word.
 * `safetyRing` (R86, the knight's painter's ask and its pick of the word; the lead's order of Dec 4, 2026,
 * 3:48 AM MT; game-plan/SCREENS-run.md l.1130: "glowing with a clear golden safety aura"): one item more,
 * the item R85 orders of the scene, listed among the floor paint (with the ground's own things, under every
 * body and the knight, where the ring of the look `reviveFloor` is listed) for as long as the knight's own
 * item says the state `risen`, and at no other time. It is no second knight: a reader that wants the
 * knight's own item asks kind rider and NOT this form. What else the item carries is the scene's to say
 * (src/scenes/level/kinds.ts). A painter that paints no such form leaves it to the scene's stand-in.
 */
export type RiderItemForm = '' | 'safetyRing';

/** The kinds of things a level's scene lists, in the order of their layers from the ground up. */
export type WorldKind =
  | 'ground' | 'solid' | 'prop' | 'arena' | 'arenaWall' | 'warning' | 'hazard' | 'gem' | 'coin' | 'pickup' | 'chest' | 'enemy' | 'status' | 'swing' | 'health' | 'rider'
  | 'shot' | 'shape' | 'trace' | 'spark' | 'burst' | 'ring' | 'number';

/**
 * The yes or no facts of a thing, as bits of `WorldItem.flags`. The values live twice, in the scene and in
 * src/world/index.ts (`FLAG`), both typed by this, so neither can move alone.
 */
export interface WorldFlags {
  /** A body hit a moment ago. */
  readonly flash: 1;
  /**
   * A body held: by a stun, or by a Freeze. On a DEAD body's item (kit/REQUESTS.md R105, the bodies'
   * builder's ask; the lead's mails of Dec 4, 2026, 9:28 AM, 11:07 AM and 1:09 PM MT): kept where the body
   * showed 'frozen' (src/sim/contract/types.ts, Enemy.shown) at the last tick the scene saw it alive, so
   * that its painter plays the death in ice; a body that died free, one whose Freeze ended before its last
   * living tick, and one a plain stun held carry no such bit when dead.
   */
  readonly stunned: 2;
  readonly slowed: 4;
  readonly untargetable: 8;
  readonly carriesGold: 16;
  /** A boss in its opening. */
  readonly open: 32;
  /** A crit, on a damage number. */
  readonly crit: 64;
  /** A chest the rider touched; an arena ring that is locked. */
  readonly set: 128;
  /** The rider at zero health or under. */
  readonly down: 256;
  /** A big hit, on a damage number. */
  readonly big: 512;
  /**
   * An elite going off at a boss's warning. O1082 (the scene's builder's words of Dec 5, 2026, 6:06 AM MT,
   * written as sent; lent by the lead, 6:15 AM MT): also on a body the rules took off the field through a
   * gate (the beat `escape` of enemyBeat): the scene lists it on from where it stood, straight out, with
   * `angle` the way it goes, `speed` its speed, and `t` the share of its way that is spent; the scene thins
   * it by that share itself, a painter draws it whole.
   */
  readonly leaving: 1024;
  /**
   * A named elite in veteran trim (kit/REQUESTS.md R46; game-plan/ENEMIES-elites.md l.24, "Starting on Level 6
   * of each land, named elites appear in veteran trim"; ENEMIES-animation.md l.32, the veteran ring): on a
   * body's item, living, going off or dead. The scene sets the bit. Owed of every list typed by this
   * (the keeper's row O408, Dec 11, 2026): `FLAG` of src/world/index.ts carries the value, and the scene's
   * own list too (src/scenes/level/kinds.ts), so the word that was optional while one of them lacked it is
   * so no more.
   */
  readonly veteran: 2048;
  /**
   * Reduce Motion is on (kit/REQUESTS.md R63; kit/addenda/012-sizes-and-lengths.md rule 7, "With Reduce Motion
   * on it holds one strength from its start to its end"; game-plan/GAME-PLAN-settings.md l.97): in every
   * picture drawn while the player's option is on, and in none drawn while it is off, on the rider's item,
   * hit or not (kit/REQUESTS.md R63); on every item of the kinds spark, ring and burst but the shuffle dust
   * and the Badger's hoof dust, two rings that say no such bit (kit/REQUESTS.md R75, "every spark and ring");
   * on every item of the kinds hazard and warning (game-plan/GAME-PLAN-settings.md l.103, "Danger mark
   * interior motion"); on the thaw's item, the status `thawed` (kit/REQUESTS.md R211); and on a held living
   * body's item, the one that says `heldSince` and `heldUntil` (kit/REQUESTS.md R212;
   * kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md l.30, "Under Reduce Motion the telling is a still
   * change and no shake."). On no other item. A painter reads it and stills what it moves; no rule reads it.
   * Optional only until `FLAG` of src/world/index.ts carries the value too (that file is not the scene's):
   * the scene sets the bit from this rev on.
   */
  readonly reduceMotion?: 4096;
  /**
   * The knight's capped pulse of a hit (kit/REQUESTS.md R75; game-plan/GAME-PLAN-settings.md l.36, `reduced`
   * "caps luminance pulses"): on the rider's item, where the player's `flashing` is reduced (sink.flashing),
   * in the place of `flash` and for the same ticks (`flash_hit_pulse_s` from the hit); the scene times it,
   * the knight's painter lays the pulse at its cap and never the whole figure flat white. Under `off` he
   * carries neither bit. Optional only until `FLAG` of src/world/index.ts carries the value too (that file
   * is not the scene's).
   */
  readonly hitTint?: 8192;
}

/**
 * One thing to draw, as a painter may read it. Places and sizes are in L on the ground of the rules (x to
 * the right, y down the screen). The fields a kind does not use are 0 or ''. A painter never writes it: the
 * scene uses the item again for the next thing.
 */
export interface WorldItem extends Readonly<BossCues> {
  readonly kind: WorldKind;
  /** The id the state gives the thing; the scene's own count for a mark of its own; 0 where there is one only. */
  readonly id: number;
  /** Where it is in this picture, already placed between two ticks. */
  readonly x: number;
  readonly y: number;
  /** A second place: the far end of a capsule or a trace. For the ground: the view's width and height. */
  readonly x2: number;
  readonly y2: number;
  /** The radius, or the outer radius. */
  readonly size: number;
  /**
   * The inner radius of a ring or a sector; the half length of the rider's mount; half the length of a
   * hazard's square lane (see `mark`). On a ring of the look `stoneBounce` (see `look`) and on a flown circle
   * (see `shape`) it says whether `angle` tells a way, and is read before it.
   * On a circle of the kinds hazard and warning whose printed mark is `aura` (see `mark`; T53, the lead's
   * ruling of Dec 6, 2026, 9:58 AM MT and his row of 10:11 AM MT, on the Captain's Rally, whose rim began
   * under his bar; worded with the marks' painter, 10:16 AM MT, and the scene's builder, 10:22 AM MT): the
   * radius, in L from the item's `x`, `y`, that the whole of the aura's line stands outside when it begins:
   * no paint of the aura lies within it at the tell's first step, and it is the line's INNER edge that
   * stands on it, not the rim's outer side. The scene writes it (the far corner of the bar of the body the
   * aura stands about, and its gap) and nothing of the line's breadth, which is the painter's alone: the
   * painter begins the rim at this and his line's breadth, or where it began before the word if that is
   * farther out, never past `size`. Never more than `size`. 0: not told, and a painter begins the rim where
   * it began before the word. On every other circle of the two kinds it stays 0.
   */
  readonly size2: number;
  /**
   * The direction and the half angle of a sector, in radians; `angle` is the way of the length of a hazard's
   * square lane (see `mark`). spark and burst: `angle` is the direction of
   * the blow, the way it went from the one who dealt it to the place it landed (0 to the right, a quarter
   * turn down the screen), so that what flies off flies on that way.
   * enemy: the aim of the body's act (src/sim/contract/types.ts, EnemyAct.dir), in radians as
   * atan2(dir.y, dir.x) on the state's ground: 0 to the right of the screen, a quarter turn down it, in
   * (-pi, pi]; not mirrored by `facing`. It stands in every state of an act: for a boss of a role the
   * fight's frame writes the way on every tick from its bag's aim, so at rest and walking it is the last
   * aim. 0 where the body has no act or its way has no length: an aim straight to the right and no aim
   * read the same. On a dead body (the lead's ct48 of Dec 10, 2026, 2:57 AM MT): the `angle` its living
   * item said at the last tick the scene saw it alive, so that a body turned to its heading falls the way
   * it flew (src/world/bodies/regular.ts, headingOf) and one that says `diedIn` (see `state`) keeps the aim
   * it had at the blow. Written by the scene from the sha of that order on; before it a dead body's is 0.
   * To undo: this sentence.
   */
  readonly angle: number;
  /**
   * kind enemy (kit/REQUESTS.md R224; asked by the giants' painter for row O2633; the lead's ruling ct70 of
   * Dec 10, 2026, 2:14 PM MT, YES as a working pick): the way the body moves on the ground on this tick, in
   * radians as `angle` is: atan2(dy, dx) on the state's ground, 0 to the right of the screen, a quarter turn
   * down it; not mirrored by `facing`. Written by the scene from the same step of the body it reckons
   * `facing` from; a reader reads it and never writes it. It is the way of the MOVE, not of the aim:
   * `angle` stays what it was before the word. Absent: the body stands on this tick, and every other kind.
   * A move straight to the right is told as 0, so a painter asks whether the word is there, never whether
   * it is nought. A painter that does not read it lays the body as before the word.
   * On a dead body (an item with `deadAt`; the lead's sc192 of Dec 10, 2026, 7:20 PM MT, a row of his for
   * kit/REQUESTS.md asked by the giants' painter, named to the contract by the scene's builder): the word
   * its living item said at the last tick the scene saw it alive; absent where that item said none. So it
   * is the way the body moved on its last step alive, and none where it stood: a dead body moves no more,
   * and "on this tick" above is said of a living one. The same shape as the clause of `angle` on a dead
   * body (ct48). Written by the scene from the sha of that order on; before it a dead body's item says
   * none. To undo: this sentence.
   */
  readonly moveAngle?: number | undefined;
  /**
   * kind shape (the effects' painter's ask of Dec 13, 2026, 7:54:10 AM MT; the keeper's row O3674; the lead's
   * ruling scene248 of Dec 13, 2026, 7:56 AM MT, YES as a working pick): on a weapon's shape that is a sector
   * whose `arc` is pi or more, the angle that shape had on the first tick the scene listed it, in radians as
   * `angle` is, the same on every picture of its life and of the steps it is listed on after it left the
   * rules' list. Written by the scene; a reader reads it and never writes it. `angle` stays the rules' own on
   * every tick. Absent on every other shape and every other kind. A round begun straight to the right is
   * told as 0, so a reader asks whether the word is there, never whether it is nought. A painter that does
   * not read it lays the shape as before the word. Where the scene first lists a shape in the middle of its
   * life (a ride taken up again), the word is the angle of that tick. To undo: the field line and its comment.
   */
  readonly firstAngle?: number | undefined;
  readonly arc: number;
  /**
   * 1: it looks to the right; -1: to the left. On a ring of the look `shuffleDust` (see `look`): the sign of
   * the body's turn, not a side.
   */
  readonly facing: 1 | -1;
  /**
   * The row inside the kind. enemy: the body's id of the data (`enemy_la1_boar_raider`). hazard:
   * `<shape>.<class>` (`circle.Heavy`). warning: the shape of an event's mark (circle, capsule, sector, ring),
   * or `entry` for an entry mark of a boss's call, where one of the called comes in (kit/REQUESTS.md R27). gem: its tier. coin: coin, pouch, purse. pickup:
   * food, horn, keg, phial. prop: standard, food. solid: its size class, or `barrier` for a raised solid
   * (see `lanedAt`). ring, spark: the cause. burst: the
   * id of the data of the body that died (as enemy). ground: the code of the land the level lies in (`LA1`
   * to `LA8`), '' where no level stands behind it. health: the id of the data of the body it is the mark of
   * (as enemy). rider, arena, arenaWall, chest, shot, trace, number: ''.
   * ring, the look `going` (kit/REQUESTS.md R36): the gold cue of an elite going off at a boss's warning, an
   * item of its own for as long as his body is listed with `leaving`, among the scene's own marks (over the
   * bodies, the knight, the shots and the weapons' shapes): `id` the elite's, `form` his form (elite,
   * namedElite), `x`, `y` his shown place in the same picture, `size` his radius, `angle` the way he goes,
   * `facing` his, `t` the share of his going that is spent (0 at the tick he was taken off, towards 1 at the
   * warning's end), `flags` 0. The scene lays nothing of the cue over a painted body.
   * ring, the look `stoneBounce` (T52; the effects' painter's line (A) of Dec 6, 2026, 3:04 AM MT, by the
   * lead's ruling of 3:02 AM MT): the mark of a stone that bounced, an item of its own laid at the `pos` of
   * a `weaponFired` of the weapon `rune_stones` whose beat is `bounce` (src/sim/contract/events.ts), `x`,
   * `y` that place, listed for the scene's life of a spark from that tick: `stateSince` the bounce's tick.
   * `angle` the stone's NEW way, in radians as atan2(dy, dx) on the state's ground (0 to the right, a
   * quarter turn down the screen), where the scene can reckon it: `size2` 1 where `angle` is told, `size2`
   * 0 and `angle` 0 where it is not. So a painter reads `size2` before `angle`: a way straight to the
   * right and no way told read the same in `angle`.
   * ring, the look `shuffleDust` (the effects' painter's row of Dec 7, 2026, 7:10 AM MT, by the lead's
   * rulings of 5:57 AM and 6:47 AM MT): the dust of one shuffle step of the Ogre
   * (game-plan/boss-cards/LA1-borderland-keep.md l.37), an item of its own for each event `bossBeat` of
   * the rules whose moment is the step's cue `B016` (src/sim/boss/breaker-la1.ts), listed from that tick
   * for the length of that cue in the data's sound list and then dropped; UNDER the danger marks and under
   * the bodies, over the floor. `x`, `y` the body's ground point on the step's tick, never moved after;
   * `size` his radius; `angle` his bearing to the rider on that tick, in radians as atan2(dy, dx) on the
   * state's ground; `facing` the sign of his turn on that tick, 1 as the angle grows (clockwise as the
   * player sees it), -1 the other way, and no side he looks to; `stateSince` the step's tick; `t` the
   * share of its life gone; `flags` 0, with Reduce motion on too, and the same item under every word of
   * Flashing (the cloud is whole: paint, no light). Each step its own item with its own `id`: more than
   * one may lie at once. The sign is the scene's reckoning from the state's places of the tick and of the
   * tick before (the event tells none); tests/scenes/level/shuffle-dust.test.ts holds it against the
   * rules' own count on a real ride.
   */
  readonly look: string;
  /**
   * enemy: its form (regular, elite, namedElite, giant, boss, helper, event). burst: the form of the body
   * that died. hazard and warning: the phase (tell, live). arena: warning, fight, dead; arenaWall: as the
   * `arena` item of the same picture (see `gates`). chest: its source
   * (elite, boss, war). health: the form of the body it is the mark of. status: the form of the body it
   * stands on (the lead's ruling of Dec 5, 2026, 7:43 AM MT), but the ice of a frozen body, which says ''
   * while the bodies' painter names its ice for that form alone. rider: a word of RiderItemForm, ''
   * on the knight's own item and `safetyRing` on the ring of his safety. solid, the look `barrier`: '',
   * `foot` or `falling` (see `lanedAt`). Else '' or a damage class.
   * burst, the look `keg_lob`: '' on the keg in the air, `shadow` on its shadow under the bodies (kegs.ts).
   */
  readonly form: string;
  /** A share from 0 to 1: how far a tell has run, how much of a mark's life is spent. */
  readonly t: number;
  /**
   * A damage number's value; a body's share of health left. health (kit/REQUESTS.md R38): the mark of the
   * health of one living body that has one (an elite, a named elite, a giant, a boss), an item of its own
   * laid over every living body and under the rider: `x`, `y` the middle of the bar as the scene lifts it
   * over the body (R12), `size` the body's radius, `value` the share of its health left (0 to 1), `id`,
   * `look` and `form` the body's, and of `flags` the body's `untargetable` alone. None is listed for a dead
   * body nor for an elite going off.
   * On a status whose `look` is a row of status marks (the body's words of bleed, burn, chill, rot, shock
   * in that order with one space between; src/scenes/level/status-row.ts, the lead's order of Dec 8, 2026,
   * 8:57 AM MT): `x` is the body's, `y` the top the row's foot stands over (the top of its health mark as
   * the picture lists it, else the one top of the body as it walks and stands), `size` the body's radius,
   * `value` the stacks of Chill that stand (0 where the look holds no chill), `form` the body's form and of
   * `flags` its `untargetable` alone; it is listed after every health mark and only where a painter answers
   * the look, and none is listed while the Revive prompt is up (the rules' overlay of the kind `revive`; the
   * lead's ruling of Dec 8, 2026, 10:53 AM MT).
   */
  readonly value: number;
  /** Bits of `WorldFlags`. */
  readonly flags: number;
  /**
   * The moment of a body (kind enemy), so that a painter can pick its key by the rules' ticks and keep no
   * memory. Each is absent where the scene does not know it, and on every other kind but the rider (below)
   * and, for `since` alone, the warning of a fight's neutral ground (the last paragraph here).
   * `speed`: how fast the rules move it, in L a second; 0 where it stands.
   * `since`: the tick it first came on screen (Enemy.onScreenTick); absent while it has not.
   * `hitAt`: the tick of its last hit that no guard halved; absent where it was never hit.
   * `flinchAt`: on a boss, lord, LA2–8 giant or the Hammer Warden, the tick of the hit that began its flinch
   * in course, a tick as `hitAt` is: a flinch is in course on the ticks of `boss_flinch_s` from that tick,
   * that tick the first; a hit on one of them moves `hitAt` and not `flinchAt`; the first hit after them
   * begins the next; once the flinch has run out it stays that tick until then. Absent where the body was
   * never hit and on every other form. A dead body's item keeps it as it keeps `hitAt`. (The lead's ruling of
   * Dec 9, 2026, 12:24 PM MT; the scene builder's sentence; the plan: game-plan/ENEMIES-bosses.md l.228.)
   * `deadAt`: the tick it died. A body with a `deadAt` is a dead one: the scene lists it, where a painter
   * answers for it, at the place it died for the longest death of the plan's clip table
   * (game-plan/ENEMIES-behaviours.md, the table `Clip`, the row `Death`), with the look, form, facing, `since`
   * and `hitAt` it had and `speed` 0. A painter draws nothing of it once its own death is spent. The scene
   * lays no mark of its own over a dead body.
   * The rider's item (kind rider) carries his own moments by the same names: `speed`, in L a second from the
   * rules' `vel`, 0 at a halt; `hitAt`, the tick of his last hit, absent where he was never hit, and with it
   * `angle`, the direction the hit threw him, in radians: away from the place the hit came from, where the
   * rules' event names one that is another place than his (src/sim/contract/events.ts, riderHit, `pos`);
   * else away from the body that struck, where it stands on the field at another place than his; else
   * against his riding (row O1881 of work/OWED.md; kit/REQUESTS.md R213); `since`, the tick his facing
   * last changed, absent while it has not; and `sinceBefore` (kit/REQUESTS.md R22), the tick of his facing
   * change before that one, absent where there was none and wherever `since` is absent: the facing before
   * this one had lasted `since - sinceBefore` ticks when it ended, so a turn begun inside an unfinished flip
   * can start where that flip stood. On every other kind it is absent.
   * `sweepAt` (the lead's row of Dec 7, 2026, 5:29 AM MT; the knight's painter's name): the tick of his last
   * sweep of the Wings of Light, a tick as `hitAt` is: the tick of the last rules' event `weaponFired` whose
   * weapon is `mutation_holy` on a tick on which the rules list a box of that look begun on that tick (the
   * line fires at the Radiant Glory's flash too, which lays circles and is no sweep); absent before the
   * first; earlier by the gate's ticks the world has stood since it, as its light's ticks are (see `shape`),
   * so that `sink.now` less it is the sweep's age on the scene's clock. Told under every word of Flashing. On
   * every other kind it too is absent.
   * On a warning whose `look` is the kind of a fight's neutral ground (src/sim/contract/types.ts,
   * FightGround.kind, 'seam' the first; the mapper's row O1835), listed one a ground in the fight's order
   * under every danger mark and only where a painter is named for that look by a line of its own: `id` is
   * the ground's, `shape` the word of its geometry with the fields as on the kind shape (circle `x`, `y`,
   * `size`; capsule `x`, `y` and `x2`, `y2` its two ends in the rules' order, `size` its radius, nought a
   * line; ring `size` the outer radius and `size2` the inner; sector as the ring with `angle` its way and
   * `arc` its half angle), `since`, `until`, `state` and `stateSince` the ground's own in ticks of the rules
   * (absent where the ground says none), `value` its side (1 or -1 by the ends' order, 0 where none is
   * told), of `flags` Reduce motion's bit alone, and no `form` and no `t`.
   */
  readonly speed?: number | undefined;
  readonly since?: number | undefined;
  readonly sinceBefore?: number | undefined;
  readonly hitAt?: number | undefined;
  readonly sweepAt?: number | undefined;
  readonly sweepFacing?: 1 | -1 | undefined;
  readonly sweepAngle?: number | undefined;
  /** Painted mount on this picture; the box still fixes the sweep's outer contact. */
  readonly sweepRider?: WorldItem | undefined;
  /** Rider whose painted crest supplies the first Storm arc, never an enemy jump. */
  readonly stormRider?: WorldItem | undefined;
  readonly flinchAt?: number | undefined;
  readonly deadAt?: number | undefined;
  /**
   * kind rider: the tick a whole flip to his facing would have begun for him to stand where he stands now
   * (the knight's painter's rule, mailed Dec 3, 2026, 8:03 AM MT; lent by the lead at 8:09 AM MT). On the
   * tick `now` his facing changes, with `T` the flip in ticks (`facing_flip_s`, game-plan/BALANCE-feel.md):
   * `p` is `T` where he never turned before, else the lesser of `T` and `now - turnFrom`; then
   * `turnFrom = now - (T - p)`. So a turn begun inside an unfinished flip starts where that flip stood,
   * through any row of turns. It can lie before tick 0. Given wherever `since` is given, absent wherever
   * `since` is absent; `since` and `sinceBefore` stand as they were. On every other kind it is absent.
   */
  readonly turnFrom?: number | undefined;
  /**
   * kind rider: the tick a whole swing to the gait he is in would have begun for his wings to stand where
   * they stand now (the lead's ruling R54 of Dec 9, 2026; the scene builder's words of 4:40 PM MT; the
   * knight's painter's name). He stands where his item's `speed` is 0, else he rides. On a step of the
   * rules `now` where that differs from the step before, with `N` the swing's ticks, read by the scene
   * from the rider's rig, nought where the rig names none: `p` is `N` where none was told before, else the
   * lesser of `N` and `now - gaitFrom`; then `gaitFrom = now - (N - p)`, as `turnFrom` counts a flip.
   * Absent until he first sets off. Earlier by the gate's ticks the world has stood since, as `sweepAt`
   * is. The same under every word of Flashing and of Reduce Motion. No rule reads it. On every other
   * kind it is absent.
   */
  readonly gaitFrom?: number | undefined;
  /** Knight and wing-sweep boxes: the mount chosen at Ride. Mutation stages remain in look. */
  readonly mountId?: string | undefined;
  /** Knight only: the weapon equipped at Ride, independent of later pickups. */
  readonly starterId?: string | undefined;
  /** Signed screen sweep of the held Greatsword, from wind-up through recovery. */
  readonly swordSweep?: number | undefined;
  /** The seated knight's committed side for this Greatsword cut. The mount still uses facing. */
  readonly swordFacing?: 1 | -1 | undefined;
  /** Elevation of that aim in the seated knight's facing, positive down. */
  readonly swordAim?: { readonly angle: number; readonly reach: number } | undefined;
  /** Aim in screen radians and string tension, only while drawing or loosing. */
  readonly bowShot?: { angle: number; pull: number } | undefined;
  /** Seated draw-hand offset and the remaining share of the release into flight. */
  readonly bowLaunch?: { x: number; y: number; share: number; travel?: number } | undefined;
  /** Final dive heading in radians, held while a Hunt falcon strikes. */
  readonly falconApproach?: number | undefined;
  /** Ground contacts still rooted by this particular closed Iron Snare. */
  readonly snareCatches?: readonly { x: number; y: number }[] | undefined;
  /** Mounted lance only: the seated grip turns independently of the mount. */
  readonly lanceAngle?: number | undefined;
  /** Actual sector being blown, not a tell or retained gust. */
  readonly hornBlast?: { angle: number; winter: boolean } | undefined;
  /** Shared by the active thrust only, never its retained ground image. */
  readonly lanceRider?: WorldItem | undefined;
  readonly glaivePose?: { rider: WorldItem; bearing: number } | undefined;
  /** This picture's seated rider for the equipped flail's chain. */
  readonly flailRider?: WorldItem | undefined;
  /** Screen angle of the lead ball; all links share the same painted grip. */
  readonly flailOrbit?: number | undefined;
  /** Hand carrying the flail's shared handle through the foreground pass. */
  readonly flailFacing?: 1 | -1 | undefined;
  /** Near-side head only. Its inner links pass over the mount, under the glove. */
  readonly flailNear?: { x: number; y: number; size: number; look: string } | undefined;
  /** Committed glove offset at release, in world L from the cast centre. */
  readonly hatchetGrip?: { x: number; y: number } | undefined;
  /**
   * kind solid: the tick a lord's ring cleared it (kit/addenda/009-a-lords-ring.md, rule 2: it blocks nobody
   * from that tick). Absent on a solid that stands and on every other kind. The scene lists a cleared solid
   * for the length of its leaving and no longer, beneath every danger mark as every solid is, with `t` the
   * share of that leaving that is spent (0 at the tick it was cleared, towards 1): by rule 3 it sinks to its
   * foot and fades, with no flash, no ring, no burst, no colour of danger and no new picture.
   */
  readonly clearedAt?: number | undefined;
  /**
   * kind prop: the tick it broke (kit/REQUESTS.md R17). Absent on a prop that stands and on every other
   * kind. A prop that broke stays on the scene's list for a short named time from that tick, where it stood,
   * with its look and its size and with `t` the share of that time that is spent (0 at the tick it broke,
   * towards 1), for a painter alone: the scene lays nothing of its own for it.
   */
  readonly brokenAt?: number | undefined;
  /**
   * A RAISED SOLID (kind solid, look `barrier`: a barrier of the field, src/sim/contract/types.ts, Barrier;
   * the scene's builder's sentence of Dec 5, 2026, 11:42 AM MT, written as sent; its rows of 11:39 AM MT on
   * the lead's yes of 11:19 AM MT to the floors' builder and its ruling of 9:29 AM MT, (5)). Always: `id`
   * the barrier's (the falling one: its hazard's), `x`, `y` its middle, `size` its radius, `x2`, `y2` its
   * half spine (0, 0: round). It is listed as FOUR things, told apart by `form`, `state` and `brokenAt`:
   * (A) STANDING: `form` '', among the bodies by its ground anchor; it gives way as a standing solid.
   * `until` Barrier.until, always. `since` the tick it was raised (Barrier.from where the field writes it;
   * until then the tick the scene saw it come, absent where it did not). `state` 'passing' while
   * Barrier.passing holds the knight, with `hole` a square about his drawn place (`x`, `y` and `x2`, `y2`
   * his place, `size` and `size2` his radius, `angle` 0); after he left: no `state`, `stateSince` the tick
   * he left and `hole` as it last stood, until the barrier ends; all three absent where he never passed it.
   * `brokenAt` absent, `t` 0.
   * (B) ITS FOOT: the same item once more with `form` 'foot', after the ground and before every danger
   * mark, ONLY where a painter answers for (solid, barrier, foot) that is not the look's own. The words of
   * (A).
   * (C) GONE: `form` '', flat under every mark and body, ONLY where a painter answers for the look, for a
   * named time of the scene's from the tick it went. `brokenAt` that tick, `t` the share of that time that
   * is spent (0, towards 1), `state` 'shattered' where the rules say it broke (the event barrierEnded with
   * `how` 'shattered', src/sim/contract/events.ts; until the field sends it, the scene's own reading: it
   * ended before its time, a Skylord's block by its fight's word) and 'spent' on every other end. `since`,
   * `until`, `stateSince` and `hole` absent.
   * R181, THE WORDS OF AN END (Dec 10, 2026, 9:51 PM MT; the lead's ruling ct84; the scene's builder's yes,
   * stamped 9:47 PM MT, not read; corrected 9:51 PM MT, read; BARRIER_ENDS of src/sim/contract/types.ts): where the event tells `how`, `state` is
   * 'shattered' on `how` 'shattered', 'sunk' on `how` 'sunk', and 'spent' on `how` 'spent' and on 'lowered'
   * (the barrier's own ending picture); on `how` 'moved' NOTHING ENDED and NO gone item is listed.
   * BUT A ROW (a barrier with a spine: `x2`, `y2` not 0, 0) that ended before its time SINKS WHERE IT
   * STOOD (the scene's builder's words of Dec 5, 2026, 12:02 PM MT, as sent): its kept item is listed as
   * (A) is, `form` '', among the bodies by its ground anchor in the place of the order it stood in, ONLY
   * where a painter answers for the look, from the tick it went for the ticks of the sinking (a named
   * count: the floors' PIKE_SINK_TICKS once it is on main; until then the scene's show of a gone barrier)
   * and no longer. `brokenAt` that tick, `state` 'shattered', `t` the share of the sinking that is spent
   * (0, towards 1). It gives way to nothing (the scene's own item says no `gives`: src/scenes/level/
   * kinds.ts; this item has no such word) and no foot (B) is listed for it. `since`, `until`, `stateSince`
   * and `hole` absent. A round block that shattered and every barrier whose time ran out lie flat as (C)
   * says. Until the field sends barrierEnded every row that left the field's list before its `until`
   * sinks so; with `how` told, 'shattered' sinks and 'lowered' is drawn as spent.
   * R181 (the same yes, in the scene's builder's words: "The row that sinks where it stood: 'sunk' where
   * told so, 'spent' on 'lowered', 'shattered' on 'shattered', as every other row"), IN PLACE OF the last
   * clause above once the scene reads the two words: a row told 'sunk' SINKS WHERE IT STOOD as this
   * paragraph says, with `state` 'sunk'; told 'lowered' it says 'spent' and told 'shattered' 'shattered',
   * as every other barrier; told 'moved' it lists no item.
   * (D) FALLING (the block of a Block Drop, from the strike's first tick to the tick it lands): `form`
   * 'falling' AND `state` 'falling', over every body and the shots, ONLY where a painter answers for
   * (solid, barrier, falling) that is not the look's own. `stateSince` the strike's first tick, `until` the
   * tick it lands, `t` the share of the fall that is spent (0, towards 1). `brokenAt`, `since`, `hole` and
   * `lanedAt` absent.
   * `lanedAt`: on a block of the Skylord, in (A), (B) and (C), the first tick a lane ended at it, the same
   * tick while it lies and once it is gone; absent while no lane has, and on every other thing.
   * `what`: the rules' word of what the barrier is (Barrier.what, a word of BARRIER_WHATS), on each of the
   * four where its maker said one, and on kind shape the weapon's word of which of its shapes it is (WeaponShape.what) where the weapon said one; absent where none was said, and on every other thing. A field of its
   * own and not the form (the scene's pick of 11:42 AM MT: the foot and the fall hold the form).
   */
  readonly lanedAt?: number | undefined;
  readonly what?: string | undefined;
  /**
   * kinds hazard, warning and shot (kit/REQUESTS.md R29): the rules' two ticks of the mark, `liveAt` the tick
   * its tell ends and it is live from (Hazard.liveAt), `endAt` the tick it ends (Hazard.endAt). A live
   * mark's age at a picture is `sink.now - liveAt`, and the share of its live time that is spent is that over
   * `endAt - liveAt`; in the tell, `liveAt - sink.now` is the time left to the strike. An entry mark of a
   * boss's call carries those of the call. Absent on every other kind.
   */
  readonly liveAt?: number | undefined;
  readonly endAt?: number | undefined;
  /**
   * What a living body does now (kind enemy; kit/REQUESTS.md R7, R19), as the rules' contract says it
   * (src/sim/contract/types.ts, EnemyAct and BossFight.pose). `state`: for a body of a fight (the fight's
   * `enemyId` or one of its `enemyIds`) the fight's `pose` where its owner writes one ('entry', 'approach',
   * 'tell', 'strike', 'recovery', 'rest', 'opening' ... : each owner lists the words of its roles); else
   * the body's own `act.state` ('move', 'tell', 'strike', 'recover'). `stateSince` and `until`: the first
   * tick of the body's `act` state and the tick it ends; `card`: the code of the card it plays, '' where it
   * plays none. Each is absent where the rules do not write it, on a dead body but for the one word 'aloft'
   * and what `diedIn` brings (below) and on one going off, and
   * on every other kind but shape (below), which says its own phase and ticks by `state`, `stateSince`
   * and `until`, status (R104, the last paragraph here), the warning of a fight's neutral ground (the
   * ground's own `state`, `stateSince` and `until` and never a `card`; the last paragraph at `since`),
   * and the rider (kit/REQUESTS.md R75): `state` 'risen' while the safety of a rise runs
   * (rider.reviveSafetyUntil is not 0), with `until` that tick and `stateSince` the tick of the rise where
   * the scene saw it; `state` 'down' from the end of a run by death, with `stateSince` the tick of that
   * end and no `until`; no `state` at any other time, and never a `card`. Whether a tell is the card's
   * first is the painter's to reckon (`until` less `stateSince` beside the card's tell).
   * ON AN ITEM OF A HAZARD (kinds warning, hazard and shot: a mark's row; row O2565 of work/OWED.md, the
   * lead's ct44 of Dec 10, 2026, 1:08 AM MT): `card` is the code its maker wrote on the hazard
   * (src/sim/contract/types.ts, Hazard.card: the rules' one word for it, never the maker's own bag), absent
   * where the maker wrote none and never ''; no `state`, `stateSince` or `until` comes with it. By it a
   * painter knows which card a mark is of: a mark that strikes on more than one beat says no `strikeBeat`
   * and its signs are laid by its card (B5 The Toll Returns,
   * game-plan/ENEMIES-lords.md l.264, "both visible from lock"). Written by the scene from the sha of that
   * row on; before it no item of a hazard says one. To undo: the clause.
   * On a `burst` (the manager's BUILD-47, 2, the burst at a death; the effects' painter's line of Dec 4,
   * 2026, 6:22 AM MT, agreed with the scene): `state` is the id of the mutation line whose circle the rules
   * laid about the fallen body on the tick of its death (today 'mutation_blight', the Blightborn spread,
   * src/sim/weapons/mutation.ts l.560); absent on every other burst.
   * On a status (kit/REQUESTS.md R104, the scene's ask of Dec 4, 2026, 11:10 AM MT for the thaw, its
   * sentence of 11:56 AM MT; the lead's lending of 11:51 AM MT): on the look `frozen` ALONE (the ice of a
   * hold) `stateSince` is the first tick the scene saw 'frozen' in the body's Enemy.shown in this hold
   * (where the scene saw the hold begin; else the first tick it saw) and `until` is the body's
   * Enemy.stunUntil, the tick the hold ends: the ticks left are `until` - `sink.now`, the hold's whole
   * length `until` - `stateSince`. On the look `thawed` (listed from the first tick 'frozen' is gone from
   * `shown` on a body still listed): `stateSince` that tick and no `until`. No `state` and no `card` on
   * any status item; `stateSince` and `until` are absent on every other look of status.
   * On a raised solid (kind solid, the look `barrier`): `state` 'passing', 'shattered', 'sunk' (R181), 'spent' or
   * 'falling', with `stateSince` and `until` as the sentence at `lanedAt` says them for each listing.
   * On a dead body (an item with `deadAt`; the scene's ask of Dec 5, 2026, 6:06 PM MT, the lead's row of
   * 6:00 PM MT): `state` 'aloft' where its owner said the body aloft (Enemy.pose 'air') at the last tick
   * the scene saw it alive, with no `stateSince`, `until` or `card` of its own (those `diedIn` brings
   * aside); a body that died on the ground says no state, as before. The word is the scene's own
   * (src/scenes/level/bodies.ts, DEAD_ALOFT). A dead body's item says the bit `open` of `flags` where, at
   * the last tick the scene saw it alive, its fight was open on it and its living item's `state` was the
   * word `opening` (the fight's own body: a giant, a boss, a lord; a death in an open recovery or a wall
   * stun says none); it says no word of `state` for it.
   * WHAT A FIGHT'S BODY DID AS IT DIED (the lead's ct46 and ct47 of Dec 10, 2026, 2:02 and 2:38 AM MT): the
   * dead item of a body of a fight (its `enemyId` or one of its `enemyIds`) says `diedIn`, the word of
   * `state` its living item said at the last tick the scene saw it alive, and with it `stateSince`,
   * `until` and `card` as that item said them: the first tick of the state it stood in, the tick that
   * state was to end, the code of the card it played; and its `angle`, as every dead body's (see
   * `angle`), is that item's: the aim it had at the blow. With `deadAt` a painter reckons the picture the
   * body showed at the blow, `until` less `deadAt` as `until` less the picture's tick of a living body
   * (game-plan/ENEMIES-bosses.md l.223, "a tiny freeze", which holds the picture of the blow). `diedIn` is
   * absent where the living item said no state, and on every other dead body; the three are absent
   * without it, and each where the living item said none. `state` itself stays the one word 'aloft' or
   * none: no living word stands in it on a dead body. `spin` stays absent: a count that runs is not kept.
   * An item that says the bit `open` says `diedIn` 'opening'. Written by the scene from the sha of that
   * order on; before it no dead item says any of them. To undo: the key and the clause.
   */
  readonly state?: string | undefined;
  readonly stateSince?: number | undefined;
  readonly until?: number | undefined;
  readonly card?: string | undefined;
  /** Zero-based lane of Pounce Chain or Twin Charge; one-based dive of Cross Swoop. */
  readonly run?: number | undefined;
  readonly diedIn?: string | undefined;
  /**
   * Where a living body of the form `boss` is (kind enemy; the scene's ask of Dec 5, 2026, 7:08 PM MT for
   * the bodies' builder, the lead's row of 6:57 PM MT), in the body's own word as its owner wrote it
   * (src/sim/contract/types.ts, Enemy.pose, EnemyPose): `pose` 'air', 'out' or 'under'; absent on the ground
   * (the word 'ground' and no word are one). `poseSince`: the first tick the scene saw the body with the
   * word it has now, the ground's too; absent in a state the scene was not ticked with. Both are absent on
   * every other form and kind, and on a dead body.
   */
  readonly pose?: string | undefined;
  readonly poseSince?: number | undefined;
  /**
   * The ticks a body's crank still spins (kind enemy; the giants' painter's ask, the lead's row of Dec 7,
   * 2026, 6:56 AM MT; the name is the contract builder's): on a living body of a fight that keeps the Crank
   * Wind (game-plan/boss-cards/LA1-borderland-keep.md l.65: "after every Fan Volley the crank handle spins by
   * itself with a fast ratchet clatter and a glint on the gear, for `quarrel.crank_wind_s`"), `spin` is the
   * rules' own count, crankWindOwn(fight).left (src/sim/boss/marksman-la1.ts: "The ticks the crank still
   * spins, this one counted"), on every tick on which crankSpins(fight) is true: the Fan Volley's recovery
   * and the rest after it, which the words `state` and `card` do not tell from a rest after a Tracking Burst.
   * A count of the rules' own ticks and no tick of the scene's clock: it does not run on while the world
   * stands, and the window's whole length is the setting's, so the share gone is the painter's to reckon.
   * Absent where the crank does not spin, on a body of every other fight, on a dead body and on every other
   * kind.
   */
  readonly spin?: number | undefined;
  /**
   * HOW A BOSS'S PART STANDS (kind enemy, the form `part`; T51, the lead's ruling of Dec 6, 2026, 12:48 AM MT
   * on the giants' painter's finding of Dec 5, 11:02 PM MT: the rules held the Warchief's standard toppled
   * and its picture stood upright, no word saying how the part stands). It is the rules' word, Enemy.stand
   * (src/sim/contract/types.ts, PartStand), handed on by the scene as the state holds it in the picture's
   * later tick, changed in nothing: `how` is 'planted' (it stands in the ground by itself), 'held' (the body
   * that holds it carries it or holds it up) or 'lie' (it is toppled and lies on the ground); `since` the
   * tick it came to stand so; `until`, on a lying part alone and only once the rules know it, the tick it
   * stands again: the state of that tick is the first that holds it planted; `fall`, on a lying part alone
   * and only where its maker names one, the side it fell to, 1 to the right and -1 to the left as `facing`
   * names its sides, yet a sign of its own, not the item's `facing` (PartStand.fall; the lead's ruling of
   * Dec 6, 2026, 3:05 PM MT; the plan, game-plan/boss-cards/LA1-borderland-keep.md l.151: "a toppled
   * standard never falls on the rider"; which side keeps that line is the rules' own). A painter shows the part by
   * the word and by `sink.now` against the two ticks, keeps no memory of how it stood, and reads no rule
   * from it: whether the part is a target is the rules' own.
   * Absent: on a part whose maker says nothing, which a painter shows as it did before the word; and on
   * every other form and kind. And `fall` by itself. Absent on a lying part whose maker names no side,
   * which a painter lays as it did before the key; and on every part that stands or is held.
   * PICK (game-plan/boss-cards/LA1-borderland-keep.md l.138, the Warchief's death: "the standard tilts and
   * falls with it", names the fall and no word of a dead part; the scene's builder's no of Dec 6, 2026,
   * 1:08 AM MT to the first reading, which gave a dead part none): a dead part's item keeps the word of its
   * last living tick, `how`, `since`, `until` and `fall` as they stood, as it keeps `since` and `hitAt`; the tick
   * `until` may lie past its `deadAt` and is not mended. So a standard that lay when its boss was killed is
   * a dead item that lies, and is not drawn standing to fall a second time. To undo: one line of the scene
   * (src/scenes/level/model.ts, layDead) and this sentence.
   */
  readonly stand?: { readonly how: 'planted' | 'held' | 'lie'; readonly since: number; readonly until?: number | undefined; readonly fall?: 1 | -1 | undefined } | undefined;
  /**
   * kind shape (kit/REQUESTS.md R24): one of the rules' `state.shapes`, the place a weapon of the knight's
   * hits now (src/sim/contract/types.ts, WeaponShape), over the bodies, the knight and the shots.
   * `id` the shape's own; `look` the weapon's id of the data (`mutation_<line>` for a mutation's);
   * `form` the weapon's form (base, evolved, fusion); `value` the weapon's slot (-1 for a mutation's).
   * `shape` the kind of its geometry, and by it: circle: `x`, `y`, `size` = r, and `x2`, `y2` the knight's
   * shown place in the same picture (kit/REQUESTS.md R48), also on a circle listed on after it left the
   * rules' list. sector: `x`, `y`, `size` the
   * outer radius, `size2` the inner, `angle` its middle, `arc` its half angle. ring: `x`, `y`, `size`,
   * `size2`. capsule: `x`, `y` and `x2`, `y2` its two ends, `size` = r. box: `x`, `y` its middle, `x2`, `y2`
   * the middle of one short side (the middle plus its half length), `size` its half width, `angle` the way
   * of its long side.
   * A flown circle, one whose rules' shape says `flight` (WeaponShape.flight of src/sim/contract/types.ts;
   * T52, the effects' painter's line (B) of Dec 6, 2026, 3:04 AM MT, by the lead's ruling of 3:02 AM MT):
   * `angle` the way of its last move, in radians as atan2(dy, dx) on the state's ground, and `size2` that
   * step's length in L; `size2` 0: not told, and `angle` is then 0, so a painter reads `size2` before
   * `angle`. A circle of no flight carries 0 in both, as before the words.
   * T55 (the lead's loan of Dec 6, 2026, 6:01 PM MT; the effects' painter's pick and the scene builder's,
   * 5:46 PM MT; restated Dec 10, 2026, by the lead's ct75 on the effects' painter's ask): on a flown circle
   * `arc` how far it has flown since its way last turned, in L, to its place on this tick
   * (WeaponShape.sinceTurn of src/sim/contract/types.ts, handed on as the rules say it), so that a trace
   * behind it lies on no ground past its corner. `arc` 0 on a flown circle: nought, the tick of a turn or of
   * the release, and no trace is laid behind it on that tick. `arc` below 0 on a flown circle: not told (its
   * shape says no `sinceTurn`), and the trace is then drawn as before the word; a circle of no flight
   * carries 0 in `arc`, as before the word.
   * `t` = (now less `from`) over (`until` less `from`), 0 to 1, between two ticks; `state` its phase (tell,
   * armed, live); `stateSince` = `from` and `until` = `until`, the rules' ticks.
   * `facing`: the sense of a sector's sweep, 1 = clockwise as the player sees it, -1 = against the clock
   * (game-plan/BALANCE-weapons.md l.124: a cut on the knight's left sweeps from his left to his right, the
   * cut on his right mirrors it, a whole round turns clockwise), told by the sector's middle beside the
   * knight's facing of the same tick; 1 on every other shape.
   * The sense is said once: it is that of the first tick the scene listed the shape, the same on every tick
   * and every picture of its life and of the steps it is listed on after it left the rules' list, however
   * the knight turns under it (row O3669; a cut laid on the arc of its tell says its tell's: model.ts,
   * senseFirstSeen).
   * A shape that follows the knight lies between two ticks as he does. A shape gone from the rules' list
   * is listed on, where it last was, for a short time of the scene's (kinds.ts, SHAPE_KEPT_S; but two sorts
   * have a time of their own. One (kit/REQUESTS.md R91): a mutation line's circle whose first tick is its
   * last is listed on the very ticks a burst born on its tick is, ticksOf(LIFE_S.burst). The other (row
   * O2866 of work/OWED.md; held by tests/scenes/level/stone-spent-kept.test.ts): a circle whose `look` is
   * the weapon `rune_stones`' own (kinds.ts, isSpentStone: that `look` and `shape` 'circle'; an evolved
   * stone's look is none of it, nor a lane of that look: both keep the short time), gone from the list at
   * a hit or on its told last tick, is listed on the ticks of the sound the data lays on that weapon's
   * beat `end` (kinds.ts, stoneSpentTicks: ticksOf of that cue's length)), with `endAt` the last tick it
   * was in the list, `keptUntil` (below) the last tick the scene lists it and `t` 1: a painter fades it by
   * `sink.now` less `endAt`. `endAt` is absent while it is in the list. `liveAt` is absent.
   * TWO SHAPES OF THE SCENE'S OWN, EACH FROM A BEAT OF THE RULES (row O2500 of work/OWED.md; the lead's ruling
   * of Dec 9, 2026, 9:20 PM MT, one row for both). The rules send the beat (weaponFired of
   * src/sim/contract/events.ts) and lay no shape for it; the scene lists an item of the kind shape that is
   * none of the rules' list, told from every shape of that list by `state`, which is the beat's own word
   * and no phase, and by an `id` under 0 (the rules' count up from 1). On both: `value` the beat's slot,
   * `form` its form, `stateSince` the rules' tick of the beat, `t` the share of its life gone (0 on the
   * beat's tick), `facing` 1, `x2`, `y2` the knight's shown place; no `until`, `endAt` or `keptUntil`: it is
   * never kept. Its life is the scene's own and plays out where the world stands (the gate's ticks go on).
   * `state` 'block' on the look `unbroken_charge` (game-plan/BALANCE-weapons.md l.1100, "While couched, the
   * shield blocks one enemy hit"; the lead's order of Dec 5, 2026, 2:05 AM MT): the shape `sector`, at the
   * knight's shown place and following him, `angle` the way his forward weapons go, no size and no arc told
   * (the painter's own); one item, the last block's, for the life of the scene's spark; while it is listed
   * the rules' waiting shield of that look (a sector in the phase armed) is not.
   * `state` 'shatter' on the look `frostfire_maelstrom` (kit/REQUESTS.md R214; game-plan/BALANCE-weapons.md
   * l.1115, "a foe still Frozen when it is hit shatters"): the shape `circle` with `size` 0 (a place; the
   * painter's own size), `x`, `y` the beat's place, where the foe stood, following no body; one item for
   * each beat, for the life of the scene's burst, over the bodies and the knight; at the scene's cap of
   * marks the oldest gives way; listed only where a painter answers the look.
   * THE LIGHT OF THE WING SWEEP (the lead's row of Dec 7, 2026, 5:29 AM MT): with Flashing on, the two boxes
   * of the look `mutation_holy` are not kept as every shape of one tick is: from the sweep's tick (the
   * rider's `sweepAt`) they are listed on every step before the knight's wing begins to close (the steps of
   * the rider's cue of the wing less its closing share, read from the rider's rig: kinds.ts, wingOpenSteps),
   * each listed where the rules laid it on the sweep's tick, from the knight's place and way of that tick,
   * the same on every picture of that life, as long and as wide as the rules laid it (the lead's fx174 (1)
   * of Dec 13, 2026, 6:16 AM MT, row O2121 of work/OWED.md: no longer anew from his shown place across his
   * way of each step); the rules' `id`, `form` and
   * `value`; `state` live; `stateSince` the sweep's tick, `until` the step the wing begins to close, on which
   * it is listed no more, `t` the share of that life gone (0 on the sweep's tick, under 1 on its last
   * picture); `endAt` and `keptUntil` absent. It lies on the ground under the danger marks and is not of the
   * ground looks' capped layer. It runs out on the gate's ticks where the world stands: `stateSince` and
   * `until` are then earlier by the gate's ticks the world has stood since the sweep, as `sweepAt` is. Under
   * Flashing reduced and off nothing of this is listed: the boxes are given as every shape of one tick.
   * THE TWO WORDS OF A SWEEP'S BOX (fx174 (1)(b); the lead's scene242 of Dec 13, 2026, 6:45 AM MT):
   * `sweepFacing`, his facing as drawn, 1 or -1 as the rider's item's `facing` is, and `sweepAngle`, his way
   * on the ground, in radians as `angle` is and as the block item of `unbroken_charge` says its `angle`;
   * both of the sweep's tick and the same on every picture the box is listed in, under every word of
   * Flashing: on the lit boxes, and on the one-tick box of reduced and off on its tick and while it is kept.
   * A box of the look that is of no sweep says neither. Absent on every other look and every other kind; a
   * way straight to the right is told as 0, so a reader asks whether the word is there, never whether it
   * is nought. The box's `facing` and `angle` stay what they are on every box. To undo: the two field lines
   * and these sentences.
   * WHILE THE WORLD STANDS (a hand, a pause, a chest: the gate's tick goes on, the world's does not, and
   * `sink.now` stands with the world; T51, the lead's ruling of Dec 6, 2026, 2:10 AM MT, turned by his
   * order of Dec 7, 2026, 2:23 AM MT: "a look of a shape stands by the WORLD's ticks while the world
   * stands under a hand, a pause or a chest, and goes on from where it stood") a show of the rules WITH
   * LIFE LEFT (its `until` ahead of the world's tick) stands with the world: at every step of the stand
   * it is given as the rules say it, as on the step the world stopped, and when the world goes on it is
   * listed on every tick the rules list it and goes on from where it stood. The scene runs out on the
   * gate's ticks a show ON ITS LAST TICK when the world stops, every show after a run's end and every
   * kept shape (which show runs is the scene's word: kinds.ts, SHOW_RUNS_OUT_WHEN): of these
   * `stateSince`, `until`, `endAt` and `keptUntil` are then EARLIER than the rules' ticks by the gate's
   * ticks the world has stood since the show began to run (a kept shape's: since it left the rules'
   * list), and `t` by the same count, so that `sink.now` less `endAt` and `sink.now` less `stateSince`
   * read as if the world's time had gone on; a show that ran out so is listed kept (`t` 1, `endAt`,
   * `keptUntil`), then no more: on its last tick the rules list it no more once the world goes on, so
   * nothing of it comes back. A show is a shape that says so (WeaponShape.show of
   * src/sim/contract/types.ts) and, where it does not say the word, a shape of no flight whose told life
   * is under the scene's short time (kinds.ts, shortShowTicks). A thing that stands in the world (a
   * flight, a shape of a longer told life, one whose end the rules rewrite each tick) is given as the rules
   * say it.
   */
  readonly shape?: string | undefined;
  /**
   * kind shape, on a kept shape (kit/REQUESTS.md R94; see `shape`): the last tick the scene lists it.
   * `endAt` is the last tick it was in the RULES' list; this is the end of the time the scene lists it on,
   * whichever length of the scene's that is, so a painter reads a kept shape's life from the item and knows
   * no length of the scene's: the share of its kept time that is spent is `sink.now` less `endAt` over
   * `keptUntil` less `endAt`, 0 at `endAt` and 1 at `keptUntil`. Never before `endAt`; where the two are
   * one tick the kept time has no length and is spent whole (a reader divides by nothing). Absent while the
   * shape is in the rules' list, and on every other kind but one:
   * kind warning, on a land rule's patch in its harmless fade (the lead's word of Dec 7, 2026, 3:22 AM
   * MT; the mapper's row O1898, built by the scene's builder: src/scenes/level/patch-fades.ts; the plan,
   * game-plan/ENEMIES-behaviours.md l.543, the Briar Snag's card, Recovery: "0.30 s harmless fade"). The
   * scene lists such a patch on, where and as it stood in its last live picture, from the tick the rules
   * ended it, which stands in `endAt` as on every mark (there the FIRST tick the rules list it no more),
   * through the ticks of its card's Recovery. `keptUntil` is here the FIRST tick the scene lists it no
   * more, not the last it does: so the share of the fade that is spent reads the same way, `sink.now`
   * less `endAt` over `keptUntil` less `endAt`, and is 0 at its first kept picture and under 1 at its
   * last. Absent on a patch the rules still list, on a patch the rules took off before its `endAt` (it
   * was dropped and has no fade: the scene's pick, in patch-fades.ts), and on a mark whose card names no
   * such fade. A painter that does not read the word lays the patch as it stood at its last live tick:
   * more is shown than slows, never less.
   */
  readonly keptUntil?: number | undefined;
  /**
   * kinds hazard and warning: the kind of the printed footprint the mark is drawn from, as the rules' contract
   * says it (src/sim/contract/types.ts, Hazard.mark, H7: `cone`, `lane`, `ring`, `boltLine`, `fissure`,
   * `clamp`, `stampede`); the item's places and sizes are then that footprint's, not the shape that hurts.
   * Absent where the hazard carries no footprint (it is drawn from the shape that hurts, as before) and on
   * every other kind. A footprint that is a box (a lane with square ends) is given as the capsule that lies in
   * it end to end (`x`, `y` and `x2`, `y2` its two ends, `size` its half width) and, with it, `size2`, half
   * the box's length from flat end to flat end, and `angle`, the way of its length in radians: the rectangle
   * is the middle between the two ends, `size2` along `angle` either way, `size` across. A box not longer than
   * it is wide has its two ends at one place, its middle; a painter knows a square lane by `size2 > 0`, never
   * by its two ends being one place (a square box turned has them a rounding apart). A lane with round ends (a
   * capsule) has `size2` 0 and `angle` 0. A box with no length is its middle alone, `size` 0 and `size2` 0. A
   * lane of a run that is live is given from the cut behind the body that runs it to its far end: a round
   * lane's first end moves; a square lane is the rectangle from the cut to its far flat end, said the same
   * way, and where nothing is left it is the far end's middle with `size` 0 and `size2` 0.
   * A hazard with no footprint whose shape that hurts is a box is laid as a lane in the same way: its look's
   * shape capsule (`look`, `capsule.<class>`), `size2` and `angle` as above.
   * (A hazard's box is said by its two ends; a weapon's box, kind shape, by its middle and the middle of one
   * short side: see `shape`.)
   * Two words more of the rules' list (src/sim/contract/types.ts, DANGER_MARK_KINDS; the lead's rulings of
   * Dec 5, 2026, 4:45 and 5:11 AM MT; the scene's builder's words of 6:06 and 6:23 AM MT, written as sent):
   * `patch`: a word the MAKER of a hazard writes (Hazard.mark.kind); the scene writes it on no hazard of its
   * own choosing and reads no card to find one. The item is the printed disc's own and is drawn from the
   * printed shape (Hazard.mark.shape, a circle; for a patch that is the shape that hurts unless its maker
   * prints another): `x`, `y` its middle, `size` its radius; the kind `hazard` and the round danger look of
   * the hazard's class where the hazard has no effect, the kind `warning` and the look `neutral` where it
   * has one (a patch that slows); `form` the hazard's phase; `t` the share of the tell that is spent, 1 from
   * the strike on; `liveAt`, `endAt` the rules' ticks; `cut`, `hole`, `maker` and `line` as on every mark.
   * One item a hazard (and its line, where it is lined). A patch whose printed shape is no circle is listed
   * as that shape is listed, with the word, and stands in no `cast` (below).
   * `fuse` (the Great Barrel's Landing ring, ENEMIES-bosses.md l.409): ONE item a hazard, the ring's own,
   * kind `hazard`: `x`, `y` the middle of the printed circle (where the barrel is set), `size` its radius,
   * the look a round danger mark's of the hazard's class, `form` the hazard's phase, `mark` 'fuse', `liveAt`
   * and `endAt` the rules' ticks, `cut` where the walls clip it, and `t` the share of the tell that is spent
   * (0 at the tick the tell began, Hazard.tellAt, rising evenly to 1 at liveAt, 1 from the strike on). The
   * scene places no fuse mark and counts none: the three on the rim are the painter's, the n-th of three
   * burning down while `t` runs through its third (1/3 of the tell each: bombardier.barrel.tell_s over
   * three), wherever on the rim the painter sets them. No second item; nothing of the barrel's own picture
   * is in it.
   * `sweep` and `sweep.against` (T52; the lead's ruling of Dec 6, 2026, 3:15 AM MT and his word of 3:29 AM
   * MT; the marks' painter's lines of 3:24 and 3:48 AM MT): a word the MAKER of a hazard writes on a cone
   * whose tell a bright edge crosses, with the state's growing angle (`sweep`) or against it
   * (`sweep.against`); the scene writes it on no hazard of its own choosing. The item is the printed fan's
   * own, whole, in the tell and in the strike (Hazard.mark.shape, a sector: `x`, `y` its apex, `size` the
   * outer radius, `size2` the inner, `angle` its middle, `arc` its half angle), `t` the share of the tell
   * that is spent, 1 from the strike on; what of the fan hurts on a live tick: see `part`.
   */
  readonly mark?: string | undefined;
  /**
   * kind hazard, on a LIVE item whose printed mark is `sweep` or `sweep.against` (see `mark`; T52, the marks'
   * painter's line of Dec 6, 2026, 3:48 AM MT): the part of the fan the blade has already crossed in the
   * strike, which is what hurts on this tick: `angle` its middle and `arc` its half angle, in radians as
   * atan2 on the state's ground, about the item's own apex. The scene copies them from the hazard's shape
   * that hurts as the rules hold it on that tick (Hazard.shape of src/sim/contract/types.ts, a sector: its
   * `dir` and its `halfAngle`), while the item's places and sizes stay the printed fan's. Nothing is
   * reckoned from ticks and nothing is laid between two ticks: the part shown is the part that hurts.
   * Absent on an item of the two words in the tell; where it is absent on a live item of the two words a
   * painter lays the strike as before the word.
   * T53 (kit/REQUESTS.md R198 and R199, the marks' painter's R-SWEEP-3 and R-SWEEP-4, and the front of a
   * mark that is kept whole; the lead's order of Dec 6, 2026, 10:16 AM MT): five words more carry a part,
   * and its keys are told word by word of the printed mark (src/sim/contract/types.ts, DANGER_MARK_KINDS,
   * T53; what a word's front is, a reader asks markFrontOf of src/sim/contract/marks.ts). The item is the
   * WHOLE mark in every phase (Hazard.mark.shape: its places and sizes, to the hazard's last tick), and
   * `part` is what of it hurts, copied by the scene from the state of that tick:
   *  - `sweep` and `sweep.against`: on a LIVE item `angle` and `arc`, as above.
   *  - `sweep.beam` (kit/REQUESTS.md R198): `wide`, the beam's whole breadth in L, from the tell's first
   *    tick; on a LIVE item `angle` beside it, the beam's MIDDLE line and no side of it (the bearing of
   *    Hazard.shape from its x0, y0 to its x1, y1: the rules' lane from the fan's point, a capsule drawn
   *    in at both ends by half of `wide`, so that what hurts begins AT the fan's point and reaches no
   *    farther than the fan's rim). `wide` is Hazard.mark.wide as its maker wrote it. THE PRINT IS WIDER
   *    THAN THE ITEM'S FAN (the lead's principle of Dec 6, 2026, 11:54 AM MT: "what the tell prints
   *    covers every place the live beam hurts"): the item's fan is the plan's cone, and the picture
   *    prints it widened by half of `wide` a side and round about its point, the rim not moved out
   *    (src/sim/contract/marks.ts, inBeamPrint says which places), from the tell's first tick.
   *  - `sweep.head` and `sweep.against.head` (R199): on a LIVE item `angle` and `arc`, the head's MIDDLE
   *    way and its half angle, as `angle` and `arc` of a sector are (Hazard.shape's `dir` and `halfAngle`),
   *    anywhere inside the fan.
   *  - `cone.front`: on a LIVE item `angle`, `arc`, `inner` and `outer`: the front's middle way, its half
   *    angle and its two radii, in L from the item's `x`, `y` (Hazard.shape, a sector: `dir`, `halfAngle`,
   *    `rInner`, `rOuter`): a band of the fan, a wedge of it, or the whole of it.
   *  - `ring.front`: on a LIVE item `inner` and `outer` (Hazard.shape, a ring: `rInner`, `rOuter`).
   * A key that is not named for a word is absent on it. A painter that does not know a word's part lays the
   * whole mark as its family's (the cone, the ring, the sweep), whole to the last live tick. What the rules
   * hold a maker to, so that the scene copies without a guard: frontStrays of src/sim/contract/marks.ts.
   * Absent on a hazard of every other mark and on every other kind. The object is the scene's own, used
   * again at the next picture: read it, do not keep it.
   */
  readonly part?: { readonly angle?: number | undefined; readonly arc?: number | undefined; readonly wide?: number | undefined; readonly inner?: number | undefined; readonly outer?: number | undefined } | undefined;
  /**
   * kind hazard, on a mark whose shape is a circle, a ring or a sector and whose hazard carries the walls'
   * clip (src/sim/contract/types.ts, Hazard.clip; src/sim/contract/clip.ts): what the walls leave of the mark,
   * as pieces about the item's own `x`, `y`. Absent: the mark is whole (no key, or no wall cuts it). A painter
   * that does not read it paints the mark whole: more than hurts, never less.
   * A piece is a wedge from the way `from` to the way `to` that reaches `r` from `x`, `y`. The mark is seen
   * only at a place that lies in the mark's own shape as the item says it (a ring and a sector no nearer than
   * `size2`, a sector between its own two sides) AND in a piece's wedge, no farther from `x`, `y` than that
   * piece's `r`. A place on the side two pieces share lies in both.
   * Frame: L on the state's ground, y down the screen; `from` and `to` in radians as atan2(y, x) of
   * src/core/math.ts measures them, the sense of a sector's `angle`; 0 <= `r` <= `size`.
   * Order: the pieces rise by their way; each `to` is greater than its `from`, and each `from` is the `to` of
   * the piece before it, the same number: they lie over nothing and leave no gap. A circle, a ring and a
   * sector whose `arc` is pi or more: once round, the first `from` in [0, 2 pi), the last `to` the first
   * `from` and a whole turn. A sector whose `arc` is under pi: across its own wedge alone, the first `from` =
   * `angle` - `arc` and the last `to` = `angle` + `arc` as the item gives them (not brought into [0, 2 pi)).
   * An empty list: nothing of the mark is seen (its middle stands in a wall).
   * A piece with `r` = `size` ends at the mark's own rim, and the rim's line belongs there; a piece with less
   * ends at a wall and carries no rim line. A side that is a sector's own side keeps the sector's side line;
   * every other side is a seam between two pieces and carries no line.
   * In front of a wall the pieces are thin slices, each reaching as far as the wall's face lies at the farther
   * of its two sides: a stair along the wall, a STAND-IN for the wall's own line. It is never less than what
   * the contract's clipCuts leaves; what it shows more lies in the wall's own body.
   */
  readonly cut?: readonly { readonly from: number; readonly to: number; readonly r: number }[] | undefined;
  /**
   * A strike seen and hurting no more (the lead's order of Dec 6, 2026, 3:30 PM MT; the marks painter's
   * word of 4:08 PM MT). On an item of the row `warning` or `hazard` that the scene lists for a hazard of
   * the state: 'spent' from the tick the hazard's own `seen` says 'spent' (src/sim/contract/types.ts,
   * Hazard.seen; the ONE reading is seenSpent of src/sim/contract/seen.ts) to the end of its strike: the
   * strike is shown still and hurts no more. Written by the scene; a reader reads it and never writes it.
   * Absent: a hazard that hurts or can hurt still, as before the word, and every other kind. A painter
   * that does not read it lays the strike as one that hurts: more is warned of, never less.
   */
  readonly seen?: 'spent' | undefined;
  /**
   * kinds hazard and warning, on an item the scene makes from a hazard whose shape that hurts has a hole (R81,
   * the scene's need; the lead's ruling of Dec 4, 2026, 3:17 AM MT; src/sim/contract/types.ts, HoledShape:
   * `of` the whole shape, `hole` a box cut out of it; game-plan/boss-cards/LA7-gloaming-glade.md l.53, "left
   * unfilled behind it, in a strip", l.54, "the strip behind it stays safe"): the hole, the rules' box as it
   * stands. The item's own places and sizes say the whole shape (or the printed footprint, see `mark`), as
   * they did before this word. Absent: the mark is whole (the shape has no hole), and on every other kind. A
   * painter that does not read it paints the mark whole: more than hurts, never less.
   * Which items: the hole rides the rules' `Hazard.shape` alone. A hazard that hurts is a `hazard` item; a
   * hazard with an effect (it never hurts) is listed as a `warning` and its shape is the same field, so the
   * word stands on both. The printed footprint (HazardMark.shape) carries no hole of its own, and a warning
   * made of anything that is no hazard (a prop's trail, a notice of the scene's own) never has one. The plan lays one
   * hole today, LA7's strip, in a mark that hurts.
   * The box is said the way `mark` says a hazard's box, one habit and no second way: the capsule that lies
   * in it end to end (`x`, `y` and `x2`, `y2` its two ends, `size` its half width), `size2` half the box's
   * length from flat end to flat end, and `angle` the way of its length in radians: the rectangle is the
   * middle between the two ends, `size2` along `angle` either way, `size` across. A box not longer than it
   * is wide has its two ends at one place, its middle. A hole with no length is its middle alone, `size` 0,
   * `size2` 0 and `angle` 0: it holds no body (src/sim/contract/shapes.ts, bodyInBox) and cuts nothing.
   * Frame: the item's own, L on the state's ground, y down the screen; `angle` in radians as atan2(y, x) of
   * src/core/math.ts measures it. The hole is not clipped to the shape: it may reach past the mark's rim,
   * and what of it lies outside the mark is nothing.
   * With `cut`: a place is in the mark if it lies in the mark's own shape as the item says it, in a piece of
   * `cut` where `cut` is given, and not in the hole's rectangle. The hole takes away; it adds no ground a
   * wall has cut off.
   * What hurts: a body is spared only while it lies WHOLLY inside the hole (shapes.ts, touchesHoled), so the
   * rectangle left unfilled is exactly the ground that is no part of what hurts, and the floor a body's
   * middle may stand on is narrower than it by the body on each side (LA7 l.53: a strip 2.1 L wide shows
   * 1.16 L of clear floor). The hole's sides carry none of the mark's own rim lines; their line is the
   * painter's by the plan (LA7 l.53: "The strip's edges are drawn with a thin ivory line, never the danger
   * colour").
   * The object is the scene's own, used again at the next picture: read it, do not keep it.
   */
  readonly hole?: {
    readonly x: number; readonly y: number; readonly x2: number; readonly y2: number;
    readonly size: number; readonly size2: number; readonly angle: number;
  } | undefined;
  /**
   * kinds hazard and warning (kit/REQUESTS.md R95, the marks' painter's ask; the lead's order of Dec 4, 2026,
   * 8:53 AM MT and its yes of 11:51 AM MT to the shape picked with that painter; game-plan/BALANCE-feel.md
   * l.189: a mark is painted as "the card's shape grown outward by `mark_paint_outset_L` on every side, as a
   * true offset (round corners) ... Clipping at walls is done after growing"): what cuts the mark's PAINT,
   * said of the GROWN shape, so that a painter stops the paint where a wall stands and knows no wall of the
   * state. `cut` (above) says what the walls leave of the rules' own shape, for the scene's stand-in; this
   * word says where the paint of the grown shape ends, and a painter that reads it reads `cut` no more.
   * Absent: nothing cuts the paint (no part below is given), and on every other kind. A part that is absent
   * cuts nothing; a painter that does not read the word paints the grown mark whole: more than hurts, never
   * less.
   * THE CIRCLE ABOUT THE GROWN MARK, by which the scene chooses what to list (its ask of 11:56 AM MT, the
   * exact reach of a grown capsule, box or sector to a solid being geometry no rule owns): the circle about
   * the item's `x`, `y` whose radius is the grown mark's farthest reach from there. What cuts the paint is
   * never left out; what lies clear of that circle is never listed; between the two the scene may list a
   * ring or a box that cuts nothing, and the rule below takes nothing by it.
   * `ring`: the ring wall's inner FACE as the rules hold it (src/sim/contract/types.ts, BossRing: its centre
   * `x`, `y` and its radius `r`), while a ring wall stands locked and that circle passes the face: the paint
   * lies inside the face. Absent where the whole of that circle lies inside the face.
   * `boxes`: the solids that cut a mark (src/sim/contract/clip.ts, clipWalls: a map's wall, and a gate as
   * the wall; never a pillar, a prop or a barrier): every one that reaches the grown mark, and none that
   * lies clear of that circle, each the solid's own box said with ALL of `hole`'s fields and by `hole`'s
   * habit: a capsule of the rules (types.ts, SolidShape: `x`, `y`, `hx`, `hy`, `r`) has `x`, `y` and `x2`,
   * `y2` its spine's two ends, `size` = `r`, `size2` = half the spine and `r` (the box from flat end to flat
   * end, which holds the round ends' corners too) and `angle` the spine's way; a round one has both ends at
   * its middle, `size` = `size2` = `r` and `angle` 0. What is cut is the wall's TRUE body, not the flat
   * rectangle: the capsule of the spine `x`, `y` to `x2`, `y2` and the radius `size`, the round ends
   * included, as the rules hold a wall (src/sim/contract/solids.ts, solidCapsule; the marks' painter's
   * saying of 12:01 PM MT: the corners beyond a wall's round ends are floor where a hazard still hurts);
   * `size2` and `angle` say the box that holds it, for a reader that wants one, and cut nothing by
   * themselves. The paint lies in no such body. They stand on a mark of any shape, with the hazard's clip
   * or without.
   * `wedges`: only where the hazard carries the walls' clip and its shape has a centre to be shadowed from
   * (clip.ts, clipCentre: a circle, a ring, a sector; never a capsule or a box, which carry boxes alone):
   * the walls' SHADOW alone, about the item's own `x`, `y`: each a wedge from the way `from` to the way `to`
   * whose `r` is that way's reach to the first wall, 0 <= `r` <= `size` + `mark_paint_outset_L`; the grown
   * shape says the rest. They go ONCE ROUND for every shape with a centre, a sector of any `arc` too (the
   * grown sector is no sector about `x`, `y`: it holds a strip beside each side and a round about its
   * origin, so it reaches every way from there; here they part from `cut`, which runs across a narrow
   * sector's own wedge alone): the first `from` in [0, 2 pi), each `to` greater than its `from` and the
   * `from` of the next, the same number, the last `to` the first `from` and a whole turn. A wedge whose `r`
   * is that whole length is cut by no wall, and where the grown rim lies in it the rim's line belongs
   * there; one with less ends at a wall and carries no rim line; no side of a wedge carries a line. An
   * empty list: nothing of the mark is painted (its middle stands in a wall).
   * The rule: a place is painted if it lies in the grown mark, inside `ring` where one is given, in a wedge
   * (no farther from `x`, `y` than that wedge's `r`) where wedges are given, in no box's body (its capsule),
   * and not in `hole` (its flat rectangle).
   * Each part takes away; none adds ground.
   * Frame: the item's own, L on the state's ground, y down the screen; ways in radians as atan2(y, x) of
   * src/core/math.ts measures them. The object and its lists are the scene's own, used again at the next
   * picture: read them, do not keep them.
   */
  readonly paintCut?: {
    readonly ring?: { readonly x: number; readonly y: number; readonly r: number } | undefined;
    readonly boxes?: readonly {
      readonly x: number; readonly y: number; readonly x2: number; readonly y2: number;
      readonly size: number; readonly size2: number; readonly angle: number;
    }[] | undefined;
    readonly wedges?: readonly { readonly from: number; readonly to: number; readonly r: number }[] | undefined;
  } | undefined;
  /**
   * kind hazard: THE LINE (R123; the lead's rulings of Dec 4, 2026, 4:36 and 4:57 PM MT and its order of
   * 4:56 PM MT: "the item is listed a second time by the scene, after the last body's things and before the
   * first health mark, to be painted as the pale edge alone"; the pale edge is the plan's, game-plan/
   * GAME-PLAN-settings.md l.137, the last of the order of painting). On that SECOND item, and on it alone,
   * `line` is true: a painter paints of it the mark's pale edge and nothing else of the mark. The second
   * item is the first with this word: every field of the mark stands on it as on the first, the same
   * numbers of the same picture (its places and sizes, `look`, `form`, `t`, `liveAt`, `endAt`, `mark`,
   * `cut`, `hole`, `paintCut`, `maker`), so a painter keeps no memory of the first to paint the second.
   * WHAT THE FIRST CARRIES OF THE WALLS (kit/REQUESTS.md R128; the scene's working pick, which the contract
   * follows by the lead's ruling ct99 of Dec 11, 2026, 3:39 AM MT; the scene builder's words of 3:42 AM
   * MT): on a mark whose hazard carries the walls' clip and whose shape has a centre (see `paintCut`,
   * `wedges`), where a solid of the clip stands nearer the item's `x`, `y` than `size` +
   * `mark_paint_outset_L`, the first carries `wedges` and with them the box of every such solid, and its
   * paint, the fill too, ends at them. THIS TURNS one sentence of the lead's ruling of Dec 6, 2026, 12:04
   * AM MT (the map walls as boxes "ON THE LINE'S ITEM ALONE, so no paint moves"): that sentence stands for
   * the walls the line alone carries, below, and no longer says that a first never ends at a wall: a
   * clipped mark's first does.
   * ONE THING the second may carry that the first does not (the lead's ruling of Dec 6, 2026, 12:04 AM MT,
   * on the floors' builder's fault of 12:01 AM MT: the pale line ran on over a map wall's face, where the
   * mark's own paint is hidden): the map's walls as the scene draws them, as more boxes of `paintCut.boxes`
   * after the first's, each in the form and the frame of a box there and read by the rule of `paintCut` as
   * it stands, so the line is cut at a map's wall, and by these boxes no paint of the first moves. Every
   * box of the first stands on the second too, first in the list; a wall may then stand twice, once as
   * the rules' solid and once as drawn, and takes no more by it. Where no drawn wall reaches the line, the
   * second's boxes are the first's. A painter of the line reads the line's own `paintCut` and still keeps
   * no memory of the first. Which walls of the map are handed, and in which pictures, is the scene's to
   * say.
   * Absent: on a hazard's first listing, which is painted as it always was, and on every other kind; there
   * is no false. Which hazards are listed a second time, and in which pictures, is the scene's to say by
   * the ruling. A painter of the kind hazard reads the word from the rev that lists a second item: one that
   * does not would paint the whole mark again, over the bodies. Where the edge is laid and where it is left
   * out is the marks' painter's (see `maker`, and `laidBox` of the sink).
   * PICK (GAME-PLAN-settings.md l.137 names the pale edge and no way to say it of an item; the order: "Flag
   * or field: your pick"): a field of the item and not a bit of `WorldFlags`. A bit's value lives twice, in
   * the scene and in `FLAG` of src/world/index.ts, and would ask a second file; this field stands alone. To
   * undo: take the field out and give `WorldFlags` a bit.
   */
  readonly line?: true | undefined;
  /**
   * kind hazard (R123, as `line`: "the maker's id, optional (a boss's mark or a field's has none)"; turned
   * for the marks' edges, see `edges`, by the lead's order of Dec 6, 2026, 10:03 PM MT: "maker on a bosss
   * and a lords mark (Hazard.ownerId names the body)"): the id of the body that laid the mark, the `id` of
   * its own item of the kind enemy: the rules' `makerOf(hazard)` (src/sim/contract/maker.ts), which is
   * `Hazard.ownerId` wherever it names a body, whichever module owns the mark. So it stands on an enemy's
   * mark and on a boss's and a lord's mark alike, and on one a helper of theirs made, from the scene's rev
   * that lists the edges. On every listing of the hazard, the same number. Absent: where `makerOf` reads
   * null (no body made the mark: one of the field, an event's warning, a flock's sweep), and on every
   * other kind; a reader never takes an absent maker for the id 0. It is the id the sink's `laidBox` is
   * asked with. The body may be gone from the picture while its mark still stands: the id is given all
   * the same, and `laidBox` then answers null. A boss in parts and a lord's helper are whatever ids their
   * own items carry (the scene's builder's caution of 10:07 PM MT): `laidBox` answers for the item of the
   * kind enemy with that id, and null where the view laid none under it.
   */
  readonly maker?: number | undefined;
  /**
   * kind hazard: THE EDGES OVER THE WEAPONS' EFFECTS (the lead's order of Dec 6, 2026, 10:03 PM MT; the
   * plan, game-plan/ENEMIES-lords.md l.31, Danger marks: "draw marks above weapon effects, never over the
   * rider"; the two edges are GAME-PLAN-settings.md l.118, "a dark outer edge and a pale inner edge painted
   * inward"). The scene lists every item of the kind hazard that is a mark that hurts (an enemy's, the
   * field's, a boss's, a lord's; in its tell and in its strike; never a shot, never a `warning`) ONCE MORE,
   * after the last weapon's shape; on that LAST listing, and on it alone, `edges` is true: a painter
   * paints of it the dark outer edge and the pale inner edge of the mark and nothing else of it: no wash,
   * no fill and no front (the lead's ruling of 10:03 PM MT, as the scene's builder wrote it down at 10:07
   * PM MT: "the dark outer and the pale inner line, no fill, no front").
   * The item is the first with two words: it says `line` too (true), and every field of the mark stands
   * on it as on the first and as `line` has it (its places and sizes, `look`, `form`, `t`, `liveAt`,
   * `endAt`, `mark`, `cut`, `hole`, `paintCut` with the map's walls as the line's has them, `maker`,
   * `cast`), so a painter keeps no memory of an earlier listing. It is the third listing of a mark that
   * has a line and the second of one that has none (a boss's).
   * WHY IT says `line` too (the scene's builder's caution of 10:07 PM MT, "it fails soft"): a painter that
   * does not read `edges` yet reads `line`, and lays the pale line of it and never the whole mark over the
   * knight. A painter that reads `edges` reads it BEFORE `line`.
   * NEVER OVER THE RIDER, and off the maker's own painted body: where the edges are left out is the marks'
   * painter's, by two askings of the sink: `riderBox()` for the knight and `laidBox(maker)` for the body
   * that made the mark (a lord's fan has its apex in his body). Where the sink has no `riderBox` the
   * painter lays NOTHING of an item with `edges`.
   * NOR OVER A FOE OR A HEALTH MARK (the lead's ruling of Dec 7, 2026, 3:12 AM MT, row (a)): a third
   * asking, `coverBox(i)` walked from 0 until null, gives the box of every body laid in the picture and of
   * every health mark, and both edges are left out of each; where the sink has no `coverBox` the painter
   * lays NOTHING of an item with `edges`, as with `riderBox`.
   * Absent: on every other listing of a hazard and on every other kind; there is no false. Which marks are
   * listed so, and in which pictures, is the scene's to say: while its switch is off no item says it.
   * PICK (the order: "WorldItem.edges, or line as edges; your pick, say which"; ENEMIES-lords.md l.31 names
   * no word of an item): a word of its own beside `line`, not `line` turned to a second meaning. `line`
   * already tells a painter the pale edge alone, between the bodies and the health marks; one word for
   * two listings would have a painter ask where in the list its item stands. To undo: take the field out,
   * and the listing is a second `line`.
   */
  readonly edges?: true | undefined;
  /**
   * kinds hazard and warning (the lead's ruling of Dec 5, 2026, 4:45 AM MT; the scene's builder's words of
   * 4:46 and 6:23 AM MT, written as sent): on a LIVE item with `mark` 'patch' whose hazard shares its
   * Hazard.group with at least one other live patch: the printed discs {x, y, r} of every live patch of that
   * group, in ascending hazard id; the SAME array on each of them and on the line of each, so a painter
   * that keeps the array it last washed lays one wash for the cast; absent on a patch in its tell, on a
   * patch alone in its group (or with no group), and on every other item. The array is the scene's own and
   * may be used again by its next picture.
   * The discs are the card's, not grown, the item's own among them; a disc out of the view is in the list.
   * A painter reads the array and never keeps what is in it past its draw; the items of one cast are one
   * wash mark at the view's gate.
   */
  readonly cast?: readonly { readonly x: number; readonly y: number; readonly r: number }[] | undefined;
  /**
   * kinds arena and arenaWall (the lead's ruling of Dec 5, 2026, 4:45 AM MT; the scene's builder's words of
   * 4:46 and 6:06 AM MT; the floors' builder's line of 5:00 AM MT): the ring's gates as the rules hold them
   * (BossFight.ring.gates, src/sim/contract/types.ts): each at the angle `dir` from the ring's centre,
   * `open` true where it is unbarred; absent where the ring has none. The state's own array: read, never
   * kept. The scene fills it with BossFight.ring.gates as the state holds it (no copy sorted or changed):
   * on `arena` in the warning, locked and dead alike, and on `arenaWall` whenever that is listed; after the
   * fight is dead and its ring is gone from the state, the array the scene last saw locked.
   * THE KIND `arenaWall` (the lead's ruling of Dec 5, 2026, 4:59 AM MT, by the floors' builder's line; the
   * one line of WorldKind is the scene's to write, lent by the lead at 6:15 AM MT): the ring's wall as a
   * thing of its own layer, listed only while the ring is locked or the fight is dead (kit/REQUESTS.md
   * R193; this sentence lent by the lead, Dec 9, 2026, 7:35 PM MT): the standing wall of a locked ring
   * after the map's walls and gates, over the danger marks and what lies on the ground, under the loose
   * things and every body; in the form `dead`, its lying wreck, right after the item of the kind
   * `arena`. It carries what the `arena` item of the same picture carries (its `id`, `x`, `y`,
   * `size`, `form`, `t` and the bit `set`), and `gates`. `look` ''. The item of the kind `arena` is listed
   * as before, in the warning too.
   * PICK (game-plan/ENEMIES-bosses.md l.540 names the ring's gates and no item of a picture that carries
   * them; the floors' builder's line asks them on the wall's item, the scene's first sentence had them on
   * `arena`): one field, the same array on BOTH kinds, so a painter of either finds the gates. The
   * scene's yes of 6:06 AM MT. To undo: leave it off one kind, the scene's fill alone.
   */
  readonly gates?: readonly { readonly dir: number; readonly open: boolean }[] | undefined;
  /**
   * kind arenaWall alone (the lead's loan of Dec 6, 2026, 4:16 PM MT, asked by the floors' builder for the
   * ring wall; his ruling of 12:49 AM MT, its row (c): "a solid that cannot break keeps its place"): the
   * standing solids of the map that cannot break (a pillar, a stone, a wall of the map); never one a lord's
   * ring cleared, never a raised barrier. With it the wall's painter leaves the wall's pieces off their
   * feet. Each is the five numbers of the item of that solid in the same picture (kind solid): `x`, `y` its
   * middle, `size` its radius, `x2`, `y2` its half spine (0, 0: round), in L on the state's ground.
   * At least every one whose foot reaches the band of the wall: from BossRing.r to that and
   * boss_arena_band_L, measured from the ring's centre, the item's own `x`, `y`. The scene may list more:
   * a painter asks each whether it reaches. Written by the scene; a reader reads the list and never keeps
   * or writes it. Absent or empty: the wall as before the word.
   * PICK (the lead's word of 4:16 PM MT, "whose foot reaches the band"; game-plan/BALANCE-feel.md l.132
   * names the band and no solid on it): a solid reaches the band where any part of its body on the ground,
   * the capsule of its spine and its radius (src/sim/contract/solids.ts, solidCapsule), lies between the
   * two reaches, as the field reads a prop's foot (src/sim/field/index.ts, THE BAND OF A RING IS CLEAR).
   * To undo: the scene's fill alone, since it may list more.
   */
  readonly solids?: readonly { readonly x: number; readonly y: number; readonly size: number; readonly x2: number; readonly y2: number }[] | undefined;
  /**
   * kind shot (the lead's yes of Dec 5, 2026, 11:11 AM MT; the effects' painter's ask by the mapper's row
   * O1398): the bow's mouth, the place the missile left its maker, in L. With it `angle` says the
   * missile's way (in radians as a sector's `dir`; the way of its last step where it stands for a tick) and
   * `flown` the length of the way behind its head in this picture, in L, along the path it flew. The scene
   * fills both from the rules' own words where the missile's maker writes them (src/sim/contract/types.ts,
   * Hazard.mouth and Hazard.flown), and until then from the place it first saw the missile come from and
   * the steps it saw. Undefined, both, on a missile the scene has seen at no tick yet (a state shown by
   * hand) and on every other kind. A reader reads the place and never writes it.
   */
  readonly from?: { readonly x: number; readonly y: number } | undefined;
  readonly flown?: number | undefined;
  /** M2's outgoing half starts at the sun mirror's gold face, not the bow. */
  readonly mirrorLaunch?: boolean | undefined;
  /** Venom Toad: its live glob's interpolated ground point during release (centre ray for the elite). */
  readonly spit?: { readonly x: number; readonly y: number; readonly flown: number } | undefined;
  /** Globs still leaving the jaws, indexed by locked fan ray or pursuit neck. */
  readonly hydraFan?: readonly { ray: number; x: number; y: number; flown: number }[] | undefined;
  /** M1's first jaw has a striped Acid Backwash landing reserved. */
  readonly hydraAcid?: boolean | undefined;
  /** Bearing of the offered Bellside arc from the locked B2 centre, not the slam aim. */
  readonly bellLip?: number | undefined;
  /** M2: only locked lines, retaining the firing neck when earlier shots go away. */
  readonly hydraPursuit?: readonly { neck: number; angle: number; tellAt: number; liveAt: number }[] | undefined;
  /** A landed Houndmaster collar returning to the fist. Never a live lane. */
  readonly lashReturn?: { readonly x: number; readonly y: number; readonly at: number } | undefined;
  /** Foreground copy: draw only the striking part, never the body. */
  readonly windPart?: boolean;
  /**
   * kind shot (the lead's ct86 of Dec 10, 2026, 10:04 PM MT; the effects' painter's ask fx88 and his word
   * of 10:10 PM MT: "on kind `shot` the item says which missile it is"): the id of the data of the body
   * that loosed the missile, the word that body's own item of the kind enemy says in `look`
   * (`enemy_la1_brigand_crossbowman`; src/sim/contract/types.ts, Enemy.body). The body is the one the
   * rules name: `makerOf(hazard)` (src/sim/contract/maker.ts), which is `Hazard.ownerId` wherever it names
   * a body, whichever module owns the missile: an enemy's, an elite's, a boss's, a lord's, a helper's.
   * The same word on every tick of the flight. The body may be gone from the state while its missile
   * flies: the scene keeps the word from the tick it first lists the missile. Absent, never '': where
   * `makerOf` reads null (the rules tell no shooter), where the scene has seen no body of that id (a state
   * shown by hand), and on every other kind. By it a painter knows whose missile it lays. Two missiles of
   * one body are told apart by `card` (see `state`, ON AN ITEM OF A HAZARD: the code its maker wrote on
   * the hazard), where the maker wrote one. `look` and `form` on a shot stay what the scene wrote before
   * the word. A painter that does not read it lays the missile as before the word. Written by the scene
   * from the rev that fills it; before it no shot says one. A reader reads it and never writes it. To
   * undo: the key and the clause.
   */
  readonly by?: string | undefined;
  /**
   * WHERE THE PRINTED LINE OF A MISSILE ENDS (row O3844; the effects painter's ask for row O2569; the lead's
   * scene250 of Dec 13, 2026, 5:52 PM MT, a working pick). On an item of kind `shot` whose hazard carries a
   * printed footprint that is a lane (a capsule, or a box read as the capsule that lies in it): the farthest
   * place of that printed line along the missile's way, its round end counted, in L, in the axes of `x`
   * and `y`. It is of the line and not of the flight: the same at every share of a tick. Absent where the
   * hazard prints no line, where the print is no lane, and on every other kind. By it a painter may end the
   * missile's picture where the told line ends. A painter that does not read it lays the missile as before
   * the word. Written by the scene from the rev that fills it; before it no shot says one. A reader reads
   * it and never writes it. To undo: the key and the clause.
   */
  readonly lineEnd?: { readonly x: number; readonly y: number } | undefined;
  /**
   * WHERE THE MUZZLE IS PAINTED (row O3849; the effects painter's ask for row O3839, Dec 13, 2026, 7:18 PM
   * MT; the lead's scene254 of 7:24 PM MT, a working pick). On the item of a breath that begins at the
   * muzzle of the knight's picture (today the frost breath): the place where the muzzle of his picture of
   * this very list is drawn, in L, in the axes of `x` and `y`. The scene types no number of its own for it:
   * it is the answer of the rider's painter (src/world/rider/index.ts, muzzleAt) for the knight's item at
   * the moment of the list. It is the painted point and no part of the hit: the breath's place, its sector,
   * `x2` and `y2` stay as they are, and where the breath begins stays as before the word. Absent where no
   * painter of a rider answers for the knight, where that painter answers no muzzle, after the run's end,
   * and on every other item. By it a painter may stand the breath's puff on the head while he rides. A
   * painter that does not read it lays the breath as before the word. Written by the scene from the rev
   * that fills it. A released breath still has a painted muzzle, but no longer feeds from it.
   */
  readonly muzzle?: { readonly x: number; readonly y: number; readonly released?: true } | undefined;
  /**
   * The path of a bolt of several pieces (the round after T53; the lead's ruling of Dec 6, 2026, 1:00 PM
   * MT, point 5, the file lent by name at 1:04 PM MT for this one word; the scene builder's sentence of
   * 1:00 PM MT and his (A) of 1:05 PM MT): the middle line of the one drawn thing as places on the ground
   * in L (the measure and the axes of `x` and `y`), x then y, in the order the bolt flies it: the bow's
   * mouth (the item's `from`), then each joint once, then the bolt's far tip (n pieces: n + 1 places,
   * 2n + 2 numbers, never fewer than four). The same whole list on every picture of the thing's tell and
   * of its flight, even after its first pieces are over; a list the reader neither keeps nor changes. The
   * half breadth stays the item's `size`, the head's place and way stay `x`, `y`, `angle`, and the way
   * flown ALONG the path from its first place to the head of the picture stays `flown`. Absent: a thing
   * of one piece, as today.
   * Where it comes from: the rules lay the thing as pieces that name one first piece (Hazard.pieceOf of
   * src/sim/contract/types.ts; thingOf and piecesOf of pieces.ts) and whose joints meet in their tell
   * (pieceStrays). The raw list is piecePathOf there: the pieces' own ends, each joint once. The scene
   * keeps it from the tell (the first piece may be over and out of the state before the rest) and moves
   * its two outer places out by the half breadth along the outer pieces' own ways, to the mouth and to
   * the tip: a capsule's round ends reach half its breadth past its middle line's ends, and the rules'
   * Hazard.flown counts from the mouth.
   * The name: not `path`, which is the fox's dust trail's word, another list (typed below, after the
   * bolt's two numbers).
   */
  readonly boltPath?: readonly number[] | undefined;
  /**
   * The tell of a bolt of several pieces, run as ONE (the marks painter's R-BOLT-1 of MARKS 72; the lead's
   * yes of Dec 6, 2026, 2:25 PM MT, and the file lent by name at 2:51 PM MT for this number and the next;
   * the scene builder's mail of 2:47 PM MT). On an item that carries `boltPath` alone: how far the tell of
   * the thing's FIRST piece has run, a share from 0 to 1, as `t` is of an item's own tell; 1 from the tick
   * that piece is live, and after it is over and out of the state. The same number on every item of the
   * thing in one picture, whichever piece the item is of; the item's own `t` stays its own piece's. With
   * it a painter lays ONE fill along the whole line of `boltPath` and one head line, so that no edge of a
   * fill lies on a cut between two pieces. Written by the scene, which keeps the first piece's two ticks
   * from the tell as it keeps the list; a reader reads it and never writes it.
   * Absent: an item with no `boltPath`, and an item of a scene that does not write the number yet, on
   * which a painter fills each piece by its own `t` as before the number.
   */
  readonly boltTold?: number | undefined;
  /**
   * The pieces of a bolt that are over (the marks painter's R-BOLT-2 of MARKS 72; the same yes, lend and
   * mail as `boltTold`). On the same items: how many of the first places of `boltPath` lie behind pieces
   * that are over: the count of the thing's pieces, from its first and with no piece skipped, that are
   * over and out of the state; a whole number from 0 to the list's places less one. 0 while the first
   * piece stands. A piece over before one that comes earlier in the list is not counted until those
   * before it are over. The same number on every item of the thing in one picture. With it a painter
   * closes the end toward the mouth round, with its outline, as a capsule's: the line it lays begins at
   * the place of `boltPath` that the number names, and the places before it are laid no more. Written by
   * the scene; a reader reads it and never writes it.
   * Absent: an item with no `boltPath`, and an item of a scene that does not write the number yet, on
   * which a painter lays each piece's own ends as before the number.
   */
  readonly boltOver?: number | undefined;
  /**
   * Where the line still on the ground begins (the marks painter's ask of Dec 9, 2026, 6:30 PM MT, sent on
   * by the lead; the scene builder's pick of 6:29 PM MT, a number of its own beside `boltOver`; the lead's
   * yes and the file lent by name at 7:35 PM MT for this number). On an item that carries `boltPath`
   * alone: the place of `boltPath` at which the first piece still listed on the ground begins: the count
   * of the thing's pieces, from its first and with no piece skipped, that are listed on the ground no
   * more: over, or flying as the shot; a whole number from `boltOver` to the list's places less one.
   * Equal to `boltOver` while no piece of the thing is the shot. The same number on every item of the
   * thing in one picture. With it a painter of the mark on the ground lays nothing under a piece that
   * flies: the line on the ground begins at the place of `boltPath` that the number names, and the
   * places before it are the shot's and the pieces' that are over. `boltOver` keeps its own count and
   * its own readers (the shot's painter closes the bolt's end toward the mouth by it). Written by the
   * scene; a reader reads it and never writes it. No rule reads it.
   * Absent: an item with no `boltPath`, and an item of a scene that does not write the number yet, on
   * which a painter begins the ground line at `boltOver` as before the number.
   */
  readonly boltGround?: number | undefined;
  /**
   * kind warning, the look `entry` (an entry mark of a boss's call) alone (the marks painter's ask of Dec
   * 9, 2026, 6:30 PM MT, row O2238 of work/OWED.md; the lead's yes and the file lent by name at 7:35 PM
   * MT for this word): the form the land's card draws the call's marks in, as the rules say it
   * (src/sim/contract/types.ts, EntryMarks.form): an open word the boss module gives and lists. The
   * same word on every mark of the call, on every picture of its tell and of its strike. A field of its
   * own and not `form`, which holds the mark's phase (tell, live). Written by the scene, as the state
   * holds it; a reader reads it and never writes it. No rule reads it.
   * Absent: a call that names no form (the plain mark), an item of a scene that does not write the word
   * yet, and every other item.
   * PICK (game-plan/boss-cards/LA7-gloaming-glade.md l.159 names one land's form and no word of an item):
   * a word of its own behind the bolt's numbers, not `what`, which is the rules' word of a barrier and of
   * a weapon's shape. To undo: take the field out and say the form in `what`.
   */
  readonly entryForm?: string | undefined;
  /**
   * kinds hazard and warning (row O2228 of work/OWED.md, the lead's word of Dec 9, 2026, 3:31 AM MT: "the
   * scene hands the boxes of one cast as one board, as the discs of a cast are handed"; his yes and the
   * file lent by name at 7:35 PM MT for this word; the plan's case: game-plan/ENEMIES-lords.md l.697,
   * "Lock four adjacent 2.25 L square slabs in a checkerboard"): on an item whose hazard's shape is a box
   * (BoxShape of src/sim/contract/types.ts) and shares its Hazard.group with at least one other such
   * hazard that the picture lists: the boxes of every one of them, in its tell and live alike, in
   * ascending hazard id; each as the state holds it on the picture's tick: `x`, `y` its middle,
   * (`hx`, `hy`) half its length along its way and `w` half its width, in L of the world, not grown; the
   * SAME array on each of them and on the line of each, so a painter that keeps the array it last laid
   * lays one outline for the board. The item's own box is among them; its own places, sizes, phase and
   * `t` stay its own. The array is the scene's own and may be used again by its next picture. A painter
   * reads the array and never keeps what is in it past its draw. Unlike `cast`, in the tell too: a
   * board is told as one before any of it strikes. Written by the scene. No rule reads it.
   * Absent: on a box alone in its group or with no group, on a hazard whose shape is no box, and on
   * every other item.
   * PICK (ENEMIES-lords.md l.697 names the four slabs and no word that makes them one cast): one cast is
   * the rules' own word, Hazard.group, as `cast` reads it; a maker whose boxes are to be one board
   * writes the group. To undo: say another sign of a cast in this sentence; the form of the list stays.
   */
  readonly board?: readonly { readonly x: number; readonly y: number; readonly hx: number; readonly hy: number; readonly w: number }[] | undefined;
  /**
   * kinds hazard and warning (row O2229 of work/OWED.md, the lead's word of Dec 9, 2026, 3:31 AM MT: "the
   * scene hands a slabs beat"; his yes and the file lent by name at 7:35 PM MT for this number): the
   * beat of its card's strike the mark strikes on, as the rules say it (src/sim/contract/types.ts,
   * Hazard.strikeBeat): a whole number, one or more, 1 on the marks that go live first. The hazard's own
   * number, unchanged, on every picture that lists the mark, from its tell to its end, and on the line
   * of the mark. With it a painter lays the sign of the beat (game-plan/ENEMIES-lords.md l.698, "one bar
   * for the first opposite pair, two slotted bars for the second"). Written by the scene; a reader
   * reads it and never writes it. No rule reads it.
   * Absent: a hazard that says none, an item of a scene that does not hand the number on yet, and every
   * other item; a painter then lays no sign of a beat.
   */
  readonly strikeBeat?: number | undefined;
  /** Regional ground litter for a warlord's Rallying Roar, including its last settling frame. */
  readonly gustLand?: string | undefined;
  /** The dotted follow-up in A Terrace Apart or Ember Litany. */
  readonly lingeringSector?: true | undefined;
  /** Warlord's live Scimitar Reave only; not the lord card named W3. */
  readonly reaveLand?: string | undefined;
  /** Only on ground marks owned by the current lord, not on reused card codes. */
  readonly lordMark?: true | undefined;
  /** Fraction of the calling strike elapsed, only for the beasts it just summoned. */
  readonly huntEntry?: number | undefined;
  /** Warden's Dire Wolves start running while still rising out of the paw marks. */
  readonly huntStride?: boolean | undefined;
  /** Land code of the Breaker's live Overhead Smash, not the Baron's B2. */
  readonly smashLand?: string | undefined;
  /** Skylord obstacle, from its first shadow to the last falling chip. */
  readonly dropLand?: string | undefined;
  /** Mortarman clusters sharing this passable footprint, including this one. */
  readonly passingClusters?: number | undefined;
  /** Live Caltrop Spill, Fall Back or Acid Backwash patch. */
  readonly spillLand?: string | undefined;
  /** Only the strong Runner's live Cart Fishtail, never a lord's R4. */
  readonly swingLand?: string | undefined;
  /** Regional material for a live enemy strike, such as roots, stone or ice. */
  readonly contactLand?: string | undefined;
  /** Camera top in world units for the Cinder Fall detail, not its landing rim. */
  readonly cinderTop?: number | undefined;
  /** Material carried by the moving Warcry, Bulwark or Quake band. */
  readonly crestLand?: string | undefined;
  /** Clear spot on a compass gap during the Titan's Quake tell. */
  readonly quakeStar?: { x: number; y: number } | undefined;
  /** Side of a Glacier Volley track facing the two omitted slots. */
  readonly glacierEdge?: number | undefined;
  /** Which way the water travels at the T junction of Empty Basin. */
  readonly basinArm?: 'stem' | 'back' | 'forth' | undefined;
  /** The moving contact this tick, distinct from the locked lane underneath it. */
  readonly liveBox?: { readonly x: number; readonly y: number; readonly hx: number; readonly hy: number; readonly w: number } | undefined;
  /** The path actually swept this tick. On takeoff both ends can coincide. */
  readonly liveCapsule?: {
    readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number; readonly r: number;
  } | undefined;
  /** Local art for a boss or giant on the original ground pass only. */
  readonly rushLand?: string | undefined;
  readonly pounceAngle?: number | undefined;
  /** Piece along each of the Baron's curved wakes, starting at the fluke. */
  readonly undertowPiece?: number | undefined;
  /** Side facing the other arm of the Sovereign's joined ridges. */
  readonly faultSide?: -1 | 1 | undefined;
  /** Wash strength of a false figure of the Queen. */
  readonly pale?: number | undefined;
  /**
   * kind enemy, a living body that is held (the rules' Enemy.stunUntil past the picture's tick: a stun, a
   * Freeze), by the two ticks of its hold (kit/REQUESTS.md R212, the bodies' builder's ask of Dec 9, 2026,
   * 8:08 PM MT for the last of row O1222 of work/OWED.md; the lead's yes of 8:36 PM MT and the file lent
   * by name at 8:59 PM MT for these two words; the plan:
   * kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md l.30, "A long hold tells its end before it comes.").
   * `heldSince`: the first tick of this hold on which the scene saw the body held; the picture's own tick
   * where the scene saw none before it. `heldUntil`: the body's Enemy.stunUntil as the state holds it on
   * the picture's tick, the tick the hold ends. The ticks left are `heldUntil` - `sink.now`; the hold's
   * whole length, as far as the scene saw it, `heldUntil` - `heldSince`. A hold made longer while it runs
   * moves `heldUntil` and never `heldSince`. Both or neither: an item that says one says the other, and
   * wears the bit `stunned` of `flags`. On a body that shows 'frozen' they are the `stateSince` and
   * `until` of its status item `frozen`, where the scene saw the Freeze begin the hold. With them a body's
   * painter that lays its own ice tells the end of a long hold; how long a hold is long, and the telling,
   * are the painter's. Written by the scene; a reader reads them and never writes them. No rule reads them.
   * Absent: a body that nothing holds, a dead body, an elite going off, an item of a scene that does not
   * write the words yet, and every other item.
   * PICK (the ask names "a held living body's item" and says nothing of an elite going off): none on it, as
   * no mark of health is listed for it (the sentence at `value`). To undo: strike four words above.
   */
  readonly heldSince?: number | undefined;
  readonly heldUntil?: number | undefined;
  /**
   * kind enemy, a living body: the ticks it has stood held since its `since` (row O3617 of work/OWED.md; the
   * giants' painter's ask; the lead's ruling pr293 of Dec 13, 2026, 5:23 AM MT, the file lent by name for
   * this one word). A held tick is a tick the scene was ticked with, after the tick of `since`, on which the
   * rules hold the body (Enemy.stunUntil past the tick, as `heldSince` reads it). Raised by one on each such
   * tick; `since` itself never moves for a hold. On the item listed for a held tick the count already holds
   * that tick, and it is the same number in every picture of that tick (the giants' painter's word of Dec
   * 13, 2026, 6:10 AM MT). Absent is 0. A reader of an arrival takes it off `sink.now`
   * less `since`: the arrival stands still through a hold and goes on after it, and what is left is never
   * under 0. Written by the scene from what the rules show; no rule reads it.
   * SETTLED OTHERWISE than pr293 (2) reads it ("never lowered while the body lives"), as that ruling leaves
   * to the giants' painter and the scene builder: the count is of THIS `since`. Where the rules give a
   * living body a new one (an elite brought back, src/sim/enemies/index.ts; a burrower come up,
   * src/sim/enemies/burrower.ts) the count begins anew at 0, else the new arrival would be read late.
   * While the same `since` stands it is never lowered.
   * Absent also: a body with no `since`, a dead body, an item of a scene that was not ticked with the
   * state, and every other item.
   * To undo: this word, its carry in src/scenes/level/kinds.ts and model.ts, and the count in bodies.ts.
   */
  readonly heldTicks?: number | undefined;
  /**
   * The fox's dust trail (the lead's row of Dec 6, 2026, 1:14 PM MT, the file lent by name for this
   * second word; the marks painter's sentence and his yes on the shape, 1:19 PM MT). On an item of the
   * row `warning` with the look `trail` alone: the places the Runner will stand on, in L of the world,
   * nearest first, as the rules hold them (src/sim/boss/runner-la1.ts, fight.own['runner.la1'].trail);
   * `x`, `y` are the Runner's shown place and `size` its body's radius. A place once on it stays; it
   * loses places at its near end and grows at its far end alone. Absent or fewer than two places: the
   * painter lays nothing.
   * Its reader is src/world/marks/trail.ts, which read it before this line typed it and still takes
   * whatever it finds there as it comes (a list that is no list of places lays nothing). No builder
   * of the scene lists such an item yet. It is not `boltPath`: that is one bent line of numbers, x
   * then y; this is a list of places a body will stand on.
   */
  readonly path?: readonly { readonly x: number; readonly y: number }[] | undefined;
  /**
   * The roots under the horse at the Hollow Sentinel's seam (the keeper's row O3450; the scene
   * builder's picks of Dec 12, 2026, 7:31 PM MT; the marks painter's yes on the name and the shape,
   * 7:35 PM MT; game-plan/boss-cards/LA2-blackwood-weald.md l.33). On a warning whose `look` is the
   * seam's alone (src/sim/boss/breaker-la2.ts, SEAM_KIND), from the first tick its `state` says
   * 'crossed': one list of places or two, in L of the world. `roots[0]` is the first root, the
   * rider's places since the `stateSince` of 'crossed'; `roots[1]` is the second root, his places
   * since the `stateSince` of 'returned', and absent until that state. In each list the oldest place
   * is first. The growing list is `roots[0]` while the state is 'crossed' and `roots[1]` after: its
   * last place is the rider's place on this picture. From the return `roots[0]` stands and grows no
   * more: its last place is the rider's at that `stateSince`, the first of `roots[1]`. The scene
   * keeps the places itself (the rules hold no track of him: the seam's own state keeps its
   * crossings alone) and begins them anew at a take-up of a stored run. A place is kept only at a
   * step of `rider_body_radius_L` from the one kept before it, so the lists are bounded by the
   * scene's step. They end with the item, at its `until`. Absent before the first crossing and on
   * every other look. A list of fewer than two places: the painter lays nothing for it.
   * No builder of the scene lists it yet and no painter reads it yet. It is not `path`: that is the
   * places a body will stand on, as the rules hold them; these are places the rider has stood on, as
   * the scene saw them.
   */
  readonly roots?: readonly (readonly { readonly x: number; readonly y: number }[])[] | undefined;
  /** Exact return through the Hollow Sentinel seam, before the hoof trail was sampled. */
  readonly graftReturn?: { readonly x: number; readonly y: number } | undefined;
  /**
   * kind enemy: which picture of its body's Bestiary entry the body is drawn as, from 1 (LR65,
   * game-plan/GAME-PLAN-systems.md l.521: "tougher forms, veteran elites, stronger boss forms and a lord's
   * phases are further pictures inside an entry"). Absent: 1, the body's first picture. A regular: 2 on a
   * level of its land from the setting `tier2_from_level` on, the tougher tier (game-plan/BALANCE.md l.958;
   * the rules give the tier by the level's number alone). A boss that is no lord: 2 in its stronger form
   * (game-plan/ENEMIES-bosses.md l.202, l.96, "Dread"; the rules' BossFight.stronger). A lord: the fight's
   * phase, 1 to its `phases` (the rules' BossFight.phase and phases; game-plan/ENEMIES-lords.md l.38). A
   * veteran elite is not said here: it is the bit `veteran` of the flags. A painter that has no further
   * picture of a body draws its first.
   * The number is the place of the picture inside the body's Bestiary entry as the catalogue orders them, so
   * that a painter and the Bestiary read one order (game-plan/GAME-PLAN-catalogue.md l.218, the entries'
   * columns: "| Base picture | Further pictures in the same entry |"): 1 is the base picture, 2 the first
   * of the further pictures as that column lists them, and so on.
   */
  readonly picture?: number | undefined;
  /**
   * ground alone: a lord's ring while it is locked (the fight's `role` is the lord's and its ring is locked,
   * until the fight is dead): its middle as the ring is drawn in this picture (the shown spot, the `arena`
   * item's own x, y) and its radius, in L, so that the floor's painter keeps the things of a level's rim
   * out of the ring (the lead's mail of Dec 3, 2026, 4:03 AM MT, the scene's Question 1). Absent: no lord's
   * ring is locked. The object is the scene's own, used again at the next picture: read it, do not keep it.
   */
  readonly lordRing?: { readonly x: number; readonly y: number; readonly r: number } | undefined;
  /**
   * kind solid with the look `wall` (the scene's MAP_WALL), on a wall the scene lays from the state's
   * bounds (kit/REQUESTS.md R80, the floors' painter's request; the lead's working ruling of Dec 4, 2026,
   * 2:56 AM MT): the legal ground's four edges in L on the state's ground, the lesser edges `x0`, `y0` and
   * the greater `x1`, `y1`, null where the way is open: the state's own `field.bounds`
   * (src/sim/contract/types.ts, Bounds; game-plan/ENEMIES-bosses.md l.78), the inner faces of the walls. A
   * painter is not handed the state's field, and a wall across x runs past each corner by the deeper of the
   * two depths (src/scenes/level/model.ts, mapWalls), so the wall's own ends are not the ground's corners:
   * the corners are read here. Absent: on every other item but the two of R106 below, and on a wall of a
   * state that has no bounds. The object is the state's own, the same on every wall of a picture: read it,
   * do not keep it, write nothing of it.
   * R106 (kit/REQUESTS.md, the floors' painter's two asks; the lead's mails of Dec 4, 2026, 11:07 AM and
   * 1:09 PM MT): the ground's item and a gate's (kind solid with the look `gate`, the scene's MAP_GATE)
   * carry it too, as a wall's does: the same object, edge for edge, an open way as null, so that the
   * floor's painter reads the corners with no wall in the picture and a gate's painter tells its wall from
   * the edge it stands on. Absent on both in a state that has no bounds.
   */
  readonly bounds?: { readonly x0: number | null; readonly y0: number | null; readonly x1: number | null; readonly y1: number | null } | undefined;
  /**
   * kind shape, a stamp of a trail: the Fire line's, the look `mutation_fire` with the shape `capsule` (the
   * keeper's row O2797, the effects' painter's ask of Dec 13, 2026, 4:50 AM MT; the lead's ruling scene239
   * of 5:15 AM MT, his yes by path for this word and `nth` alone). Which of the stamp's two ends is joined
   * to a neighbour of its own unbroken run that the rules list on the picture's tick: `near` the end toward
   * the stamp laid before it (the item's `x`, `y`), `far` the end toward the stamp laid after it (`x2`,
   * `y2`), `both`, `none`. It says what stands at the step of the picture: an end whose neighbour has run
   * out is no longer joined (scene239 (3) (d)), though the scene may list that neighbour a short time more.
   * Given by the scene from the shapes the rules list (a stamp begins where the one before it ended; the
   * first of a run begins where it ends: src/sim/weapons/mutation.ts, fire). No rule reads it, no stored
   * ride moves by it. Read by the effects' painter; a reader reads it and never writes it.
   * Absent: every item that is no stamp of a trail, and a stamp of a picture whose tick the scene was not
   * told; a painter that reads none draws as before the word.
   * To undo: this word and its carry taken out (src/scenes/level/kinds.ts, DrawItem.joined; model.ts,
   * stampWords).
   */
  readonly joined?: 'none' | 'near' | 'far' | 'both' | undefined;
  /** A wider swept stamp owns the whole initial hoofprint at their shared centre. */
  readonly trailCap?: 'covered' | 'wider' | undefined;
  /**
   * kind shape, a stamp of a trail, beside `joined` (the same row and ask; the lead's ruling scene239 (2):
   * "nth, not row"): the stamp's number in its unbroken run, counted from 0 at the run's first stamp; a
   * stop begins a new run at 0. It does not change while the stamp is listed: when older stamps run out
   * the rest are NOT counted anew (scene239 (3) (c)). Counted by the scene once, on the tick it first sees
   * the stamp (model.ts, countStamp). No rule reads it, no stored ride moves by it. Read by the effects'
   * painter; a reader reads it and never writes it. Absent where `joined` is.
   * To undo: this word and its carry taken out (src/scenes/level/kinds.ts, DrawItem.nth; model.ts,
   * countStamp, stampWords).
   */
  readonly nth?: number | undefined;
}

/**
 * The unit shapes of the scene's stand-in art, all white (the colour is the part's tint). disc: a round of
 * radius 1. annulus: outer radius 1, `p0` its inner share. sector: outer radius 1 towards angle 0, `p0` its
 * half angle in radians, `p1` its inner share. The scene may add a name; it drops none without a mail.
 * fade: a box as `box` lies, one long (x) and one wide (y) about its middle, whose strength falls evenly
 * from the part's `alpha` at its NEAR end (x = -1/2) to nothing at its FAR end (x = +1/2); one colour (the
 * part's tint); turned and scaled as every shape, so `sx` is its length and a negative `sx` turns the fall
 * about. ONE part of the picture. No `p0`, no `p1`. (The scene's builder's sentence of Dec 7, 2026, 5:38 AM
 * MT, asked by the marks' painter, MARKS 109: the faded ends of a mark's rim, one part an end in place of
 * three steps; the lead's row of Dec 7, 5:20 AM MT.)
 * fadeCut: the box as `fade` lies, the ramp of the WHOLE box unchanged under it, with its ends cut aslant.
 * boxCut: its flat twin, the box as `box` lies, one strength all over, with the same cut. For both, `p0` is
 * the NEAR end (x = -1/2) and `p1` the FAR end (x = +1/2): how far ONE corner of that end is drawn in toward
 * the middle, along x, as a share of the length. A plus number draws in the corner at y = +1/2, a minus
 * number the corner at y = -1/2; 0 or absent is a square end, so both 0 is the picture of `fade` or of `box`.
 * The cut only takes away: no corner lies past either end, and two corners of one side that would cross are
 * held where they meet. A negative `sx` turns the shape about in x alone, as it does `fade`: `p0` stays the
 * end where the strength is whole, and a plus number still draws in the corner at y = +1/2. Any numbers; the
 * scene makes an outline for each pair asked. (The lead's pr289 (1) and scene253 of Dec 13, 2026, 6:57 PM
 * MT, row O3598: the form settled by the scene's builder with the marks' painter, for a fade that goes
 * round a bend in more runs than one. To undo: the two names and these words.)
 */
export type WorldShape =
  | 'disc' | 'discBig' | 'half' | 'edge' | 'edgeThin' | 'dash' | 'arena' | 'box' | 'tri' | 'diamond' | 'tile0' | 'tile1' | 'tile2'
  | 'd0' | 'd1' | 'd2' | 'd3' | 'd4' | 'd5' | 'd6' | 'd7' | 'd8' | 'd9'
  | 'annulus' | 'sector' | 'fade' | 'fadeCut' | 'boxCut';

/**
 * A bend of the paint alone (G1, LR69). Let v be the signed local distance in L down from the
 * drawing anchor before rotation. The row share is clamp((v - from) / (to - from), 0, 1).
 * Without a pin grid or seated flag every point takes its row's share, including in the narrow proof.
 * For the knight, from = 0 at the seat and to is negative at the helm.
 *
 * With seated: true, the full-width seated knight's nonzero hit uses one chart for all passes
 * (body, edge, light and silhouettes). The seat stays fixed, the helm takes the full hit, and
 * the collar and lance tip each keep the row share at their own mark. These shares pin the
 * marks, not their entire rows: rigid parts move together.
 *
 * In either case add the share of (dx, dy) once in world L after mirror and lean. The vector
 * neither mirrors nor turns with the picture.
 * Without a bend, picture and shapeOf draw as before.
 */
export interface PictureBend {
  readonly dx: number;
  readonly dy: number;
  readonly from: number;
  readonly to: number;
  readonly seated?: true;
  /** Local offsets in frame shares, applied before facing and in addition to the row bend. */
  readonly pins?: { columns: number; points: readonly { u: number; v: number; du: number; dv: number }[] };
  readonly bowPull?: number;
  /** Turn of the mounted Greatsword about the forward glove, in local radians. */
  readonly swordTurn?: number;
  /** Forward extension in local L already included in the seated displacement. */
  readonly swordReach?: number;
}

/**
 * Where a painter (and a row of the scene) lays its parts. The parts are drawn in the order they were laid,
 * shapes and pictures among each other: a coded shadow laid first lies under a painted body laid after it.
 */
export interface WorldSink {
  /** A unit shape. Place and scales in L; `rot` in radians; `colour` 0xRRGGBB; `p0`, `p1` a made shape's numbers. */
  add(shape: WorldShape, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number): void;
  /**
   * A picture: one frame of a sheet, by its name in the register of src/world/ (`frame(name)`).
   * `x`, `y`: where the frame's anchor lies, in L. `sx`, `sy`: the width and the height the whole frame is
   * drawn at, in L, whatever its pixels; the whole frame is the texture as the register gives it, trimmed or
   * not. A negative `sx` mirrors it left to right, a negative `sy` top to bottom, both about the anchor.
   * `rot` in radians, about the anchor. `tint` 0xRRGGBB, 0xffffff for none. `ax`, `ay`: the anchor as
   * shares of the frame from its top left, not held inside 0 to 1 (a trimmed frame's foot may lie outside
   * it); absent, the texture's own (`Texture.defaultAnchor`), and the middle where it has none.
   * `add`: true lays it added to what lies under it (a white flash, where a tint can only darken); absent
   * or false, laid over. A frame the register does not hold is not drawn.
   * `cutFoot` (the lead's ruling of Dec 5, 2026, 9:15 AM MT, lent by name at 9:54 AM MT; the floors'
   * builder's words of 9:59 AM MT, written as sent): the share of the whole frame's height that is NOT
   * drawn, taken from the frame's own lower edge (its foot, in the frame's own space: before the mirror and
   * before the turn, so a negative `sy` or a `rot` changes nothing of which rows go). What is left is drawn
   * exactly where it lies when the frame is drawn whole: the anchor, `sx`, `sy`, the mirror, the turn, the
   * tint and the alpha are the whole frame's; nothing is moved, scaled or stretched to fill the cut, and the
   * cut's edge is a straight line across the frame. 0 or absent: the frame whole, as before this word. 1 or
   * more: nothing is drawn. A painter says it; it reads no state by it.
   * The sink holds it into 0 to 1. The sink of the draw reads it (the scene's, src/scenes/level/view.ts). A
   * sink that measures or counts, or that hands a painter's call on, may leave it unread, and then the frame
   * is drawn or counted WHOLE, as before: more is seen, never less, and a painter never takes that for a
   * fault (a measuring sink's box may be larger than the paint, never smaller). To undo: the twelfth number
   * off; every call that does not say it is as it was.
   * The optional bend after cutFoot is PictureBend; use the same chart for shapeOf.
   */
  picture(frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax?: number, ay?: number, add?: boolean, cutFoot?: number, bend?: PictureBend): void;
  /**
   * A frame's SHAPE in one colour, made at the draw (the scene's builder's ask of Dec 4, 2026, 6:50 PM MT,
   * built on its own sink for the flash of a struck body, the lead's order of 1:21 PM MT; the lead's ruling
   * of 6:52 PM MT: the scene's own name and form): the frame's own alpha in the colour `colour` (0xRRGGBB,
   * as `add` and `wash` name it) at the strength `alpha`, laid where and as `picture` lays the frame: the
   * same frame by its name in the register, the same place, size, mirror, turn and anchor, and `add` as
   * there. After the first eleven arguments, bend follows add directly: there is no cutFoot
   * (a flash is laid whole). It takes the same PictureBend as the picture. Where picture takes
   * a tint, this takes
   * the one colour every painted px of the frame is laid in, each at its own alpha times `alpha`. Nothing
   * of the frame's own colours is seen. No picture is made of it and none is kept. A frame the register
   * does not hold is not drawn.
   * Absent: this sink cannot make it (a sink that measures; a sink that cuts a picture), and it is then
   * laid NO flash that the draw can make (the lead's ruling of Dec 4, 2026, 11:12 PM MT, the flash frames
   * the draw can make leave the packs; the bodies' builder's line of 11:45 PM MT): a body's painter lays
   * such a flash (a hit's white, a wash, a rim line) by `shapeOf` of the PLAIN frame alone, and no pack
   * holds a `flash-` frame for it. Only the frames the sheets keep (an elite's travelling-head layers,
   * `flash-head-`, `flash-nohead-`) go by `picture`. Until a painter's rev of that ruling it lays its
   * stored frame by `picture` on such a sink, as it did before the word. A painter asks `sink.shapeOf`
   * before it calls it and never takes its absence for a fault.
   */
  shapeOf?(frame: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, ax?: number, ay?: number, add?: boolean, bend?: PictureBend): void;
  /**
   * A part of the wash of a mark that hurts the rider (kit/REQUESTS.md R28; game-plan/GAME-PLAN-settings.md,
   * "Marks that overlap"): the numbers of `add`, laid in the same place of the order, and counted. All the
   * wash parts one thing lays in one picture are one wash, however they lie over each other. The one who
   * shows the scene lays a wash on no pixel where `mark_overlap_wash_cap` washes of things laid earlier in
   * the same picture already lie; a painter sees one thing and cannot hold that. A mark's fronts and lines
   * go through `add` and are never held back. A shape only: a picture cannot be a wash. Absent: this sink
   * counts nothing, and a painter lays its wash through `add`.
   */
  wash?(shape: WorldShape, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number): void;
  /**
   * The moment of this picture in ticks of the rules: the state's tick plus the share between two ticks.
   * What a painter moves (a stride, a breath), it moves by this. Absent: 0 (a list drawn for no run).
   * After a run's end the world stands and `now` stands with it (the lead's ruling of Dec 3, 2026, 12:58 PM MT).
   */
  readonly now?: number;
  /**
   * The gate's ticks since the run's end (kit/REQUESTS.md R79; State.run.gateTick, which counts on where
   * the world stands), with the share between two steps as `now` has it: 0 at the step that ended the
   * run. Absent while the run lives. The knight's painter times his fall by it; no other picture moves by it.
   */
  readonly sinceEnd?: number;
  /** The length of one point of the screen in L at this picture. Absent or 0: no floor is held. */
  readonly pointL?: number;
  /**
   * The length of one device pixel in L in the window drawn, at this picture (the camera's zoom and the
   * shape of the window are in it), so that a line laid by code can be a whole number of device pixels.
   * Absent or 0: a list drawn for no screen.
   */
  readonly pixelL?: number;
  /**
   * The width of the window drawn, in device pixels (kit/REQUESTS.md R47: a line the plan sizes on the
   * upright phone scales by this width over that phone's). Absent or 0: a list drawn for no screen.
   */
  readonly widthPx?: number;
  /**
   * The height of the window drawn, in the same device pixels, beside `widthPx` (kit/REQUESTS.md R77: with
   * the two a painter tells an upright window from one that lies). Absent or 0: a list drawn for no screen.
   */
  readonly heightPx?: number;
  /**
   * The cap row of the run drawn (kit/REQUESTS.md R77), in the words of src/core/window.ts, capRow: the
   * row the window rule chose at the run's start, kept to its end (State.meta.capRow.name), so that a
   * painter tells a turned phone from a computer's window. Absent: a list drawn for no run.
   */
  readonly capRow?: 'phone' | 'ipad' | 'computer';
  /** The two heights of a number in the field, in points of the screen. Absent: the scene's own. */
  readonly numbersPt?: { readonly big: number; readonly plain: number };
  /**
   * The word of the player's graphics quality (the setting `graphics_quality`), as the one who shows the
   * scene handed it. Absent: nobody handed one, and a painter lays what it lays at the setting's own start.
   */
  readonly quality?: string;
  /**
   * The player's `blood_effects` (true: on) and `vfx_brightness_pct` (in hundredths, as the setting is
   * written), as the one who shows the scene handed them, each for itself. Absent: nobody handed it, and a
   * painter lays what it lays at the setting's own start.
   */
  readonly blood?: boolean;
  readonly brightnessPct?: number;
  /**
   * The player's `highlight_enemy_attacks` (true: on) and the word of his `danger_mark_palette`, as the one
   * who shows the scene handed them, each for itself (kit/REQUESTS.md R30). Absent: nobody handed it, and a
   * painter lays what it lays at the setting's own start.
   */
  readonly highlightAttacks?: boolean;
  readonly markPalette?: string;
  /**
   * The word of the player's `flashing` (game-plan/GAME-PLAN-settings.md l.36), as the one who shows the
   * scene handed it (kit/REQUESTS.md, the marks' painter's row of update 17). Absent: nobody handed one, and
   * a painter lays what it lays at the setting's own start.
   */
  readonly flashing?: string;
  /**
   * Whether the place (x, y) of the ground, in L, lies inside a drawn enemy danger mark of this picture
   * (from its tell on, until it is gone), or within `shot_clear_radius_L` of a drawn enemy missile
   * (kit/REQUESTS.md R50; game-plan/BALANCE-weapons.md l.1208 to l.1210: a listed weapon's effect draws
   * there at `effect_in_mark_alpha` of its opacity). Absent: the one who lays cannot say, and a painter
   * lays as outside every mark.
   */
  inMark?(x: number, y: number): boolean;
  /**
   * Whether a box of the ground touches an enemy danger mark of this picture AS PAINTED (the lead's order
   * of Dec 4, 2026, 3:33 PM MT on its ruling of 3:14 PM MT; the mapper's row O1258; asked by the bodies'
   * builder for the ice's allowance, built on the sink's side by the scene's builder). The box is given in
   * L on the ground by its lesser corner (`x0`, `y0`) and its greater (`x1`, `y1`), as `bounds` names its
   * edges; the caller keeps x0 <= x1 and y0 <= y1.
   * A mark as painted is R87's shape: the card's shape grown outward by `mark_paint_outset_L` on every
   * side (game-plan/BALANCE-feel.md l.189), of every item of the kind hazard of this picture, from its
   * tell on until it is gone. NOT a drawn missile and NOT a warning: here it parts from `inMark`, which
   * asks a place and counts a missile's clear radius.
   * PICK (BALANCE-feel.md l.189, "Clipping at walls is done after growing"; the order names the grown shape
   * and not its cuts): the answer is never false where paint of a mark lies in the box, and may be true
   * where the grown shape is cut away (`hole`, `paintCut`): a sink may answer by the grown shape whole. To
   * undo: say the cuts are taken off, and the sink's builder takes them off.
   * It reads only: it lays nothing and counts nothing, and may be asked any number of times in a picture,
   * before or after the marks are laid. Absent: the one who lays cannot say; the caller reads that as
   * "cannot say", never as a no, and falls back to its own way.
   */
  markOver?(x0: number, y0: number, x1: number, y1: number): boolean;
  /**
   * The box on the ground about every picture laid SO FAR in this picture for one body (R123; the lead's
   * rulings of Dec 4, 2026, 4:36 and 4:57 PM MT and its order of 4:56 PM MT, after the habit of `inMark`;
   * built on the view's side by the scene's builder, asked by the marks' painter for a hazard's `line`).
   * `id` is the `id` of an item of the kind enemy, the number a hazard's item gives as its `maker`. The
   * answer holds the sink's PICTURES alone (what `picture` laid for that body's item), not the coded
   * shadow nor any other shape of `add`, and only what was laid before the asking: a body's painter that
   * has not yet laid, or lays more after, is not in it. As the scene lists a hazard's second item after
   * the last body's things, the box is whole by then.
   * THE MAKER OF A MARK THAT STANDS (the lead's ruling of Dec 4, 2026, 11:03 PM MT, O1347: "For the maker
   * of a mark that stands, laidBox answers the box about every picture laid for that body since its mark
   * first stood, kept about the bodys place, grown and never shrunk, forgotten when the mark is gone and
   * at a levels end"; the scene's builder's wording of 11:45 PM MT): for a body whose id an item of the
   * kind hazard listed in this picture gives as its `maker`, once that body has laid in this picture, the
   * answer is wider than this picture's own: the box about every picture laid for that body in every
   * picture since a mark of it first stood, each taken about the body's place of its own picture and set
   * about the body's place of this one, grown and never shrunk while a mark of it stands. It is forgotten
   * in the first picture that lists no mark of that body, and at a level's end. So a line cut by it does
   * not open and close with the body's poses. One box a body, not one a mark (the scene's builder's
   * reading, marked in its own file; the ruling says "its mark"): a second mark of the same body laid
   * while the first stands is cut by the box grown since the first. Every other body: this picture's box
   * alone. The shape LaidBox and the word's form do not move, and no reader has to.
   * null: no picture was laid for a body with that id in this picture (it is gone, off the view, drawn by
   * the stand-in's shapes alone, or no body has that id). Absent: the one who lays cannot say, and the
   * marks' painter then lays NO line for an item with a `maker`; an item without one never asks.
   * It reads only: it lays nothing and counts nothing, and may be asked any number of times in a picture.
   * The box is the sink's own, used again at the next asking: read it, do not keep it.
   */
  laidBox?(id: number): LaidBox | null;
  /**
   * The box on the ground about every picture laid SO FAR in this picture for the knight, the item of the
   * kind rider (the lead's order of Dec 6, 2026, 10:03 PM MT: "a way to ask the knights laid box"; the
   * plan, game-plan/ENEMIES-lords.md l.31: "draw marks above weapon effects, never over the rider"; asked
   * by the marks' painter for a hazard's `edges`; built on the view's side by the scene's builder, to his
   * wording of 10:07 PM MT). As `laidBox` answers for a body: the sink's PICTURES alone (what `picture`
   * laid for his item: his painted body, not his body of the rules, not the coded shadow nor any other
   * shape of `add`), and only what was laid before the asking. As the scene lists a hazard's item with
   * `edges` after the last weapon's shape, his box is whole by then. This picture's box alone: nothing of
   * an earlier picture is kept in it.
   * WHY IT IS NO ASKING OF `laidBox`: his item's `id` is 0 ("0 where there is one only"), and an item of
   * the kind enemy may carry that id too; so the knight has a word of his own, which takes no id.
   * null: no picture of him was laid in this picture (he is drawn by the stand-in's shapes alone, or he is
   * not drawn); what the painter does then is its own. Absent: the one who lays cannot say, and the marks'
   * painter then lays NOTHING of an item with `edges`.
   * It reads only: it lays nothing and counts nothing, and may be asked any number of times in a picture.
   * The box is the sink's own, used again at the next asking: read it, do not keep it.
   */
  riderBox?(): LaidBox | null;
  /**
   * The box on the ground about every picture laid SO FAR in this picture for ONE item of the kind enemy
   * or of the kind health: the i-th of them, counted from 0, in the order they were laid; null past the
   * last. A painter walks i from 0 until null (the lead's ruling of Dec 7, 2026, 3:12 AM MT, row (a), as
   * the scene's builder mailed it at 3:20 AM MT: "both lines left out of the box of EVERY body laid in the
   * picture and of every health mark, so over a foe stands only what addendum 029 ruled"; asked by the
   * marks' painter for a hazard's `edges`; built on the view's side by the scene's builder, to his
   * wording of 3:20 AM MT). The edges are laid after the last weapon's shape, so over every body and every
   * health mark; addendum 029 (kit/addenda/029-the-pale-line-of-a-danger-mark.md, rules 3 and 5) lets the
   * pale line alone stand over a body and nothing of a mark over a health bar, and that line is the
   * listing with `line`, not this one.
   * As `laidBox` answers: the sink's PICTURES alone (what `picture` laid for that item, not the coded
   * shadow nor any other shape of `add`), and only what was laid before the asking; an item drawn by the
   * stand-in's shapes alone has no box and is not counted. As the scene lists a hazard's item with
   * `edges` after the last weapon's shape, every box is whole by then.
   * One box an item, not one a body: a body laid by two items has two boxes, and a health mark has its
   * own. The mount's bar is of the kind health and is among them. The knight is not among them:
   * `riderBox` stays his word.
   * This picture's box alone, of a mark's maker too: the grown box of a maker whose mark stands is asked
   * by `laidBox(maker)` as before (PICK, the scene's builder's, of 3:20 AM MT; the ruling names no kept
   * box: easiest to undo, and the maker's cut does not move. To undo: answer the grown box for a maker).
   * WHY A NUMBER IN AND NO COUNT BESIDE IT: the walk ends at the first null, so a painter holds no count
   * that could part from the boxes, and the sink keeps no list for a reader.
   * null: i is past the last such item laid in this picture (or under 0, or no whole number). Absent: the
   * one who lays cannot say, and the marks' painter then lays NOTHING of an item with `edges`.
   * It reads only: it lays nothing and counts nothing, and may be asked any number of times in a picture.
   * The box is the sink's own, used again at the next asking: read it, do not keep it.
   */
  coverBox?(i: number): LaidBox | null;
}

/**
 * A box on the ground in L, y down the screen, by its lesser corner (`x0`, `y0`) and its greater (`x1`,
 * `y1`), as `markOver` takes one and `bounds` names its edges: x0 <= x1 and y0 <= y1. The answer of
 * `WorldSink.laidBox`.
 */
export interface LaidBox {
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
}

/**
 * Lays the parts of one thing. The same shape as a row of the scene's draw table: a function, and a bare
 * function is a painter as before.
 * OUTSIDE THE DRAW (T52; the scene's builder's words of Dec 6, 2026, 5:14 AM MT): A painter may be asked
 * OUTSIDE the draw, into a sink that keeps nothing and only measures what is laid (the scene's,
 * src/scenes/level/measure.ts): with an item that is no body of the state (an id the state does not hold,
 * or a body's own item moved), and at a moment that is not the picture's (whole steps before and after it,
 * within the body's act). So a painter keeps no memory between askings and reads nothing but its item and
 * its sink; an asking need not be of a body that stands. Such a sink has no `shapeOf` and no `laidBox`, and
 * may leave `cutFoot` unread.
 */
export interface WorldPainter {
  (item: WorldItem, sink: WorldSink): void;
  /**
   * True on the painter of a look that is dimmed inside an enemy danger mark (kit/REQUESTS.md R88, the
   * lead's ruling of Dec 4, 2026, 5:57 AM MT; game-plan/BALANCE-weapons.md l.1208, the weapons that "must
   * hold their brightness down inside a mark", and l.1210, "inside an enemy danger mark, the listed weapons
   * draw at this share of their opacity ...; the mark itself is never dimmed"). The effects' painter sets
   * it on the listed looks; the scene reads it off the answer of `lookFor`. Absent: the look is not listed
   * and is drawn as it is. A stand-in (no painter) says no word: the scene thins every stand-in of a weapon's shape
   * inside a danger mark and round a drawn missile by its own rule (src/scenes/level/view.ts, STAND_INS_THIN). It
   * is never false: a look that is not listed says nothing. On the painter of the Censer's look the word also says
   * that outside a mark the scene shows its smoke up to censer_smoke_alpha_max_outside_mark (kit/addenda/049);
   * every other listed ground look, and a Censer's painter that does not say it, up to weapon_ground_alpha_max.
   */
  readonly dimInMark?: true;
  /**
   * True on the painter of a standing thing whose picture stays WHOLE OVER FOES (the lead's yes of Dec 5,
   * 2026, 11:11 AM MT, on the scene's ask of 9:26 AM MT: one word on the painter, beside `dimInMark`; the
   * lead's rulings of 9:29 and 11:22 AM MT: foes only, "the block never thins over a foe; it thins for a
   * danger mark under it and for the knight behind it"): the scene thins no part of what this painter lays
   * for a living body of the kind enemy hidden behind it; a danger mark under it and the knight behind it
   * thin it as any solid. The painter of the thing sets it; the scene reads it off the answer of
   * `lookFor`. Absent: the picture gives way to a foe as the scene's rule has it. A stand-in (no painter)
   * never says it. It is never false: a picture that gives way says nothing.
   */
  readonly wholeOverFoes?: true;
}

/**
 * The painter of a kind, a look and a form, or null where none is registered (the scene then lays its
 * stand-in). The scene asks with the item's own `kind`, `look` and `form`.
 */
export type LookFor = (kind: WorldKind, look: string, form: string) => WorldPainter | null;

/**
 * What a pack says of one frame that the scene must know to let a standing thing give way (the lead's
 * order of Dec 4, 2026, 3:53 PM MT, on the scene's sheet 45c; the mapper's row O1259; the scene's form of
 * 3:55 PM MT; the floors' builder's yes of 3:59 PM MT and its change of 4:04 PM MT, which the lead holds).
 * The two words are keys of the frame's own record: baked by a make script into the part's part.json,
 * carried untouched by the packer into the pack's frame record, and read by the frame's name wherever a
 * pack is held, in node as in the browser (the standing reader `frameInfo` of src/world/sheets/pack.ts). A
 * record that holds no `lies` says nothing of its frame: it is read as nothing, never as flat, and the
 * scene's own marked pick stays (the last picture a solid's painter lays is the solid).
 * Shares of the frame alone: no length in L is here. The frame is the frame AS PACKED (the record's `w` by
 * `h`, the box `wL`, `hL`, `ax`, `ay` speak of), in its own upright, before any turn or mirror of the laying.
 */
export interface FrameStand {
  /**
   * 'flat': a picture painted on the ground (a shadow, a footing). 'stands': one that stands up from the
   * ground. No third word.
   */
  readonly lies: 'flat' | 'stands';
  /**
   * The top of what stands, by column: K numbers for K equal strips across the frame's width, left to
   * right; K is the list's length, and a reader reads it there. Each number is where the paint that HIDES
   * begins in that strip, counted down from the frame's top row as a share of the frame's height: 0 = it
   * begins at the top row; 1 = the strip holds none. Where the columns of one strip differ the strip's
   * number is never above the LOWEST of their tops (never less than the greatest of their shares), so that
   * what is called standing is never more than what is painted: by the floors' builder's rule of 4:24 PM
   * MT it is the top of the longest run of rows that hide in EVERY column of the strip, 1 where no row
   * does. A standing picture is taken as whole from that top down to its foot in every strip; its foot
   * is the solid's own ground shape, and nothing of the foot is here.
   * What hides (the alpha it begins at), what a column's top is where its paint is broken (the top of its
   * longest run of hiding px, by the floors' builder's rule of 4:04 PM MT), K and the rounding are the
   * baker's, said in its make script and held by its own test against the packed sheet's px.
   * On a 'stands' frame alone; absent on a 'flat' one. Absent on a standing frame: the pack gives no top,
   * and the reader keeps its own way (the frame's box). The list is the pack's own: read it, write nothing
   * of it.
   */
  readonly top?: readonly number[];
}

/** What src/world/index.ts gives the scene. */
export interface WorldRegister {
  lookFor: LookFor;
  /** The texture of a frame by its name, or null where no sheet loaded holds it. */
  frame(name: string): Texture | null;
}
